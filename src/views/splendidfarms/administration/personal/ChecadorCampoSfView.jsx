import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  CheckCircle,
  LogIn,
  LogOut,
  RefreshCw,
  SwitchCamera,
  WifiOff,
  Wifi,
  Loader2,
  AlertCircle,
  Users,
} from "lucide-react";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { useAlert } from "../../../../contexts/AlertContext";
import { useSfFieldChecks } from "../../../../hooks/splendidfarms/administration/personal";
import { createBlinkDetector } from "../../../../services/faceMatcher";
import { getCrewPackage } from "../../../../services/fieldChecksDB";

// Escaneo de viveza: un parpadeo real es una transición (EAR baja y vuelve a subir)
// observable solo a través de múltiples frames en el tiempo — un solo frame nunca
// puede producirla. Se usa un loop autoprogramado con setTimeout (no setInterval,
// para no apilar llamadas de inferencia ML superpuestas si una tarda más que el
// intervalo) que alimenta el detector de parpadeo frame a frame hasta confirmar
// viveza o agotar el tiempo máximo.
// 8s (no 6s): más margen para confirmar el parpadeo antes de rendirse y mandar a
// reintentar desde cero — sin afectar la seguridad anti-fraude (eso lo define
// BLINK_WINDOW_MS en faceMatcher.js, que no cambia). Un intento exitoso sigue
// confirmando en 1-2s igual que antes; esto solo da más aire al caso que batalla.
const MAX_SCAN_DURATION_MS = 8000;
const SCAN_FRAME_INTERVAL_MS = 150;

// DESACTIVADO TEMPORALMENTE (2026-08-16): diagnóstico de campo en un dispositivo real
// mostró que el EAR (relación de aspecto del ojo) de "ojos abiertos" y "ojos cerrados
// sostenidos 3s" se traslapan casi por completo en cámaras selfie típicas (~0.28-0.30
// en ambos casos) — la señal no distingue de forma confiable en la práctica, así que
// subir el umbral no es seguro (dejaría de filtrar nada). Con esto en `false`, el
// chequeo NO exige parpadeo — el servidor sigue revalidando el rostro desde la foto
// de evidencia en cada sync (nunca confía en el cliente), así que reconocer a la
// persona equivocada se sigue detectando; lo único que se pierde es la defensa contra
// "foto impresa de la persona correcta". Reactivar una vez que se mejore la señal de
// viveza (mayor resolución de captura, otro método) — no quitar este flag sin
// reemplazar la protección que da.
const LIVENESS_CHECK_ENABLED = false;

/**
 * Checador de campo — captura biométrica desde el celular del capataz.
 * Funciona offline: el match ocurre en el dispositivo, el evento se encola
 * y se sincroniza (con revalidación en servidor) al recuperar señal.
 */
export const ChecadorCampoSfView = () => {
  const { enterprise } = useWorkspace();
  const enterpriseId = enterprise?.id;
  const alert = useAlert();
  const {
    modelsReady,
    crewReady,
    pendingCount,
    isOnline,
    downloadCrewPackage,
    recognize,
    enqueueLocalCheck,
    syncPending,
  } = useSfFieldChecks(enterpriseId);

  const [type, setType] = useState("check_in");
  const [result, setResult] = useState(null); // { name, success, message }
  const [scanning, setScanning] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [refreshingCrew, setRefreshingCrew] = useState(false);
  const [crewNames, setCrewNames] = useState({});
  // "environment" (trasera, para verificar a otra persona) es el default — nunca
  // cambia el comportamiento existente para quien no toque el botón de cambiar cámara.
  const [facingMode, setFacingMode] = useState("environment");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const blinkDetectorRef = useRef(createBlinkDetector());
  // { cancelled: boolean } mientras un loop de escaneo (handleScan) está activo;
  // null cuando no hay ninguno corriendo.
  const scanControlRef = useRef(null);
  // Última ubicación conocida — mejor esfuerzo, nunca bloquea ni retrasa el chequeo.
  // Se lee en el momento de encolar (enqueueLocalCheck), no se espera a que resuelva.
  const locationRef = useRef({ latitude: null, longitude: null });

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (scanControlRef.current) {
      scanControlRef.current.cancelled = true;
      scanControlRef.current = null;
      // Si había un scan activo, esta cancelación puede venir de un desmontaje real
      // (donde este setState es un no-op seguro en React 18+) O de una recreación de
      // este efecto en un componente TODAVÍA MONTADO (ej. antes del fix del churn de
      // AlertContext, cada toast/auto-dismiss re-ejecutaba este cleanup). En ese
      // segundo caso, sin esto, `scanning` se quedaba en `true` para siempre — el
      // botón "Checar" atascado deshabilitado con spinner, sin feedback, y el scan en
      // curso del capataz descartado en silencio. Resetear aquí es seguro en ambos
      // casos.
      setScanning(false);
    }
  }, []);

  // Reasigna el stream ya adquirido al elemento <video> cada vez que (re)aparece en
  // el DOM. Necesario porque el <video> vive dentro de la rama "camera" de
  // AnimatePresence (keyed on `result`): al confirmarse un resultado, esa rama se
  // desmonta por completo (React limpia videoRef.current a null) aunque el
  // MediaStream siga vivo en streamRef.current — no se detiene, sólo deja de tener
  // dónde pintarse. Al volver a "Siguiente", monta un <video> NUEVO sin srcObject.
  // Se usa un callback ref (no un useEffect keyed on [result]) porque AnimatePresence
  // usa `mode="wait"`: el nuevo hijo ("camera") se monta en el DOM recién DESPUÉS de
  // que la animación de salida del hijo anterior ("result") termina — un ciclo de
  // render distinto y posterior a aquel en el que `result` cambió de valor. Un
  // useEffect con deps [result] se dispararía en el momento del cambio de estado,
  // cuando el <video> nuevo AÚN NO EXISTE en el DOM (videoRef.current seguiría null),
  // y no se volvería a ejecutar cuando el nodo real aparece más tarde. El callback ref
  // en cambio se invoca exactamente cuando React adjunta/desprende el nodo real del
  // DOM, sin importar cuándo ocurra eso — y corre en fase de commit (antes de paint),
  // así que no hay frame visible en negro.
  const attachVideoRef = useCallback((node) => {
    videoRef.current = node;
    if (node && streamRef.current && node.srcObject !== streamRef.current) {
      node.srcObject = streamRef.current;
    }
  }, []);

  // `facingMode` como dependencia: cambiar de cámara reusa exactamente el mismo
  // ciclo adquirir→limpiar de este efecto (cleanup llama a stopCamera(), que ya
  // detiene el stream y cancela cualquier scan en curso de forma segura), en vez
  // de un mecanismo de cambio de cámara separado.
  useEffect(() => {
    if (!modelsReady) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode, width: { ideal: 640 }, height: { ideal: 480 } } })
      .then((stream) => {
        if (controller.signal.aborted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (!cancelled) alert.error("No se pudo acceder a la cámara. Revisa permisos del navegador.");
      });

    return () => {
      cancelled = true;
      controller.abort();
      stopCamera();
    };
  }, [modelsReady, facingMode, stopCamera, alert]);

  const handleToggleCamera = () => {
    setFacingMode((m) => (m === "environment" ? "user" : "environment"));
  };

  // Mejor esfuerzo: si el navegador no soporta geolocalización, o el capataz niega el
  // permiso, o el GPS tarda/falla, el chequeo se sigue guardando igual con
  // latitude/longitude en null (igual que hoy) — nunca bloquea ni condiciona el
  // registro de asistencia. watchPosition (no una sola lectura) porque entrada y
  // salida pueden ser horas distintas, posiblemente en otra zona del terreno.
  useEffect(() => {
    if (!("geolocation" in navigator)) return undefined;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        locationRef.current = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
      },
      () => {
        // Permiso denegado o error de GPS — no es un error del checador, se ignora
        // en silencio y el chequeo sigue su curso sin ubicación.
      },
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 15000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  useEffect(() => {
    if (!crewReady) return;
    getCrewPackage().then((employees) => {
      const map = {};
      employees.forEach((e) => { map[e.id] = e.fullName; });
      setCrewNames(map);
    });
  }, [crewReady]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (pendingCount > 0 && isOnline) {
        syncPending();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [pendingCount, isOnline, syncPending]);

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.85));
  };

  // Loop de escaneo autoprogramado: recognize() → feed() → hasBlinked() en cada
  // frame, hasta confirmar parpadeo real (viveza) o agotar MAX_SCAN_DURATION_MS.
  // Cada tick se agenda con setTimeout SOLO después de que el tick anterior
  // (incluida la llamada async a recognize()) resolvió, para no apilar
  // inferencias ML superpuestas si un frame tarda más que el intervalo.
  const handleScan = () => {
    // scanControlRef.current se comprueba además de `scanning` (estado de React,
    // sujeto a batching/re-render) porque es una ref: se actualiza de forma
    // síncrona e inmediata, así que también bloquea un segundo loop concurrente
    // si handleScan se invoca dos veces antes de que React repinte el botón
    // deshabilitado (doble tap, doble evento, etc.).
    if (!modelsReady || !crewReady || scanning || result || scanControlRef.current) return;
    setScanning(true);
    blinkDetectorRef.current.reset();

    const control = { cancelled: false };
    scanControlRef.current = control;
    const startedAt = Date.now();

    // Única forma de liberar scanControlRef: se llama en cada punto de salida real
    // del loop (timeout, !photoBlob, o fin del tail de éxito) — nunca antes de que
    // el tail termine. Mientras la ref siga apuntando a `control`, stopCamera()
    // puede seguir alcanzándolo y marcarlo cancelled si la vista se cierra a medio
    // tail (después del parpadeo pero antes de terminar captura/persistencia).
    const finish = () => {
      if (scanControlRef.current === control) scanControlRef.current = null;
    };

    const tick = async () => {
      if (control.cancelled) return; // vista cerrada/desmontada o cámara detenida

      if (Date.now() - startedAt > MAX_SCAN_DURATION_MS) {
        finish();
        if (!control.cancelled) {
          setResult({
            success: false,
            message: "No se detectó ningún rostro. Intenta de nuevo con buena iluminación, de frente a la cámara.",
          });
          setScanning(false);
        }
        return;
      }

      const match = await recognize(videoRef.current);
      if (control.cancelled) return; // pudo cancelarse mientras recognize() estaba en vuelo

      if (match) {
        blinkDetectorRef.current.feed(match.landmarks);

        // LIVENESS_CHECK_ENABLED en false (ver comentario junto a la constante):
        // se procede con el primer rostro+candidato encontrado, sin exigir
        // hasBlinked(). blinkDetectorRef.current.feed() se sigue llamando arriba
        // porque no tiene costo y deja el detector listo para cuando se reactive.
        if (LIVENESS_CHECK_ENABLED ? blinkDetectorRef.current.hasBlinked() : true) {
          // Viveza confirmada. OJO: NO liberar scanControlRef aquí todavía —
          // captureFrame()/enqueueLocalCheck() (persistencia del chequeo, tarda
          // decenas/cientos de ms) deben poder completarse SIEMPRE, incluso si la
          // vista se desmonta durante este tail, porque perder un chequeo ya
          // confirmado biométricamente viola el principio "nunca se pierde el
          // evento" del diseño. Mientras scanControlRef siga apuntando a `control`,
          // stopCamera() puede marcarlo cancelled; solo las actualizaciones de UI
          // (setResult/setScanning) quedan condicionadas a `!control.cancelled` —
          // la persistencia corre incondicionalmente.
          const photoBlob = await captureFrame();
          if (!photoBlob) {
            finish();
            if (!control.cancelled) setScanning(false);
            return;
          }

          const { latitude, longitude } = locationRef.current;

          if (!match.confident) {
            await enqueueLocalCheck({ sfEmployeeId: null, type, photoBlob, clientConfidence: match.distance, manualOverride: true, latitude, longitude });
            if (!control.cancelled) {
              setResult({ success: false, message: "No se reconoció con confianza suficiente. Se guardó como pendiente de revisión." });
            }
          } else {
            await enqueueLocalCheck({ sfEmployeeId: match.employeeId, type, photoBlob, clientConfidence: match.distance, latitude, longitude });
            if (!control.cancelled) {
              setResult({
                success: true,
                name: crewNames[match.employeeId] || `Empleado #${match.employeeId}`,
                message: type === "check_in" ? "Entrada registrada" : "Salida registrada",
              });
            }
          }

          if (isOnline) syncPending();
          finish();
          if (!control.cancelled) setScanning(false);
          return;
        }
      }

      setTimeout(tick, SCAN_FRAME_INTERVAL_MS);
    };

    tick();
  };

  const handleDownloadCrewPackage = async () => {
    try {
      await downloadCrewPackage();
    } catch (err) {
      console.error("Error downloading crew package:", err);
      alert.error("No se pudo descargar el padrón de cuadrilla. Verifica tu conexión e intenta de nuevo.");
    }
  };

  // Botón manual: el padrón (rostros de la cuadrilla) se descarga una sola vez al
  // abrir esta vista (ver efecto en useSfFieldChecks) — si se enrola/actualiza a un
  // empleado con la vista ya abierta, se queda con el padrón viejo hasta que algo
  // fuerce una descarga nueva. Antes la única salida era un F5 completo; esto le da
  // al capataz una forma explícita de refrescar sin perder el estado de la cámara.
  const handleRefreshCrew = async () => {
    setRefreshingCrew(true);
    try {
      await downloadCrewPackage();
      alert.success("Padrón de cuadrilla actualizado");
    } catch (err) {
      console.error("Error refreshing crew package:", err);
      alert.error("No se pudo actualizar el padrón. Verifica tu conexión e intenta de nuevo.");
    } finally {
      setRefreshingCrew(false);
    }
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const { synced, failed } = await syncPending();
      if (failed > 0) {
        alert.error(`${synced} sincronizados, ${failed} con error — se reintentará`);
      } else {
        alert.success(`${synced} chequeos sincronizados`);
      }
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 text-white">
        <div className="flex items-center gap-2">
          {isOnline ? <Wifi size={18} className="text-green-400" /> : <WifiOff size={18} className="text-red-400" />}
          <span className="text-sm">{isOnline ? "Conectado" : "Sin conexión"}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefreshCrew}
            disabled={refreshingCrew || !isOnline || !enterpriseId}
            title="Descarga de nuevo el padrón de cuadrilla — hazlo tras enrolar o actualizar la foto de un empleado con esta pantalla ya abierta"
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-40 rounded-lg text-sm"
          >
            {refreshingCrew ? <Loader2 size={16} className="animate-spin" /> : <Users size={16} />}
            Padrón
          </button>
          <button
            onClick={handleManualSync}
            disabled={syncing || pendingCount === 0}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-40 rounded-lg text-sm"
          >
            {syncing ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            Sincronizar ({pendingCount})
          </button>
        </div>
      </div>

      <div className="px-6 pb-4">
        <div className="flex bg-white/10 backdrop-blur rounded-2xl p-2">
          <button
            onClick={() => setType("check_in")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${type === "check_in" ? "bg-blue-500 text-white" : "text-white/70"}`}
          >
            <LogIn size={20} /> Entrada
          </button>
          <button
            onClick={() => setType("check_out")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${type === "check_out" ? "bg-orange-500 text-white" : "text-white/70"}`}
          >
            <LogOut size={20} /> Salida
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-6">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white/10 backdrop-blur-lg rounded-3xl p-10 text-center max-w-md w-full"
            >
              <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${result.success ? "bg-green-500" : "bg-amber-500"}`}>
                {result.success ? <CheckCircle size={48} className="text-white" /> : <AlertCircle size={48} className="text-white" />}
              </div>
              {result.name && <h2 className="text-2xl font-bold text-white mb-2">{result.name}</h2>}
              <p className="text-blue-200">{result.message}</p>
              <button
                onClick={() => setResult(null)}
                className="mt-6 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors"
              >
                Siguiente
              </button>
            </motion.div>
          ) : (
            <motion.div key="camera" className="relative w-full max-w-md aspect-[3/4] bg-black rounded-3xl overflow-hidden">
              <video ref={attachVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              {modelsReady && (
                <button
                  onClick={handleToggleCamera}
                  disabled={scanning}
                  aria-label="Cambiar cámara"
                  title="Cambiar cámara"
                  className="absolute top-4 right-4 p-2.5 bg-black/40 hover:bg-black/60 disabled:opacity-40 rounded-full text-white backdrop-blur transition-colors"
                >
                  <SwitchCamera size={20} />
                </button>
              )}
              {!modelsReady && (
                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white gap-3">
                  <Loader2 size={40} className="animate-spin" />
                  <p>Cargando modelo de reconocimiento…</p>
                </div>
              )}
              {modelsReady && !crewReady && (
                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white gap-3 px-6 text-center">
                  <Camera size={40} />
                  <p>No hay padrón de cuadrilla descargado.</p>
                  <button
                    onClick={handleDownloadCrewPackage}
                    disabled={!isOnline || !enterpriseId}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-lg"
                  >
                    Descargar cuadrilla
                  </button>
                </div>
              )}
              {modelsReady && crewReady && (
                <button
                  onClick={handleScan}
                  disabled={scanning}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 px-8 py-4 bg-white/90 hover:bg-white disabled:opacity-60 rounded-full font-semibold text-slate-900 flex items-center gap-2"
                >
                  {scanning ? <Loader2 size={20} className="animate-spin" /> : <Camera size={20} />}
                  {scanning ? "Verificando…" : "Checar"}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ChecadorCampoSfView;

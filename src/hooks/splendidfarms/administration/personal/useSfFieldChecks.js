// sentinel-front/src/hooks/splendidfarms/administration/personal/useSfFieldChecks.js
import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useAlert } from "../../../../contexts/AlertContext";
import {
  saveCrewPackage,
  getCrewPackage,
  getCrewMeta,
  enqueueCheck,
  getPendingChecks,
  removeCheck,
  countPendingChecks,
} from "../../../../services/fieldChecksDB";
import {
  loadModels,
  detectFaceWithLandmarks,
  findBestMatch,
} from "../../../../services/faceMatcher";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/field-checks`;
// Umbral solo para retroalimentación de UI en el cliente (mostrar "confiable" o pedir
// confirmación manual). El servidor SIEMPRE revalida el embedding desde la foto contra
// su propio config('biometrics.match_threshold') — este valor no es la decisión final.
const MATCH_DISTANCE_THRESHOLD = 0.5;
const SYNC_BATCH_SIZE = 10;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "checador-campo",
});

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const useSfFieldChecks = (enterpriseId) => {
  const [modelsReady, setModelsReady] = useState(false);
  const [crewReady, setCrewReady] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const crewCacheRef = useRef([]);
  const alert = useAlert();

  const refreshPendingCount = useCallback(async () => {
    setPendingCount(await countPendingChecks());
  }, []);

  const downloadCrewPackage = useCallback(async () => {
    const response = await fetchAPI(
      `${getBaseUrl()}/crew-package?enterprise_id=${enterpriseId}`,
      { headers: getContextHeaders() },
    );
    const employees = response.data.employees;
    await saveCrewPackage(employees, {
      modelVersion: response.data.modelVersion,
      generatedAt: response.data.generatedAt,
      enterpriseId,
    });
    crewCacheRef.current = employees;
    setCrewReady(true);
    return employees;
  }, [enterpriseId]);

  // Bootstrap: modelos ML + contador de pendientes + listeners de conectividad.
  // Deliberadamente NO depende de enterpriseId (ver el efecto de cuadrilla más abajo,
  // que sí depende de él) — esto corre una sola vez por montaje real del hook.
  useEffect(() => {
    let cancelled = false;

    loadModels()
      .then(() => {
        if (!cancelled) setModelsReady(true);
      })
      .catch((err) => {
        console.error("Error loading face recognition models:", err);
        // No hay fallback posible para los modelos — dejamos modelsReady en false
        // a propósito para que la UI siga mostrando "Cargando modelo…" de forma
        // distinguible en vez de que el usuario piense que ya cargó y solo está
        // trabado; el alert además le da una señal explícita para reintentar
        // (recargar la vista) en vez de esperar indefinidamente.
        if (!cancelled) {
          alert.error(
            "No se pudo cargar el modelo de reconocimiento facial. Verifica tu conexión e intenta de nuevo.",
          );
        }
      });

    refreshPendingCount();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [refreshPendingCount, alert]);

  // Carga/actualización del padrón de cuadrilla. Separado del efecto anterior porque
  // depende de `enterpriseId`, que llega de forma asíncrona desde WorkspaceContext.
  // Reglas:
  //  1. El paquete cacheado en IndexedDB sólo es válido si su enterpriseId coincide
  //     con el actual — en un teléfono compartido entre workspaces, un padrón de OTRA
  //     empresa nunca debe usarse para matching ni para sincronizar (enterprise_id
  //     equivocado en el payload).
  //  2. Si hay conexión, SIEMPRE se intenta refrescar desde el servidor al abrir la
  //     vista (no sólo la primera vez que nunca hubo descarga) — se cae al cacheado
  //     válido (si lo hay) mientras tanto y si la descarga falla u está offline.
  useEffect(() => {
    if (!enterpriseId) return undefined;
    let cancelled = false;

    const meta = getCrewMeta();
    const cachedMatchesEnterprise = Boolean(meta && meta.enterpriseId === enterpriseId);

    if (cachedMatchesEnterprise) {
      getCrewPackage()
        .then((employees) => {
          if (cancelled) return;
          if (employees.length > 0) {
            crewCacheRef.current = employees;
            setCrewReady(true);
          }
        })
        .catch((err) => {
          console.error("Error loading cached crew package:", err);
        });
    }
    // Si no coincide el enterpriseId, se ignora el cacheado por completo (no se llama
    // setCrewReady) — se comporta como si no hubiera paquete válido, y la descarga de
    // abajo (si hay conexión) es la única vía para obtener uno.

    if (navigator.onLine) {
      Promise.resolve().then(() => downloadCrewPackage()).catch((err) => {
        console.error("Error downloading crew package:", err);
        if (!cancelled && !cachedMatchesEnterprise) {
          // Sin cacheado válido de respaldo: el usuario se queda sin padrón. La UI
          // ya muestra el prompt "No hay padrón de cuadrilla descargado" (crewReady
          // sigue false), así que no queda una pantalla de carga indistinguible —
          // el alert añade una señal explícita del motivo.
          alert.error(
            "No se pudo descargar el padrón de cuadrilla. Verifica tu conexión.",
          );
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [enterpriseId, downloadCrewPackage, alert]);

  const recognize = useCallback(async (videoElement) => {
    const detection = await detectFaceWithLandmarks(videoElement);
    if (!detection) return null;

    const match = findBestMatch(
      Array.from(detection.descriptor),
      crewCacheRef.current,
    );
    if (!match) return null;

    return {
      employeeId: match.employeeId,
      distance: match.distance,
      confident: match.distance <= MATCH_DISTANCE_THRESHOLD,
      landmarks: detection.landmarks,
    };
  }, []);

  const enqueueLocalCheck = useCallback(
    async ({
      sfEmployeeId,
      type,
      photoBlob,
      clientConfidence,
      manualOverride = false,
      latitude = null,
      longitude = null,
    }) => {
      const clientUuid = crypto.randomUUID();
      await enqueueCheck({
        clientUuid,
        sfEmployeeId,
        type,
        checkedAt: new Date().toISOString(),
        evidencePhotoBlob: photoBlob,
        clientConfidence,
        manualOverride,
        latitude,
        longitude,
        deviceInfo: { userAgent: navigator.userAgent },
      });
      await refreshPendingCount();
      return clientUuid;
    },
    [refreshPendingCount],
  );

  const syncPending = useCallback(async () => {
    const pending = await getPendingChecks();
    let synced = 0;
    let failed = 0;

    for (let i = 0; i < pending.length; i += SYNC_BATCH_SIZE) {
      const batch = pending.slice(i, i + SYNC_BATCH_SIZE);
      const checks = await Promise.all(
        batch.map(async (item) => ({
          clientUuid: item.clientUuid,
          sfEmployeeId: item.sfEmployeeId,
          type: item.type,
          checkedAt: item.checkedAt,
          // Reloj del dispositivo AL MOMENTO DEL SYNC — distinto de checkedAt (que es
          // el momento de captura). Requerido por el backend para su corrección de
          // desfase de reloj (clock-skew); fetchAPI lo convierte a device_synced_at
          // en el body vía toSnakeCase, igual que el resto de estos campos.
          deviceSyncedAt: new Date().toISOString(),
          evidencePhoto: await blobToBase64(item.evidencePhotoBlob),
          clientConfidence: item.clientConfidence,
          manualOverride: item.manualOverride,
          latitude: item.latitude,
          longitude: item.longitude,
          deviceInfo: item.deviceInfo,
        })),
      );

      // Nota: fetchAPI (src/services/api.js) serializa este body con JSON.stringify y lo pasa
      // por toSnakeCase (src/utils/caseConverter.js), que SÍ recorre arrays anidados
      // (Array.isArray(obj) -> obj.map(toSnakeCase)) ademas de objetos anidados, asi que cada
      // elemento de `checks` llega al backend en snake_case (client_uuid, sf_employee_id, etc.)
      // sin necesidad de conversion manual. Confirmado leyendo caseConverter.js y
      // SfFieldCheckController::sync (valida checks.*.client_uuid, checks.*.sf_employee_id, etc.).
      try {
        const response = await fetchAPI(`${getBaseUrl()}/sync`, {
          method: "POST",
          headers: getContextHeaders(),
          body: JSON.stringify({ enterpriseId: enterpriseId, checks }),
        });

        for (const result of response.data.results) {
          if (result.status === "accepted" || result.status === "duplicate") {
            await removeCheck(result.clientUuid);
            synced += 1;
          } else if (result.status === "rejected") {
            // "rejected" es determinista (ej. "foto de evidencia inválida o demasiado
            // grande") — el mismo payload se rechazaría siempre, así que reintentarlo
            // cada 30s sólo desperdicia datos móviles y el contador de pendientes
            // nunca llega a cero. Se trata como terminal: se remueve de la cola local
            // (igual que accepted/duplicate) y se notifica una vez al capataz para que
            // reintente manualmente (volver a escanear) en vez de que desaparezca en
            // silencio.
            await removeCheck(result.clientUuid);
            alert.error(
              `Chequeo rechazado: ${result.reason || "motivo no especificado"}. Vuelve a escanear para reintentar.`,
            );
            failed += 1;
          } else {
            failed += 1;
          }
        }
      } catch {
        failed += batch.length;
      }
    }

    await refreshPendingCount();
    return { synced, failed };
  }, [enterpriseId, refreshPendingCount, alert]);

  return {
    modelsReady,
    crewReady,
    pendingCount,
    isOnline,
    downloadCrewPackage,
    recognize,
    enqueueLocalCheck,
    syncPending,
  };
};

export default useSfFieldChecks;

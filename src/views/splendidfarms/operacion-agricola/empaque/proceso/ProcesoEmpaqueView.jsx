import { useState, Fragment, useCallback, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Search,
  Calendar,
  ArrowRight,
  Undo2,
  Lock,
  Package,
  Snowflake,
  Sun,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  ClipboardList,
  Box,
  Trash2,
  Leaf,
  RotateCcw,
  Download,
  Truck,
  RefreshCw,
} from "lucide-react";
import { useProcesoEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useRecepcionesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const getVariedad = (item) =>
  item?.etapa?.variedad?.nombre ||
  item?.variedad?.nombre ||
  item?.variedadNombre ||
  item?.variedad_nombre ||
  item?.recepcion?.variedad?.nombre ||
  item?.recepcion?.salidaCampo?.variedad?.nombre ||
  item?.salidaCampo?.variedad?.nombre ||
  "";

const getLoteEmpaque = (item) =>
  item?.loteProductoTerminado ||
  item?.lote_producto_terminado ||
  item?.loteEmpaque ||
  item?.lote_empaque ||
  item?.recepcion?.loteProductoTerminado ||
  item?.recepcion?.lote_producto_terminado ||
  item?.proceso?.recepcion?.loteProductoTerminado ||
  item?.proceso?.recepcion?.lote_producto_terminado ||
  "—";

const getPesoUnitarioKg = (tipoCarga) => {
  const value = tipoCarga?.pesoEstimadoKg ?? tipoCarga?.peso_estimado_kg ?? 0;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const getTipoCargaReferencia = (item) =>
  item?.recepcion?.tipoCarga || item?.tipoCarga;

const getCantidadRecibidaReferencia = (item) =>
  item?.recepcion?.cantidadRecibida ?? item?.cantidadRecibida;

const getCajasEquivalentesKg = (item) => {
  const pesoDisponibleKg = parseFloat(item?.pesoDisponibleKg || 0);
  const pesoUnitarioKg = getPesoUnitarioKg(getTipoCargaReferencia(item));

  if (
    !Number.isFinite(pesoDisponibleKg) ||
    pesoDisponibleKg <= 0 ||
    pesoUnitarioKg <= 0
  ) {
    return null;
  }

  return pesoDisponibleKg / pesoUnitarioKg;
};

const getPesoCalculadoKg = (item, preferirPesoLavado = false) => {
  const cantidad = parseFloat(
    item?.cantidadDisponible ?? item?.cantidadEntrada ?? 0,
  );

  const pesoBasculaDisponible = parseFloat(
    item?.pesoBasculaDisponibleKg ?? item?.peso_bascula_disponible_kg ?? 0,
  );
  const pesoDisponibleKg = parseFloat(
    item?.pesoDisponibleKg ?? item?.peso_disponible_kg ?? 0,
  );
  const pesoEntradaKg = parseFloat(
    item?.pesoEntradaKg ?? item?.peso_entrada_kg ?? 0,
  );

  if (preferirPesoLavado) {
    if (pesoBasculaDisponible > 0) return pesoBasculaDisponible;
    if (pesoDisponibleKg > 0) return pesoDisponibleKg;
    if (pesoEntradaKg > 0) return pesoEntradaKg;
  }

  // En flujo sin lavado, priorizar peso báscula real de recepción para evitar
  // usar cajas como kg por inferencia de nombre/tipo de carga.
  const pesoBascula = getPesoRecibidoReferenciaKg(item);
  const cantidadRecibida = toFiniteNumber(getCantidadRecibidaReferencia(item));

  if (
    Number.isFinite(cantidad) &&
    cantidad > 0 &&
    pesoBascula > 0 &&
    cantidadRecibida > 0
  ) {
    const pesoUnitarioBascula = pesoBascula / cantidadRecibida;
    return cantidad * pesoUnitarioBascula;
  }

  const pesoUnitarioKg = getPesoUnitarioKg(getTipoCargaReferencia(item));

  if (
    Number.isFinite(cantidad) &&
    cantidad > 0 &&
    Number.isFinite(pesoUnitarioKg) &&
    pesoUnitarioKg > 0
  ) {
    return cantidad * pesoUnitarioKg;
  }

  if (Number.isFinite(pesoDisponibleKg) && pesoDisponibleKg > 0) {
    return pesoDisponibleKg;
  }

  if (Number.isFinite(pesoEntradaKg) && pesoEntradaKg > 0) {
    return pesoEntradaKg;
  }

  return null;
};

const toFiniteNumber = (value) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const getPesoRecibidoReferenciaKg = (item) => {
  const pesoBascula = toFiniteNumber(
    item?.recepcion?.pesoBascula ?? item?.recepcion?.peso_bascula,
  );
  if (pesoBascula > 0) return pesoBascula;

  return toFiniteNumber(
    item?.recepcion?.pesoRecibidoKg ?? item?.recepcion?.peso_recibido_kg,
  );
};

const getPesoConsumidoCerradoKg = (item) => {
  const consumido =
    toFiniteNumber(item?.cantidadCuartoFrio ?? item?.cantidad_cuarto_frio) +
    toFiniteNumber(item?.cantidadFresco ?? item?.cantidad_fresco);

  if (consumido <= 0) return 0;

  const tieneLavado =
    !!item?.fechaLavado ||
    !!item?.fechaHidrotermico ||
    !!item?.fechaEnfriamiento ||
    !!item?.fechaListoProduccion ||
    toFiniteNumber(item?.rezagaLavadoKg ?? item?.rezaga_lavado_kg) > 0 ||
    toFiniteNumber(item?.rezagaHidrotermicoKg ?? item?.rezaga_hidrotermico_kg) >
      0;

  // Cuando el folio viene de lavado, usar la salida de lavado (entrada a proceso).
  const entrada = toFiniteNumber(
    item?.cantidadEntrada ?? item?.cantidad_entrada,
  );
  const pesoEntrada = toFiniteNumber(
    item?.pesoEntradaKg ?? item?.peso_entrada_kg,
  );
  if (tieneLavado && entrada > 0 && pesoEntrada > 0) {
    const pesoUnit = pesoEntrada / entrada;
    return Math.min(consumido * pesoUnit, pesoEntrada);
  }

  // Prioridad 1: peso báscula de la recepción
  const pesoBascula = getPesoRecibidoReferenciaKg(item);
  const cantidadRecibida = toFiniteNumber(getCantidadRecibidaReferencia(item));
  if (pesoBascula > 0 && cantidadRecibida > 0) {
    const pesoUnit = pesoBascula / cantidadRecibida;
    return Math.min(consumido * pesoUnit, pesoBascula);
  }

  // Fallback: usar peso estimado del tipo de carga (pesoEntradaKg / cantidadEntrada)
  if (entrada > 0 && pesoEntrada > 0) {
    const pesoUnit = pesoEntrada / entrada;
    return Math.min(consumido * pesoUnit, pesoEntrada);
  }

  return 0;
};

const normalizeUnitMode = (value) => {
  const text = String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (text.includes("kg") || text.includes("kilo")) return "kg";
  if (text.includes("bin")) return "bin";
  return "caja";
};

const getItemUnitMode = (item) => {
  const modoKilos =
    item?.modoKilos === true ||
    item?.modo_kilos === true ||
    item?.modoKilos === 1 ||
    item?.modo_kilos === 1 ||
    item?.modoKilos === "1" ||
    item?.modo_kilos === "1";

  if (modoKilos) return "kg";

  const categoria = String(
    item?.tipoCarga?.categoriaCaja ||
      item?.tipoCarga?.categoria_caja ||
      item?.recepcion?.tipoCarga?.categoriaCaja ||
      item?.recepcion?.tipoCarga?.categoria_caja ||
      "",
  ).toLowerCase();

  if (categoria.includes("hidro")) return "kg";
  if (categoria.includes("bin")) return "bin";

  const tipoCargaNombre =
    item?.tipoCarga?.nombre || item?.recepcion?.tipoCarga?.nombre || "";
  const text = String(tipoCargaNombre)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (text.includes("bin")) return "bin";
  return "caja";
};

const getUnitLabel = (mode) => {
  if (mode === "kg") return "kg";
  if (mode === "bin") return "bins";
  return "cajas";
};

/* ───── Modal Cerrar Proceso ───── */
const CerrarProcesoModal = ({
  isOpen,
  onClose,
  proceso,
  onCerrar,
  usaHidrotermico,
}) => {
  const [cuartoFrio, setCuartoFrio] = useState("");
  const [fresco, setFresco] = useState("");
  const [incluirRezaga, setIncluirRezaga] = useState(false);
  const [subtipoRezaga, setSubtipoRezaga] = useState("producto");
  const [rezagaKg, setRezagaKg] = useState("");
  const [rezagaObservaciones, setRezagaObservaciones] = useState("");
  const [saving, setSaving] = useState(false);

  const rezagasTarima = useMemo(
    () =>
      (proceso?.rezagas || []).filter(
        (r) => String(r?.modoRegistro || r?.modo_registro || "") === "tarima",
      ),
    [proceso],
  );

  const totalTarimaProduccionKg = useMemo(
    () =>
      rezagasTarima.reduce((sum, r) => {
        const tipo = r?.tipoRezaga || r?.tipo_rezaga;
        if (tipo !== "produccion") return sum;
        return (
          sum + (parseFloat(r?.cantidadHistoricaKg ?? r?.cantidadKg ?? 0) || 0)
        );
      }, 0),
    [rezagasTarima],
  );

  const totalTarimaLavadoKg = useMemo(
    () =>
      rezagasTarima.reduce((sum, r) => {
        const tipo = r?.tipoRezaga || r?.tipo_rezaga;
        if (tipo !== "lavado") return sum;
        return (
          sum + (parseFloat(r?.cantidadHistoricaKg ?? r?.cantidadKg ?? 0) || 0)
        );
      }, 0),
    [rezagasTarima],
  );

  const tieneControlTarimas = !usaHidrotermico && rezagasTarima.length > 0;
  const requerirRezagaManual = !usaHidrotermico && !tieneControlTarimas;
  const usarRezagaManual = requerirRezagaManual || incluirRezaga;

  const total = (parseInt(cuartoFrio) || 0) + (parseInt(fresco) || 0);
  const disponible = proceso?.cantidadDisponible || 0;
  const remainder = disponible - total;
  const isZeroDisponible = Number(disponible) === 0;
  const isValid = isZeroDisponible
    ? total === 0
    : total > 0 &&
      total <= disponible &&
      (!usarRezagaManual || (rezagaKg && parseFloat(rezagaKg) > 0));

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!isValid) return;
    setSaving(true);
    try {
      let rezagaData = null;
      if (tieneControlTarimas) {
        rezagaData = {
          usarRezagasTarima: true,
          rezagaTarimaProduccionKg: totalTarimaProduccionKg,
          rezagaTarimaLavadoKg: totalTarimaLavadoKg,
        };
      } else if (usarRezagaManual && rezagaKg && parseFloat(rezagaKg) > 0) {
        rezagaData = {
          rezagaKg: parseFloat(rezagaKg),
          subtipoRezaga,
          rezagaObservaciones: rezagaObservaciones || null,
        };
      }
      await onCerrar(
        proceso.id,
        parseInt(cuartoFrio) || 0,
        parseInt(fresco) || 0,
        rezagaData,
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !proceso) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden'
      >
        <div className='p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-violet-50 to-violet-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
            Cerrar Proceso
          </h2>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-1 font-mono'>
            {proceso.folioProceso}
          </p>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-4'>
          {/* Info */}
          <div className='p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg'>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-600 dark:text-gray-400'>
                Disponible:
              </span>
              <span className='font-bold text-violet-700 dark:text-violet-300'>
                {disponible} uds
              </span>
            </div>
            <div className='flex justify-between text-sm mt-1'>
              <span className='text-gray-600 dark:text-gray-400'>
                Productor:
              </span>
              <span className='text-gray-800 dark:text-white'>
                {proceso.productor?.nombre} {proceso.productor?.apellido || ""}
              </span>
            </div>
          </div>

          {/* Cuarto Frío */}
          <div>
            <label className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              <Snowflake className='w-4 h-4 text-blue-500' /> Cuarto Frío
            </label>
            <input
              type='number'
              min='0'
              max={disponible}
              step='0.01'
              value={cuartoFrio}
              onChange={(e) => setCuartoFrio(e.target.value)}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              placeholder='0'
            />
          </div>

          {/* Fresco */}
          <div>
            <label className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              <Sun className='w-4 h-4 text-amber-500' /> Fresco
            </label>
            <input
              type='number'
              min='0'
              max={disponible}
              step='0.01'
              value={fresco}
              onChange={(e) => setFresco(e.target.value)}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
              placeholder='0'
            />
          </div>

          {/* Resumen */}
          <div
            className={`p-3 rounded-lg text-sm space-y-1 ${
              total > disponible
                ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                : "bg-gray-50 dark:bg-gray-700/50"
            }`}
          >
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Total procesado:
              </span>
              <span
                className={`font-bold ${total > disponible ? "text-red-600" : "text-gray-800 dark:text-white"}`}
              >
                {total} uds
              </span>
            </div>
            {remainder > 0 && total > 0 && total <= disponible && (
              <div className='flex justify-between'>
                <span className='text-amber-600 dark:text-amber-400'>
                  Sobrante → Piso:
                </span>
                <span className='font-bold text-amber-600 dark:text-amber-400'>
                  {remainder} uds
                </span>
              </div>
            )}
            {total > disponible && (
              <p className='text-red-600 dark:text-red-400 text-xs flex items-center gap-1 mt-1'>
                <AlertTriangle className='w-3 h-3' /> Excede unidades
                disponibles
              </p>
            )}
          </div>

          {!tieneControlTarimas && (
            <label
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                isZeroDisponible
                  ? "opacity-60 cursor-not-allowed border-gray-200 dark:border-gray-600"
                  : "cursor-pointer border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              }`}
            >
              <input
                type='checkbox'
                checked={requerirRezagaManual ? true : incluirRezaga}
                disabled={isZeroDisponible || requerirRezagaManual}
                onChange={(e) => setIncluirRezaga(e.target.checked)}
                className='w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500'
              />
              <div>
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Registrar rezaga de producción
                </span>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  {isZeroDisponible
                    ? "No disponible: este folio no tiene unidades pendientes"
                    : requerirRezagaManual
                      ? "En empaques sin hidrotérmico, la rezaga de producción es obligatoria al cerrar"
                      : "Si no la registras ahora, quedará pendiente en rezaga"}
                </p>
              </div>
            </label>
          )}

          {tieneControlTarimas && (
            <div className='p-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-sm'>
              <p className='font-semibold text-emerald-800 dark:text-emerald-300'>
                Control por tarimas detectado en este folio
              </p>
              <p className='text-emerald-700 dark:text-emerald-200 mt-1'>
                Al cerrar, se tomarán automáticamente las rezagas ya capturadas
                por tarima.
              </p>
              <div className='mt-2 flex flex-wrap gap-2'>
                <span className='px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 text-xs font-medium'>
                  Producción:{" "}
                  {totalTarimaProduccionKg.toLocaleString("es-MX", {
                    minimumFractionDigits: 1,
                  })}{" "}
                  kg
                </span>
                <span className='px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 text-xs font-medium'>
                  Lavado:{" "}
                  {totalTarimaLavadoKg.toLocaleString("es-MX", {
                    minimumFractionDigits: 1,
                  })}{" "}
                  kg
                </span>
              </div>
            </div>
          )}

          <AnimatePresence>
            {usarRezagaManual && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className='overflow-hidden space-y-3'
              >
                <div>
                  <label
                    htmlFor='cp-subtipoRezaga'
                    className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                  >
                    Tipo
                  </label>
                  <select
                    id='cp-subtipoRezaga'
                    value={subtipoRezaga}
                    onChange={(e) => setSubtipoRezaga(e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  >
                    <option value='producto'>Producto</option>
                    <option value='hoja'>Hoja</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor='cp-rezagaKg'
                    className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                  >
                    Cantidad (kg) *
                  </label>
                  <input
                    id='cp-rezagaKg'
                    type='number'
                    min='0.01'
                    step='0.01'
                    value={rezagaKg}
                    onChange={(e) => setRezagaKg(e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                    placeholder='0.00'
                    required={incluirRezaga}
                  />
                </div>
                <div>
                  <label
                    htmlFor='cp-rezagaObs'
                    className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                  >
                    Observaciones
                  </label>
                  <textarea
                    id='cp-rezagaObs'
                    value={rezagaObservaciones}
                    onChange={(e) => setRezagaObservaciones(e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                    rows={2}
                    maxLength={1000}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            disabled={saving}
            className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || !isValid}
            className='px-5 py-2.5 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-violet-600/20'
          >
            {saving ? "Cerrando..." : "Cerrar Proceso"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function ProcesoEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const usaHidrotermico =
    empaqueActivo?.usaHidrotermico === true ||
    empaqueActivo?.usa_hidrotermico === true ||
    empaqueActivo?.usaHidrotermico === 1 ||
    empaqueActivo?.usa_hidrotermico === 1 ||
    empaqueActivo?.usaHidrotermico === "1" ||
    empaqueActivo?.usa_hidrotermico === "1";
  const {
    piso,
    procesos,
    loading,
    moverAProceso,
    devolverAPiso,
    cerrarProceso,
    reabrirProceso,
    eliminarConsumido,
  } = useProcesoEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { submodule, hasSubmodulePermission } = useWorkspace();
  const { confirm } = useConfirm();
  const alert = useAlert();

  const [search, setSearch] = useState("");
  const [cerrarModal, setCerrarModal] = useState({
    open: false,
    proceso: null,
  });
  const [pisoExpanded, setPisoExpanded] = useState(true);
  const [procesandoExpanded, setProcesandoExpanded] = useState(true);
  const [consumidoExpanded, setConsumidoExpanded] = useState(true);
  const [expandedFolios, setExpandedFolios] = useState({});
  const [collapsedConsumidoDays, setCollapsedConsumidoDays] = useState({});

  // ── Estado panel Control de Camiones ──
  const { fetchSalidasDisponibles, confirmarLlegada } = useRecepcionesEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
  );
  const [salidasControl, setSalidasControl] = useState([]);
  const [loadingControl, setLoadingControl] = useState(false);
  const [controlExpanded, setControlExpanded] = useState(true);
  const [confirmandoLlegada, setConfirmandoLlegada] = useState(null);

  const fetchControl = useCallback(async () => {
    if (!temporadaActiva?.id) return;
    setLoadingControl(true);
    try {
      const salidas = await fetchSalidasDisponibles(empaqueActivo?.id);
      setSalidasControl(salidas);
    } catch {
      setSalidasControl([]);
    } finally {
      setLoadingControl(false);
    }
  }, [temporadaActiva?.id, empaqueActivo?.id, fetchSalidasDisponibles]);

  useEffect(() => {
    fetchControl();
  }, [fetchControl]);

  const handleConfirmarLlegadaPiso = useCallback(
    async (salida) => {
      setConfirmandoLlegada(salida.id);
      try {
        await confirmarLlegada(salida.id);
        alert.success(
          `Llegada confirmada: folio ${salida.folioSalida || salida.id}`,
        );
        fetchControl();
      } catch (err) {
        alert.error(err?.message || "Error al confirmar llegada");
      } finally {
        setConfirmandoLlegada(null);
      }
    },
    [confirmarLlegada, fetchControl, alert],
  );

  const salidasEnTransitoPiso = useMemo(
    () =>
      salidasControl.filter(
        (s) => s.status === "en_transito" || s.status === "registrada",
      ),
    [salidasControl],
  );
  const salidasPendienteDescargaPiso = useMemo(
    () => salidasControl.filter((s) => s.status === "pendiente_descarga"),
    [salidasControl],
  );

  const toggleConsumidoDay = (key) =>
    setCollapsedConsumidoDays((prev) => ({ ...prev, [key]: !prev[key] }));

  // Filter piso (recepciones con disponible)
  const pisoFiltered = piso.filter(
    (r) =>
      !search ||
      r.folio?.toLowerCase().includes(search.toLowerCase()) ||
      r.productor?.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      r.productor?.apellido?.toLowerCase().includes(search.toLowerCase()),
  );

  // Filter procesos en_proceso
  const enProceso = procesos
    .filter((p) => p.status === "en_proceso")
    .filter(
      (p) =>
        !search ||
        p.folioProceso?.toLowerCase().includes(search.toLowerCase()) ||
        p.productor?.nombre?.toLowerCase().includes(search.toLowerCase()) ||
        p.productor?.apellido?.toLowerCase().includes(search.toLowerCase()),
    );

  const totalPiso = pisoFiltered.reduce(
    (s, r) => s + (r.cantidadDisponible || 0),
    0,
  );
  const totalProcesando = enProceso.reduce(
    (s, p) => s + (p.cantidadDisponible || 0),
    0,
  );

  const unitMode = useMemo(() => {
    const merged = [...pisoFiltered, ...enProceso];
    if (merged.length > 0) {
      const counts = merged.reduce(
        (acc, item) => {
          const key = getItemUnitMode(item);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        },
        { kg: 0, bin: 0, caja: 0 },
      );

      if (counts.kg >= counts.bin && counts.kg >= counts.caja) return "kg";
      if (counts.bin >= counts.kg && counts.bin >= counts.caja) return "bin";
      return "caja";
    }

    const cultivoNombre = temporadaActiva?.cultivo?.nombre || "";
    return normalizeUnitMode(cultivoNombre);
  }, [pisoFiltered, enProceso, temporadaActiva]);

  const unitLabel = getUnitLabel(unitMode);
  const showKgEquivalence = unitMode !== "kg";

  // Procesos cerrados (consumidos) — folios con desglose
  // Incluye 'procesado' Y 'en_proceso' con consumo previo acumulado
  // (cuando se reabre el remanente, el folio sigue mostrando lo ya consumido)
  const procesados = procesos
    .filter(
      (p) =>
        p.status === "procesado" ||
        (p.status === "en_proceso" &&
          Number(p.cantidadCuartoFrio || 0) + Number(p.cantidadFresco || 0) >
            0),
    )
    .filter(
      (p) =>
        !search ||
        p.folioProceso?.toLowerCase().includes(search.toLowerCase()) ||
        p.productor?.nombre?.toLowerCase().includes(search.toLowerCase()) ||
        p.productor?.apellido?.toLowerCase().includes(search.toLowerCase()),
    );

  const toggleFolioExpanded = (id) => {
    setExpandedFolios((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const consumidosByDay = useMemo(() => {
    const groups = {};
    procesados.forEach((p) => {
      const key = p.fechaProceso
        ? String(p.fechaProceso).split("T")[0]
        : "sin-fecha";
      (groups[key] ||= []).push(p);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [procesados]);

  const formatDiaGrupo = (key) => {
    if (key === "sin-fecha") return "Sin fecha";
    const [y, m, d] = key.split("-");
    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ];
    const meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    const date = new Date(+y, +m - 1, +d);
    return `${dias[date.getDay()]} ${+d} ${meses[+m - 1]} ${y}`;
  };

  const handleMoverAProceso = async (r) => {
    // Both 'lavado' (fresh) and 'lavado_remainder' (procesado folio with remainder)
    // promote the existing proceso row by id; only direct-from-recepcion creates new.
    const fromLavado = r.source === "lavado" || r.source === "lavado_remainder";
    const ok = await confirm({
      title: "Mover a Procesando",
      message: `¿Mover folio ${r.folio} (${r.cantidadDisponible} ${unitLabel}) a procesando?`,
      confirmText: "Sí, procesar",
      type: "info",
    });
    if (!ok) return;
    try {
      const result = fromLavado
        ? await moverAProceso(null, null, r.procesoId)
        : await moverAProceso(r.recepcionId, r.cantidadDisponible);
      alert.success(result.message || "Folio movido a procesando");
    } catch (err) {
      alert.error(err.message || "Error al mover");
    }
  };

  const handleDevolverAPiso = async (p) => {
    const ok = await confirm({
      title: "Devolver a Piso",
      message: `¿Devolver folio ${p.folioProceso} (${p.cantidadDisponible} ${unitLabel}) a piso?`,
      confirmText: "Sí, devolver",
      type: "warning",
    });
    if (!ok) return;
    try {
      await devolverAPiso(p.id);
      alert.success("Folio devuelto a piso");
    } catch (err) {
      alert.error(err.message || "Error al devolver");
    }
  };

  const handleCerrar = async (id, cuartoFrio, fresco, rezagaData) => {
    try {
      const result = await cerrarProceso(id, cuartoFrio, fresco, rezagaData);
      alert.success(result.message || "Proceso cerrado");
    } catch (err) {
      alert.error(err.message || "Error al cerrar");
    }
  };

  const handleReabrir = useCallback(
    async (proceso) => {
      const ok = await confirm(
        `¿Reabrir folio ${proceso.folioProceso}? Volverá a estado "en proceso".`,
      );
      if (!ok) return;
      try {
        const result = await reabrirProceso(proceso.id);
        alert.success(result.message || "Folio reabierto");
      } catch (err) {
        alert.error(err.message || "Error al reabrir");
      }
    },
    [confirm, reabrirProceso, alert],
  );

  const canDeleteProcesado = submodule?.id
    ? hasSubmodulePermission(submodule.id, "delete_procesado")
    : false;

  const handleExportExcel = useCallback(() => {
    const toRows = (items, etapa) =>
      items.map((r) => ({
        Etapa: etapa,
        Folio: r.folio || r.folioProceso || "",
        Productor:
          `${r.productor?.nombre || ""} ${r.productor?.apellido || ""}`.trim(),
        Lote: r.lote?.nombre || r.lote?.numeroLote || "",
        "Lote Empaque": getLoteEmpaque(r),
        Variedad: getVariedad(r) || "",
        "Tipo Carga":
          r.tipoCarga?.nombre || r.recepcion?.tipoCarga?.nombre || "",
        Cantidad: Number(r.cantidadDisponible ?? r.cantidadEntrada ?? 0),
        "Recibido (unidad)": Number(
          r.cantidadRecibida ?? r.recepcion?.cantidadRecibida ?? 0,
        ),
        "Peso Disponible (kg)": Number(r.pesoDisponibleKg || 0),
        Estado: r.status || "",
      }));

    const rows = [
      ...toRows(pisoFiltered, "Piso"),
      ...toRows(enProceso, "Procesando"),
      ...toRows(procesados, "Consumido"),
    ];

    const ok = exportRowsToExcel({
      rows,
      fileName: `proceso_empaque_${new Date().toISOString().split("T")[0]}.xlsx`,
      sheetName: "Proceso",
      emptyMessage: "No hay folios en proceso para exportar",
      alert,
    });

    if (ok) alert.success("Proceso exportado a Excel");
  }, [alert, pisoFiltered, enProceso, procesados]);

  const handleEliminarConsumido = useCallback(
    async (proceso) => {
      const ok = await confirm({
        title: "Eliminar Folio Consumido",
        message: `¿Eliminar permanentemente el folio ${proceso.folioProceso}? Esta acción no se puede deshacer.`,
        confirmText: "Sí, eliminar",
        type: "danger",
      });
      if (!ok) return;
      try {
        const result = await eliminarConsumido(proceso.id);
        alert.success(result.message || "Folio eliminado");
      } catch (err) {
        alert.error(err.message || "Error al eliminar");
      }
    },
    [confirm, eliminarConsumido, alert],
  );

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para ver los procesos
          </p>
        </Card>
      </div>
    );
  }

  if (loading && piso.length === 0 && procesos.length === 0)
    return <LoadingScreen message='Cargando procesos...' />;

  const tableHeader = (
    <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
        Folio
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
        Productor
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
        Lote
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
        Lote Empaque
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
        Variedad
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
        Tipo Carga
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
        Cantidad
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
        Peso
      </th>
      <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
        Acciones
      </th>
    </tr>
  );

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-violet-500 to-violet-600 rounded-xl shadow-lg shadow-violet-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Layers"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Proceso"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Piso: {pisoFiltered.length} folios ({totalPiso} {unitLabel}) ·
              Procesando: {enProceso.length} folios ({totalProcesando}{" "}
              {unitLabel})
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={handleExportExcel}
            disabled={
              pisoFiltered.length + enProceso.length + procesados.length === 0
            }
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-4 h-4' /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Search */}
      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio o productor...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500'
          />
        </div>
      </Card>

      {/* ═══════ Panel Control de Camiones ═══════ */}
      {(salidasControl.length > 0 || loadingControl) && (
        <Card className='overflow-hidden border-l-4 border-l-orange-400 dark:border-l-orange-500'>
          <button
            type='button'
            onClick={() => setControlExpanded((v) => !v)}
            className='w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
          >
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg'>
                <Truck className='w-5 h-5 text-orange-600 dark:text-orange-400' />
              </div>
              <div>
                <h3 className='text-base font-semibold text-gray-800 dark:text-white'>
                  Control de Camiones
                </h3>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                  {salidasPendienteDescargaPiso.length > 0 && (
                    <span className='text-orange-600 dark:text-orange-400 font-semibold'>
                      {salidasPendienteDescargaPiso.length} pendiente(s) de
                      descarga
                    </span>
                  )}
                  {salidasPendienteDescargaPiso.length > 0 &&
                    salidasEnTransitoPiso.length > 0 &&
                    " · "}
                  {salidasEnTransitoPiso.length > 0 && (
                    <span>{salidasEnTransitoPiso.length} en tránsito</span>
                  )}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              {salidasPendienteDescargaPiso.length > 0 && (
                <span className='inline-flex items-center justify-center w-6 h-6 bg-orange-500 text-white text-xs font-bold rounded-full'>
                  {salidasPendienteDescargaPiso.length}
                </span>
              )}
              <button
                type='button'
                onClick={(e) => {
                  e.stopPropagation();
                  fetchControl();
                }}
                disabled={loadingControl}
                className='p-1.5 text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50'
                title='Actualizar'
                aria-label='Actualizar control de camiones'
              >
                <RefreshCw
                  className={`w-4 h-4 ${loadingControl ? "animate-spin" : ""}`}
                />
              </button>
              {controlExpanded ? (
                <ChevronDown className='w-4 h-4 text-gray-400' />
              ) : (
                <ChevronRight className='w-4 h-4 text-gray-400' />
              )}
            </div>
          </button>

          {controlExpanded && (
            <div className='px-5 pb-5 space-y-4'>
              {salidasPendienteDescargaPiso.length > 0 && (
                <div>
                  <p className='text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-2 flex items-center gap-1.5'>
                    <span className='inline-block w-2 h-2 bg-orange-500 rounded-full animate-pulse' />
                    Pendientes de descarga ({salidasPendienteDescargaPiso.length}
                    )
                  </p>
                  <div className='space-y-2'>
                    {salidasPendienteDescargaPiso.map((salida) => (
                      <div
                        key={salida.id}
                        className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg'
                      >
                        <div className='flex-1 min-w-0'>
                          <div className='flex flex-wrap items-center gap-2 mb-1'>
                            <span className='text-sm font-semibold text-gray-800 dark:text-white font-mono'>
                              {salida.folioSalida || `#${salida.id}`}
                            </span>
                            <span className='px-1.5 py-0.5 text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300 rounded-full'>
                              Pend. Descarga
                            </span>
                          </div>
                          <p className='text-xs text-gray-600 dark:text-gray-300'>
                            <span className='font-medium'>
                              {salida.productor?.nombre || "—"}{" "}
                              {salida.productor?.apellido || ""}
                            </span>
                            {" · "}
                            {salida.lote?.nombre ||
                              salida.lote?.numeroLote ||
                              "—"}
                            {salida.etapa?.variedad?.nombre &&
                              ` · ${salida.etapa.variedad.nombre}`}
                            {!salida.etapa &&
                              salida.variedad?.nombre &&
                              ` · ${salida.variedad.nombre}`}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                            {salida.cantidad} uds ·{" "}
                            {salida.tipoCarga?.nombre || "—"}
                            {salida.vehiculo && ` · ${salida.vehiculo}`}
                          </p>
                        </div>
                        <span className='text-xs text-gray-500 dark:text-gray-400 shrink-0'>
                          Registrar recepción en la pestaña de Recepciones
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {salidasEnTransitoPiso.length > 0 && (
                <div>
                  <p className='text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5'>
                    <Truck className='w-3.5 h-3.5' />
                    En tránsito ({salidasEnTransitoPiso.length})
                  </p>
                  <div className='space-y-2'>
                    {salidasEnTransitoPiso.map((salida) => (
                      <div
                        key={salida.id}
                        className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg'
                      >
                        <div className='flex-1 min-w-0'>
                          <div className='flex flex-wrap items-center gap-2 mb-1'>
                            <span className='text-sm font-semibold text-gray-800 dark:text-white font-mono'>
                              {salida.folioSalida || `#${salida.id}`}
                            </span>
                            <span className='px-1.5 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 rounded-full'>
                              En Tránsito
                            </span>
                          </div>
                          <p className='text-xs text-gray-600 dark:text-gray-300'>
                            <span className='font-medium'>
                              {salida.productor?.nombre || "—"}{" "}
                              {salida.productor?.apellido || ""}
                            </span>
                            {" · "}
                            {salida.lote?.nombre ||
                              salida.lote?.numeroLote ||
                              "—"}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                            {salida.cantidad} uds ·{" "}
                            {salida.tipoCarga?.nombre || "—"}
                            {salida.vehiculo && ` · ${salida.vehiculo}`}
                          </p>
                        </div>
                        <button
                          type='button'
                          onClick={() => handleConfirmarLlegadaPiso(salida)}
                          disabled={confirmandoLlegada === salida.id}
                          className='flex items-center gap-1.5 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors shrink-0 disabled:opacity-50'
                        >
                          <Truck className='w-3.5 h-3.5' />
                          {confirmandoLlegada === salida.id
                            ? "Confirmando..."
                            : "Confirmar Llegada"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* ═══════ PISO TABLE (from recepciones) ═══════ */}
      <Card className='overflow-hidden'>
        <button
          onClick={() => setPisoExpanded(!pisoExpanded)}
          className='w-full flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors'
        >
          <div className='flex items-center gap-3'>
            <Package className='w-5 h-5 text-amber-600 dark:text-amber-400' />
            <h2 className='text-lg font-bold text-amber-800 dark:text-amber-300'>
              Piso
            </h2>
            <span className='px-2.5 py-0.5 bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 rounded-full text-sm font-medium'>
              {pisoFiltered.length} folios · {totalPiso} {unitLabel}
            </span>
          </div>
          {pisoExpanded ? (
            <ChevronDown className='w-5 h-5 text-amber-600' />
          ) : (
            <ChevronRight className='w-5 h-5 text-amber-600' />
          )}
        </button>

        <AnimatePresence>
          {pisoExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className='overflow-hidden'
            >
              {pisoFiltered.length === 0 ? (
                <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                  No hay folios en piso
                </div>
              ) : (
                <div className='overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead>{tableHeader}</thead>
                    <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                      {pisoFiltered.map((r) => (
                        <tr
                          key={r.procesoId || r.recepcionId}
                          className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                        >
                          <td className='px-4 py-3 font-mono text-sm font-medium text-violet-600 dark:text-violet-400'>
                            {r.folio}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {r.productor
                              ? `${r.productor.nombre} ${r.productor.apellido || ""}`
                              : "—"}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {r.lote?.nombre || r.lote?.numeroLote || "—"}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {getLoteEmpaque(r)}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {getVariedad(r) || "—"}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {r.tipoCarga?.nombre || "—"}
                          </td>
                          <td className='px-4 py-3 text-right font-bold text-gray-900 dark:text-white'>
                            {r.cantidadDisponible}
                          </td>
                          <td className='px-4 py-3 text-right text-gray-500 dark:text-gray-400'>
                            {getPesoCalculadoKg(r, usaHidrotermico) !== null ? (
                              <span
                                className={
                                  r.modoKilos
                                    ? "font-bold text-gray-900 dark:text-white"
                                    : undefined
                                }
                              >
                                {getPesoCalculadoKg(
                                  r,
                                  usaHidrotermico,
                                ).toLocaleString("es-MX", {
                                  minimumFractionDigits: 1,
                                  maximumFractionDigits: 1,
                                })}{" "}
                                kg
                                {r.modoKilos && (
                                  <span className='ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 align-middle'>
                                    HT
                                  </span>
                                )}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className='px-4 py-3 text-right'>
                            <button
                              onClick={() => handleMoverAProceso(r)}
                              className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400'
                              title='Mover a Procesando'
                            >
                              <ArrowRight className='w-4 h-4' />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* ═══════ PROCESANDO TABLE ═══════ */}
      <Card className='overflow-hidden'>
        <button
          onClick={() => setProcesandoExpanded(!procesandoExpanded)}
          className='w-full flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors'
        >
          <div className='flex items-center gap-3'>
            <Layers className='w-5 h-5 text-blue-600 dark:text-blue-400' />
            <h2 className='text-lg font-bold text-blue-800 dark:text-blue-300'>
              Procesando
            </h2>
            <span className='px-2.5 py-0.5 bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium'>
              {enProceso.length} folios · {totalProcesando} {unitLabel}
            </span>
          </div>
          {procesandoExpanded ? (
            <ChevronDown className='w-5 h-5 text-blue-600' />
          ) : (
            <ChevronRight className='w-5 h-5 text-blue-600' />
          )}
        </button>

        <AnimatePresence>
          {procesandoExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className='overflow-hidden'
            >
              {enProceso.length === 0 ? (
                <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                  No hay folios procesándose
                </div>
              ) : (
                <div className='overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead>{tableHeader}</thead>
                    <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                      {enProceso.map((p) => (
                        <tr
                          key={p.id}
                          className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                        >
                          <td className='px-4 py-3 font-mono text-sm font-medium text-violet-600 dark:text-violet-400'>
                            {p.folioProceso}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {p.productor
                              ? `${p.productor.nombre} ${p.productor.apellido || ""}`
                              : "—"}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {p.lote?.nombre || p.lote?.numeroLote || "—"}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {getLoteEmpaque(p)}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {getVariedad(p) || "—"}
                          </td>
                          <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                            {p.tipoCarga?.nombre || "—"}
                          </td>
                          <td className='px-4 py-3 text-right font-bold text-gray-900 dark:text-white'>
                            {p.cantidadDisponible}
                          </td>
                          <td className='px-4 py-3 text-right text-gray-500 dark:text-gray-400'>
                            {getPesoCalculadoKg(p) !== null ? (
                              <span
                                className={
                                  p.modoKilos
                                    ? "font-bold text-gray-900 dark:text-white"
                                    : undefined
                                }
                              >
                                {getPesoCalculadoKg(p).toLocaleString("es-MX", {
                                  minimumFractionDigits: 1,
                                  maximumFractionDigits: 1,
                                })}{" "}
                                kg
                                {p.modoKilos && (
                                  <span className='ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 align-middle'>
                                    HT
                                  </span>
                                )}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className='px-4 py-3 text-right'>
                            <div className='flex items-center justify-end gap-1'>
                              <button
                                onClick={() => handleDevolverAPiso(p)}
                                className='p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/50 rounded-lg text-amber-600 dark:text-amber-400'
                                title='Devolver a Piso'
                              >
                                <Undo2 className='w-4 h-4' />
                              </button>
                              <button
                                onClick={() =>
                                  setCerrarModal({ open: true, proceso: p })
                                }
                                className='p-1.5 hover:bg-violet-100 dark:hover:bg-violet-900/50 rounded-lg text-violet-600 dark:text-violet-400'
                                title='Cerrar Proceso'
                              >
                                <Lock className='w-4 h-4' />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* ═══════ CONSUMIDO — FOLIOS CERRADOS CON DESGLOSE ═══════ */}
      <Card className='overflow-hidden'>
        <button
          onClick={() => setConsumidoExpanded(!consumidoExpanded)}
          className='w-full flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors'
        >
          <div className='flex items-center gap-3'>
            <ClipboardList className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
            <h2 className='text-lg font-bold text-emerald-800 dark:text-emerald-300'>
              Consumido
            </h2>
            <span className='px-2.5 py-0.5 bg-emerald-200 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-full text-sm font-medium'>
              {procesados.length} folios
            </span>
          </div>
          {consumidoExpanded ? (
            <ChevronDown className='w-5 h-5 text-emerald-600' />
          ) : (
            <ChevronRight className='w-5 h-5 text-emerald-600' />
          )}
        </button>

        <AnimatePresence>
          {consumidoExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className='overflow-hidden'
            >
              {procesados.length === 0 ? (
                <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                  No hay folios consumidos
                </div>
              ) : (
                <div className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {consumidosByDay.map(([dateKey, dayItems]) => {
                    const isDayCollapsed = collapsedConsumidoDays[dateKey];
                    return (
                      <div key={dateKey}>
                        <button
                          onClick={() => toggleConsumidoDay(dateKey)}
                          className='w-full flex items-center justify-between px-4 py-2.5 bg-gray-50/50 dark:bg-gray-700/30 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors text-left'
                        >
                          <div className='flex items-center gap-3'>
                            {isDayCollapsed ? (
                              <ChevronRight className='w-3.5 h-3.5 text-gray-400' />
                            ) : (
                              <ChevronDown className='w-3.5 h-3.5 text-gray-400' />
                            )}
                            <span className='font-medium text-gray-700 dark:text-gray-200 text-sm'>
                              {formatDiaGrupo(dateKey)}
                            </span>
                            <span className='text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full'>
                              {dayItems.length} folio
                              {dayItems.length !== 1 ? "s" : ""}
                            </span>
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {!isDayCollapsed && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className='overflow-hidden'
                            >
                              <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                  <thead>
                                    <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                                      <th className='px-4 py-2 w-8' />
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                        Folio
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                        Productor
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                        Variedad
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                        Lote Empaque
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs text-right'>
                                        Entrada
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs text-center'>
                                        Tipo Carga
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs text-center'>
                                        Producción
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs text-center'>
                                        Rezaga Lavado
                                      </th>
                                      <th className='px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-xs text-center'>
                                        Rezaga Producción
                                      </th>
                                      <th className='px-4 py-2 w-10' />
                                    </tr>
                                  </thead>
                                  <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                    {dayItems.map((p) => {
                                      const isExp = expandedFolios[p.id];
                                      const totalCajasProd = (
                                        p.producciones || []
                                      ).reduce(
                                        (s, pr) => s + (pr.totalCajas || 0),
                                        0,
                                      );
                                      const totalRezLavadoKg = (
                                        p.rezagas || []
                                      ).reduce((s, r) => {
                                        if (r.tipoRezaga !== "lavado") return s;
                                        return (
                                          s +
                                          (parseFloat(
                                            r.cantidadHistoricaKg ??
                                              r.cantidadKg,
                                          ) || 0)
                                        );
                                      }, 0);
                                      const totalRezProduccionKg = (
                                        p.rezagas || []
                                      ).reduce((s, r) => {
                                        if (r.tipoRezaga !== "produccion")
                                          return s;
                                        return (
                                          s +
                                          (parseFloat(
                                            r.cantidadHistoricaKg ??
                                              r.cantidadKg,
                                          ) || 0)
                                        );
                                      }, 0);
                                      const totalRezKg = (
                                        p.rezagas || []
                                      ).reduce(
                                        (s, r) =>
                                          s +
                                          (parseFloat(
                                            r.cantidadHistoricaKg ??
                                              r.cantidadKg,
                                          ) || 0),
                                        0,
                                      );
                                      return (
                                        <Fragment key={p.id}>
                                          <tr
                                            onClick={() =>
                                              toggleFolioExpanded(p.id)
                                            }
                                            className='cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-colors'
                                          >
                                            <td className='px-4 py-3'>
                                              {isExp ? (
                                                <ChevronDown className='w-4 h-4 text-emerald-600' />
                                              ) : (
                                                <ChevronRight className='w-4 h-4 text-gray-400' />
                                              )}
                                            </td>
                                            <td className='px-4 py-3 font-mono text-sm font-medium text-violet-600 dark:text-violet-400'>
                                              {p.folioProceso}
                                            </td>
                                            <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                                              {p.productor
                                                ? `${p.productor.nombre} ${p.productor.apellido || ""}`.trim()
                                                : "—"}
                                            </td>
                                            <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                                              {getVariedad(p) || "—"}
                                            </td>
                                            <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                                              {getLoteEmpaque(p)}
                                            </td>
                                            <td className='px-4 py-3 text-right font-medium text-gray-900 dark:text-white'>
                                              {(() => {
                                                const consumido =
                                                  Number(
                                                    p.cantidadCuartoFrio || 0,
                                                  ) +
                                                  Number(p.cantidadFresco || 0);
                                                const pesoConsumido =
                                                  getPesoConsumidoCerradoKg(p);
                                                return (
                                                  <>
                                                    {consumido} {unitLabel}
                                                    {unitMode !== "kg" &&
                                                    pesoConsumido > 0 ? (
                                                      <span className='text-xs text-gray-400 ml-1'>
                                                        (
                                                        {pesoConsumido.toLocaleString(
                                                          "es-MX",
                                                          {
                                                            maximumFractionDigits: 2,
                                                          },
                                                        )}{" "}
                                                        kg)
                                                      </span>
                                                    ) : null}
                                                  </>
                                                );
                                              })()}
                                            </td>
                                            <td className='px-4 py-3 text-center'>
                                              {p.tipoCarga ? (
                                                <span className='inline-flex flex-col items-center gap-0.5'>
                                                  <span className='text-xs font-medium text-gray-700 dark:text-gray-300'>
                                                    {p.tipoCarga.nombre}
                                                  </span>
                                                  {p.tipoCarga
                                                    .categoriaCaja && (
                                                    <span
                                                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                                        p.tipoCarga
                                                          .categoriaCaja ===
                                                        "campo"
                                                          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                                          : p.tipoCarga
                                                                .categoriaCaja ===
                                                              "empaque"
                                                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                                                            : "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300"
                                                      }`}
                                                    >
                                                      {p.tipoCarga
                                                        .categoriaCaja ===
                                                      "campo"
                                                        ? "Campo"
                                                        : p.tipoCarga
                                                              .categoriaCaja ===
                                                            "empaque"
                                                          ? "Empaque"
                                                          : "Hidrotérmico"}
                                                    </span>
                                                  )}
                                                </span>
                                              ) : (
                                                <span className='text-xs text-gray-400'>
                                                  —
                                                </span>
                                              )}
                                            </td>
                                            <td className='px-4 py-3 text-center'>
                                              {(p.producciones?.length || 0) >
                                              0 ? (
                                                <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'>
                                                  <Box className='w-3 h-3' />
                                                  {p.producciones.length} ·{" "}
                                                  {totalCajasProd} cajas
                                                </span>
                                              ) : (
                                                <span className='text-xs text-gray-400'>
                                                  —
                                                </span>
                                              )}
                                            </td>
                                            <td className='px-4 py-3 text-center'>
                                              {totalRezLavadoKg > 0 ? (
                                                <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'>
                                                  <Trash2 className='w-3 h-3' />
                                                  {totalRezLavadoKg.toLocaleString(
                                                    "es-MX",
                                                    {
                                                      minimumFractionDigits: 1,
                                                    },
                                                  )}{" "}
                                                  kg
                                                </span>
                                              ) : (
                                                <span className='text-xs text-gray-400'>
                                                  —
                                                </span>
                                              )}
                                            </td>
                                            <td className='px-4 py-3 text-center'>
                                              {totalRezProduccionKg > 0 ? (
                                                <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300'>
                                                  <Package className='w-3 h-3' />
                                                  {totalRezProduccionKg.toLocaleString(
                                                    "es-MX",
                                                    {
                                                      minimumFractionDigits: 1,
                                                    },
                                                  )}{" "}
                                                  kg
                                                </span>
                                              ) : (
                                                <span className='text-xs text-gray-400'>
                                                  —
                                                </span>
                                              )}
                                            </td>
                                            <td className='px-2 py-3 text-center'>
                                              <div className='flex items-center justify-center gap-1'>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleReabrir(p);
                                                  }}
                                                  className='p-1.5 rounded-lg text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-900/30'
                                                  title='Reabrir folio'
                                                  aria-label='Reabrir folio'
                                                >
                                                  <RotateCcw className='w-4 h-4' />
                                                </button>
                                                {canDeleteProcesado && (
                                                  <button
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      handleEliminarConsumido(
                                                        p,
                                                      );
                                                    }}
                                                    className='p-1.5 rounded-lg text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30'
                                                    title='Eliminar folio consumido'
                                                    aria-label='Eliminar folio consumido'
                                                  >
                                                    <Trash2 className='w-4 h-4' />
                                                  </button>
                                                )}
                                              </div>
                                            </td>
                                          </tr>

                                          {/* ── Desglose del folio ── */}
                                          {isExp && (
                                            <tr>
                                              <td colSpan='11' className='p-0'>
                                                <div className='px-6 py-4 bg-emerald-50/50 dark:bg-gray-800/80 space-y-4 border-t border-dashed border-emerald-200 dark:border-emerald-800/50'>
                                                  {/* Cierre */}
                                                  <div className='flex flex-wrap items-center gap-6 text-sm'>
                                                    <span className='font-semibold text-gray-700 dark:text-gray-300'>
                                                      Cierre:
                                                    </span>
                                                    <span className='flex items-center gap-1.5 text-blue-600 dark:text-blue-400'>
                                                      <Snowflake className='w-4 h-4' />
                                                      {p.cantidadCuartoFrio ||
                                                        0}{" "}
                                                      Cuarto Frío
                                                    </span>
                                                    <span className='flex items-center gap-1.5 text-amber-600 dark:text-amber-400'>
                                                      <Sun className='w-4 h-4' />
                                                      {p.cantidadFresco || 0}{" "}
                                                      Fresco
                                                    </span>
                                                  </div>

                                                  {/* Producción */}
                                                  {p.producciones?.length >
                                                    0 && (
                                                    <div>
                                                      <h4 className='text-sm font-semibold text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-1.5'>
                                                        <Box className='w-4 h-4' />{" "}
                                                        Producción (
                                                        {p.producciones.length}{" "}
                                                        pallets ·{" "}
                                                        {totalCajasProd} cajas)
                                                      </h4>
                                                      <div className='overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700'>
                                                        <table className='w-full text-xs'>
                                                          <thead>
                                                            <tr className='bg-white dark:bg-gray-800 text-left'>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Folio
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Pallet #
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-right'>
                                                                Cajas
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-right'>
                                                                Peso Neto
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Tipo Empaque
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Etiqueta
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Calibre
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-center'>
                                                                C. Frío
                                                              </th>
                                                            </tr>
                                                          </thead>
                                                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                                            {p.producciones.map(
                                                              (prod) => (
                                                                <tr
                                                                  key={prod.id}
                                                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/20'
                                                                >
                                                                  <td className='px-3 py-1.5 font-mono text-blue-600 dark:text-blue-400'>
                                                                    {prod.folioProduccion ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-gray-700 dark:text-gray-300'>
                                                                    #
                                                                    {
                                                                      prod.numeroPallet
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-right font-medium text-gray-900 dark:text-white'>
                                                                    {prod.totalCajas ||
                                                                      0}
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                                                                    {prod.pesoNetoKg
                                                                      ? `${parseFloat(prod.pesoNetoKg).toLocaleString("es-MX")} kg`
                                                                      : "—"}
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400'>
                                                                    {prod.tipoEmpaque ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400'>
                                                                    {prod.etiqueta ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400'>
                                                                    {prod.calibre ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-1.5 text-center'>
                                                                    {prod.enCuartoFrio ? (
                                                                      <Snowflake className='w-4 h-4 text-blue-500 mx-auto' />
                                                                    ) : (
                                                                      <span className='text-gray-400'>
                                                                        —
                                                                      </span>
                                                                    )}
                                                                  </td>
                                                                </tr>
                                                              ),
                                                            )}
                                                          </tbody>
                                                        </table>
                                                      </div>
                                                    </div>
                                                  )}

                                                  {/* Rezaga */}
                                                  {p.rezagas?.length > 0 && (
                                                    <div>
                                                      <h4 className='text-sm font-semibold text-amber-700 dark:text-amber-300 mb-2 flex items-center gap-1.5'>
                                                        <Trash2 className='w-4 h-4' />{" "}
                                                        Rezaga (
                                                        {p.rezagas.length}{" "}
                                                        registros ·{" "}
                                                        {totalRezKg.toLocaleString(
                                                          "es-MX",
                                                          {
                                                            minimumFractionDigits: 1,
                                                          },
                                                        )}{" "}
                                                        kg)
                                                      </h4>
                                                      <div className='overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700'>
                                                        <table className='w-full text-xs'>
                                                          <thead>
                                                            <tr className='bg-white dark:bg-gray-800 text-left'>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Folio
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Origen
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Tipo
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-right'>
                                                                Cantidad (kg)
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Observaciones
                                                              </th>
                                                              <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                                Estado
                                                              </th>
                                                            </tr>
                                                          </thead>
                                                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                                            {p.rezagas.map(
                                                              (rez) => {
                                                                const origenLabel =
                                                                  rez.tipoRezaga ===
                                                                  "cuarto_frio"
                                                                    ? "Cuarto Frío"
                                                                    : rez.tipoRezaga ===
                                                                        "produccion"
                                                                      ? "Producción"
                                                                      : rez.tipoRezaga ||
                                                                        "—";
                                                                const origenBg =
                                                                  rez.tipoRezaga ===
                                                                  "cuarto_frio"
                                                                    ? "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300"
                                                                    : "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300";
                                                                const OrigenIcon =
                                                                  rez.tipoRezaga ===
                                                                  "cuarto_frio"
                                                                    ? Snowflake
                                                                    : Package;
                                                                const tipoLabel =
                                                                  rez.subtipoRezaga ===
                                                                  "hoja"
                                                                    ? "Hoja"
                                                                    : rez.subtipoRezaga ===
                                                                        "producto"
                                                                      ? "Producto"
                                                                      : rez.subtipoRezaga ||
                                                                        "—";
                                                                const tipoBg =
                                                                  rez.subtipoRezaga ===
                                                                  "hoja"
                                                                    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                                                    : rez.subtipoRezaga ===
                                                                        "producto"
                                                                      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                                                      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
                                                                const TipoIcon =
                                                                  rez.subtipoRezaga ===
                                                                  "hoja"
                                                                    ? Leaf
                                                                    : rez.subtipoRezaga ===
                                                                        "producto"
                                                                      ? Package
                                                                      : null;
                                                                const stBg =
                                                                  rez.status ===
                                                                  "vendida"
                                                                    ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                                                                    : rez.status ===
                                                                        "destruida"
                                                                      ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                                                                      : "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300";
                                                                const stLabel =
                                                                  rez.status ===
                                                                  "vendida"
                                                                    ? "Vendida"
                                                                    : rez.status ===
                                                                        "destruida"
                                                                      ? "Destruida"
                                                                      : "Pendiente";
                                                                return (
                                                                  <tr
                                                                    key={rez.id}
                                                                    className='hover:bg-gray-50 dark:hover:bg-gray-700/20'
                                                                  >
                                                                    <td className='px-3 py-1.5 font-mono text-amber-600 dark:text-amber-400'>
                                                                      {rez.folioRezaga ||
                                                                        "—"}
                                                                    </td>
                                                                    <td className='px-3 py-1.5'>
                                                                      <span
                                                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium ${origenBg}`}
                                                                      >
                                                                        <OrigenIcon className='w-3 h-3' />
                                                                        {
                                                                          origenLabel
                                                                        }
                                                                      </span>
                                                                    </td>
                                                                    <td className='px-3 py-1.5'>
                                                                      <span
                                                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium ${tipoBg}`}
                                                                      >
                                                                        {TipoIcon && (
                                                                          <TipoIcon className='w-3 h-3' />
                                                                        )}
                                                                        {
                                                                          tipoLabel
                                                                        }
                                                                      </span>
                                                                    </td>
                                                                    <td className='px-3 py-1.5 text-right font-medium text-gray-900 dark:text-white'>
                                                                      {parseFloat(
                                                                        rez.cantidadHistoricaKg ??
                                                                          rez.cantidadKg ??
                                                                          0,
                                                                      ).toLocaleString(
                                                                        "es-MX",
                                                                        {
                                                                          minimumFractionDigits: 1,
                                                                        },
                                                                      )}
                                                                    </td>
                                                                    <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400 max-w-[150px] truncate'>
                                                                      {rez.observaciones ||
                                                                        "—"}
                                                                    </td>
                                                                    <td className='px-3 py-1.5'>
                                                                      <span
                                                                        className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium ${stBg}`}
                                                                      >
                                                                        {
                                                                          stLabel
                                                                        }
                                                                      </span>
                                                                    </td>
                                                                  </tr>
                                                                );
                                                              },
                                                            )}
                                                          </tbody>
                                                        </table>
                                                      </div>
                                                    </div>
                                                  )}

                                                  {/* Sin registros */}
                                                  {!p.producciones?.length &&
                                                    !p.rezagas?.length && (
                                                      <p className='text-sm text-gray-500 dark:text-gray-400 text-center py-2'>
                                                        Sin registros de
                                                        producción ni rezaga
                                                        para este folio
                                                      </p>
                                                    )}
                                                </div>
                                              </td>
                                            </tr>
                                          )}
                                        </Fragment>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Modal Cerrar */}
      <CerrarProcesoModal
        isOpen={cerrarModal.open}
        onClose={() => setCerrarModal({ open: false, proceso: null })}
        proceso={cerrarModal.proceso}
        onCerrar={handleCerrar}
        usaHidrotermico={usaHidrotermico}
      />
    </div>
  );
}

export default ProcesoEmpaqueView;

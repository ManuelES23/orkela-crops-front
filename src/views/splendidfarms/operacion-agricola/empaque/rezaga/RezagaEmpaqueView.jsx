import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Trash,
  Search,
  Calendar,
  ChevronDown,
  ChevronRight,
  Leaf,
  Snowflake,
  Package,
  AlertTriangle,
  Droplets,
  Thermometer,
  Pencil,
  X,
  Download,
} from "lucide-react";
import { useRezagaEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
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

const tipoRezagaConfig = {
  produccion: {
    label: "Producción",
    icon: Package,
    bg: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  },
  cuarto_frio: {
    label: "Cuarto Frío",
    icon: Snowflake,
    bg: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
  },
  lavado: {
    label: "Lavado",
    icon: Droplets,
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },
  hidrotermico: {
    label: "Hidrotérmico",
    icon: Thermometer,
    bg: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  },
};

const subtipoRezagaConfig = {
  hoja: {
    label: "Hoja",
    icon: Leaf,
    bg: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  },
  producto: {
    label: "Producto",
    icon: Package,
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  },
};

const getTodayLocalISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const getDateKey = (value) => {
  if (!value) return "sin-fecha";
  return String(value).split("T")[0];
};

const formatDateKey = (key) => {
  if (key === "sin-fecha") return "Sin fecha";
  const [y, m, d] = String(key).split("-");
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(date.getTime())) return key;
  return date.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const statusConfig = {
  pendiente: {
    label: "Pendiente",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  vendida: {
    label: "Vendida",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  destruida: {
    label: "Destruida",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const getProcesoVariedad = (p) =>
  p?.etapa?.variedad?.nombre ||
  p?.recepcion?.variedad?.nombre ||
  p?.recepcion?.salidaCampo?.variedad?.nombre ||
  "";

const getProcesoLoteEmpaque = (p) =>
  p?.loteProductoTerminado ||
  p?.lote_producto_terminado ||
  p?.recepcion?.loteProductoTerminado ||
  p?.recepcion?.lote_producto_terminado ||
  "—";

const getProcesoCultivo = (p) => p?.etapa?.variedad?.cultivo?.nombre || "";

const sanitizeFolio = (value) => {
  const s = String(value ?? "").trim();
  if (!s || s === "0") return "";
  return s;
};

const getProcesoFolioDisplay = (proceso) =>
  sanitizeFolio(proceso?.folioProceso) ||
  sanitizeFolio(proceso?.recepcion?.folioRecepcion) ||
  sanitizeFolio(proceso?.recepcion?.salidaCampo?.folioSalida) ||
  `PRO-${proceso?.id ?? "S/F"}`;

const getRezagaFolioDisplay = (rezaga) =>
  sanitizeFolio(rezaga?.folioRezaga) || `REZ-S/F-${rezaga?.id ?? ""}`;

const getRezagaCantidadDisplayKg = (rezaga) => {
  const raw = rezaga?.cantidadHistoricaKg ?? rezaga?.cantidadKg;
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : 0;
};

// ---------- Inline form for adding rezaga to a proceso ----------
const RezagaInlineForm = ({ proceso, onSave, saving }) => {
  const cultivo = getProcesoCultivo(proceso);
  const isModoKilos = !!proceso?.modoKilos;
  const [formData, setFormData] = useState({
    tipoRezaga: "produccion",
    subtipoRezaga: "hoja",
    cantidadKg: "",
    cantidadUnidadesPequenas: "",
    observaciones: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.cantidadKg || parseFloat(formData.cantidadKg) <= 0) return;
    onSave({
      procesoId: proceso.id,
      entityId: proceso.entityId,
      tipoRezaga: formData.tipoRezaga,
      subtipoRezaga: formData.subtipoRezaga,
      cantidadKg: formData.cantidadKg,
      cantidadUnidadesPequenas:
        isModoKilos && formData.cantidadUnidadesPequenas
          ? parseInt(formData.cantidadUnidadesPequenas)
          : null,
      observaciones: formData.observaciones,
    });
    setFormData({
      tipoRezaga: "produccion",
      subtipoRezaga: "hoja",
      cantidadKg: "",
      cantidadUnidadesPequenas: "",
      observaciones: "",
    });
  };

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm";

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-wrap items-end gap-2 mt-3'
    >
      <div className='w-36'>
        <label
          htmlFor={`origen-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Origen
        </label>
        <select
          id={`origen-${proceso.id}`}
          value={formData.tipoRezaga}
          onChange={(e) =>
            setFormData({ ...formData, tipoRezaga: e.target.value })
          }
          className={inputClass}
        >
          <option value='produccion'>Producción</option>
          <option value='cuarto_frio'>Cuarto Frío</option>
          <option value='lavado'>Lavado</option>
        </select>
      </div>
      <div className='w-40'>
        <label
          htmlFor={`tipo-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Tipo
        </label>
        <select
          id={`tipo-${proceso.id}`}
          value={formData.subtipoRezaga}
          onChange={(e) =>
            setFormData({ ...formData, subtipoRezaga: e.target.value })
          }
          className={inputClass}
        >
          <option value='hoja'>Hoja</option>
          <option value='producto'>
            Producto{cultivo ? ` (${cultivo})` : ""}
          </option>
        </select>
      </div>
      <div className='w-28'>
        <label
          htmlFor={`cant-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Cantidad (kg)
        </label>
        <input
          id={`cant-${proceso.id}`}
          type='number'
          step='0.01'
          min='0.01'
          value={formData.cantidadKg}
          onChange={(e) =>
            setFormData({ ...formData, cantidadKg: e.target.value })
          }
          className={inputClass}
          required
        />
      </div>
      {isModoKilos && (
        <div className='w-28'>
          <label
            htmlFor={`cant-peq-${proceso.id}`}
            className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
            title='Cajas pequeñas (informativo)'
          >
            Cajas peq.
          </label>
          <input
            id={`cant-peq-${proceso.id}`}
            type='number'
            step='1'
            min='0'
            value={formData.cantidadUnidadesPequenas}
            onChange={(e) =>
              setFormData({
                ...formData,
                cantidadUnidadesPequenas: e.target.value,
              })
            }
            className={inputClass}
            placeholder='Opcional'
          />
        </div>
      )}
      <div className='flex-1 min-w-[120px]'>
        <label
          htmlFor={`obs-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Observaciones
        </label>
        <input
          id={`obs-${proceso.id}`}
          type='text'
          value={formData.observaciones}
          onChange={(e) =>
            setFormData({ ...formData, observaciones: e.target.value })
          }
          className={inputClass}
          placeholder='Opcional...'
        />
      </div>
      <button
        type='submit'
        disabled={saving || !formData.cantidadKg}
        className='flex items-center gap-1 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-colors'
      >
        <Plus className='w-4 h-4' />
        Agregar
      </button>
    </form>
  );
};

// ---------- Modal editar rezaga (fecha + kilos) ----------
const EditRezagaModal = ({ rezaga, onSave, onClose, saving }) => {
  const [fecha, setFecha] = useState(
    rezaga?.fecha ? String(rezaga.fecha).split("T")[0] : "",
  );
  const [cantidadKg, setCantidadKg] = useState(
    rezaga?.cantidadKg ? String(rezaga.cantidadKg) : "",
  );
  const handleSubmit = (e) => {
    e.preventDefault();
    const kg = parseFloat(cantidadKg);
    if (!fecha || !Number.isFinite(kg) || kg <= 0) return;
    onSave(rezaga.id, { fecha, cantidadKg: kg });
  };
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div
        className='absolute inset-0 bg-black/50'
        onClick={onClose}
        aria-hidden='true'
      />
      <div className='relative bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-sm'>
        <div className='flex items-center justify-between mb-4'>
          <h3 className='font-semibold text-gray-900 dark:text-white text-lg'>
            Editar rezaga
          </h3>
          <button
            onClick={onClose}
            className='p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>
        <p className='text-xs text-gray-500 dark:text-gray-400 mb-4'>
          Folio:{" "}
          <span className='font-mono font-medium text-amber-600 dark:text-amber-400'>
            {rezaga.folioRezaga || "—"}
          </span>
        </p>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label
              htmlFor='edit-cantidad-kg-rezaga'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Cantidad (kg)
            </label>
            <input
              id='edit-cantidad-kg-rezaga'
              type='number'
              step='0.01'
              min='0.01'
              value={cantidadKg}
              onChange={(e) => setCantidadKg(e.target.value)}
              required
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>
          <div>
            <label
              htmlFor='edit-fecha-rezaga'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Fecha
            </label>
            <input
              id='edit-fecha-rezaga'
              type='date'
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>
          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={
                saving ||
                !fecha ||
                !cantidadKg ||
                parseFloat(cantidadKg || 0) <= 0
              }
              className='px-4 py-2 text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-lg disabled:opacity-50 transition-colors'
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---------- Proceso card with its rezagas ----------
const ProcesoRezagaCard = ({
  proceso,
  rezagasOverride,
  dateGroupKey,
  onAddRezaga,
  onDeleteRezaga,
  onEditRezaga,
  canEditRezaga,
  saving,
}) => {
  const [expanded, setExpanded] = useState(true);
  const rezagas = rezagasOverride || proceso.rezagasDelDia || [];
  const firstRezagaDate = getDateKey(rezagas[0]?.fecha);
  const fechaRezagaDisplay =
    dateGroupKey && dateGroupKey !== "sin-fecha"
      ? dateGroupKey
      : firstRezagaDate !== "sin-fecha"
        ? firstRezagaDate
        : null;
  const fechaProcesoDisplay = proceso.fechaProceso || null;
  const totalKg = rezagas.reduce(
    (a, r) => a + getRezagaCantidadDisplayKg(r),
    0,
  );
  const productor = proceso.productor
    ? `${proceso.productor.nombre} ${proceso.productor.apellido || ""}`.trim()
    : "—";
  const variedad = getProcesoVariedad(proceso);
  const cultivo = getProcesoCultivo(proceso);
  const lote = proceso.lote
    ? `${proceso.lote.nombre || proceso.lote.numeroLote || ""}`
    : null;

  return (
    <Card className='overflow-hidden'>
      <button
        type='button'
        onClick={() => setExpanded(!expanded)}
        className='w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors text-left'
      >
        <div className='flex items-center gap-3'>
          {expanded ? (
            <ChevronDown className='w-5 h-5 text-gray-400' />
          ) : (
            <ChevronRight className='w-5 h-5 text-gray-400' />
          )}
          <div>
            <div className='flex items-center gap-2 flex-wrap'>
              <span className='font-mono text-sm font-bold text-amber-600 dark:text-amber-400'>
                {getProcesoFolioDisplay(proceso)}
              </span>
              <span className='text-sm text-gray-600 dark:text-gray-300'>
                {productor}
              </span>
              {variedad && (
                <span className='text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 font-medium'>
                  {variedad}
                  {cultivo ? ` (${cultivo})` : ""}
                </span>
              )}
              {lote && (
                <span className='text-xs text-gray-500 dark:text-gray-400'>
                  Lote: {lote}
                </span>
              )}
            </div>
            <div className='flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400'>
              {fechaRezagaDisplay && (
                <span className='flex items-center gap-1'>
                  <Calendar className='w-3 h-3' />
                  Fecha rezaga: {fechaRezagaDisplay}
                </span>
              )}
              {fechaProcesoDisplay &&
                fechaProcesoDisplay !== fechaRezagaDisplay && (
                  <span>Fecha proceso: {fechaProcesoDisplay}</span>
                )}
              {proceso.tipoCarga && (
                <span>Carga: {proceso.tipoCarga.nombre}</span>
              )}
              <span>
                Entrada:{" "}
                {parseFloat(proceso.pesoEntradaKg || 0).toLocaleString(
                  "es-MX",
                  { minimumFractionDigits: 1 },
                )}{" "}
                kg ({proceso.cantidadEntrada || 0} uds)
              </span>
            </div>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          {rezagas.length > 0 && (
            <span className='text-xs font-medium text-gray-500 dark:text-gray-400'>
              {rezagas.length} registro{rezagas.length !== 1 ? "s" : ""} ·{" "}
              {totalKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg
            </span>
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='overflow-hidden'
          >
            <div className='px-4 pb-4 border-t border-gray-200 dark:border-gray-700'>
              {rezagas.length > 0 && (
                <div className='mt-3 overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead>
                      <tr className='text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        <th className='px-3 py-2'>Folio Rezaga</th>
                        <th className='px-3 py-2'>Origen</th>
                        <th className='px-3 py-2'>Tipo</th>
                        <th className='px-3 py-2'>Lote Empaque</th>
                        <th className='px-3 py-2 text-right'>Cantidad (kg)</th>
                        <th className='px-3 py-2'>Observaciones</th>
                        <th className='px-3 py-2'>Fecha</th>
                        <th className='px-3 py-2'>Estado</th>
                        <th className='px-3 py-2 text-right'>Acciones</th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                      {rezagas.map((r) => {
                        const tc =
                          tipoRezagaConfig[r.tipoRezaga] ||
                          tipoRezagaConfig.produccion;
                        const sc =
                          subtipoRezagaConfig[r.subtipoRezaga] ||
                          subtipoRezagaConfig.hoja;
                        const st =
                          statusConfig[r.status] || statusConfig.pendiente;
                        const TcIcon = tc.icon;
                        const ScIcon = sc.icon;
                        return (
                          <tr
                            key={r.id}
                            className='hover:bg-gray-50 dark:hover:bg-gray-700/30'
                          >
                            <td className='px-3 py-2 font-mono text-xs font-semibold text-amber-600 dark:text-amber-400'>
                              {getRezagaFolioDisplay(r)}
                            </td>
                            <td className='px-3 py-2'>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tc.bg}`}
                              >
                                <TcIcon className='w-3 h-3' />
                                {tc.label}
                              </span>
                            </td>
                            <td className='px-3 py-2'>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                              >
                                <ScIcon className='w-3 h-3' />
                                {sc.label}
                              </span>
                            </td>
                            <td className='px-3 py-2 text-gray-600 dark:text-gray-400'>
                              {getProcesoLoteEmpaque(r?.proceso)}
                            </td>
                            <td className='px-3 py-2 text-right font-medium text-gray-900 dark:text-white'>
                              {getRezagaCantidadDisplayKg(r).toLocaleString(
                                "es-MX",
                                { minimumFractionDigits: 1 },
                              )}
                            </td>
                            <td className='px-3 py-2 text-gray-600 dark:text-gray-400 max-w-[200px] truncate'>
                              {r.observaciones || "—"}
                            </td>
                            <td className='px-3 py-2 text-xs text-gray-600 dark:text-gray-400'>
                              {r.fecha ? String(r.fecha).split("T")[0] : "—"}
                            </td>
                            <td className='px-3 py-2'>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${st.bg}`}
                              >
                                {st.label}
                              </span>
                            </td>
                            <td className='px-3 py-2 text-right'>
                              <div className='inline-flex gap-1'>
                                {canEditRezaga && (
                                  <button
                                    onClick={() => onEditRezaga(r)}
                                    className='p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-lg text-amber-600'
                                    title='Editar rezaga'
                                    aria-label='Editar rezaga'
                                  >
                                    <Pencil className='w-4 h-4' />
                                  </button>
                                )}
                                <button
                                  onClick={() => onDeleteRezaga(r)}
                                  className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg text-red-600'
                                  title='Eliminar rezaga'
                                  aria-label='Eliminar rezaga'
                                >
                                  <Trash2 className='w-4 h-4' />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <RezagaInlineForm
                proceso={proceso}
                onSave={onAddRezaga}
                saving={saving}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

// ---------- Pendiente row with inline form ----------
const PendienteRow = ({ proceso, tipoConfig, TcIcon, onSave, saving }) => {
  const [subtipoRezaga, setSubtipoRezaga] = useState("hoja");
  const [cantidadKg, setCantidadKg] = useState("");
  const [observaciones, setObservaciones] = useState("");

  const inputClass =
    "w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm";

  const productor = proceso.productor
    ? `${proceso.productor.nombre} ${proceso.productor.apellido || ""}`.trim()
    : "—";

  const variedad = getProcesoVariedad(proceso);
  const lote = proceso.lote
    ? `${proceso.lote.nombre || proceso.lote.numeroLote || ""}`
    : "—";
  const loteEmpaque = getProcesoLoteEmpaque(proceso);

  const handleSave = () => {
    if (!cantidadKg || parseFloat(cantidadKg) <= 0) return;
    onSave({
      procesoId: proceso.id,
      entityId: proceso.entityId,
      tipoRezaga: proceso.rezagaPendienteTipo,
      subtipoRezaga,
      cantidadKg,
      observaciones: observaciones || null,
    });
    setCantidadKg("");
    setObservaciones("");
  };

  return (
    <tr className='hover:bg-gray-50 dark:hover:bg-gray-700/30'>
      <td className='px-3 py-2 font-mono text-sm font-bold text-amber-600 dark:text-amber-400'>
        {getProcesoFolioDisplay(proceso)}
      </td>
      <td className='px-3 py-2 text-gray-700 dark:text-gray-300 text-sm'>
        {productor}
      </td>
      <td className='px-3 py-2 text-gray-600 dark:text-gray-400 text-sm'>
        {variedad || "—"}
      </td>
      <td className='px-3 py-2 text-gray-600 dark:text-gray-400 text-sm'>
        {lote}
      </td>
      <td className='px-3 py-2 text-gray-600 dark:text-gray-400 text-sm'>
        {loteEmpaque}
      </td>
      <td className='px-3 py-2 text-right text-sm font-medium text-gray-900 dark:text-white'>
        {parseFloat(proceso.pesoEntradaKg || 0).toLocaleString("es-MX", {
          minimumFractionDigits: 1,
        })}
      </td>
      <td className='px-3 py-2 text-gray-600 dark:text-gray-400 text-sm'>
        {proceso.fechaProceso || "—"}
      </td>
      <td className='px-3 py-2'>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tipoConfig.bg}`}
        >
          <TcIcon className='w-3 h-3' />
          {tipoConfig.label}
        </span>
      </td>
      <td className='px-3 py-2'>
        <select
          value={subtipoRezaga}
          onChange={(e) => setSubtipoRezaga(e.target.value)}
          className={inputClass}
          aria-label='Subtipo rezaga'
        >
          <option value='hoja'>Hoja</option>
          <option value='producto'>Producto</option>
        </select>
      </td>
      <td className='px-3 py-2'>
        <input
          type='number'
          min='0.01'
          step='0.01'
          value={cantidadKg}
          onChange={(e) => setCantidadKg(e.target.value)}
          className={inputClass}
          placeholder='0.00'
          aria-label='Cantidad en kg'
        />
      </td>
      <td className='px-3 py-2'>
        <input
          type='text'
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          className={inputClass}
          placeholder='Opcional...'
          aria-label='Observaciones'
        />
      </td>
      <td className='px-3 py-2'>
        <button
          onClick={handleSave}
          disabled={saving || !cantidadKg || parseFloat(cantidadKg) <= 0}
          className='flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium disabled:opacity-50 transition-colors'
          title='Registrar rezaga'
        >
          <Plus className='w-3 h-3' />
          Registrar
        </button>
      </td>
    </tr>
  );
};

// ---------- Main View ----------
export function RezagaEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    procesosDelDia,
    pendientes,
    loadingProcesos,
    loadingPendientes,
    fetchRezagas,
    fetchProcesosDelDia,
    fetchPendientes,
    createRezaga,
    updateRezaga,
    deleteRezaga,
  } = useRezagaEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { submodule, hasSubmodulePermission } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendientesExpanded, setPendientesExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState("registradas");
  const [collapsedRegDays, setCollapsedRegDays] = useState({});
  const [pendientesLocal, setPendientesLocal] = useState([]);
  const [editingRezaga, setEditingRezaga] = useState(null);

  const canEditRezaga = submodule?.id
    ? hasSubmodulePermission(submodule.id, "edit") ||
      hasSubmodulePermission(submodule.id, "editar") ||
      hasSubmodulePermission(submodule.id, "update")
    : false;

  useEffect(() => {
    if (temporadaActiva?.id) {
      fetchProcesosDelDia(fechaSeleccionada || null);
    }
  }, [
    temporadaActiva?.id,
    empaqueActivo?.id,
    fechaSeleccionada,
    fetchProcesosDelDia,
  ]);

  useEffect(() => {
    if (temporadaActiva?.id) {
      fetchPendientes();
    }
  }, [temporadaActiva?.id, empaqueActivo?.id, fetchPendientes]);

  useEffect(() => {
    setPendientesLocal(pendientes);
  }, [pendientes]);

  const handleAddRezaga = useCallback(
    async (data) => {
      setSaving(true);
      try {
        await createRezaga({
          ...data,
          fecha: fechaSeleccionada || getTodayLocalISO(),
        });
        alert.success("Rezaga registrada");
        fetchProcesosDelDia(fechaSeleccionada || null);
        fetchRezagas();
      } catch {
        alert.error("Error al registrar rezaga");
      } finally {
        setSaving(false);
      }
    },
    [createRezaga, fechaSeleccionada, fetchProcesosDelDia, fetchRezagas, alert],
  );

  const handleDeleteRezaga = useCallback(
    (r) => {
      const folio = getRezagaFolioDisplay(r);
      confirmDelete(`Rezaga ${folio}`, async () => {
        await deleteRezaga(r.id);
        alert.success("Rezaga eliminada");
        fetchProcesosDelDia(fechaSeleccionada || null);
        fetchRezagas();
      });
    },
    [
      confirmDelete,
      deleteRezaga,
      fetchProcesosDelDia,
      fetchRezagas,
      fechaSeleccionada,
      alert,
    ],
  );

  const handleEditRezaga = useCallback(
    async (id, data) => {
      setSaving(true);
      try {
        await updateRezaga(id, data);
        alert.success("Rezaga actualizada");
        setEditingRezaga(null);
        fetchProcesosDelDia(fechaSeleccionada || null);
        fetchRezagas();
      } catch {
        alert.error("Error al actualizar");
      } finally {
        setSaving(false);
      }
    },
    [updateRezaga, fetchProcesosDelDia, fetchRezagas, fechaSeleccionada, alert],
  );

  const handleAddPendienteRezaga = useCallback(
    async (data) => {
      setSaving(true);
      try {
        await createRezaga({
          ...data,
          fecha: getTodayLocalISO(),
        });
        alert.success("Rezaga registrada");
        setPendientesLocal((prev) =>
          prev.filter(
            (p) =>
              !(
                p.id === data.procesoId &&
                p.rezagaPendienteTipo === data.tipoRezaga
              ),
          ),
        );
        fetchProcesosDelDia(fechaSeleccionada || null);
        fetchRezagas();
      } catch {
        alert.error("Error al registrar rezaga");
      } finally {
        setSaving(false);
      }
    },
    [createRezaga, fetchProcesosDelDia, fechaSeleccionada, fetchRezagas, alert],
  );

  const filteredProcesos = procesosDelDia.filter((p) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const folio = getProcesoFolioDisplay(p).toLowerCase();
    const foliosRezaga = (p.rezagasDelDia || [])
      .map((r) => getRezagaFolioDisplay(r).toLowerCase())
      .join(" ");
    const prod = p.productor
      ? `${p.productor.nombre} ${p.productor.apellido || ""}`.toLowerCase()
      : "";
    const variedad = getProcesoVariedad(p).toLowerCase();
    const lote = p.lote
      ? `${p.lote.nombre || ""} ${p.lote.numeroLote || ""}`.toLowerCase()
      : "";
    return (
      folio.includes(term) ||
      foliosRezaga.includes(term) ||
      prod.includes(term) ||
      variedad.includes(term) ||
      lote.includes(term)
    );
  });

  const totalRezagasKg = procesosDelDia.reduce((acc, p) => {
    const rezs = p.rezagasDelDia || [];
    return acc + rezs.reduce((a, r) => a + getRezagaCantidadDisplayKg(r), 0);
  }, 0);

  const totalRezagasCount = procesosDelDia.reduce(
    (acc, p) => acc + (p.rezagasDelDia?.length || 0),
    0,
  );

  const groupedRegistradasByDate = filteredProcesos
    .flatMap((proceso) => {
      const rezagas = proceso.rezagasDelDia || [];
      return rezagas.map((rezaga) => ({
        proceso,
        rezaga,
        dateKey: getDateKey(rezaga.fecha),
      }));
    })
    .reduce((acc, item) => {
      if (!acc[item.dateKey]) {
        acc[item.dateKey] = {};
      }

      const procesoId = item.proceso.id;
      if (!acc[item.dateKey][procesoId]) {
        acc[item.dateKey][procesoId] = {
          ...item.proceso,
          rezagasDelDia: [],
        };
      }

      acc[item.dateKey][procesoId].rezagasDelDia.push(item.rezaga);
      return acc;
    }, {});

  const registeredDateGroups = Object.entries(groupedRegistradasByDate)
    .map(([dateKey, procesosMap]) => {
      const procesos = Object.values(procesosMap).sort((a, b) => {
        const fa = getProcesoFolioDisplay(a);
        const fb = getProcesoFolioDisplay(b);
        return fa.localeCompare(fb);
      });

      const totalKg = procesos.reduce(
        (sum, p) =>
          sum +
          (p.rezagasDelDia || []).reduce(
            (sub, r) => sub + getRezagaCantidadDisplayKg(r),
            0,
          ),
        0,
      );

      const rezagaCount = procesos.reduce(
        (sum, p) => sum + (p.rezagasDelDia?.length || 0),
        0,
      );

      return { dateKey, procesos, totalKg, rezagaCount };
    })
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  const handleExportExcel = () => {
    const rows = filteredProcesos.flatMap((proceso) => {
      const folio = getProcesoFolioDisplay(proceso);
      const productor = proceso.productor
        ? `${proceso.productor.nombre} ${proceso.productor.apellido || ""}`.trim()
        : "";
      const lote = proceso.lote?.nombre || proceso.lote?.numeroLote || "";
      const variedad = getProcesoVariedad(proceso);

      return (proceso.rezagasDelDia || []).map((rezaga) => ({
        Folio: folio,
        Fecha: getDateKey(rezaga.fecha),
        Productor: productor,
        Lote: lote,
        Variedad: variedad,
        Tipo:
          tipoRezagaConfig[rezaga.tipoRezaga || rezaga.tipo_rezaga]?.label ||
          rezaga.tipoRezaga ||
          rezaga.tipo_rezaga ||
          "",
        Subtipo:
          subtipoRezagaConfig[rezaga.subtipoRezaga || rezaga.subtipo_rezaga]
            ?.label ||
          rezaga.subtipoRezaga ||
          rezaga.subtipo_rezaga ||
          "",
        "Cantidad (kg)": Number(getRezagaCantidadDisplayKg(rezaga) || 0),
        Observaciones: rezaga.observaciones || "",
      }));
    });

    const ok = exportRowsToExcel({
      rows,
      fileName: `rezaga_empaque_${getTodayLocalISO()}.xlsx`,
      sheetName: "Rezaga",
      emptyMessage: "No hay rezaga registrada para exportar",
      alert,
    });

    if (ok) alert.success("Rezaga exportada a Excel");
  };

  if (!temporadaActiva)
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada
          </p>
        </Card>
      </div>
    );

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Trash"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Rezaga"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Registro de rezaga por folio procesado
            </p>
            <p className='text-xs text-amber-600 dark:text-amber-400 mt-1'>
              El historial de rezaga se mantiene visible aunque ya exista
              salida.
            </p>
          </div>
        </div>
      </div>

      {/* Filtros + stats */}
      <Card className='p-4'>
        <div className='flex flex-col sm:flex-row items-start sm:items-center gap-4'>
          <div className='flex items-center gap-2'>
            <Calendar className='w-5 h-5 text-amber-600' />
            <label
              htmlFor='fechaRezaga'
              className='text-sm font-medium text-gray-700 dark:text-gray-300'
            >
              Filtrar por fecha:
            </label>
            <input
              id='fechaRezaga'
              type='date'
              value={fechaSeleccionada}
              onChange={(e) => setFechaSeleccionada(e.target.value)}
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
            {fechaSeleccionada && (
              <button
                onClick={() => setFechaSeleccionada("")}
                className='px-2 py-1.5 text-xs text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors'
                title='Quitar filtro de fecha'
              >
                Quitar filtro
              </button>
            )}
          </div>
          <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
            <span>
              <strong className='text-gray-900 dark:text-white'>
                {procesosDelDia.length}
              </strong>{" "}
              folios
            </span>
            <span>
              <strong className='text-gray-900 dark:text-white'>
                {totalRezagasCount}
              </strong>{" "}
              rezagas
            </span>
            <span>
              <strong className='text-amber-600 dark:text-amber-400'>
                {totalRezagasKg.toLocaleString("es-MX", {
                  minimumFractionDigits: 1,
                })}
              </strong>{" "}
              kg total
            </span>
          </div>
          <div className='flex-1' />
          <button
            onClick={handleExportExcel}
            disabled={totalRezagasCount === 0}
            className='inline-flex items-center gap-2 px-3 py-2 text-sm border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-4 h-4' /> Excel
          </button>
          <div className='relative w-full sm:w-64'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Buscar folio, productor, lote...'
              className='w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className='flex gap-1 bg-gray-100 dark:bg-gray-700/50 p-1 rounded-xl max-w-md'>
        <button
          onClick={() => setActiveTab("pendientes")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === "pendientes"
              ? "bg-white dark:bg-gray-800 text-amber-700 dark:text-amber-300 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <AlertTriangle className='w-4 h-4' />
          Pendientes
          {pendientesLocal.length > 0 && (
            <span className='px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-bold'>
              {pendientesLocal.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("registradas")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === "registradas"
              ? "bg-white dark:bg-gray-800 text-amber-700 dark:text-amber-300 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <Trash className='w-4 h-4' />
          Registradas
        </button>
      </div>

      {/* Pendientes de rezaga */}
      {activeTab === "pendientes" && pendientesLocal.length > 0 && (
        <Card className='overflow-hidden'>
          <button
            type='button'
            onClick={() => setPendientesExpanded(!pendientesExpanded)}
            className='w-full flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors text-left'
          >
            <div className='flex items-center gap-3'>
              {pendientesExpanded ? (
                <ChevronDown className='w-5 h-5 text-amber-600' />
              ) : (
                <ChevronRight className='w-5 h-5 text-amber-600' />
              )}
              <AlertTriangle className='w-5 h-5 text-amber-600' />
              <span className='font-semibold text-gray-800 dark:text-white'>
                Pendientes de Rezaga
              </span>
            </div>
            <span className='px-2.5 py-0.5 rounded-full bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 text-sm font-bold'>
              {pendientesLocal.length}
            </span>
          </button>

          <AnimatePresence>
            {pendientesExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className='overflow-hidden'
              >
                <div className='p-4 border-t border-amber-200 dark:border-amber-800/50 space-y-3'>
                  <p className='text-sm text-gray-600 dark:text-gray-400'>
                    Estos folios completaron una etapa sin registrar rezaga.
                    Registra la rezaga correspondiente.
                  </p>
                  {loadingPendientes ? (
                    <div className='text-center py-4 text-gray-500 dark:text-gray-400 text-sm'>
                      Cargando pendientes...
                    </div>
                  ) : (
                    <div className='overflow-x-auto'>
                      <table className='w-full text-sm'>
                        <thead>
                          <tr className='text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-700/50'>
                            <th className='px-3 py-2'>Folio</th>
                            <th className='px-3 py-2'>Productor</th>
                            <th className='px-3 py-2'>Variedad</th>
                            <th className='px-3 py-2'>Lote</th>
                            <th className='px-3 py-2'>Lote Empaque</th>
                            <th className='px-3 py-2 text-right'>
                              Peso Entrada
                            </th>
                            <th className='px-3 py-2'>Fecha Proceso</th>
                            <th className='px-3 py-2'>Etapa Pendiente</th>
                            <th className='px-3 py-2'>Tipo</th>
                            <th className='px-3 py-2'>Cantidad (kg)</th>
                            <th className='px-3 py-2'>Observaciones</th>
                            <th className='px-3 py-2'></th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                          {pendientesLocal.map((p) => {
                            const tc =
                              tipoRezagaConfig[p.rezagaPendienteTipo] ||
                              tipoRezagaConfig.produccion;
                            const TcIcon = tc.icon;
                            return (
                              <PendienteRow
                                key={`${p.id}-${p.rezagaPendienteTipo}`}
                                proceso={p}
                                tipoConfig={tc}
                                TcIcon={TcIcon}
                                onSave={handleAddPendienteRezaga}
                                saving={saving}
                              />
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      {activeTab === "pendientes" &&
        !loadingPendientes &&
        pendientesLocal.length === 0 && (
          <Card className='p-12 text-center'>
            <AlertTriangle className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
            <p className='text-gray-500 dark:text-gray-400'>
              No hay pendientes por capturar
            </p>
          </Card>
        )}

      {/* Procesos list */}
      {activeTab === "registradas" && loadingProcesos ? (
        <LoadingScreen message='Cargando folios...' />
      ) : activeTab === "registradas" && filteredProcesos.length === 0 ? (
        <Card className='p-12 text-center'>
          <Trash className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search
              ? "Sin resultados para la búsqueda"
              : "No hay folios con rezaga registrada"}
          </p>
        </Card>
      ) : activeTab === "registradas" ? (
        <div className='space-y-3'>
          {registeredDateGroups.map((group) => {
            const isCollapsed = !!collapsedRegDays[group.dateKey];

            return (
              <Card key={group.dateKey} className='overflow-hidden'>
                <button
                  type='button'
                  onClick={() =>
                    setCollapsedRegDays((prev) => ({
                      ...prev,
                      [group.dateKey]: !prev[group.dateKey],
                    }))
                  }
                  className='w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/40 hover:bg-gray-100 dark:hover:bg-gray-700/70 transition-colors text-left'
                >
                  <div className='flex items-center gap-3'>
                    {isCollapsed ? (
                      <ChevronRight className='w-5 h-5 text-gray-500' />
                    ) : (
                      <ChevronDown className='w-5 h-5 text-gray-500' />
                    )}
                    <Calendar className='w-5 h-5 text-amber-600' />
                    <span className='font-semibold text-gray-800 dark:text-white capitalize'>
                      {formatDateKey(group.dateKey)}
                    </span>
                    <span className='px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 text-xs font-medium'>
                      {group.procesos.length} folio
                      {group.procesos.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className='text-right'>
                    <div className='text-sm font-semibold text-gray-900 dark:text-white'>
                      {group.rezagaCount} rezaga
                      {group.rezagaCount !== 1 ? "s" : ""}
                    </div>
                    <div className='text-xs text-amber-600 dark:text-amber-400 font-medium'>
                      {group.totalKg.toLocaleString("es-MX", {
                        minimumFractionDigits: 1,
                      })}{" "}
                      kg
                    </div>
                  </div>
                </button>

                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='p-3 space-y-3 border-t border-gray-200 dark:border-gray-700'>
                        {group.procesos.map((p) => (
                          <motion.div
                            key={`${group.dateKey}-${p.id}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            <ProcesoRezagaCard
                              proceso={p}
                              rezagasOverride={p.rezagasDelDia}
                              dateGroupKey={group.dateKey}
                              onAddRezaga={handleAddRezaga}
                              onDeleteRezaga={handleDeleteRezaga}
                              onEditRezaga={setEditingRezaga}
                              canEditRezaga={canEditRezaga}
                              saving={saving}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* Modal editar rezaga */}
      {editingRezaga && canEditRezaga && (
        <EditRezagaModal
          rezaga={editingRezaga}
          onSave={handleEditRezaga}
          onClose={() => setEditingRezaga(null)}
          saving={saving}
        />
      )}
    </div>
  );
}

export default RezagaEmpaqueView;

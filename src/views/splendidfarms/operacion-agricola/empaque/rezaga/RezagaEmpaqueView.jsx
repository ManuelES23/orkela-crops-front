import { useState, useCallback, useEffect, useMemo, useRef } from "react";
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
  Printer,
  Scale,
  Save,
  QrCode,
} from "lucide-react";
import { useRezagaEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTiposCargaOA } from "../../../../../hooks/splendidfarms/operacion-agricola/shared/useTiposCargaOA";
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
import { QRCodeSVG } from "qrcode.react";
import { renderToStaticMarkup } from "react-dom/server";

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
const EditRezagaModal = ({
  rezaga,
  onSave,
  onClose,
  saving,
  procesosDisponibles = [],
}) => {
  const [fecha, setFecha] = useState(
    rezaga?.fecha ? String(rezaga.fecha).split("T")[0] : "",
  );
  const [cantidadKg, setCantidadKg] = useState(
    rezaga?.cantidadKg ? String(rezaga.cantidadKg) : "",
  );
  const [procesoId, setProcesoId] = useState(String(rezaga?.procesoId || ""));

  const getProcesoVariedad = (p) =>
    p?.etapa?.variedad?.nombre ||
    p?.recepcion?.variedad?.nombre ||
    p?.recepcion?.salidaCampo?.variedad?.nombre ||
    "";

  const handleSubmit = (e) => {
    e.preventDefault();
    const kg = parseFloat(cantidadKg);
    if (!fecha || !Number.isFinite(kg) || kg <= 0) return;
    const payload = { fecha, cantidadKg: kg };
    if (procesoId) {
      payload.procesoId = parseInt(procesoId, 10);
    }
    onSave(rezaga.id, payload);
  };

  const procesoActual = procesosDisponibles.find(
    (p) => String(p.id) === procesoId,
  );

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
          Folio rezaga:{" "}
          <span className='font-mono font-medium text-amber-600 dark:text-amber-400'>
            {rezaga.folioRezaga || "—"}
          </span>
        </p>
        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* Selector de folio de proceso (si hay disponibles) */}
          {procesosDisponibles.length > 0 && (
            <div>
              <label
                htmlFor='edit-proceso-rezaga'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Folio de recepción / proceso
              </label>
              <select
                id='edit-proceso-rezaga'
                value={procesoId}
                onChange={(e) => setProcesoId(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              >
                <option value=''>— Sin cambio —</option>
                {procesosDisponibles.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.folioProceso}
                    {p.productor
                      ? ` · ${p.productor.nombre} ${p.productor.apellido || ""}`.trimEnd()
                      : ""}
                    {getProcesoVariedad(p) ? ` · ${getProcesoVariedad(p)}` : ""}
                  </option>
                ))}
              </select>
              {procesoActual && (
                <p className='mt-1 text-xs text-green-600 dark:text-green-400'>
                  Seleccionado: {procesoActual.folioProceso}
                  {getProcesoVariedad(procesoActual) &&
                    ` · ${getProcesoVariedad(procesoActual)}`}
                </p>
              )}
            </div>
          )}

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

const EditTarimaModal = ({ tarima, onSave, onClose, saving }) => {
  const [fecha, setFecha] = useState(
    tarima?.fecha ? String(tarima.fecha).split("T")[0] : getTodayLocalISO(),
  );
  const [tipoRezaga, setTipoRezaga] = useState(
    tarima?.tipoRezaga || tarima?.tipo_rezaga || "produccion",
  );
  const [totalCajas, setTotalCajas] = useState(
    String(tarima?.totalCajas || tarima?.total_cajas || 0),
  );
  const [pesoBasculaKg, setPesoBasculaKg] = useState(
    String(tarima?.pesoBasculaKg || tarima?.peso_bascula_kg || 0),
  );
  const [observaciones, setObservaciones] = useState(
    tarima?.observaciones || "",
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const cajas = parseInt(totalCajas, 10);
    const peso = parseFloat(pesoBasculaKg);
    if (!fecha || !Number.isFinite(cajas) || cajas <= 0) return;
    if (!Number.isFinite(peso) || peso <= 0) return;

    onSave(tarima.id, {
      fecha,
      tipoRezaga,
      totalCajas: cajas,
      pesoBasculaKg: peso,
      cantidadKg: peso,
      observaciones: observaciones || null,
    });
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div
        className='absolute inset-0 bg-black/50'
        onClick={onClose}
        aria-hidden='true'
      />
      <div className='relative bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md'>
        <div className='flex items-center justify-between mb-4'>
          <h3 className='font-semibold text-gray-900 dark:text-white text-lg'>
            Editar tarima
          </h3>
          <button
            onClick={onClose}
            className='p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha
              </label>
              <input
                type='date'
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Origen
              </label>
              <select
                value={tipoRezaga}
                onChange={(e) => setTipoRezaga(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              >
                <option value='produccion'>Producción</option>
                <option value='lavado'>Lavado</option>
              </select>
            </div>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Cajas
              </label>
              <input
                type='number'
                min='1'
                value={totalCajas}
                onChange={(e) => setTotalCajas(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Peso báscula (kg)
              </label>
              <input
                type='number'
                min='0.01'
                step='0.01'
                value={pesoBasculaKg}
                onChange={(e) => setPesoBasculaKg(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <input
              type='text'
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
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
              disabled={saving}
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

const RezagaTarimaBoletaModal = ({ rezaga, onClose }) => {
  const printRef = useRef(null);

  const folioRezaga = getRezagaFolioDisplay(rezaga);
  const folioProceso = getProcesoFolioDisplay(rezaga?.proceso || {});
  const variedad = getProcesoVariedad(rezaga?.proceso || {});
  const tipoRezaga = rezaga?.tipoRezaga || rezaga?.tipo_rezaga || "produccion";
  const origenLabel =
    tipoRezagaConfig[tipoRezaga]?.label ||
    String(tipoRezaga || "").replaceAll("_", " ");
  const tipoCarga = rezaga?.tipoCarga?.nombre || "—";
  const totalCajas = Number(rezaga?.totalCajas || rezaga?.total_cajas || 0);
  const pesoBascula = Number(
    rezaga?.pesoBasculaKg || rezaga?.peso_bascula_kg || rezaga?.cantidadKg || 0,
  );
  const fecha = String(rezaga?.fecha || "").split("T")[0] || getTodayLocalISO();
  const qrValue = folioRezaga || String(rezaga?.id || "tarima");

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const w = window.open("", "_blank", "width=1200,height=900");
    if (!w) return;

    const esc = (value) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    w.document.write(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Boleta ${esc(folioRezaga)}</title>
<style>
  @page { size: 4in 3in; margin: 0.12in; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; }
  .label { width: 3.76in; height: 2.76in; border: 2px solid #111; border-radius: 8px; padding: 0.08in; display: grid; grid-template-columns: 1fr 1.2in; gap: 0.08in; }
  .left { display:flex; flex-direction:column; min-width:0; }
  .title { font-size: 14pt; font-weight: 900; margin: 0; }
  .sub { font-size: 9pt; margin-top: 0.02in; }
  .grid { margin-top: 0.08in; display:grid; grid-template-columns: 1fr 1fr; gap: 0.04in 0.08in; }
  .k { font-size: 7pt; color:#555; text-transform:uppercase; font-weight:700; letter-spacing:0.03em; }
  .v { font-size: 9pt; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .footer { margin-top:auto; display:flex; justify-content:space-between; align-items:flex-end; border-top: 1px dashed #333; padding-top:0.05in; }
  .big { font-size: 17pt; font-weight: 900; line-height:1; }
  .right { border: 1.5px solid #111; border-radius: 8px; display:flex; align-items:center; justify-content:center; padding: 0.04in; }
  .right svg { width: 1.03in !important; height: 1.03in !important; }
</style></head><body>
<div class="label">
  <div class="left">
    <p class="title">${esc(folioRezaga)}</p>
    <p class="sub">Folio proceso: ${esc(folioProceso)}</p>

    <div class="grid">
      <div><div class="k">Fecha</div><div class="v">${esc(fecha)}</div></div>
      <div><div class="k">Tipo Carga</div><div class="v">${esc(tipoCarga)}</div></div>
      <div><div class="k">Origen</div><div class="v">${esc(origenLabel)}</div></div>
      <div><div class="k">Variedad</div><div class="v">${esc(variedad || "—")}</div></div>
      <div><div class="k">Modo</div><div class="v">Tarima</div></div>
    </div>

    <div class="footer">
      <div>
        <div class="k">Cajas</div>
        <div class="big">${esc(totalCajas || 0)}</div>
      </div>
      <div style="text-align:right;">
        <div class="k">Peso báscula</div>
        <div class="big" style="font-size:14pt;">${esc(pesoBascula.toFixed(2))} kg</div>
      </div>
    </div>
  </div>
  <div class="right">${printContent.querySelector(".qr-container")?.innerHTML || ""}</div>
</div>
</body></html>`);

    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 300);
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden'
      >
        <div className='flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700'>
          <h3 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <QrCode className='w-5 h-5 text-amber-600' />
            Boleta Tarima
          </h3>
          <button
            onClick={onClose}
            className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='p-5' ref={printRef}>
          <div className='grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 border-2 border-gray-900 dark:border-gray-100 rounded-xl p-4'>
            <div>
              <p className='text-3xl font-black font-mono tracking-wide text-gray-900 dark:text-white'>
                {folioRezaga}
              </p>
              <p className='text-sm mt-1 text-gray-600 dark:text-gray-400'>
                Folio proceso: {folioProceso}
              </p>

              <div className='mt-4 grid grid-cols-2 gap-3 text-sm'>
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Fecha
                  </p>
                  <p className='font-semibold text-gray-900 dark:text-white'>
                    {fecha}
                  </p>
                </div>
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Tipo de carga
                  </p>
                  <p className='font-semibold text-gray-900 dark:text-white'>
                    {tipoCarga}
                  </p>
                </div>
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Origen
                  </p>
                  <p className='font-semibold text-gray-900 dark:text-white'>
                    {origenLabel}
                  </p>
                </div>
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Variedad
                  </p>
                  <p className='font-semibold text-gray-900 dark:text-white'>
                    {variedad || "—"}
                  </p>
                </div>
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Modo
                  </p>
                  <p className='font-semibold text-gray-900 dark:text-white'>
                    Tarima
                  </p>
                </div>
              </div>

              <div className='mt-4 pt-3 border-t border-dashed border-gray-300 dark:border-gray-600 flex items-end justify-between'>
                <div>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Cajas
                  </p>
                  <p className='text-4xl font-black text-gray-900 dark:text-white leading-none'>
                    {totalCajas || 0}
                  </p>
                </div>
                <div className='text-right'>
                  <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                    Peso báscula
                  </p>
                  <p className='text-2xl font-black text-gray-900 dark:text-white leading-none'>
                    {pesoBascula.toFixed(2)} kg
                  </p>
                </div>
              </div>
            </div>

            <div className='flex items-center justify-center border border-gray-800 dark:border-gray-300 rounded-lg p-3'>
              <div className='qr-container'>
                <QRCodeSVG
                  value={qrValue}
                  size={220}
                  level='M'
                  includeMargin={false}
                />
              </div>
            </div>
          </div>
        </div>

        <div className='flex gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            className='flex-1 px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
          >
            Cerrar
          </button>
          <button
            onClick={handlePrint}
            className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors font-medium'
          >
            <Printer className='w-4 h-4' />
            Imprimir boleta
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ---------- Main View ----------
export function RezagaEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    rezagas,
    procesosDelDia,
    pendientes,
    foliosProcesando,
    loadingProcesos,
    loadingPendientes,
    loadingFoliosProcesando,
    fetchRezagas,
    fetchProcesosDelDia,
    fetchPendientes,
    fetchFoliosProcesando,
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
  const [editingTarima, setEditingTarima] = useState(null);
  const [printingTarima, setPrintingTarima] = useState(null);
  const [selectedTarimaIds, setSelectedTarimaIds] = useState([]);
  const [collapsedTarimaDays, setCollapsedTarimaDays] = useState({});
  const [tarimaForm, setTarimaForm] = useState({
    procesoId: "",
    tipoRezaga: "produccion",
    tipoCargaId: "",
    totalCajas: "",
    pesoBasculaKg: "",
    observaciones: "",
  });

  const selectedTarimaProceso = useMemo(
    () =>
      foliosProcesando.find(
        (p) => String(p.id) === String(tarimaForm.procesoId),
      ) || null,
    [foliosProcesando, tarimaForm.procesoId],
  );

  const cultivoIdTarima =
    selectedTarimaProceso?.etapa?.variedad?.cultivo?.id ||
    selectedTarimaProceso?.recepcion?.variedad?.cultivo?.id ||
    null;

  const {
    tiposCarga,
    loading: loadingTiposCarga,
    fetchTiposCarga,
  } = useTiposCargaOA(cultivoIdTarima);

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
    if (temporadaActiva?.id) {
      fetchFoliosProcesando();
    }
  }, [temporadaActiva?.id, empaqueActivo?.id, fetchFoliosProcesando]);

  useEffect(() => {
    if (activeTab === "tarimas") {
      fetchTiposCarga(cultivoIdTarima || null);
    }
  }, [activeTab, cultivoIdTarima, fetchTiposCarga]);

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

  const handleEditTarima = useCallback(
    async (id, data) => {
      setSaving(true);
      try {
        await updateRezaga(id, data);
        alert.success("Tarima actualizada");
        setEditingTarima(null);
        fetchRezagas();
        fetchProcesosDelDia(fechaSeleccionada || null);
        fetchFoliosProcesando();
      } catch {
        alert.error("Error al actualizar tarima");
      } finally {
        setSaving(false);
      }
    },
    [
      updateRezaga,
      alert,
      fetchRezagas,
      fetchProcesosDelDia,
      fechaSeleccionada,
      fetchFoliosProcesando,
    ],
  );

  const handleDeleteTarima = useCallback(
    (tarima) => {
      const folio = getRezagaFolioDisplay(tarima);
      confirmDelete(`Tarima ${folio}`, async () => {
        await deleteRezaga(tarima.id);
        alert.success("Tarima eliminada");
        fetchRezagas();
        fetchProcesosDelDia(fechaSeleccionada || null);
        fetchFoliosProcesando();
      });
    },
    [
      confirmDelete,
      deleteRezaga,
      alert,
      fetchRezagas,
      fetchProcesosDelDia,
      fechaSeleccionada,
      fetchFoliosProcesando,
    ],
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

  const handleAddTarimaRezaga = useCallback(async () => {
    if (!selectedTarimaProceso) {
      alert.error("Selecciona un folio en proceso");
      return;
    }
    if (!tarimaForm.tipoCargaId) {
      alert.error("Selecciona el tipo de carga");
      return;
    }
    if (!tarimaForm.totalCajas || parseInt(tarimaForm.totalCajas, 10) <= 0) {
      alert.error("Captura una cantidad de cajas válida");
      return;
    }
    if (
      !tarimaForm.pesoBasculaKg ||
      parseFloat(tarimaForm.pesoBasculaKg) <= 0
    ) {
      alert.error("Captura el peso báscula de la tarima");
      return;
    }

    setSaving(true);
    try {
      const result = await createRezaga({
        procesoId: selectedTarimaProceso.id,
        entityId: selectedTarimaProceso.entityId || empaqueActivo?.id,
        tipoRezaga: tarimaForm.tipoRezaga,
        subtipoRezaga: "producto",
        fecha: getTodayLocalISO(),
        modoRegistro: "tarima",
        tipoCargaId: parseInt(tarimaForm.tipoCargaId, 10),
        totalCajas: parseInt(tarimaForm.totalCajas, 10),
        pesoBasculaKg: parseFloat(tarimaForm.pesoBasculaKg),
        cantidadKg: parseFloat(tarimaForm.pesoBasculaKg),
        observaciones: tarimaForm.observaciones || null,
      });

      alert.success("Tarima de rezaga registrada");
      setTarimaForm((prev) => ({
        ...prev,
        totalCajas: "",
        pesoBasculaKg: "",
        observaciones: "",
      }));
      fetchRezagas();
      fetchProcesosDelDia(fechaSeleccionada || null);
      fetchFoliosProcesando();
      if (result?.data) {
        setPrintingTarima(result.data);
      }
    } catch {
      alert.error("Error al registrar tarima de rezaga");
    } finally {
      setSaving(false);
    }
  }, [
    selectedTarimaProceso,
    tarimaForm,
    createRezaga,
    empaqueActivo?.id,
    alert,
    fetchRezagas,
    fetchProcesosDelDia,
    fechaSeleccionada,
    fetchFoliosProcesando,
  ]);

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

  const tarimasRegistradas = useMemo(
    () =>
      (rezagas || [])
        .filter(
          (r) => String(r?.modoRegistro || r?.modo_registro || "") === "tarima",
        )
        .sort((a, b) => {
          const fa = String(a?.fecha || "");
          const fb = String(b?.fecha || "");
          if (fa !== fb) return fb.localeCompare(fa);
          return Number(b?.id || 0) - Number(a?.id || 0);
        }),
    [rezagas],
  );

  const tarimaDateGroups = useMemo(() => {
    const grouped = tarimasRegistradas.reduce((acc, tarima) => {
      const dateKey = getDateKey(tarima?.fecha);
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(tarima);
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([dateKey, tarimas]) => {
        const totalCajas = tarimas.reduce(
          (sum, t) => sum + Number(t?.totalCajas || t?.total_cajas || 0),
          0,
        );
        const totalPeso = tarimas.reduce(
          (sum, t) => sum + Number(t?.pesoBasculaKg || t?.peso_bascula_kg || 0),
          0,
        );
        return { dateKey, tarimas, totalCajas, totalPeso };
      })
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [tarimasRegistradas]);

  useEffect(() => {
    const validIds = new Set(tarimasRegistradas.map((t) => t.id));
    setSelectedTarimaIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [tarimasRegistradas]);

  const toggleTarimaSelection = useCallback((id) => {
    setSelectedTarimaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const toggleDaySelection = useCallback((tarimas) => {
    const ids = tarimas.map((t) => t.id);
    setSelectedTarimaIds((prev) => {
      const allSelected = ids.every((id) => prev.includes(id));
      if (allSelected) {
        return prev.filter((id) => !ids.includes(id));
      }
      const set = new Set(prev);
      ids.forEach((id) => set.add(id));
      return Array.from(set);
    });
  }, []);

  const toggleAllTarimasSelection = useCallback(() => {
    setSelectedTarimaIds((prev) => {
      if (prev.length === tarimasRegistradas.length) return [];
      return tarimasRegistradas.map((t) => t.id);
    });
  }, [tarimasRegistradas]);

  const selectedTarimas = useMemo(
    () => tarimasRegistradas.filter((t) => selectedTarimaIds.includes(t.id)),
    [tarimasRegistradas, selectedTarimaIds],
  );

  const handlePrintSelectedTarimas = useCallback(() => {
    if (!selectedTarimas.length) {
      alert.warning("Selecciona al menos una boleta de tarima para imprimir");
      return;
    }

    const w = window.open("", "_blank", "width=1200,height=900");
    if (!w) return;

    const esc = (value) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    const cardTemplates = selectedTarimas.map((rezaga) => {
      const folioRezaga = getRezagaFolioDisplay(rezaga);
      const qrValue = folioRezaga || String(rezaga?.id || "tarima");
      const qrSvg = renderToStaticMarkup(
        <QRCodeSVG
          value={qrValue}
          size={112}
          level='M'
          includeMargin={false}
        />,
      );
      const folioProceso = getProcesoFolioDisplay(rezaga?.proceso || {});
      const variedad = getProcesoVariedad(rezaga?.proceso || {});
      const loteEmpaque = getProcesoLoteEmpaque(rezaga?.proceso || {});
      const tipoRezaga =
        rezaga?.tipoRezaga || rezaga?.tipo_rezaga || "produccion";
      const origenLabel =
        tipoRezagaConfig[tipoRezaga]?.label ||
        String(tipoRezaga || "").replaceAll("_", " ");
      const tipoCarga =
        rezaga?.tipoCarga?.nombre || rezaga?.tipo_carga?.nombre || "—";
      const totalCajas = Number(rezaga?.totalCajas || rezaga?.total_cajas || 0);
      const pesoBascula = Number(
        rezaga?.pesoBasculaKg ||
          rezaga?.peso_bascula_kg ||
          rezaga?.cantidadKg ||
          0,
      );
      const fecha =
        String(rezaga?.fecha || "").split("T")[0] || getTodayLocalISO();

      return `
          <article class="label">
            <div class="left">
              <p class="title">${esc(folioRezaga)}</p>
              <p class="sub">Folio proceso: ${esc(folioProceso)}</p>

              <div class="grid">
                <div><div class="k">Fecha</div><div class="v">${esc(fecha)}</div></div>
                <div><div class="k">Tipo Carga</div><div class="v">${esc(tipoCarga)}</div></div>
                <div><div class="k">Origen</div><div class="v">${esc(origenLabel)}</div></div>
                <div><div class="k">Variedad</div><div class="v">${esc(variedad || "—")}</div></div>
                <div><div class="k">Lote Empaque</div><div class="v">${esc(loteEmpaque || "—")}</div></div>
                <div><div class="k">Modo</div><div class="v">Tarima</div></div>
              </div>

              <div class="footer">
                <div>
                  <div class="k">Cajas</div>
                  <div class="big">${esc(totalCajas || 0)}</div>
                </div>
                <div style="text-align:right;">
                  <div class="k">Peso báscula</div>
                  <div class="big big-peso">${esc(pesoBascula.toFixed(2))} kg</div>
                </div>
              </div>
            </div>
            <div class="right">
              <div class="qr-container">
                ${qrSvg}
              </div>
            </div>
          </article>
        `;
    });

    const chunkSize = 8;
    const pagesHtml = Array.from(
      { length: Math.ceil(selectedTarimas.length / chunkSize) },
      (_, i) =>
        `<section class="sheet">${cardTemplates
          .slice(i * chunkSize, (i + 1) * chunkSize)
          .join("")}</section>`,
    ).join("");

    w.document.write(`<!doctype html>
<html><head><meta charset="utf-8"><title>Boletas de tarimas</title>
<style>
  @page { size: letter; margin: 0.2in; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; }
  .sheet {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(4, minmax(0, 1fr));
    gap: 0.08in;
    min-height: calc(11in - 0.4in);
  }
  .sheet + .sheet { page-break-before: always; }
  .label {
    border: 2px solid #111;
    border-radius: 8px;
    padding: 0.08in;
    display: grid;
    grid-template-columns: 1fr 1.08in;
    gap: 0.08in;
    break-inside: avoid;
    min-height: 2.5in;
  }
  .left { display: flex; flex-direction: column; min-width: 0; }
  .title { font-size: 14pt; font-weight: 900; margin: 0; line-height: 1.05; }
  .sub { font-size: 9pt; margin: 0.02in 0 0; }
  .grid { margin-top: 0.07in; display: grid; grid-template-columns: 1fr 1fr; gap: 0.04in 0.06in; }
  .k { font-size: 7.2pt; color: #555; text-transform: uppercase; font-weight: 700; letter-spacing: 0.03em; }
  .v { font-size: 9.2pt; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .footer { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px dashed #333; padding-top: 0.04in; }
  .big { font-size: 15pt; font-weight: 900; line-height: 1; }
  .big-peso { font-size: 12.5pt; }
  .right {
    border: 1.5px solid #111;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.04in;
  }
  .qr-container {
    display: flex;
    align-items: center;
  }
  .qr-container svg { width: 0.9in !important; height: 0.9in !important; }
</style></head>
<body><main>${pagesHtml}</main></body></html>`);

    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 300);
  }, [selectedTarimas, alert]);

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
      <div className='flex gap-1 bg-gray-100 dark:bg-gray-700/50 p-1 rounded-xl max-w-2xl'>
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
        <button
          onClick={() => setActiveTab("tarimas")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === "tarimas"
              ? "bg-white dark:bg-gray-800 text-amber-700 dark:text-amber-300 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <Scale className='w-4 h-4' />
          Tarimas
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

      {activeTab === "tarimas" && (
        <div className='space-y-4'>
          <Card className='p-4 sm:p-5'>
            <h3 className='text-base font-semibold text-gray-900 dark:text-white mb-4'>
              Captura por tarima
            </h3>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3'>
              <div className='lg:col-span-2'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Folio en proceso
                </label>
                <select
                  value={tarimaForm.procesoId}
                  onChange={(e) =>
                    setTarimaForm((prev) => ({
                      ...prev,
                      procesoId: e.target.value,
                      tipoCargaId: "",
                    }))
                  }
                  className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-amber-500 text-sm'
                >
                  <option value=''>Selecciona folio</option>
                  {foliosProcesando.map((p) => (
                    <option key={p.id} value={p.id}>
                      {getProcesoFolioDisplay(p)}
                    </option>
                  ))}
                </select>
                {loadingFoliosProcesando && (
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                    Cargando folios en proceso...
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Origen de rezaga
                </label>
                <select
                  value={tarimaForm.tipoRezaga}
                  onChange={(e) =>
                    setTarimaForm((prev) => ({
                      ...prev,
                      tipoRezaga: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-amber-500 text-sm'
                >
                  <option value='produccion'>Producción</option>
                  <option value='lavado'>Lavado</option>
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Tipo carga
                </label>
                <select
                  value={tarimaForm.tipoCargaId}
                  onChange={(e) =>
                    setTarimaForm((prev) => ({
                      ...prev,
                      tipoCargaId: e.target.value,
                    }))
                  }
                  disabled={!selectedTarimaProceso}
                  className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white disabled:opacity-60 focus:ring-2 focus:ring-amber-500 text-sm'
                >
                  <option value=''>Selecciona tipo</option>
                  {tiposCarga.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
                {loadingTiposCarga && (
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                    Cargando tipos de carga...
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Cajas
                </label>
                <input
                  type='number'
                  min='1'
                  value={tarimaForm.totalCajas}
                  onChange={(e) =>
                    setTarimaForm((prev) => ({
                      ...prev,
                      totalCajas: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-amber-500 text-sm'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Peso báscula (kg)
                </label>
                <input
                  type='number'
                  min='0.01'
                  step='0.01'
                  value={tarimaForm.pesoBasculaKg}
                  onChange={(e) =>
                    setTarimaForm((prev) => ({
                      ...prev,
                      pesoBasculaKg: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-amber-500 text-sm'
                />
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-3 mt-3'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Variedad (desde folio)
                </label>
                <input
                  type='text'
                  readOnly
                  value={
                    selectedTarimaProceso
                      ? getProcesoVariedad(selectedTarimaProceso)
                      : ""
                  }
                  className='w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30 text-gray-700 dark:text-gray-200 text-sm'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Observaciones
                </label>
                <input
                  type='text'
                  value={tarimaForm.observaciones}
                  onChange={(e) =>
                    setTarimaForm((prev) => ({
                      ...prev,
                      observaciones: e.target.value,
                    }))
                  }
                  placeholder='Opcional'
                  className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-amber-500 text-sm'
                />
              </div>
            </div>

            <div className='flex justify-end mt-4'>
              <button
                onClick={handleAddTarimaRezaga}
                disabled={saving}
                className='inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium disabled:opacity-50'
              >
                <Save className='w-4 h-4' />
                {saving ? "Guardando..." : "Registrar tarima"}
              </button>
            </div>
          </Card>

          <Card className='p-4 sm:p-5'>
            <h3 className='text-base font-semibold text-gray-900 dark:text-white mb-4'>
              Boletas de tarimas registradas
            </h3>
            {tarimasRegistradas.length === 0 ? (
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                No hay tarimas registradas.
              </p>
            ) : (
              <div className='space-y-4'>
                <div className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-700/30'>
                  <div className='text-sm text-gray-600 dark:text-gray-300'>
                    Seleccionadas:{" "}
                    <span className='font-semibold'>
                      {selectedTarimaIds.length}
                    </span>{" "}
                    de{" "}
                    <span className='font-semibold'>
                      {tarimasRegistradas.length}
                    </span>
                  </div>
                  <div className='flex flex-wrap items-center gap-2'>
                    <button
                      onClick={toggleAllTarimasSelection}
                      className='px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-700'
                    >
                      {selectedTarimaIds.length === tarimasRegistradas.length
                        ? "Quitar todas"
                        : "Seleccionar todas"}
                    </button>
                    <button
                      onClick={() => setSelectedTarimaIds([])}
                      disabled={selectedTarimaIds.length === 0}
                      className='px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-50'
                    >
                      Limpiar selección
                    </button>
                    <button
                      onClick={handlePrintSelectedTarimas}
                      disabled={selectedTarimaIds.length === 0}
                      className='inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50'
                    >
                      <Printer className='w-4 h-4' />
                      Imprimir seleccionadas (carta)
                    </button>
                  </div>
                </div>

                {tarimaDateGroups.map((group) => {
                  const isCollapsed = !!collapsedTarimaDays[group.dateKey];
                  const dayIds = group.tarimas.map((t) => t.id);
                  const selectedCount = dayIds.filter((id) =>
                    selectedTarimaIds.includes(id),
                  ).length;

                  return (
                    <Card key={group.dateKey} className='overflow-hidden'>
                      <button
                        type='button'
                        onClick={() =>
                          setCollapsedTarimaDays((prev) => ({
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
                            {group.tarimas.length} boleta
                            {group.tarimas.length !== 1 ? "s" : ""}
                          </span>
                        </div>

                        <div className='text-right'>
                          <div className='text-sm font-semibold text-gray-900 dark:text-white'>
                            {group.totalCajas.toLocaleString("es-MX")} cajas
                          </div>
                          <div className='text-xs text-amber-600 dark:text-amber-400 font-medium'>
                            {group.totalPeso.toLocaleString("es-MX", {
                              minimumFractionDigits: 2,
                            })}{" "}
                            kg · {selectedCount}/{group.tarimas.length} sel.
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
                            <div className='p-3 border-t border-gray-200 dark:border-gray-700'>
                              <div className='mb-2'>
                                <button
                                  onClick={() =>
                                    toggleDaySelection(group.tarimas)
                                  }
                                  className='text-xs px-2.5 py-1 rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                                >
                                  {selectedCount === group.tarimas.length
                                    ? "Quitar selección del día"
                                    : "Seleccionar todo el día"}
                                </button>
                              </div>
                              <div className='overflow-x-auto'>
                                <table className='w-full text-sm'>
                                  <thead>
                                    <tr className='text-left text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50'>
                                      <th className='px-3 py-2 w-10'>Sel.</th>
                                      <th className='px-3 py-2'>Folio</th>
                                      <th className='px-3 py-2'>Origen</th>
                                      <th className='px-3 py-2'>Variedad</th>
                                      <th className='px-3 py-2'>Tipo carga</th>
                                      <th className='px-3 py-2 text-right'>
                                        Cajas
                                      </th>
                                      <th className='px-3 py-2 text-right'>
                                        Peso (kg)
                                      </th>
                                      <th className='px-3 py-2 text-right'>
                                        Acción
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                    {group.tarimas.map((r) => (
                                      <tr key={r.id}>
                                        <td className='px-3 py-2'>
                                          <input
                                            type='checkbox'
                                            checked={selectedTarimaIds.includes(
                                              r.id,
                                            )}
                                            onChange={() =>
                                              toggleTarimaSelection(r.id)
                                            }
                                            className='w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500'
                                            aria-label={`Seleccionar tarima ${getRezagaFolioDisplay(r)}`}
                                          />
                                        </td>
                                        <td className='px-3 py-2 text-gray-800 dark:text-gray-200'>
                                          {getRezagaFolioDisplay(r)}
                                          <div className='text-[11px] text-gray-500 dark:text-gray-400 font-mono'>
                                            {getProcesoFolioDisplay(
                                              r.proceso || {},
                                            )}
                                          </div>
                                        </td>
                                        <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                          {tipoRezagaConfig[
                                            r.tipoRezaga || r.tipo_rezaga
                                          ]?.label ||
                                            String(
                                              r.tipoRezaga ||
                                                r.tipo_rezaga ||
                                                "—",
                                            ).replaceAll("_", " ")}
                                        </td>
                                        <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                          {getProcesoVariedad(r.proceso || {})}
                                        </td>
                                        <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                          {r.tipoCarga?.nombre ||
                                            r.tipo_carga?.nombre ||
                                            "—"}
                                        </td>
                                        <td className='px-3 py-2 text-right text-gray-700 dark:text-gray-300'>
                                          {Number(
                                            r.totalCajas || r.total_cajas || 0,
                                          ).toLocaleString("es-MX")}
                                        </td>
                                        <td className='px-3 py-2 text-right text-gray-700 dark:text-gray-300'>
                                          {Number(
                                            r.pesoBasculaKg ||
                                              r.peso_bascula_kg ||
                                              0,
                                          ).toFixed(2)}
                                        </td>
                                        <td className='px-3 py-2 text-right'>
                                          <div className='inline-flex items-center gap-1'>
                                            {canEditRezaga && (
                                              <button
                                                onClick={() =>
                                                  setEditingTarima(r)
                                                }
                                                className='inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium'
                                                title='Editar tarima'
                                              >
                                                <Pencil className='w-3.5 h-3.5' />
                                                Editar
                                              </button>
                                            )}
                                            {canEditRezaga && (
                                              <button
                                                onClick={() =>
                                                  handleDeleteTarima(r)
                                                }
                                                className='inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium'
                                                title='Eliminar tarima'
                                              >
                                                <Trash2 className='w-3.5 h-3.5' />
                                                Eliminar
                                              </button>
                                            )}
                                            <button
                                              onClick={() =>
                                                setPrintingTarima(r)
                                              }
                                              className='inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium'
                                              title='Imprimir boleta'
                                            >
                                              <Printer className='w-3.5 h-3.5' />
                                              Imprimir
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Card>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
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
          procesosDisponibles={procesosDelDia || []}
        />
      )}

      {editingTarima && (
        <EditTarimaModal
          tarima={editingTarima}
          onSave={handleEditTarima}
          onClose={() => setEditingTarima(null)}
          saving={saving}
        />
      )}

      {printingTarima && (
        <RezagaTarimaBoletaModal
          rezaga={printingTarima}
          onClose={() => setPrintingTarima(null)}
        />
      )}
    </div>
  );
}

export default RezagaEmpaqueView;

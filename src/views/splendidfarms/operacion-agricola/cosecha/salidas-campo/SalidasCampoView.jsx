import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Truck,
  Search,
  X,
  Weight,
  MapPin,
  Calendar,
  Eye,
  ChevronDown,
  ChevronRight,
  Package,
  TrendingUp,
  AlertTriangle,
  Filter,
  RotateCcw,
  Hash,
  Clock,
  Leaf,
  Download,
} from "lucide-react";
import {
  useSalidasCampoCosecha,
  useEntidadesEmpaque,
} from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha";
import { useTiposCarga } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useProductoresSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useProductoresSimple";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useLotesSimple";
import { useEtapas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useEtapas";
import { useVariedades } from "../../../../../hooks/splendidfarms/administration/agricola/variedades/useVariedades";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

/* ───── Helpers de formato ───── */
const MESES = [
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

const formatFecha = (val) => {
  if (!val) return "—";
  const str = String(val).split("T")[0];
  const [y, m, d] = str.split("-");
  return `${parseInt(d)} ${MESES[parseInt(m) - 1]} ${y}`;
};

const formatFechaCorta = (val) => {
  if (!val) return "—";
  const str = String(val).split("T")[0];
  const [, m, d] = str.split("-");
  return `${parseInt(d)} ${MESES[parseInt(m) - 1]}`;
};

const fechaISO = (val) => {
  if (!val) return "";
  return String(val).split("T")[0];
};

const formatHora = (val) => {
  if (!val) return "";
  const [h, m] = String(val).split(":");
  const hi = parseInt(h);
  const ampm = hi >= 12 ? "PM" : "AM";
  const h12 = hi === 0 ? 12 : hi > 12 ? hi - 12 : hi;
  return `${h12}:${m} ${ampm}`;
};

const formatDiaGrupo = (dateStr) => {
  if (!dateStr) return "Sin fecha";
  const [y, m, d] = dateStr.split("-");
  const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  return `${dias[date.getDay()]} ${parseInt(d)} de ${MESES[parseInt(m) - 1]}, ${y}`;
};

const fmtNum = (n, dec = 2) =>
  Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });

const truncateText = (text, max = 36) => {
  const value = String(text || "");
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
};

/* ───── Semáforo: cálculo de retraso ───── */
const getDiasTransito = (fecha) => {
  if (!fecha) return 0;
  const str = String(fecha).split("T")[0];
  const salidaDate = new Date(str + "T00:00:00");
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.floor((today - salidaDate) / 86400000));
};

const getSemaforoConfig = (dias) => {
  if (dias >= 2)
    return {
      level: "critical",
      color: "red",
      bg: "bg-red-50 dark:bg-red-900/20",
      border: "border-red-300 dark:border-red-800",
      text: "text-red-700 dark:text-red-300",
      badge: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
      icon: "text-red-500",
      dot: "bg-red-500",
      pulse: true,
      label: `¡${dias} días en tránsito!`,
      sublabel: "Fruta en riesgo",
    };
  if (dias === 1)
    return {
      level: "warning",
      color: "yellow",
      bg: "bg-amber-50 dark:bg-amber-900/20",
      border: "border-amber-300 dark:border-amber-800",
      text: "text-amber-700 dark:text-amber-300",
      badge:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
      icon: "text-amber-500",
      dot: "bg-amber-500",
      pulse: false,
      label: "1 día en tránsito",
      sublabel: "Precaución",
    };
  return {
    level: "normal",
    color: "green",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    text: "text-emerald-700 dark:text-emerald-300",
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    icon: "text-emerald-500",
    dot: "bg-emerald-500",
    pulse: false,
    label: "A tiempo",
    sublabel: "En camino",
  };
};

/* ───── Status config ───── */
const statusConfig = {
  registrada: {
    label: "Registrada",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },
  en_transito: {
    label: "En Tránsito",
    color:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  },
  pendiente_descarga: {
    label: "Pend. Descarga",
    color:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  },
  entregada: {
    label: "Entregada",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  },
  cancelada: {
    label: "Cancelada",
    color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  },
};

/* ───── Mini-modal para crear tipo de carga rápido ───── */
const QuickTipoCargaModal = ({ isOpen, onClose, cultivoId, onCreated }) => {
  const [nombre, setNombre] = useState("");
  const [categoriaCaja, setCategoriaCaja] = useState("campo");
  const [pesoEstimadoKg, setPesoEstimadoKg] = useState("");
  const [saving, setSaving] = useState(false);
  const { createTipoCarga } = useTiposCarga(cultivoId);

  useEffect(() => {
    if (isOpen) {
      setNombre("");
      setCategoriaCaja("campo");
      setPesoEstimadoKg("");
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await createTipoCarga({
        nombre,
        categoriaCaja,
        pesoEstimadoKg,
        cultivoId,
        isActive: true,
      });
      onCreated(result);
      onClose();
    } catch {
      // error in hook
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden'
      >
        <div className='flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700'>
          <h3 className='font-semibold text-gray-800 dark:text-white'>
            Nuevo Tipo de Carga
          </h3>
          <button
            onClick={onClose}
            className='p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded'
          >
            <X className='w-4 h-4' />
          </button>
        </div>
        <form onSubmit={handleSubmit} className='p-4 space-y-3'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Nombre <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm'
              required
              autoFocus
              placeholder='Ej: Bin, Caja...'
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Categoria de caja <span className='text-red-500'>*</span>
            </label>
            <div className='relative'>
              <select
                value={categoriaCaja}
                onChange={(e) => setCategoriaCaja(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm appearance-none'
                required
              >
                <option value='campo'>Campo</option>
                <option value='empaque'>Empaque</option>
                <option value='hidrotermico'>Hidrotermico</option>
              </select>
              <ChevronDown className='absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Peso Estimado (kg) <span className='text-red-500'>*</span>
            </label>
            <input
              type='number'
              step='0.01'
              min='0.01'
              value={pesoEstimadoKg}
              onChange={(e) => setPesoEstimadoKg(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm'
              required
              placeholder='290.00'
            />
          </div>
          <div className='flex justify-end gap-2 pt-1'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='px-4 py-2 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg transition-all text-sm font-medium disabled:opacity-50'
            >
              {saving ? "Creando..." : "Crear"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ───── Modal de formulario principal ───── */
const SalidaFormModal = ({
  isOpen,
  onClose,
  salida,
  onSave,
  productores,
  tiposCarga,
  entidadesEmpaque,
  cultivoId,
  onTipoCargaCreated,
}) => {
  const [formData, setFormData] = useState({
    fecha: "",
    tipoCargaId: "",
    productorId: "",
    loteId: "",
    etapaId: "",
    variedadId: "",
    destinoEntityId: "",
    cantidad: "",
    tienePesoBascula: false,
    pesoBascula: "",
    folioTicketBascula: "",
    vehiculo: "",
    chofer: "",
    observaciones: "",
    esBatanga: false,
    status: "registrada",
  });
  const [saving, setSaving] = useState(false);
  const [quickTipoCargaOpen, setQuickTipoCargaOpen] = useState(false);

  // Cascading: Lotes filtered by productor and temporada
  const { lotes, loading: lotesLoading } = useLotesSimple(
    formData.productorId || null,
  );

  // Cascading: Etapas filtered by lote (via fetchEtapas)
  const { etapas, loading: etapasLoading, fetchEtapas } = useEtapas();

  // Variedades para cuando no hay etapas (productor externo)
  const { variedades: todasVariedades, cargarVariedades } = useVariedades();

  // Determinar si el lote seleccionado tiene etapas
  const loteHasEtapas = formData.loteId && !etapasLoading && etapas.length > 0;

  // Cargar variedades cuando el lote no tiene etapas
  useEffect(() => {
    if (
      formData.loteId &&
      !etapasLoading &&
      etapas.length === 0 &&
      todasVariedades.length === 0
    ) {
      cargarVariedades();
    }
  }, [
    formData.loteId,
    etapasLoading,
    etapas.length,
    todasVariedades.length,
    cargarVariedades,
  ]);

  // When loteId changes, re-fetch etapas for that lote
  useEffect(() => {
    if (formData.loteId) {
      fetchEtapas(formData.loteId);
    }
  }, [formData.loteId, fetchEtapas]);

  // Derived data from selected items
  const selectedLote = useMemo(
    () => lotes.find((l) => String(l.id) === String(formData.loteId)),
    [lotes, formData.loteId],
  );
  // useEtapas returns camelCase data
  const selectedEtapa = useMemo(
    () => etapas.find((e) => String(e.id) === String(formData.etapaId)),
    [etapas, formData.etapaId],
  );
  const selectedTipoCarga = useMemo(
    () =>
      tiposCarga.find((tc) => String(tc.id) === String(formData.tipoCargaId)),
    [tiposCarga, formData.tipoCargaId],
  );

  const pesoCalculado = useMemo(() => {
    if (!formData.cantidad || !selectedTipoCarga) return 0;
    return (
      (parseInt(formData.cantidad) || 0) *
      parseFloat(selectedTipoCarga.pesoEstimadoKg || 0)
    );
  }, [formData.cantidad, selectedTipoCarga]);

  // Init form
  useEffect(() => {
    if (salida) {
      setFormData({
        fecha: salida.fecha ? String(salida.fecha).split("T")[0] : "",
        tipoCargaId: salida.tipoCargaId || salida.tipoCarga?.id || "",
        productorId: salida.productorId || salida.productor?.id || "",
        loteId: salida.loteId || salida.lote?.id || "",
        etapaId: salida.etapaId || salida.etapa?.id || "",
        variedadId: salida.variedadId || salida.variedad?.id || "",
        destinoEntityId:
          salida.destinoEntityId || salida.destinoEntity?.id || "",
        cantidad: salida.cantidad || "",
        tienePesoBascula:
          salida.pesoBascula !== null && salida.pesoBascula !== undefined,
        pesoBascula: salida.pesoBascula ?? "",
        folioTicketBascula: salida.folioTicketBascula || "",
        vehiculo: salida.vehiculo || "",
        chofer: salida.chofer || "",
        observaciones: salida.observaciones || "",
        esBatanga: salida.esBatanga ?? false,
      });
    } else {
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      setFormData({
        fecha: today,
        tipoCargaId: "",
        productorId: "",
        loteId: "",
        etapaId: "",
        variedadId: "",
        destinoEntityId: "",
        cantidad: "",
        tienePesoBascula: false,
        pesoBascula: "",
        folioTicketBascula: "",
        vehiculo: "",
        chofer: "",
        observaciones: "",
        esBatanga: false,
      });
    }
  }, [salida, isOpen]);

  // Reset lote/etapa/variedad when productor changes
  const handleProductorChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      productorId: val,
      loteId: "",
      etapaId: "",
      variedadId: "",
    }));
  };

  // Reset etapa/variedad when lote changes
  const handleLoteChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      loteId: val,
      etapaId: "",
      variedadId: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        pesoBascula: formData.tienePesoBascula
          ? formData.pesoBascula === "" || formData.pesoBascula === null
            ? null
            : parseFloat(formData.pesoBascula)
          : null,
        folioTicketBascula: formData.tienePesoBascula
          ? formData.folioTicketBascula?.trim() || null
          : null,
      };
      delete payload.tienePesoBascula;

      await onSave(payload);
      onClose();
    } catch {
      // error in hook
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {salida ? "Editar Salida de Campo" : "Nueva Salida de Campo"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className='p-6 space-y-5 overflow-y-auto flex-1'
        >
          {/* Fecha */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha de Salida <span className='text-red-500'>*</span>
            </label>
            <input
              type='date'
              value={formData.fecha}
              onChange={(e) =>
                setFormData({ ...formData, fecha: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
              required
            />
            <p className='text-xs text-gray-400 mt-1'>
              La hora y el estado (En Tránsito) se asignan automáticamente
            </p>
          </div>

          {/* Cascading: Productor → Lote → Etapa */}
          <div className='p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-4'>
            <p className='text-sm font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2'>
              <MapPin className='w-4 h-4' /> Origen
            </p>

            {/* Productor */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Productor <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.productorId}
                onChange={(e) => handleProductorChange(e.target.value)}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                required
              >
                <option value=''>-- Seleccionar productor --</option>
                {productores.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} {p.apellido || ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Lote + Zona (auto) */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Lote <span className='text-red-500'>*</span>
                </label>
                <select
                  value={formData.loteId}
                  onChange={(e) => handleLoteChange(e.target.value)}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                  required
                  disabled={!formData.productorId}
                >
                  <option value=''>
                    {lotesLoading
                      ? "Cargando lotes..."
                      : "-- Seleccionar lote --"}
                  </option>
                  {lotes.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre || `Lote ${l.numeroLote}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Zona de Producción
                </label>
                <input
                  type='text'
                  value={selectedLote?.zonaCultivo?.nombre || "—"}
                  readOnly
                  className='w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-500 text-gray-600 dark:text-gray-300 rounded-lg cursor-not-allowed'
                />
              </div>
            </div>

            {/* Etapa (condicional) + Variedad */}
            {formData.loteId && !etapasLoading && loteHasEtapas ? (
              /* ── Lote CON etapas: Etapa select + Variedad/Tipo auto ── */
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Etapa <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formData.etapaId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        etapaId: e.target.value,
                        variedadId: "",
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                    required
                  >
                    <option value=''>-- Seleccionar etapa --</option>
                    {etapas.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nombre} (Orden: {e.orden})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Variedad
                  </label>
                  <input
                    type='text'
                    value={selectedEtapa?.variedad?.nombre || "—"}
                    readOnly
                    className='w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-500 text-gray-600 dark:text-gray-300 rounded-lg cursor-not-allowed'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Tipo Variedad
                  </label>
                  <input
                    type='text'
                    value={selectedEtapa?.tipoVariedad?.nombre || "—"}
                    readOnly
                    className='w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-500 text-gray-600 dark:text-gray-300 rounded-lg cursor-not-allowed'
                  />
                </div>
              </div>
            ) : formData.loteId && !etapasLoading ? (
              /* ── Lote SIN etapas: Select de variedad directo ── */
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    <Leaf className='w-3.5 h-3.5 inline mr-1 text-emerald-500' />
                    Variedad <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formData.variedadId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        variedadId: e.target.value,
                        etapaId: "",
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                    required
                  >
                    <option value=''>-- Seleccionar variedad --</option>
                    {todasVariedades
                      .filter(
                        (v) =>
                          !cultivoId ||
                          String(v.cultivo_id) === String(cultivoId),
                      )
                      .map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.nombre}
                        </option>
                      ))}
                  </select>
                  <p className='text-xs text-amber-500 mt-1'>
                    Este lote no tiene etapas de siembra — selecciona la
                    variedad directamente
                  </p>
                </div>
              </div>
            ) : formData.loteId && etapasLoading ? (
              <div className='text-sm text-gray-400 py-2'>
                Cargando etapas del lote...
              </div>
            ) : null}
          </div>

          {/* Tipo de carga + Cantidad + Peso */}
          <div className='p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-4'>
            <p className='text-sm font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2'>
              <Weight className='w-4 h-4' /> Carga
            </p>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              {/* Tipo de Carga + boton inline */}
              <div className='min-w-0'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Tipo de Carga <span className='text-red-500'>*</span>
                </label>
                <div className='flex items-stretch gap-1 min-w-0'>
                  <select
                    value={formData.tipoCargaId}
                    onChange={(e) =>
                      setFormData({ ...formData, tipoCargaId: e.target.value })
                    }
                    title={
                      selectedTipoCarga
                        ? `${selectedTipoCarga.nombre} (${Number(selectedTipoCarga.pesoEstimadoKg).toFixed(0)} kg)`
                        : "Seleccionar tipo de carga"
                    }
                    className='flex-1 min-w-0 w-full px-4 py-2.5 pr-8 truncate border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                    required
                  >
                    <option value=''>-- Seleccionar --</option>
                    {tiposCarga.map((tc) => (
                      <option
                        key={tc.id}
                        value={tc.id}
                        title={`${tc.nombre} (${Number(tc.pesoEstimadoKg).toFixed(0)} kg)`}
                      >
                        {truncateText(
                          `${tc.nombre} (${Number(tc.pesoEstimadoKg).toFixed(0)} kg)`,
                        )}
                      </option>
                    ))}
                  </select>
                  <button
                    type='button'
                    onClick={() => setQuickTipoCargaOpen(true)}
                    className='px-2.5 py-2.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 rounded-lg transition-colors'
                    title='Crear nuevo tipo de carga'
                  >
                    <Plus className='w-4 h-4' />
                  </button>
                </div>
              </div>

              {/* Cantidad */}
              <div className='min-w-0'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Cantidad <span className='text-red-500'>*</span>
                </label>
                <input
                  type='number'
                  min='1'
                  step='1'
                  value={formData.cantidad}
                  onChange={(e) =>
                    setFormData({ ...formData, cantidad: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                  required
                  placeholder='0'
                />
              </div>

              {/* Peso calculado (readonly) */}
              <div className='min-w-0'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Peso Estimado
                </label>
                <div className='w-full px-4 py-2.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-lg font-semibold'>
                  {pesoCalculado.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg
                </div>
              </div>
            </div>
          </div>

          {/* Destino + Vehículo + Chofer */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Destino (Empaque) <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.destinoEntityId}
                onChange={(e) =>
                  setFormData({ ...formData, destinoEntityId: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                required
              >
                <option value=''>-- Seleccionar empaque --</option>
                {entidadesEmpaque.map((ent) => (
                  <option key={ent.id} value={ent.id}>
                    {ent.name} {ent.code ? `(${ent.code})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Vehículo / Placas <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={formData.vehiculo}
                onChange={(e) =>
                  setFormData({ ...formData, vehiculo: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                required
                placeholder='ABC-1234'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Chofer
              </label>
              <input
                type='text'
                value={formData.chofer}
                onChange={(e) =>
                  setFormData({ ...formData, chofer: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                placeholder='Nombre del chofer'
              />
            </div>
          </div>

          {/* Datos de báscula (opcional) */}
          <div className='space-y-3'>
            <label className='flex items-center gap-2 cursor-pointer select-none'>
              <input
                type='checkbox'
                checked={formData.tienePesoBascula}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tienePesoBascula: e.target.checked,
                    ...(!e.target.checked && {
                      pesoBascula: "",
                      folioTicketBascula: "",
                    }),
                  })
                }
                className='w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 dark:border-gray-600'
              />
              <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                Capturar peso báscula
              </span>
            </label>

            {formData.tienePesoBascula && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Peso Báscula (kg)
                  </label>
                  <input
                    type='number'
                    min='0'
                    step='0.01'
                    value={formData.pesoBascula}
                    onChange={(e) =>
                      setFormData({ ...formData, pesoBascula: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                    placeholder='Ej. 12500.00'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Folio Ticket Báscula
                  </label>
                  <input
                    type='text'
                    value={formData.folioTicketBascula}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        folioTicketBascula: e.target.value,
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                    placeholder='Ej. TCK-2026-001'
                  />
                </div>
              </div>
            )}
          </div>

          {/* Observaciones + Es Batanga */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 items-start'>
            <div className='md:col-span-2'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Observaciones
              </label>
              <textarea
                value={formData.observaciones}
                onChange={(e) =>
                  setFormData({ ...formData, observaciones: e.target.value })
                }
                rows={2}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                placeholder='Notas adicionales...'
              />
            </div>
            <div className='flex items-center pt-6'>
              <label className='flex items-center gap-2 cursor-pointer select-none'>
                <input
                  type='checkbox'
                  checked={formData.esBatanga}
                  onChange={(e) =>
                    setFormData({ ...formData, esBatanga: e.target.checked })
                  }
                  className='w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 dark:border-gray-600'
                />
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Es Batanga
                </span>
              </label>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='px-6 py-2.5 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-emerald-600/20'
          >
            {saving
              ? "Guardando..."
              : salida
                ? "Actualizar"
                : "Registrar Salida"}
          </button>
        </div>
      </motion.div>

      {/* Quick tipo carga modal */}
      <QuickTipoCargaModal
        isOpen={quickTipoCargaOpen}
        onClose={() => setQuickTipoCargaOpen(false)}
        cultivoId={cultivoId}
        onCreated={(newTc) => {
          onTipoCargaCreated(newTc);
          setFormData((prev) => ({
            ...prev,
            tipoCargaId: newTc?.data?.id || newTc?.id || "",
          }));
        }}
      />
    </div>
  );
};

/* ───── Modal de detalle (solo lectura) ───── */
const SalidaDetailModal = ({ isOpen, onClose, salida }) => {
  if (!isOpen || !salida) return null;

  const st = statusConfig[salida.status] || statusConfig.registrada;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              Detalle de Salida
            </h2>
            <p className='text-sm text-gray-500 font-mono'>
              {salida.folioSalida || "Sin folio"}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-5 h-5' />
          </button>
        </div>
        <div className='overflow-y-auto flex-1 p-6 space-y-4'>
          {/* Info grid */}
          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Fecha</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {formatFecha(salida.fecha)}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Hora</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {formatHora(salida.horaSalida) || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Status</span>
              <p>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}
                >
                  {st.label}
                </span>
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Batanga</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.esBatanga ? "Sí" : "No"}
              </p>
            </div>
          </div>

          <hr className='border-gray-200 dark:border-gray-700' />

          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Productor
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.productor
                  ? `${salida.productor.nombre} ${salida.productor.apellido || ""}`
                  : "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Zona</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.lote?.zonaCultivo?.nombre || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Lote</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.lote?.nombre || `N° ${salida.lote?.numeroLote}` || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Etapa</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.etapa?.nombre || "Sin etapa"}{" "}
                {salida.etapa?.orden ? `(Orden: ${salida.etapa.orden})` : ""}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Variedad</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.etapa?.variedad?.nombre ||
                  salida.variedad?.nombre ||
                  "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Tipo Variedad
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.etapa?.tipoVariedad?.nombre || "—"}
              </p>
            </div>
            {salida.convenioCompra && (
              <div className='col-span-2'>
                <span className='text-gray-500 dark:text-gray-400'>
                  Convenio
                </span>
                <p className='font-medium text-gray-800 dark:text-white'>
                  {salida.convenioCompra.folioConvenio}{" "}
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs ${
                      salida.convenioCompra.modalidad === "consignacion"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                    }`}
                  >
                    {salida.convenioCompra.modalidad === "consignacion"
                      ? "Consignación"
                      : "Compra Directa"}
                  </span>
                </p>
              </div>
            )}
          </div>

          <hr className='border-gray-200 dark:border-gray-700' />

          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Tipo de Carga
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.tipoCarga?.nombre || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Cantidad</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.cantidad}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Peso Neto
              </span>
              <p className='font-semibold text-emerald-600 dark:text-emerald-400'>
                {Number(salida.pesoNetoKg || 0).toLocaleString("es-MX", {
                  minimumFractionDigits: 2,
                })}{" "}
                kg
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Destino</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.destinoEntity?.name || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Peso Báscula
              </span>
              <p className='font-semibold text-blue-600 dark:text-blue-400'>
                {salida.pesoBascula !== null && salida.pesoBascula !== undefined
                  ? `${Number(salida.pesoBascula).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })} kg`
                  : "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Folio Ticket Báscula
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.folioTicketBascula || "—"}
              </p>
            </div>
          </div>

          <hr className='border-gray-200 dark:border-gray-700' />

          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Vehículo</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.vehiculo || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Chofer</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {salida.chofer || "—"}
              </p>
            </div>
          </div>

          {salida.observaciones && (
            <>
              <hr className='border-gray-200 dark:border-gray-700' />
              <div className='text-sm'>
                <span className='text-gray-500 dark:text-gray-400'>
                  Observaciones
                </span>
                <p className='font-medium text-gray-800 dark:text-white mt-1'>
                  {salida.observaciones}
                </p>
              </div>
            </>
          )}
        </div>
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ═══════════════════════════════════════════════
   VISTA PRINCIPAL
   ═══════════════════════════════════════════════ */
export function SalidasCampoView() {
  const { temporadaActiva } = useTemporadaOA();
  const {
    salidas,
    loading,
    fetchSalidas,
    createSalida,
    updateSalida,
    deleteSalida,
  } = useSalidasCampoCosecha(temporadaActiva?.id);
  const { productores } = useProductoresSimple();
  const { entidades: entidadesEmpaque } = useEntidadesEmpaque();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const cultivoId =
    temporadaActiva?.cultivoId || temporadaActiva?.cultivo?.id || null;
  const { tiposCarga, fetchTiposCarga } = useTiposCarga(cultivoId);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailSalida, setDetailSalida] = useState(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filterProductor, setFilterProductor] = useState("");
  const [filterLote, setFilterLote] = useState("");
  const [filterVariedad, setFilterVariedad] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [collapsedDays, setCollapsedDays] = useState({});

  // ── Opciones únicas para filtros ──
  const filterOptions = useMemo(() => {
    const prods = new Map();
    const lots = new Map();
    const vars = new Map();
    salidas.forEach((s) => {
      if (s.productor?.id)
        prods.set(
          s.productor.id,
          `${s.productor.nombre} ${s.productor.apellido || ""}`.trim(),
        );
      if (s.lote?.id)
        lots.set(s.lote.id, s.lote.nombre || `Lote ${s.lote.numeroLote}`);
      const varName = s.etapa?.variedad?.nombre || s.variedad?.nombre;
      if (varName) vars.set(varName, varName);
    });
    return {
      productores: [...prods.entries()].sort((a, b) =>
        a[1].localeCompare(b[1]),
      ),
      lotes: [...lots.entries()].sort((a, b) => a[1].localeCompare(b[1])),
      variedades: [...vars.values()].sort(),
    };
  }, [salidas]);

  // ── Filtrado: texto + rango de fechas + selects ──
  const filtered = useMemo(() => {
    let result = salidas;

    if (dateFrom) result = result.filter((s) => fechaISO(s.fecha) >= dateFrom);
    if (dateTo) result = result.filter((s) => fechaISO(s.fecha) <= dateTo);
    if (filterProductor)
      result = result.filter(
        (s) => String(s.productorId || s.productor?.id) === filterProductor,
      );
    if (filterLote)
      result = result.filter(
        (s) => String(s.loteId || s.lote?.id) === filterLote,
      );
    if (filterVariedad)
      result = result.filter(
        (s) =>
          (s.etapa?.variedad?.nombre || s.variedad?.nombre) === filterVariedad,
      );
    if (filterStatus) result = result.filter((s) => s.status === filterStatus);

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (sal) =>
          sal.folioSalida?.toLowerCase().includes(q) ||
          sal.chofer?.toLowerCase().includes(q) ||
          sal.vehiculo?.toLowerCase().includes(q) ||
          sal.productor?.nombre?.toLowerCase().includes(q) ||
          sal.lote?.nombre?.toLowerCase().includes(q) ||
          sal.destinoEntity?.name?.toLowerCase().includes(q),
      );
    }

    return result;
  }, [
    salidas,
    search,
    dateFrom,
    dateTo,
    filterProductor,
    filterLote,
    filterVariedad,
    filterStatus,
  ]);

  // ── Totalizados sobre datos filtrados ──
  const stats = useMemo(() => {
    const total = filtered.length;
    const batangas = filtered.filter((s) => s.esBatanga).length;
    const enTransito = filtered.filter((s) => s.status === "en_transito");
    const entregadas = filtered.filter((s) => s.status === "entregada").length;
    const canceladas = filtered.filter((s) => s.status === "cancelada").length;
    const pesoTotal = filtered.reduce(
      (acc, s) => acc + Number(s.pesoNetoKg || 0),
      0,
    );
    const cantidadTotal = filtered.reduce(
      (acc, s) => acc + Number(s.cantidad || 0),
      0,
    );

    // Contar por tipo de carga
    const porTipoCarga = {};
    filtered.forEach((s) => {
      const nombre = s.tipoCarga?.nombre || "Sin tipo";
      if (!porTipoCarga[nombre])
        porTipoCarga[nombre] = { cantidad: 0, peso: 0 };
      porTipoCarga[nombre].cantidad += Number(s.cantidad || 0);
      porTipoCarga[nombre].peso += Number(s.pesoNetoKg || 0);
    });

    // Productores únicos
    const productoresUnicos = new Set(
      filtered.map((s) => s.productorId).filter(Boolean),
    ).size;

    return {
      total,
      batangas,
      enTransito,
      entregadas,
      canceladas,
      pesoTotal,
      cantidadTotal,
      porTipoCarga,
      productoresUnicos,
    };
  }, [filtered]);

  // ── Agrupar por día (de fecha) ──
  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((sal) => {
      const key = fechaISO(sal.fecha) || "sin-fecha";
      if (!groups[key]) groups[key] = [];
      groups[key].push(sal);
    });
    // Sort groups by date descending
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  // ── Handlers ──
  const handleSave = async (formData) => {
    if (selected) {
      await updateSalida(selected.id, formData);
      alert.success("Salida actualizada correctamente");
    } else {
      await createSalida(formData);
      alert.success("Salida registrada correctamente");
    }
    setSelected(null);
  };

  const handleDelete = (salida) => {
    confirmDelete(`Salida "${salida.folioSalida || "sin folio"}"`, async () => {
      await deleteSalida(salida.id);
      alert.success("Salida eliminada");
    });
  };

  const openCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };
  const openEdit = (sal) => {
    setSelected(sal);
    setModalOpen(true);
  };
  const openDetail = (sal) => {
    setDetailSalida(sal);
    setDetailOpen(true);
  };

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  const clearFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setFilterProductor("");
    setFilterLote("");
    setFilterVariedad("");
    setFilterStatus("");
  };

  const hasFilters =
    search ||
    dateFrom ||
    dateTo ||
    filterProductor ||
    filterLote ||
    filterVariedad ||
    filterStatus;

  const handleExportExcel = () => {
    const rows = filtered.map((s) => ({
      Folio: s.folioSalida || "",
      Fecha: fechaISO(s.fecha) || "",
      Hora: formatHora(s.horaSalida) || "",
      Productor:
        `${s.productor?.nombre || ""} ${s.productor?.apellido || ""}`.trim(),
      Lote: s.lote?.nombre || s.lote?.numeroLote || "",
      Zona: s.lote?.zonaCultivo?.nombre || "",
      Etapa: s.etapa?.nombre || "",
      Variedad: s.etapa?.variedad?.nombre || s.variedad?.nombre || "",
      "Tipo Carga": s.tipoCarga?.nombre || "",
      Cantidad: Number(s.cantidad || 0),
      "Peso Neto (kg)": Number(s.pesoNetoKg || 0),
      "Peso Bascula (kg)": Number(s.pesoBascula || 0),
      "Folio Bascula": s.folioTicketBascula || "",
      Destino: s.destinoEntity?.name || "",
      Vehiculo: s.vehiculo || "",
      Chofer: s.chofer || "",
      Batanga: s.esBatanga ? "Si" : "No",
      Estado: statusConfig[s.status]?.label || s.status || "",
      Observaciones: s.observaciones || "",
    }));

    const ok = exportRowsToExcel({
      rows,
      fileName: `salidas_cosecha_${new Date().toISOString().split("T")[0]}.xlsx`,
      sheetName: "SalidasCosecha",
      emptyMessage: "No hay salidas de cosecha para exportar",
      alert,
    });

    if (ok) {
      alert.success("Salidas de cosecha exportadas a Excel");
    }
  };

  // ── Guards ──
  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para ver las salidas de campo
          </p>
        </Card>
      </div>
    );
  }

  if (loading && salidas.length === 0) {
    return <LoadingScreen message='Cargando salidas de campo...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* ────── Header ────── */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Truck"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Salidas de Campo"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Temporada: {temporadaActiva.nombre}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={handleExportExcel}
            disabled={filtered.length === 0}
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-4 h-4' /> Exportar Excel
          </button>
          <button
            onClick={openCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nueva Salida
          </button>
        </div>
      </div>

      {/* ────── Summary Cards ────── */}
      <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3'>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg'>
            <Hash className='w-5 h-5 text-blue-600 dark:text-blue-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Total Salidas
            </p>
            <p className='text-xl font-bold text-gray-900 dark:text-white'>
              {stats.total}
            </p>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg'>
            <Weight className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Peso Total
            </p>
            <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
              {fmtNum(stats.pesoTotal, 0)}{" "}
              <span className='text-xs font-normal'>kg</span>
            </p>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg'>
            <Package className='w-5 h-5 text-purple-600 dark:text-purple-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Total Unidades
            </p>
            <p className='text-xl font-bold text-gray-900 dark:text-white'>
              {fmtNum(stats.cantidadTotal, 0)}
            </p>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg'>
            <AlertTriangle className='w-5 h-5 text-orange-600 dark:text-orange-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>Batangas</p>
            <p className='text-xl font-bold text-orange-600 dark:text-orange-400'>
              {stats.batangas}
            </p>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg'>
            <Truck className='w-5 h-5 text-amber-600 dark:text-amber-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              En Tránsito
            </p>
            <p className='text-xl font-bold text-amber-600 dark:text-amber-400'>
              {stats.enTransito.length}
            </p>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-green-100 dark:bg-green-900/40 rounded-lg'>
            <TrendingUp className='w-5 h-5 text-green-600 dark:text-green-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Productores
            </p>
            <p className='text-xl font-bold text-gray-900 dark:text-white'>
              {stats.productoresUnicos}
            </p>
          </div>
        </Card>
      </div>

      {/* ────── Desglose por Tipo de Carga ────── */}
      {Object.keys(stats.porTipoCarga).length > 0 && (
        <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2'>
          {Object.entries(stats.porTipoCarga).map(([nombre, data]) => (
            <div
              key={nombre}
              className='px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
            >
              <p className='text-xs font-semibold text-gray-500 dark:text-gray-400 truncate'>
                {nombre}
              </p>
              <p className='text-lg font-bold text-gray-800 dark:text-white'>
                {fmtNum(data.cantidad, 0)}{" "}
                <span className='text-xs font-normal text-gray-400'>uds</span>
              </p>
              <p className='text-xs text-gray-500'>{fmtNum(data.peso, 0)} kg</p>
            </div>
          ))}
        </div>
      )}

      {/* ────── Alerta de Retraso Crítico ────── */}
      {stats.enTransito.filter((s) => getDiasTransito(s.fecha) >= 2).length >
        0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className='p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3'
        >
          <div className='p-2 bg-red-100 dark:bg-red-900/40 rounded-full animate-pulse'>
            <AlertTriangle className='w-5 h-5 text-red-600 dark:text-red-400' />
          </div>
          <div>
            <p className='font-semibold text-red-700 dark:text-red-300 text-sm'>
              ¡Alerta! Salidas con retraso crítico
            </p>
            <p className='text-xs text-red-600 dark:text-red-400'>
              {
                stats.enTransito.filter((s) => getDiasTransito(s.fecha) >= 2)
                  .length
              }{" "}
              salida(s) llevan 2 o más días sin ser recibidas — la fruta puede
              tener problemas.
            </p>
          </div>
        </motion.div>
      )}

      {/* ────── Tarjetas En Tránsito con Semáforo ────── */}
      {stats.enTransito.length > 0 && (
        <div>
          <div className='flex items-center justify-between mb-3'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
              <Truck className='w-4 h-4' />
              En Tránsito ({stats.enTransito.length})
            </h3>
            <div className='flex items-center gap-3 text-xs text-gray-400'>
              <span className='flex items-center gap-1'>
                <span className='w-2.5 h-2.5 rounded-full bg-emerald-500' /> A
                tiempo
              </span>
              <span className='flex items-center gap-1'>
                <span className='w-2.5 h-2.5 rounded-full bg-amber-500' /> 1 día
              </span>
              <span className='flex items-center gap-1'>
                <span className='w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse' />{" "}
                2+ días
              </span>
            </div>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
            {[...stats.enTransito]
              .sort(
                (a, b) => getDiasTransito(b.fecha) - getDiasTransito(a.fecha),
              )
              .map((sal) => {
                const dias = getDiasTransito(sal.fecha);
                const sem = getSemaforoConfig(dias);
                return (
                  <motion.div
                    key={sal.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${sem.bg} border-2 ${sem.border} rounded-xl p-4 cursor-pointer hover:shadow-lg transition-all hover:-translate-y-0.5`}
                    onClick={() => openDetail(sal)}
                  >
                    {/* Header: Truck + folio + semáforo */}
                    <div className='flex items-start justify-between mb-3'>
                      <div className='flex items-center gap-2'>
                        <div className={`relative p-2 rounded-lg ${sem.badge}`}>
                          <Truck className={`w-5 h-5 ${sem.icon}`} />
                          {sem.pulse && (
                            <span className='absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping' />
                          )}
                        </div>
                        <div>
                          <span className='font-mono text-sm font-bold text-gray-800 dark:text-white block leading-tight'>
                            {sal.folioSalida || "Sin folio"}
                          </span>
                          {sal.esBatanga && (
                            <span className='px-1.5 py-0.5 bg-orange-200 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300 rounded text-[10px] font-bold'>
                              BATANGA
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold ${sem.badge}`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${sem.dot} ${sem.pulse ? "animate-pulse" : ""}`}
                        />
                        {sem.sublabel}
                      </div>
                    </div>

                    {/* Info rows */}
                    <div className='space-y-1.5 text-xs'>
                      <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
                        <Calendar className='w-3.5 h-3.5 text-gray-400 shrink-0' />
                        <span>{formatFechaCorta(sal.fecha)}</span>
                        <span className='font-medium ml-auto'>
                          {formatHora(sal.horaSalida)}
                        </span>
                      </div>
                      <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
                        <MapPin className='w-3.5 h-3.5 text-gray-400 shrink-0' />
                        <span className='truncate'>
                          {sal.destinoEntity?.name || "Sin destino"}
                        </span>
                      </div>
                      <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
                        <Truck className='w-3.5 h-3.5 text-gray-400 shrink-0' />
                        <span className='truncate'>
                          {sal.vehiculo || "Sin vehículo"}
                        </span>
                      </div>

                      {/* Footer: cantidad + peso */}
                      <div
                        className={`flex items-center justify-between pt-2 mt-1 border-t ${
                          sem.color === "red"
                            ? "border-red-200 dark:border-red-800"
                            : sem.color === "yellow"
                              ? "border-amber-200 dark:border-amber-800"
                              : "border-emerald-200 dark:border-emerald-800"
                        }`}
                      >
                        <span className='text-gray-500 dark:text-gray-400'>
                          {sal.cantidad} × {sal.tipoCarga?.nombre || "—"}
                        </span>
                        <span className={`text-base font-bold ${sem.text}`}>
                          {fmtNum(sal.pesoNetoKg, 0)} kg
                        </span>
                      </div>

                      {/* Días en tránsito badge */}
                      {dias > 0 && (
                        <div
                          className={`text-center py-1.5 rounded-lg text-xs font-semibold ${sem.badge}`}
                        >
                          <Clock className='w-3 h-3 inline mr-1' />
                          {sem.label}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
          </div>
        </div>
      )}

      {/* ────── Filtros ────── */}
      <Card className='p-4 space-y-3'>
        <div className='flex flex-col md:flex-row gap-3 items-end'>
          {/* Search */}
          <div className='flex-1 min-w-0'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Buscar
            </label>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Folio, chofer, vehículo, productor, lote o destino...'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
              />
            </div>
          </div>
          {/* Date From */}
          <div className='w-full md:w-36'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              <Calendar className='w-3 h-3 inline mr-1' />
              Desde
            </label>
            <input
              type='date'
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
            />
          </div>
          {/* Date To */}
          <div className='w-full md:w-36'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              <Calendar className='w-3 h-3 inline mr-1' />
              Hasta
            </label>
            <input
              type='date'
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
            />
          </div>
          {/* Clear */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className='flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors whitespace-nowrap'
            >
              <RotateCcw className='w-3.5 h-3.5' />
              Limpiar
            </button>
          )}
        </div>
        {/* Row 2: Select filters */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Productor
            </label>
            <select
              value={filterProductor}
              onChange={(e) => setFilterProductor(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
            >
              <option value=''>Todos</option>
              {filterOptions.productores.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Lote
            </label>
            <select
              value={filterLote}
              onChange={(e) => setFilterLote(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
            >
              <option value=''>Todos</option>
              {filterOptions.lotes.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Variedad
            </label>
            <select
              value={filterVariedad}
              onChange={(e) => setFilterVariedad(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
            >
              <option value=''>Todas</option>
              {filterOptions.variedades.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Estado
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm'
            >
              <option value=''>Todos</option>
              <option value='en_transito'>En Tránsito</option>
              <option value='entregada'>Entregada</option>
              <option value='cancelada'>Cancelada</option>
            </select>
          </div>
        </div>
        {hasFilters && (
          <p className='text-xs text-gray-400'>
            <Filter className='w-3 h-3 inline mr-1' />
            Mostrando {filtered.length} de {salidas.length} salidas
          </p>
        )}
      </Card>

      {/* ────── Tabla colapsable por día ────── */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <Truck className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {hasFilters
              ? "No se encontraron salidas con esos filtros"
              : "No hay salidas de campo registradas en esta temporada"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {groupedByDay.map(([dateKey, items]) => {
            const isCollapsed = collapsedDays[dateKey];
            const dayPeso = items.reduce(
              (a, s) => a + Number(s.pesoNetoKg || 0),
              0,
            );
            const dayCantidad = items.reduce(
              (a, s) => a + Number(s.cantidad || 0),
              0,
            );
            const dayBatangas = items.filter((s) => s.esBatanga).length;

            return (
              <Card key={dateKey} className='overflow-hidden'>
                {/* Day header (clickable) */}
                <button
                  onClick={() => toggleDay(dateKey)}
                  className='w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'
                >
                  <div className='flex items-center gap-3'>
                    {isCollapsed ? (
                      <ChevronRight className='w-4 h-4 text-gray-400' />
                    ) : (
                      <ChevronDown className='w-4 h-4 text-gray-400' />
                    )}
                    <span className='font-semibold text-gray-800 dark:text-white text-sm'>
                      {formatDiaGrupo(dateKey)}
                    </span>
                    <span className='text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full'>
                      {items.length} salida{items.length !== 1 ? "s" : ""}
                    </span>
                    {dayBatangas > 0 && (
                      <span className='text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 px-2 py-0.5 rounded-full'>
                        {dayBatangas} batanga{dayBatangas !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <div className='flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400'>
                    <span>{fmtNum(dayCantidad, 0)} uds</span>
                    <span className='font-semibold text-emerald-600 dark:text-emerald-400'>
                      {fmtNum(dayPeso, 0)} kg
                    </span>
                  </div>
                </button>

                {/* Day rows */}
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                          <thead className='bg-gray-50/50 dark:bg-gray-700/30'>
                            <tr>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Folio
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Hora
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Productor
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Lote
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Etapa
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Tipo Carga
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Cant.
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Peso (kg)
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                P. Báscula
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Destino
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Status
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {items.map((sal) => {
                              const st =
                                statusConfig[sal.status] ||
                                statusConfig.registrada;
                              return (
                                <tr
                                  key={sal.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                >
                                  <td className='px-3 py-2.5 font-mono text-xs text-gray-700 dark:text-gray-300'>
                                    {sal.folioSalida || "—"}
                                    {sal.esBatanga && (
                                      <span className='ml-1 px-1 py-0.5 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 rounded text-[10px] font-bold'>
                                        B
                                      </span>
                                    )}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300 whitespace-nowrap text-xs'>
                                    {formatHora(sal.horaSalida) || "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                    {sal.productor
                                      ? `${sal.productor.nombre} ${sal.productor.apellido || ""}`.trim()
                                      : "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {sal.lote?.nombre ||
                                      `N° ${sal.lote?.numeroLote}` ||
                                      "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {sal.etapa?.nombre || (
                                      <span className='inline-flex items-center gap-1 text-xs'>
                                        <Leaf className='w-3 h-3 text-emerald-500' />
                                        {sal.variedad?.nombre || "—"}
                                      </span>
                                    )}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {sal.tipoCarga?.nombre || "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-medium text-gray-800 dark:text-white'>
                                    {sal.cantidad}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-mono text-gray-700 dark:text-gray-200'>
                                    {fmtNum(sal.pesoNetoKg)}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-mono text-gray-700 dark:text-gray-200'>
                                    {sal.pesoBascula !== null &&
                                    sal.pesoBascula !== undefined
                                      ? fmtNum(sal.pesoBascula)
                                      : sal.peso_bascula !== null &&
                                          sal.peso_bascula !== undefined
                                        ? fmtNum(sal.peso_bascula)
                                        : "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {sal.destinoEntity?.name || "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-center'>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}
                                    >
                                      {st.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <div className='flex items-center justify-center gap-1'>
                                      <button
                                        onClick={() => openDetail(sal)}
                                        className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors'
                                        title='Ver detalle'
                                      >
                                        <Eye className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => openEdit(sal)}
                                        className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600 transition-colors'
                                        title='Editar'
                                      >
                                        <Edit className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => handleDelete(sal)}
                                        className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600 transition-colors'
                                        title='Eliminar'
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
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}

      {/* Form Modal */}
      {modalOpen && (
        <SalidaFormModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelected(null);
          }}
          salida={selected}
          onSave={handleSave}
          productores={productores}
          tiposCarga={tiposCarga}
          entidadesEmpaque={entidadesEmpaque}
          cultivoId={cultivoId}
          onTipoCargaCreated={() => fetchTiposCarga()}
        />
      )}

      {/* Detail Modal */}
      <SalidaDetailModal
        isOpen={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setDetailSalida(null);
        }}
        salida={detailSalida}
      />
    </div>
  );
}

export default SalidasCampoView;

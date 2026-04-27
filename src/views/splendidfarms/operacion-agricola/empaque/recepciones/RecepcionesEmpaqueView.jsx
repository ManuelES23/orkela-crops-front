import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  PackageOpen,
  Search,
  X,
  Calendar,
  Weight,
  MapPin,
  Eye,
  Download,
  Hash,
  ChevronDown,
  ChevronRight,
  Filter,
  RotateCcw,
  Package,
  TrendingUp,
  ClipboardCheck,
} from "lucide-react";
import { useRecepcionesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useEntidadesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha/useEntidadesEmpaque";
import { useTiposCarga } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useProductoresSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useProductoresSimple";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useLotesSimple";
import { useEtapas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useEtapas";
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
import { fetchAPI } from "../../../../../services/api";

const statusConfig = {
  pendiente: {
    label: "Pendiente",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  recibida: {
    label: "Recibida",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  en_proceso: {
    label: "En Proceso",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  rechazada: {
    label: "Rechazada",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const REPORT_CONTEXT_HEADERS = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "recepciones",
};

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const toIsoDay = (val) => {
  if (!val) return "";
  return String(val).split("T")[0];
};

const inRange = (value, from, to) => {
  const d = toIsoDay(value);
  if (!d) return false;
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

const CierreEmpaqueModal = ({ isOpen, onClose, onPrint, loading }) => {
  const hoy = todayISO();
  const [mode, setMode] = useState("today");
  const [singleDate, setSingleDate] = useState(hoy);
  const [fromDate, setFromDate] = useState(hoy);
  const [toDate, setToDate] = useState(hoy);

  useEffect(() => {
    if (!isOpen) return;
    const now = todayISO();
    setMode("today");
    setSingleDate(now);
    setFromDate(now);
    setToDate(now);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGenerate = () => {
    let from = todayISO();
    let to = todayISO();
    let label = "Cierre del día";

    if (mode === "date") {
      from = singleDate;
      to = singleDate;
      label = `Cierre del ${singleDate}`;
    }

    if (mode === "range") {
      from = fromDate;
      to = toDate;
      label = `Cierre del ${fromDate} al ${toDate}`;
    }

    if (!from || !to || from > to) return;
    onPrint({ from, to, label });
  };

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden'
      >
        <div className='px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between'>
          <div>
            <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
              Cierre del Día · Empaque
            </h3>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Genera e imprime un reporte consolidado por fecha.
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='p-6 space-y-4'>
          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <input
              type='radio'
              name='mode-cierre'
              checked={mode === "today"}
              onChange={() => setMode("today")}
              className='w-4 h-4 text-indigo-600 border-gray-300'
            />
            Hoy ({hoy})
          </label>

          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <input
              type='radio'
              name='mode-cierre'
              checked={mode === "date"}
              onChange={() => setMode("date")}
              className='w-4 h-4 text-indigo-600 border-gray-300'
            />
            Fecha específica
          </label>
          {mode === "date" && (
            <input
              type='date'
              value={singleDate}
              onChange={(e) => setSingleDate(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
            />
          )}

          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <input
              type='radio'
              name='mode-cierre'
              checked={mode === "range"}
              onChange={() => setMode("range")}
              className='w-4 h-4 text-indigo-600 border-gray-300'
            />
            Rango de fechas
          </label>
          {mode === "range" && (
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <input
                type='date'
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
              />
              <input
                type='date'
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
              />
            </div>
          )}
        </div>

        <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 flex justify-end gap-3'>
          <button
            onClick={onClose}
            disabled={loading}
            className='px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-700 transition-colors disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className='inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50'
          >
            <Download className='w-4 h-4' />
            {loading ? "Generando..." : "Imprimir Reporte"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ──────────── QuickTipoCargaModal (inline create) ──────────── */
const QuickTipoCargaModal = ({ isOpen, onClose, cultivoId, onCreated }) => {
  const { createTipoCarga } = useTiposCarga(cultivoId);
  const [nombre, setNombre] = useState("");
  const [pesoEstimadoKg, setPesoEstimadoKg] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!nombre.trim() || !pesoEstimadoKg) return;
    setSaving(true);
    try {
      const result = await createTipoCarga({
        nombre: nombre.trim(),
        pesoEstimadoKg: parseFloat(pesoEstimadoKg),
        cultivoId,
      });
      onCreated(result);
      setNombre("");
      setPesoEstimadoKg("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm p-6 space-y-4'
      >
        <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
          Nuevo Tipo de Carga
        </h3>
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Nombre
          </label>
          <input
            type='text'
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
            placeholder='Ej: Caja 10 kg'
          />
        </div>
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Peso Estimado (kg)
          </label>
          <input
            type='number'
            step='0.01'
            value={pesoEstimadoKg}
            onChange={(e) => setPesoEstimadoKg(e.target.value)}
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
            placeholder='10.00'
          />
        </div>
        <div className='flex justify-end gap-2 pt-2'>
          <button
            onClick={onClose}
            className='px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors'
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !nombre.trim() || !pesoEstimadoKg}
            className='px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50'
          >
            {saving ? "Guardando..." : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ──────────── Modal de formulario principal ──────────── */
const RecepcionFormModal = ({
  isOpen,
  onClose,
  recepcion,
  onSave,
  entidades,
  onLoadSalidas,
  cultivoId,
  onTipoCargaCreated,
}) => {
  const [mode, setMode] = useState("salida");
  const [formData, setFormData] = useState({
    entityId: "",
    salidaCampoId: "",
    fechaRecepcion: (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    })(),
    productorId: "",
    loteId: "",
    etapaId: "",
    tipoCargaId: "",
    cantidadRecibida: "",
    pesoRecibidoKg: "",
    tienePesoBascula: false,
    pesoBascula: "",
    folioTicketBascula: "",
    tieneWeLote: false,
    claveWe: "",
    loteOrigen: "",
    vehiculo: "",
    chofer: "",
    esBatanga: false,
    observaciones: "",
  });
  const [salidas, setSalidas] = useState([]);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [quickTipoCargaOpen, setQuickTipoCargaOpen] = useState(false);

  // Cascading hooks for manual mode
  const { productores } = useProductoresSimple();
  const { lotes, loading: lotesLoading } = useLotesSimple(
    mode === "manual" ? formData.productorId || null : null,
  );
  const { etapas, loading: etapasLoading, fetchEtapas } = useEtapas();
  const {
    tiposCarga,
    fetchTiposCarga,
    loading: tiposCargaLoading,
  } = useTiposCarga(cultivoId);

  useEffect(() => {
    if (mode === "manual" && formData.loteId) {
      fetchEtapas(formData.loteId);
    }
  }, [formData.loteId, fetchEtapas, mode]);

  const selectedLote = useMemo(
    () => lotes.find((l) => String(l.id) === String(formData.loteId)),
    [lotes, formData.loteId],
  );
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
    if (!formData.cantidadRecibida || !selectedTipoCarga) return 0;
    return (
      (parseInt(formData.cantidadRecibida) || 0) *
      parseFloat(selectedTipoCarga.pesoEstimadoKg || 0)
    );
  }, [formData.cantidadRecibida, selectedTipoCarga]);

  const selectedSalida = useMemo(
    () => salidas.find((s) => String(s.id) === String(formData.salidaCampoId)),
    [salidas, formData.salidaCampoId],
  );

  const pesoUnitarioSalida = useMemo(() => {
    return parseFloat(
      selectedSalida?.tipoCarga?.pesoEstimadoKg ??
        selectedSalida?.tipoCarga?.peso_estimado_kg ??
        0,
    );
  }, [selectedSalida]);

  // Init form on open/edit
  useEffect(() => {
    if (recepcion) {
      setMode(recepcion.salidaCampoId ? "salida" : "manual");
      setFormData({
        entityId: recepcion.entityId || "",
        salidaCampoId: recepcion.salidaCampoId || "",
        fechaRecepcion: recepcion.fechaRecepcion
          ? String(recepcion.fechaRecepcion).split("T")[0]
          : "",
        productorId: recepcion.productorId || "",
        loteId: recepcion.loteId || "",
        etapaId: recepcion.etapaId || "",
        tipoCargaId: recepcion.tipoCargaId || "",
        cantidadRecibida: recepcion.cantidadRecibida || "",
        pesoRecibidoKg: recepcion.pesoRecibidoKg || "",
        tienePesoBascula: !!recepcion.pesoBascula,
        pesoBascula: recepcion.pesoBascula || "",
        folioTicketBascula: recepcion.folioTicketBascula || "",
        tieneWeLote: !!(recepcion.claveWe || recepcion.loteOrigen),
        claveWe: recepcion.claveWe || "",
        loteOrigen: recepcion.loteOrigen || "",
        vehiculo: recepcion.vehiculo || "",
        chofer: recepcion.chofer || "",
        esBatanga: recepcion.esBatanga ?? false,
        observaciones: recepcion.observaciones || "",
      });
    } else {
      setMode("salida");
      setFormData({
        entityId: entidades[0]?.id || "",
        salidaCampoId: "",
        fechaRecepcion: (() => {
          const d = new Date();
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        })(),
        productorId: "",
        loteId: "",
        etapaId: "",
        tipoCargaId: "",
        cantidadRecibida: "",
        pesoRecibidoKg: "",
        tienePesoBascula: false,
        pesoBascula: "",
        folioTicketBascula: "",
        tieneWeLote: false,
        claveWe: "",
        loteOrigen: "",
        vehiculo: "",
        chofer: "",
        esBatanga: false,
        observaciones: "",
      });
    }
  }, [recepcion, entidades, isOpen]);

  // Load all available salidas every time the modal opens (backend excludes already received)
  useEffect(() => {
    if (isOpen && onLoadSalidas && mode === "salida") {
      onLoadSalidas().then((s) => setSalidas(s));
    }
    if (!isOpen) setSalidas([]);
  }, [isOpen, onLoadSalidas, mode]);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setFormData((prev) => ({
      ...prev,
      salidaCampoId: "",
      productorId: "",
      loteId: "",
      etapaId: "",
      tipoCargaId: "",
      cantidadRecibida: "",
      pesoRecibidoKg: "",
      vehiculo: "",
      chofer: "",
      esBatanga: false,
    }));
  };

  const handleSalidaSelect = (salidaId) => {
    const sal = salidas.find((s) => String(s.id) === String(salidaId));
    const pesoBasculaSalida = sal?.pesoBascula ?? sal?.peso_bascula ?? "";
    const folioBasculaSalida =
      sal?.folioTicketBascula ?? sal?.folio_ticket_bascula ?? "";
    const pesoUnitario = parseFloat(
      sal?.tipoCarga?.pesoEstimadoKg ?? sal?.tipoCarga?.peso_estimado_kg ?? 0,
    );
    const cantidadSalida = Number(sal?.cantidad || 0);
    const pesoCalculadoSalida =
      pesoUnitario > 0 && cantidadSalida > 0
        ? cantidadSalida * pesoUnitario
        : sal?.pesoNetoKg;

    setFormData((prev) => ({
      ...prev,
      salidaCampoId: salidaId,
      tipoCargaId: sal?.tipoCargaId || sal?.tipoCarga?.id || "",
      cantidadRecibida: sal ? sal.cantidad : "",
      pesoRecibidoKg: sal ? pesoCalculadoSalida : "",
      tienePesoBascula: pesoBasculaSalida !== null && pesoBasculaSalida !== "",
      pesoBascula:
        pesoBasculaSalida !== null && pesoBasculaSalida !== ""
          ? pesoBasculaSalida
          : "",
      folioTicketBascula:
        pesoBasculaSalida !== null && pesoBasculaSalida !== ""
          ? folioBasculaSalida
          : "",
    }));
  };

  const handleProductorChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      productorId: val,
      loteId: "",
      etapaId: "",
    }));
  };
  const handleLoteChange = (val) => {
    setFormData((prev) => ({ ...prev, loteId: val, etapaId: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const payload = { ...formData };
      // Strip UI-only toggles, clear values when unchecked
      delete payload.tienePesoBascula;
      delete payload.tieneWeLote;
      if (!formData.tienePesoBascula) {
        payload.pesoBascula = null;
        payload.folioTicketBascula = null;
      }
      if (!formData.tieneWeLote) {
        payload.claveWe = null;
        payload.loteOrigen = null;
      }
      if (mode === "manual" && pesoCalculado > 0) {
        payload.pesoRecibidoKg = pesoCalculado;
      }
      if (mode === "manual") {
        payload.salidaCampoId = null;
      }
      if (mode === "salida" && payload.cantidadRecibida) {
        payload.cantidadRecibida = Number(payload.cantidadRecibida);
      }
      if (mode === "salida" && payload.pesoRecibidoKg) {
        payload.pesoRecibidoKg = Number(payload.pesoRecibidoKg);
      }
      await onSave(payload);
      if (mode === "salida" && formData.salidaCampoId) {
        setSalidas((prev) =>
          prev.filter((s) => String(s.id) !== String(formData.salidaCampoId)),
        );
      }
      onClose();
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              {recepcion ? "Editar Recepción" : "Nueva Recepción"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              {mode === "salida"
                ? "Recibir una Salida de Campo"
                : "Registro manual sin Salida de Campo"}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-6 space-y-5 overflow-y-auto flex-1'
        >
          {/* Mode selector (only when creating) */}
          {!recepcion && (
            <div className='flex gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg'>
              <button
                type='button'
                onClick={() => handleModeChange("salida")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${
                  mode === "salida"
                    ? "bg-white dark:bg-gray-600 text-indigo-700 dark:text-indigo-300 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
                }`}
              >
                <Download className='w-4 h-4' />
                Desde Salida de Campo
              </button>
              <button
                type='button'
                onClick={() => handleModeChange("manual")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${
                  mode === "manual"
                    ? "bg-white dark:bg-gray-600 text-indigo-700 dark:text-indigo-300 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
                }`}
              >
                <Edit className='w-4 h-4' />
                Entrada Manual
              </button>
            </div>
          )}

          {/* Planta (solo manual) + Fecha */}
          <div
            className={`grid grid-cols-1 ${mode === "manual" ? "md:grid-cols-2" : ""} gap-4`}
          >
            {mode === "manual" && (
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Planta de Empaque <span className='text-red-500'>*</span>
                </label>
                <select
                  value={formData.entityId}
                  onChange={(e) =>
                    setFormData({ ...formData, entityId: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                  required
                >
                  <option value=''>Seleccionar...</option>
                  {entidades.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} {e.code ? `(${e.code})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fechaRecepcion}
                onChange={(e) =>
                  setFormData({ ...formData, fechaRecepcion: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                required
              />
            </div>
          </div>

          {/* ══════ MODE: SALIDA DE CAMPO ══════ */}
          {mode === "salida" && (
            <div className='p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg space-y-3'>
              <p className='text-sm font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-2'>
                <Download className='w-4 h-4' /> Salida de Campo
              </p>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Seleccionar Salida <span className='text-red-500'>*</span>
                </label>
                <select
                  value={formData.salidaCampoId}
                  onChange={(e) => handleSalidaSelect(e.target.value)}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                  required
                >
                  <option value=''>-- Seleccionar salida disponible --</option>
                  {salidas.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.folioSalida} → {s.destinoEntity?.name || "Empaque"} —{" "}
                      {s.productor?.nombre || ""} {s.productor?.apellido || ""}{" "}
                      — {s.cantidad} uds — {String(s.fecha).split("T")[0]}
                    </option>
                  ))}
                </select>
                {salidas.length === 0 && (
                  <p className='text-xs text-amber-600 dark:text-amber-400 mt-1'>
                    No hay salidas disponibles para recibir. Usa "Entrada
                    Manual".
                  </p>
                )}
              </div>

              {/* Resumen de la salida seleccionada */}
              {selectedSalida && (
                <>
                  <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 p-3 bg-white dark:bg-gray-700 rounded-lg text-sm'>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Destino
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.destinoEntity?.name || "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Productor
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.productor?.nombre || "—"}{" "}
                        {selectedSalida.productor?.apellido || ""}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Lote
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.lote?.nombre ||
                          selectedSalida.lote?.numeroLote ||
                          "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Zona
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.lote?.zonaCultivo?.nombre || "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Variedad
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.etapa?.variedad?.nombre ||
                          selectedSalida.variedad?.nombre ||
                          "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Tipo Carga
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.tipoCarga?.nombre || "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Cantidad
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.cantidad || "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Peso
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.pesoNetoKg
                          ? `${parseFloat(selectedSalida.pesoNetoKg).toLocaleString("es-MX")} kg`
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Vehículo
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.vehiculo || "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Chofer
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.chofer || "—"}
                      </p>
                    </div>
                    <div>
                      <span className='text-gray-500 dark:text-gray-400 text-xs'>
                        Batanga
                      </span>
                      <p className='font-medium text-gray-800 dark:text-white'>
                        {selectedSalida.esBatanga ? "Sí" : "No"}
                      </p>
                    </div>
                  </div>

                  {/* ── Validación física ── */}
                  <div className='mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg space-y-3'>
                    <p className='text-sm font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-2'>
                      <Package className='w-4 h-4' /> Validación Física
                    </p>
                    <p className='text-xs text-amber-600 dark:text-amber-400'>
                      Verifique la cantidad y peso real recibido. Si hay
                      discrepancias con la salida, ajuste los valores.
                    </p>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                      <div>
                        <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                          Cantidad Recibida{" "}
                          <span className='text-red-500'>*</span>
                        </label>
                        <input
                          type='number'
                          min='1'
                          step='1'
                          value={formData.cantidadRecibida}
                          onChange={(e) =>
                            setFormData((prev) => {
                              const cantidad = e.target.value;
                              const cantidadNum = Number(cantidad || 0);

                              return {
                                ...prev,
                                cantidadRecibida: cantidad,
                                // En modo salida, peso recibido se recalcula por tipo de carga del folio.
                                pesoRecibidoKg:
                                  pesoUnitarioSalida > 0 && cantidadNum > 0
                                    ? Number(
                                        (
                                          cantidadNum * pesoUnitarioSalida
                                        ).toFixed(2),
                                      )
                                    : "",
                              };
                            })
                          }
                          className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
                          required
                        />
                        {formData.cantidadRecibida &&
                          selectedSalida.cantidad &&
                          Number(formData.cantidadRecibida) !==
                            Number(selectedSalida.cantidad) && (
                            <p className='text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium'>
                              Diferencia:{" "}
                              {Number(formData.cantidadRecibida) -
                                Number(selectedSalida.cantidad)}{" "}
                              unidades vs salida
                            </p>
                          )}
                      </div>
                      <div>
                        <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                          Peso Recibido (kg){" "}
                          <span className='text-red-500'>*</span>
                        </label>
                        <input
                          type='number'
                          min='0'
                          step='0.01'
                          value={formData.pesoRecibidoKg}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              pesoRecibidoKg: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
                          required
                        />
                        {formData.pesoRecibidoKg &&
                          selectedSalida.pesoNetoKg &&
                          Math.abs(
                            Number(formData.pesoRecibidoKg) -
                              Number(selectedSalida.pesoNetoKg),
                          ) > 0.01 && (
                            <p className='text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium'>
                              Diferencia:{" "}
                              {(
                                Number(formData.pesoRecibidoKg) -
                                Number(selectedSalida.pesoNetoKg)
                              ).toLocaleString("es-MX", {
                                minimumFractionDigits: 2,
                              })}{" "}
                              kg vs salida
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ══════ MODE: MANUAL ENTRY ══════ */}
          {mode === "manual" && (
            <>
              {/* Origen: Productor → Lote+Zona → Etapa+Variedad */}
              <div className='p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-4'>
                <p className='text-sm font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2'>
                  <MapPin className='w-4 h-4' /> Origen
                </p>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Productor <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formData.productorId}
                    onChange={(e) => handleProductorChange(e.target.value)}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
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

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Lote <span className='text-red-500'>*</span>
                    </label>
                    <select
                      value={formData.loteId}
                      onChange={(e) => handleLoteChange(e.target.value)}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                      required
                      disabled={!formData.productorId || lotesLoading}
                    >
                      <option value=''>
                        {lotesLoading
                          ? "Cargando..."
                          : !formData.productorId
                            ? "Selecciona productor primero"
                            : "-- Seleccionar lote --"}
                      </option>
                      {lotes.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nombre || l.numeroLote}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Zona de Cultivo
                    </label>
                    <input
                      type='text'
                      value={selectedLote?.zonaCultivo?.nombre || "—"}
                      readOnly
                      className='w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-500 text-gray-600 dark:text-gray-300 rounded-lg cursor-not-allowed'
                    />
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Etapa <span className='text-red-500'>*</span>
                    </label>
                    <select
                      value={formData.etapaId}
                      onChange={(e) =>
                        setFormData({ ...formData, etapaId: e.target.value })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                      required
                      disabled={!formData.loteId || etapasLoading}
                    >
                      <option value=''>
                        {etapasLoading
                          ? "Cargando..."
                          : !formData.loteId
                            ? "Selecciona lote primero"
                            : "-- Seleccionar etapa --"}
                      </option>
                      {etapas.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.nombre}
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
              </div>

              {/* Tipo de Carga + Cantidad + Peso */}
              <div className='p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-4'>
                <p className='text-sm font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2'>
                  <Weight className='w-4 h-4' /> Carga
                </p>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Tipo de Carga <span className='text-red-500'>*</span>
                    </label>
                    <div className='flex gap-1'>
                      <select
                        value={formData.tipoCargaId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            tipoCargaId: e.target.value,
                          })
                        }
                        className='flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                        required
                      >
                        <option value=''>-- Seleccionar --</option>
                        {tiposCarga.map((tc) => (
                          <option key={tc.id} value={tc.id}>
                            {tc.nombre} ({Number(tc.pesoEstimadoKg).toFixed(0)}{" "}
                            kg)
                          </option>
                        ))}
                      </select>
                      <button
                        type='button'
                        onClick={() => setQuickTipoCargaOpen(true)}
                        className='px-2.5 py-2.5 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 rounded-lg transition-colors'
                        title='Crear nuevo tipo de carga'
                      >
                        <Plus className='w-4 h-4' />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Cantidad <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='number'
                      min='1'
                      step='1'
                      value={formData.cantidadRecibida}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cantidadRecibida: e.target.value,
                        })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                      required
                      placeholder='0'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Peso Estimado
                    </label>
                    <div className='w-full px-4 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 rounded-lg font-semibold'>
                      {pesoCalculado.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehículo + Chofer */}
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Vehículo / Placas
                  </label>
                  <input
                    type='text'
                    value={formData.vehiculo}
                    onChange={(e) =>
                      setFormData({ ...formData, vehiculo: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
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
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='Nombre del chofer'
                  />
                </div>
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
                      setFormData({
                        ...formData,
                        observaciones: e.target.value,
                      })
                    }
                    rows={2}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='Notas adicionales...'
                  />
                </div>
                <div className='flex items-center pt-6'>
                  <label className='flex items-center gap-2 cursor-pointer select-none'>
                    <input
                      type='checkbox'
                      checked={formData.esBatanga}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          esBatanga: e.target.checked,
                        })
                      }
                      className='w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-600'
                    />
                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                      Es Batanga
                    </span>
                  </label>
                </div>
              </div>
            </>
          )}

          {/* ── Opciones adicionales (ambos modos) ── */}
          <div className='p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-3'>
            <p className='text-sm font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-2'>
              <ClipboardCheck className='w-4 h-4' /> Opciones adicionales
            </p>
            <div className='flex flex-wrap gap-x-6 gap-y-3'>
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
                  className='w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-600'
                />
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Peso Báscula
                </span>
              </label>
              <label className='flex items-center gap-2 cursor-pointer select-none'>
                <input
                  type='checkbox'
                  checked={formData.tieneWeLote}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tieneWeLote: e.target.checked,
                      ...(!e.target.checked && { claveWe: "", loteOrigen: "" }),
                    })
                  }
                  className='w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-gray-600'
                />
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Clave Web y Lote de Origen
                </span>
              </label>
            </div>

            {formData.tienePesoBascula && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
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
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='0.00'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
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
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='Folio del ticket de peso'
                    maxLength={100}
                  />
                </div>
              </div>
            )}

            {formData.tieneWeLote && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Clave Web
                  </label>
                  <input
                    type='text'
                    value={formData.claveWe}
                    onChange={(e) =>
                      setFormData({ ...formData, claveWe: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='Clave Web'
                    maxLength={100}
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Lote de Origen
                  </label>
                  <input
                    type='text'
                    value={formData.loteOrigen}
                    onChange={(e) =>
                      setFormData({ ...formData, loteOrigen: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='Lote de origen'
                    maxLength={100}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Observaciones in salida mode */}
          {mode === "salida" && (
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Observaciones
              </label>
              <textarea
                value={formData.observaciones}
                onChange={(e) =>
                  setFormData({ ...formData, observaciones: e.target.value })
                }
                rows={2}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                placeholder='Notas adicionales...'
              />
            </div>
          )}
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
            className='px-6 py-2.5 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-indigo-600/20'
          >
            {saving
              ? "Guardando..."
              : recepcion
                ? "Actualizar"
                : mode === "salida"
                  ? "Recibir"
                  : "Registrar"}
          </button>
        </div>
      </motion.div>

      <QuickTipoCargaModal
        isOpen={quickTipoCargaOpen}
        onClose={() => setQuickTipoCargaOpen(false)}
        cultivoId={cultivoId}
        onCreated={(newTc) => {
          onTipoCargaCreated();
          setFormData((prev) => ({
            ...prev,
            tipoCargaId: newTc?.data?.id || newTc?.id || "",
          }));
        }}
      />
    </div>
  );
};

/* ──────────── Modal de detalle ──────────── */
const RecepcionDetailModal = ({ isOpen, onClose, recepcion }) => {
  if (!isOpen || !recepcion) return null;
  const sc = statusConfig[recepcion.status] || statusConfig.pendiente;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              Detalle de Recepción
            </h2>
            <p className='text-sm text-gray-500 font-mono'>
              {recepcion.folioRecepcion || "Sin folio"}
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
          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Fecha</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.fechaRecepcion
                  ? String(recepcion.fechaRecepcion).split("T")[0]
                  : "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Estado</span>
              <p>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                >
                  {sc.label}
                </span>
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Planta</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.entity?.name || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Salida de Campo
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.salidaCampo?.folioSalida || "Manual"}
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
                {recepcion.productor
                  ? `${recepcion.productor.nombre} ${recepcion.productor.apellido || ""}`
                  : "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Lote</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.lote?.nombre || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Zona</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.lote?.zonaCultivo?.nombre || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Etapa</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.etapa?.nombre || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Variedad</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.etapa?.variedad?.nombre ||
                  recepcion.salidaCampo?.variedad?.nombre ||
                  "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Tipo Carga
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.tipoCarga?.nombre || "—"}
              </p>
            </div>
          </div>
          <hr className='border-gray-200 dark:border-gray-700' />
          <div className='grid grid-cols-2 gap-3 text-sm'>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Cantidad</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.cantidadRecibida}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Peso</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {parseFloat(recepcion.pesoRecibidoKg || 0).toLocaleString(
                  "es-MX",
                  { minimumFractionDigits: 1 },
                )}{" "}
                kg
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Batanga</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.esBatanga ? "Sí" : "No"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Vehículo</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.vehiculo || "—"}
              </p>
            </div>
            <div>
              <span className='text-gray-500 dark:text-gray-400'>Chofer</span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {recepcion.chofer || "—"}
              </p>
            </div>
            {recepcion.pesoBascula && (
              <div>
                <span className='text-gray-500 dark:text-gray-400'>
                  Peso Báscula
                </span>
                <p className='font-medium text-blue-600 dark:text-blue-400'>
                  {parseFloat(recepcion.pesoBascula).toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  kg
                </p>
              </div>
            )}
            {recepcion.folioTicketBascula && (
              <div>
                <span className='text-gray-500 dark:text-gray-400'>
                  Folio Ticket Báscula
                </span>
                <p className='font-medium text-gray-800 dark:text-white font-mono'>
                  {recepcion.folioTicketBascula}
                </p>
              </div>
            )}
            {recepcion.claveWe && (
              <div>
                <span className='text-gray-500 dark:text-gray-400'>
                  Clave Web
                </span>
                <p className='font-medium text-gray-800 dark:text-white'>
                  {recepcion.claveWe}
                </p>
              </div>
            )}
            {recepcion.loteOrigen && (
              <div>
                <span className='text-gray-500 dark:text-gray-400'>
                  Lote de Origen
                </span>
                <p className='font-medium text-gray-800 dark:text-white'>
                  {recepcion.loteOrigen}
                </p>
              </div>
            )}
          </div>
          {recepcion.observaciones && (
            <>
              <hr className='border-gray-200 dark:border-gray-700' />
              <div>
                <span className='text-gray-500 dark:text-gray-400 text-sm'>
                  Observaciones
                </span>
                <p className='text-sm text-gray-800 dark:text-white mt-1'>
                  {recepcion.observaciones}
                </p>
              </div>
            </>
          )}
        </div>
        <div className='p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 flex justify-end'>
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

/* ──────────── Helpers ──────────── */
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

const fechaISO = (val) => {
  if (!val) return "";
  return String(val).split("T")[0];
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

/* ──────────── Vista principal ──────────── */
export function RecepcionesEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const cultivoId =
    temporadaActiva?.cultivoId || temporadaActiva?.cultivo?.id || null;
  const {
    recepciones,
    loading,
    createRecepcion,
    updateRecepcion,
    deleteRecepcion,
    fetchSalidasDisponibles,
  } = useRecepcionesEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { entidades } = useEntidadesEmpaque();
  const { fetchTiposCarga } = useTiposCarga(cultivoId);

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filterProductor, setFilterProductor] = useState("");
  const [filterLote, setFilterLote] = useState("");
  const [filterVariedad, setFilterVariedad] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [collapsedDays, setCollapsedDays] = useState({});
  const [cierreModalOpen, setCierreModalOpen] = useState(false);
  const [printingCierre, setPrintingCierre] = useState(false);

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  const handlePrintCierre = async ({ from, to, label }) => {
    if (!temporadaActiva?.id) {
      alert.error("Selecciona una temporada para generar el cierre");
      return;
    }

    setPrintingCierre(true);
    try {
      const params = new URLSearchParams({
        temporada_id: String(temporadaActiva.id),
      });
      if (empaqueActivo?.id) {
        params.append("entity_id", String(empaqueActivo.id));
      }

      const query = params.toString();
      const listGet = async (path) => {
        const response = await fetchAPI(`${path}?${query}`, {
          headers: REPORT_CONTEXT_HEADERS,
        });
        return response?.data || [];
      };

      const [
        recepcionesData,
        procesosData,
        produccionesData,
        embarquesData,
        rezagasData,
        ventasRezagaData,
        calidadData,
        lavadoPipelineData,
        lavadoPendientesData,
      ] = await Promise.all([
        listGet("/splendidfarms/operacion-agricola/empaque/recepciones"),
        listGet("/splendidfarms/operacion-agricola/empaque/proceso"),
        listGet("/splendidfarms/operacion-agricola/empaque/produccion"),
        listGet("/splendidfarms/operacion-agricola/empaque/embarques"),
        listGet("/splendidfarms/operacion-agricola/empaque/rezaga"),
        listGet("/splendidfarms/operacion-agricola/empaque/venta-rezaga"),
        listGet("/splendidfarms/operacion-agricola/empaque/calidad"),
        fetchAPI(`/splendidfarms/operacion-agricola/empaque/lavado/pipeline?${query}`, {
          headers: REPORT_CONTEXT_HEADERS,
        }),
        listGet("/splendidfarms/operacion-agricola/empaque/lavado/pendientes"),
      ]);

      const filterByRange = (items, dateKeys) =>
        (items || []).filter((item) =>
          dateKeys.some((k) => inRange(item?.[k], from, to)),
        );

      const recepcionesRango = filterByRange(recepcionesData, [
        "fechaRecepcion",
        "fecha",
        "createdAt",
      ]);
      const procesosRango = filterByRange(procesosData, [
        "fechaProceso",
        "fecha",
        "createdAt",
      ]);
      const produccionRango = filterByRange(produccionesData, [
        "fechaProduccion",
        "fecha",
        "createdAt",
      ]);
      const embarquesRango = filterByRange(embarquesData, [
        "fechaEmbarque",
        "fecha",
        "createdAt",
      ]);
      const rezagaRango = filterByRange(rezagasData, [
        "fecha",
        "createdAt",
      ]);
      const ventasRezagaRango = filterByRange(ventasRezagaData, [
        "fechaVenta",
        "fecha",
        "createdAt",
      ]);
      const calidadRango = filterByRange(calidadData, [
        "fechaEvaluacion",
        "fecha",
        "createdAt",
      ]);

      const toNum = (v) => parseFloat(v || 0) || 0;
      const toInt = (v) => parseInt(v || 0) || 0;

      const totalRecepKg = recepcionesRango.reduce(
        (a, r) => a + toNum(r.pesoRecibidoKg),
        0,
      );
      const totalRecepUds = recepcionesRango.reduce(
        (a, r) => a + toInt(r.cantidadRecibida),
        0,
      );

      const procesoStatus = procesosRango.reduce((acc, p) => {
        const st = p.status || "sin_status";
        acc[st] = (acc[st] || 0) + 1;
        return acc;
      }, {});

      const totalProdKg = produccionRango.reduce(
        (a, p) => a + toNum(p.pesoNetoKg),
        0,
      );
      const totalProdCajas = produccionRango.reduce(
        (a, p) => a + toInt(p.totalCajas),
        0,
      );
      const totalProdPallets = produccionRango.length;

      const totalEmbPallets = embarquesRango.reduce(
        (a, e) => a + toInt(e.totalPallets),
        0,
      );
      const totalEmbCajas = embarquesRango.reduce(
        (a, e) => a + toInt(e.totalCajas),
        0,
      );
      const manifiestos = embarquesRango.filter((e) => e.manifiesto);

      const totalRezagaKg = rezagaRango.reduce(
        (a, r) => a + toNum(r.cantidadKg),
        0,
      );

      const totalVentaRezagaKg = ventasRezagaRango.reduce(
        (a, v) => a + toNum(v.totalPesoKg),
        0,
      );
      const totalVentaRezagaMonto = ventasRezagaRango.reduce(
        (a, v) => a + toNum(v.montoTotal),
        0,
      );
      const rezagaAlmacenPendienteKg = Math.max(
        totalRezagaKg - totalVentaRezagaKg,
        0,
      );

      const totalMuestreos = calidadRango.length;
      const totalMuestras = calidadRango.reduce(
        (a, c) => a + ((c.muestras || []).length || 0),
        0,
      );
      const calidadConCumple = calidadRango.filter(
        (c) => c.porcentajeCumple !== null && c.porcentajeCumple !== undefined,
      );
      const promedioCalidad = calidadConCumple.length
        ? calidadConCumple.reduce((a, c) => a + toNum(c.porcentajeCumple), 0) /
          calidadConCumple.length
        : null;

      const pipeline = lavadoPipelineData?.data || {};
      const lavadoPendientes = lavadoPendientesData || [];
      const lavadoStages = [
        { key: "lavando", label: "Lavando" },
        { key: "lavado", label: "Lavado" },
        { key: "hidrotermico", label: "Hidrotérmico" },
        { key: "enfriando", label: "Enfriando" },
        { key: "listoProduccion", label: "Listo para Producción" },
      ];

      const stageRows = lavadoStages
        .map(
          (s) => `<tr>
            <td>${escapeHtml(s.label)}</td>
            <td class="num">${Array.isArray(pipeline[s.key]) ? pipeline[s.key].length : 0}</td>
          </tr>`,
        )
        .join("");

      const recepcionRows = recepcionesRango
        .slice(0, 80)
        .map((r) => {
          const productor = r.productor
            ? `${r.productor.nombre || ""} ${r.productor.apellido || ""}`.trim()
            : "—";
          return `<tr>
            <td>${escapeHtml(r.folioRecepcion || "—")}</td>
            <td>${escapeHtml(productor || "—")}</td>
            <td>${escapeHtml(toIsoDay(r.fechaRecepcion || r.fecha || ""))}</td>
            <td class="num">${toInt(r.cantidadRecibida)}</td>
            <td class="num">${toNum(r.pesoRecibidoKg).toLocaleString("es-MX", { minimumFractionDigits: 1 })}</td>
            <td>${escapeHtml(r.status || "—")}</td>
          </tr>`;
        })
        .join("");

      const manifiestoRows = manifiestos
        .slice(0, 80)
        .map(
          (e) => `<tr>
            <td>${escapeHtml(e.folioEmbarque || "—")}</td>
            <td>${escapeHtml(e.manifiesto || "—")}</td>
            <td>${escapeHtml(toIsoDay(e.fechaEmbarque || e.fecha || ""))}</td>
            <td class="num">${toInt(e.totalPallets)}</td>
            <td class="num">${toInt(e.totalCajas)}</td>
          </tr>`,
        )
        .join("");

      const calidadRows = calidadRango
        .slice(0, 80)
        .map(
          (c) => `<tr>
            <td>${escapeHtml(c.folioEvaluacion || "—")}</td>
            <td>${escapeHtml(c.tipoEvaluacion || "—")}</td>
            <td>${escapeHtml(toIsoDay(c.fechaEvaluacion || c.fecha || ""))}</td>
            <td class="num">${(c.muestras || []).length || 0}</td>
            <td class="num">${c.porcentajeCumple !== null && c.porcentajeCumple !== undefined ? `${toNum(c.porcentajeCumple).toFixed(1)}%` : "—"}</td>
          </tr>`,
        )
        .join("");

      const procesoStatusRows = Object.entries(procesoStatus)
        .map(
          ([key, val]) => `<tr><td>${escapeHtml(key)}</td><td class="num">${val}</td></tr>`,
        )
        .join("");

      const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Reporte cierre empaque</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; margin: 24px; }
    h1 { margin: 0 0 4px; font-size: 24px; }
    h2 { margin: 26px 0 10px; font-size: 16px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
    .muted { color: #6b7280; font-size: 12px; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
    .card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px; }
    .card .k { font-size: 11px; color: #6b7280; text-transform: uppercase; }
    .card .v { font-size: 18px; font-weight: 700; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #e5e7eb; padding: 6px 8px; font-size: 12px; text-align: left; }
    th { background: #f9fafb; font-weight: 700; }
    .num { text-align: right; }
    @media print {
      body { margin: 12px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <h1>Cierre de Empaque</h1>
  <div class="muted">${escapeHtml(label)} · Temporada: ${escapeHtml(temporadaActiva?.nombre || "—")} · Planta: ${escapeHtml(empaqueActivo?.name || "—")}</div>

  <div class="grid">
    <div class="card"><div class="k">Recepciones</div><div class="v">${recepcionesRango.length}</div></div>
    <div class="card"><div class="k">Peso recibido</div><div class="v">${totalRecepKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</div></div>
    <div class="card"><div class="k">Producción</div><div class="v">${totalProdPallets} pallets</div></div>
    <div class="card"><div class="k">Embarcado</div><div class="v">${totalEmbPallets} pallets</div></div>
  </div>

  <h2>Recepciones</h2>
  <p class="muted">Unidades: ${totalRecepUds.toLocaleString("es-MX")} · Peso: ${totalRecepKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>
  <table>
    <thead><tr><th>Folio</th><th>Productor</th><th>Fecha</th><th class="num">Cantidad</th><th class="num">Peso (kg)</th><th>Estado</th></tr></thead>
    <tbody>${recepcionRows || '<tr><td colspan="6">Sin registros en el rango</td></tr>'}</tbody>
  </table>

  <h2>Estado de Fruta y Lavado</h2>
  <p class="muted">Resumen por etapa del proceso y snapshot del pipeline de lavado.</p>
  <table>
    <thead><tr><th>Etapa proceso</th><th class="num">Folios</th></tr></thead>
    <tbody>${procesoStatusRows || '<tr><td colspan="2">Sin registros en el rango</td></tr>'}</tbody>
  </table>
  <table>
    <thead><tr><th>Pipeline lavado</th><th class="num">Folios</th></tr></thead>
    <tbody>
      ${stageRows}
      <tr><td>Pendientes de lavado</td><td class="num">${lavadoPendientes.length}</td></tr>
    </tbody>
  </table>

  <h2>Producción</h2>
  <p class="muted">Pallets: ${totalProdPallets} · Cajas: ${totalProdCajas.toLocaleString("es-MX")} · Peso neto: ${totalProdKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>

  <h2>Embarques y Manifiestos</h2>
  <p class="muted">Embarques: ${embarquesRango.length} · Pallets: ${totalEmbPallets} · Cajas: ${totalEmbCajas} · Manifiestos: ${manifiestos.length}</p>
  <table>
    <thead><tr><th>Folio embarque</th><th>Manifiesto</th><th>Fecha</th><th class="num">Pallets</th><th class="num">Cajas</th></tr></thead>
    <tbody>${manifiestoRows || '<tr><td colspan="5">Sin manifiestos en el rango</td></tr>'}</tbody>
  </table>

  <h2>Rezaga</h2>
  <p class="muted">Generada: ${totalRezagaKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>

  <h2>Venta de Rezaga</h2>
  <p class="muted">Salió: ${totalVentaRezagaKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg · Monto: $${totalVentaRezagaMonto.toLocaleString("es-MX", { minimumFractionDigits: 2 })} · En almacén pendiente: ${rezagaAlmacenPendienteKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>

  <h2>Calidad (Muestras)</h2>
  <p class="muted">Muestreos: ${totalMuestreos} · Muestras tomadas: ${totalMuestras} · % Cumple promedio: ${promedioCalidad !== null ? `${promedioCalidad.toFixed(1)}%` : '—'}</p>
  <table>
    <thead><tr><th>Folio</th><th>Tipo</th><th>Fecha</th><th class="num">Muestras</th><th class="num">% Cumple</th></tr></thead>
    <tbody>${calidadRows || '<tr><td colspan="5">Sin evaluaciones en el rango</td></tr>'}</tbody>
  </table>
</body>
</html>`;

      const reportWindow = window.open("", "_blank", "width=1200,height=800");
      if (!reportWindow) {
        alert.error("Habilita popups para poder imprimir el reporte");
        return;
      }

      reportWindow.document.write(html);
      reportWindow.document.close();
      setTimeout(() => {
        reportWindow.focus();
        reportWindow.print();
      }, 250);

      setCierreModalOpen(false);
      alert.success("Reporte de cierre generado");
    } catch (err) {
      alert.error(err?.message || "No se pudo generar el reporte de cierre");
    } finally {
      setPrintingCierre(false);
    }
  };

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };
  const handleEdit = (r) => {
    setSelected(r);
    setModalOpen(true);
  };
  const handleView = (r) => {
    setSelected(r);
    setDetailModalOpen(true);
  };
  const handleDelete = (r) => {
    confirmDelete(`Recepción ${r.folioRecepcion}`, async () => {
      await deleteRecepcion(r.id);
      alert.success("Recepción eliminada");
    });
  };
  const handleSave = async (data) => {
    try {
      if (selected) {
        await updateRecepcion(selected.id, data);
        alert.success("Recepción actualizada");
      } else {
        await createRecepcion(data);
        alert.success("Recepción registrada");
      }
    } catch (err) {
      alert.error(err?.message || "Error al guardar recepción");
    }
    setModalOpen(false);
  };

  /* ── Opciones únicas para filtros ── */
  const filterOptions = useMemo(() => {
    const prods = new Map();
    const lots = new Map();
    const vars = new Map();
    recepciones.forEach((r) => {
      if (r.productor?.id)
        prods.set(
          String(r.productor.id),
          `${r.productor.nombre} ${r.productor.apellido || ""}`.trim(),
        );
      if (r.lote?.id)
        lots.set(
          String(r.lote.id),
          r.lote.nombre || `Lote ${r.lote.numeroLote}`,
        );
      const varName =
        r.etapa?.variedad?.nombre || r.salidaCampo?.variedad?.nombre;
      if (varName) vars.set(varName, varName);
    });
    return {
      productores: [...prods.entries()].sort((a, b) =>
        a[1].localeCompare(b[1]),
      ),
      lotes: [...lots.entries()].sort((a, b) => a[1].localeCompare(b[1])),
      variedades: [...vars.values()].sort(),
    };
  }, [recepciones]);

  /* ── Filtrado ── */
  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return recepciones.filter((r) => {
      if (
        s &&
        !(
          r.folioRecepcion?.toLowerCase().includes(s) ||
          r.chofer?.toLowerCase().includes(s) ||
          r.vehiculo?.toLowerCase().includes(s) ||
          r.productor?.nombre?.toLowerCase().includes(s) ||
          r.tipoCarga?.nombre?.toLowerCase().includes(s)
        )
      )
        return false;
      if (dateFrom) {
        const f = fechaISO(r.fechaRecepcion);
        if (f < dateFrom) return false;
      }
      if (dateTo) {
        const f = fechaISO(r.fechaRecepcion);
        if (f > dateTo) return false;
      }
      if (filterProductor && String(r.productor?.id) !== filterProductor)
        return false;
      if (filterLote && String(r.lote?.id) !== filterLote) return false;
      if (filterVariedad) {
        const varName =
          r.etapa?.variedad?.nombre || r.salidaCampo?.variedad?.nombre || "";
        if (varName !== filterVariedad) return false;
      }
      if (filterStatus && r.status !== filterStatus) return false;
      return true;
    });
  }, [
    recepciones,
    search,
    dateFrom,
    dateTo,
    filterProductor,
    filterLote,
    filterVariedad,
    filterStatus,
  ]);

  const hasFilters =
    search ||
    dateFrom ||
    dateTo ||
    filterProductor ||
    filterLote ||
    filterVariedad ||
    filterStatus;
  const clearFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setFilterProductor("");
    setFilterLote("");
    setFilterVariedad("");
    setFilterStatus("");
  };

  /* ── Estadísticas ── */
  const stats = useMemo(() => {
    const totalPeso = filtered.reduce(
      (a, r) => a + (parseFloat(r.pesoRecibidoKg) || 0),
      0,
    );
    const totalCantidad = filtered.reduce(
      (a, r) => a + (parseInt(r.cantidadRecibida) || 0),
      0,
    );
    const productoresSet = new Set(
      filtered.map((r) => r.productor?.id).filter(Boolean),
    );
    return {
      total: filtered.length,
      totalPeso,
      totalCantidad,
      productoresUnicos: productoresSet.size,
    };
  }, [filtered]);

  /* ── Agrupar por día ── */
  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((r) => {
      const key = fechaISO(r.fechaRecepcion) || "sin-fecha";
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para ver las recepciones
          </p>
        </Card>
      </div>
    );
  }

  if (loading && recepciones.length === 0) {
    return <LoadingScreen message='Cargando recepciones...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/25'>
            <DynamicIcon
              name={submodule?.icon || "PackageOpen"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Recepciones de Empaque"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {recepciones.length} recepciones ·{" "}
              {fmtNum(stats.totalCantidad, 0)} unidades ·{" "}
              {fmtNum(stats.totalPeso, 0)} kg
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => setCierreModalOpen(true)}
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 rounded-xl shadow-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors'
          >
            <ClipboardCheck className='w-5 h-5' />
            Cierre del Día
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nueva Recepción
          </button>
        </div>
      </div>

      {/* ────── Summary Cards ────── */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg'>
            <Hash className='w-5 h-5 text-blue-600 dark:text-blue-400' />
          </div>
          <div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Total Recepciones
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
              {fmtNum(stats.totalPeso, 0)}{" "}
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
              {fmtNum(stats.totalCantidad, 0)}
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

      {/* ────── Filtros ────── */}
      <Card className='p-4 space-y-3'>
        <div className='flex flex-col md:flex-row gap-3 items-end'>
          <div className='flex-1 min-w-0'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Buscar
            </label>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Folio, productor, tipo de carga, vehículo...'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
              />
            </div>
          </div>
          <div className='w-full md:w-36'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              <Calendar className='w-3 h-3 inline mr-1' />
              Desde
            </label>
            <input
              type='date'
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
            />
          </div>
          <div className='w-full md:w-36'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              <Calendar className='w-3 h-3 inline mr-1' />
              Hasta
            </label>
            <input
              type='date'
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
            />
          </div>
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
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Productor
            </label>
            <select
              value={filterProductor}
              onChange={(e) => setFilterProductor(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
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
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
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
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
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
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
            >
              <option value=''>Todos</option>
              <option value='pendiente'>Pendiente</option>
              <option value='recibida'>Recibida</option>
              <option value='en_proceso'>En Proceso</option>
              <option value='rechazada'>Rechazada</option>
            </select>
          </div>
        </div>
        {hasFilters && (
          <p className='text-xs text-gray-400'>
            <Filter className='w-3 h-3 inline mr-1' />
            Mostrando {filtered.length} de {recepciones.length} recepciones
          </p>
        )}
      </Card>

      {/* ────── Tabla colapsable por día ────── */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <PackageOpen className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {hasFilters
              ? "No se encontraron recepciones con esos filtros"
              : "No hay recepciones registradas"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {groupedByDay.map(([dateKey, items]) => {
            const isCollapsed = collapsedDays[dateKey];
            const dayPeso = items.reduce(
              (a, r) => a + (parseFloat(r.pesoRecibidoKg) || 0),
              0,
            );
            const dayCantidad = items.reduce(
              (a, r) => a + (parseInt(r.cantidadRecibida) || 0),
              0,
            );

            return (
              <Card key={dateKey} className='overflow-hidden'>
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
                      {items.length} recepción{items.length !== 1 ? "es" : ""}
                    </span>
                  </div>
                  <div className='flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400'>
                    <span>{fmtNum(dayCantidad, 0)} uds</span>
                    <span className='font-semibold text-indigo-600 dark:text-indigo-400'>
                      {fmtNum(dayPeso, 0)} kg
                    </span>
                  </div>
                </button>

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
                                Planta
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Productor
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Lote
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Variedad
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Tipo Carga
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Cantidad
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Peso (kg)
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                P. Báscula
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Clave Web
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Estado
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {items.map((r) => {
                              const sc =
                                statusConfig[r.status] ||
                                statusConfig.pendiente;
                              return (
                                <tr
                                  key={r.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                >
                                  <td className='px-3 py-2.5 font-mono text-xs font-medium text-indigo-600 dark:text-indigo-400'>
                                    {r.folioRecepcion}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                    {r.entity?.name || "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                    {r.productor
                                      ? `${r.productor.nombre} ${r.productor.apellido || ""}`.trim()
                                      : "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {r.lote?.nombre ||
                                      (r.lote?.numeroLote
                                        ? `N° ${r.lote.numeroLote}`
                                        : "—")}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {r.etapa?.variedad?.nombre ||
                                      r.salidaCampo?.variedad?.nombre ||
                                      "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300'>
                                    {r.tipoCarga?.nombre || "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-medium text-gray-900 dark:text-white'>
                                    {r.cantidadRecibida}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-mono text-gray-700 dark:text-gray-200'>
                                    {fmtNum(r.pesoRecibidoKg)}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-mono text-gray-700 dark:text-gray-200'>
                                    {r.pesoBascula !== null &&
                                    r.pesoBascula !== undefined
                                      ? fmtNum(r.pesoBascula)
                                      : r.peso_bascula !== null &&
                                          r.peso_bascula !== undefined
                                        ? fmtNum(r.peso_bascula)
                                        : "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300 font-mono text-xs'>
                                    {r.claveWe || r.clave_we || "—"}
                                  </td>
                                  <td className='px-3 py-2.5 text-center'>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                                    >
                                      {sc.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <div className='flex items-center justify-center gap-1'>
                                      <button
                                        onClick={() => handleView(r)}
                                        className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors'
                                        title='Ver detalle'
                                      >
                                        <Eye className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => handleEdit(r)}
                                        className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600 transition-colors'
                                        title='Editar'
                                      >
                                        <Edit className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => handleDelete(r)}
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

      <RecepcionFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        recepcion={selected}
        onSave={handleSave}
        entidades={entidades}
        onLoadSalidas={fetchSalidasDisponibles}
        cultivoId={cultivoId}
        onTipoCargaCreated={() => fetchTiposCarga()}
      />

      <RecepcionDetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        recepcion={selected}
      />

      <CierreEmpaqueModal
        isOpen={cierreModalOpen}
        onClose={() => setCierreModalOpen(false)}
        onPrint={handlePrintCierre}
        loading={printingCierre}
      />
    </div>
  );
}

export default RecepcionesEmpaqueView;

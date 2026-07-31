import { useState, useEffect, useMemo, useRef, useCallback } from "react";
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
  Printer,
  Truck,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { useRecepcionesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useEntidadesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha/useEntidadesEmpaque";
import { useTiposCargaOA } from "../../../../../hooks/splendidfarms/operacion-agricola/shared/useTiposCargaOA";
import { useProductoresSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useProductoresSimple";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useLotesSimple";
import { useEtapas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useEtapas";
import { useVariedades } from "../../../../../hooks/splendidfarms/administration/agricola/variedades/useVariedades";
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

/* ──────────── QuickTipoCargaModal (inline create) ──────────── */
const QuickTipoCargaModal = ({ isOpen, onClose, cultivoId, onCreated }) => {
  const { createTipoCarga } = useTiposCargaOA(cultivoId);
  const [nombre, setNombre] = useState("");
  const [categoriaCaja, setCategoriaCaja] = useState("campo");
  const [pesoEstimadoKg, setPesoEstimadoKg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNombre("");
      setCategoriaCaja("campo");
      setPesoEstimadoKg("");
    }
  }, [isOpen]);

  const handleSave = async () => {
    if (!nombre.trim() || !pesoEstimadoKg) return;
    setSaving(true);
    try {
      const result = await createTipoCarga({
        nombre: nombre.trim(),
        categoriaCaja,
        pesoEstimadoKg: parseFloat(pesoEstimadoKg),
        cultivoId,
      });
      onCreated(result);
      setNombre("");
      setCategoriaCaja("campo");
      setPesoEstimadoKg("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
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
            Categoria de caja
          </label>
          <div className='relative'>
            <select
              value={categoriaCaja}
              onChange={(e) => setCategoriaCaja(e.target.value)}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 appearance-none'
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
  empaqueActivo,
  onLoadSalidas,
  cultivoId,
  onTipoCargaCreated,
  prefillSalidaId = null,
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
    variedadId: "",
    tipoCargaId: "",
    cantidadRecibida: "",
    pesoRecibidoKg: "",
    tienePesoBascula: false,
    pesoBascula: "",
    folioTicketBascula: "",
    tieneWeLote: false,
    claveWe: "",
    loteOrigen: "",
    loteProductoTerminado: "",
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
  } = useTiposCargaOA(cultivoId);

  // Variedades para cuando no hay etapas
  const { variedades: todasVariedades, cargarVariedades } = useVariedades();

  // Determinar si el lote seleccionado tiene etapas
  const loteHasEtapas = formData.loteId && !etapasLoading && etapas.length > 0;

  // Cargar variedades cuando el lote no tiene etapas
  useEffect(() => {
    if (
      mode === "manual" &&
      formData.loteId &&
      !etapasLoading &&
      etapas.length === 0 &&
      todasVariedades.length === 0
    ) {
      cargarVariedades();
    }
  }, [
    mode,
    formData.loteId,
    etapasLoading,
    etapas.length,
    todasVariedades.length,
    cargarVariedades,
  ]);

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
        entityId: empaqueActivo?.id || recepcion.entityId || "",
        salidaCampoId: recepcion.salidaCampoId || "",
        fechaRecepcion: recepcion.fechaRecepcion
          ? String(recepcion.fechaRecepcion).split("T")[0]
          : "",
        productorId: recepcion.productorId || "",
        loteId: recepcion.loteId || "",
        etapaId: recepcion.etapaId || "",
        variedadId: recepcion.variedadId || "",
        tipoCargaId: recepcion.tipoCargaId || "",
        cantidadRecibida: recepcion.cantidadRecibida || "",
        pesoRecibidoKg: recepcion.pesoRecibidoKg || "",
        tienePesoBascula: !!recepcion.pesoBascula,
        pesoBascula: recepcion.pesoBascula || "",
        folioTicketBascula: recepcion.folioTicketBascula || "",
        tieneWeLote: !!(recepcion.claveWe || recepcion.loteOrigen),
        claveWe: recepcion.claveWe || "",
        loteOrigen: recepcion.loteOrigen || "",
        loteProductoTerminado: recepcion.loteProductoTerminado || "",
        vehiculo: recepcion.vehiculo || "",
        chofer: recepcion.chofer || "",
        esBatanga: recepcion.esBatanga ?? false,
        observaciones: recepcion.observaciones || "",
      });
    } else {
      setMode("salida");
      setFormData({
        entityId: empaqueActivo?.id || entidades[0]?.id || "",
        salidaCampoId: "",
        fechaRecepcion: (() => {
          const d = new Date();
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        })(),
        productorId: "",
        loteId: "",
        etapaId: "",
        variedadId: "",
        tipoCargaId: "",
        cantidadRecibida: "",
        pesoRecibidoKg: "",
        tienePesoBascula: false,
        pesoBascula: "",
        folioTicketBascula: "",
        tieneWeLote: false,
        claveWe: "",
        loteOrigen: "",
        loteProductoTerminado: "",
        vehiculo: "",
        chofer: "",
        esBatanga: false,
        observaciones: "",
      });
    }
  }, [recepcion, entidades, isOpen, empaqueActivo?.id]);

  // Load all available salidas every time the modal opens (backend excludes already received)
  useEffect(() => {
    if (isOpen && onLoadSalidas && mode === "salida") {
      onLoadSalidas().then((s) => {
        setSalidas(s);
        // Auto-seleccionar si se abrió desde "Iniciar Recepción"
        if (prefillSalidaId) {
          const match = s.find((x) => String(x.id) === String(prefillSalidaId));
          if (match) handleSalidaSelect(String(match.id));
        }
      });
    }
    if (!isOpen) setSalidas([]);
  }, [isOpen, onLoadSalidas, mode, prefillSalidaId]); // eslint-disable-line react-hooks/exhaustive-deps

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
      variedadId: "",
    }));
  };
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
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const payload = { ...formData };
      if (empaqueActivo?.id) {
        payload.entityId = empaqueActivo.id;
      }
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
      if (!payload.loteProductoTerminado) {
        payload.loteProductoTerminado = null;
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

          {/* Fecha */}
          <div className='grid grid-cols-1 gap-4'>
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
              {/* Selección cascading: Productor → Lote */}
              <div className='p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg space-y-3'>
                <p className='text-sm font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-2'>
                  <MapPin className='w-4 h-4' /> Seleccionar Origen
                </p>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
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
                      <option value=''>-- Seleccionar --</option>
                      {productores.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nombre} {p.apellido || ""}
                        </option>
                      ))}
                    </select>
                  </div>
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
                            ? "Selecciona productor"
                            : "-- Seleccionar --"}
                      </option>
                      {lotes.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nombre || l.numeroLote}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Etapa o Variedad segun disponibilidad */}
              {loteHasEtapas ? (
                // Lote WITH etapas: show Etapa select
                <div className='p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg space-y-3'>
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
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                      required
                      disabled={!formData.loteId || etapasLoading}
                    >
                      <option value=''>-- Seleccionar etapa --</option>
                      {etapas.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Resumen cuando hay etapas */}
                  {selectedEtapa && (
                    <div className='p-3 bg-white dark:bg-gray-700 rounded-lg text-sm space-y-3 mt-3'>
                      <p className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        Datos Cargados
                      </p>
                      <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400 text-xs'>
                            Zona
                          </span>
                          <p className='font-medium text-gray-800 dark:text-white'>
                            {selectedLote?.zonaCultivo?.nombre || "—"}
                          </p>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400 text-xs'>
                            Variedad
                          </span>
                          <p className='font-medium text-gray-800 dark:text-white'>
                            {selectedEtapa?.variedad?.nombre || "—"}
                          </p>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400 text-xs'>
                            Tipo Variedad
                          </span>
                          <p className='font-medium text-gray-800 dark:text-white'>
                            {selectedEtapa?.tipoVariedad?.nombre || "—"}
                          </p>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400 text-xs'>
                            Etapa
                          </span>
                          <p className='font-medium text-gray-800 dark:text-white'>
                            {selectedEtapa?.nombre || "—"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : formData.loteId && !etapasLoading ? (
                // Lote WITHOUT etapas: show Variedad select
                <div className='p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg space-y-3'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        <MapPin className='w-3.5 h-3.5 inline mr-1 text-indigo-500' />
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
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                        required
                      >
                        <option value=''>-- Seleccionar variedad --</option>
                        {todasVariedades
                          .filter(
                            (v) =>
                              !cultivoId ||
                              String(v.cultivoId) === String(cultivoId) ||
                              String(v.cultivo_id) === String(cultivoId),
                          )
                          .map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.nombre}
                            </option>
                          ))}
                      </select>
                      <p className='text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium'>
                        Este lote no tiene etapas de siembra — selecciona la
                        variedad directamente
                      </p>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Zona
                      </label>
                      <input
                        type='text'
                        value={selectedLote?.zonaCultivo?.nombre || "—"}
                        readOnly
                        className='w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-500 text-gray-600 dark:text-gray-300 rounded-lg cursor-not-allowed'
                      />
                    </div>
                  </div>
                </div>
              ) : formData.loteId && etapasLoading ? (
                // Loading state
                <div className='p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-sm text-gray-600 dark:text-gray-300 text-center py-6'>
                  Cargando datos del lote...
                </div>
              ) : null}

              {/* Tipo de Carga + Cantidad + Peso */}
              <div className='p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg space-y-4'>
                <p className='text-sm font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-2'>
                  <Package className='w-4 h-4' /> Validación Física
                </p>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                  <div className='flex flex-col gap-1 lg:col-span-2'>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Tipo de Carga <span className='text-red-500'>*</span>
                    </label>
                    <div className='flex gap-2'>
                      <select
                        value={formData.tipoCargaId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            tipoCargaId: e.target.value,
                          })
                        }
                        className='flex-1 min-w-0 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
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
                        className='px-2.5 py-2.5 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 rounded-lg transition-colors shrink-0'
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
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Lote de Producto Terminado
                  </label>
                  <input
                    type='text'
                    value={formData.loteProductoTerminado}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        loteProductoTerminado: e.target.value,
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500'
                    placeholder='Lote empaque'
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
const RecepcionDetailModal = ({
  isOpen,
  onClose,
  recepcion,
  onPrintBoleta,
}) => {
  if (!isOpen || !recepcion) return null;
  const sc = statusConfig[recepcion.status] || statusConfig.pendiente;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700 gap-4'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              Detalle de Recepción
            </h2>
            <p className='text-sm text-gray-500 font-mono'>
              {recepcion.folioRecepcion || "Sin folio"}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={() => onPrintBoleta?.(recepcion)}
              className='px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm font-medium'
            >
              Imprimir boleta
            </button>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
            >
              <X className='w-5 h-5' />
            </button>
          </div>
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
                  recepcion.variedad?.nombre ||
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
            <div>
              <span className='text-gray-500 dark:text-gray-400'>
                Clasificación
              </span>
              <p className='font-medium text-gray-800 dark:text-white'>
                {formatClasificacionLabel(recepcion.clasificacion)}
              </p>
            </div>
            <div className='col-span-2'>
              <span className='text-gray-500 dark:text-gray-400'>
                Lote de empaque / Producto terminado
              </span>
              <p className='font-medium text-gray-800 dark:text-white font-mono'>
                {recepcion.loteProductoTerminado ||
                  recepcion.lote_producto_terminado ||
                  recepcion.lote?.nombre ||
                  "—"}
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

const ClasificacionBoletaModal = ({
  isOpen,
  onClose,
  clasificacion,
  onChange,
  onConfirm,
  loading,
}) => {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700'>
          <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
            Clasificación para boleta
          </h3>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
            Selecciona si la recepción es convencional u orgánica.
          </p>
        </div>

        <div className='p-5 space-y-3'>
          <label className='flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40'>
            <input
              type='radio'
              name='clasificacion-boleta'
              value='convencional'
              checked={clasificacion === "convencional"}
              onChange={(e) => onChange(e.target.value)}
              className='text-indigo-600 focus:ring-indigo-500'
            />
            <span className='font-medium text-gray-800 dark:text-white'>
              Convencional
            </span>
          </label>

          <label className='flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40'>
            <input
              type='radio'
              name='clasificacion-boleta'
              value='organico'
              checked={clasificacion === "organico"}
              onChange={(e) => onChange(e.target.value)}
              className='text-indigo-600 focus:ring-indigo-500'
            />
            <span className='font-medium text-gray-800 dark:text-white'>
              Orgánico
            </span>
          </label>
        </div>

        <div className='p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40 flex justify-end gap-2'>
          <button
            type='button'
            onClick={onClose}
            disabled={loading}
            className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            type='button'
            onClick={onConfirm}
            disabled={loading || !clasificacion}
            className='px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50'
          >
            {loading ? "Guardando..." : "Guardar e imprimir"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const ClasificacionBoletaMasivaModal = ({
  isOpen,
  onClose,
  clasificacion,
  onChange,
  onConfirm,
  loading,
  pendientes,
}) => {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700'>
          <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
            Clasificación masiva para boletas
          </h3>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
            Hay {pendientes} recepción(es) seleccionadas sin clasificación.
          </p>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            Elige una clasificación para aplicar a todas y continuar con la
            impresión.
          </p>
        </div>

        <div className='p-5 space-y-3'>
          <label className='flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40'>
            <input
              type='radio'
              name='clasificacion-boleta-masiva'
              value='convencional'
              checked={clasificacion === "convencional"}
              onChange={(e) => onChange(e.target.value)}
              className='text-indigo-600 focus:ring-indigo-500'
            />
            <span className='font-medium text-gray-800 dark:text-white'>
              Convencional
            </span>
          </label>

          <label className='flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40'>
            <input
              type='radio'
              name='clasificacion-boleta-masiva'
              value='organico'
              checked={clasificacion === "organico"}
              onChange={(e) => onChange(e.target.value)}
              className='text-indigo-600 focus:ring-indigo-500'
            />
            <span className='font-medium text-gray-800 dark:text-white'>
              Orgánico
            </span>
          </label>
        </div>

        <div className='p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40 flex justify-end gap-2'>
          <button
            type='button'
            onClick={onClose}
            disabled={loading}
            className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            type='button'
            onClick={onConfirm}
            disabled={loading || !clasificacion}
            className='px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50'
          >
            {loading ? "Guardando..." : "Guardar e imprimir"}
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

const formatPrintableDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).split("T")[0]}T12:00:00`);
  return date.toLocaleDateString("es-MX", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatClasificacionLabel = (value) => {
  if (value === "organico") return "Orgánico";
  if (value === "convencional") return "Convencional";
  return "—";
};

const printRecepcionBoleta = (recepcion) => {
  if (!recepcion) return;

  const fecha = formatPrintableDate(recepcion.fechaRecepcion);
  const folio = recepcion.folioRecepcion || "Sin folio";
  const loteEmpaque =
    recepcion.loteProductoTerminado ||
    recepcion.lote_producto_terminado ||
    recepcion.lote?.nombre ||
    "—";
  const productoTerminado =
    recepcion.loteProductoTerminado || recepcion.lote_producto_terminado || "";
  const clasificacion = recepcion.clasificacion || "";

  const html = `
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Boleta ${escapeHtml(folio)}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            font-family: Arial, Helvetica, sans-serif;
            color: #111827;
            background: #ffffff;
          }
          .sheet {
            width: 100%;
            border: 2px solid #0f172a;
            border-radius: 18px;
            padding: 20px;
          }
          .topline {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 18px;
          }
          .brand {
            font-size: 12px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #6b7280;
            font-weight: 700;
          }
          .date {
            font-size: 34px;
            line-height: 1.05;
            font-weight: 800;
            text-transform: capitalize;
            color: #0f172a;
            margin: 6px 0 0;
          }
          .folioBox {
            text-align: right;
            background: linear-gradient(135deg, #eef2ff, #dbeafe);
            border: 1px solid #bfdbfe;
            border-radius: 18px;
            padding: 14px 16px;
            min-width: 280px;
          }
          .folioLabel {
            font-size: 13px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: #1d4ed8;
            font-weight: 700;
          }
          .folioValue {
            font-size: 52px;
            line-height: 0.95;
            font-weight: 900;
            color: #111827;
            margin-top: 4px;
            letter-spacing: 0.04em;
            font-family: "Courier New", Courier, monospace;
          }
          .grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin-top: 18px;
          }
          .card {
            border: 1px solid #e5e7eb;
            border-radius: 14px;
            padding: 12px 14px;
            background: #f9fafb;
          }
          .label {
            display: block;
            font-size: 11px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #6b7280;
            font-weight: 700;
            margin-bottom: 4px;
          }
          .value {
            font-size: 18px;
            font-weight: 700;
            color: #111827;
            word-break: break-word;
          }
          .value.mono { font-family: "Courier New", Courier, monospace; }
          .full {
            grid-column: 1 / -1;
          }
          .footer {
            margin-top: 20px;
            display: flex;
            justify-content: space-between;
            gap: 12px;
            align-items: flex-end;
            border-top: 1px dashed #d1d5db;
            padding-top: 14px;
          }
          .note {
            font-size: 12px;
            color: #6b7280;
            line-height: 1.4;
          }
          .badge {
            padding: 8px 12px;
            border-radius: 999px;
            background: #111827;
            color: #ffffff;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          }
          @media print {
            body { background: #fff; }
            .sheet { border-radius: 0; border-color: #000; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="topline">
            <div>
              <div class="brand">Recepción de Empaque</div>
              <div class="date">${escapeHtml(fecha)}</div>
            </div>
            <div class="folioBox">
              <div class="folioLabel">Folio de recepción</div>
              <div class="folioValue">${escapeHtml(folio)}</div>
            </div>
          </div>

          <div class="grid">
            <div class="card full">
              <span class="label">Lote de empaque / Producto terminado</span>
              <div class="value">${escapeHtml(loteEmpaque)}</div>
            </div>
            <div class="card">
              <span class="label">Planta</span>
              <div class="value">${escapeHtml(recepcion.entity?.name || "—")}</div>
            </div>
            <div class="card">
              <span class="label">Productor</span>
              <div class="value">${escapeHtml(
                recepcion.productor
                  ? `${recepcion.productor.nombre || ""} ${recepcion.productor.apellido || ""}`.trim()
                  : "—",
              )}</div>
            </div>
            <div class="card">
              <span class="label">Lote</span>
              <div class="value">${escapeHtml(recepcion.lote?.nombre || "—")}</div>
            </div>
            <div class="card">
              <span class="label">Variedad</span>
              <div class="value">${escapeHtml(
                recepcion.etapa?.variedad?.nombre ||
                  recepcion.salidaCampo?.variedad?.nombre ||
                  recepcion.variedad?.nombre ||
                  "—",
              )}</div>
            </div>
            <div class="card">
              <span class="label">Tipo de carga</span>
              <div class="value">${escapeHtml(recepcion.tipoCarga?.nombre || "—")}</div>
            </div>
            <div class="card">
              <span class="label">Clasificación</span>
              <div class="value">${escapeHtml(formatClasificacionLabel(clasificacion))}</div>
            </div>
            <div class="card">
              <span class="label">Cantidad</span>
              <div class="value mono">${escapeHtml(recepcion.cantidadRecibida || "—")}</div>
            </div>
            <div class="card">
              <span class="label">Peso recibido</span>
              <div class="value mono">${escapeHtml(
                `${parseFloat(recepcion.pesoRecibidoKg || 0).toLocaleString(
                  "es-MX",
                  {
                    minimumFractionDigits: 2,
                  },
                )} kg`,
              )}</div>
            </div>
          </div>

          <div class="footer">
            <div class="note">
              ${productoTerminado ? `Producto terminado: <strong>${escapeHtml(productoTerminado)}</strong><br />` : ""}
              Vehículo: ${escapeHtml(recepcion.vehiculo || "—")}<br />
              Chofer: ${escapeHtml(recepcion.chofer || "—")}
            </div>
            <div class="badge">Boleta de recepción</div>
          </div>
        </div>
        <script>
          window.onload = function () {
            window.focus();
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.setAttribute("aria-hidden", "true");
  iframe.srcdoc = html;

  const cleanup = () => {
    setTimeout(() => {
      iframe.remove();
    }, 1000);
  };

  iframe.onload = () => {
    const frameWindow = iframe.contentWindow;
    if (!frameWindow) {
      cleanup();
      return;
    }

    const triggerPrint = () => {
      frameWindow.focus();
      frameWindow.print();
      cleanup();
    };

    setTimeout(triggerPrint, 250);
  };

  document.body.appendChild(iframe);
};

const printRecepcionesBoletasMasivo = (recepciones) => {
  if (!Array.isArray(recepciones) || recepciones.length === 0) return;

  const buildSheet = (recepcion) => {
    const fecha = formatPrintableDate(recepcion.fechaRecepcion);
    const folio = recepcion.folioRecepcion || "Sin folio";
    const loteEmpaque =
      recepcion.loteProductoTerminado ||
      recepcion.lote_producto_terminado ||
      recepcion.lote?.nombre ||
      "—";
    const productoTerminado =
      recepcion.loteProductoTerminado ||
      recepcion.lote_producto_terminado ||
      "";
    const clasificacion = recepcion.clasificacion || "";

    return `
      <div class="sheet">
        <div class="topline">
          <div>
            <div class="brand">Recepción de Empaque</div>
            <div class="date">${escapeHtml(fecha)}</div>
          </div>
          <div class="folioBox">
            <div class="folioLabel">Folio de recepción</div>
            <div class="folioValue">${escapeHtml(folio)}</div>
          </div>
        </div>

        <div class="grid">
          <div class="card full">
            <span class="label">Lote de empaque / Producto terminado</span>
            <div class="value">${escapeHtml(loteEmpaque)}</div>
          </div>
          <div class="card">
            <span class="label">Planta</span>
            <div class="value">${escapeHtml(recepcion.entity?.name || "—")}</div>
          </div>
          <div class="card">
            <span class="label">Productor</span>
            <div class="value">${escapeHtml(
              recepcion.productor
                ? `${recepcion.productor.nombre || ""} ${recepcion.productor.apellido || ""}`.trim()
                : "—",
            )}</div>
          </div>
          <div class="card">
            <span class="label">Lote</span>
            <div class="value">${escapeHtml(recepcion.lote?.nombre || "—")}</div>
          </div>
          <div class="card">
            <span class="label">Variedad</span>
            <div class="value">${escapeHtml(
              recepcion.etapa?.variedad?.nombre ||
                recepcion.salidaCampo?.variedad?.nombre ||
                recepcion.variedad?.nombre ||
                "—",
            )}</div>
          </div>
          <div class="card">
            <span class="label">Tipo de carga</span>
            <div class="value">${escapeHtml(recepcion.tipoCarga?.nombre || "—")}</div>
          </div>
          <div class="card">
            <span class="label">Clasificación</span>
            <div class="value">${escapeHtml(formatClasificacionLabel(clasificacion))}</div>
          </div>
          <div class="card">
            <span class="label">Cantidad</span>
            <div class="value mono">${escapeHtml(recepcion.cantidadRecibida || "—")}</div>
          </div>
          <div class="card">
            <span class="label">Peso recibido</span>
            <div class="value mono">${escapeHtml(
              `${parseFloat(recepcion.pesoRecibidoKg || 0).toLocaleString(
                "es-MX",
                {
                  minimumFractionDigits: 2,
                },
              )} kg`,
            )}</div>
          </div>
        </div>

        <div class="footer">
          <div class="note">
            ${productoTerminado ? `Producto terminado: <strong>${escapeHtml(productoTerminado)}</strong><br />` : ""}
            Vehículo: ${escapeHtml(recepcion.vehiculo || "—")}<br />
            Chofer: ${escapeHtml(recepcion.chofer || "—")}
          </div>
          <div class="badge">Boleta de recepción</div>
        </div>
      </div>
    `;
  };

  const pages = [];
  for (let i = 0; i < recepciones.length; i += 2) {
    const chunk = recepciones.slice(i, i + 2);
    pages.push(`
      <section class="batch-page">
        ${chunk.map((r) => buildSheet(r)).join("")}
      </section>
    `);
  }

  const html = `
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Boletas de Recepción</title>
        <style>
          @page { size: letter; margin: 6mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            font-family: Arial, Helvetica, sans-serif;
            color: #111827;
            background: #ffffff;
          }
          .batch-page {
            display: grid;
            grid-template-rows: repeat(2, minmax(0, 1fr));
            gap: 6mm;
            min-height: calc(11in - 12mm);
          }
          .batch-page + .batch-page { page-break-before: always; }
          .sheet {
            width: 100%;
            border: 2px solid #0f172a;
            border-radius: 18px;
            padding: 16px;
            height: calc((11in - 12mm - 6mm) / 2);
            overflow: hidden;
            page-break-inside: avoid;
          }
          .topline {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 12px;
          }
          .brand {
            font-size: 12px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #6b7280;
            font-weight: 700;
          }
          .date {
            font-size: 28px;
            line-height: 1.05;
            font-weight: 800;
            text-transform: capitalize;
            color: #0f172a;
            margin: 6px 0 0;
          }
          .folioBox {
            text-align: right;
            background: linear-gradient(135deg, #eef2ff, #dbeafe);
            border: 1px solid #bfdbfe;
            border-radius: 16px;
            padding: 10px 12px;
            min-width: 220px;
          }
          .folioLabel {
            font-size: 13px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: #1d4ed8;
            font-weight: 700;
          }
          .folioValue {
            font-size: 40px;
            line-height: 0.95;
            font-weight: 900;
            color: #111827;
            margin-top: 4px;
            letter-spacing: 0.04em;
            font-family: "Courier New", Courier, monospace;
          }
          .grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
            margin-top: 10px;
          }
          .card {
            border: 1px solid #e5e7eb;
            border-radius: 14px;
            padding: 8px 10px;
            background: #f9fafb;
          }
          .label {
            display: block;
            font-size: 11px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #6b7280;
            font-weight: 700;
            margin-bottom: 4px;
          }
          .value {
            font-size: 16px;
            font-weight: 700;
            color: #111827;
            word-break: break-word;
          }
          .value.mono { font-family: "Courier New", Courier, monospace; }
          .full {
            grid-column: 1 / -1;
          }
          .footer {
            margin-top: 10px;
            display: flex;
            justify-content: space-between;
            gap: 12px;
            align-items: flex-end;
            border-top: 1px dashed #d1d5db;
            padding-top: 8px;
          }
          .note {
            font-size: 12px;
            color: #6b7280;
            line-height: 1.4;
          }
          .badge {
            padding: 8px 12px;
            border-radius: 999px;
            background: #111827;
            color: #ffffff;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          }
          @media print {
            body { background: #fff; }
            .sheet { border-radius: 0; border-color: #000; }
          }
        </style>
      </head>
      <body>
        ${pages.join("")}
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.setAttribute("aria-hidden", "true");
  iframe.srcdoc = html;

  const cleanup = () => {
    setTimeout(() => {
      iframe.remove();
    }, 1000);
  };

  iframe.onload = () => {
    const frameWindow = iframe.contentWindow;
    if (!frameWindow) {
      cleanup();
      return;
    }

    const triggerPrint = () => {
      frameWindow.focus();
      frameWindow.print();
      cleanup();
    };

    setTimeout(triggerPrint, 250);
  };

  document.body.appendChild(iframe);
};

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
    confirmarLlegada,
  } = useRecepcionesEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { entidades } = useEntidadesEmpaque();
  const { fetchTiposCarga } = useTiposCargaOA(cultivoId);

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  // ── Estado panel Control de Camiones ──
  const [salidasControl, setSalidasControl] = useState([]);
  const [loadingControl, setLoadingControl] = useState(false);
  const [controlExpanded, setControlExpanded] = useState(true);
  const [confirmandoLlegada, setConfirmandoLlegada] = useState(null);
  const [prefillSalidaId, setPrefillSalidaId] = useState(null);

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
  const [boletaModalOpen, setBoletaModalOpen] = useState(false);
  const [boletaRecepcion, setBoletaRecepcion] = useState(null);
  const [boletaClasificacion, setBoletaClasificacion] =
    useState("convencional");
  const [boletaSaving, setBoletaSaving] = useState(false);
  const [boletaMasivaModalOpen, setBoletaMasivaModalOpen] = useState(false);
  const [boletaMasivaClasificacion, setBoletaMasivaClasificacion] =
    useState("convencional");
  const [boletaMasivaSaving, setBoletaMasivaSaving] = useState(false);
  const [
    recepcionesPendientesClasificacion,
    setRecepcionesPendientesClasificacion,
  ] = useState([]);
  const [selectedRecepcionIds, setSelectedRecepcionIds] = useState([]);

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  // ── Cargar salidas para Control de Camiones ──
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

  const handleConfirmarLlegada = useCallback(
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

  const handleIniciarRecepcionDesdeSalida = useCallback((salida) => {
    setSelected(null);
    setPrefillSalidaId(String(salida.id));
    setModalOpen(true);
  }, []);

  const salidasEnTransito = useMemo(
    () =>
      salidasControl.filter(
        (s) => s.status === "en_transito" || s.status === "registrada",
      ),
    [salidasControl],
  );
  const salidasPendienteDescarga = useMemo(
    () => salidasControl.filter((s) => s.status === "pendiente_descarga"),
    [salidasControl],
  );

  const handleCreate = () => {
    setSelected(null);
    setPrefillSalidaId(null);
    setModalOpen(true);
  };
  const handleEdit = (r) => {
    setSelected(r);
    setPrefillSalidaId(null);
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

  const handlePrintBoletaRequest = (recepcion) => {
    if (!recepcion) return;
    const hasClasificacion =
      recepcion.clasificacion === "convencional" ||
      recepcion.clasificacion === "organico";

    if (hasClasificacion) {
      printRecepcionBoleta(recepcion);
      return;
    }

    setBoletaRecepcion(recepcion);
    setBoletaClasificacion("convencional");
    setBoletaModalOpen(true);
  };

  const handleConfirmClasificacionBoleta = async () => {
    if (!boletaRecepcion?.id) return;

    setBoletaSaving(true);
    try {
      await updateRecepcion(boletaRecepcion.id, {
        clasificacion: boletaClasificacion,
      });

      const merged = {
        ...boletaRecepcion,
        clasificacion: boletaClasificacion,
      };

      setSelected((prev) =>
        prev?.id === merged.id
          ? { ...prev, clasificacion: boletaClasificacion }
          : prev,
      );

      setBoletaModalOpen(false);
      setBoletaRecepcion(null);
      alert.success("Clasificación guardada");
      printRecepcionBoleta(merged);
    } catch (err) {
      alert.error(err?.message || "No se pudo guardar la clasificación");
    } finally {
      setBoletaSaving(false);
    }
  };

  const toggleRecepcionSelection = (id) => {
    setSelectedRecepcionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleDaySelection = (items) => {
    const ids = items.map((r) => r.id);
    setSelectedRecepcionIds((prev) => {
      const allSelected = ids.every((id) => prev.includes(id));
      if (allSelected) return prev.filter((id) => !ids.includes(id));
      const set = new Set(prev);
      ids.forEach((id) => set.add(id));
      return Array.from(set);
    });
  };

  const toggleAllFilteredSelection = () => {
    const ids = filtered.map((r) => r.id);
    setSelectedRecepcionIds((prev) => {
      const allSelected =
        ids.length > 0 && ids.every((id) => prev.includes(id));
      if (allSelected) return prev.filter((id) => !ids.includes(id));
      const set = new Set(prev);
      ids.forEach((id) => set.add(id));
      return Array.from(set);
    });
  };

  const handleExportExcel = () => {
    const rows = filtered.map((r) => ({
      Folio: r.folioRecepcion || "",
      Fecha: fechaISO(r.fechaRecepcion) || "",
      Planta: r.entity?.nombre || empaqueActivo?.nombre || "",
      Productor:
        `${r.productor?.nombre || ""} ${r.productor?.apellido || ""}`.trim(),
      Lote: r.lote?.nombre || r.lote?.numeroLote || "",
      "Lote Empaque":
        r.loteProductoTerminado || r.lote_producto_terminado || "",
      Variedad:
        r.etapa?.variedad?.nombre ||
        r.salidaCampo?.variedad?.nombre ||
        r.variedad?.nombre ||
        "",
      "Tipo Carga": r.tipoCarga?.nombre || "",
      Cantidad: Number(r.cantidadRecibida || 0),
      "Peso Recibido (kg)": Number(r.pesoRecibidoKg || 0),
      "Peso Bascula (kg)": Number(r.pesoBascula || 0),
      Transportista: r.transportista || "",
      Vehiculo: r.vehiculo || "",
      Chofer: r.chofer || "",
      Estado: statusConfig[r.status]?.label || r.status || "",
    }));

    const ok = exportRowsToExcel({
      rows,
      fileName: `recepciones_empaque_${new Date().toISOString().split("T")[0]}.xlsx`,
      sheetName: "Recepciones",
      emptyMessage: "No hay recepciones para exportar",
      alert,
    });

    if (ok) alert.success("Recepciones exportadas a Excel");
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
        r.etapa?.variedad?.nombre ||
        r.salidaCampo?.variedad?.nombre ||
        r.variedad?.nombre;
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
          r.etapa?.variedad?.nombre ||
          r.salidaCampo?.variedad?.nombre ||
          r.variedad?.nombre ||
          "";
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

  const selectedRecepciones = useMemo(
    () => filtered.filter((r) => selectedRecepcionIds.includes(r.id)),
    [filtered, selectedRecepcionIds],
  );

  useEffect(() => {
    const validIds = new Set(filtered.map((r) => r.id));
    setSelectedRecepcionIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [filtered]);

  const handlePrintMasivo = () => {
    if (!selectedRecepciones.length) {
      alert.warning("Selecciona al menos una recepción para imprimir boletas");
      return;
    }

    const missingClasificacion = selectedRecepciones.filter(
      (r) =>
        r.clasificacion !== "convencional" && r.clasificacion !== "organico",
    );

    if (missingClasificacion.length > 0) {
      setRecepcionesPendientesClasificacion(missingClasificacion);
      setBoletaMasivaClasificacion("convencional");
      setBoletaMasivaModalOpen(true);
      return;
    }

    printRecepcionesBoletasMasivo(selectedRecepciones);
  };

  const handleConfirmClasificacionMasiva = async () => {
    if (!recepcionesPendientesClasificacion.length) return;

    setBoletaMasivaSaving(true);
    try {
      for (const recepcion of recepcionesPendientesClasificacion) {
        await updateRecepcion(recepcion.id, {
          clasificacion: boletaMasivaClasificacion,
        });
      }

      const selectedToPrint = selectedRecepciones.map((recepcion) => {
        const needsUpdate = recepcionesPendientesClasificacion.some(
          (item) => item.id === recepcion.id,
        );
        return needsUpdate
          ? { ...recepcion, clasificacion: boletaMasivaClasificacion }
          : recepcion;
      });

      setSelected((prev) =>
        prev &&
        recepcionesPendientesClasificacion.some((item) => item.id === prev.id)
          ? { ...prev, clasificacion: boletaMasivaClasificacion }
          : prev,
      );

      setBoletaMasivaModalOpen(false);
      setRecepcionesPendientesClasificacion([]);
      alert.success("Clasificación masiva guardada");
      printRecepcionesBoletasMasivo(selectedToPrint);
    } catch (err) {
      alert.error(err?.message || "No se pudo guardar la clasificación masiva");
    } finally {
      setBoletaMasivaSaving(false);
    }
  };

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
            onClick={toggleAllFilteredSelection}
            disabled={filtered.length === 0}
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <ClipboardCheck className='w-4 h-4' />
            {filtered.length > 0 &&
            filtered.every((r) => selectedRecepcionIds.includes(r.id))
              ? "Quitar selección"
              : "Seleccionar visibles"}
          </button>
          <button
            onClick={handlePrintMasivo}
            disabled={selectedRecepciones.length === 0}
            className='flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Printer className='w-4 h-4' />
            Imprimir boletas (2/carta)
          </button>
          <button
            onClick={handleExportExcel}
            disabled={filtered.length === 0}
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-4 h-4' /> Exportar Excel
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

      {/* ────── Panel: Control de Camiones ────── */}
      {(salidasControl.length > 0 || loadingControl) && (
        <Card className='overflow-hidden border-l-4 border-l-orange-400 dark:border-l-orange-500'>
          {/* Header del panel */}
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
                  {salidasPendienteDescarga.length > 0 && (
                    <span className='text-orange-600 dark:text-orange-400 font-semibold'>
                      {salidasPendienteDescarga.length} pendiente(s) de descarga
                    </span>
                  )}
                  {salidasPendienteDescarga.length > 0 &&
                    salidasEnTransito.length > 0 &&
                    " · "}
                  {salidasEnTransito.length > 0 && (
                    <span>{salidasEnTransito.length} en tránsito</span>
                  )}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              {salidasPendienteDescarga.length > 0 && (
                <span className='inline-flex items-center justify-center w-6 h-6 bg-orange-500 text-white text-xs font-bold rounded-full'>
                  {salidasPendienteDescarga.length}
                </span>
              )}
              <button
                type='button'
                onClick={(e) => {
                  e.stopPropagation();
                  fetchControl();
                }}
                disabled={loadingControl}
                className='p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50'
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
              {/* Sección: Pendientes de Descarga */}
              {salidasPendienteDescarga.length > 0 && (
                <div>
                  <p className='text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-2 flex items-center gap-1.5'>
                    <span className='inline-block w-2 h-2 bg-orange-500 rounded-full animate-pulse' />
                    Pendientes de descarga ({salidasPendienteDescarga.length})
                  </p>
                  <div className='space-y-2'>
                    {salidasPendienteDescarga.map((salida) => (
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
                            {salida.esBatanga && (
                              <span className='px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 rounded-full'>
                                Batanga
                              </span>
                            )}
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
                            {salida.fecha &&
                              ` · ${String(salida.fecha).split("T")[0]}`}
                          </p>
                        </div>
                        <button
                          type='button'
                          onClick={() =>
                            handleIniciarRecepcionDesdeSalida(salida)
                          }
                          className='flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors shrink-0'
                        >
                          <ArrowRight className='w-3.5 h-3.5' />
                          Iniciar Recepción
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sección: En Tránsito */}
              {salidasEnTransito.length > 0 && (
                <div>
                  <p className='text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5'>
                    <Truck className='w-3.5 h-3.5' />
                    En tránsito ({salidasEnTransito.length})
                  </p>
                  <div className='space-y-2'>
                    {salidasEnTransito.map((salida) => (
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
                            {salida.esBatanga && (
                              <span className='px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 rounded-full'>
                                Batanga
                              </span>
                            )}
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
                            {salida.fecha &&
                              ` · ${String(salida.fecha).split("T")[0]}`}
                          </p>
                        </div>
                        <button
                          type='button'
                          onClick={() => handleConfirmarLlegada(salida)}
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
                    <button
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDaySelection(items);
                      }}
                      className='text-xs px-2 py-1 rounded-md border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'
                    >
                      {items.every((r) => selectedRecepcionIds.includes(r.id))
                        ? "Quitar día"
                        : "Seleccionar día"}
                    </button>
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
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Sel.
                              </th>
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
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Lote Empaque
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
                                  <td className='px-3 py-2.5 text-center'>
                                    <input
                                      type='checkbox'
                                      checked={selectedRecepcionIds.includes(
                                        r.id,
                                      )}
                                      onChange={() =>
                                        toggleRecepcionSelection(r.id)
                                      }
                                      className='h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500'
                                      aria-label={`Seleccionar recepción ${r.folioRecepcion || r.id}`}
                                    />
                                  </td>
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
                                      r.variedad?.nombre ||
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
                                  <td className='px-3 py-2.5 text-gray-600 dark:text-gray-300 font-mono text-xs'>
                                    {r.loteProductoTerminado ||
                                      r.lote_producto_terminado ||
                                      "—"}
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
        onClose={() => {
          setModalOpen(false);
          setPrefillSalidaId(null);
        }}
        recepcion={selected}
        onSave={handleSave}
        entidades={entidades}
        empaqueActivo={empaqueActivo}
        onLoadSalidas={fetchSalidasDisponibles}
        cultivoId={cultivoId}
        onTipoCargaCreated={() => fetchTiposCarga()}
        prefillSalidaId={prefillSalidaId}
      />

      <RecepcionDetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        recepcion={selected}
        onPrintBoleta={handlePrintBoletaRequest}
      />

      <ClasificacionBoletaModal
        isOpen={boletaModalOpen}
        onClose={() => {
          if (boletaSaving) return;
          setBoletaModalOpen(false);
          setBoletaRecepcion(null);
        }}
        clasificacion={boletaClasificacion}
        onChange={setBoletaClasificacion}
        onConfirm={handleConfirmClasificacionBoleta}
        loading={boletaSaving}
      />

      <ClasificacionBoletaMasivaModal
        isOpen={boletaMasivaModalOpen}
        onClose={() => {
          if (boletaMasivaSaving) return;
          setBoletaMasivaModalOpen(false);
          setRecepcionesPendientesClasificacion([]);
        }}
        clasificacion={boletaMasivaClasificacion}
        onChange={setBoletaMasivaClasificacion}
        onConfirm={handleConfirmClasificacionMasiva}
        loading={boletaMasivaSaving}
        pendientes={recepcionesPendientesClasificacion.length}
      />
    </div>
  );
}

export default RecepcionesEmpaqueView;

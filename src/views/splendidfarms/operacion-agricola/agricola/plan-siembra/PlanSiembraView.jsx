import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Plus,
  Edit,
  Trash2,
  Layers,
  MapPin,
  Sprout,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
} from "lucide-react";
import { useEtapas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import EtapaFormModal from "../../../../../components/splendidfarms/operacion-agricola/EtapaFormModal";

/* ─── helpers de fecha (globales para los sub-componentes) ─── */
const fmtDate = (dateStr) => {
  if (!dateStr) return "—";
  const raw = String(dateStr).split("T")[0];
  const d = new Date(raw + "T00:00:00");
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const fmtDateShort = (dateStr) => {
  if (!dateStr) return "—";
  const raw = String(dateStr).split("T")[0];
  const d = new Date(raw + "T00:00:00");
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
  });
};

/* ────────────────────────────────────────
   Modal Registrar Siembra
   ──────────────────────────────────────── */
const RegistrarSiembraModal = ({ isOpen, onClose, etapa, onSave }) => {
  const [formData, setFormData] = useState({
    fechaSiembraReal: new Date().toISOString().split("T")[0],
    fechaCosechaProyectada: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(etapa.id, {
        fechaSiembraReal: formData.fechaSiembraReal,
        fechaCosechaProyectada: formData.fechaCosechaProyectada,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !etapa) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
            Registrar Siembra
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg text-gray-500'
          >
            <X className='w-5 h-5' />
          </button>
        </div>
        <div className='p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30'>
          <div className='space-y-2 text-sm'>
            <div className='flex justify-between'>
              <span className='text-gray-500'>Lote:</span>
              <span className='font-medium text-gray-900 dark:text-white'>
                {etapa.lote?.nombre}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-500'>Etapa:</span>
              <span className='font-medium text-gray-900 dark:text-white'>
                {etapa.nombre}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-500'>Superficie:</span>
              <span className='font-medium text-violet-600'>
                {etapa.superficie} ha
              </span>
            </div>
            {etapa.variedad && (
              <div className='flex justify-between'>
                <span className='text-gray-500'>Variedad:</span>
                <span className='font-medium text-emerald-600'>
                  {etapa.variedad.nombre}
                  {etapa.tipoVariedad ? ` — ${etapa.tipoVariedad.nombre}` : ""}
                </span>
              </div>
            )}
          </div>
        </div>
        <form onSubmit={handleSubmit} className='p-6 space-y-5'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Fecha de Siembra Real *
            </label>
            <input
              type='date'
              value={formData.fechaSiembraReal}
              onChange={(e) =>
                setFormData({ ...formData, fechaSiembraReal: e.target.value })
              }
              required
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Fecha Cosecha Proyectada *
            </label>
            <input
              type='date'
              value={formData.fechaCosechaProyectada}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fechaCosechaProyectada: e.target.value,
                })
              }
              min={formData.fechaSiembraReal || undefined}
              required
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
            />
          </div>
        </form>
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-green-600/20'
          >
            {saving ? "Registrando..." : "Registrar Siembra"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ────────────────────────────────────────
   Tab Seguimiento de Siembra
   ──────────────────────────────────────── */
const TabSeguimiento = ({ etapas, loading: etapasLoading, updateEtapa }) => {
  const alertCtx = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEtapa, setSelectedEtapa] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState("pendientes");

  const classified = useMemo(() => {
    const sinPlan = [];
    const pendientes = [];
    const sembradas = [];
    etapas.forEach((etapa) => {
      if (etapa.fechaSiembraReal) sembradas.push(etapa);
      else if (etapa.fechaSiembraEstimada || etapa.fechaCosechaEstimada)
        pendientes.push(etapa);
      else sinPlan.push(etapa);
    });
    return { sinPlan, pendientes, sembradas };
  }, [etapas]);

  const handleSaveSiembra = async (etapaId, data) => {
    await updateEtapa(etapaId, data);
    alertCtx.success("Siembra registrada exitosamente");
  };

  const subTabs = [
    {
      key: "pendientes",
      label: "Pendientes",
      count: classified.pendientes.length,
      icon: Clock,
      color: "amber",
    },
    {
      key: "sembradas",
      label: "Sembradas",
      count: classified.sembradas.length,
      icon: CheckCircle2,
      color: "green",
    },
    {
      key: "sinPlan",
      label: "Sin Plan",
      count: classified.sinPlan.length,
      icon: AlertCircle,
      color: "gray",
    },
  ];

  const currentList =
    activeSubTab === "pendientes"
      ? classified.pendientes
      : activeSubTab === "sembradas"
        ? classified.sembradas
        : classified.sinPlan;

  return (
    <div className='space-y-4'>
      {/* Summary */}
      <div className='grid grid-cols-3 gap-4'>
        <Card className='p-4 text-center border-l-4 border-amber-400'>
          <p className='text-3xl font-bold text-gray-900 dark:text-white'>
            {classified.pendientes.length}
          </p>
          <p className='text-sm text-gray-500 mt-1'>Pendientes de siembra</p>
        </Card>
        <Card className='p-4 text-center border-l-4 border-green-400'>
          <p className='text-3xl font-bold text-gray-900 dark:text-white'>
            {classified.sembradas.length}
          </p>
          <p className='text-sm text-gray-500 mt-1'>Sembradas</p>
        </Card>
        <Card className='p-4 text-center border-l-4 border-gray-300'>
          <p className='text-3xl font-bold text-gray-900 dark:text-white'>
            {classified.sinPlan.length}
          </p>
          <p className='text-sm text-gray-500 mt-1'>Sin planificar</p>
        </Card>
      </div>

      {/* Sub-tabs */}
      <div className='flex gap-1 bg-gray-100 dark:bg-gray-700/50 rounded-lg p-1'>
        {subTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveSubTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all flex-1 justify-center ${activeSubTab === tab.key ? "bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}
          >
            <tab.icon className='w-4 h-4' />
            {tab.label}
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${activeSubTab === tab.key ? `bg-${tab.color}-100 text-${tab.color}-600` : "bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300"}`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {currentList.length === 0 ? (
        <Card className='p-12 text-center'>
          <Layers className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {activeSubTab === "pendientes"
              ? "No hay etapas pendientes de siembra"
              : activeSubTab === "sembradas"
                ? "No hay etapas sembradas aún"
                : "Todas las etapas tienen plan asignado"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {currentList.map((etapa) => (
            <motion.div
              key={etapa.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className='p-4 hover:shadow-md transition-shadow'>
                <div className='flex items-center gap-4'>
                  <div
                    className={`p-2.5 rounded-lg shrink-0 ${activeSubTab === "sembradas" ? "bg-green-100 dark:bg-green-900/30" : activeSubTab === "pendientes" ? "bg-amber-100 dark:bg-amber-900/30" : "bg-gray-100 dark:bg-gray-700"}`}
                  >
                    {activeSubTab === "sembradas" ? (
                      <CheckCircle2 className='w-5 h-5 text-green-600 dark:text-green-400' />
                    ) : activeSubTab === "pendientes" ? (
                      <Clock className='w-5 h-5 text-amber-600 dark:text-amber-400' />
                    ) : (
                      <AlertCircle className='w-5 h-5 text-gray-400' />
                    )}
                  </div>
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2'>
                      <h3 className='font-semibold text-gray-900 dark:text-white'>
                        {etapa.nombre}
                      </h3>
                      <span className='text-xs font-mono text-gray-400'>
                        {etapa.codigo}
                      </span>
                    </div>
                    <div className='flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400'>
                      <span>{etapa.lote?.nombre || "Sin lote"}</span>
                      <span>·</span>
                      <span className='text-violet-600 dark:text-violet-400 font-medium'>
                        {etapa.superficie} ha
                      </span>
                      {etapa.variedad && (
                        <>
                          <span>·</span>
                          <span className='inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400'>
                            <Sprout className='w-3 h-3' />
                            {etapa.variedad.nombre}
                          </span>
                        </>
                      )}
                    </div>
                    {activeSubTab === "pendientes" && (
                      <div className='flex items-center gap-1.5 mt-1.5 text-xs text-amber-600 dark:text-amber-400'>
                        <Calendar className='w-3.5 h-3.5' />
                        <span>
                          Plan: {fmtDate(etapa.fechaSiembraEstimada)}
                          {etapa.fechaCosechaEstimada &&
                            ` → ${fmtDate(etapa.fechaCosechaEstimada)}`}
                        </span>
                      </div>
                    )}
                    {activeSubTab === "sembradas" && (
                      <div className='flex flex-wrap items-center gap-3 mt-1.5 text-xs'>
                        <span className='inline-flex items-center gap-1 text-green-600 dark:text-green-400'>
                          <Sprout className='w-3.5 h-3.5' />
                          Sembrada: {fmtDate(etapa.fechaSiembraReal)}
                        </span>
                        {etapa.fechaCosechaProyectada && (
                          <span className='inline-flex items-center gap-1 text-blue-600 dark:text-blue-400'>
                            <Calendar className='w-3.5 h-3.5' />
                            Cosecha: {fmtDate(etapa.fechaCosechaProyectada)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {activeSubTab === "pendientes" && (
                    <button
                      onClick={() => {
                        setSelectedEtapa(etapa);
                        setModalOpen(true);
                      }}
                      className='shrink-0 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg text-sm font-medium transition-all shadow-sm'
                    >
                      <Sprout className='w-4 h-4' /> Registrar Siembra
                    </button>
                  )}
                  {activeSubTab === "sinPlan" && (
                    <span className='shrink-0 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg text-xs'>
                      Requiere planificación
                    </span>
                  )}
                  {activeSubTab === "sembradas" &&
                    etapa.fechaCosechaProyectada &&
                    (() => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      const raw = String(etapa.fechaCosechaProyectada).split(
                        "T",
                      )[0];
                      const cosecha = new Date(raw + "T00:00:00");
                      const diffDays = Math.ceil((cosecha - today) / 86400000);
                      if (diffDays < 0)
                        return (
                          <span className='text-xs text-red-500 font-medium shrink-0'>
                            Vencida hace {Math.abs(diffDays)} días
                          </span>
                        );
                      if (diffDays <= 7)
                        return (
                          <span className='text-xs text-amber-500 font-medium shrink-0'>
                            En {diffDays} días
                          </span>
                        );
                      return (
                        <span className='text-xs text-gray-400 shrink-0'>
                          En {diffDays} días
                        </span>
                      );
                    })()}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <RegistrarSiembraModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        etapa={selectedEtapa}
        onSave={handleSaveSiembra}
      />
    </div>
  );
};

/* ═══════════════════════════════════════════
   VISTA PRINCIPAL - PLAN DE SIEMBRA
   ═══════════════════════════════════════════ */
export function PlanSiembraView() {
  const {
    etapas,
    loading,
    createEtapa,
    updateEtapa,
    deleteEtapa,
    getSuperficieDisponible,
    temporadaActiva,
  } = useEtapas();

  const { lotes } = useLotesSimple();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [mainTab, setMainTab] = useState("planificacion");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [preselectedLote, setPreselectedLote] = useState(null);
  const [expandedLotes, setExpandedLotes] = useState({});

  const cultivoId = temporadaActiva?.cultivoId || temporadaActiva?.cultivo?.id;

  // Estadísticas
  const stats = useMemo(() => {
    const totalHectareas = etapas.reduce(
      (sum, e) => sum + parseFloat(e.superficie || 0),
      0,
    );
    const variedadesSet = new Set(
      etapas.filter((e) => e.variedad).map((e) => e.variedad.id),
    );
    const sembradas = etapas.filter((e) => e.fechaSiembraReal).length;
    const porSembrar = etapas.length - sembradas;
    const progreso = etapas.length > 0 ? (sembradas / etapas.length) * 100 : 0;

    return {
      totalLotes: lotes.length,
      totalEtapas: etapas.length,
      totalHectareas: totalHectareas.toFixed(2),
      variedadesDistintas: variedadesSet.size,
      sembradas,
      porSembrar,
      progreso,
    };
  }, [etapas, lotes]);

  // Agrupar etapas por lote, incluyendo lotes sin etapas
  const loteGroups = useMemo(() => {
    const etapasByLote = {};
    etapas.forEach((e) => {
      const loteId = e.loteId || e.lote?.id;
      if (!etapasByLote[loteId]) etapasByLote[loteId] = [];
      etapasByLote[loteId].push(e);
    });

    return lotes.map((lote) => {
      const loteEtapas = etapasByLote[lote.id] || [];
      const supAsignada = loteEtapas.reduce(
        (sum, e) => sum + parseFloat(e.superficie || 0),
        0,
      );
      const supTotal = parseFloat(lote.superficie || 0);
      const porcentaje = supTotal > 0 ? (supAsignada / supTotal) * 100 : 0;

      return {
        lote,
        etapas: loteEtapas.sort((a, b) => (a.orden || 0) - (b.orden || 0)),
        supAsignada,
        supTotal,
        porcentaje: Math.min(porcentaje, 100),
      };
    });
  }, [lotes, etapas]);

  const toggleLote = (loteId) => {
    setExpandedLotes((prev) => ({ ...prev, [loteId]: !prev[loteId] }));
  };

  const expandAll = () => {
    const all = {};
    lotes.forEach((l) => (all[l.id] = true));
    setExpandedLotes(all);
  };

  const collapseAll = () => setExpandedLotes({});

  const handleCreateForLote = (loteId) => {
    setSelected(null);
    setPreselectedLote(loteId);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setSelected(null);
    setPreselectedLote(null);
    setModalOpen(true);
  };

  const handleEdit = (etapa) => {
    setSelected(etapa);
    setPreselectedLote(null);
    setModalOpen(true);
  };

  const handleDelete = (etapa) => {
    confirmDelete(etapa.nombre, async () => {
      await deleteEtapa(etapa.id);
      alert.success("Etapa eliminada");
    });
  };

  const handleSave = async (data) => {
    if (selected) {
      await updateEtapa(selected.id, data);
      alert.success("Etapa actualizada");
    } else {
      await createEtapa(data);
      alert.success("Etapa creada exitosamente");
    }
    setModalOpen(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const raw = String(dateStr).split("T")[0];
    const d = new Date(raw + "T00:00:00");
    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateShort = (dateStr) => {
    if (!dateStr) return "—";
    const raw = String(dateStr).split("T")[0];
    const d = new Date(raw + "T00:00:00");
    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
    });
  };

  if (loading && etapas.length === 0) {
    return <LoadingScreen message='Cargando plan de siembra...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-lime-500 to-lime-600 rounded-xl shadow-lg shadow-lime-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Calendar"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Plan de Siembra"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {temporadaActiva?.nombre || "Temporada activa"} —{" "}
              {temporadaActiva?.cultivo?.nombre || "Cultivo"}
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-lime-600 to-lime-700 hover:from-lime-700 hover:to-lime-800 text-white rounded-xl shadow-lg shadow-lime-600/20 transition-all hover:shadow-xl hover:shadow-lime-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Etapa
        </button>
      </div>

      {/* Tabs principales */}
      <Card className='p-1.5 w-fit'>
        <div className='flex gap-1'>
          {[
            { key: "planificacion", label: "Planificación", icon: Calendar },
            { key: "seguimiento", label: "Seguimiento", icon: Clock },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setMainTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mainTab === tab.key
                  ? "bg-lime-600 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <tab.icon className='w-4 h-4' />
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {/* ─── Tab: Planificación ─── */}
      {mainTab === "planificacion" && (
        <div className='space-y-6'>
          <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4'>
            <Card className='p-4 text-center'>
              <MapPin className='w-5 h-5 mx-auto mb-1 text-blue-500' />
              <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                {stats.totalLotes}
              </p>
              <p className='text-xs text-gray-500'>Lotes</p>
            </Card>
            <Card className='p-4 text-center'>
              <Layers className='w-5 h-5 mx-auto mb-1 text-violet-500' />
              <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                {stats.totalEtapas}
              </p>
              <p className='text-xs text-gray-500'>Etapas</p>
            </Card>
            <Card className='p-4 text-center'>
              <BarChart3 className='w-5 h-5 mx-auto mb-1 text-amber-500' />
              <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                {stats.totalHectareas}
              </p>
              <p className='text-xs text-gray-500'>Hectáreas totales</p>
            </Card>
            <Card className='p-4 text-center'>
              <CheckCircle2 className='w-5 h-5 mx-auto mb-1 text-green-500' />
              <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                {stats.sembradas}
              </p>
              <p className='text-xs text-gray-500'>Sembradas</p>
            </Card>
            <Card className='p-4 text-center'>
              <Clock className='w-5 h-5 mx-auto mb-1 text-orange-500' />
              <p className='text-2xl font-bold text-gray-900 dark:text-white'>
                {stats.porSembrar}
              </p>
              <p className='text-xs text-gray-500'>Por sembrar</p>
            </Card>
          </div>

          {/* Barra de progreso siembra */}
          {stats.totalEtapas > 0 && (
            <Card className='p-4'>
              <div className='flex items-center justify-between mb-2'>
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Progreso de siembra
                </span>
                <span className='text-sm font-bold text-gray-900 dark:text-white'>
                  {stats.sembradas} / {stats.totalEtapas} etapas (
                  {stats.progreso.toFixed(0)}%)
                </span>
              </div>
              <div className='h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden'>
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    stats.progreso >= 100
                      ? "bg-green-500"
                      : stats.progreso >= 50
                        ? "bg-lime-500"
                        : stats.progreso > 0
                          ? "bg-amber-500"
                          : "bg-gray-300"
                  }`}
                  style={{ width: `${stats.progreso}%` }}
                />
              </div>
            </Card>
          )}

          {/* Controles expandir/colapsar */}
          {loteGroups.length > 0 && (
            <div className='flex gap-3'>
              <button
                onClick={expandAll}
                className='text-sm text-lime-600 hover:text-lime-700 dark:text-lime-400 font-medium'
              >
                Expandir todo
              </button>
              <span className='text-gray-300'>|</span>
              <button
                onClick={collapseAll}
                className='text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 font-medium'
              >
                Colapsar todo
              </button>
            </div>
          )}

          {/* Lotes con acordeón */}
          {loteGroups.length === 0 ? (
            <Card className='p-12 text-center'>
              <MapPin className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
              <p className='text-gray-500 dark:text-gray-400'>
                No hay lotes asignados a esta temporada
              </p>
            </Card>
          ) : (
            <div className='space-y-3'>
              {loteGroups.map(
                ({
                  lote,
                  etapas: loteEtapas,
                  supAsignada,
                  supTotal,
                  porcentaje,
                }) => {
                  const isExpanded = expandedLotes[lote.id];

                  return (
                    <Card key={lote.id} className='overflow-hidden'>
                      {/* Header del lote (clickable) */}
                      <button
                        onClick={() => toggleLote(lote.id)}
                        className='w-full flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left'
                      >
                        {isExpanded ? (
                          <ChevronDown className='w-5 h-5 text-gray-400 shrink-0' />
                        ) : (
                          <ChevronRight className='w-5 h-5 text-gray-400 shrink-0' />
                        )}

                        <div className='flex-1 min-w-0'>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-semibold text-gray-900 dark:text-white'>
                              {lote.nombre}
                            </h3>
                            <span className='text-xs font-mono text-gray-400'>
                              {lote.codigo}
                            </span>
                            <span className='text-sm text-violet-600 dark:text-violet-400 font-medium'>
                              {loteEtapas.length} etapas
                            </span>
                          </div>

                          {/* Barra de progreso */}
                          <div className='mt-2 flex items-center gap-3'>
                            <div className='flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden'>
                              <div
                                className={`h-full rounded-full transition-all ${
                                  porcentaje >= 100
                                    ? "bg-green-500"
                                    : porcentaje >= 50
                                      ? "bg-lime-500"
                                      : "bg-amber-500"
                                }`}
                                style={{ width: `${porcentaje}%` }}
                              />
                            </div>
                            <span className='text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap'>
                              {supAsignada.toFixed(2)} / {supTotal.toFixed(2)}{" "}
                              ha ({porcentaje.toFixed(0)}%)
                            </span>
                          </div>
                        </div>
                      </button>

                      {/* Contenido expandido */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className='overflow-hidden'
                          >
                            <div className='border-t border-gray-200 dark:border-gray-700'>
                              {/* Tabla de etapas */}
                              {loteEtapas.length > 0 ? (
                                <div className='overflow-x-auto'>
                                  <table className='w-full text-sm'>
                                    <thead>
                                      <tr className='bg-gray-50 dark:bg-gray-700/50'>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Etapa
                                        </th>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Superficie
                                        </th>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Variedad
                                        </th>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Tipo
                                        </th>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Siembra Est.
                                        </th>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Cosecha Est.
                                        </th>
                                        <th className='text-left px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Estado
                                        </th>
                                        <th className='text-right px-4 py-2 text-gray-600 dark:text-gray-300 font-medium'>
                                          Acciones
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                      {loteEtapas.map((etapa) => (
                                        <tr
                                          key={etapa.id}
                                          className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                        >
                                          <td className='px-4 py-3'>
                                            <div>
                                              <span className='font-medium text-gray-900 dark:text-white'>
                                                {etapa.nombre}
                                              </span>
                                              <span className='ml-2 text-xs font-mono text-gray-400'>
                                                {etapa.codigo}
                                              </span>
                                            </div>
                                          </td>
                                          <td className='px-4 py-3 text-violet-600 dark:text-violet-400 font-medium'>
                                            {etapa.superficie} ha
                                          </td>
                                          <td className='px-4 py-3'>
                                            {etapa.variedad ? (
                                              <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'>
                                                <Sprout className='w-3 h-3' />
                                                {etapa.variedad.nombre}
                                              </span>
                                            ) : (
                                              <span className='text-gray-400 text-xs'>
                                                —
                                              </span>
                                            )}
                                          </td>
                                          <td className='px-4 py-3'>
                                            {etapa.tipoVariedad ? (
                                              <span className='inline-flex px-2 py-0.5 rounded-full text-xs bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300'>
                                                {etapa.tipoVariedad.nombre}
                                              </span>
                                            ) : (
                                              <span className='text-gray-400 text-xs'>
                                                —
                                              </span>
                                            )}
                                          </td>
                                          <td className='px-4 py-3 text-xs text-gray-600 dark:text-gray-300'>
                                            {formatDateShort(
                                              etapa.fechaSiembraEstimada,
                                            )}
                                          </td>
                                          <td className='px-4 py-3 text-xs text-gray-600 dark:text-gray-300'>
                                            {formatDateShort(
                                              etapa.fechaCosechaEstimada,
                                            )}
                                          </td>
                                          <td className='px-4 py-3'>
                                            {etapa.fechaSiembraReal ? (
                                              <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'>
                                                <CheckCircle2 className='w-3 h-3' />
                                                Sembrada
                                              </span>
                                            ) : etapa.fechaSiembraEstimada ? (
                                              <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'>
                                                <Calendar className='w-3 h-3' />
                                                Planificada
                                              </span>
                                            ) : (
                                              <span className='inline-flex px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'>
                                                Sin plan
                                              </span>
                                            )}
                                          </td>
                                          <td className='px-4 py-3 text-right'>
                                            <div className='flex items-center justify-end gap-1'>
                                              <button
                                                onClick={() =>
                                                  handleEdit(etapa)
                                                }
                                                className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg text-blue-600 transition-colors'
                                                title='Editar'
                                              >
                                                <Edit className='w-4 h-4' />
                                              </button>
                                              <button
                                                onClick={() =>
                                                  handleDelete(etapa)
                                                }
                                                className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg text-red-600 transition-colors'
                                                title='Eliminar'
                                              >
                                                <Trash2 className='w-4 h-4' />
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <div className='px-4 py-6 text-center text-sm text-gray-400'>
                                  Sin etapas asignadas
                                </div>
                              )}

                              {/* Botón agregar etapa al lote */}
                              <div className='px-4 py-3 bg-gray-50 dark:bg-gray-700/30 border-t border-gray-100 dark:border-gray-700'>
                                <button
                                  onClick={() => handleCreateForLote(lote.id)}
                                  className='flex items-center gap-1.5 text-sm text-lime-600 hover:text-lime-700 dark:text-lime-400 font-medium transition-colors'
                                >
                                  <Plus className='w-4 h-4' />
                                  Agregar etapa a {lote.nombre}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Card>
                  );
                },
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── Tab: Seguimiento ─── */}
      {mainTab === "seguimiento" && (
        <TabSeguimiento
          etapas={etapas}
          loading={loading}
          updateEtapa={updateEtapa}
        />
      )}

      {/* Modal */}
      <EtapaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        etapa={selected}
        onSave={handleSave}
        lotes={lotes}
        getSuperficieDisponible={getSuperficieDisponible}
        preselectedLoteId={preselectedLote}
        cultivoId={cultivoId}
        allEtapas={etapas}
      />
    </div>
  );
}

export default PlanSiembraView;

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardCheck,
  Sprout,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Layers,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Bug,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  FileText,
  Settings,
  Leaf,
  User,
  Camera,
  Filter,
  Bot,
  Sparkles,
} from "lucide-react";
import {
  useEtapas,
  useLotesSimple,
  useVisitasCampo,
  useEtapasFenologicas,
  usePlagas,
} from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import VisitaCampoFormModal from "../../../../../components/splendidfarms/operacion-agricola/VisitaCampoFormModal";
import EtapaFenologicaCatalogoModal from "../../../../../components/splendidfarms/operacion-agricola/EtapaFenologicaCatalogoModal";
import PlagaCatalogoModal from "../../../../../components/splendidfarms/operacion-agricola/PlagaCatalogoModal";
import DiagnosticoBotModal from "../../../../../components/splendidfarms/operacion-agricola/DiagnosticoBotModal";

/* ────────────────────────────────────────
   Helpers
   ──────────────────────────────────────── */
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const SEVERIDAD_COLORS = {
  baja: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  media:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  alta: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  critica: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const STATUS_CONFIG = {
  borrador: {
    label: "Borrador",
    color: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
    icon: FileText,
  },
  completada: {
    label: "Completada",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    icon: CheckCircle2,
  },
};

/* ────────────────────────────────────────
   Modal Registrar Siembra (para tab Seguimiento)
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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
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
            className='px-6 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-green-600/20'
          >
            {saving ? "Registrando..." : "Registrar Siembra"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ────────────────────────────────────────
   Card de detalle expandible de una visita
   ──────────────────────────────────────── */
const VisitaDetailCard = ({ visita, onEdit, onDelete, onComplete }) => {
  const [expanded, setExpanded] = useState(false);
  const statusConf = STATUS_CONFIG[visita.status] || STATUS_CONFIG.borrador;
  const StatusIcon = statusConf.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className='overflow-hidden hover:shadow-md transition-shadow'>
        {/* Header de la card */}
        <div className='p-4 flex items-center gap-4'>
          <div className='p-2.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg shrink-0'>
            <ClipboardCheck className='w-5 h-5 text-indigo-600 dark:text-indigo-400' />
          </div>
          <div className='flex-1 min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <h3 className='font-semibold text-gray-900 dark:text-white'>
                {formatDate(visita.fechaVisita)}
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusConf.color}`}
              >
                <StatusIcon className='w-3 h-3 inline mr-1' />
                {statusConf.label}
              </span>
            </div>
            <div className='flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400'>
              <span className='inline-flex items-center gap-1'>
                <User className='w-3 h-3' />
                {visita.user?.name || "—"}
              </span>
              <span>·</span>
              <span className='inline-flex items-center gap-1'>
                <Leaf className='w-3 h-3' />
                {visita.detallesCount || visita.detalles?.length || 0} etapa(s)
              </span>
              {visita.detalles?.some((d) => d.plagas?.length > 0) && (
                <>
                  <span>·</span>
                  <span className='inline-flex items-center gap-1 text-red-500'>
                    <Bug className='w-3 h-3' />
                    Plagas
                  </span>
                </>
              )}
            </div>
            {visita.observacionesGenerales && (
              <p className='text-xs text-gray-400 mt-1 line-clamp-1'>
                {visita.observacionesGenerales}
              </p>
            )}
          </div>

          {/* Acciones */}
          <div className='flex items-center gap-1 shrink-0'>
            {visita.status === "borrador" && (
              <>
                <button
                  onClick={() => onComplete(visita)}
                  title='Completar'
                  className='p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors'
                >
                  <CheckCircle2 className='w-4 h-4' />
                </button>
                <button
                  onClick={() => onEdit(visita)}
                  title='Editar'
                  className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                >
                  <Pencil className='w-4 h-4' />
                </button>
                <button
                  onClick={() => onDelete(visita)}
                  title='Eliminar'
                  className='p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                >
                  <Trash2 className='w-4 h-4' />
                </button>
              </>
            )}
            <button
              onClick={() => setExpanded(!expanded)}
              className='p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
            >
              {expanded ? (
                <ChevronUp className='w-4 h-4' />
              ) : (
                <ChevronDown className='w-4 h-4' />
              )}
            </button>
          </div>
        </div>

        {/* Detalles expandidos */}
        <AnimatePresence>
          {expanded && visita.detalles && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className='overflow-hidden'
            >
              <div className='border-t border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700'>
                {visita.detalles.map((det) => (
                  <div
                    key={det.id}
                    className='px-4 py-3 bg-gray-50/50 dark:bg-gray-700/20'
                  >
                    <div className='flex items-center gap-2 mb-2'>
                      <Sprout className='w-4 h-4 text-green-600 dark:text-green-400' />
                      <span className='font-medium text-sm text-gray-800 dark:text-white'>
                        {det.etapa?.nombre}
                      </span>
                      <span className='text-xs text-gray-400 font-mono'>
                        {det.etapa?.codigo}
                      </span>
                      <span className='text-xs text-indigo-500'>
                        {det.etapa?.lote?.nombre}
                      </span>
                      {det.etapaFenologica && (
                        <span
                          className='px-1.5 py-0.5 rounded text-[10px] font-medium'
                          style={{
                            backgroundColor: `${det.etapaFenologica.color || "#6366f1"}20`,
                            color: det.etapaFenologica.color || "#6366f1",
                          }}
                        >
                          {det.etapaFenologica.nombre}
                        </span>
                      )}
                    </div>

                    <div className='grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-500 dark:text-gray-400'>
                      {det.poblacionPlantasHa && (
                        <span>
                          Población:{" "}
                          <b className='text-gray-700 dark:text-gray-200'>
                            {det.poblacionPlantasHa?.toLocaleString()} pl/ha
                          </b>
                        </span>
                      )}
                      {det.fechaSiembraReal && (
                        <span>
                          Siembra:{" "}
                          <b className='text-green-600'>
                            {formatDate(det.fechaSiembraReal)}
                          </b>
                        </span>
                      )}
                      {det.fechaCosechaProyectada && (
                        <span>
                          Cosecha:{" "}
                          <b className='text-blue-600'>
                            {formatDate(det.fechaCosechaProyectada)}
                          </b>
                        </span>
                      )}
                    </div>

                    {det.observaciones && (
                      <p className='text-xs text-gray-500 mt-1.5 italic'>
                        "{det.observaciones}"
                      </p>
                    )}

                    {/* Plagas */}
                    {det.plagas?.length > 0 && (
                      <div className='mt-2 flex flex-wrap gap-1.5'>
                        {det.plagas.map((p, pi) => (
                          <span
                            key={pi}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${SEVERIDAD_COLORS[p.severidad] || ""}`}
                          >
                            <Bug className='w-3 h-3' />
                            {p.plaga?.nombre || "Plaga"} — {p.severidad}
                            {p.areaAfectadaPorcentaje
                              ? ` (${p.areaAfectadaPorcentaje}%)`
                              : ""}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Recomendaciones */}
                    {det.recomendaciones?.length > 0 && (
                      <div className='mt-2 space-y-1'>
                        {det.recomendaciones.map((r, ri) => (
                          <div
                            key={ri}
                            className='flex items-center gap-2 text-[11px] text-gray-600 dark:text-gray-300'
                          >
                            <FlaskConical className='w-3 h-3 text-blue-500 shrink-0' />
                            <span className='font-medium'>
                              {r.nombreProducto}
                            </span>
                            <span>
                              — {r.dosis} {r.unit?.abbreviation || ""}
                            </span>
                            {r.metodoAplicacion && (
                              <span className='text-gray-400'>
                                ({r.metodoAplicacion})
                              </span>
                            )}
                            <span
                              className={`px-1 py-0.5 rounded text-[9px] font-semibold ${r.prioridad === "urgente" ? "bg-red-100 text-red-600" : r.prioridad === "alta" ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-500"}`}
                            >
                              {r.prioridad}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Fotos */}
                    {det.fotos?.length > 0 && (
                      <div className='mt-2 flex gap-2 flex-wrap'>
                        {det.fotos.map((f) => (
                          <a
                            key={f.id}
                            href={f.fotoUrl}
                            target='_blank'
                            rel='noreferrer'
                            className='w-16 h-16 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 block hover:ring-2 hover:ring-indigo-400 transition-all'
                          >
                            <img
                              src={f.fotoUrl}
                              alt={f.descripcion || ""}
                              className='w-full h-full object-cover'
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
};

/* ────────────────────────────────────────
   Tab "Bitácora" — lista de visitas
   ──────────────────────────────────────── */
const TabBitacora = ({ etapas, lotes, cultivoId }) => {
  const {
    visitas,
    loading,
    fetchVisitas,
    createVisita,
    updateVisita,
    deleteVisita,
    completeVisita,
    uploadFotos,
    getVisita,
  } = useVisitasCampo();

  const {
    etapasFenologicas,
    loading: loadingEF,
    createEtapaFenologica,
    updateEtapaFenologica,
    deleteEtapaFenologica,
  } = useEtapasFenologicas(cultivoId);
  const {
    plagas,
    loading: loadingPlagas,
    fetchPlagas,
    createPlaga,
    updatePlaga,
    deletePlaga,
  } = usePlagas();

  const alert = useAlert();
  const { confirmDelete, confirmAction } = useConfirm();

  const [formModal, setFormModal] = useState(false);
  const [editVisita, setEditVisita] = useState(null);
  const [showCatFenologica, setShowCatFenologica] = useState(false);
  const [showCatPlagas, setShowCatPlagas] = useState(false);
  const [showDiagBot, setShowDiagBot] = useState(false);

  // Filtros
  const [filterStatus, setFilterStatus] = useState("");
  const [filterLote, setFilterLote] = useState("");

  // Visitas filtradas localmente
  const filteredVisitas = useMemo(() => {
    let list = [...visitas];
    if (filterStatus) list = list.filter((v) => v.status === filterStatus);
    if (filterLote) {
      list = list.filter((v) =>
        v.detalles?.some(
          (d) => String(d.etapa?.lote?.id || d.etapa?.loteId) === filterLote,
        ),
      );
    }
    return list.sort(
      (a, b) => new Date(b.fechaVisita) - new Date(a.fechaVisita),
    );
  }, [visitas, filterStatus, filterLote]);

  const handleOpenCreate = () => {
    setEditVisita(null);
    setFormModal(true);
  };

  const handleOpenEdit = async (visita) => {
    try {
      const full = await getVisita(visita.id);
      setEditVisita(full);
      setFormModal(true);
    } catch {
      alert.error("Error cargando visita");
    }
  };

  const handleSave = useCallback(
    async (payload, existingId) => {
      try {
        let result;
        if (existingId) {
          result = await updateVisita(existingId, payload);
          alert.success("Visita actualizada");
        } else {
          result = await createVisita(payload);
          alert.success("Visita registrada");
        }
        // Return with uploadFotos helper for photo upload after save
        return { ...result, uploadFotos };
      } catch (err) {
        alert.error(err?.message || "Error guardando visita");
        throw err;
      }
    },
    [createVisita, updateVisita, uploadFotos, alert],
  );

  const handleDelete = async (visita) => {
    const ok = await confirmDelete(
      `¿Eliminar la visita del ${formatDate(visita.fechaVisita)}?`,
    );
    if (!ok) return;
    try {
      await deleteVisita(visita.id);
      alert.success("Visita eliminada");
    } catch {
      alert.error("Error eliminando visita");
    }
  };

  const handleComplete = async (visita) => {
    const ok = await confirmAction({
      title: "Completar visita",
      message: `¿Marcar la visita del ${formatDate(visita.fechaVisita)} como completada? No podrá editarse después.`,
      confirmText: "Sí, completar",
    });
    if (!ok) return;
    try {
      await completeVisita(visita.id);
      alert.success("Visita completada");
    } catch {
      alert.error("Error completando visita");
    }
  };

  return (
    <div className='space-y-4'>
      {/* Barra de acciones */}
      <div className='flex flex-wrap items-center gap-3'>
        <button
          onClick={handleOpenCreate}
          className='flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-600/20'
        >
          <Plus className='w-4 h-4' />
          Nueva Visita
        </button>

        <div className='flex-1' />

        {/* Filtros */}
        <div className='flex items-center gap-2'>
          <Filter className='w-4 h-4 text-gray-400' />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
          >
            <option value=''>Todos los estados</option>
            <option value='borrador'>Borradores</option>
            <option value='completada'>Completadas</option>
          </select>
          <select
            value={filterLote}
            onChange={(e) => setFilterLote(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
          >
            <option value=''>Todos los lotes</option>
            {lotes.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Catálogos */}
        <div className='flex items-center gap-1 border-l border-gray-200 dark:border-gray-700 pl-3'>
          <button
            onClick={() => setShowCatFenologica(true)}
            title='Catálogo de Etapas Fenológicas'
            className='p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors'
          >
            <Leaf className='w-4 h-4' />
          </button>
          <button
            onClick={() => {
              fetchPlagas();
              setShowCatPlagas(true);
            }}
            title='Catálogo de Plagas'
            className='p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
          >
            <Bug className='w-4 h-4' />
          </button>
        </div>

        {/* AgroBot IA */}
        <button
          onClick={() => setShowDiagBot(true)}
          title='AgroBot IA — Diagnóstico inteligente'
          className='flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-emerald-600/20'
        >
          <Bot className='w-4 h-4' />
          AgroBot
          <Sparkles className='w-3.5 h-3.5 text-yellow-300' />
        </button>
      </div>

      {/* Lista de visitas */}
      {loading ? (
        <div className='flex items-center justify-center py-16'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600' />
        </div>
      ) : filteredVisitas.length === 0 ? (
        <Card className='p-12 text-center'>
          <ClipboardCheck className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400 mb-4'>
            {visitas.length === 0
              ? "No hay visitas de campo registradas todavía"
              : "No hay visitas que coincidan con los filtros"}
          </p>
          {visitas.length === 0 && (
            <button
              onClick={handleOpenCreate}
              className='inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors'
            >
              <Plus className='w-4 h-4' />
              Registrar primera visita
            </button>
          )}
        </Card>
      ) : (
        <div className='space-y-3'>
          {filteredVisitas.map((visita) => (
            <VisitaDetailCard
              key={visita.id}
              visita={visita}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onComplete={handleComplete}
            />
          ))}
        </div>
      )}

      {/* Modales */}
      <VisitaCampoFormModal
        isOpen={formModal}
        onClose={() => {
          setFormModal(false);
          setEditVisita(null);
        }}
        visita={editVisita}
        onSave={handleSave}
        etapas={etapas}
        lotes={lotes}
        cultivoId={cultivoId}
      />

      <EtapaFenologicaCatalogoModal
        isOpen={showCatFenologica}
        onClose={() => setShowCatFenologica(false)}
        etapasFenologicas={etapasFenologicas}
        loading={loadingEF}
        onCreate={createEtapaFenologica}
        onUpdate={updateEtapaFenologica}
        onDelete={deleteEtapaFenologica}
      />

      <PlagaCatalogoModal
        isOpen={showCatPlagas}
        onClose={() => setShowCatPlagas(false)}
        plagas={plagas}
        loading={loadingPlagas}
        onCreate={createPlaga}
        onUpdate={updatePlaga}
        onDelete={deletePlaga}
      />

      <DiagnosticoBotModal
        isOpen={showDiagBot}
        onClose={() => setShowDiagBot(false)}
        etapas={etapas}
      />
    </div>
  );
};

/* ────────────────────────────────────────
   Tab "Seguimiento de Siembra"
   ──────────────────────────────────────── */
const TabSeguimiento = ({ etapas, loading: etapasLoading, updateEtapa }) => {
  const alert = useAlert();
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
    alert.success("Siembra registrada exitosamente");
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
                          Plan: {formatDate(etapa.fechaSiembraEstimada)}
                          {etapa.fechaCosechaEstimada &&
                            ` → ${formatDate(etapa.fechaCosechaEstimada)}`}
                        </span>
                      </div>
                    )}
                    {activeSubTab === "sembradas" && (
                      <div className='flex flex-wrap items-center gap-3 mt-1.5 text-xs'>
                        <span className='inline-flex items-center gap-1 text-green-600 dark:text-green-400'>
                          <Sprout className='w-3.5 h-3.5' />
                          Sembrada: {formatDate(etapa.fechaSiembraReal)}
                        </span>
                        {etapa.fechaCosechaProyectada && (
                          <span className='inline-flex items-center gap-1 text-blue-600 dark:text-blue-400'>
                            <Calendar className='w-3.5 h-3.5' />
                            Cosecha: {formatDate(etapa.fechaCosechaProyectada)}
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
                      className='shrink-0 flex items-center gap-2 px-4 py-2 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg text-sm font-medium transition-all shadow-sm'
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
                      const cosecha = new Date(
                        etapa.fechaCosechaProyectada + "T00:00:00",
                      );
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

/* ═══════════════════════════════════════════════
   VISTA PRINCIPAL
   ═══════════════════════════════════════════════ */
export function VisitasCampoView() {
  const { etapas, loading: etapasLoading, updateEtapa } = useEtapas();
  const { lotes } = useLotesSimple();
  const { temporadaActiva } = useTemporadaOA();
  const { submodule } = useWorkspace();

  const [mainTab, setMainTab] = useState("bitacora");

  const cultivoId =
    temporadaActiva?.cultivoId || temporadaActiva?.cultivo_id || null;

  const mainTabs = [
    { key: "bitacora", label: "Bitácora de Campo", icon: ClipboardCheck },
    { key: "seguimiento", label: "Seguimiento Siembra", icon: Sprout },
  ];

  if (etapasLoading && etapas.length === 0) {
    return <LoadingScreen message='Cargando datos...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <div className='p-3 bg-linear-to-br from-indigo-500 to-cyan-600 rounded-xl shadow-lg shadow-indigo-500/25'>
          <DynamicIcon
            name={submodule?.icon || "ClipboardCheck"}
            className='w-8 h-8 text-white'
          />
        </div>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            {submodule?.name || "Visitas de Campo"}
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Bitácora de visitas, fenología, plagas y recomendaciones
          </p>
        </div>
      </div>

      {/* Tabs principales */}
      <div className='flex gap-1 bg-gray-100 dark:bg-gray-700/50 rounded-xl p-1'>
        {mainTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMainTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
              mainTab === tab.key
                ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            <tab.icon className='w-4 h-4' />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contenido del tab */}
      {mainTab === "bitacora" ? (
        <TabBitacora etapas={etapas} lotes={lotes} cultivoId={cultivoId} />
      ) : (
        <TabSeguimiento
          etapas={etapas}
          loading={etapasLoading}
          updateEtapa={updateEtapa}
        />
      )}
    </div>
  );
}

export default VisitasCampoView;

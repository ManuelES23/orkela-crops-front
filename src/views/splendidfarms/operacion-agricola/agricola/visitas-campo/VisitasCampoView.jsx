import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardCheck,
  Sprout,
  Calendar,
  CheckCircle2,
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
  const raw = String(dateStr).split("T")[0];
  const d = new Date(raw + "T00:00:00");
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

/* ═══════════════════════════════════════════════
   VISTA PRINCIPAL
   ═══════════════════════════════════════════════ */
export function VisitasCampoView() {
  const { etapas } = useEtapas();
  const { lotes } = useLotesSimple();
  const { temporadaActiva } = useTemporadaOA();
  const { submodule } = useWorkspace();

  const cultivoId =
    temporadaActiva?.cultivoId || temporadaActiva?.cultivo_id || null;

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

      {/* Contenido */}
      <TabBitacora etapas={etapas} lotes={lotes} cultivoId={cultivoId} />
    </div>
  );
}

export default VisitasCampoView;

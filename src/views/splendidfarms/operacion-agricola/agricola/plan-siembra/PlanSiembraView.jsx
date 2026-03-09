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

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [preselectedLote, setPreselectedLote] = useState(null);
  const [expandedLotes, setExpandedLotes] = useState({});

  const cultivoId = temporadaActiva?.cultivoId || temporadaActiva?.cultivo?.id;

  // Estadísticas
  const stats = useMemo(() => {
    const superficieAsignada = etapas.reduce(
      (sum, e) => sum + parseFloat(e.superficie || 0),
      0,
    );
    const variedadesSet = new Set(
      etapas.filter((e) => e.variedad).map((e) => e.variedad.id),
    );
    const conPlan = etapas.filter(
      (e) => e.fechaSiembraEstimada || e.fechaCosechaEstimada,
    ).length;
    const sembradas = etapas.filter((e) => e.fechaSiembraReal).length;

    return {
      totalLotes: lotes.length,
      totalEtapas: etapas.length,
      superficieAsignada: superficieAsignada.toFixed(2),
      variedadesDistintas: variedadesSet.size,
      conPlan,
      sembradas,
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
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateShort = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T00:00:00");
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

      {/* Resumen cards */}
      <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4'>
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
            {stats.superficieAsignada}
          </p>
          <p className='text-xs text-gray-500'>Ha asignadas</p>
        </Card>
        <Card className='p-4 text-center'>
          <Sprout className='w-5 h-5 mx-auto mb-1 text-emerald-500' />
          <p className='text-2xl font-bold text-gray-900 dark:text-white'>
            {stats.variedadesDistintas}
          </p>
          <p className='text-xs text-gray-500'>Variedades</p>
        </Card>
        <Card className='p-4 text-center'>
          <Calendar className='w-5 h-5 mx-auto mb-1 text-lime-500' />
          <p className='text-2xl font-bold text-gray-900 dark:text-white'>
            {stats.conPlan}
          </p>
          <p className='text-xs text-gray-500'>Con plan</p>
        </Card>
        <Card className='p-4 text-center'>
          <CheckCircle2 className='w-5 h-5 mx-auto mb-1 text-green-500' />
          <p className='text-2xl font-bold text-gray-900 dark:text-white'>
            {stats.sembradas}
          </p>
          <p className='text-xs text-gray-500'>Sembradas</p>
        </Card>
      </div>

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
                          {supAsignada.toFixed(2)} / {supTotal.toFixed(2)} ha (
                          {porcentaje.toFixed(0)}%)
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
                                            onClick={() => handleEdit(etapa)}
                                            className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg text-blue-600 transition-colors'
                                            title='Editar'
                                          >
                                            <Edit className='w-4 h-4' />
                                          </button>
                                          <button
                                            onClick={() => handleDelete(etapa)}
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
      />
    </div>
  );
}

export default PlanSiembraView;

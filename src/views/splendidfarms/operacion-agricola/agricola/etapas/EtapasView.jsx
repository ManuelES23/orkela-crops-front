import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Layers,
  Calendar,
  Sprout,
  CheckCircle2,
} from "lucide-react";
import { useEtapas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import EtapaFormModal from "../../../../../components/splendidfarms/operacion-agricola/EtapaFormModal";

/* ───── Vista principal ───── */
export function EtapasView() {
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
  const [search, setSearch] = useState("");
  const [filterLote, setFilterLote] = useState("");

  const cultivoId = temporadaActiva?.cultivoId || temporadaActiva?.cultivo?.id;

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const handleEdit = (etapa) => {
    setSelected(etapa);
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

  const filtered = etapas.filter((e) => {
    const matchesSearch =
      e.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      e.codigo?.toLowerCase().includes(search.toLowerCase()) ||
      e.lote?.nombre?.toLowerCase().includes(search.toLowerCase());
    const matchesLote = filterLote
      ? String(e.loteId || e.lote?.id) === filterLote
      : true;
    return matchesSearch && matchesLote;
  });

  // Agrupar por lote
  const groupedByLote = filtered.reduce((acc, etapa) => {
    const loteNombre = etapa.lote?.nombre || "Sin lote";
    if (!acc[loteNombre]) {
      acc[loteNombre] = {
        lote: etapa.lote,
        etapas: [],
      };
    }
    acc[loteNombre].etapas.push(etapa);
    return acc;
  }, {});

  if (loading && etapas.length === 0) {
    return <LoadingScreen message='Cargando etapas...' />;
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const raw = String(dateStr).split("T")[0];
    const d = new Date(raw + "T00:00:00");
    return d.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
    });
  };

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
              {submodule?.name || "Etapas"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {etapas.length} etapas en {Object.keys(groupedByLote).length}{" "}
              lotes
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-xl shadow-lg shadow-violet-600/20 transition-all hover:shadow-xl hover:shadow-violet-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Etapa
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar etapas...'
            />
          </div>
          <select
            value={filterLote}
            onChange={(e) => setFilterLote(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
          >
            <option value=''>Todos los lotes</option>
            {lotes.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Content grouped by Lote */}
      {Object.keys(groupedByLote).length === 0 ? (
        <Card className='p-12 text-center'>
          <Layers className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search || filterLote
              ? "No se encontraron etapas"
              : "No hay etapas registradas"}
          </p>
        </Card>
      ) : (
        Object.entries(groupedByLote).map(([loteNombre, group]) => (
          <div key={loteNombre} className='space-y-3'>
            <div className='flex items-center gap-2'>
              <h2 className='text-lg font-semibold text-gray-800 dark:text-gray-200'>
                {loteNombre}
              </h2>
              {group.lote && (
                <span className='text-sm text-gray-500 dark:text-gray-400'>
                  ({group.lote.superficie} ha)
                </span>
              )}
              <span className='text-sm text-violet-600 dark:text-violet-400 font-medium'>
                {group.etapas.length} etapas
              </span>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              {group.etapas
                .sort((a, b) => (a.orden || 0) - (b.orden || 0))
                .map((etapa) => (
                  <motion.div
                    key={etapa.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className='p-5 hover:shadow-lg transition-shadow group'>
                      <div className='flex items-start justify-between'>
                        <div className='flex items-center gap-3'>
                          <div className='p-2 bg-violet-100 dark:bg-violet-900/40 rounded-lg'>
                            <Layers className='w-5 h-5 text-violet-600 dark:text-violet-400' />
                          </div>
                          <div>
                            <h3 className='font-semibold text-gray-900 dark:text-white'>
                              {etapa.nombre}
                            </h3>
                            <span className='text-xs font-mono text-gray-500 dark:text-gray-400'>
                              {etapa.codigo}
                            </span>
                          </div>
                        </div>
                        <div className='opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity'>
                          <button
                            onClick={() => handleEdit(etapa)}
                            className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(etapa)}
                            className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </div>

                      <div className='mt-3 flex items-center justify-between'>
                        <span className='text-sm font-medium text-violet-600 dark:text-violet-400'>
                          {etapa.superficie} ha
                        </span>
                        <div className='flex items-center gap-2'>
                          {etapa.orden && (
                            <span className='text-xs text-gray-500 dark:text-gray-400'>
                              Orden: {etapa.orden}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${
                              etapa.isActive
                                ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {etapa.isActive ? "Activa" : "Inactiva"}
                          </span>
                        </div>
                      </div>

                      {/* Variedad y tipo */}
                      {(etapa.variedad || etapa.tipoVariedad) && (
                        <div className='mt-2 flex flex-wrap gap-1.5'>
                          {etapa.variedad && (
                            <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'>
                              <Sprout className='w-3 h-3' />
                              {etapa.variedad.nombre}
                            </span>
                          )}
                          {etapa.tipoVariedad && (
                            <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300'>
                              {etapa.tipoVariedad.nombre}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Fechas estimadas */}
                      {(etapa.fechaSiembraEstimada ||
                        etapa.fechaCosechaEstimada) && (
                        <div className='mt-2 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400'>
                          <Calendar className='w-3.5 h-3.5' />
                          <span>
                            {formatDate(etapa.fechaSiembraEstimada) || "?"}
                            {" → "}
                            {formatDate(etapa.fechaCosechaEstimada) || "?"}
                          </span>
                        </div>
                      )}

                      {/* Indicador de siembra real */}
                      {etapa.fechaSiembraReal && (
                        <div className='mt-1.5 flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400'>
                          <CheckCircle2 className='w-3.5 h-3.5' />
                          <span>
                            Sembrado: {formatDate(etapa.fechaSiembraReal)}
                          </span>
                          {etapa.fechaCosechaProyectada && (
                            <span className='text-gray-400'>
                              → Cosecha:{" "}
                              {formatDate(etapa.fechaCosechaProyectada)}
                            </span>
                          )}
                        </div>
                      )}

                      {etapa.descripcion && (
                        <p className='mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-2'>
                          {etapa.descripcion}
                        </p>
                      )}
                    </Card>
                  </motion.div>
                ))}
            </div>
          </div>
        ))
      )}

      {/* Modal */}
      <EtapaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        etapa={selected}
        onSave={handleSave}
        lotes={lotes}
        getSuperficieDisponible={getSuperficieDisponible}
        cultivoId={cultivoId}
        allEtapas={etapas}
      />
    </div>
  );
}

export default EtapasView;

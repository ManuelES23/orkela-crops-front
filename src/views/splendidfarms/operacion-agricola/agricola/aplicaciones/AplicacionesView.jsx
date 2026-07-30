import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FlaskConical,
  Leaf,
  Plus,
  Pencil,
  Trash2,
  Filter,
  MapPin,
  Boxes,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import {
  useAplicaciones,
  useProductoresSimple,
  useLotesSimple,
  useZonasCultivoSimple,
  useProductosAplicacion,
} from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useCatalogosOA } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useCatalogosOA";
import AplicacionFormModal from "../../../../../components/splendidfarms/operacion-agricola/AplicacionFormModal";

/* ──────────────── helpers ─────────────────── */
const formatDate = (d) => {
  if (!d) return "—";
  const raw = String(d).split("T")[0];
  return new Date(raw + "T00:00:00").toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TIPO_CONFIG = {
  agroquimico: {
    label: "Agroquímico",
    icon: FlaskConical,
    cls: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  },
  fertilizante: {
    label: "Fertilizante",
    icon: Leaf,
    cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
};

/* ──────────────── Vista ─────────────────── */
export function AplicacionesView() {
  const { submodule } = useWorkspace();
  const { temporadaActiva } = useTemporadaOA();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  /* Hooks de datos */
  const {
    aplicaciones,
    pagination,
    loading,
    fetchAplicaciones,
    getAplicacion,
    getFolioPreview,
    createAplicacion,
    updateAplicacion,
    deleteAplicacion,
  } = useAplicaciones();

  const { productores } = useProductoresSimple();
  const { lotes } = useLotesSimple();
  const { zonas: zonasCultivo } = useZonasCultivoSimple();
  const {
    productos: productosAplicacion,
    fetchProductos,
    createProducto,
  } = useProductosAplicacion();
  const { variedades, fetchVariedades } = useCatalogosOA();

  /* Estado local */
  const [modal, setModal] = useState({ open: false, item: null });
  const [filters, setFilters] = useState({
    tipoAplicacion: "",
    productorId: "",
    fechaInicio: "",
    fechaFin: "",
    folio: "",
  });
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Carga inicial
  useEffect(() => {
    const cultivoId =
      temporadaActiva?.cultivo?.id ?? temporadaActiva?.cultivoId;
    if (cultivoId) {
      fetchVariedades(cultivoId); // solo variedades del cultivo de la temporada
    }
    if (temporadaActiva?.id) {
      fetchAplicaciones({ page });
    }
  }, [
    temporadaActiva?.id,
    temporadaActiva?.cultivo?.id,
    fetchAplicaciones,
    page,
    fetchVariedades,
  ]);

  const applyFilters = useCallback(() => {
    setPage(1);
    const f = {};
    if (filters.tipoAplicacion) f.tipo_aplicacion = filters.tipoAplicacion;
    if (filters.productorId) f.productor_id = filters.productorId;
    if (filters.fechaInicio) f.fecha_inicio = filters.fechaInicio;
    if (filters.fechaFin) f.fecha_fin = filters.fechaFin;
    if (filters.folio) f.folio = filters.folio;
    fetchAplicaciones({ ...f, page: 1 });
  }, [filters, fetchAplicaciones]);

  const clearFilters = () => {
    setFilters({
      tipoAplicacion: "",
      productorId: "",
      fechaInicio: "",
      fechaFin: "",
      folio: "",
    });
    setPage(1);
    fetchAplicaciones({ page: 1 });
  };

  const handleOpenCreate = () => setModal({ open: true, item: null });

  const handleOpenEdit = async (aplicacion) => {
    try {
      const detail = await getAplicacion(aplicacion.id);
      setModal({ open: true, item: detail });
    } catch {
      setModal({ open: true, item: aplicacion });
    }
  };

  const handleSave = async (payload, id) => {
    if (id) {
      await updateAplicacion(id, payload);
      alert.success("Aplicación actualizada.");
    } else {
      await createAplicacion(payload);
      alert.success("Aplicación registrada.");
    }
    fetchAplicaciones({ page });
  };

  const handleDelete = async (aplicacion) => {
    const confirmed = await confirmDelete(
      `¿Eliminar la aplicación ${aplicacion.folio || `#${aplicacion.id}`}?`,
    );
    if (!confirmed) return;
    try {
      await deleteAplicacion(aplicacion.id);
      alert.success("Aplicación eliminada.");
      fetchAplicaciones({ page });
    } catch (err) {
      alert.error(err.message || "Error al eliminar.");
    }
  };

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-20 text-center'>
        <FlaskConical className='w-16 h-16 mx-auto mb-4 text-rose-300 opacity-50' />
        <p className='text-gray-500 dark:text-gray-400'>
          Selecciona una temporada para continuar.
        </p>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className='flex items-center justify-between gap-4 flex-wrap'
      >
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg shadow-rose-500/25'>
            <DynamicIcon
              name={submodule?.icon || "FlaskConical"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Aplicaciones"}
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Temporada:{" "}
              <span className='font-medium text-rose-600 dark:text-rose-400'>
                {temporadaActiva.nombre}
              </span>
            </p>
          </div>
        </div>
        <button
          onClick={handleOpenCreate}
          className='flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-xl shadow transition-colors'
        >
          <Plus className='w-4 h-4' />
          Nueva Aplicación
        </button>
      </motion.div>

      {/* Filtros */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className='flex items-center gap-3'>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-xl border transition-colors ${
              showFilters || activeFiltersCount > 0
                ? "border-rose-300 text-rose-600 bg-rose-50 dark:bg-rose-900/20 dark:border-rose-700 dark:text-rose-400"
                : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800"
            }`}
          >
            <Filter className='w-4 h-4' />
            Filtros
            {activeFiltersCount > 0 && (
              <span className='ml-0.5 px-1.5 py-0.5 text-xs bg-rose-500 text-white rounded-full'>
                {activeFiltersCount}
              </span>
            )}
          </button>
          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className='text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 underline'
            >
              Limpiar
            </button>
          )}
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className='overflow-hidden'
            >
              <Card className='mt-3 p-4'>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3'>
                  {/* Tipo */}
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Tipo
                    </label>
                    <select
                      value={filters.tipoAplicacion}
                      onChange={(e) =>
                        setFilters((p) => ({
                          ...p,
                          tipoAplicacion: e.target.value,
                        }))
                      }
                      className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500'
                    >
                      <option value=''>Todos</option>
                      <option value='agroquimico'>Agroquímico</option>
                      <option value='fertilizante'>Fertilizante</option>
                    </select>
                  </div>

                  {/* Productor */}
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Productor
                    </label>
                    <select
                      value={filters.productorId}
                      onChange={(e) =>
                        setFilters((p) => ({
                          ...p,
                          productorId: e.target.value,
                        }))
                      }
                      className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500'
                    >
                      <option value=''>Todos</option>
                      {productores.map((p) => (
                        <option key={p.id} value={p.id}>
                          {[p.nombre, p.apellido].filter(Boolean).join(" ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Fecha inicio */}
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      <CalendarDays className='w-3 h-3 inline mr-1' />
                      Desde
                    </label>
                    <input
                      type='date'
                      value={filters.fechaInicio}
                      onChange={(e) =>
                        setFilters((p) => ({
                          ...p,
                          fechaInicio: e.target.value,
                        }))
                      }
                      className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500'
                    />
                  </div>

                  {/* Fecha fin */}
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      <CalendarDays className='w-3 h-3 inline mr-1' />
                      Hasta
                    </label>
                    <input
                      type='date'
                      value={filters.fechaFin}
                      onChange={(e) =>
                        setFilters((p) => ({ ...p, fechaFin: e.target.value }))
                      }
                      className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500'
                    />
                  </div>

                  {/* Folio */}
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Folio
                    </label>
                    <input
                      type='text'
                      value={filters.folio}
                      onChange={(e) =>
                        setFilters((p) => ({ ...p, folio: e.target.value }))
                      }
                      placeholder='APL-2026-…'
                      className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500'
                    />
                  </div>
                </div>
                <div className='mt-3 flex justify-end'>
                  <button
                    onClick={applyFilters}
                    className='px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors'
                  >
                    Aplicar filtros
                  </button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Tabla */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        {loading ? (
          <LoadingScreen />
        ) : aplicaciones.length === 0 ? (
          <Card className='p-16 text-center'>
            <FlaskConical className='w-16 h-16 mx-auto mb-4 text-rose-300 opacity-40' />
            <h3 className='text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2'>
              Sin aplicaciones registradas
            </h3>
            <p className='text-sm text-gray-400 dark:text-gray-500 mb-4'>
              Registra el uso de agroquímicos y fertilizantes por lote.
            </p>
            <button
              onClick={handleOpenCreate}
              className='inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-xl transition-colors'
            >
              <Plus className='w-4 h-4' />
              Nueva Aplicación
            </button>
          </Card>
        ) : (
          <Card className='overflow-hidden'>
            <div className='overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead>
                  <tr className='bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700'>
                    <th className='text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      Folio
                    </th>
                    <th className='text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      Fecha
                    </th>
                    <th className='text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      Tipo
                    </th>
                    <th className='text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      Productor
                    </th>
                    <th className='text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      <MapPin className='w-3 h-3 inline mr-1' />
                      Lote
                    </th>
                    <th className='text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      Sup. (ha)
                    </th>
                    <th className='text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      Método
                    </th>
                    <th className='text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-4 py-3'>
                      <Boxes className='w-3 h-3 inline mr-1' /># Prod.
                    </th>
                    <th className='px-4 py-3'></th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                  {aplicaciones.map((apl) => {
                    const tipoConf =
                      TIPO_CONFIG[apl.tipoAplicacion] ||
                      TIPO_CONFIG.agroquimico;
                    const TipoIcon = tipoConf.icon;
                    return (
                      <motion.tr
                        key={apl.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className='hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                      >
                        <td className='px-4 py-3 font-mono text-xs font-medium text-gray-700 dark:text-gray-200'>
                          {apl.folio || `#${apl.id}`}
                        </td>
                        <td className='px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap'>
                          {formatDate(apl.fecha)}
                        </td>
                        <td className='px-4 py-3'>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${tipoConf.cls}`}
                          >
                            <TipoIcon className='w-3 h-3' />
                            {tipoConf.label}
                          </span>
                        </td>
                        <td className='px-4 py-3 text-gray-700 dark:text-gray-200'>
                          {apl.productor
                            ? [apl.productor.nombre, apl.productor.apellido]
                                .filter(Boolean)
                                .join(" ")
                            : "—"}
                        </td>
                        <td className='px-4 py-3 text-gray-600 dark:text-gray-300'>
                          {apl.lote?.nombre || "—"}
                        </td>
                        <td className='px-4 py-3 text-right text-gray-600 dark:text-gray-300 font-mono text-xs'>
                          {apl.superficieAplicada
                            ? Number(apl.superficieAplicada).toFixed(2)
                            : "—"}
                        </td>
                        <td className='px-4 py-3 text-gray-500 dark:text-gray-400 text-xs'>
                          {apl.metodoAplicacion || "—"}
                        </td>
                        <td className='px-4 py-3 text-center'>
                          <span className='inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300'>
                            {apl.detallesCount ?? apl.detalles?.length ?? 0}
                          </span>
                        </td>
                        <td className='px-4 py-3'>
                          <div className='flex items-center justify-end gap-1'>
                            <button
                              onClick={() => handleOpenEdit(apl)}
                              title='Editar'
                              className='p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                            >
                              <Pencil className='w-3.5 h-3.5' />
                            </button>
                            <button
                              onClick={() => handleDelete(apl)}
                              title='Eliminar'
                              className='p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                            >
                              <Trash2 className='w-3.5 h-3.5' />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {pagination && pagination.last_page > 1 && (
              <div className='flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Mostrando{" "}
                  {(pagination.current_page - 1) * pagination.per_page + 1}–
                  {Math.min(
                    pagination.current_page * pagination.per_page,
                    pagination.total,
                  )}{" "}
                  de {pagination.total}
                </p>
                <div className='flex items-center gap-1'>
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.current_page <= 1}
                    className='p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg disabled:opacity-40 transition-colors'
                  >
                    <ChevronLeft className='w-4 h-4' />
                  </button>
                  <span className='px-3 text-sm text-gray-600 dark:text-gray-300'>
                    {pagination.current_page} / {pagination.last_page}
                  </span>
                  <button
                    onClick={() =>
                      setPage((p) => Math.min(pagination.last_page, p + 1))
                    }
                    disabled={pagination.current_page >= pagination.last_page}
                    className='p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg disabled:opacity-40 transition-colors'
                  >
                    <ChevronRight className='w-4 h-4' />
                  </button>
                </div>
              </div>
            )}
          </Card>
        )}
      </motion.div>

      {/* Modal */}
      <AplicacionFormModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, item: null })}
        onSave={handleSave}
        aplicacion={modal.item}
        productores={productores}
        zonasCultivo={zonasCultivo}
        lotes={lotes}
        variedades={variedades}
        productosAplicacion={productosAplicacion}
        onLoadProductos={fetchProductos}
        onCreateProducto={createProducto}
        onFolioPreview={getFolioPreview}
      />
    </div>
  );
}

export default AplicacionesView;

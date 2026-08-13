import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Edit,
  Trash2,
  Activity,
  RefreshCw,
  Clock,
  UserCheck,
  Filter,
} from "lucide-react";

import { useActividades } from "../../../../hooks/crm/actividades/useActividades";
import { useActividadKpis } from "../../../../hooks/crm/actividades/useActividadKpis";
import { useCrmCatalogos } from "../../../../hooks/crm/useCrmCatalogos";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../components/sistema";
import {
  ActividadFormModal,
  ActividadesKpiHeader,
  TIPOS_ACTIVIDAD,
} from "../../../../components/crm/actividades";

const TIPO_MAP = TIPOS_ACTIVIDAD.reduce((acc, t) => {
  acc[t.value] = t;
  return acc;
}, {});

const ENTIDAD_LABEL = {
  prospecto: "Prospecto",
  cliente: "Cliente",
  oportunidad: "Oportunidad",
  empresa_externa: "Empresa externa",
};

const COLOR_CLASSES = {
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
  emerald:
    "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
  indigo:
    "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300",
  amber: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
  purple:
    "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300",
  gray: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

const formatFecha = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function ActividadesView() {
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    actividades,
    pagination,
    loading,
    fetchActividades,
    updateActividad,
    deleteActividad,
  } = useActividades();
  const kpis = useActividadKpis(actividades);
  const { vendedores } = useCrmCatalogos({
    cargarVendedores: true,
    cargarRegiones: false,
  });

  const [search, setSearch] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const aplicarFiltros = useCallback(
    (extra = {}) => {
      fetchActividades({
        search: search.trim() || undefined,
        tipo: tipoFiltro || undefined,
        ...extra,
      });
    },
    [fetchActividades, search, tipoFiltro],
  );

  const handleBuscar = useCallback(
    (value) => {
      setSearch(value);
      fetchActividades({
        search: value.trim() || undefined,
        tipo: tipoFiltro || undefined,
      });
    },
    [fetchActividades, tipoFiltro],
  );

  const handleTipo = useCallback(
    (value) => {
      setTipoFiltro(value);
      fetchActividades({
        search: search.trim() || undefined,
        tipo: value || undefined,
      });
    },
    [fetchActividades, search],
  );

  const handleEdit = useCallback((a) => {
    setSelected(a);
    setModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (a) => {
      const ok = await confirmDelete(
        `la actividad "${a.descripcion?.slice(0, 40)}..."`,
      );
      if (!ok) return;
      try {
        await deleteActividad(a.id);
        alert.success("Actividad eliminada correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar la actividad");
      }
    },
    [confirmDelete, deleteActividad, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        await updateActividad(selected.id, payload);
        alert.success("Actividad actualizada correctamente");
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar la actividad");
        throw err;
      }
    },
    [selected, updateActividad, alert],
  );

  if (loading && actividades.length === 0) {
    return <LoadingScreen message='Cargando actividades...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-crm-actividades-start to-crm-actividades-end rounded-xl shadow-lg shadow-crm-actividades-start/25'>
            <DynamicIcon
              name={submodule?.icon || "Activity"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Actividades"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {pagination.total || actividades.length} actividades registradas
            </p>
          </div>
        </div>

        <button
          onClick={() => aplicarFiltros()}
          className='p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors self-start'
          title='Recargar'
          aria-label='Recargar'
        >
          <RefreshCw className='w-5 h-5' />
        </button>
      </div>

      <ActividadesKpiHeader kpis={kpis} />

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-3'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={handleBuscar}
              placeholder='Buscar por descripción o resultado...'
            />
          </div>
          <div className='relative md:w-56'>
            <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
              <Filter className='w-5 h-5 text-gray-400' />
            </div>
            <select
              value={tipoFiltro}
              onChange={(e) => handleTipo(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-actividades-start focus:border-transparent dark:bg-gray-700 dark:text-white'
            >
              <option value=''>Todos los tipos</option>
              {TIPOS_ACTIVIDAD.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Lista */}
      <Card>
        {actividades.length === 0 ? (
          <div className='p-12 text-center'>
            <Activity className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || tipoFiltro
                ? "No se encontraron actividades con esos criterios"
                : "No hay actividades registradas"}
            </h3>
            <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
              Las actividades se registran desde cada prospecto, cliente o
              empresa
            </p>
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Tipo
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Descripción
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Relacionada con
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Fecha
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Vendedor
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {actividades.map((a) => {
                  const tipo = TIPO_MAP[a.tipo] || TIPO_MAP.nota;
                  const Icon = tipo.icon;
                  const colorCls =
                    COLOR_CLASSES[tipo.color] || COLOR_CLASSES.gray;
                  return (
                    <motion.tr
                      key={a.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='py-3 px-4'>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${colorCls}`}
                        >
                          <Icon className='w-3.5 h-3.5' />
                          {tipo.label}
                        </span>
                      </td>
                      <td className='py-3 px-4 max-w-xs'>
                        <p className='text-sm text-gray-900 dark:text-white truncate'>
                          {a.descripcion}
                        </p>
                        {a.duracion_minutos != null && (
                          <span className='inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                            <Clock className='w-3 h-3' />
                            {a.duracion_minutos} min
                          </span>
                        )}
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                        {a.entidad_tipo ? (
                          <span className='inline-flex px-2 py-0.5 rounded-md text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'>
                            {ENTIDAD_LABEL[a.entidad_tipo] || a.entidad_tipo}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                        {formatFecha(a.fecha_actividad)}
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                        {a.vendedor?.nombre ? (
                          <span className='flex items-center gap-1.5'>
                            <UserCheck className='w-3.5 h-3.5 text-gray-400' />
                            {a.vendedor.nombre}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className='py-3 px-4'>
                        <div className='flex justify-end gap-2'>
                          <button
                            onClick={() => handleEdit(a)}
                            className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                            title='Editar'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(a)}
                            className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                            title='Eliminar'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.lastPage > 1 && (
          <div className='flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700'>
            <span className='text-sm text-gray-500 dark:text-gray-400'>
              Página {pagination.currentPage} de {pagination.lastPage}
            </span>
            <div className='flex gap-2'>
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  aplicarFiltros({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  aplicarFiltros({ page: pagination.currentPage + 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Modal de edición */}
      <ActividadFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        actividad={selected}
        entidadTipo={selected?.entidad_tipo}
        entidadId={selected?.entidad_id}
        vendedores={vendedores}
      />
    </div>
  );
}

export default ActividadesView;

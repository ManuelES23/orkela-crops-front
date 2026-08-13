import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Map, RefreshCw, Warehouse } from "lucide-react";

import { useZonas, useRegiones } from "../../../../hooks/crm/catalogos";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { Card, SearchBar, LoadingScreen } from "../../../../components/sistema";
import { ZonaFormModal } from "../../../../components/crm/catalogos";

/**
 * ZonasPanel — CRUD de zonas (segundo nivel: Región → Zona → Bodega).
 */
export function ZonasPanel() {
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    zonas,
    pagination,
    loading,
    fetchZonas,
    createZona,
    updateZona,
    deleteZona,
  } = useZonas();
  const { regiones } = useRegiones();

  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return zonas.filter((z) => {
      const matchTerm = !term || z.nombre?.toLowerCase().includes(term);
      const matchRegion =
        !regionFilter || String(z.region_id) === String(regionFilter);
      return matchTerm && matchRegion;
    });
  }, [zonas, search, regionFilter]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((z) => {
    setSelected(z);
    setModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (zona) => {
      const ok = await confirmDelete(zona.nombre);
      if (!ok) return;
      try {
        await deleteZona(zona.id);
        alert.success("Zona eliminada correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar la zona");
      }
    },
    [confirmDelete, deleteZona, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateZona(selected.id, payload);
          alert.success("Zona actualizada correctamente");
        } else {
          await createZona(payload);
          alert.success("Zona creada correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar la zona");
        throw err;
      }
    },
    [selected, updateZona, createZona, alert],
  );

  if (loading && zonas.length === 0) {
    return <LoadingScreen message='Cargando zonas...' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {pagination?.total ?? zonas.length} zonas registradas
        </p>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchZonas()}
            className='p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            title='Recargar'
            aria-label='Recargar'
          >
            <RefreshCw className='w-5 h-5' />
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-xl shadow-lg shadow-crm-catalogos-start/20 transition-all hover:shadow-xl hover:shadow-crm-catalogos-start/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nueva Zona
          </button>
        </div>
      </div>

      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-3'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar zona por nombre...'
            />
          </div>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start dark:bg-gray-700 dark:text-white'
          >
            <option value=''>Todas las regiones</option>
            {regiones.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className='p-12 text-center'>
            <Map className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || regionFilter
                ? "No se encontraron zonas con esos criterios"
                : "No hay zonas registradas"}
            </h3>
            {!search && !regionFilter && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-xl shadow-lg shadow-crm-catalogos-start/20 transition-all hover:shadow-xl hover:shadow-crm-catalogos-start/30 mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nueva Zona
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Zona
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Región
                  </th>
                  <th className='text-center py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Bodegas
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((z) => (
                  <motion.tr
                    key={z.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <Map className='w-4 h-4 text-crm-catalogos-start' />
                        <span className='font-medium text-gray-900 dark:text-white'>
                          {z.nombre}
                        </span>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      {z.region?.nombre || "—"}
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'>
                        <Warehouse className='w-3 h-3' />
                        {z.bodegas_count ?? 0}
                      </span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleEdit(z)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(z)}
                          className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                          title='Eliminar'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination?.lastPage > 1 && (
          <div className='flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700'>
            <span className='text-sm text-gray-500 dark:text-gray-400'>
              Página {pagination.currentPage} de {pagination.lastPage}
            </span>
            <div className='flex gap-2'>
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() => fetchZonas({ page: pagination.currentPage - 1 })}
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() => fetchZonas({ page: pagination.currentPage + 1 })}
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </Card>

      <ZonaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        zona={selected}
        regiones={regiones}
      />
    </div>
  );
}

export default ZonasPanel;

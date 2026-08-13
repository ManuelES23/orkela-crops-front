import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Warehouse, RefreshCw, Map } from "lucide-react";

import { useBodegas, useZonas } from "../../../../hooks/crm/catalogos";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { Card, SearchBar, LoadingScreen } from "../../../../components/sistema";
import { BodegaFormModal } from "../../../../components/crm/catalogos";

/**
 * BodegasPanel — CRUD de bodegas (tercer nivel: Región → Zona → Bodega).
 */
export function BodegasPanel() {
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    bodegas,
    pagination,
    loading,
    fetchBodegas,
    createBodega,
    updateBodega,
    deleteBodega,
  } = useBodegas();
  const { zonas } = useZonas();

  const [search, setSearch] = useState("");
  const [zonaFilter, setZonaFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bodegas.filter((b) => {
      const matchTerm =
        !term ||
        b.nombre?.toLowerCase().includes(term) ||
        b.direccion?.toLowerCase().includes(term);
      const matchZona = !zonaFilter || String(b.zona_id) === String(zonaFilter);
      return matchTerm && matchZona;
    });
  }, [bodegas, search, zonaFilter]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((b) => {
    setSelected(b);
    setModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (bodega) => {
      const ok = await confirmDelete(bodega.nombre);
      if (!ok) return;
      try {
        await deleteBodega(bodega.id);
        alert.success("Bodega eliminada correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar la bodega");
      }
    },
    [confirmDelete, deleteBodega, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateBodega(selected.id, payload);
          alert.success("Bodega actualizada correctamente");
        } else {
          await createBodega(payload);
          alert.success("Bodega creada correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar la bodega");
        throw err;
      }
    },
    [selected, updateBodega, createBodega, alert],
  );

  if (loading && bodegas.length === 0) {
    return <LoadingScreen message='Cargando bodegas...' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {pagination?.total ?? bodegas.length} bodegas registradas
        </p>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchBodegas()}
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
            Nueva Bodega
          </button>
        </div>
      </div>

      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-3'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar bodega por nombre o dirección...'
            />
          </div>
          <select
            value={zonaFilter}
            onChange={(e) => setZonaFilter(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start dark:bg-gray-700 dark:text-white'
          >
            <option value=''>Todas las zonas</option>
            {zonas.map((z) => (
              <option key={z.id} value={z.id}>
                {z.nombre}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className='p-12 text-center'>
            <Warehouse className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || zonaFilter
                ? "No se encontraron bodegas con esos criterios"
                : "No hay bodegas registradas"}
            </h3>
            {!search && !zonaFilter && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-xl shadow-lg shadow-crm-catalogos-start/20 transition-all hover:shadow-xl hover:shadow-crm-catalogos-start/30 mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nueva Bodega
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Bodega
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Zona
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Dirección
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <motion.tr
                    key={b.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <Warehouse className='w-4 h-4 text-crm-catalogos-start' />
                        <span className='font-medium text-gray-900 dark:text-white'>
                          {b.nombre}
                        </span>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      <span className='inline-flex items-center gap-1.5'>
                        <Map className='w-3.5 h-3.5 text-gray-400' />
                        {b.zona?.nombre || "—"}
                      </span>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate'>
                      {b.direccion || "—"}
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleEdit(b)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(b)}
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
                onClick={() =>
                  fetchBodegas({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  fetchBodegas({ page: pagination.currentPage + 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </Card>

      <BodegaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        bodega={selected}
        zonas={zonas}
      />
    </div>
  );
}

export default BodegasPanel;

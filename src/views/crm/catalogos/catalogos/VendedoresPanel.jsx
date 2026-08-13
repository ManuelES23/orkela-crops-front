import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  UserRound,
  RefreshCw,
  Mail,
  Phone,
  UserCheck,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { useVendedores } from "../../../../hooks/crm/catalogos";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { Card, SearchBar, LoadingScreen } from "../../../../components/sistema";
import { VendedorFormModal } from "../../../../components/crm/catalogos";

/**
 * VendedoresPanel — CRUD de vendedores + toggle de estado activo inline.
 */
export function VendedoresPanel() {
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    vendedores,
    pagination,
    loading,
    fetchVendedores,
    fetchUsuariosDisponibles,
    createVendedor,
    updateVendedor,
    toggleActivo,
    deleteVendedor,
  } = useVendedores();

  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [usuariosDisponibles, setUsuariosDisponibles] = useState([]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return vendedores.filter((v) => {
      const matchTerm =
        !term ||
        v.nombre?.toLowerCase().includes(term) ||
        v.email?.toLowerCase().includes(term) ||
        v.telefono?.toLowerCase().includes(term);
      const matchEstado =
        !estadoFilter || (estadoFilter === "activos" ? v.activo : !v.activo);
      return matchTerm && matchEstado;
    });
  }, [vendedores, search, estadoFilter]);

  const handleCreate = useCallback(async () => {
    setSelected(null);
    try {
      const users = await fetchUsuariosDisponibles();
      setUsuariosDisponibles(users);
    } catch {
      setUsuariosDisponibles([]);
    }
    setModalOpen(true);
  }, [fetchUsuariosDisponibles]);

  const handleEdit = useCallback((v) => {
    setSelected(v);
    setUsuariosDisponibles([]);
    setModalOpen(true);
  }, []);

  const handleToggle = useCallback(
    async (vendedor) => {
      try {
        await toggleActivo(vendedor.id);
      } catch (err) {
        alert.error(err.message || "Error al cambiar el estado");
      }
    },
    [toggleActivo, alert],
  );

  const handleDelete = useCallback(
    async (vendedor) => {
      const ok = await confirmDelete(vendedor.nombre);
      if (!ok) return;
      try {
        await deleteVendedor(vendedor.id);
        alert.success("Vendedor eliminado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar el vendedor");
      }
    },
    [confirmDelete, deleteVendedor, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateVendedor(selected.id, payload);
          alert.success("Vendedor actualizado correctamente");
        } else {
          await createVendedor(payload);
          alert.success("Vendedor creado correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar el vendedor");
        throw err;
      }
    },
    [selected, updateVendedor, createVendedor, alert],
  );

  if (loading && vendedores.length === 0) {
    return <LoadingScreen message='Cargando vendedores...' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {pagination?.total ?? vendedores.length} vendedores registrados
        </p>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchVendedores()}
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
            Nuevo Vendedor
          </button>
        </div>
      </div>

      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-3'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar vendedor por nombre, email o teléfono...'
            />
          </div>
          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start dark:bg-gray-700 dark:text-white'
          >
            <option value=''>Todos los estados</option>
            <option value='activos'>Activos</option>
            <option value='inactivos'>Inactivos</option>
          </select>
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className='p-12 text-center'>
            <UserRound className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || estadoFilter
                ? "No se encontraron vendedores con esos criterios"
                : "No hay vendedores registrados"}
            </h3>
            {!search && !estadoFilter && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-xl shadow-lg shadow-crm-catalogos-start/20 transition-all hover:shadow-xl hover:shadow-crm-catalogos-start/30 mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nuevo Vendedor
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Vendedor
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Contacto
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Usuario
                  </th>
                  <th className='text-center py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Estado
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <motion.tr
                    key={v.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <UserRound className='w-4 h-4 text-crm-catalogos-start' />
                        <span className='font-medium text-gray-900 dark:text-white'>
                          {v.nombre}
                        </span>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      <div className='space-y-1'>
                        {v.email && (
                          <span className='flex items-center gap-1.5'>
                            <Mail className='w-3.5 h-3.5 text-gray-400' />
                            {v.email}
                          </span>
                        )}
                        {v.telefono && (
                          <span className='flex items-center gap-1.5'>
                            <Phone className='w-3.5 h-3.5 text-gray-400' />
                            {v.telefono}
                          </span>
                        )}
                        {!v.email && !v.telefono && (
                          <span className='text-gray-400'>—</span>
                        )}
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm'>
                      {v.user ? (
                        <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'>
                          <UserCheck className='w-3 h-3' />
                          {v.user.name}
                        </span>
                      ) : (
                        <span className='text-gray-400'>Sin usuario</span>
                      )}
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <button
                        onClick={() => handleToggle(v)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          v.activo
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60"
                            : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                        title={v.activo ? "Desactivar" : "Activar"}
                      >
                        {v.activo ? (
                          <CheckCircle2 className='w-3.5 h-3.5' />
                        ) : (
                          <XCircle className='w-3.5 h-3.5' />
                        )}
                        {v.activo ? "Activo" : "Inactivo"}
                      </button>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleEdit(v)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(v)}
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
                  fetchVendedores({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  fetchVendedores({ page: pagination.currentPage + 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </Card>

      <VendedorFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        vendedor={selected}
        usuariosDisponibles={usuariosDisponibles}
      />
    </div>
  );
}

export default VendedoresPanel;

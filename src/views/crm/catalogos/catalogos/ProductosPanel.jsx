import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Package,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { useProductos } from "../../../../hooks/crm/catalogos";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { Card, SearchBar, LoadingScreen } from "../../../../components/sistema";
import { ProductoFormModal } from "../../../../components/crm/catalogos";

const UNIDAD_LABEL = {
  pieza: "Pieza",
  kg: "Kg",
  litro: "Litro",
  servicio: "Servicio",
  hora: "Hora",
};

const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

/**
 * ProductosPanel — CRUD de productos/servicios + toggle de estado activo inline.
 */
export function ProductosPanel() {
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    productos,
    pagination,
    loading,
    fetchProductos,
    createProducto,
    updateProducto,
    toggleActivo,
    deleteProducto,
  } = useProductos();

  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("");
  const [unidadFilter, setUnidadFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return productos.filter((p) => {
      const matchTerm =
        !term ||
        p.nombre?.toLowerCase().includes(term) ||
        p.descripcion?.toLowerCase().includes(term);
      const matchEstado =
        !estadoFilter || (estadoFilter === "activos" ? p.activo : !p.activo);
      const matchUnidad = !unidadFilter || p.unidad_medida === unidadFilter;
      return matchTerm && matchEstado && matchUnidad;
    });
  }, [productos, search, estadoFilter, unidadFilter]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((p) => {
    setSelected(p);
    setModalOpen(true);
  }, []);

  const handleToggle = useCallback(
    async (producto) => {
      try {
        await toggleActivo(producto.id);
      } catch (err) {
        alert.error(err.message || "Error al cambiar el estado");
      }
    },
    [toggleActivo, alert],
  );

  const handleDelete = useCallback(
    async (producto) => {
      const ok = await confirmDelete(producto.nombre);
      if (!ok) return;
      try {
        await deleteProducto(producto.id);
        alert.success("Producto eliminado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar el producto");
      }
    },
    [confirmDelete, deleteProducto, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateProducto(selected.id, payload);
          alert.success("Producto actualizado correctamente");
        } else {
          await createProducto(payload);
          alert.success("Producto creado correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar el producto");
        throw err;
      }
    },
    [selected, updateProducto, createProducto, alert],
  );

  if (loading && productos.length === 0) {
    return <LoadingScreen message='Cargando productos...' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {pagination?.total ?? productos.length} productos registrados
        </p>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchProductos()}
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
            Nuevo Producto
          </button>
        </div>
      </div>

      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-3'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar producto por nombre o descripción...'
            />
          </div>
          <select
            value={unidadFilter}
            onChange={(e) => setUnidadFilter(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start dark:bg-gray-700 dark:text-white'
          >
            <option value=''>Todas las unidades</option>
            {Object.entries(UNIDAD_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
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
            <Package className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || estadoFilter || unidadFilter
                ? "No se encontraron productos con esos criterios"
                : "No hay productos registrados"}
            </h3>
            {!search && !estadoFilter && !unidadFilter && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-xl shadow-lg shadow-crm-catalogos-start/20 transition-all hover:shadow-xl hover:shadow-crm-catalogos-start/30 mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nuevo Producto
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Producto
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Unidad
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Precio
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
                {filtered.map((p) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <Package className='w-4 h-4 text-crm-catalogos-start shrink-0' />
                        <div>
                          <span className='font-medium text-gray-900 dark:text-white'>
                            {p.nombre}
                          </span>
                          {p.descripcion && (
                            <p className='text-xs text-gray-500 dark:text-gray-400 wrap-break-word max-w-md'>
                              {p.descripcion}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm'>
                      <span className='inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'>
                        {UNIDAD_LABEL[p.unidad_medida] || p.unidad_medida}
                      </span>
                    </td>
                    <td className='py-3 px-4 text-right text-sm font-semibold text-gray-900 dark:text-white'>
                      {currency.format(Number(p.precio) || 0)}
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <button
                        onClick={() => handleToggle(p)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          p.activo
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60"
                            : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                        title={p.activo ? "Desactivar" : "Activar"}
                      >
                        {p.activo ? (
                          <CheckCircle2 className='w-3.5 h-3.5' />
                        ) : (
                          <XCircle className='w-3.5 h-3.5' />
                        )}
                        {p.activo ? "Activo" : "Inactivo"}
                      </button>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleEdit(p)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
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
                  fetchProductos({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  fetchProductos({ page: pagination.currentPage + 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </Card>

      <ProductoFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        producto={selected}
      />
    </div>
  );
}

export default ProductosPanel;

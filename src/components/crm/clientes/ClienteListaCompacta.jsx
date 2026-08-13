import { motion } from "framer-motion";
import { Users, AlertCircle, RefreshCw, Plus } from "lucide-react";

import { ESTATUS_COLORS, ESTATUS_LABELS } from "./estatus";

/**
 * ClienteListaCompacta
 * Columna izquierda del layout lista+panel: fila seleccionable por
 * cliente (sin acciones inline — esas viven en ClienteDetallePanel), con
 * su propia paginación. Mismo patrón que ProspectoListaCompacta.
 */
export const ClienteListaCompacta = ({
  clientes,
  selectedId,
  onSelect,
  loading,
  error = null,
  hasActiveFilters = false,
  onRetry,
  onCreate,
  pagination,
  onPageChange,
}) => {
  if (loading && clientes.length === 0) {
    return (
      <div className='divide-y divide-gray-100 dark:divide-gray-700/50'>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className='flex items-center gap-3 px-4 py-3 animate-pulse'
          >
            <div className='w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0' />
            <div className='flex-1 space-y-2'>
              <div className='h-3 w-3/4 bg-gray-200 dark:bg-gray-700 rounded' />
              <div className='h-2.5 w-1/2 bg-gray-200 dark:bg-gray-700 rounded' />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className='p-10 text-center'>
        <AlertCircle className='w-10 h-10 text-red-300 dark:text-red-700 mx-auto mb-3' />
        <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
          No se pudieron cargar los clientes
        </p>
        <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>{error}</p>
        {onRetry && (
          <button
            type='button'
            onClick={onRetry}
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium mx-auto'
          >
            <RefreshCw className='w-4 h-4' />
            Reintentar
          </button>
        )}
      </div>
    );
  }

  if (clientes.length === 0) {
    return (
      <div className='p-10 text-center'>
        <Users className='w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
        <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
          Sin clientes
        </p>
        <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>
          {hasActiveFilters
            ? "Ajusta los filtros para ver más resultados"
            : "Aún no hay clientes registrados"}
        </p>
        {!hasActiveFilters && onCreate && (
          <button
            type='button'
            onClick={onCreate}
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-crm-start to-crm-end text-white rounded-lg shadow-lg shadow-crm-start/20 transition-all hover:shadow-xl hover:shadow-crm-start/30 hover:-translate-y-0.5 text-sm font-medium mx-auto'
          >
            <Plus className='w-4 h-4' />
            Nuevo Cliente
          </button>
        )}
      </div>
    );
  }

  return (
    <div className='flex flex-col h-full'>
      <ul className='flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50'>
        {clientes.map((c) => {
          const seleccionado = String(c.id) === String(selectedId);
          return (
            <motion.li
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <button
                type='button'
                onClick={() => onSelect(c)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-l-4 ${
                  seleccionado
                    ? "bg-crm-start/5 dark:bg-crm-start/10 border-crm-start dark:border-crm-end"
                    : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/30"
                }`}
              >
                <div className='w-9 h-9 rounded-full bg-linear-to-br from-crm-start to-crm-end flex items-center justify-center text-white text-sm font-semibold shrink-0'>
                  {c.nombre?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                    {c.nombre}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                    {c.vendedor?.nombre || "Sin vendedor"}
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    ESTATUS_COLORS[c.estatus] ||
                    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {ESTATUS_LABELS[c.estatus] || c.estatus}
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      {pagination?.lastPage > 1 && (
        <div className='flex items-center justify-between px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 text-xs'>
          <span className='text-gray-500 dark:text-gray-400'>
            {pagination.currentPage} / {pagination.lastPage}
          </span>
          <div className='flex gap-2'>
            <button
              disabled={pagination.currentPage <= 1}
              onClick={() => onPageChange(pagination.currentPage - 1)}
              className='px-2.5 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md disabled:opacity-40'
            >
              Anterior
            </button>
            <button
              disabled={pagination.currentPage >= pagination.lastPage}
              onClick={() => onPageChange(pagination.currentPage + 1)}
              className='px-2.5 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md disabled:opacity-40'
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClienteListaCompacta;

import { motion } from "framer-motion";
import { Building2, AlertCircle, RefreshCw, Plus, Users2 } from "lucide-react";

/**
 * EmpresaExternaListaCompacta
 * Columna izquierda del layout lista+panel: fila seleccionable por
 * empresa externa (sin acciones inline — esas viven en
 * EmpresaExternaDetallePanel), con su propia paginación. Mismo patrón que
 * ClienteListaCompacta/ProspectoListaCompacta.
 */
export const EmpresaExternaListaCompacta = ({
  empresas,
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
  if (loading && empresas.length === 0) {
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
          No se pudieron cargar las empresas externas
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

  if (empresas.length === 0) {
    return (
      <div className='p-10 text-center'>
        <Building2 className='w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
        <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
          Sin empresas externas
        </p>
        <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>
          {hasActiveFilters
            ? "Ajusta la búsqueda para ver más resultados"
            : "Aún no hay empresas externas registradas"}
        </p>
        {!hasActiveFilters && onCreate && (
          <button
            type='button'
            onClick={onCreate}
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-crm-externas-start to-crm-externas-end text-white rounded-lg shadow-lg shadow-crm-externas-start/20 transition-all hover:shadow-xl hover:shadow-crm-externas-start/30 hover:-translate-y-0.5 text-sm font-medium mx-auto'
          >
            <Plus className='w-4 h-4' />
            Nueva Empresa
          </button>
        )}
      </div>
    );
  }

  return (
    <div className='flex flex-col h-full'>
      <ul className='flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50'>
        {empresas.map((e) => {
          const seleccionada = String(e.id) === String(selectedId);
          const numContactos = e.contactos?.length ?? 0;
          return (
            <motion.li
              key={e.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <button
                type='button'
                onClick={() => onSelect(e)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-l-4 ${
                  seleccionada
                    ? "bg-crm-externas-start/5 dark:bg-crm-externas-start/10 border-crm-externas-start dark:border-crm-externas-end"
                    : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/30"
                }`}
              >
                <div className='w-9 h-9 rounded-full bg-linear-to-br from-crm-externas-start to-crm-externas-end flex items-center justify-center text-white text-sm font-semibold shrink-0'>
                  {e.razon_social?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                    {e.razon_social}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                    {e.industria || "Sin industria"}
                  </p>
                </div>
                <span className='shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'>
                  <Users2 className='w-3 h-3' />
                  {numContactos}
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

export default EmpresaExternaListaCompacta;

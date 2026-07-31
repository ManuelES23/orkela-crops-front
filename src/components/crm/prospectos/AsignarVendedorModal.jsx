import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, UserCheck, Loader2 } from "lucide-react";

/**
 * AsignarVendedorModal
 * Modal para asignar/cambiar el vendedor. Sigue el patrón estándar Sentinel.
 * Uso genérico: sirve para prospecto o cliente (recibe la entidad y label).
 */
export const AsignarVendedorModal = ({
  isOpen,
  onClose,
  onSave,
  prospecto,
  vendedores = [],
  entidadLabel = "Prospecto",
}) => {
  const [vendedorId, setVendedorId] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setVendedorId(prospecto?.vendedor_id || "");
      setError("");
    }
  }, [isOpen, prospecto]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vendedorId) {
      setError("Selecciona un vendedor");
      return;
    }
    setGuardando(true);
    try {
      await onSave(vendedorId);
      onClose();
    } catch (err) {
      console.error("[AsignarVendedorModal] onSave error:", err);
    } finally {
      setGuardando(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              Asignar vendedor
            </h2>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <form onSubmit={handleSubmit} className='p-6 space-y-5'>
            <div className='rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 px-4 py-3'>
              <p className='text-xs text-blue-700 dark:text-blue-300 uppercase tracking-wider'>
                {entidadLabel}
              </p>
              <p className='text-base font-semibold text-gray-900 dark:text-white mt-0.5'>
                {prospecto?.nombre || "—"}
              </p>
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Vendedor <span className='text-red-500'>*</span>
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <UserCheck className='w-5 h-5 text-gray-400' />
                </div>
                <select
                  value={vendedorId}
                  onChange={(e) => {
                    setVendedorId(e.target.value);
                    if (error) setError("");
                  }}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                    error
                      ? "border-red-500"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                >
                  <option value=''>— Seleccionar vendedor —</option>
                  {vendedores.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nombre || v.name}
                    </option>
                  ))}
                </select>
              </div>
              {error && <p className='mt-1.5 text-sm text-red-500'>{error}</p>}
            </div>
          </form>

          {/* Footer */}
          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={onClose}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={guardando || !vendedorId}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : "Asignar"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AsignarVendedorModal;

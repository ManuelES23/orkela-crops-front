import { AnimatePresence, motion } from "framer-motion";
import { X, Activity } from "lucide-react";

import { ActividadTimelineList } from "./ActividadTimelineList";

/**
 * ActividadesTimelineModal
 * Modal con el timeline de actividades de una entidad — cascarón sobre
 * ActividadTimelineList, que trae toda la lógica real (fetch, CRUD, estados).
 */
export const ActividadesTimelineModal = ({
  isOpen,
  onClose,
  entidadTipo,
  entidadId,
  entidadNombre,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
            <div>
              <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
                <Activity className='w-6 h-6 text-blue-600' />
                Actividades
              </h2>
              {entidadNombre && (
                <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                  {entidadNombre}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          <div className='flex-1 overflow-y-auto'>
            <ActividadTimelineList
              entidadTipo={entidadTipo}
              entidadId={entidadId}
              entidadNombre={entidadNombre}
              activo={isOpen}
            />
          </div>

          <div className='flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={onClose}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ActividadesTimelineModal;

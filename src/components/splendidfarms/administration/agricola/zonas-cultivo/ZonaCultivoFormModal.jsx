import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Loader2 } from "lucide-react";

/**
 * Modal de Formulario de Zona de Cultivo
 */
export const ZonaCultivoFormModal = ({
  abierto,
  alCerrar,
  alEnviar,
  formulario,
  setFormulario,
  editando = false,
  guardando = false,
}) => {
  const manejarCambio = (campo, valor) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  if (!abierto) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Header */}
          <div className='flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-emerald-500 to-emerald-600 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <MapPin className='w-5 h-5 text-white' />
              </div>
              <h3 className='text-xl font-semibold text-white'>
                {editando ? "Editar Zona de Cultivo" : "Nueva Zona de Cultivo"}
              </h3>
            </div>
            <button
              onClick={alCerrar}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors'
            >
              <X className='w-5 h-5 text-white' />
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={alEnviar}
            className='flex flex-col flex-1 overflow-hidden'
          >
            <div className='p-6 space-y-5 overflow-y-auto flex-1'>
              {/* Nombre */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre de la Zona <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  value={formulario.nombre || ""}
                  onChange={(e) => manejarCambio("nombre", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all'
                  placeholder='Ej: Zona Norte, Rancho El Papalote'
                  required
                />
              </div>

              {/* Ubicación */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Ubicación
                </label>
                <input
                  type='text'
                  value={formulario.ubicacion || ""}
                  onChange={(e) => manejarCambio("ubicacion", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all'
                  placeholder='Ciudad, Estado'
                />
              </div>

              {/* Descripción */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Descripción
                </label>
                <textarea
                  value={formulario.descripcion || ""}
                  onChange={(e) => manejarCambio("descripcion", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none'
                  placeholder='Descripción de la zona...'
                  rows={3}
                />
              </div>

              {/* Estado activo */}
              <div className='flex items-center gap-3'>
                <input
                  type='checkbox'
                  id='is_active'
                  checked={formulario.is_active ?? true}
                  onChange={(e) => manejarCambio("is_active", e.target.checked)}
                  className='w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500'
                  disabled={guardando}
                />
                <label
                  htmlFor='is_active'
                  className='text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Zona activa
                </label>
              </div>
            </div>

            {/* Buttons - Fijos al final */}
            <div className='flex gap-3 p-6 pt-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50/50 shrink-0'>
              <button
                type='button'
                onClick={alCerrar}
                disabled={guardando}
                className='flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-white dark:hover:bg-gray-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed'
              >
                Cancelar
              </button>
              <button
                type='submit'
                disabled={guardando}
                className='flex-1 px-4 py-3 bg-linear-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all font-medium shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
              >
                {guardando ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    Guardando...
                  </>
                ) : editando ? (
                  "Guardar Cambios"
                ) : (
                  "Crear Zona"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

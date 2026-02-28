import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Loader2 } from "lucide-react";

/**
 * Modal de Formulario de Cultivo
 * Componente para crear y editar cultivos
 */
export const CultivoFormModal = ({
  abierto,
  alCerrar,
  alEnviar,
  formulario,
  setFormulario,
  editando = false,
  guardando = false,
}) => {
  const [previewUrl, setPreviewUrl] = useState(null);

  const manejarCambio = (campo, valor) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  const manejarArchivoImagen = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      manejarCambio("imagenFile", file);

      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const limpiarImagen = () => {
    manejarCambio("imagenFile", null);
    setPreviewUrl(null);
  };

  if (!abierto) return null;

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
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              {editando ? "Editar Cultivo" : "Nuevo Cultivo"}
            </h2>
            <button
              onClick={alCerrar}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <div className='p-6'>
            <form onSubmit={alEnviar} className='space-y-5'>
              {/* Nombre */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre del Cultivo <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  required
                  value={formulario.nombre}
                  onChange={(e) => manejarCambio("nombre", e.target.value)}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  placeholder='Ej: Maíz, Tomate, Café...'
                  autoFocus
                />
              </div>

              {/* Imagen Upload */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Imagen del Cultivo
                </label>

                {/* Preview o botón de carga */}
                {previewUrl ||
                (editando &&
                  formulario.imagen_url &&
                  !formulario.imagenFile) ? (
                  <div className='relative'>
                    <img
                      src={previewUrl || formulario.imagen_url}
                      alt='Vista previa'
                      className='w-full h-48 object-cover rounded-lg border border-gray-200 dark:border-gray-700'
                    />
                    <button
                      type='button'
                      onClick={limpiarImagen}
                      className='absolute top-2 right-2 p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors'
                    >
                      <X className='w-4 h-4' />
                    </button>
                  </div>
                ) : (
                  <label className='flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-green-500 transition-colors bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100'>
                    <div className='flex flex-col items-center justify-center pt-5 pb-6'>
                      <Upload className='w-10 h-10 mb-3 text-gray-400' />
                      <p className='mb-2 text-sm text-gray-500 dark:text-gray-400'>
                        <span className='font-semibold'>Click para subir</span>{" "}
                        o arrastra aquí
                      </p>
                      <p className='text-xs text-gray-400'>
                        PNG, JPG, GIF, WEBP (MAX. 2MB)
                      </p>
                    </div>
                    <input
                      type='file'
                      className='hidden'
                      accept='image/jpeg,image/jpg,image/png,image/gif,image/webp'
                      onChange={manejarArchivoImagen}
                      disabled={guardando}
                    />
                  </label>
                )}
              </div>
            </form>
          </div>

          {/* Pie con botones */}
          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={alCerrar}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed'
            >
              Cancelar
            </button>
            <button
              onClick={alEnviar}
              disabled={guardando}
              className='px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium shadow-lg shadow-green-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2'
            >
              {guardando ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  Guardando...
                </>
              ) : (
                <>{editando ? "Actualizar" : "Crear"} Cultivo</>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

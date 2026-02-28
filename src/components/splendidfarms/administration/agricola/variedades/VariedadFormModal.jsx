import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Leaf, Sprout, Info, Loader2 } from "lucide-react";

/**
 * Modal de formulario para Variedades de Cultivos
 */
export const VariedadFormModal = ({
  isOpen,
  onClose,
  onSave,
  variedad,
  formulario,
  setFormulario,
  cultivos,
  guardando = false,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    // Resetear formulario cuando se abre
    if (!variedad) {
      setFormulario({
        cultivo_id: "",
        nombre: "",
        descripcion: "",
      });
    }
  }, [isOpen, variedad, setFormulario]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(e);
  };

  const cultivoSeleccionado = cultivos?.find(
    (c) => c.id === parseInt(formulario.cultivo_id),
  );

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden'
          onClick={(e) => e.stopPropagation()}
        >
          {/* Encabezado con gradiente */}
          <div className='bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700 px-6 py-5 border-b border-green-200 dark:border-gray-700'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg'>
                  <Leaf className='w-6 h-6 text-white' />
                </div>
                <div>
                  <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                    {variedad ? "Editar Variedad" : "Nueva Variedad"}
                  </h2>
                  <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                    {variedad
                      ? "Actualiza los datos de la variedad"
                      : "Registra una nueva variedad de cultivo"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className='text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg'
              >
                <X className='w-6 h-6' />
              </button>
            </div>
          </div>

          {/* Contenido del formulario */}
          <form
            onSubmit={handleSubmit}
            className='p-6 overflow-y-auto max-h-[calc(90vh-200px)]'
          >
            <div className='space-y-5'>
              {/* Información */}
              <div className='bg-blue-50 border border-blue-200 dark:border-gray-700 rounded-lg p-4 flex gap-3'>
                <Info className='w-5 h-5 text-blue-600 shrink-0 mt-0.5' />
                <div className='flex-1'>
                  <p className='text-sm text-blue-900 font-medium mb-1'>
                    Información sobre variedades
                  </p>
                  <p className='text-xs text-blue-700'>
                    Las variedades son las diferentes presentaciones o tipos de
                    un cultivo. Por ejemplo, el elote puede tener variedades
                    como "Amarillo", "Blanco", o "Bicolor". Opcionalmente puedes
                    especificar el tipo de variedad (ej: "Overlan", "Coppa") y
                    la clasificación orgánica o convencional.
                  </p>
                </div>
              </div>

              {/* Cultivo */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Cultivo <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Sprout className='w-5 h-5' />
                  </div>
                  <select
                    name='cultivo_id'
                    value={formulario.cultivo_id}
                    onChange={handleChange}
                    required
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all'
                  >
                    <option value=''>Seleccionar cultivo</option>
                    {cultivos?.map((cultivo) => (
                      <option key={cultivo.id} value={cultivo.id}>
                        {cultivo.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                {cultivoSeleccionado && (
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                    Variedad del cultivo: {cultivoSeleccionado.nombre}
                  </p>
                )}
              </div>

              {/* Nombre de la Variedad */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre de la Variedad <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Leaf className='w-5 h-5' />
                  </div>
                  <input
                    type='text'
                    name='nombre'
                    value={formulario.nombre}
                    onChange={handleChange}
                    required
                    placeholder='Ej: Amarillo, Tommy Atkins, Haden'
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all'
                  />
                </div>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                  Nombre específico de la variedad del cultivo
                </p>
              </div>

              {/* Descripción */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Descripción
                  <span className='text-gray-400 text-xs font-normal ml-2'>
                    (Opcional)
                  </span>
                </label>
                <textarea
                  name='descripcion'
                  value={formulario.descripcion}
                  onChange={handleChange}
                  rows={3}
                  placeholder='Detalles adicionales sobre esta variedad...'
                  className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none'
                />
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                  Información adicional que ayude a identificar esta variedad
                </p>
              </div>

              {/* Vista previa (si hay datos) */}
              {formulario.nombre && formulario.cultivo_id && (
                <div className='bg-linear-to-br from-green-50 to-emerald-50 border-2 border-green-200 dark:border-gray-700 rounded-xl p-4'>
                  <p className='text-xs font-semibold text-green-800 uppercase tracking-wide mb-2'>
                    Vista Previa
                  </p>
                  <div className='space-y-2'>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-semibold text-gray-900 dark:text-white'>
                        {cultivoSeleccionado?.nombre}
                      </span>
                      <span className='text-gray-400'>→</span>
                      <span className='text-lg font-bold text-green-700'>
                        {formulario.nombre}
                      </span>
                      {formulario.tipo_variedad && (
                        <>
                          <span className='text-gray-400'>→</span>
                          <span className='px-2 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-lg border border-purple-200 dark:border-gray-700'>
                            {formulario.tipo_variedad}
                          </span>
                        </>
                      )}
                    </div>
                    {formulario.clasificacion && (
                      <div className='flex items-center gap-2'>
                        <span className='text-xs text-gray-600 dark:text-gray-400'>
                          Clasificación:
                        </span>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-lg ${
                            formulario.clasificacion === "organico"
                              ? "bg-green-100 text-green-700 border border-green-200 dark:border-gray-700"
                              : "bg-blue-100 text-blue-700 border border-blue-200 dark:border-gray-700"
                          }`}
                        >
                          {formulario.clasificacion === "organico"
                            ? "Orgánico"
                            : "Convencional"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Footer */}
          <div className='bg-gray-50 dark:bg-gray-800/50 px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              disabled={guardando}
              className='px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 rounded-xl transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed'
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={guardando}
              className='px-6 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2'
            >
              {guardando ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  Guardando...
                </>
              ) : variedad ? (
                "Actualizar Variedad"
              ) : (
                "Crear Variedad"
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

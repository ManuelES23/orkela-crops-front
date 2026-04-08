import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Ruler, Sprout, Leaf, Info, Loader2 } from "lucide-react";

export const CalibreFormModal = ({
  isOpen,
  onClose,
  onSave,
  calibre,
  formulario,
  setFormulario,
  cultivos,
  variedades,
  guardando = false,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    if (!calibre) {
      setFormulario({
        cultivo_id: "",
        variedad_id: "",
        nombre: "",
        valor: "",
        descripcion: "",
        is_active: true,
        order: 0,
      });
    }
  }, [isOpen, calibre, setFormulario]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "cultivo_id" ? { variedad_id: "" } : {}),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(e);
  };

  const variedadesFiltradas = variedades?.filter(
    (v) => v.cultivo_id === parseInt(formulario.cultivo_id),
  );

  const cultivoSeleccionado = cultivos?.find(
    (c) => c.id === parseInt(formulario.cultivo_id),
  );
  const variedadSeleccionada = variedades?.find(
    (v) => v.id === parseInt(formulario.variedad_id),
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
          {/* Encabezado */}
          <div className='bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700 px-6 py-5 border-b border-green-200 dark:border-gray-700'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg'>
                  <Ruler className='w-6 h-6 text-white' />
                </div>
                <div>
                  <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                    {calibre ? "Editar Calibre" : "Nuevo Calibre"}
                  </h2>
                  <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                    {calibre
                      ? "Actualiza los datos del calibre"
                      : "Registra un nuevo calibre para una variedad"}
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

          {/* Formulario */}
          <form
            onSubmit={handleSubmit}
            className='p-6 overflow-y-auto max-h-[calc(90vh-200px)]'
          >
            <div className='space-y-5'>
              {/* Info */}
              <div className='bg-blue-50 border border-blue-200 dark:border-gray-700 rounded-lg p-4 flex gap-3'>
                <Info className='w-5 h-5 text-blue-600 shrink-0 mt-0.5' />
                <div className='flex-1'>
                  <p className='text-sm text-blue-900 font-medium mb-1'>
                    Acerca de los calibres
                  </p>
                  <p className='text-xs text-blue-700'>
                    Los calibres definen las clasificaciones de tamaño de un
                    producto. Por ejemplo, en mango indican cuántas piezas caben
                    en una caja. Si se selecciona una variedad, el calibre
                    aplica solo a esa variedad; si no, aplica a todo el cultivo.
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
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  >
                    <option value=''>Seleccionar cultivo</option>
                    {cultivos?.map((cultivo) => (
                      <option key={cultivo.id} value={cultivo.id}>
                        {cultivo.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Variedad (opcional, filtrado por cultivo) */}
              {formulario.cultivo_id && (
                <div>
                  <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                    Variedad
                    <span className='text-gray-400 text-xs font-normal ml-2'>
                      (Opcional - si no se selecciona, aplica a todo el cultivo)
                    </span>
                  </label>
                  <div className='relative'>
                    <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                      <Leaf className='w-5 h-5' />
                    </div>
                    <select
                      name='variedad_id'
                      value={formulario.variedad_id}
                      onChange={handleChange}
                      className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    >
                      <option value=''>Todas las variedades del cultivo</option>
                      {variedadesFiltradas?.map((variedad) => (
                        <option key={variedad.id} value={variedad.id}>
                          {variedad.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Nombre */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  name='nombre'
                  value={formulario.nombre}
                  onChange={handleChange}
                  required
                  placeholder='Ej: Calibre 8, BABY'
                  className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                  Nombre descriptivo del calibre
                </p>
              </div>

              {/* Valor */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Valor <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  name='valor'
                  value={formulario.valor}
                  onChange={handleChange}
                  required
                  placeholder='Ej: 8, 10, 12, BABY'
                  className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                  Valor numérico o código del calibre (ej: cantidad de piezas
                  por caja)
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
                  placeholder='Detalles adicionales del calibre...'
                  className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
              </div>

              {/* Orden y Activo */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                    Orden
                  </label>
                  <input
                    type='number'
                    name='order'
                    value={formulario.order}
                    onChange={handleChange}
                    min='0'
                    step='1'
                    className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                </div>
                <div className='flex items-center pt-7'>
                  <label className='flex items-center gap-3 cursor-pointer'>
                    <input
                      type='checkbox'
                      name='is_active'
                      checked={formulario.is_active}
                      onChange={handleChange}
                      className='w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500'
                    />
                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                      Activo
                    </span>
                  </label>
                </div>
              </div>

              {/* Vista previa */}
              {formulario.nombre && formulario.cultivo_id && (
                <div className='bg-linear-to-br from-green-50 to-emerald-50 border-2 border-green-200 dark:border-gray-700 rounded-xl p-4'>
                  <p className='text-xs font-semibold text-green-800 uppercase tracking-wide mb-2'>
                    Vista Previa
                  </p>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm font-semibold text-gray-900 dark:text-white'>
                      {cultivoSeleccionado?.nombre}
                    </span>
                    {variedadSeleccionada && (
                      <>
                        <span className='text-gray-400'>→</span>
                        <span className='text-sm font-semibold text-gray-700 dark:text-gray-300'>
                          {variedadSeleccionada.nombre}
                        </span>
                      </>
                    )}
                    <span className='text-gray-400'>→</span>
                    <span className='text-lg font-bold text-green-700'>
                      {formulario.nombre} ({formulario.valor})
                    </span>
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
              ) : calibre ? (
                "Actualizar Calibre"
              ) : (
                "Crear Calibre"
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

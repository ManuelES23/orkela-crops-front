import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, MapPin, FileText, Loader2 } from "lucide-react";

/**
 * Modal de Formulario de Temporada
 * Componente para crear y editar temporadas
 */
export const TemporadaFormModal = ({
  isOpen,
  onClose,
  onSave,
  temporada,
  formulario,
  setFormulario,
  cultivos,
  guardando = false,
}) => {
  const [errores, setErrores] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo cuando el usuario escribe
    if (errores[name]) {
      setErrores((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    if (!formulario.cultivo_id) {
      nuevosErrores.cultivo_id = "El cultivo es requerido";
    }

    if (!formulario.locacion?.trim()) {
      nuevosErrores.locacion = "La locación es requerida";
    }

    if (!formulario.fecha_inicio) {
      nuevosErrores.fecha_inicio = "La fecha de inicio es requerida";
    }

    if (!formulario.fecha_fin) {
      nuevosErrores.fecha_fin = "La fecha de fin es requerida";
    }

    if (formulario.fecha_inicio && formulario.fecha_fin) {
      const inicio = new Date(formulario.fecha_inicio);
      const fin = new Date(formulario.fecha_fin);
      if (fin < inicio) {
        nuevosErrores.fecha_fin =
          "La fecha de fin debe ser posterior a la fecha de inicio";
      }
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    if (!validarFormulario()) {
      return;
    }

    await onSave(e);
  };

  const handleClose = () => {
    setErrores({});
    onClose();
  };

  // Generar vista previa del nombre
  const nombreGenerado = () => {
    if (
      !formulario.cultivo_id ||
      !formulario.locacion ||
      !formulario.fecha_inicio ||
      !formulario.fecha_fin
    ) {
      return "Completa todos los campos para ver la vista previa";
    }

    const cultivo = cultivos.find(
      (c) => c.id === parseInt(formulario.cultivo_id),
    );
    const añoInicio = new Date(formulario.fecha_inicio).getFullYear();
    const añoFin = new Date(formulario.fecha_fin).getFullYear();

    let nombre = `${cultivo?.nombre || ""} ${formulario.locacion} ${añoInicio}`;
    if (añoInicio !== añoFin) {
      nombre += `-${añoFin}`;
    }

    return nombre;
  };

  // Obtener años de las fechas
  const obtenerAños = () => {
    if (!formulario.fecha_inicio || !formulario.fecha_fin) {
      return { añoInicio: "-", añoFin: "-" };
    }

    const añoInicio = new Date(formulario.fecha_inicio).getFullYear();
    const añoFin = new Date(formulario.fecha_fin).getFullYear();

    return { añoInicio, añoFin };
  };

  const { añoInicio, añoFin } = obtenerAños();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              {temporada ? "Editar Temporada" : "Nueva Temporada"}
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <div className='p-6 overflow-y-auto flex-1'>
            <form onSubmit={handleSubmit} className='space-y-5'>
              {/* Cultivo */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Cultivo <span className='text-red-500'>*</span>
                </label>
                <select
                  name='cultivo_id'
                  value={formulario.cultivo_id}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errores.cultivo_id ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                  }`}
                >
                  <option value=''>Selecciona un cultivo</option>
                  {cultivos.map((cultivo) => (
                    <option key={cultivo.id} value={cultivo.id}>
                      {cultivo.nombre}
                    </option>
                  ))}
                </select>
                {errores.cultivo_id && (
                  <p className='mt-1.5 text-sm text-red-500'>
                    {errores.cultivo_id}
                  </p>
                )}
              </div>

              {/* Locación */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Locación <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <MapPin className='w-5 h-5 text-gray-400' />
                  </div>
                  <input
                    type='text'
                    name='locacion'
                    value={formulario.locacion}
                    onChange={handleChange}
                    placeholder='Ej: Valle Central'
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                      errores.locacion ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errores.locacion && (
                  <p className='mt-1.5 text-sm text-red-500'>
                    {errores.locacion}
                  </p>
                )}
              </div>

              {/* Fechas */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Fecha de Inicio <span className='text-red-500'>*</span>
                  </label>
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                      <Calendar className='w-5 h-5 text-gray-400' />
                    </div>
                    <input
                      type='date'
                      name='fecha_inicio'
                      value={formulario.fecha_inicio}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                        errores.fecha_inicio
                          ? "border-red-500"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                    />
                  </div>
                  {errores.fecha_inicio && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.fecha_inicio}
                    </p>
                  )}
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Fecha de Fin <span className='text-red-500'>*</span>
                  </label>
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                      <Calendar className='w-5 h-5 text-gray-400' />
                    </div>
                    <input
                      type='date'
                      name='fecha_fin'
                      value={formulario.fecha_fin}
                      onChange={handleChange}
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                        errores.fecha_fin ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                      }`}
                    />
                  </div>
                  {errores.fecha_fin && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.fecha_fin}
                    </p>
                  )}
                </div>
              </div>

              {/* Años extraídos (solo lectura) */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Año de Inicio
                  </label>
                  <input
                    type='text'
                    value={añoInicio}
                    readOnly
                    className='w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 cursor-not-allowed'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Año de Fin
                  </label>
                  <input
                    type='text'
                    value={añoFin}
                    readOnly
                    className='w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 cursor-not-allowed'
                  />
                </div>
              </div>

              {/* Vista previa del nombre generado */}
              <div className='bg-linear-to-br from-green-50 to-emerald-50 border-2 border-green-200 dark:border-gray-700 rounded-lg p-4'>
                <div className='flex items-start gap-3'>
                  <FileText className='w-5 h-5 text-green-600 mt-0.5 shrink-0' />
                  <div className='flex-1'>
                    <p className='text-sm font-semibold text-green-900 mb-1'>
                      Vista Previa del Nombre (generado automáticamente)
                    </p>
                    <p className='text-green-700 font-bold text-lg'>
                      {nombreGenerado()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Información sobre el folio */}
              {!temporada && (
                <div className='bg-blue-50 border border-blue-200 dark:border-gray-700 rounded-lg p-4'>
                  <p className='text-sm text-blue-700'>
                    <strong className='font-semibold'>ℹ️ Nota:</strong> El folio
                    de la temporada se generará automáticamente al guardar,
                    basado en el cultivo seleccionado.
                  </p>
                </div>
              )}
            </form>
          </div>

          {/* Pie con botones */}
          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={handleClose}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={guardando}
              className='px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium shadow-lg shadow-green-600/20 disabled:opacity-50 flex items-center gap-2'
            >
              {guardando ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  Guardando...
                </>
              ) : (
                <>{temporada ? "Actualizar" : "Crear"} Temporada</>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

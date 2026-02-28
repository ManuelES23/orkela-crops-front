import React, { useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Modal de formulario para Ciclos Agrícolas
 */
export const CicloAgricolaFormModal = ({
  abierto,
  alCerrar,
  alEnviar,
  formulario,
  setFormulario,
  cultivos = [],
  editando = false,
  guardando = false,
}) => {
  const actualizarCampo = (campo, valor) => {
    setFormulario((prev) => ({ ...prev, [campo]: valor }));
  };

  // Construir nombre automáticamente
  const nombreGenerado = () => {
    if (!formulario.cultivo_id || !formulario.periodo || !formulario.año) {
      return "Selecciona cultivo, período y año";
    }

    const cultivo = cultivos.find(
      (c) => c.id === parseInt(formulario.cultivo_id),
    );
    const periodoTexto =
      {
        "primavera-verano": "Primavera-Verano",
        "otoño-invierno": "Otoño-Invierno",
        "todo-el-año": "Todo El Año",
      }[formulario.periodo] || "";

    return `${cultivo?.nombre || ""} ${periodoTexto} ${formulario.año}`;
  };

  return (
    <AnimatePresence>
      {abierto && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={alCerrar}
            className='absolute inset-0 bg-black/50'
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className='relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden'
          >
            {/* Header */}
            <div className='bg-linear-to-r from-green-600 to-green-700 px-6 py-4 flex items-center justify-between'>
              <h2 className='text-xl font-bold text-white'>
                {editando ? "Editar Ciclo Agrícola" : "Nuevo Ciclo Agrícola"}
              </h2>
              <button
                onClick={alCerrar}
                className='text-white hover:bg-white/20 rounded-lg p-2 transition-colors'
              >
                <X className='w-5 h-5' />
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={alEnviar}
              className='p-6 overflow-y-auto max-h-[calc(90vh-8rem)]'
            >
              <div className='space-y-4'>
                {/* Cultivo */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Cultivo <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formulario.cultivo_id}
                    onChange={(e) =>
                      actualizarCampo("cultivo_id", parseInt(e.target.value))
                    }
                    required
                    autoFocus
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  >
                    <option value=''>Selecciona un cultivo</option>
                    {cultivos.map((cultivo) => (
                      <option key={cultivo.id} value={cultivo.id}>
                        {cultivo.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Período */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Período <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formulario.periodo}
                    onChange={(e) => actualizarCampo("periodo", e.target.value)}
                    required
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  >
                    <option value=''>Selecciona un período</option>
                    <option value='primavera-verano'>Primavera-Verano</option>
                    <option value='otoño-invierno'>Otoño-Invierno</option>
                    <option value='todo-el-año'>Todo el Año</option>
                  </select>
                </div>

                {/* Año */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Año <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='number'
                    value={formulario.año}
                    onChange={(e) =>
                      actualizarCampo("año", parseInt(e.target.value))
                    }
                    min='2000'
                    max='2100'
                    required
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  />
                </div>

                {/* Nombre Generado - Solo lectura */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Nombre del Ciclo (generado automáticamente)
                  </label>
                  <div className='px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium'>
                    {nombreGenerado()}
                  </div>
                </div>

                {/* Fechas en grid */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  {/* Fecha Inicio */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Fecha de Inicio <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='date'
                      value={formulario.fecha_inicio}
                      onChange={(e) =>
                        actualizarCampo("fecha_inicio", e.target.value)
                      }
                      required
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    />
                  </div>

                  {/* Fecha Fin */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Fecha de Fin (opcional - se llenará al cerrar el ciclo)
                    </label>
                    <input
                      type='date'
                      value={formulario.fecha_fin}
                      onChange={(e) =>
                        actualizarCampo("fecha_fin", e.target.value)
                      }
                      min={formulario.fecha_inicio}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    />
                  </div>
                </div>

                {/* Estado */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Estado <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formulario.estado}
                    onChange={(e) => actualizarCampo("estado", e.target.value)}
                    required
                    disabled={guardando}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    <option value='planificado'>Planificado</option>
                    <option value='activo'>Activo</option>
                    <option value='finalizado'>Finalizado</option>
                    <option value='cancelado'>Cancelado</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className='flex gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700'>
                <button
                  type='button'
                  onClick={alCerrar}
                  disabled={guardando}
                  className='flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  Cancelar
                </button>
                <button
                  type='submit'
                  disabled={guardando}
                  className='flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
                >
                  {guardando ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      Guardando...
                    </>
                  ) : (
                    <>{editando ? "Actualizar" : "Crear"} Ciclo</>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

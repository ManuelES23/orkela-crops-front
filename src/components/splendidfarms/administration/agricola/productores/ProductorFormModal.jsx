import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Building2,
  Users,
  Leaf,
  Check,
  Loader2,
  Calendar,
  BadgeCheck,
} from "lucide-react";

/**
 * Modal de Formulario de Productor
 * Componente para crear y editar productores
 */
export const ProductorFormModal = ({
  abierto,
  alCerrar,
  alEnviar,
  formulario,
  setFormulario,
  editando = false,
  cultivosDisponibles = [],
  temporadasDisponibles = [],
  guardando = false,
}) => {
  const manejarCambio = (campo, valor) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  // Manejar selección de cultivos
  const toggleCultivo = (cultivoId) => {
    setFormulario((prev) => {
      const cultivosActuales = prev.cultivoIds || [];
      const yaSeleccionado = cultivosActuales.includes(cultivoId);

      return {
        ...prev,
        cultivoIds: yaSeleccionado
          ? cultivosActuales.filter((id) => id !== cultivoId)
          : [...cultivosActuales, cultivoId],
      };
    });
  };

  const toggleTemporada = (temporadaId) => {
    setFormulario((prev) => {
      const actuales = prev.temporadaIds || [];
      const yaSeleccionado = actuales.includes(temporadaId);

      return {
        ...prev,
        temporadaIds: yaSeleccionado
          ? actuales.filter((id) => id !== temporadaId)
          : [...actuales, temporadaId],
      };
    });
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
          <div className='flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-blue-500 to-blue-600 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <User className='w-5 h-5 text-white' />
              </div>
              <h3 className='text-xl font-semibold text-white'>
                {editando ? "Editar Productor" : "Nuevo Productor"}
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
              {/* Tipo de Productor */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Tipo de Productor <span className='text-red-500'>*</span>
                </label>
                <div className='grid grid-cols-2 gap-3'>
                  <button
                    type='button'
                    onClick={() => manejarCambio("tipo", "interno")}
                    className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      formulario.tipo === "interno"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 dark:border-gray-600 hover:border-gray-300 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    <Building2 className='w-5 h-5' />
                    <div className='text-left'>
                      <p className='font-medium'>Producción Propia</p>
                      <p className='text-xs opacity-75'>Lotes de la empresa</p>
                    </div>
                  </button>
                  <button
                    type='button'
                    onClick={() => manejarCambio("tipo", "externo")}
                    className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      formulario.tipo === "externo"
                        ? "border-amber-500 bg-amber-50 text-amber-700"
                        : "border-gray-200 dark:border-gray-600 hover:border-gray-300 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    <Users className='w-5 h-5' />
                    <div className='text-left'>
                      <p className='font-medium'>Proveedor Externo</p>
                      <p className='text-xs opacity-75'>Compra de cosecha</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Nombre y Apellido */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Nombre <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={formulario.nombre || ""}
                    onChange={(e) => manejarCambio("nombre", e.target.value)}
                    className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                    placeholder='Nombre del productor'
                    required
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Apellido
                  </label>
                  <input
                    type='text'
                    value={formulario.apellido || ""}
                    onChange={(e) => manejarCambio("apellido", e.target.value)}
                    className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                    placeholder='Apellido'
                  />
                </div>
              </div>

              {/* Teléfono y Email */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Teléfono
                  </label>
                  <input
                    type='tel'
                    value={formulario.telefono || ""}
                    onChange={(e) => manejarCambio("telefono", e.target.value)}
                    className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                    placeholder='Teléfono de contacto'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Email
                  </label>
                  <input
                    type='email'
                    value={formulario.email || ""}
                    onChange={(e) => manejarCambio("email", e.target.value)}
                    className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                    placeholder='correo@ejemplo.com'
                  />
                </div>
              </div>

              {/* RFC */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  RFC
                </label>
                <input
                  type='text'
                  value={formulario.rfc || ""}
                  onChange={(e) =>
                    manejarCambio("rfc", e.target.value.toUpperCase())
                  }
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  placeholder='RFC del productor'
                  maxLength={13}
                />
              </div>

              {/* Dirección */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Dirección
                </label>
                <input
                  type='text'
                  value={formulario.direccion || ""}
                  onChange={(e) => manejarCambio("direccion", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  placeholder='Dirección completa'
                />
              </div>

              {/* Notas */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Notas
                </label>
                <textarea
                  value={formulario.notas || ""}
                  onChange={(e) => manejarCambio("notas", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none'
                  placeholder='Notas adicionales sobre el productor'
                  rows={3}
                />
              </div>

              {/* Maquila */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4'>
                <label
                  htmlFor='maquila'
                  className='flex items-start gap-3 cursor-pointer'
                >
                  <input
                    type='checkbox'
                    id='maquila'
                    checked={formulario.maquila ?? false}
                    onChange={(e) => manejarCambio("maquila", e.target.checked)}
                    className='mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500'
                    disabled={guardando}
                  />
                  <div>
                    <div className='flex items-center gap-2'>
                      <BadgeCheck className='w-4 h-4 text-blue-600' />
                      <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        Productor de maquila
                      </span>
                    </div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Actívalo si este productor trabaja bajo esquema de
                      maquila.
                    </p>
                  </div>
                </label>
              </div>

              {/* Cultivos que maneja */}
              {cultivosDisponibles.length > 0 && (
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    <div className='flex items-center gap-2'>
                      <Leaf className='w-4 h-4 text-emerald-600' />
                      Cultivos que maneja
                    </div>
                  </label>
                  <div className='grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50/50'>
                    {cultivosDisponibles.map((cultivo) => {
                      const seleccionado = (
                        formulario.cultivoIds || []
                      ).includes(cultivo.id);
                      return (
                        <button
                          key={cultivo.id}
                          type='button'
                          onClick={() => toggleCultivo(cultivo.id)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-sm ${
                            seleccionado
                              ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                              : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center ${
                              seleccionado
                                ? "bg-emerald-500"
                                : "border border-gray-300 dark:border-gray-600"
                            }`}
                          >
                            {seleccionado && (
                              <Check className='w-3 h-3 text-white' />
                            )}
                          </div>
                          <span className='truncate'>{cultivo.nombre}</span>
                        </button>
                      );
                    })}
                  </div>
                  {(formulario.cultivoIds || []).length > 0 && (
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      {(formulario.cultivoIds || []).length} cultivo(s)
                      seleccionado(s)
                    </p>
                  )}
                </div>
              )}

              {/* Temporadas */}
              {temporadasDisponibles.length > 0 && (
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    <div className='flex items-center gap-2'>
                      <Calendar className='w-4 h-4 text-blue-500' />
                      Temporadas asignadas
                    </div>
                  </label>
                  <div className='grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50'>
                    {temporadasDisponibles.map((temporada) => {
                      const seleccionada = (
                        formulario.temporadaIds || []
                      ).includes(temporada.id);
                      return (
                        <button
                          key={temporada.id}
                          type='button'
                          onClick={() => toggleTemporada(temporada.id)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-sm ${
                            seleccionada
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                              : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:border-gray-300 text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                              seleccionada
                                ? "bg-blue-500"
                                : "border border-gray-300 dark:border-gray-600"
                            }`}
                          >
                            {seleccionada && (
                              <Check className='w-3 h-3 text-white' />
                            )}
                          </div>
                          <span className='truncate'>{temporada.nombre}</span>
                        </button>
                      );
                    })}
                  </div>
                  {(formulario.temporadaIds || []).length > 0 && (
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      {(formulario.temporadaIds || []).length} temporada(s)
                      seleccionada(s)
                    </p>
                  )}
                </div>
              )}

              {/* Estado activo */}
              <div className='flex items-center gap-3'>
                <input
                  type='checkbox'
                  id='is_active'
                  checked={formulario.is_active ?? true}
                  onChange={(e) => manejarCambio("is_active", e.target.checked)}
                  className='w-5 h-5 text-blue-600 rounded focus:ring-blue-500'
                  disabled={guardando}
                />
                <label
                  htmlFor='is_active'
                  className='text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Productor activo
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
                className='flex-1 px-4 py-3 bg-linear-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
              >
                {guardando ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    Guardando...
                  </>
                ) : editando ? (
                  "Guardar Cambios"
                ) : (
                  "Crear Productor"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

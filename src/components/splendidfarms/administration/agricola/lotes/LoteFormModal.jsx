import React, { useState, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Grid3X3,
  Loader2,
  Hash,
  User,
  Map,
  ChevronDown,
  ChevronUp,
  Ruler,
  MapPin,
  Edit3,
  MapPinned,
} from "lucide-react";

// Lazy load del componente de mapa para mejor rendimiento
const LoteMapSelector = lazy(() =>
  import("./LoteMapSelector").then((m) => ({ default: m.LoteMapSelector })),
);

/**
 * Modal de Formulario de Lote
 */
export const LoteFormModal = ({
  abierto,
  alCerrar,
  alEnviar,
  formulario,
  setFormulario,
  productores = [],
  zonasCultivo = [],
  editando = false,
  guardando = false,
  numeroLote = null,
}) => {
  const [mostrarMapa, setMostrarMapa] = useState(false);

  const manejarCambio = (campo, valor) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  // Manejar cambios del mapa
  const manejarCambioMapa = (datos) => {
    setFormulario((prev) => ({
      ...prev,
      coordenadas: datos.coordenadas,
      centro_lat: datos.centroLat,
      centro_lng: datos.centroLng,
      superficie_calculada: datos.superficieCalculada,
    }));
  };

  if (!abierto) return null;

  const tieneUbicacion =
    formulario.coordenadas && formulario.coordenadas.length >= 3;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[95vh] ${
            mostrarMapa ? "max-w-4xl" : "max-w-lg"
          }`}
        >
          {/* Header */}
          <div className='flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-amber-500 to-amber-600 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <Grid3X3 className='w-5 h-5 text-white' />
              </div>
              <div>
                <h3 className='text-xl font-semibold text-white'>
                  {editando ? "Editar Lote" : "Nuevo Lote"}
                </h3>
                {editando && numeroLote && (
                  <p className='text-white/80 text-sm flex items-center gap-1'>
                    <Hash className='w-3 h-3' />
                    Lote #{numeroLote}
                  </p>
                )}
              </div>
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
              {/* Número de Lote (solo lectura en edición) */}
              {editando && numeroLote && (
                <div className='p-4 bg-amber-50 rounded-xl border border-amber-200 dark:border-gray-700'>
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-amber-600 rounded-lg'>
                      <Hash className='w-5 h-5 text-white' />
                    </div>
                    <div>
                      <p className='text-sm font-medium text-amber-800'>
                        Número de Lote
                      </p>
                      <p className='text-2xl font-bold text-amber-900'>
                        #{numeroLote}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info para nuevo lote */}
              {!editando && (
                <div className='p-4 bg-blue-50 rounded-xl border border-blue-200 dark:border-gray-700'>
                  <p className='text-sm text-blue-700'>
                    <strong>Nota:</strong> El número de lote se asignará
                    automáticamente. Solo el <strong>productor</strong> y{" "}
                    <strong>nombre</strong> son obligatorios. Los demás datos
                    (superficie, ubicación) pueden agregarse después.
                  </p>
                </div>
              )}

              {/* Productor (requerido) */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  <span className='flex items-center gap-1'>
                    <User className='w-4 h-4' />
                    Productor <span className='text-red-500'>*</span>
                  </span>
                </label>
                <select
                  value={formulario.productor_id || ""}
                  onChange={(e) =>
                    manejarCambio("productor_id", e.target.value)
                  }
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all'
                  required
                >
                  <option value=''>Seleccionar productor...</option>
                  {productores.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.apellido || ""}{" "}
                      {p.tipo ? `(${p.tipo})` : ""}
                    </option>
                  ))}
                </select>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                  Selecciona el productor al que pertenece este lote
                </p>
              </div>

              {/* Zona de Cultivo (opcional) */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  <span className='flex items-center gap-1'>
                    <MapPinned className='w-4 h-4' />
                    Zona de Cultivo
                  </span>
                </label>
                <select
                  value={formulario.zona_cultivo_id || ""}
                  onChange={(e) =>
                    manejarCambio("zona_cultivo_id", e.target.value || null)
                  }
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all'
                >
                  <option value=''>Sin zona asignada</option>
                  {zonasCultivo.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.nombre}
                    </option>
                  ))}
                </select>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                  Zona geográfica donde se ubica el lote (opcional)
                </p>
              </div>

              {/* Nombre del Lote */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre del Lote <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  value={formulario.nombre || ""}
                  onChange={(e) => manejarCambio("nombre", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all'
                  placeholder='Ej: Lote 1, Parcela A, El Rancho'
                  required
                />
              </div>

              {/* Superficie - Solo para lotes sin ubicación de mapa */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-xl p-4'>
                <div className='flex items-center gap-2 mb-3'>
                  <Ruler className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                  <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                    Superficie del Lote
                  </span>
                </div>

                {tieneUbicacion ? (
                  // Superficie calculada del mapa
                  <div className='p-3 bg-green-50 rounded-lg border border-green-200 dark:border-gray-700'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2 text-green-800'>
                        <MapPin className='w-4 h-4' />
                        <span className='font-medium'>Calculada del mapa:</span>
                      </div>
                      <span className='text-lg font-bold text-green-700'>
                        {Number(formulario.superficie_calculada || 0).toFixed(
                          4,
                        )}{" "}
                        ha
                      </span>
                    </div>
                    <p className='text-xs text-green-600 mt-1'>
                      La superficie se calcula automáticamente del polígono
                      dibujado
                    </p>
                  </div>
                ) : (
                  // Superficie manual
                  <div>
                    <input
                      type='number'
                      step='0.01'
                      min='0'
                      value={formulario.superficie || ""}
                      onChange={(e) =>
                        manejarCambio("superficie", e.target.value)
                      }
                      className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all'
                      placeholder='0.00'
                    />
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1'>
                      <Edit3 className='w-3 h-3' />
                      Ingresa la superficie en hectáreas. Si dibujas el lote en
                      el mapa, se calculará automáticamente.
                    </p>
                  </div>
                )}
              </div>

              {/* Tipo de Suelo y Sistema de Riego */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Tipo de Suelo
                  </label>
                  <input
                    type='text'
                    value={formulario.tipo_suelo || ""}
                    onChange={(e) =>
                      manejarCambio("tipo_suelo", e.target.value)
                    }
                    className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all'
                    placeholder='Ej: Arcilloso, Franco'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Sistema de Riego
                  </label>
                  <input
                    type='text'
                    value={formulario.sistema_riego || ""}
                    onChange={(e) =>
                      manejarCambio("sistema_riego", e.target.value)
                    }
                    className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all'
                    placeholder='Ej: Goteo, Aspersión'
                  />
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Descripción
                </label>
                <textarea
                  value={formulario.descripcion || ""}
                  onChange={(e) => manejarCambio("descripcion", e.target.value)}
                  className='w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none'
                  placeholder='Descripción del lote...'
                  rows={3}
                />
              </div>

              {/* Sección de Ubicación en Mapa */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden'>
                <button
                  type='button'
                  onClick={() => setMostrarMapa(!mostrarMapa)}
                  className={`w-full flex items-center justify-between p-4 transition-colors ${
                    mostrarMapa ? "bg-green-50" : "bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100"
                  }`}
                >
                  <div className='flex items-center gap-3'>
                    <div
                      className={`p-2 rounded-lg ${mostrarMapa ? "bg-green-600" : "bg-gray-400"}`}
                    >
                      <Map className='w-5 h-5 text-white' />
                    </div>
                    <div className='text-left'>
                      <p className='font-medium text-gray-900 dark:text-white'>
                        Ubicación en Mapa
                        {tieneUbicacion && (
                          <span className='ml-2 text-green-600 text-sm'>
                            ✓ Definida
                          </span>
                        )}
                      </p>
                      <p className='text-sm text-gray-500 dark:text-gray-400'>
                        {tieneUbicacion
                          ? `${formulario.coordenadas.length} puntos · ${Number(formulario.superficie_calculada || 0).toFixed(2)} ha`
                          : "Dibuja el perímetro del lote en el mapa"}
                      </p>
                    </div>
                  </div>
                  {mostrarMapa ? (
                    <ChevronUp className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                  ) : (
                    <ChevronDown className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                  )}
                </button>

                <AnimatePresence>
                  {mostrarMapa && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='p-4 border-t border-gray-200 dark:border-gray-700'>
                        <Suspense
                          fallback={
                            <div className='h-[400px] bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center'>
                              <Loader2 className='w-8 h-8 text-gray-400 animate-spin' />
                            </div>
                          }
                        >
                          <LoteMapSelector
                            coordenadas={formulario.coordenadas || []}
                            centroLat={formulario.centro_lat}
                            centroLng={formulario.centro_lng}
                            onChange={manejarCambioMapa}
                          />
                        </Suspense>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Estado activo */}
              <div className='flex items-center gap-3'>
                <input
                  type='checkbox'
                  id='is_active'
                  checked={formulario.is_active ?? true}
                  onChange={(e) => manejarCambio("is_active", e.target.checked)}
                  className='w-5 h-5 text-amber-600 rounded focus:ring-amber-500'
                  disabled={guardando}
                />
                <label
                  htmlFor='is_active'
                  className='text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Lote activo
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
                className='flex-1 px-4 py-3 bg-linear-to-r from-amber-600 to-amber-700 text-white rounded-xl hover:from-amber-700 hover:to-amber-800 transition-all font-medium shadow-lg shadow-amber-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
              >
                {guardando ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    Guardando...
                  </>
                ) : editando ? (
                  "Guardar Cambios"
                ) : (
                  "Crear Lote"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

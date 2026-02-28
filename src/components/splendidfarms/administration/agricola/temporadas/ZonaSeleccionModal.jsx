import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Map, Search, AlertCircle, Loader2 } from "lucide-react";

/**
 * Modal para seleccionar y asignar zona de cultivo a temporada
 */
export const ZonaSeleccionModal = ({
  abierto,
  alCerrar,
  alAsignar,
  zonasDisponibles = [],
  zonasYaAsignadas = [],
  cargando = false,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [zonaSeleccionada, setZonaSeleccionada] = useState(null);
  const [superficieAsignada, setSuperficieAsignada] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Filtrar zonas disponibles (excluir ya asignadas)
  const zonasFiltradas = zonasDisponibles
    .filter((zona) => !zonasYaAsignadas.some((z) => z.id === zona.id))
    .filter(
      (zona) =>
        zona.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
        zona.productor?.nombre?.toLowerCase().includes(busqueda.toLowerCase()),
    );

  const manejarSeleccionZona = (zona) => {
    setZonaSeleccionada(zona);
    setSuperficieAsignada(zona.superficieTotal || "");
    setError("");
  };

  const validarSuperficie = (valor) => {
    const num = parseFloat(valor);
    if (isNaN(num) || num <= 0) {
      setError("La superficie debe ser mayor a 0");
      return false;
    }
    if (
      zonaSeleccionada &&
      num > parseFloat(zonaSeleccionada.superficieTotal)
    ) {
      setError(
        `La superficie no puede exceder ${zonaSeleccionada.superficieTotal} ha`,
      );
      return false;
    }
    setError("");
    return true;
  };

  const manejarCambioSuperficie = (valor) => {
    setSuperficieAsignada(valor);
    if (valor) {
      validarSuperficie(valor);
    } else {
      setError("");
    }
  };

  const manejarEnviar = async (e) => {
    e.preventDefault();
    if (!zonaSeleccionada || !superficieAsignada || guardando) return;

    if (!validarSuperficie(superficieAsignada)) return;

    setGuardando(true);
    try {
      await alAsignar(
        zonaSeleccionada.id,
        parseFloat(superficieAsignada),
        notas,
      );
      limpiarFormulario();
    } finally {
      setGuardando(false);
    }
  };

  const limpiarFormulario = () => {
    setZonaSeleccionada(null);
    setSuperficieAsignada("");
    setNotas("");
    setBusqueda("");
    setError("");
  };

  useEffect(() => {
    if (!abierto) {
      limpiarFormulario();
    }
  }, [abierto]);

  if (!abierto) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Header */}
          <div className='flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-green-500 to-green-600 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <Map className='w-5 h-5 text-white' />
              </div>
              <h3 className='text-xl font-semibold text-white'>
                Asignar Zona de Cultivo a Temporada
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
            onSubmit={manejarEnviar}
            className='flex flex-col flex-1 overflow-hidden'
          >
            <div className='p-6 space-y-5 overflow-y-auto flex-1'>
              {/* Búsqueda */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Buscar Zona de Cultivo
                </label>
                <div className='relative'>
                  <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                  <input
                    type='text'
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder='Buscar por nombre o productor...'
                    className='w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all'
                  />
                </div>
              </div>

              {/* Lista de Zonas */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Seleccionar Zona <span className='text-red-500'>*</span>
                </label>
                <div className='max-h-64 overflow-y-auto space-y-2 border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-700/50'>
                  {zonasFiltradas.length === 0 ? (
                    <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
                      {busqueda
                        ? "No se encontraron zonas"
                        : "Todas las zonas ya están asignadas"}
                    </div>
                  ) : (
                    zonasFiltradas.map((zona) => (
                      <motion.button
                        key={zona.id}
                        type='button'
                        onClick={() => manejarSeleccionZona(zona)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                          zonaSeleccionada?.id === zona.id
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500"
                        }`}
                      >
                        <div className='flex items-start justify-between'>
                          <div className='flex-1'>
                            <p className='font-medium text-gray-900 dark:text-white mb-1'>
                              {zona.nombre}
                            </p>
                            <div className='space-y-1'>
                              {zona.productor && (
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  👤 {zona.productor.nombre}
                                </p>
                              )}
                              <p className='text-sm text-gray-600 dark:text-gray-400'>
                                📏 Superficie total:{" "}
                                <span className='font-medium'>
                                  {zona.superficieTotal} ha
                                </span>
                              </p>
                              {zona.ubicacion && (
                                <p className='text-sm text-gray-500 dark:text-gray-400'>
                                  📍 {zona.ubicacion}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    ))
                  )}
                </div>
              </div>

              {/* Superficie Asignada */}
              {zonaSeleccionada && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className='space-y-4'
                >
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Superficie a Asignar (hectáreas){" "}
                      <span className='text-red-500'>*</span>
                    </label>
                    <div className='relative'>
                      <input
                        type='number'
                        step='0.01'
                        min='0.01'
                        max={zonaSeleccionada.superficieTotal}
                        value={superficieAsignada}
                        onChange={(e) =>
                          manejarCambioSuperficie(e.target.value)
                        }
                        placeholder='0.00'
                        className={`w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border rounded-xl focus:ring-2 focus:border-transparent outline-none transition-all ${
                          error
                            ? "border-red-300 focus:ring-red-500"
                            : "border-gray-200 dark:border-gray-700 focus:ring-green-500"
                        }`}
                      />
                      <span className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm'>
                        ha
                      </span>
                    </div>
                    {error && (
                      <div className='flex items-center gap-2 mt-2 text-red-600 text-sm'>
                        <AlertCircle className='w-4 h-4' />
                        {error}
                      </div>
                    )}
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-2'>
                      Superficie total disponible:{" "}
                      <span className='font-medium'>
                        {zonaSeleccionada.superficieTotal} ha
                      </span>
                    </p>
                  </div>

                  {/* Notas */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Notas (Opcional)
                    </label>
                    <textarea
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                      rows={3}
                      placeholder='Ej: Zona prioritaria, primer año...'
                      className='w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none'
                    />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Botones - Fijos al final */}
            <div className='flex gap-3 p-6 pt-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50/50 shrink-0'>
              <button
                type='button'
                onClick={alCerrar}
                disabled={guardando}
                className='flex-1 px-4 py-2.5 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors border border-gray-200 dark:border-gray-700 disabled:opacity-50'
              >
                Cancelar
              </button>
              <button
                type='submit'
                disabled={
                  !zonaSeleccionada ||
                  !superficieAsignada ||
                  error ||
                  cargando ||
                  guardando
                }
                className='flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/25 flex items-center justify-center gap-2'
              >
                {guardando ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    Asignando...
                  </>
                ) : (
                  "Asignar Zona"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

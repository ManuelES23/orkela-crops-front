import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Search, Building2, Users, Leaf, Loader2 } from "lucide-react";

/**
 * Modal para seleccionar y asignar productor a temporada
 * Filtra productores por cultivo de la temporada
 */
export const ProductorSeleccionModal = ({
  abierto,
  alCerrar,
  alAsignar,
  productoresDisponibles = [],
  productoresYaAsignados = [],
  cultivoId = null, // ID del cultivo de la temporada para filtrar
  cargando = false,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [productorSeleccionado, setProductorSeleccionado] = useState(null);
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Filtrar productores disponibles:
  // 1. Excluir ya asignados
  // 2. Filtrar por cultivo de la temporada (si el productor tiene cultivos asignados)
  const productoresFiltrados = productoresDisponibles
    .filter((prod) => !productoresYaAsignados.some((p) => p.id === prod.id))
    .filter((prod) => {
      // Si hay cultivoId, filtrar solo productores que manejen ese cultivo
      if (cultivoId && prod.cultivos && prod.cultivos.length > 0) {
        return prod.cultivos.some((c) => c.id === parseInt(cultivoId));
      }
      // Si el productor no tiene cultivos asignados, no mostrarlo si hay filtro
      if (cultivoId && (!prod.cultivos || prod.cultivos.length === 0)) {
        return false;
      }
      return true;
    })
    .filter(
      (prod) =>
        prod.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
        prod.ubicacion?.toLowerCase().includes(busqueda.toLowerCase()),
    );

  const manejarEnviar = async (e) => {
    e.preventDefault();
    if (!productorSeleccionado || guardando) return;

    setGuardando(true);
    try {
      await alAsignar(productorSeleccionado.id, notas);
      limpiarFormulario();
    } finally {
      setGuardando(false);
    }
  };

  const limpiarFormulario = () => {
    setProductorSeleccionado(null);
    setNotas("");
    setBusqueda("");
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
          <div className='flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-blue-500 to-blue-600 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <User className='w-5 h-5 text-white' />
              </div>
              <h3 className='text-xl font-semibold text-white'>
                Asignar Productor a Temporada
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
                  Buscar Productor
                </label>
                <div className='relative'>
                  <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                  <input
                    type='text'
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder='Buscar por nombre o ubicación...'
                    className='w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all'
                  />
                </div>
              </div>

              {/* Lista de Productores */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Seleccionar Productor <span className='text-red-500'>*</span>
                  {cultivoId && (
                    <span className='ml-2 text-xs text-emerald-600 font-normal'>
                      (Filtrado por cultivo de la temporada)
                    </span>
                  )}
                </label>
                <div className='max-h-64 overflow-y-auto space-y-2 border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-700/50'>
                  {productoresFiltrados.length === 0 ? (
                    <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
                      {busqueda
                        ? "No se encontraron productores"
                        : cultivoId
                          ? "No hay productores que manejen el cultivo de esta temporada"
                          : "Todos los productores ya están asignados"}
                    </div>
                  ) : (
                    productoresFiltrados.map((productor) => (
                      <motion.button
                        key={productor.id}
                        type='button'
                        onClick={() => setProductorSeleccionado(productor)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                          productorSeleccionado?.id === productor.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500"
                        }`}
                      >
                        <div className='flex items-start justify-between'>
                          <div className='flex-1'>
                            <div className='flex items-center gap-2 mb-1'>
                              <p className='font-medium text-gray-900 dark:text-white'>
                                {productor.nombre} {productor.apellido}
                              </p>
                              {productor.tipo === "interno" ? (
                                <span className='inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium'>
                                  <Building2 className='w-3 h-3' />
                                  Interno
                                </span>
                              ) : (
                                <span className='inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium'>
                                  <Users className='w-3 h-3' />
                                  Externo
                                </span>
                              )}
                            </div>
                            {productor.telefono && (
                              <p className='text-sm text-gray-500 dark:text-gray-400'>
                                📞 {productor.telefono}
                              </p>
                            )}
                            {/* Cultivos que maneja */}
                            {productor.cultivos &&
                              productor.cultivos.length > 0 && (
                                <div className='flex flex-wrap items-center gap-1 mt-2'>
                                  <Leaf className='w-3 h-3 text-emerald-500' />
                                  {productor.cultivos.map((cultivo) => (
                                    <span
                                      key={cultivo.id}
                                      className={`px-2 py-0.5 text-xs rounded-full border ${
                                        parseInt(cultivoId) === cultivo.id
                                          ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                                          : "bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700"
                                      }`}
                                    >
                                      {cultivo.nombre}
                                    </span>
                                  ))}
                                </div>
                              )}
                          </div>
                        </div>
                      </motion.button>
                    ))
                  )}
                </div>
              </div>

              {/* Notas */}
              {productorSeleccionado && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Notas (Opcional)
                  </label>
                  <textarea
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    rows={3}
                    placeholder='Ej: Contrato renovado, nueva alianza...'
                    className='w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none'
                  />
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
                disabled={!productorSeleccionado || cargando || guardando}
                className='flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2'
              >
                {guardando ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    Asignando...
                  </>
                ) : (
                  "Asignar Productor"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  MapPin,
  Leaf,
  ChevronRight,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Tractor,
  History,
  Sprout,
} from "lucide-react";
import { useTemporadasOA } from "../../../hooks/splendidfarms/operacion-agricola/useTemporadasOA";
import { useTemporadaOA } from "../../../contexts/TemporadaOAContext";

/**
 * TemporadaSelectorOA
 *
 * Modal que se muestra obligatoriamente al entrar a Operación Agrícola.
 * No se puede cerrar sin elegir temporada. Tabs: Activas / Pasadas.
 */
const TemporadaSelectorOA = () => {
  const { temporadas, loading, error, refresh } = useTemporadasOA();
  const { seleccionarTemporada } = useTemporadaOA();
  const [searchTerm, setSearchTerm] = useState("");
  const [tab, setTab] = useState("activas"); // "activas" | "pasadas"

  const temporadasActivas = useMemo(
    () => temporadas.filter((t) => t.estado === "abierta"),
    [temporadas],
  );

  const temporadasPasadas = useMemo(
    () => temporadas.filter((t) => t.estado === "cerrada"),
    [temporadas],
  );

  const currentList = tab === "activas" ? temporadasActivas : temporadasPasadas;

  const filteredTemporadas = currentList.filter((t) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      t.nombre?.toLowerCase().includes(term) ||
      t.folioTemporada?.toLowerCase().includes(term) ||
      t.locacion?.toLowerCase().includes(term)
    );
  });

  const handleSelect = (temporada) => {
    seleccionarTemporada(temporada);
  };

  return (
    <AnimatePresence>
      {/* Backdrop - no se puede cerrar dando click */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className='fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4'
      >
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700'
        >
          {/* Header */}
          <div className='px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700'>
            <div className='flex items-center gap-3 mb-4'>
              <div className='w-11 h-11 bg-gradient-to-br from-lime-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-lime-500/25'>
                <Tractor className='w-5 h-5 text-white' />
              </div>
              <div>
                <h2 className='text-xl font-bold text-gray-900 dark:text-white'>
                  Selecciona una Temporada
                </h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  Todos los datos se cargarán según la temporada elegida
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className='flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1'>
              <button
                onClick={() => setTab("activas")}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  tab === "activas"
                    ? "bg-white dark:bg-gray-600 text-lime-700 dark:text-lime-400 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <Sprout className='w-4 h-4' />
                Activas
                {temporadasActivas.length > 0 && (
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full ${
                      tab === "activas"
                        ? "bg-lime-100 text-lime-700 dark:bg-lime-900/40 dark:text-lime-400"
                        : "bg-gray-200 text-gray-500 dark:bg-gray-600 dark:text-gray-400"
                    }`}
                  >
                    {temporadasActivas.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setTab("pasadas")}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  tab === "pasadas"
                    ? "bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-200 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <History className='w-4 h-4' />
                Pasadas
                {temporadasPasadas.length > 0 && (
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full ${
                      tab === "pasadas"
                        ? "bg-gray-200 text-gray-600 dark:bg-gray-500 dark:text-gray-200"
                        : "bg-gray-200 text-gray-500 dark:bg-gray-600 dark:text-gray-400"
                    }`}
                  >
                    {temporadasPasadas.length}
                  </span>
                )}
              </button>
            </div>

            {/* Buscador */}
            {currentList.length > 3 && (
              <div className='relative mt-3'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                <input
                  type='text'
                  placeholder='Buscar temporada...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent text-sm transition-all'
                />
              </div>
            )}
          </div>

          {/* Content */}
          <div className='flex-1 overflow-y-auto px-6 py-4'>
            {loading ? (
              <div className='flex items-center justify-center py-16'>
                <div className='text-center'>
                  <Loader2 className='w-10 h-10 animate-spin text-lime-600 mx-auto mb-3' />
                  <p className='text-gray-500 dark:text-gray-400 text-sm'>
                    Cargando temporadas...
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className='flex items-center justify-center py-16'>
                <div className='text-center'>
                  <XCircle className='w-12 h-12 text-red-400 mx-auto mb-3' />
                  <p className='text-gray-800 dark:text-white font-medium mb-1'>
                    Error al cargar
                  </p>
                  <p className='text-gray-500 dark:text-gray-400 text-sm mb-4'>
                    {error}
                  </p>
                  <button
                    onClick={refresh}
                    className='px-4 py-2 bg-lime-600 text-white rounded-lg hover:bg-lime-700 text-sm transition-colors'
                  >
                    Reintentar
                  </button>
                </div>
              </div>
            ) : filteredTemporadas.length === 0 ? (
              <div className='flex items-center justify-center py-16'>
                <div className='text-center'>
                  <Calendar className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
                  <p className='text-gray-700 dark:text-gray-300 font-medium mb-1'>
                    {currentList.length === 0
                      ? tab === "activas"
                        ? "No hay temporadas activas"
                        : "No hay temporadas pasadas"
                      : "Sin resultados"}
                  </p>
                  <p className='text-gray-500 dark:text-gray-400 text-sm'>
                    {currentList.length === 0
                      ? "Crea una temporada desde Administración"
                      : "Intenta con otro término de búsqueda"}
                  </p>
                </div>
              </div>
            ) : (
              <div className='space-y-2'>
                {filteredTemporadas.map((temporada, index) => (
                  <motion.button
                    key={temporada.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ x: 4, transition: { duration: 0.15 } }}
                    onClick={() => handleSelect(temporada)}
                    className='w-full bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 hover:bg-lime-50 dark:hover:bg-lime-900/20 hover:ring-2 hover:ring-lime-400/50 transition-all text-left group'
                  >
                    <div className='flex items-center gap-3'>
                      {/* Icono estado */}
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          temporada.estado === "abierta"
                            ? "bg-green-100 dark:bg-green-900/30"
                            : "bg-gray-200 dark:bg-gray-600"
                        }`}
                      >
                        {temporada.estado === "abierta" ? (
                          <CheckCircle2 className='w-5 h-5 text-green-600 dark:text-green-400' />
                        ) : (
                          <Clock className='w-5 h-5 text-gray-400' />
                        )}
                      </div>

                      {/* Info */}
                      <div className='flex-1 min-w-0'>
                        <div className='flex items-center gap-2'>
                          <h4 className='font-semibold text-gray-900 dark:text-white truncate group-hover:text-lime-700 dark:group-hover:text-lime-400 transition-colors'>
                            {temporada.nombre}
                          </h4>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${
                              temporada.estado === "abierta"
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-gray-200 text-gray-500 dark:bg-gray-600 dark:text-gray-400"
                            }`}
                          >
                            {temporada.estado === "abierta"
                              ? "Abierta"
                              : "Cerrada"}
                          </span>
                        </div>
                        <div className='flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                          {temporada.cultivo && (
                            <span className='flex items-center gap-1'>
                              <Leaf className='w-3 h-3' />
                              {temporada.cultivo.nombre}
                            </span>
                          )}
                          {temporada.locacion && (
                            <span className='flex items-center gap-1'>
                              <MapPin className='w-3 h-3' />
                              {temporada.locacion}
                            </span>
                          )}
                          <span className='flex items-center gap-1'>
                            <Calendar className='w-3 h-3' />
                            {temporada.añoInicio}
                            {temporada.añoFin &&
                              temporada.añoFin !== temporada.añoInicio &&
                              ` - ${temporada.añoFin}`}
                          </span>
                          {temporada.folioTemporada && (
                            <span className='text-gray-400 dark:text-gray-500'>
                              #{temporada.folioTemporada}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Arrow */}
                      <ChevronRight className='w-4 h-4 text-gray-300 group-hover:text-lime-500 group-hover:translate-x-1 transition-all flex-shrink-0' />
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Footer hint */}
          <div className='px-6 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
            <p className='text-xs text-gray-400 dark:text-gray-500 text-center'>
              Todos los módulos y registros estarán vinculados a la temporada
              seleccionada
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TemporadaSelectorOA;

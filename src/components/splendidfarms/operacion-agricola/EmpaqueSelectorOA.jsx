import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  MapPin,
  ChevronRight,
  Search,
  Loader2,
  XCircle,
  Factory,
  ArrowLeft,
} from "lucide-react";
import { useEntidadesEmpaque } from "../../../hooks/splendidfarms/operacion-agricola/cosecha/useEntidadesEmpaque";
import { useEmpaqueOA } from "../../../contexts/EmpaqueOAContext";
import { useTemporadaOA } from "../../../contexts/TemporadaOAContext";

/**
 * EmpaqueSelectorOA
 *
 * Modal que se muestra obligatoriamente al entrar al módulo Empaque.
 * El usuario debe seleccionar la planta de empaque para cargar datos.
 */
const EmpaqueSelectorOA = () => {
  const { temporadaActiva, limpiarTemporada } = useTemporadaOA();
  // La temporada devuelve cultivo como objeto { id, nombre }, no como cultivo_id
  const cultivoId = temporadaActiva?.cultivo?.id ?? null;
  const { entidades, todasEntidades, loading } = useEntidadesEmpaque(cultivoId);
  const { seleccionarEmpaque } = useEmpaqueOA();

  // Sin empaques disponibles para el cultivo actual (y ya terminó de cargar)
  const sinEmpaques = !loading && entidades.length === 0 && cultivoId;
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = useMemo(() => {
    if (!searchTerm) return entidades;
    const term = searchTerm.toLowerCase();
    return entidades.filter(
      (e) =>
        e.name?.toLowerCase().includes(term) ||
        e.code?.toLowerCase().includes(term),
    );
  }, [entidades, searchTerm]);

  const handleSelect = (entidad) => {
    seleccionarEmpaque(entidad);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className='fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4'
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[75vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700'
        >
          {/* Header */}
          <div className='px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700'>
            <div className='flex items-center gap-3 mb-4'>
              <div className='w-11 h-11 bg-linear-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25'>
                <Factory className='w-5 h-5 text-white' />
              </div>
              <div>
                <h2 className='text-xl font-bold text-gray-900 dark:text-white'>
                  Selecciona un Empaque
                </h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  Los datos se cargarán según la planta seleccionada
                </p>
              </div>
            </div>

            {entidades.length > 3 && (
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                <input
                  type='text'
                  placeholder='Buscar empaque...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition-all'
                />
              </div>
            )}
          </div>

          {/* Content */}
          <div className='flex-1 overflow-y-auto px-6 py-4'>
            {loading ? (
              <div className='flex items-center justify-center py-16'>
                <div className='text-center'>
                  <Loader2 className='w-10 h-10 animate-spin text-indigo-600 mx-auto mb-3' />
                  <p className='text-gray-500 dark:text-gray-400 text-sm'>
                    Cargando empaques...
                  </p>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className='flex items-center justify-center py-16'>
                <div className='text-center'>
                  <XCircle className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
                  <p className='text-gray-700 dark:text-gray-300 font-medium mb-1'>
                    {entidades.length === 0
                      ? cultivoId
                        ? "Sin empaques para este cultivo"
                        : "No hay empaques registrados"
                      : "Sin resultados"}
                  </p>
                  <p className='text-gray-500 dark:text-gray-400 text-sm'>
                    {entidades.length === 0
                      ? cultivoId
                        ? "Ninguna planta de empaque tiene asignado el cultivo de esta temporada. Verifica la configuración en Administración → Entidades."
                        : "Crea entidades de tipo EMPAQUE en Administración"
                      : "Intenta con otro término de búsqueda"}
                  </p>
                </div>
              </div>
            ) : (
              <div className='space-y-2'>
                {filtered.map((entidad, index) => (
                  <motion.button
                    key={entidad.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ x: 4, transition: { duration: 0.15 } }}
                    onClick={() => handleSelect(entidad)}
                    className='w-full bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:ring-2 hover:ring-indigo-400/50 transition-all text-left group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-indigo-100 dark:bg-indigo-900/30'>
                        <Package className='w-5 h-5 text-indigo-600 dark:text-indigo-400' />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <h4 className='font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors'>
                          {entidad.name}
                        </h4>
                        <div className='flex items-center gap-x-3 text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                          {entidad.code && (
                            <span className='font-mono'>{entidad.code}</span>
                          )}
                          {entidad.address && (
                            <span className='flex items-center gap-1'>
                              <MapPin className='w-3 h-3' />
                              {entidad.address}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className='w-4 h-4 text-gray-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all shrink-0' />
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className='px-6 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
            {sinEmpaques ? (
              <button
                onClick={limpiarTemporada}
                className='w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors'
              >
                <ArrowLeft className='w-4 h-4' />
                Cambiar temporada
              </button>
            ) : (
              <p className='text-xs text-gray-400 dark:text-gray-500 text-center'>
                Todos los registros estarán vinculados al empaque seleccionado
              </p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EmpaqueSelectorOA;

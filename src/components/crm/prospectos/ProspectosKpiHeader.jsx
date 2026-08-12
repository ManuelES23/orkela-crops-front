import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Users,
  Sparkles,
  TrendingUp,
  UserX,
} from "lucide-react";

/**
 * ProspectosKpiHeader
 * Franja de 4 indicadores del pipeline de prospectos, colapsable.
 */
export const ProspectosKpiHeader = ({ kpis }) => {
  const [colapsado, setColapsado] = useState(false);

  const tarjetas = [
    { label: "Activos", valor: kpis.activos, icon: Users },
    { label: "Nuevos / semana", valor: kpis.nuevosSemana, icon: Sparkles },
    { label: "% Conversión", valor: `${kpis.tasaConversion}%`, icon: TrendingUp },
    { label: "Sin contactar", valor: kpis.sinContactar, icon: UserX },
  ];

  return (
    <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden'>
      <button
        type='button'
        onClick={() => setColapsado((prev) => !prev)}
        className='w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
      >
        Resumen (esta página)
        {colapsado ? (
          <ChevronDown className='w-4 h-4' />
        ) : (
          <ChevronUp className='w-4 h-4' />
        )}
      </button>

      <AnimatePresence initial={false}>
        {!colapsado && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='overflow-hidden'
          >
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 pt-0'>
              {tarjetas.map(({ label, valor, icon: Icon }) => (
                <div
                  key={label}
                  className='rounded-lg border border-gray-200 dark:border-gray-700 p-3 flex items-center gap-3'
                >
                  <div className='p-2 rounded-lg bg-linear-to-br from-crm-start to-crm-end shrink-0'>
                    <Icon className='w-4 h-4 text-white' />
                  </div>
                  <div className='min-w-0'>
                    <p className='text-lg font-bold text-gray-900 dark:text-white leading-tight'>
                      {valor}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProspectosKpiHeader;

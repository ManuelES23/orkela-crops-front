import React from "react";
import { motion } from "framer-motion";
import { Building2, ArrowRight } from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";

/**
 * Card para selección de empresa
 */
const EnterpriseCard = ({ enterprise, onSelect, isSelected, index }) => {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      onClick={() => onSelect(enterprise)}
      className={`group cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 relative ${
        isSelected
          ? "shadow-2xl ring-4 ring-blue-400 ring-opacity-50"
          : "shadow-lg hover:shadow-2xl"
      }`}
    >
      {/* Barra lateral de acción - aparece en hover en toda la tarjeta */}
      <div className='absolute right-0 top-0 bottom-0 w-20 bg-linear-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center opacity-0 group-hover:opacity-100 z-30 rounded-r-2xl transition-all duration-500 translate-x-full group-hover:translate-x-0 shadow-2xl'>
        {/* Línea decorativa vertical */}
        <div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-16 bg-linear-to-b from-transparent via-white/40 to-transparent rounded-full' />

        {/* Contenedor de la flecha con efecto de pulso */}
        <motion.div
          className='relative'
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Círculo de fondo con animación */}
          <motion.div
            className='absolute inset-0 bg-white/10 rounded-full blur-md'
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Flecha con movimiento */}
          <motion.div
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className='relative z-10'
          >
            <ArrowRight
              className='w-8 h-8 text-white drop-shadow-lg'
              strokeWidth={2.5}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Sección azul - Header */}
      <div className='bg-blue-600 p-8 pr-2 relative overflow-hidden rounded-t-2xl min-h-[120px] flex items-center'>
        {/* Patrón decorativo sutil */}
        <div className='absolute inset-0 bg-blue-700 opacity-0 group-hover:opacity-10 transition-opacity duration-300' />

        <div className='relative z-10 w-full pl-36 pr-4'>
          <div className='flex items-center justify-between'>
            {/* Título */}
            <div className='flex-1'>
              <h3 className='text-2xl font-bold text-white group-hover:translate-x-1 transition-transform duration-300 line-clamp-2 leading-tight'>
                {enterprise.name}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Logo Grande - Protagonista centrado entre secciones */}
      <div className='absolute left-1 top-1/2 transform -translate-y-1/2 z-10'>
        <motion.div
          className='relative'
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className='w-50 h-50 rounded-2xl flex items-center justify-center p-5'>
            {enterprise.logo ? (
              <img
                src={enterprise.logo}
                alt={enterprise.name}
                className='w-full h-full object-contain'
              />
            ) : (
              <DynamicIcon
                name={enterprise.icon || "Building2"}
                className='w-16 h-16 text-white'
              />
            )}
          </div>
        </motion.div>
      </div>

      {/* Sección blanca - Body */}
      <div className='bg-white p-6 pl-44 rounded-b-2xl min-h-[100px]'>
        {enterprise.description && (
          <p className='text-sm text-gray-600 line-clamp-3 leading-relaxed'>
            {enterprise.description}
          </p>
        )}

        {/* Footer */}
        {enterprise.is_active && (
          <div className='flex items-center gap-2 mt-4 pt-4 border-t border-gray-100'>
            <div className='flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-green-50 text-green-700 rounded-lg border border-green-200'>
              <div className='w-2 h-2 bg-green-500 rounded-full' />
              Activo
            </div>
          </div>
        )}
      </div>
    </motion.button>
  );
};

export default EnterpriseCard;

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, FolderKanban } from "lucide-react";
import { DynamicIcon, Badge } from "../sistema";

/**
 * Card para selección de aplicación
 */
const ApplicationCard = ({ application, onSelect, isSelected, index }) => {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      onClick={() => onSelect(application)}
      className={`group cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 relative ${
        isSelected
          ? "shadow-2xl ring-4 ring-blue-400 ring-opacity-50"
          : "shadow-lg hover:shadow-2xl"
      }`}
    >
      {/* Barra lateral de acción - aparece en hover */}
      <div className='absolute right-0 top-0 bottom-0 w-14 sm:w-16 bg-blue-900/30 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 z-30 rounded-r-2xl transition-all duration-300 translate-x-full group-hover:translate-x-0 border-l border-blue-400/20'>
        <motion.div
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowRight
            className='w-5 h-5 sm:w-6 sm:h-6 text-white'
            strokeWidth={2}
          />
        </motion.div>
      </div>

      {/* Sección azul - Header */}
      <div className='bg-blue-600 p-4 sm:p-5 md:p-6 pr-2 relative overflow-hidden rounded-t-2xl h-20 sm:h-24 md:h-28 flex items-center'>
        <div className='absolute inset-0 bg-blue-700 opacity-0 group-hover:opacity-10 transition-opacity duration-300' />

        <div className='relative z-10 w-full pl-20 sm:pl-28 md:pl-36 pr-4 sm:pr-6 md:pr-8'>
          <div className='flex items-center justify-between'>
            <div className='flex-1 min-w-0'>
              <h3 className='text-base sm:text-lg md:text-xl font-bold text-white group-hover:translate-x-1 transition-transform duration-300 line-clamp-2 leading-tight wrap-break-word'>
                {application.name}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Icono Grande - Protagonista centrado entre secciones */}
      <div className='absolute left-2 sm:left-3 md:left-4 top-1/2 transform -translate-y-1/2 z-10'>
        <motion.div
          className='relative'
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className='w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-xl sm:rounded-2xl flex items-center justify-center p-2 sm:p-3 md:p-4 bg-white dark:bg-gray-800 shadow-2xl'>
            {application.icon ? (
              <DynamicIcon
                name={application.icon}
                className='w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-16 lg:h-16 text-blue-600'
              />
            ) : (
              <FolderKanban className='w-8 h-8 sm:w-12 sm:h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 text-blue-600' />
            )}
          </div>
        </motion.div>
      </div>

      {/* Sección blanca - Body */}
      <div className='bg-white dark:bg-gray-800 p-4 sm:p-5 md:p-6 pl-20 sm:pl-24 md:pl-32 pr-4 sm:pr-6 md:pr-8 rounded-b-2xl h-28 sm:h-32 md:h-36 flex flex-col justify-between'>
        <div className='flex-1 overflow-hidden'>
          {application.description && (
            <p className='text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed'>
              {application.description}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className='flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700 mt-2'>
          <div className='flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-800'>
            {application.slug}
          </div>
          {application.isActive !== false ? (
            <div className='flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg border border-green-200 dark:border-green-800'>
              <div className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full' />
              Activa
            </div>
          ) : (
            <div className='flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg border border-red-200 dark:border-red-800'>
              <div className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full' />
              Inactiva
            </div>
          )}
        </div>
      </div>
    </motion.button>
  );
};

export default ApplicationCard;

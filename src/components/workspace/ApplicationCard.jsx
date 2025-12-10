import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, FolderKanban } from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";
import Badge from "../common/Badge";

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
      <div className='absolute right-0 top-0 bottom-0 w-12 sm:w-16 md:w-20 bg-linear-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center opacity-0 group-hover:opacity-100 z-30 rounded-r-2xl transition-all duration-500 translate-x-full group-hover:translate-x-0 shadow-2xl'>
        <div className='absolute left-0 top-1/2 -translate-y-1/2 w-0.5 sm:w-1 h-12 sm:h-16 bg-linear-to-b from-transparent via-white/40 to-transparent rounded-full' />

        <motion.div
          className='relative'
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div
            className='absolute inset-0 bg-white/10 rounded-full blur-md'
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className='relative z-10'
          >
            <ArrowRight
              className='w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white drop-shadow-lg'
              strokeWidth={2.5}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Sección azul - Header */}
      <div className='bg-blue-600 p-5 sm:p-7 md:p-10 pr-2 relative overflow-hidden rounded-t-2xl min-h-24 sm:min-h-[110px] md:min-h-[130px] flex items-center'>
        <div className='absolute inset-0 bg-blue-700 opacity-0 group-hover:opacity-10 transition-opacity duration-300' />

        <div className='relative z-10 w-full pl-24 sm:pl-32 md:pl-40 lg:pl-44 pr-6 sm:pr-8 md:pr-10'>
          <div className='flex items-center justify-between'>
            <div className='flex-1 min-w-0'>
              <h3 className='text-lg sm:text-xl md:text-2xl font-bold text-white group-hover:translate-x-1 transition-transform duration-300 line-clamp-2 leading-tight wrap-break-word'>
                {application.name}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Icono Grande - Protagonista centrado entre secciones */}
      <div className='absolute left-1 sm:left-2 md:left-4 lg:left-6 top-1/2 transform -translate-y-1/2 z-10'>
        <motion.div
          className='relative'
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className='w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-xl sm:rounded-2xl flex items-center justify-center p-3 sm:p-4 md:p-5 bg-white shadow-2xl'>
            {application.icon ? (
              <DynamicIcon
                name={application.icon}
                className='w-10 h-10 sm:w-14 sm:h-14 md:w-18 md:h-18 lg:w-22 lg:h-22 text-blue-600'
              />
            ) : (
              <FolderKanban className='w-8 h-8 sm:w-12 sm:h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 text-blue-600' />
            )}
          </div>
        </motion.div>
      </div>

      {/* Sección blanca - Body */}
      <div className='bg-white p-5 sm:p-6 md:p-7 pl-24 sm:pl-32 md:pl-40 lg:pl-44 pr-6 sm:pr-8 md:pr-10 rounded-b-2xl min-h-24 sm:min-h-[100px] md:min-h-[110px]'>
        {application.description && (
          <p className='text-xs sm:text-sm text-gray-600 line-clamp-2 sm:line-clamp-3 leading-relaxed'>
            {application.description}
          </p>
        )}

        {/* Footer */}
        <div className='flex flex-wrap items-center gap-2 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100'>
          <div className='flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold bg-blue-50 text-blue-700 rounded-lg border border-blue-200'>
            {application.slug}
          </div>
          {application.is_active ? (
            <div className='flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold bg-green-50 text-green-700 rounded-lg border border-green-200'>
              <div className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full' />
              Activa
            </div>
          ) : (
            <div className='flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold bg-red-50 text-red-700 rounded-lg border border-red-200'>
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

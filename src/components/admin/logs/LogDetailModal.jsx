import React from "react";
import { X, User, Calendar, Globe, Monitor, FileText } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Modal para mostrar el detalle completo de un log
 */
export const LogDetailModal = ({ abierto, alCerrar, log }) => {
  if (!log) return null;

  const formatearJSON = (obj) => {
    if (!obj || Object.keys(obj).length === 0) {
      return <span className='text-gray-500 dark:text-gray-400 italic'>Sin cambios</span>;
    }

    return (
      <div className='bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 space-y-1'>
        {Object.entries(obj).map(([key, value]) => (
          <div key={key} className='flex gap-2'>
            <span className='font-medium text-gray-700 dark:text-gray-300'>{key}:</span>
            <span className='text-gray-600 dark:text-gray-400'>
              {typeof value === "object"
                ? JSON.stringify(value)
                : String(value)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {abierto && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={alCerrar}
            className='absolute inset-0 bg-black/50'
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className='relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden'
          >
            {/* Header */}
            <div className='bg-linear-to-r from-brand-500 to-brand-600 px-6 py-4 flex items-center justify-between'>
              <h2 className='font-display text-xl font-bold text-white flex items-center gap-2'>
                <FileText className='w-6 h-6' />
                Detalle del Registro
              </h2>
              <button
                onClick={alCerrar}
                className='text-white hover:bg-white/20 rounded-lg p-2 transition-colors'
              >
                <X className='w-5 h-5' />
              </button>
            </div>

            {/* Body */}
            <div className='p-6 overflow-y-auto max-h-[calc(90vh-8rem)] space-y-6'>
              {/* Información General */}
              <div>
                <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                  Información General
                </h3>
                <div className='grid grid-cols-2 gap-4'>
                  <div className='flex items-start gap-3'>
                    <User className='w-5 h-5 text-gray-400 mt-0.5' />
                    <div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>Usuario</p>
                      <p className='text-sm font-medium text-gray-900 dark:text-white'>
                        {log.user?.name || "Sistema"}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        {log.user?.email || "-"}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-start gap-3'>
                    <Calendar className='w-5 h-5 text-gray-400 mt-0.5' />
                    <div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>Fecha y Hora</p>
                      <p className='text-sm font-medium text-gray-900 dark:text-white'>
                        {new Date(log.created_at).toLocaleString("es-MX")}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-start gap-3'>
                    <FileText className='w-5 h-5 text-gray-400 mt-0.5' />
                    <div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>Acción</p>
                      <p className='text-sm font-medium text-gray-900 dark:text-white'>
                        {log.action}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-start gap-3'>
                    <FileText className='w-5 h-5 text-gray-400 mt-0.5' />
                    <div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>Módulo</p>
                      <p className='text-sm font-medium text-gray-900 dark:text-white'>
                        {log.model || "-"}
                      </p>
                      {log.model_id && (
                        <p className='text-xs text-gray-500 dark:text-gray-400'>
                          ID: {log.model_id}
                        </p>
                      )}
                    </div>
                  </div>

                  {(log.enterprise ||
                    log.application ||
                    log.module ||
                    log.submodule) && (
                    <div className='col-span-2 flex items-start gap-3 bg-brand-50 dark:bg-brand-900/20 p-3 rounded-lg'>
                      <FileText className='w-5 h-5 text-brand-600 dark:text-brand-400 mt-0.5' />
                      <div className='flex-1'>
                        <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>Contexto</p>
                        <div className='flex flex-wrap gap-2'>
                          {log.enterprise && (
                            <span className='inline-flex items-center px-2 py-1 rounded bg-brand-100 dark:bg-brand-900/40 text-brand-800 dark:text-brand-300 text-xs font-medium'>
                              Empresa: {log.enterprise}
                            </span>
                          )}
                          {log.application && (
                            <span className='inline-flex items-center px-2 py-1 rounded bg-brand-100 dark:bg-brand-900/40 text-brand-800 dark:text-brand-300 text-xs font-medium'>
                              App: {log.application}
                            </span>
                          )}
                          {log.module && (
                            <span className='inline-flex items-center px-2 py-1 rounded bg-brand-100 dark:bg-brand-900/40 text-brand-800 dark:text-brand-300 text-xs font-medium'>
                              Módulo: {log.module}
                            </span>
                          )}
                          {log.submodule && (
                            <span className='inline-flex items-center px-2 py-1 rounded bg-brand-100 dark:bg-brand-900/40 text-brand-800 dark:text-brand-300 text-xs font-medium'>
                              Submódulo: {log.submodule}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className='flex items-start gap-3'>
                    <Globe className='w-5 h-5 text-gray-400 mt-0.5' />
                    <div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>Dirección IP</p>
                      <p className='text-sm font-medium text-gray-900 dark:text-white'>
                        {log.ip_address || "-"}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-start gap-3'>
                    <Monitor className='w-5 h-5 text-gray-400 mt-0.5' />
                    <div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>Navegador</p>
                      <p className='text-sm text-gray-700 dark:text-gray-300 break-all'>
                        {log.user_agent
                          ? log.user_agent.substring(0, 50) + "..."
                          : "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Valores Anteriores */}
              {log.old_values && Object.keys(log.old_values).length > 0 && (
                <div>
                  <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                    Valores Anteriores
                  </h3>
                  {formatearJSON(log.old_values)}
                </div>
              )}

              {/* Valores Nuevos */}
              {log.new_values && Object.keys(log.new_values).length > 0 && (
                <div>
                  <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                    Valores Nuevos
                  </h3>
                  {formatearJSON(log.new_values)}
                </div>
              )}

              {/* Si no hay valores */}
              {(!log.old_values || Object.keys(log.old_values).length === 0) &&
                (!log.new_values ||
                  Object.keys(log.new_values).length === 0) && (
                  <div className='text-center py-8'>
                    <FileText className='w-12 h-12 text-gray-300 mx-auto mb-3' />
                    <p className='text-gray-500 dark:text-gray-400'>
                      No hay cambios registrados para esta acción
                    </p>
                  </div>
                )}
            </div>

            {/* Footer */}
            <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end'>
              <button
                onClick={alCerrar}
                className='px-6 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 hover:shadow-xl text-white rounded-lg transition-all shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
              >
                Cerrar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

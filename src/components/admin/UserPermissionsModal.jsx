import React from "react";
import Modal from "react-modal";
import { X, Save, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import "../sistema/Modal.css";

/**
 * Modal especializado para gestionar permisos de usuarios
 */
const UserPermissionsModal = ({
  isOpen,
  onClose,
  user,
  enterprises,
  permissions,
  onToggleEnterprise,
  onSave,
}) => {
  if (!user) return null;

  const handleSave = () => {
    onSave();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-auto overflow-hidden'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700'>
              <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                Permisos de {user.name}
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 rounded-lg transition-all'
              >
                <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </button>
            </div>

            {/* Content */}
            <div className='p-6'>
              <div className='space-y-6'>
                {/* Info del usuario */}
                <div className='bg-blue-50 border border-blue-100 rounded-lg p-4'>
                  <p className='text-sm text-blue-800'>
                    <span className='font-medium'>{user.name}</span>
                    <span className='text-blue-600 mx-2'>•</span>
                    <span>{user.email}</span>
                  </p>
                </div>

                {/* Lista de empresas */}
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                    <Building2 className='w-5 h-5 text-blue-600' />
                    Acceso a Empresas
                  </h3>

                  {enterprises && enterprises.length > 0 ? (
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2'>
                      {enterprises.map((enterprise) => (
                        <label
                          key={enterprise.id}
                          className='group flex items-start gap-3 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all'
                        >
                          <input
                            type='checkbox'
                            checked={permissions.enterprises.includes(
                              enterprise.id
                            )}
                            onChange={() => onToggleEnterprise(enterprise.id)}
                            className='w-5 h-5 mt-0.5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500'
                          />
                          {enterprise.logo && (
                            <img
                              src={enterprise.logo}
                              alt={enterprise.name}
                              className='w-10 h-10 object-cover rounded-lg'
                            />
                          )}
                          <div className='flex-1 min-w-0'>
                            <p className='font-medium text-gray-900 dark:text-white group-hover:text-blue-700 transition-colors truncate'>
                              {enterprise.name}
                            </p>
                            {enterprise.description && (
                              <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2'>
                                {enterprise.description}
                              </p>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className='text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                      <Building2 className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                      <p className='text-gray-600 dark:text-gray-400'>
                        No hay empresas disponibles
                      </p>
                    </div>
                  )}
                </div>

                {/* Botones */}
                <div className='flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                  <button
                    onClick={handleSave}
                    className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium'
                  >
                    <Save className='w-4 h-4' />
                    Guardar Permisos
                  </button>
                  <button
                    onClick={onClose}
                    className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium'
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default UserPermissionsModal;

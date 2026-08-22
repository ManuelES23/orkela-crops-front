import React, { useState } from "react";
import Modal from "react-modal";
import { X, Save, FolderKanban } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { DynamicIcon, commonAppIcons } from "../sistema";
import "../sistema/Modal.css";

/**
 * Modal especializado para crear/editar aplicaciones
 */
const ApplicationFormModal = ({
  isOpen,
  onClose,
  application,
  formData,
  setFormData,
  enterprises,
  onSubmit,
}) => {
  const isEditing = !!application;
  const [showIconPicker, setShowIconPicker] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
      contentLabel={isEditing ? "Editar Aplicación" : "Nueva Aplicación"}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 28 }
            }
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-auto max-h-[90vh] flex flex-col overflow-hidden'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700'>
              <div className='flex items-center gap-3'>
                <div className='bg-brand-100 dark:bg-brand-900/30 p-2 rounded-lg'>
                  <FolderKanban className='w-6 h-6 text-brand-600 dark:text-brand-400' />
                </div>
                <h2 className='font-display text-2xl font-semibold text-gray-900 dark:text-white'>
                  {isEditing ? "Editar Aplicación" : "Nueva Aplicación"}
                </h2>
              </div>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                aria-label='Cerrar'
              >
                <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className='flex-1 overflow-y-auto p-6 space-y-5'>
              <form onSubmit={onSubmit} id='application-form'>
                {/* Nombre y Slug */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label
                      htmlFor='application-name'
                      className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                    >
                      Nombre de la Aplicación
                      <span className='text-red-500 ml-1'>*</span>
                    </label>
                    <input
                      id='application-name'
                      type='text'
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange("name", e.target.value)
                      }
                      className='w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
                      placeholder='Ej: Sistema de Ventas'
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor='application-slug'
                      className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                    >
                      Slug (identificador único)
                      <span className='text-red-500 ml-1'>*</span>
                    </label>
                    <input
                      id='application-slug'
                      type='text'
                      value={formData.slug}
                      onChange={(e) =>
                        handleInputChange(
                          "slug",
                          e.target.value.toLowerCase().replace(/\s+/g, "-")
                        )
                      }
                      className='w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all font-mono text-sm'
                      placeholder='ej: sistema-ventas'
                      required
                    />
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Solo minúsculas, números y guiones
                    </p>
                  </div>
                </div>

                {/* Empresa */}
                <div className='mt-4'>
                  <label
                    htmlFor='application-enterprise'
                    className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                  >
                    Empresa
                    <span className='text-red-500 ml-1'>*</span>
                  </label>
                  <select
                    id='application-enterprise'
                    value={formData.enterpriseId}
                    onChange={(e) =>
                      handleInputChange("enterpriseId", e.target.value)
                    }
                    className='w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
                    required
                  >
                    <option value=''>Seleccionar empresa...</option>
                    {enterprises?.map((enterprise) => (
                      <option key={enterprise.id} value={enterprise.id}>
                        {enterprise.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Path e Ícono */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-4'>
                  <div>
                    <label
                      htmlFor='application-path'
                      className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                    >
                      Ruta URL
                    </label>
                    <input
                      id='application-path'
                      type='text'
                      value={formData.path || ""}
                      onChange={(e) =>
                        handleInputChange("path", e.target.value)
                      }
                      className='w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all font-mono text-sm'
                      placeholder='/nombre-empresa/aplicacion'
                    />
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Ej: /acme/ventas → acceso en
                      https://sentinel.com/acme/ventas
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor='application-icon'
                      className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                    >
                      Ícono (Lucide)
                    </label>
                    <div className='relative'>
                      <input
                        id='application-icon'
                        type='text'
                        value={formData.icon || ""}
                        onChange={(e) =>
                          handleInputChange("icon", e.target.value)
                        }
                        onFocus={() => setShowIconPicker(true)}
                        className='w-full px-4 py-2.5 pl-12 border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
                        placeholder='Package'
                      />
                      <div className='absolute left-3 top-1/2 -translate-y-1/2 text-brand-600 dark:text-brand-400'>
                        <DynamicIcon
                          name={formData.icon || "Package"}
                          className='w-5 h-5'
                        />
                      </div>
                    </div>

                    {/* Icon Picker */}
                    {showIconPicker && (
                      <div className='mt-2 p-3 border-2 border-brand-200 dark:border-gray-700 rounded-lg bg-brand-50 dark:bg-gray-900/40 max-h-48 overflow-y-auto'>
                        <div className='flex items-center justify-between mb-2'>
                          <p className='text-xs font-semibold text-gray-700 dark:text-gray-300'>
                            Selecciona un icono:
                          </p>
                          <button
                            type='button'
                            onClick={() => setShowIconPicker(false)}
                            className='text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                            aria-label='Cerrar selector de iconos'
                          >
                            <X className='w-4 h-4' />
                          </button>
                        </div>
                        <div className='grid grid-cols-6 gap-2'>
                          {commonAppIcons.map((icon) => (
                            <button
                              key={icon.name}
                              type='button'
                              onClick={() => {
                                handleInputChange("icon", icon.name);
                                setShowIconPicker(false);
                              }}
                              className={`p-2 rounded-lg transition-all hover:bg-brand-200 dark:hover:bg-brand-800/40 ${
                                formData.icon === icon.name
                                  ? "bg-brand-300 dark:bg-brand-800/60 ring-2 ring-brand-500"
                                  : "bg-white dark:bg-gray-700"
                              }`}
                              title={icon.label}
                              aria-label={`Usar icono ${icon.label}`}
                            >
                              <DynamicIcon
                                name={icon.name}
                                className='w-5 h-5 text-brand-600 dark:text-brand-400'
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Click en el campo para ver iconos disponibles o escribe el
                      nombre
                    </p>
                  </div>
                </div>

                {/* Descripción */}
                <div className='mt-4'>
                  <label
                    htmlFor='application-description'
                    className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                  >
                    Descripción
                  </label>
                  <textarea
                    id='application-description'
                    value={formData.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    rows={4}
                    className='w-full px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all resize-none'
                    placeholder='Describe brevemente las funcionalidades de esta aplicación...'
                  />
                </div>

                {/* Estado Activo */}
                <div className='mt-4 bg-brand-50 dark:bg-brand-900/20 border-2 border-brand-100 dark:border-brand-900/40 rounded-lg p-4'>
                  <label className='flex items-start gap-3 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={formData.active}
                      onChange={(e) =>
                        handleInputChange("active", e.target.checked)
                      }
                      className='w-5 h-5 mt-0.5 text-brand-600 rounded focus:ring-2 focus:ring-brand-500'
                    />
                    <div>
                      <p className='font-semibold text-gray-900 dark:text-white'>
                        Aplicación activa
                      </p>
                      <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                        Las aplicaciones activas estarán visibles para los
                        usuarios con permisos
                      </p>
                    </div>
                  </label>
                </div>
              </form>
            </div>

            {/* Footer - Fixed */}
            <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
              <button
                type='button'
                onClick={onClose}
                className='px-6 py-2.5 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400'
              >
                Cancelar
              </button>
              <motion.button
                type='submit'
                form='application-form'
                whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                className='flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white font-semibold rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
              >
                <Save className='w-4 h-4' />
                {isEditing ? "Actualizar" : "Crear Aplicación"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default ApplicationFormModal;

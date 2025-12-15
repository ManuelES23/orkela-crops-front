import React from "react";
import Modal from "react-modal";
import { X, Save, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageUpload } from "../sistema";
import "../sistema/Modal.css";

/**
 * Modal especializado para crear/editar empresas
 */
const EnterpriseFormModal = ({
  isOpen,
  onClose,
  enterprise,
  formData,
  setFormData,
  logoFile,
  setLogoFile,
  onSubmit,
}) => {
  const isEditing = !!enterprise;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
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
            className='bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-auto overflow-hidden max-h-[90vh] flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50 shrink-0'>
              <h2 className='text-2xl font-bold text-gray-900'>
                {isEditing ? "Editar Empresa" : "Nueva Empresa"}
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 rounded-lg transition-all'
              >
                <X className='w-5 h-5 text-gray-600' />
              </button>
            </div>

            {/* Form */}
            <div className='overflow-y-auto flex-1'>
              <form onSubmit={handleSubmit} className='p-6'>
                <div className='space-y-5'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {/* Nombre */}
                    <div className='md:col-span-2'>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Nombre de la Empresa
                      </label>
                      <input
                        type='text'
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                        placeholder='Nombre de la empresa'
                        required
                      />
                    </div>

                    {/* Descripción */}
                    <div className='md:col-span-2'>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Descripción
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        rows={3}
                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none'
                        placeholder='Descripción breve de la empresa'
                      />
                    </div>

                    {/* Dominio */}
                    <div>
                      <label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-2'>
                        <Globe className='w-4 h-4' />
                        Dominio (opcional)
                      </label>
                      <input
                        type='text'
                        value={formData.domain}
                        onChange={(e) =>
                          setFormData({ ...formData, domain: e.target.value })
                        }
                        placeholder='www.ejemplo.com'
                        className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                      />
                    </div>

                    {/* Estado Activo */}
                    <div className='flex items-center'>
                      <label className='flex items-center gap-3 cursor-pointer p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors w-full'>
                        <input
                          type='checkbox'
                          checked={formData.active}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              active: e.target.checked,
                            })
                          }
                          className='w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500'
                        />
                        <div>
                          <span className='text-sm font-medium text-gray-700 block'>
                            Empresa activa
                          </span>
                          <span className='text-xs text-gray-500'>
                            Los usuarios podrán acceder
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Logo Upload */}
                  <div className='pt-2'>
                    <ImageUpload
                      label='Logo de la Empresa'
                      value={enterprise?.logo || null}
                      onChange={setLogoFile}
                      maxSize={2}
                    />
                  </div>

                  {/* Botones */}
                  <div className='flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200'>
                    <button
                      type='submit'
                      className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium'
                    >
                      <Save className='w-4 h-4' />
                      {isEditing ? "Actualizar" : "Crear Empresa"}
                    </button>
                    <button
                      type='button'
                      onClick={onClose}
                      className='px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium'
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default EnterpriseFormModal;

import React from "react";
import Modal from "react-modal";
import { X, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import "../Modal.css";

/**
 * Modal especializado para crear/editar usuarios
 */
const UserFormModal = ({
  isOpen,
  onClose,
  user,
  formData,
  setFormData,
  onSubmit,
}) => {
  const isEditing = !!user;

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
            className='bg-white rounded-xl shadow-2xl w-full max-w-lg mx-auto overflow-hidden'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50'>
              <h2 className='text-2xl font-bold text-gray-900'>
                {isEditing ? "Editar Usuario" : "Nuevo Usuario"}
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 rounded-lg transition-all'
              >
                <X className='w-5 h-5 text-gray-600' />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className='p-6'>
              <div className='space-y-5'>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  {/* Nombre Completo */}
                  <div className='sm:col-span-2'>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Nombre Completo
                    </label>
                    <input
                      type='text'
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                      placeholder='Juan Pérez'
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className='sm:col-span-2'>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Email
                    </label>
                    <input
                      type='email'
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                      placeholder='correo@ejemplo.com'
                      required
                    />
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Teléfono (opcional)
                    </label>
                    <input
                      type='tel'
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                      placeholder='+1 234 567 890'
                    />
                  </div>

                  {/* Rol */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Rol
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white'
                    >
                      <option value='user'>Usuario</option>
                      <option value='admin'>Administrador</option>
                    </select>
                  </div>

                  {/* Contraseña */}
                  <div className='sm:col-span-2'>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      {isEditing
                        ? "Nueva Contraseña (dejar vacío para no cambiar)"
                        : "Contraseña"}
                    </label>
                    <input
                      type='password'
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                      placeholder='••••••••'
                      required={!isEditing}
                    />
                    {isEditing && (
                      <p className='text-xs text-gray-500 mt-1'>
                        Deja este campo vacío si no deseas cambiar la contraseña
                      </p>
                    )}
                  </div>
                </div>

                {/* Botones */}
                <div className='flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200'>
                  <button
                    type='submit'
                    className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium'
                  >
                    <Save className='w-4 h-4' />
                    {isEditing ? "Actualizar" : "Crear Usuario"}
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
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default UserFormModal;

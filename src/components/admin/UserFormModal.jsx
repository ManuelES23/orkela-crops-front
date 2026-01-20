import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, Phone, Lock, Shield } from "lucide-react";

/**
 * Modal para crear y editar usuarios
 */
export const UserFormModal = ({
  isOpen,
  onClose,
  user,
  formData,
  setFormData,
  onSubmit,
}) => {
  if (!isOpen) return null;

  const isEditing = !!user;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden'
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className='bg-linear-to-r from-blue-50 to-indigo-50 px-6 py-5 border-b border-blue-200'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg'>
                  <User className='w-6 h-6 text-white' />
                </div>
                <div>
                  <h2 className='text-2xl font-bold text-gray-900'>
                    {isEditing ? "Editar Usuario" : "Nuevo Usuario"}
                  </h2>
                  <p className='text-sm text-gray-600 mt-0.5'>
                    {isEditing
                      ? "Actualiza los datos del usuario"
                      : "Crea un nuevo usuario en el sistema"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className='text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-white rounded-lg'
              >
                <X className='w-6 h-6' />
              </button>
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className='p-6 overflow-y-auto max-h-[calc(90vh-200px)]'
          >
            <div className='space-y-5'>
              {/* Nombre */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 mb-2'>
                  Nombre Completo <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <User className='w-5 h-5' />
                  </div>
                  <input
                    type='text'
                    name='name'
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder='Ej: Juan Pérez'
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 mb-2'>
                  Correo Electrónico <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Mail className='w-5 h-5' />
                  </div>
                  <input
                    type='email'
                    name='email'
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder='correo@ejemplo.com'
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  />
                </div>
              </div>

              {/* Teléfono */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 mb-2'>
                  Teléfono
                  <span className='text-gray-400 text-xs font-normal ml-2'>
                    (Opcional)
                  </span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Phone className='w-5 h-5' />
                  </div>
                  <input
                    type='tel'
                    name='phone'
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder='1234567890'
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 mb-2'>
                  Contraseña{" "}
                  {!isEditing && <span className='text-red-500'>*</span>}
                  {isEditing && (
                    <span className='text-gray-400 text-xs font-normal ml-2'>
                      (Dejar en blanco para mantener la actual)
                    </span>
                  )}
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Lock className='w-5 h-5' />
                  </div>
                  <input
                    type='password'
                    name='password'
                    value={formData.password}
                    onChange={handleChange}
                    required={!isEditing}
                    placeholder={isEditing ? "••••••••" : "Mínimo 8 caracteres"}
                    minLength={8}
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  />
                </div>
                {!isEditing && (
                  <p className='text-xs text-gray-500 mt-1.5 ml-1'>
                    La contraseña debe tener al menos 8 caracteres
                  </p>
                )}
              </div>

              {/* Rol */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 mb-2'>
                  Rol del Usuario <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Shield className='w-5 h-5' />
                  </div>
                  <select
                    name='role'
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white'
                  >
                    <option value='user'>Usuario</option>
                    <option value='admin'>Administrador</option>
                    <option value='superadmin'>Super Administrador</option>
                  </select>
                </div>
                <p className='text-xs text-gray-500 mt-1.5 ml-1'>
                  Define el nivel de acceso del usuario en el sistema
                </p>
              </div>

              {/* Info Box */}
              {!isEditing && (
                <div className='bg-blue-50 border border-blue-200 rounded-xl p-4'>
                  <p className='text-sm text-blue-900 font-medium mb-1'>
                    📌 Nota importante
                  </p>
                  <p className='text-xs text-blue-700'>
                    Después de crear el usuario, podrás asignarle permisos
                    específicos a empresas, aplicaciones y módulos desde el
                    botón de "Gestionar Permisos".
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className='flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200'>
              <button
                type='button'
                onClick={onClose}
                className='px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium'
              >
                Cancelar
              </button>
              <button
                type='submit'
                className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-600/20 font-medium'
              >
                {isEditing ? "Actualizar Usuario" : "Crear Usuario"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

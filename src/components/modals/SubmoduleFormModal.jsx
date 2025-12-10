import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { motion } from "framer-motion";
import { X, FileText, Save, Layers, FolderKanban } from "lucide-react";
import { DynamicIcon, commonAppIcons } from "../DynamicIcon";

const SubmoduleFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  formData,
  setFormData,
  modules = [],
  applications = [],
  isEditing = false,
}) => {
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState("");

  // Filtrar módulos por aplicación seleccionada
  const filteredModules = selectedApplication
    ? modules?.filter(
        (m) => m.application?.id === parseInt(selectedApplication)
      )
    : modules;

  // Sincronizar aplicación seleccionada con el módulo actual
  useEffect(() => {
    if (formData.moduleId && modules?.length > 0) {
      const currentModule = modules.find(
        (m) => m.id === parseInt(formData.moduleId)
      );
      if (currentModule?.application?.id) {
        setSelectedApplication(String(currentModule.application.id));
      }
    }
  }, [formData.moduleId, modules]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleApplicationChange = (e) => {
    const appId = e.target.value;
    setSelectedApplication(appId);
    // Limpiar módulo seleccionado si cambia la aplicación
    setFormData((prev) => ({
      ...prev,
      moduleId: "",
    }));
  };

  const selectIcon = (iconName) => {
    setFormData((prev) => ({ ...prev, icon: iconName }));
    setShowIconPicker(false);
  };

  // Generar slug automático basado en el nombre
  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[áàäâ]/g, "a")
      .replace(/[éèëê]/g, "e")
      .replace(/[íìïî]/g, "i")
      .replace(/[óòöô]/g, "o")
      .replace(/[úùüû]/g, "u")
      .replace(/ñ/g, "n")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name,
      slug: prev.slug || generateSlug(name),
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='max-w-2xl mx-auto mt-20 bg-white rounded-2xl shadow-2xl outline-none max-h-[85vh] overflow-y-auto'
      overlayClassName='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center p-4 z-50'
      ariaHideApp={false}
    >
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        {/* Header */}
        <div className='sticky top-0 bg-linear-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <FileText className='w-6 h-6' />
              </div>
              <div>
                <h2 className='text-xl font-bold'>
                  {isEditing ? "Editar Submódulo" : "Nuevo Submódulo"}
                </h2>
                <p className='text-indigo-100 text-sm'>
                  {isEditing
                    ? "Actualiza la información del submódulo"
                    : "Completa los datos del nuevo submódulo"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors'
            >
              <X className='w-5 h-5' />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className='p-6 space-y-6'>
          {/* Application Filter (optional) */}
          <div>
            <label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-2'>
              <FolderKanban className='w-4 h-4 text-blue-500' />
              Filtrar por Aplicación
            </label>
            <select
              value={selectedApplication}
              onChange={handleApplicationChange}
              className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
            >
              <option value=''>Todas las aplicaciones</option>
              {applications?.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}{" "}
                  {app.enterprise?.name ? `(${app.enterprise.name})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Module Select */}
          <div>
            <label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-2'>
              <Layers className='w-4 h-4 text-indigo-500' />
              Módulo *
            </label>
            <select
              name='moduleId'
              value={formData.moduleId}
              onChange={handleChange}
              required
              disabled={isEditing}
              className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100'
            >
              <option value=''>Seleccionar módulo</option>
              {filteredModules?.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.name}{" "}
                  {mod.application?.name ? `(${mod.application.name})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Name & Slug */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Nombre *
              </label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleNameChange}
                required
                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                placeholder='Nombre del submódulo'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Slug *
              </label>
              <input
                type='text'
                name='slug'
                value={formData.slug}
                onChange={handleChange}
                required
                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm'
                placeholder='submodulo-slug'
              />
            </div>
          </div>

          {/* Icon Selector */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Icono
            </label>
            <div className='relative'>
              <button
                type='button'
                onClick={() => setShowIconPicker(!showIconPicker)}
                className='w-full px-4 py-3 border border-gray-300 rounded-xl flex items-center gap-3 hover:bg-gray-50 transition-colors'
              >
                <div className='p-2 bg-indigo-100 rounded-lg'>
                  <DynamicIcon
                    name={formData.icon || "FileText"}
                    className='w-5 h-5 text-indigo-600'
                  />
                </div>
                <span className='text-gray-700'>
                  {formData.icon || "Seleccionar icono"}
                </span>
              </button>

              {showIconPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg p-4 max-h-60 overflow-y-auto'
                >
                  <div className='grid grid-cols-6 gap-2'>
                    {commonAppIcons.map((icon) => (
                      <button
                        key={icon.name}
                        type='button'
                        onClick={() => selectIcon(icon.name)}
                        className={`p-3 rounded-lg flex items-center justify-center transition-all ${
                          formData.icon === icon.name
                            ? "bg-indigo-100 ring-2 ring-indigo-500"
                            : "hover:bg-gray-100"
                        }`}
                        title={icon.label}
                      >
                        <DynamicIcon
                          name={icon.name}
                          className='w-5 h-5 text-gray-700'
                        />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Path */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Ruta (Path)
            </label>
            <input
              type='text'
              name='path'
              value={formData.path}
              onChange={handleChange}
              className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm'
              placeholder='/ruta/del/submodulo'
            />
          </div>

          {/* Order */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Orden
            </label>
            <input
              type='number'
              name='order'
              value={formData.order}
              onChange={handleChange}
              min='0'
              className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
              placeholder='0'
            />
          </div>

          {/* Description */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Descripción
            </label>
            <textarea
              name='description'
              value={formData.description}
              onChange={handleChange}
              rows='3'
              className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none'
              placeholder='Descripción del submódulo...'
            />
          </div>

          {/* Active Checkbox */}
          <div className='flex items-center gap-3 p-4 bg-gray-50 rounded-xl'>
            <input
              type='checkbox'
              name='active'
              id='active'
              checked={formData.active}
              onChange={handleChange}
              className='w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500'
            />
            <label htmlFor='active' className='text-gray-700'>
              Submódulo activo
            </label>
          </div>

          {/* Actions */}
          <div className='flex justify-end gap-3 pt-4 border-t border-gray-200'>
            <button
              type='button'
              onClick={onClose}
              className='px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium'
            >
              Cancelar
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type='submit'
              className='px-6 py-3 bg-linear-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/25'
            >
              <Save className='w-5 h-5' />
              {isEditing ? "Actualizar" : "Crear Submódulo"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </Modal>
  );
};

export default SubmoduleFormModal;

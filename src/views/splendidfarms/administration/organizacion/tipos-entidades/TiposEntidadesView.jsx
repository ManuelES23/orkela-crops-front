import React, { useState } from "react";
import { motion } from "framer-motion";

import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useEntityTypes } from "../../../../../hooks/splendidfarms/administration/organizacion/useEntityTypes";
import { Modal, DynamicIcon, Badge } from "../../../../../components/sistema";

export const TiposEntidadesView = () => {
  const {
    entityTypes,
    loading,
    createEntityType,
    updateEntityType,
    deleteEntityType,
  } = useEntityTypes();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    icon: "Package",
    color: "#3B82F6",
    isActive: true,
    order: 0,
  });

  const iconOptions = [
    "Warehouse",
    "Package",
    "Building2",
    "Sprout",
    "Wrench",
    "Factory",
    "Store",
  ];
  const colorOptions = [
    { name: "Azul", value: "#3B82F6" },
    { name: "Verde", value: "#10B981" },
    { name: "Violeta", value: "#8B5CF6" },
    { name: "Ámbar", value: "#F59E0B" },
    { name: "Rojo", value: "#EF4444" },
    { name: "Cyan", value: "#06B6D4" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (selected) {
        // Al editar, no enviar el código (es auto-generado)
        const { code, ...dataToUpdate } = formData;
        await updateEntityType(selected.id, dataToUpdate);
        alert.success("Tipo de entidad actualizado");
      } else {
        await createEntityType(formData);
        alert.success("Tipo de entidad creado");
      }
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type) => {
    await confirmDelete(type.name, async () => {
      try {
        await deleteEntityType(type.id);
        alert.success("Tipo de entidad eliminado");
      } catch (err) {
        alert.error(
          "Error al eliminar: " + (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setSelected(null);
    setShowModal(true);
  };

  const openEditModal = (type) => {
    setFormData({
      code: type.code || "",
      name: type.name || "",
      description: type.description || "",
      icon: type.icon || "Package",
      color: type.color || "#3B82F6",
      isActive: type.isActive ?? type.is_active ?? true,
      order: type.order || 0,
    });
    setSelected(type);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      code: "",
      name: "",
      description: "",
      icon: "Package",
      color: "#3B82F6",
      isActive: true,
      order: 0,
    });
    setSelected(null);
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-violet-500 to-violet-600 rounded-xl shadow-lg shadow-violet-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Package"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Tipos de Entidades"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {entityTypes?.length || 0} tipos registrados
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-xl shadow-lg shadow-violet-600/20 transition-all hover:shadow-xl hover:shadow-violet-600/30 hover:-translate-y-0.5'
        >
          <DynamicIcon name='Plus' className='w-5 h-5' />
          Nuevo Tipo
        </button>
      </div>

      {/* Lista de Tipos de Entidades */}
      {entityTypes && entityTypes.length > 0 ? (
        <div className='space-y-3'>
          {entityTypes.map((type, index) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-violet-300 transition-all overflow-hidden group'
            >
              <div className='flex items-center gap-4 p-4'>
                {/* ID Badge */}
                <div className='shrink-0'>
                  <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-700 group-hover:border-violet-200 transition-colors'>
                    <span className='text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-violet-600 transition-colors'>
                      #{type.id}
                    </span>
                  </div>
                </div>

                {/* Icono del tipo */}
                <div className='shrink-0'>
                  <div
                    className='w-16 h-16 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform'
                    style={{ backgroundColor: type.color + "20" }}
                  >
                    <DynamicIcon
                      name={type.icon || "Package"}
                      className='w-8 h-8'
                      style={{ color: type.color }}
                    />
                  </div>
                </div>

                {/* Contenido principal */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-1'>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-violet-600 transition-colors'>
                      {type.name}
                    </h3>
                    <Badge
                      variant='default'
                      className='text-xs'
                      style={{
                        backgroundColor: type.color + "15",
                        color: type.color,
                      }}
                    >
                      {type.code}
                    </Badge>
                    {(type.isActive ?? type.is_active) ? (
                      <Badge variant='success'>Activo</Badge>
                    ) : (
                      <Badge variant='error'>Inactivo</Badge>
                    )}
                  </div>
                  <div className='flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400'>
                    {type.description && (
                      <span className='truncate'>{type.description}</span>
                    )}
                    <span className='text-xs'>•</span>
                    <span className='text-xs whitespace-nowrap'>
                      Orden: {type.order}
                    </span>
                    <span className='text-xs'>•</span>
                    <span className='text-xs whitespace-nowrap'>
                      {type.entities_count || 0} entidades
                    </span>
                  </div>
                </div>

                {/* Acciones */}
                <div className='shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => openEditModal(type)}
                    className='flex items-center gap-2 px-4 py-2 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors border border-transparent hover:border-violet-200 font-medium text-sm'
                  >
                    <DynamicIcon name='Edit' className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => handleDelete(type)}
                    className='flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                  >
                    <DynamicIcon name='Trash2' className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className='text-center py-20 bg-linear-to-br from-violet-50 to-purple-50 rounded-2xl border-2 border-dashed border-violet-300'>
          <div className='inline-block p-6 bg-white dark:bg-gray-700 rounded-full shadow-lg mb-6'>
            <DynamicIcon name='Package' className='w-16 h-16 text-violet-600' />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay tipos de entidades registrados
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Define los tipos de entidades que usarás en tu organización
          </p>
          <button
            onClick={openCreateModal}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-xl shadow-lg shadow-violet-600/30 transition-all hover:shadow-xl hover:shadow-violet-600/40 font-semibold'
          >
            <DynamicIcon name='Plus' className='w-5 h-5' />
            Crear Primer Tipo
          </button>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selected ? "Editar Tipo de Entidad" : "Nuevo Tipo de Entidad"}
      >
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Código{" "}
                {!selected && (
                  <span className='text-xs text-gray-500 dark:text-gray-400'>
                    (generado automáticamente)
                  </span>
                )}
              </label>
              <input
                type='text'
                value={formData.code}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    code: e.target.value.toUpperCase(),
                  })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500'
                placeholder={
                  selected ? formData.code : "Se generará automáticamente"
                }
                disabled
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Nombre *
              </label>
              <input
                type='text'
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
                placeholder='Invernadero'
                required
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              placeholder='Descripción del tipo de entidad...'
              rows='2'
            />
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Icono
              </label>
              <select
                value={formData.icon}
                onChange={(e) =>
                  setFormData({ ...formData, icon: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              >
                {iconOptions.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Color
              </label>
              <select
                value={formData.color}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              >
                {colorOptions.map((color) => (
                  <option key={color.value} value={color.value}>
                    {color.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Orden
              </label>
              <input
                type='number'
                value={formData.order}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    order: parseInt(e.target.value) || 0,
                  })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
                min='0'
              />
            </div>
            <div className='flex items-end'>
              <label className='flex items-center gap-2'>
                <input
                  type='checkbox'
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className='rounded border-gray-300 dark:border-gray-600 text-violet-600 focus:ring-violet-500'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Activo
                </span>
              </label>
            </div>
          </div>

          <div className='flex justify-end gap-3 pt-4'>
            <button
              type='button'
              onClick={() => setShowModal(false)}
              className='px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors disabled:opacity-50'
            >
              {saving ? "Guardando..." : selected ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

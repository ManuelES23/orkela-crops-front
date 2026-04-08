import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useAreas } from "../../../../../hooks/splendidfarms/administration/organizacion/useAreas";
import { useEntities } from "../../../../../hooks/splendidfarms/administration/organizacion/useEntities";
import { Modal, DynamicIcon, Badge } from "../../../../../components/sistema";

export const AreasView = () => {
  const {
    areas,
    loading,
    createArea,
    updateArea,
    deleteArea,
    assignToEntity,
    unassignFromEntity,
    updateAssignment,
  } = useAreas();
  const { entities } = useEntities();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  // Modal para crear/editar área del catálogo
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
  });

  // Modal para asignar área a entidad
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedAreaForAssign, setSelectedAreaForAssign] = useState(null);
  const [assignFormData, setAssignFormData] = useState({
    entityId: "",
    location: "",
    areaM2: "",
    responsible: "",
    isActive: true,
    allowsInventory: true,
  });

  // Modal para ver/editar asignaciones de un área
  const [showAssignmentsModal, setShowAssignmentsModal] = useState(false);
  const [selectedAreaForView, setSelectedAreaForView] = useState(null);
  const [editingAssignment, setEditingAssignment] = useState(null);

  // Mantener actualizado el área seleccionada cuando cambian las áreas
  useEffect(() => {
    if (selectedAreaForView) {
      const updatedArea = areas.find((a) => a.id === selectedAreaForView.id);
      if (updatedArea) {
        setSelectedAreaForView(updatedArea);
      }
    }
  }, [areas, selectedAreaForView?.id]);

  // Manejar submit del formulario de catálogo
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (selected) {
        await updateArea(selected.id, formData);
        alert.success("Área actualizada");
      } else {
        await createArea(formData);
        alert.success("Área creada en el catálogo");
      }
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    } finally {
      setSaving(false);
    }
  };

  // Manejar submit de asignación
  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await assignToEntity(selectedAreaForAssign.id, assignFormData.entityId, {
        location: assignFormData.location,
        areaM2: assignFormData.areaM2,
        responsible: assignFormData.responsible,
        isActive: assignFormData.isActive,
        allowsInventory: assignFormData.allowsInventory,
      });
      alert.success("Área asignada a la entidad");
      setShowAssignModal(false);
      resetAssignForm();
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    } finally {
      setSaving(false);
    }
  };

  // Manejar actualización de asignación
  const handleUpdateAssignment = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await updateAssignment(
        selectedAreaForView.id,
        editingAssignment.entityId || editingAssignment.entity_id,
        {
          location: editingAssignment.location,
          areaM2: editingAssignment.areaM2 || editingAssignment.area_m2,
          responsible: editingAssignment.responsible,
          isActive: editingAssignment.isActive ?? editingAssignment.is_active,
          allowsInventory:
            editingAssignment.allowsInventory ??
            editingAssignment.allows_inventory,
        },
      );
      alert.success("Asignación actualizada");
      setEditingAssignment(null);
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    } finally {
      setSaving(false);
    }
  };

  // Manejar desasignación
  const handleUnassign = async (area, entity) => {
    await confirmDelete(
      `la asignación de "${area.name}" en "${entity.name}"`,
      async () => {
        try {
          await unassignFromEntity(area.id, entity.id);
          alert.success("Área desasignada");
          // Actualizar la vista
          if (selectedAreaForView?.id === area.id) {
            const updatedArea = areas.find((a) => a.id === area.id);
            setSelectedAreaForView(updatedArea);
          }
        } catch (err) {
          alert.error(
            "Error al desasignar: " + (err.message || "Error desconocido"),
          );
          throw err;
        }
      },
    );
  };

  const handleDelete = async (area) => {
    const entityCount = area.entities?.length || area.entitiesCount || 0;
    if (entityCount > 0) {
      alert.error(
        `No se puede eliminar. El área está asignada a ${entityCount} entidad(es).`,
      );
      return;
    }
    await confirmDelete(area.name, async () => {
      try {
        await deleteArea(area.id);
        alert.success("Área eliminada del catálogo");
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

  const openEditModal = (area) => {
    setFormData({
      name: area.name || "",
      description: area.description || "",
      isActive: area.isActive ?? area.is_active ?? true,
    });
    setSelected(area);
    setShowModal(true);
  };

  const openAssignModal = (area) => {
    setSelectedAreaForAssign(area);
    resetAssignForm();
    setShowAssignModal(true);
  };

  const openAssignmentsModal = (area) => {
    setSelectedAreaForView(area);
    setEditingAssignment(null);
    setShowAssignmentsModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      isActive: true,
    });
    setSelected(null);
  };

  const resetAssignForm = () => {
    setAssignFormData({
      entityId: "",
      location: "",
      areaM2: "",
      responsible: "",
      isActive: true,
      allowsInventory: true,
    });
  };

  // Obtener entidades que aún no tienen esta área asignada
  const getAvailableEntities = (area) => {
    const assignedEntityIds = (area.entities || []).map((e) => e.id);
    return entities.filter(
      (e) =>
        !assignedEntityIds.includes(e.id) &&
        (e.isActive ?? e.is_active ?? true),
    );
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Grid3x3"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Catálogo de Áreas"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {areas?.length || 0} áreas en el catálogo
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all'
        >
          <DynamicIcon name='Plus' className='w-5 h-5' />
          Nueva Área
        </button>
      </div>

      {/* Info sobre el catálogo */}
      <div className='bg-blue-50 border border-blue-200 dark:border-gray-700 rounded-xl p-4 mb-6'>
        <div className='flex items-start gap-3'>
          <DynamicIcon name='Info' className='w-5 h-5 text-blue-600 mt-0.5' />
          <div>
            <h4 className='font-medium text-blue-800'>Catálogo de Áreas</h4>
            <p className='text-sm text-blue-700 mt-1'>
              Las áreas son un catálogo reutilizable. Crea áreas aquí y
              asígnalas a diferentes entidades (bodegas, empaques, etc.). Cada
              asignación puede tener datos específicos como ubicación, metros
              cuadrados y responsable.
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Áreas del Catálogo */}
      {areas && areas.length > 0 ? (
        <div className='space-y-3'>
          {areas.map((area, index) => {
            const entityCount =
              area.entities?.length || area.entitiesCount || 0;

            return (
              <motion.div
                key={area.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-amber-300 transition-all overflow-hidden group'
              >
                <div className='flex items-center gap-4 p-4'>
                  {/* Código Badge */}
                  <div className='shrink-0'>
                    <div className='w-16 h-12 bg-amber-50 rounded-lg flex items-center justify-center border-2 border-amber-200 dark:border-gray-700 group-hover:border-amber-400 transition-colors'>
                      <span className='text-xs font-bold text-amber-700'>
                        {area.code}
                      </span>
                    </div>
                  </div>

                  {/* Contenido principal */}
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2 mb-1'>
                      <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-amber-600 transition-colors'>
                        {area.name}
                      </h3>
                      {(area.isActive ?? area.is_active) ? (
                        <Badge variant='success'>Activa</Badge>
                      ) : (
                        <Badge variant='error'>Inactiva</Badge>
                      )}
                      <Badge variant='info'>
                        <DynamicIcon name='Building2' className='w-3 h-3' />
                        {entityCount} entidad{entityCount !== 1 ? "es" : ""}
                      </Badge>
                    </div>
                    <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600 dark:text-gray-400'>
                      {area.description && (
                        <span className='truncate'>{area.description}</span>
                      )}
                      {/* Mostrar algunas entidades asignadas */}
                      {area.entities && area.entities.length > 0 && (
                        <span className='flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400'>
                          <DynamicIcon name='Link' className='w-3 h-3' />
                          {area.entities
                            .slice(0, 3)
                            .map((e) => e.name)
                            .join(", ")}
                          {area.entities.length > 3 &&
                            ` +${area.entities.length - 3} más`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className='shrink-0 flex items-center gap-2'>
                    <button
                      onClick={() => openAssignModal(area)}
                      className='flex items-center gap-2 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-200 dark:border-gray-700 font-medium text-sm'
                      title='Asignar a entidad'
                    >
                      <DynamicIcon name='Link' className='w-4 h-4' />
                      <span className='hidden lg:inline'>Asignar</span>
                    </button>
                    {entityCount > 0 && (
                      <button
                        onClick={() => openAssignmentsModal(area)}
                        className='flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-sm'
                        title='Ver asignaciones'
                      >
                        <DynamicIcon name='Eye' className='w-4 h-4' />
                        <span className='hidden lg:inline'>Ver</span>
                      </button>
                    )}
                    <button
                      onClick={() => openEditModal(area)}
                      className='flex items-center gap-2 px-3 py-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-transparent hover:border-amber-200 dark:border-gray-700 font-medium text-sm'
                    >
                      <DynamicIcon name='Edit' className='w-4 h-4' />
                      <span className='hidden lg:inline'>Editar</span>
                    </button>
                    <button
                      onClick={() => handleDelete(area)}
                      className='flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
                      disabled={entityCount > 0}
                      title={
                        entityCount > 0
                          ? "No se puede eliminar: tiene asignaciones"
                          : "Eliminar"
                      }
                    >
                      <DynamicIcon name='Trash2' className='w-4 h-4' />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className='text-center py-20 bg-linear-to-br from-amber-50 to-orange-50 rounded-2xl border-2 border-dashed border-amber-300'>
          <div className='inline-block p-6 bg-white dark:bg-gray-700 rounded-full shadow-lg mb-6'>
            <DynamicIcon name='Grid3x3' className='w-16 h-16 text-amber-600' />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay áreas en el catálogo
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Crea áreas en el catálogo y luego asígnalas a tus entidades
          </p>
          <button
            onClick={openCreateModal}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/30 transition-all hover:shadow-xl hover:shadow-amber-600/40 font-semibold'
          >
            <DynamicIcon name='Plus' className='w-5 h-5' />
            Crear Primera Área
          </button>
        </div>
      )}

      {/* Modal para crear/editar área del catálogo */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          selected ? "Editar Área del Catálogo" : "Nueva Área del Catálogo"
        }
      >
        <form onSubmit={handleSubmit} className='space-y-4'>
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
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              placeholder='Ej: Área de Refrigeración'
              required
            />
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
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              placeholder='Descripción del área...'
              rows='3'
            />
          </div>

          <div>
            <label className='flex items-center gap-2'>
              <input
                type='checkbox'
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className='rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300'>
                Activa (disponible para asignar)
              </span>
            </label>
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
              className='px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors disabled:opacity-50'
            >
              {saving ? "Guardando..." : selected ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal para asignar área a entidad */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title={`Asignar "${selectedAreaForAssign?.name}" a Entidad`}
      >
        <form onSubmit={handleAssignSubmit} className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Entidad *
            </label>
            <select
              value={assignFormData.entityId}
              onChange={(e) =>
                setAssignFormData({
                  ...assignFormData,
                  entityId: e.target.value,
                })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              required
            >
              <option value=''>Seleccionar entidad...</option>
              {selectedAreaForAssign &&
                getAvailableEntities(selectedAreaForAssign).map((entity) => (
                  <option key={entity.id} value={entity.id}>
                    {entity.name} ({entity.branch?.name || "Sin sucursal"})
                  </option>
                ))}
            </select>
            {selectedAreaForAssign &&
              getAvailableEntities(selectedAreaForAssign).length === 0 && (
                <p className='text-sm text-amber-600 mt-1'>
                  Esta área ya está asignada a todas las entidades activas.
                </p>
              )}
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Ubicación específica
              </label>
              <input
                type='text'
                value={assignFormData.location}
                onChange={(e) =>
                  setAssignFormData({
                    ...assignFormData,
                    location: e.target.value,
                  })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                placeholder='Ej: Nave 2, Piso 1'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Área (m²)
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={assignFormData.areaM2}
                onChange={(e) =>
                  setAssignFormData({
                    ...assignFormData,
                    areaM2: e.target.value,
                  })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                placeholder='250.00'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Responsable
            </label>
            <input
              type='text'
              value={assignFormData.responsible}
              onChange={(e) =>
                setAssignFormData({
                  ...assignFormData,
                  responsible: e.target.value,
                })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              placeholder='Nombre del responsable'
            />
          </div>

          <div className='flex gap-4'>
            <label className='flex items-center gap-2'>
              <input
                type='checkbox'
                checked={assignFormData.isActive}
                onChange={(e) =>
                  setAssignFormData({
                    ...assignFormData,
                    isActive: e.target.checked,
                  })
                }
                className='rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300'>
                Activa
              </span>
            </label>
            <label className='flex items-center gap-2'>
              <input
                type='checkbox'
                checked={assignFormData.allowsInventory}
                onChange={(e) =>
                  setAssignFormData({
                    ...assignFormData,
                    allowsInventory: e.target.checked,
                  })
                }
                className='rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300'>
                Permite Inventario
              </span>
            </label>
          </div>

          <div className='flex justify-end gap-3 pt-4'>
            <button
              type='button'
              onClick={() => setShowAssignModal(false)}
              className='px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving || !assignFormData.entityId}
              className='px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50'
            >
              {saving ? "Asignando..." : "Asignar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal para ver/editar asignaciones */}
      <Modal
        isOpen={showAssignmentsModal}
        onClose={() => {
          setShowAssignmentsModal(false);
          setEditingAssignment(null);
        }}
        title={`Asignaciones de "${selectedAreaForView?.name}"`}
        size='lg'
      >
        <div className='space-y-4'>
          {selectedAreaForView?.entities &&
          selectedAreaForView.entities.length > 0 ? (
            <div className='space-y-3'>
              {selectedAreaForView.entities.map((entity) => {
                const pivot = entity.pivot || {};
                const isEditing =
                  editingAssignment &&
                  (editingAssignment.entityId ||
                    editingAssignment.entity_id) === entity.id;

                return (
                  <div
                    key={entity.id}
                    className='bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700'
                  >
                    <div className='flex items-center justify-between mb-2'>
                      <div className='flex items-center gap-2'>
                        <DynamicIcon
                          name='Building'
                          className='w-5 h-5 text-gray-600 dark:text-gray-400'
                        />
                        <span className='font-medium text-gray-900 dark:text-white'>
                          {entity.name}
                        </span>
                        {(pivot.isActive ?? pivot.is_active) ? (
                          <Badge variant='success'>Activa</Badge>
                        ) : (
                          <Badge variant='error'>Inactiva</Badge>
                        )}
                        {(pivot.allowsInventory ?? pivot.allows_inventory) && (
                          <Badge variant='info'>
                            <DynamicIcon name='Package' className='w-3 h-3' />
                            Inventario
                          </Badge>
                        )}
                      </div>
                      <div className='flex items-center gap-2'>
                        {!isEditing && (
                          <>
                            <button
                              onClick={() =>
                                setEditingAssignment({
                                  entityId: entity.id,
                                  location: pivot.location || "",
                                  areaM2: pivot.areaM2 || pivot.area_m2 || "",
                                  responsible: pivot.responsible || "",
                                  isActive:
                                    pivot.isActive ?? pivot.is_active ?? true,
                                  allowsInventory:
                                    pivot.allowsInventory ??
                                    pivot.allows_inventory ??
                                    true,
                                })
                              }
                              className='p-1.5 text-amber-600 hover:bg-amber-100 rounded transition-colors'
                            >
                              <DynamicIcon name='Edit' className='w-4 h-4' />
                            </button>
                            <button
                              onClick={() =>
                                handleUnassign(selectedAreaForView, entity)
                              }
                              className='p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors'
                            >
                              <DynamicIcon name='Unlink' className='w-4 h-4' />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={handleUpdateAssignment}
                        className='space-y-3 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700'
                      >
                        <div className='grid grid-cols-2 gap-3'>
                          <div>
                            <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                              Ubicación
                            </label>
                            <input
                              type='text'
                              value={editingAssignment.location}
                              onChange={(e) =>
                                setEditingAssignment({
                                  ...editingAssignment,
                                  location: e.target.value,
                                })
                              }
                              className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-amber-500'
                              placeholder='Ubicación'
                            />
                          </div>
                          <div>
                            <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                              Área (m²)
                            </label>
                            <input
                              type='number'
                              step='0.01'
                              min='0'
                              value={editingAssignment.areaM2}
                              onChange={(e) =>
                                setEditingAssignment({
                                  ...editingAssignment,
                                  areaM2: e.target.value,
                                })
                              }
                              className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-amber-500'
                              placeholder='m²'
                            />
                          </div>
                        </div>
                        <div>
                          <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                            Responsable
                          </label>
                          <input
                            type='text'
                            value={editingAssignment.responsible}
                            onChange={(e) =>
                              setEditingAssignment({
                                ...editingAssignment,
                                responsible: e.target.value,
                              })
                            }
                            className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-amber-500'
                            placeholder='Responsable'
                          />
                        </div>
                        <div className='flex gap-4'>
                          <label className='flex items-center gap-1.5'>
                            <input
                              type='checkbox'
                              checked={editingAssignment.isActive}
                              onChange={(e) =>
                                setEditingAssignment({
                                  ...editingAssignment,
                                  isActive: e.target.checked,
                                })
                              }
                              className='rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500'
                            />
                            <span className='text-xs text-gray-700 dark:text-gray-300'>
                              Activa
                            </span>
                          </label>
                          <label className='flex items-center gap-1.5'>
                            <input
                              type='checkbox'
                              checked={editingAssignment.allowsInventory}
                              onChange={(e) =>
                                setEditingAssignment({
                                  ...editingAssignment,
                                  allowsInventory: e.target.checked,
                                })
                              }
                              className='rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500'
                            />
                            <span className='text-xs text-gray-700 dark:text-gray-300'>
                              Permite Inventario
                            </span>
                          </label>
                        </div>
                        <div className='flex justify-end gap-2'>
                          <button
                            type='button'
                            onClick={() => setEditingAssignment(null)}
                            className='px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-100'
                          >
                            Cancelar
                          </button>
                          <button
                            type='submit'
                            disabled={saving}
                            className='px-3 py-1.5 text-sm bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50'
                          >
                            {saving ? "Guardando..." : "Guardar"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className='grid grid-cols-3 gap-2 text-sm text-gray-600 dark:text-gray-400'>
                        {pivot.location && (
                          <div className='flex items-center gap-1'>
                            <DynamicIcon
                              name='MapPin'
                              className='w-3.5 h-3.5'
                            />
                            {pivot.location}
                          </div>
                        )}
                        {(pivot.areaM2 || pivot.area_m2) && (
                          <div className='flex items-center gap-1'>
                            <DynamicIcon
                              name='Maximize2'
                              className='w-3.5 h-3.5'
                            />
                            {pivot.areaM2 || pivot.area_m2} m²
                          </div>
                        )}
                        {pivot.responsible && (
                          <div className='flex items-center gap-1'>
                            <DynamicIcon name='User' className='w-3.5 h-3.5' />
                            {pivot.responsible}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
              <DynamicIcon
                name='Unlink'
                className='w-12 h-12 mx-auto mb-3 text-gray-300'
              />
              <p>Esta área no está asignada a ninguna entidad.</p>
            </div>
          )}

          <div className='flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700'>
            <button
              onClick={() => {
                setShowAssignmentsModal(false);
                if (selectedAreaForView) {
                  openAssignModal(selectedAreaForView);
                }
              }}
              className='px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2'
            >
              <DynamicIcon name='Plus' className='w-4 h-4' />
              Asignar a otra entidad
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

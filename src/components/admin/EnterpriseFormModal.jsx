import React, { useState } from "react";
import Modal from "react-modal";
import {
  X,
  Save,
  Globe,
  Clock,
  Plus,
  Check,
  ChevronDown,
  ChevronUp,
  Link,
  Unlink,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageUpload } from "../sistema";
import "../sistema/Modal.css";

// Estado inicial para nuevos horarios
const INITIAL_SCHEDULE = {
  name: "",
  monday_start: "09:00",
  monday_end: "18:00",
  tuesday_start: "09:00",
  tuesday_end: "18:00",
  wednesday_start: "09:00",
  wednesday_end: "18:00",
  thursday_start: "09:00",
  thursday_end: "18:00",
  friday_start: "09:00",
  friday_end: "18:00",
  saturday_start: "",
  saturday_end: "",
  sunday_start: "",
  sunday_end: "",
  late_tolerance_minutes: 15,
};

const days = [
  { key: "monday", label: "Lun" },
  { key: "tuesday", label: "Mar" },
  { key: "wednesday", label: "Mié" },
  { key: "thursday", label: "Jue" },
  { key: "friday", label: "Vie" },
  { key: "saturday", label: "Sáb" },
  { key: "sunday", label: "Dom" },
];

/**
 * Componente para gestionar horarios globales asignados a una empresa
 */
const ScheduleSection = ({
  schedules = [], // Todos los horarios globales
  enterpriseId,
  onCreateSchedule,
  onAssignSchedule,
  onUnassignSchedule,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [showAssignMode, setShowAssignMode] = useState(false);
  const [newSchedule, setNewSchedule] = useState({ ...INITIAL_SCHEDULE });

  // Horarios asignados a esta empresa
  const assignedSchedules = schedules.filter((schedule) =>
    schedule.enterprises?.some((e) => String(e.id) === String(enterpriseId)),
  );

  // Horarios disponibles (no asignados a esta empresa)
  const availableSchedules = schedules.filter(
    (schedule) =>
      !schedule.enterprises?.some((e) => String(e.id) === String(enterpriseId)),
  );

  const handleCreate = async () => {
    if (newSchedule.name) {
      // Crear horario global
      const created = await onCreateSchedule({ ...newSchedule });
      // Si hay enterpriseId, asignar automáticamente
      if (created && enterpriseId) {
        await onAssignSchedule(created.id, enterpriseId, false);
      }
      setNewSchedule({ ...INITIAL_SCHEDULE });
      setShowNewForm(false);
    }
  };

  const handleAssign = async (scheduleId) => {
    await onAssignSchedule(scheduleId, enterpriseId, false);
    setShowAssignMode(false);
  };

  const handleUnassign = async (scheduleId) => {
    await onUnassignSchedule(scheduleId, enterpriseId);
  };

  if (!enterpriseId) {
    return (
      <div className='p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700'>
        <div className='flex items-center gap-2 text-gray-500 dark:text-gray-400'>
          <Clock className='w-5 h-5' />
          <span className='text-sm'>
            Guarda la empresa primero para asignar horarios
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className='border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden'>
      {/* Header colapsable */}
      <button
        type='button'
        onClick={() => setIsExpanded(!isExpanded)}
        className='w-full flex items-center justify-between p-4 bg-linear-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 hover:from-indigo-100 hover:to-purple-100 transition-colors'
      >
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-indigo-100 rounded-lg'>
            <Clock className='w-5 h-5 text-indigo-600' />
          </div>
          <div className='text-left'>
            <h4 className='font-semibold text-gray-900 dark:text-white'>Horarios de Trabajo</h4>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {assignedSchedules.length} horario
              {assignedSchedules.length !== 1 ? "s" : ""} asignado
              {assignedSchedules.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className='w-5 h-5 text-gray-500 dark:text-gray-400' />
        ) : (
          <ChevronDown className='w-5 h-5 text-gray-500 dark:text-gray-400' />
        )}
      </button>

      {/* Contenido expandible */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='overflow-hidden'
          >
            <div className='p-4 space-y-3 bg-white dark:bg-gray-800'>
              {/* Lista de horarios asignados */}
              {assignedSchedules.length > 0 ? (
                <div className='space-y-2'>
                  <p className='text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                    Horarios Asignados
                  </p>
                  {assignedSchedules.map((schedule) => {
                    const pivotData = schedule.enterprises?.find(
                      (e) => String(e.id) === String(enterpriseId),
                    )?.pivot;
                    const isDefault =
                      pivotData?.isDefault || pivotData?.is_default;

                    return (
                      <div
                        key={schedule.id}
                        className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700'
                      >
                        <div className='flex items-center gap-3'>
                          <div className='p-1.5 bg-indigo-100 rounded-md'>
                            <Clock size={14} className='text-indigo-600' />
                          </div>
                          <div>
                            <div className='flex items-center gap-2'>
                              <span className='font-medium text-gray-800 dark:text-white text-sm'>
                                {schedule.name}
                              </span>
                              {isDefault && (
                                <span className='px-1.5 py-0.5 bg-green-100 text-green-700 text-xs rounded-md font-medium'>
                                  Principal
                                </span>
                              )}
                            </div>
                            <div className='flex gap-1 mt-1 flex-wrap'>
                              {days.map((day) => {
                                const start =
                                  schedule[`${day.key}Start`] ||
                                  schedule[`${day.key}_start`];
                                const hasSchedule =
                                  start && start !== "00:00:00";
                                return (
                                  <span
                                    key={day.key}
                                    className={`px-1.5 py-0.5 text-xs rounded ${
                                      hasSchedule
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-gray-200 text-gray-400"
                                    }`}
                                  >
                                    {day.label}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                        <button
                          type='button'
                          onClick={() => handleUnassign(schedule.id)}
                          className='p-1.5 text-orange-500 hover:bg-orange-50 rounded-md transition-colors'
                          title='Desasignar horario'
                        >
                          <Unlink size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className='text-sm text-gray-500 dark:text-gray-400 text-center py-2'>
                  No hay horarios asignados a esta empresa
                </p>
              )}

              {/* Modo asignar horario existente */}
              {showAssignMode ? (
                <div className='p-4 bg-purple-50 rounded-lg border border-purple-100 space-y-3'>
                  <div className='flex items-center justify-between mb-2'>
                    <h5 className='text-sm font-semibold text-purple-800'>
                      Asignar horario existente
                    </h5>
                    <button
                      type='button'
                      onClick={() => setShowAssignMode(false)}
                      className='text-xs text-purple-600 hover:text-purple-800'
                    >
                      Cancelar
                    </button>
                  </div>

                  {availableSchedules.length > 0 ? (
                    <div className='max-h-48 overflow-y-auto space-y-2'>
                      {availableSchedules.map((schedule) => (
                        <button
                          key={schedule.id}
                          type='button'
                          onClick={() => handleAssign(schedule.id)}
                          className='w-full flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-gray-700 hover:border-purple-400 hover:bg-purple-50 transition-colors text-left'
                        >
                          <div className='flex items-center gap-2'>
                            <Clock size={14} className='text-purple-500' />
                            <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              {schedule.name}
                            </span>
                          </div>
                          <Link size={14} className='text-purple-400' />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className='text-sm text-gray-500 dark:text-gray-400 text-center py-4'>
                      Todos los horarios ya están asignados a esta empresa
                    </p>
                  )}
                </div>
              ) : showNewForm ? (
                // Formulario para crear nuevo horario
                <div className='p-4 bg-indigo-50 rounded-lg border border-indigo-100 space-y-3'>
                  <div className='flex items-center justify-between mb-2'>
                    <h5 className='text-sm font-semibold text-indigo-800'>
                      Crear nuevo horario
                    </h5>
                    <button
                      type='button'
                      onClick={() => setShowNewForm(false)}
                      className='text-xs text-indigo-600 hover:text-indigo-800'
                    >
                      Cancelar
                    </button>
                  </div>

                  <input
                    type='text'
                    value={newSchedule.name}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, name: e.target.value })
                    }
                    placeholder='Nombre del horario (ej: Turno Matutino)'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                  />

                  <div className='grid grid-cols-2 gap-2'>
                    <div>
                      <label className='text-xs text-gray-600 dark:text-gray-400 mb-1 block'>
                        Hora entrada (L-V)
                      </label>
                      <input
                        type='time'
                        value={newSchedule.monday_start}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewSchedule({
                            ...newSchedule,
                            monday_start: val,
                            tuesday_start: val,
                            wednesday_start: val,
                            thursday_start: val,
                            friday_start: val,
                          });
                        }}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                      />
                    </div>
                    <div>
                      <label className='text-xs text-gray-600 dark:text-gray-400 mb-1 block'>
                        Hora salida (L-V)
                      </label>
                      <input
                        type='time'
                        value={newSchedule.monday_end}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewSchedule({
                            ...newSchedule,
                            monday_end: val,
                            tuesday_end: val,
                            wednesday_end: val,
                            thursday_end: val,
                            friday_end: val,
                          });
                        }}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                      />
                    </div>
                  </div>

                  <div className='flex-1'>
                    <label className='text-xs text-gray-600 dark:text-gray-400 mb-1 block'>
                      Tolerancia retardo (min)
                    </label>
                    <input
                      type='number'
                      value={newSchedule.late_tolerance_minutes}
                      onChange={(e) =>
                        setNewSchedule({
                          ...newSchedule,
                          late_tolerance_minutes: parseInt(e.target.value) || 0,
                        })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                      min='0'
                    />
                  </div>

                  <button
                    type='button'
                    onClick={handleCreate}
                    disabled={!newSchedule.name}
                    className='w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    <Check size={14} />
                    Crear y Asignar
                  </button>
                </div>
              ) : (
                // Botones para asignar existente o crear nuevo
                <div className='flex gap-2'>
                  {availableSchedules.length > 0 && (
                    <button
                      type='button'
                      onClick={() => setShowAssignMode(true)}
                      className='flex-1 flex items-center justify-center gap-2 p-3 border-2 border-dashed border-purple-300 rounded-lg text-purple-600 hover:border-purple-400 hover:bg-purple-50 transition-colors'
                    >
                      <Link size={16} />
                      <span className='text-sm font-medium'>
                        Asignar Existente
                      </span>
                    </button>
                  )}
                  <button
                    type='button'
                    onClick={() => setShowNewForm(true)}
                    className='flex-1 flex items-center justify-center gap-2 p-3 border-2 border-dashed border-indigo-300 rounded-lg text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50 transition-colors'
                  >
                    <Plus size={16} />
                    <span className='text-sm font-medium'>Crear Nuevo</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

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
  schedules = [],
  onCreateSchedule,
  onAssignSchedule,
  onUnassignSchedule,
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
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-auto overflow-hidden max-h-[90vh] flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
              <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                {isEditing ? "Editar Empresa" : "Nueva Empresa"}
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 rounded-lg transition-all'
              >
                <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </button>
            </div>

            {/* Form */}
            <div className='overflow-y-auto flex-1'>
              <form onSubmit={handleSubmit} className='p-6'>
                <div className='space-y-5'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {/* Nombre */}
                    <div className='md:col-span-2'>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                        Nombre de la Empresa
                      </label>
                      <input
                        type='text'
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                        placeholder='Nombre de la empresa'
                        required
                      />
                    </div>

                    {/* Descripción */}
                    <div className='md:col-span-2'>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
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
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none'
                        placeholder='Descripción breve de la empresa'
                      />
                    </div>

                    {/* Dominio */}
                    <div>
                      <label className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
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
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                      />
                    </div>

                    {/* Estado Activo */}
                    <div className='flex items-center'>
                      <label className='flex items-center gap-3 cursor-pointer p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors w-full'>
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
                          <span className='text-sm font-medium text-gray-700 dark:text-gray-300 block'>
                            Empresa activa
                          </span>
                          <span className='text-xs text-gray-500 dark:text-gray-400'>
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

                  {/* Sección de Horarios */}
                  <div className='pt-2'>
                    <ScheduleSection
                      schedules={schedules}
                      enterpriseId={enterprise?.id}
                      onCreateSchedule={onCreateSchedule}
                      onAssignSchedule={onAssignSchedule}
                      onUnassignSchedule={onUnassignSchedule}
                    />
                  </div>

                  {/* Botones */}
                  <div className='flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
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
                      className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium'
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

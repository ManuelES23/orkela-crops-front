import React, { useEffect, useState } from "react";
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
  Layers,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ImageUpload } from "../sistema";
import { enterprisesAPI } from "../../services/api";
import { useAlert } from "../../contexts/AlertContext";
import "../sistema/Modal.css";

// Raíces conocidas del sistema de "suites espejo" — cada empresa nueva puede
// copiar la estructura de Aplicación/Módulo/Submódulo de una de ellas (ver
// EnterpriseProvisioningService en el backend). El value coincide con el
// slug real de la empresa raíz correspondiente.
const SUITE_ROOTS = [
  { value: "", label: "Ninguna (empresa independiente)" },
  { value: "splendidfarms", label: "Agrícola (espejo de Splendid Farms)" },
  { value: "grupoesplendido", label: "RH (espejo de Grupo Espléndido)" },
  {
    value: "splendidbyporvenir",
    label: "Comercio (espejo de Splendid by Porvenir)",
  },
];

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
 * Componente para gestionar horarios globales asignados a una empresa.
 * Usa un acento índigo/violeta propio (distinto de la marca) para
 * diferenciarse visualmente como una sub-sección dentro del formulario,
 * igual que hacen los submódulos del CRM con sus propios degradados.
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
        aria-expanded={isExpanded}
        className='w-full flex items-center justify-between p-4 bg-linear-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/30 hover:from-indigo-100 hover:to-purple-100 dark:hover:from-indigo-950/60 dark:hover:to-purple-950/50 transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500'
      >
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg'>
            <Clock className='w-5 h-5 text-indigo-600 dark:text-indigo-400' />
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
                          <div className='p-1.5 bg-indigo-100 dark:bg-indigo-900/40 rounded-md'>
                            <Clock size={14} className='text-indigo-600 dark:text-indigo-400' />
                          </div>
                          <div>
                            <div className='flex items-center gap-2'>
                              <span className='font-medium text-gray-800 dark:text-white text-sm'>
                                {schedule.name}
                              </span>
                              {isDefault && (
                                <span className='px-1.5 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs rounded-md font-medium'>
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
                                        ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                                        : "bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500"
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
                          className='p-1.5 text-orange-500 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500'
                          title='Desasignar horario'
                          aria-label={`Desasignar horario ${schedule.name}`}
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
                <div className='p-4 bg-purple-50 dark:bg-purple-950/30 rounded-lg border border-purple-100 dark:border-purple-900/50 space-y-3'>
                  <div className='flex items-center justify-between mb-2'>
                    <h5 className='text-sm font-semibold text-purple-800 dark:text-purple-300'>
                      Asignar horario existente
                    </h5>
                    <button
                      type='button'
                      onClick={() => setShowAssignMode(false)}
                      className='text-xs text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200'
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
                          className='w-full flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-gray-700 hover:border-purple-400 dark:hover:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors text-left'
                        >
                          <div className='flex items-center gap-2'>
                            <Clock size={14} className='text-purple-500 dark:text-purple-400' />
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
                <div className='p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg border border-indigo-100 dark:border-indigo-900/50 space-y-3'>
                  <div className='flex items-center justify-between mb-2'>
                    <h5 className='text-sm font-semibold text-indigo-800 dark:text-indigo-300'>
                      Crear nuevo horario
                    </h5>
                    <button
                      type='button'
                      onClick={() => setShowNewForm(false)}
                      className='text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-200'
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
                    aria-label='Nombre del nuevo horario'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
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
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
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
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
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
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                      min='0'
                    />
                  </div>

                  <button
                    type='button'
                    onClick={handleCreate}
                    disabled={!newSchedule.name}
                    className='w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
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
                      className='flex-1 flex items-center justify-center gap-2 p-3 border-2 border-dashed border-purple-300 dark:border-purple-800 rounded-lg text-purple-600 dark:text-purple-400 hover:border-purple-400 dark:hover:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors'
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
                    className='flex-1 flex items-center justify-center gap-2 p-3 border-2 border-dashed border-indigo-300 dark:border-indigo-800 rounded-lg text-indigo-600 dark:text-indigo-400 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors'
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
  setLogoFile,
  onSubmit,
  schedules = [],
  onCreateSchedule,
  onAssignSchedule,
  onUnassignSchedule,
  onProvisioned,
}) => {
  const isEditing = !!enterprise;
  const shouldReduceMotion = useReducedMotion();
  const { success, error: alertError } = useAlert();

  const [provisioning, setProvisioning] = useState(false);
  // Refleja de inmediato que la suite ya quedó aprovisionada tras un click
  // exitoso, sin esperar a que el refetch del listado (onProvisioned) llegue
  // y vuelva a pasar `enterprise.applicationsCount` actualizado como prop.
  const [justProvisioned, setJustProvisioned] = useState(false);

  // Se resetea al cambiar de empresa (o al abrir el modal para otra) para no
  // arrastrar el estado "recién aprovisionada" de una edición anterior.
  useEffect(() => {
    setJustProvisioned(false);
  }, [enterprise?.id]);

  const isSuiteProvisioned =
    (enterprise?.applicationsCount || 0) > 0 || justProvisioned;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  const handleProvision = async () => {
    setProvisioning(true);
    try {
      const res = await enterprisesAPI.provisionSuite(enterprise.id);
      const { applications, modules, submodules } = res.data.created;
      success(
        applications || modules || submodules
          ? `Estructura creada: ${applications} aplicaciones, ${modules} módulos, ${submodules} submódulos.`
          : "La estructura ya estaba al día — nada nuevo que crear.",
      );
      setJustProvisioned(true);
      onProvisioned?.();
    } catch (err) {
      alertError(err.message || "No se pudo aprovisionar la suite.");
    } finally {
      setProvisioning(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
      contentLabel={isEditing ? "Editar Empresa" : "Nueva Empresa"}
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
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-auto overflow-hidden max-h-[90vh] flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
              <h2 className='font-display text-2xl font-semibold text-gray-900 dark:text-white'>
                {isEditing ? "Editar Empresa" : "Nueva Empresa"}
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                aria-label='Cerrar'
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
                      <label
                        htmlFor='enterprise-name'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                      >
                        Nombre de la Empresa
                      </label>
                      <input
                        id='enterprise-name'
                        type='text'
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
                        placeholder='Nombre de la empresa'
                        required
                      />
                    </div>

                    {/* Descripción */}
                    <div className='md:col-span-2'>
                      <label
                        htmlFor='enterprise-description'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                      >
                        Descripción
                      </label>
                      <textarea
                        id='enterprise-description'
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        rows={3}
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all resize-none'
                        placeholder='Descripción breve de la empresa'
                      />
                    </div>

                    {/* Dominio */}
                    <div>
                      <label
                        htmlFor='enterprise-domain'
                        className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                      >
                        <Globe className='w-4 h-4' />
                        Dominio (opcional)
                      </label>
                      <input
                        id='enterprise-domain'
                        type='text'
                        value={formData.domain}
                        onChange={(e) =>
                          setFormData({ ...formData, domain: e.target.value })
                        }
                        placeholder='www.ejemplo.com'
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
                      />
                    </div>

                    {/* Color de marca */}
                    <div>
                      <label
                        htmlFor='enterprise-color'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                      >
                        Color de la Empresa
                      </label>
                      <div className='flex items-center gap-3 px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-lg'>
                        <input
                          id='enterprise-color'
                          type='color'
                          value={formData.color || "#59b45f"}
                          onChange={(e) =>
                            setFormData({ ...formData, color: e.target.value })
                          }
                          className='w-10 h-10 shrink-0 rounded-md border border-gray-300 dark:border-gray-600 cursor-pointer bg-transparent p-0'
                          title='Elegir color de marca'
                        />
                        <div>
                          <span className='text-sm font-mono text-gray-700 dark:text-gray-300 block uppercase'>
                            {formData.color || "#59b45f"}
                          </span>
                          <span className='text-xs text-gray-500 dark:text-gray-400'>
                            Se usa en el selector de empresa
                          </span>
                        </div>
                      </div>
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
                          className='w-5 h-5 text-brand-600 rounded focus:ring-2 focus:ring-brand-500'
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

                    {/* Suite a espejar */}
                    <div className='md:col-span-2'>
                      <label
                        htmlFor='enterprise-mirror-source'
                        className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                      >
                        <Layers className='w-4 h-4' />
                        Suite a espejar
                      </label>
                      <select
                        id='enterprise-mirror-source'
                        value={formData.mirror_source_slug || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            mirror_source_slug: e.target.value,
                          })
                        }
                        disabled={isSuiteProvisioned}
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed'
                      >
                        {SUITE_ROOTS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <p className='mt-1.5 text-xs text-gray-500 dark:text-gray-400'>
                        {isSuiteProvisioned
                          ? "Esta empresa ya fue aprovisionada — no se puede cambiar de suite."
                          : "Copia la estructura de aplicaciones, módulos y submódulos de la suite elegida al aprovisionar."}
                      </p>
                    </div>

                    {/* Botón de aprovisionamiento — solo al editar una empresa espejo */}
                    {isEditing && formData.mirror_source_slug && (
                      <div className='md:col-span-2 flex items-center justify-between gap-3 p-4 bg-linear-to-r from-teal-50 to-emerald-50 dark:from-teal-950/30 dark:to-emerald-950/20 rounded-xl border border-teal-100 dark:border-teal-900/50'>
                        <div className='flex items-center gap-3'>
                          <div className='p-2 bg-teal-100 dark:bg-teal-900/40 rounded-lg'>
                            <RefreshCw
                              className={`w-5 h-5 text-teal-600 dark:text-teal-400 ${
                                provisioning ? "animate-spin" : ""
                              }`}
                            />
                          </div>
                          <div>
                            <p className='text-sm font-medium text-gray-800 dark:text-white'>
                              {isSuiteProvisioned
                                ? "Estructura ya aprovisionada"
                                : "Estructura pendiente de aprovisionar"}
                            </p>
                            <p className='text-xs text-gray-500 dark:text-gray-400'>
                              Crea (o re-sincroniza) las aplicaciones, módulos
                              y submódulos espejados para esta empresa.
                            </p>
                          </div>
                        </div>
                        <button
                          type='button'
                          onClick={handleProvision}
                          disabled={provisioning}
                          className='shrink-0 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500'
                        >
                          {provisioning
                            ? "Aprovisionando..."
                            : isSuiteProvisioned
                              ? "Re-sincronizar estructura"
                              : "Aprovisionar suite"}
                        </button>
                      </div>
                    )}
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
                    <motion.button
                      type='submit'
                      whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                    >
                      <Save className='w-4 h-4' />
                      {isEditing ? "Actualizar" : "Crear Empresa"}
                    </motion.button>
                    <button
                      type='button'
                      onClick={onClose}
                      className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-gray-400'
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

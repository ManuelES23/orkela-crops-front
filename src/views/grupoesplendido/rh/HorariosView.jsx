import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, Plus, Edit, Trash2, Calendar, Sun, Moon } from "lucide-react";
import { useWorkSchedules } from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../contexts/WorkspaceContext";
import { Modal, Badge, DynamicIcon } from "../../../components/sistema";

const DAYS_OF_WEEK = [
  { key: "monday", label: "Lunes" },
  { key: "tuesday", label: "Martes" },
  { key: "wednesday", label: "Miércoles" },
  { key: "thursday", label: "Jueves" },
  { key: "friday", label: "Viernes" },
  { key: "saturday", label: "Sábado" },
  { key: "sunday", label: "Domingo" },
];

const ScheduleFormModal = ({ isOpen, onClose, schedule, onSave }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    tolerance_minutes: 15,
    is_active: true,
    days: {
      monday: { active: true, start: "08:00", end: "17:00" },
      tuesday: { active: true, start: "08:00", end: "17:00" },
      wednesday: { active: true, start: "08:00", end: "17:00" },
      thursday: { active: true, start: "08:00", end: "17:00" },
      friday: { active: true, start: "08:00", end: "17:00" },
      saturday: { active: false, start: "08:00", end: "13:00" },
      sunday: { active: false, start: null, end: null },
    },
  });

  useEffect(() => {
    if (schedule) {
      // Reconstruir los días desde los campos individuales
      const days = {};
      DAYS_OF_WEEK.forEach(({ key }) => {
        const startKey = `${key}_start`;
        const endKey = `${key}_end`;
        days[key] = {
          active: !!schedule[startKey],
          start: schedule[startKey] || "08:00",
          end: schedule[endKey] || "17:00",
        };
      });

      setFormData({
        name: schedule.name || "",
        description: schedule.description || "",
        tolerance_minutes:
          schedule.toleranceMinutes || schedule.tolerance_minutes || 15,
        is_active: schedule.isActive ?? schedule.is_active ?? true,
        days,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        tolerance_minutes: 15,
        is_active: true,
        days: {
          monday: { active: true, start: "08:00", end: "17:00" },
          tuesday: { active: true, start: "08:00", end: "17:00" },
          wednesday: { active: true, start: "08:00", end: "17:00" },
          thursday: { active: true, start: "08:00", end: "17:00" },
          friday: { active: true, start: "08:00", end: "17:00" },
          saturday: { active: false, start: "08:00", end: "13:00" },
          sunday: { active: false, start: null, end: null },
        },
      });
    }
  }, [schedule]);

  const handleDayChange = (day, field, value) => {
    setFormData({
      ...formData,
      days: {
        ...formData.days,
        [day]: {
          ...formData.days[day],
          [field]: value,
        },
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Convertir el formato de días al formato del backend
    const data = {
      name: formData.name,
      description: formData.description,
      tolerance_minutes: parseInt(formData.tolerance_minutes),
      is_active: formData.is_active,
    };

    // Agregar cada día
    DAYS_OF_WEEK.forEach(({ key }) => {
      const day = formData.days[key];
      data[`${key}_start`] = day.active ? day.start : null;
      data[`${key}_end`] = day.active ? day.end : null;
    });

    onSave(data);
  };

  const applyToAllDays = (weekdaysOnly = false) => {
    const mondaySchedule = formData.days.monday;
    const newDays = { ...formData.days };

    DAYS_OF_WEEK.forEach(({ key }) => {
      if (weekdaysOnly && (key === "saturday" || key === "sunday")) return;
      newDays[key] = { ...mondaySchedule };
    });

    setFormData({ ...formData, days: newDays });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={schedule ? "Editar Horario" : "Nuevo Horario"}
      size='lg'
    >
      <form onSubmit={handleSubmit} className='space-y-6'>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Nombre del Horario *
            </label>
            <input
              type='text'
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder='Ej: Turno Matutino'
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Tolerancia (minutos)
            </label>
            <input
              type='number'
              value={formData.tolerance_minutes}
              onChange={(e) =>
                setFormData({ ...formData, tolerance_minutes: e.target.value })
              }
              min={0}
              max={60}
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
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
            className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            rows={2}
          />
        </div>

        {/* Botones para aplicar a todos los días */}
        <div className='flex gap-2 justify-end'>
          <button
            type='button'
            onClick={() => applyToAllDays(true)}
            className='px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
          >
            Aplicar Lunes a Viernes
          </button>
          <button
            type='button'
            onClick={() => applyToAllDays(false)}
            className='px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
          >
            Aplicar a Todos
          </button>
        </div>

        {/* Configuración por día */}
        <div className='space-y-3'>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
            Horario por Día
          </label>

          {DAYS_OF_WEEK.map(({ key, label }) => (
            <div
              key={key}
              className={`flex items-center gap-4 p-3 rounded-lg border ${
                formData.days[key]?.active
                  ? "bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                  : "bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-600"
              }`}
            >
              <div className='w-28'>
                <label className='flex items-center gap-2 cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={formData.days[key]?.active || false}
                    onChange={(e) =>
                      handleDayChange(key, "active", e.target.checked)
                    }
                    className='rounded'
                  />
                  <span
                    className={`font-medium ${
                      formData.days[key]?.active
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-400"
                    }`}
                  >
                    {label}
                  </span>
                </label>
              </div>

              {formData.days[key]?.active && (
                <>
                  <div className='flex items-center gap-2'>
                    <Sun size={16} className='text-yellow-500' />
                    <input
                      type='time'
                      value={formData.days[key]?.start || "08:00"}
                      onChange={(e) =>
                        handleDayChange(key, "start", e.target.value)
                      }
                      className='px-2 py-1 border rounded dark:bg-gray-600 dark:border-gray-500'
                    />
                  </div>
                  <span className='text-gray-400'>a</span>
                  <div className='flex items-center gap-2'>
                    <Moon size={16} className='text-indigo-500' />
                    <input
                      type='time'
                      value={formData.days[key]?.end || "17:00"}
                      onChange={(e) =>
                        handleDayChange(key, "end", e.target.value)
                      }
                      className='px-2 py-1 border rounded dark:bg-gray-600 dark:border-gray-500'
                    />
                  </div>
                </>
              )}

              {!formData.days[key]?.active && (
                <span className='text-gray-400 text-sm'>Descanso</span>
              )}
            </div>
          ))}
        </div>

        <div className='flex items-center'>
          <input
            type='checkbox'
            id='is_active'
            checked={formData.is_active}
            onChange={(e) =>
              setFormData({ ...formData, is_active: e.target.checked })
            }
            className='mr-2'
          />
          <label
            htmlFor='is_active'
            className='text-sm text-gray-700 dark:text-gray-300'
          >
            Horario Activo
          </label>
        </div>

        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-600'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
          >
            Cancelar
          </button>
          <button
            type='submit'
            className='px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg shadow-lg shadow-blue-600/20 transition-all'
          >
            {schedule ? "Actualizar" : "Crear Horario"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const HorariosView = () => {
  const { submodule } = useWorkspace();
  const { schedules, loading, createSchedule, updateSchedule, deleteSchedule } =
    useWorkSchedules();

  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  const handleCreate = () => {
    setSelectedSchedule(null);
    setIsModalOpen(true);
  };

  const handleEdit = (schedule) => {
    setSelectedSchedule(schedule);
    setIsModalOpen(true);
  };

  const handleDelete = async (schedule) => {
    const confirmed = await confirmDelete(
      `¿Eliminar el horario "${schedule.name}"?`,
    );
    if (confirmed) {
      try {
        await deleteSchedule(schedule.id);
        alert.success("Horario eliminado");
      } catch (err) {
        alert.error(err.message);
      }
    }
  };

  const handleSave = async (data) => {
    try {
      // Agregar enterprise_id para Grupo Espléndido
      const payload = { ...data, enterprise_id: 4 };

      if (selectedSchedule) {
        await updateSchedule(selectedSchedule.id, payload);
        alert.success("Horario actualizado");
      } else {
        await createSchedule(payload);
        alert.success("Horario creado");
      }
      setIsModalOpen(false);
    } catch (err) {
      alert.error(err.message);
    }
  };

  const formatTime = (time) => {
    if (!time) return "-";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getScheduleSummary = (schedule) => {
    const activeDays = DAYS_OF_WEEK.filter(
      ({ key }) => schedule[`${key}_start`],
    ).map(({ label }) => label.substring(0, 3));
    return activeDays.join(", ");
  };

  if (loading && schedules.length === 0) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Clock"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Horarios de Trabajo"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {schedules?.length || 0} horarios configurados
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Horario
        </button>
      </div>

      {/* Grid de horarios */}
      {schedules && schedules.length > 0 ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {schedules.map((schedule, index) => (
            <motion.div
              key={schedule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-500 transition-all p-5 group'
            >
              <div className='flex justify-between items-start mb-4'>
                <div className='flex items-center gap-3'>
                  <div className='p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform'>
                    <Clock className='w-6 h-6 text-white' />
                  </div>
                  <div>
                    <h3 className='font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors'>
                      {schedule.name}
                    </h3>
                    <p className='text-sm text-gray-500 dark:text-gray-400'>
                      Tolerancia:{" "}
                      {schedule.toleranceMinutes || schedule.tolerance_minutes}{" "}
                      min
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    schedule.isActive || schedule.is_active
                      ? "success"
                      : "secondary"
                  }
                >
                  {schedule.isActive || schedule.is_active
                    ? "Activo"
                    : "Inactivo"}
                </Badge>
              </div>

              {schedule.description && (
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
                  {schedule.description}
                </p>
              )}

              {/* Vista resumida de días */}
              <div className='space-y-1.5 mb-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3'>
                {DAYS_OF_WEEK.map(({ key, label }) => {
                  const start =
                    schedule[`${key}Start`] || schedule[`${key}_start`];
                  const end = schedule[`${key}End`] || schedule[`${key}_end`];
                  const isActive = !!start;

                  return (
                    <div
                      key={key}
                      className={`flex justify-between items-center text-sm py-1 px-2 rounded ${
                        isActive
                          ? "text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700"
                          : "text-gray-400"
                      }`}
                    >
                      <span className='w-20 font-medium'>{label}</span>
                      {isActive ? (
                        <span className='font-mono text-blue-600 dark:text-blue-400'>
                          {formatTime(start)} - {formatTime(end)}
                        </span>
                      ) : (
                        <span className='italic text-gray-400'>Descanso</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className='flex justify-end gap-2 pt-3 border-t dark:border-gray-600'>
                <button
                  onClick={() => handleEdit(schedule)}
                  className='flex items-center gap-2 px-3 py-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors text-sm font-medium'
                >
                  <Edit size={16} />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(schedule)}
                  className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className='text-center py-20 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl border-2 border-dashed border-blue-300 dark:border-blue-700'>
          <div className='inline-block p-6 bg-white dark:bg-gray-800 rounded-full shadow-lg mb-6'>
            <Clock className='w-16 h-16 text-blue-600' />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay horarios configurados
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza configurando los horarios de trabajo de tu organización
          </p>
          <button
            onClick={handleCreate}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:shadow-xl hover:shadow-blue-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primer Horario
          </button>
        </div>
      )}

      <ScheduleFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        schedule={selectedSchedule}
        onSave={handleSave}
      />
    </div>
  );
};

export default HorariosView;

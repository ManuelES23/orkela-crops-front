import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Select from "react-select";
import {
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  Clock,
  User,
  Building2,
  Filter,
  Search,
  CalendarDays,
  FileText,
  Upload,
  CheckCircle,
  XCircle,
  Hourglass,
  AlertCircle,
  ThermometerSun,
  UserX,
  Baby,
  Heart,
  Stethoscope,
} from "lucide-react";
import {
  useIncidents,
  useIncidentTypes,
  useEmployees,
} from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../contexts/WorkspaceContext";
import { Modal, Badge, DynamicIcon } from "../../../components/sistema";
import { enterprisesAPI } from "../../../services/api";
import { formatDateShort } from "../../../utils/dateFormatter";

// Estilos para react-select
const selectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "var(--select-bg, #fff)",
    borderColor: state.isFocused ? "#f59e0b" : "#d1d5db",
    borderRadius: "0.5rem",
    minHeight: "42px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(245, 158, 11, 0.2)" : "none",
    "&:hover": { borderColor: "#f59e0b" },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "var(--select-bg, #fff)",
    borderRadius: "0.5rem",
    boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
    zIndex: 50,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#f59e0b"
      : state.isFocused
        ? "#fef3c7"
        : "transparent",
    color: state.isSelected ? "#fff" : "#374151",
    "&:active": { backgroundColor: "#d97706" },
  }),
  singleValue: (base) => ({ ...base, color: "#374151" }),
  input: (base) => ({ ...base, color: "#374151" }),
  placeholder: (base) => ({ ...base, color: "#9ca3af" }),
};

// Iconos por categoría
const categoryIcons = {
  permission: <FileText size={16} />,
  absence: <UserX size={16} />,
  illness: <ThermometerSun size={16} />,
  personal_leave: <User size={16} />,
  bereavement: <Heart size={16} />,
  maternity: <Baby size={16} />,
  paternity: <Baby size={16} />,
  medical: <Stethoscope size={16} />,
  other: <AlertTriangle size={16} />,
};

// Modal de formulario
const IncidentFormModal = ({
  isOpen,
  onClose,
  incident,
  onSave,
  employees,
  incidentTypes,
  categories = [],
  onCreateType,
  saving,
  alert,
}) => {
  const [formData, setFormData] = useState({
    employeeId: "",
    incidentTypeId: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    reason: "",
    document: null,
  });

  // Estado para crear nuevo tipo de incidencia
  const [showNewType, setShowNewType] = useState(false);
  const [newTypeData, setNewTypeData] = useState({
    name: "",
    category: "permission",
    color: "#f59e0b",
    affectsAttendance: false,
    requiresApproval: true,
    isPaid: true,
  });
  const [savingType, setSavingType] = useState(false);

  useEffect(() => {
    if (incident) {
      setFormData({
        employeeId: incident.employeeId || incident.employee_id || "",
        incidentTypeId:
          incident.incidentTypeId || incident.incident_type_id || "",
        startDate: incident.startDate || incident.start_date || "",
        endDate: incident.endDate || incident.end_date || "",
        startTime: incident.startTime || incident.start_time || "",
        endTime: incident.endTime || incident.end_time || "",
        reason: incident.reason || "",
        document: null,
      });
    } else {
      setFormData({
        employeeId: "",
        incidentTypeId: "",
        startDate: "",
        endDate: "",
        startTime: "",
        endTime: "",
        reason: "",
        document: null,
      });
    }
  }, [incident, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      employee_id: formData.employeeId,
      incident_type_id: formData.incidentTypeId,
      start_date: formData.startDate,
      end_date: formData.endDate,
      reason: formData.reason,
    };

    if (formData.startTime) data.start_time = formData.startTime;
    if (formData.endTime) data.end_time = formData.endTime;
    if (formData.document) data.document = formData.document;

    onSave(data);
  };

  const employeeOptions = employees.map((emp) => ({
    value: emp.id,
    label: `${emp.fullName || emp.full_name} - ${emp.employeeNumber || emp.employee_number}`,
  }));

  const typeOptions = incidentTypes.map((type) => ({
    value: type.id,
    label: type.name,
    color: type.color,
    category: type.category,
  }));

  const selectedEmployee = employeeOptions.find(
    (opt) => opt.value === formData.employeeId,
  );
  const selectedType = typeOptions.find(
    (opt) => opt.value === formData.incidentTypeId,
  );

  // Custom option para tipos de incidencia
  const TypeOption = ({ data, innerProps, isSelected }) => (
    <div
      {...innerProps}
      className={`flex items-center gap-2 px-3 py-2 cursor-pointer ${
        isSelected ? "bg-amber-500 text-white" : "hover:bg-amber-50"
      }`}
    >
      <span
        className='w-3 h-3 rounded-full'
        style={{ backgroundColor: data.color }}
      />
      {categoryIcons[data.category]}
      <span>{data.label}</span>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={incident ? "Editar Incidencia" : "Nueva Incidencia"}
      size='lg'
    >
      <form onSubmit={handleSubmit} className='space-y-6'>
        {/* Empleado */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Empleado *
          </label>
          <Select
            value={selectedEmployee}
            onChange={(opt) =>
              setFormData({ ...formData, employeeId: opt?.value || "" })
            }
            options={employeeOptions}
            styles={selectStyles}
            placeholder='Buscar empleado...'
            isClearable
            isSearchable
            isDisabled={!!incident}
          />
        </div>

        {/* Tipo de incidencia */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Tipo de Incidencia *
          </label>
          <div className='flex gap-2'>
            <div className='flex-1'>
              <Select
                value={selectedType}
                onChange={(opt) =>
                  setFormData({ ...formData, incidentTypeId: opt?.value || "" })
                }
                options={typeOptions}
                styles={selectStyles}
                placeholder='Seleccionar tipo...'
                isClearable
                isSearchable
                components={{ Option: TypeOption }}
              />
            </div>
            <button
              type='button'
              onClick={() => setShowNewType(!showNewType)}
              className={`p-2.5 rounded-lg border transition-all ${
                showNewType
                  ? "bg-amber-500 text-white border-amber-500"
                  : "border-gray-300 dark:border-gray-600 hover:bg-amber-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
              }`}
              title={showNewType ? "Cancelar" : "Agregar nuevo tipo"}
            >
              {showNewType ? <X size={20} /> : <Plus size={20} />}
            </button>
          </div>

          {/* Mini formulario para nuevo tipo */}
          <AnimatePresence>
            {showNewType && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-3 p-4 bg-amber-50 dark:bg-gray-800 rounded-lg border border-amber-200 dark:border-amber-800'
              >
                <h4 className='text-sm font-semibold text-amber-800 dark:text-amber-300 mb-3 flex items-center gap-2'>
                  <AlertTriangle size={16} />
                  Nuevo Tipo de Incidencia (Global)
                </h4>
                <div className='space-y-3'>
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Nombre *
                    </label>
                    <input
                      type='text'
                      value={newTypeData.name}
                      onChange={(e) =>
                        setNewTypeData({ ...newTypeData, name: e.target.value })
                      }
                      className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
                      placeholder='Ej: Permiso sin goce de sueldo'
                    />
                  </div>
                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                        Categoría
                      </label>
                      <select
                        value={newTypeData.category}
                        onChange={(e) =>
                          setNewTypeData({
                            ...newTypeData,
                            category: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
                      >
                        <option value='permission'>Permiso</option>
                        <option value='absence'>Falta</option>
                        <option value='illness'>Enfermedad</option>
                        <option value='personal_leave'>Personal</option>
                        <option value='bereavement'>Duelo</option>
                        <option value='maternity'>Maternidad</option>
                        <option value='paternity'>Paternidad</option>
                        <option value='medical'>Médico</option>
                        <option value='other'>Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                        Color
                      </label>
                      <input
                        type='color'
                        value={newTypeData.color}
                        onChange={(e) =>
                          setNewTypeData({
                            ...newTypeData,
                            color: e.target.value,
                          })
                        }
                        className='w-full h-9 px-1 py-1 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer'
                      />
                    </div>
                  </div>
                  <div className='flex flex-wrap gap-4'>
                    <label className='flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400'>
                      <input
                        type='checkbox'
                        checked={newTypeData.requiresApproval}
                        onChange={(e) =>
                          setNewTypeData({
                            ...newTypeData,
                            requiresApproval: e.target.checked,
                          })
                        }
                        className='w-4 h-4 text-amber-500 rounded'
                      />
                      Requiere aprobación
                    </label>
                    <label className='flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400'>
                      <input
                        type='checkbox'
                        checked={newTypeData.isPaid}
                        onChange={(e) =>
                          setNewTypeData({
                            ...newTypeData,
                            isPaid: e.target.checked,
                          })
                        }
                        className='w-4 h-4 text-amber-500 rounded'
                      />
                      Con goce de sueldo
                    </label>
                    <label className='flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400'>
                      <input
                        type='checkbox'
                        checked={newTypeData.affectsAttendance}
                        onChange={(e) =>
                          setNewTypeData({
                            ...newTypeData,
                            affectsAttendance: e.target.checked,
                          })
                        }
                        className='w-4 h-4 text-amber-500 rounded'
                      />
                      Afecta asistencia
                    </label>
                  </div>
                  <button
                    type='button'
                    onClick={async () => {
                      if (!newTypeData.name.trim()) return;
                      setSavingType(true);
                      // Generar código a partir del nombre
                      const code =
                        newTypeData.name
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, "_")
                          .substring(0, 15) +
                        "_" +
                        Date.now().toString().slice(-4);
                      const result = await onCreateType({
                        name: newTypeData.name,
                        code: code,
                        category: newTypeData.category,
                        color: newTypeData.color,
                        affects_attendance: newTypeData.affectsAttendance,
                        requires_approval: newTypeData.requiresApproval,
                        is_paid: newTypeData.isPaid,
                        is_active: true,
                      });
                      setSavingType(false);
                      if (result.success) {
                        setFormData({
                          ...formData,
                          incidentTypeId: result.data.id,
                        });
                        setShowNewType(false);
                        setNewTypeData({
                          name: "",
                          category: "permission",
                          color: "#f59e0b",
                          affectsAttendance: false,
                          requiresApproval: true,
                          isPaid: true,
                        });
                        alert?.success(
                          `Tipo de incidencia "${result.data.name}" creado exitosamente`,
                        );
                      } else {
                        alert?.error(
                          result.message ||
                            "Error al crear el tipo de incidencia",
                        );
                      }
                    }}
                    disabled={!newTypeData.name.trim() || savingType}
                    className='w-full py-2 px-4 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2'
                  >
                    {savingType ? (
                      <>
                        <span className='animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent' />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Check size={16} />
                        Crear y Seleccionar
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Fechas */}
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Fecha Inicio *
            </label>
            <input
              type='date'
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
              required
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Fecha Fin *
            </label>
            <input
              type='date'
              value={formData.endDate}
              onChange={(e) =>
                setFormData({ ...formData, endDate: e.target.value })
              }
              min={formData.startDate}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
              required
            />
          </div>
        </div>

        {/* Horario (opcional - para permisos por horas) */}
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Hora Inicio (opcional)
            </label>
            <input
              type='time'
              value={formData.startTime}
              onChange={(e) =>
                setFormData({ ...formData, startTime: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Hora Fin (opcional)
            </label>
            <input
              type='time'
              value={formData.endTime}
              onChange={(e) =>
                setFormData({ ...formData, endTime: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
            />
          </div>
        </div>
        <p className='text-xs text-gray-500 dark:text-gray-400 -mt-2'>
          * El horario es para permisos por horas (ej: cita médica de 10:00 a
          12:00)
        </p>

        {/* Motivo */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Motivo / Descripción
          </label>
          <textarea
            value={formData.reason}
            onChange={(e) =>
              setFormData({ ...formData, reason: e.target.value })
            }
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
            rows={3}
            placeholder='Describa el motivo de la incidencia...'
          />
        </div>

        {/* Documento adjunto */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Documento Comprobante
          </label>
          <div className='flex items-center gap-4'>
            <label className='flex items-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-amber-500 transition-colors'>
              <Upload size={18} className='text-gray-400' />
              <span className='text-sm text-gray-600 dark:text-gray-400'>
                {formData.document
                  ? formData.document.name
                  : "Seleccionar archivo"}
              </span>
              <input
                type='file'
                accept='.pdf,.jpg,.jpeg,.png'
                onChange={(e) =>
                  setFormData({ ...formData, document: e.target.files[0] })
                }
                className='hidden'
              />
            </label>
            {formData.document && (
              <button
                type='button'
                onClick={() => setFormData({ ...formData, document: null })}
                className='text-red-500 hover:text-red-700'
              >
                <X size={18} />
              </button>
            )}
          </div>
          <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
            Formatos aceptados: PDF, JPG, PNG (máx. 5MB)
          </p>
        </div>

        {/* Botones */}
        <div className='flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-600'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={saving}
            className='px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm transition-all disabled:opacity-50'
          >
            {saving ? "Guardando..." : incident ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Modal de rechazo
const RejectModal = ({ isOpen, onClose, onConfirm, loading }) => {
  const [reason, setReason] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(reason);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='Rechazar Incidencia'
      size='md'
    >
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Motivo del rechazo *
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700'
            rows={4}
            placeholder='Explique el motivo del rechazo...'
            required
          />
        </div>
        <div className='flex justify-end gap-3'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={loading || !reason.trim()}
            className='px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-50'
          >
            {loading ? "Rechazando..." : "Rechazar"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Vista principal
export const IncidenciasView = () => {
  const { submodule } = useWorkspace();
  const {
    incidents,
    loading,
    error,
    fetchIncidents,
    createIncident,
    updateIncident,
    deleteIncident,
    approveIncident,
    rejectIncident,
  } = useIncidents();

  const {
    incidentTypes,
    fetchIncidentTypes,
    createDefaults,
    createIncidentType,
    categories,
  } = useIncidentTypes();
  const { employees, loadEmployees } = useEmployees();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [enterprises, setEnterprises] = useState([]);
  const [enterpriseFilter, setEnterpriseFilter] = useState("");

  useEffect(() => {
    loadEmployees();
    fetchIncidentTypes();
    loadEnterprises();
  }, []);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      if (response.success) {
        setEnterprises(response.data);
      }
    } catch (err) {
      console.error("Error loading enterprises:", err);
    }
  };

  const handleCreateDefaults = async () => {
    if (!enterpriseFilter) {
      alert.warning("Seleccione una empresa primero");
      return;
    }
    const result = await createDefaults(parseInt(enterpriseFilter));
    if (result.success) {
      alert.success("Tipos de incidencia creados exitosamente");
    } else {
      alert.error(result.message || "Error al crear tipos");
    }
  };

  const handleCreate = () => {
    setEditingIncident(null);
    setIsModalOpen(true);
  };

  const handleEdit = (incident) => {
    setEditingIncident(incident);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      const result = editingIncident
        ? await updateIncident(editingIncident.id, data)
        : await createIncident(data);

      if (result.success) {
        alert.success(
          editingIncident
            ? "Incidencia actualizada exitosamente"
            : "Incidencia registrada exitosamente",
        );
        setIsModalOpen(false);
        setEditingIncident(null);
      } else {
        alert.error(result.message || "Error al guardar");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (incident) => {
    const confirmed = await confirmDelete("¿Eliminar esta incidencia?");
    if (confirmed) {
      const result = await deleteIncident(incident.id);
      if (result.success) {
        alert.success("Incidencia eliminada");
      } else {
        alert.error(result.message || "Error al eliminar");
      }
    }
  };

  const handleApprove = async (incident) => {
    const result = await approveIncident(incident.id);
    if (result.success) {
      alert.success("Incidencia aprobada");
    } else {
      alert.error(result.message || "Error al aprobar");
    }
  };

  const handleReject = (incident) => {
    setRejectingId(incident.id);
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = async (reason) => {
    setSaving(true);
    try {
      const result = await rejectIncident(rejectingId, reason);
      if (result.success) {
        alert.success("Incidencia rechazada");
        setIsRejectModalOpen(false);
        setRejectingId(null);
      } else {
        alert.error(result.message || "Error al rechazar");
      }
    } finally {
      setSaving(false);
    }
  };

  // Filtrar incidencias
  const filteredIncidents = incidents.filter((i) => {
    const matchesSearch =
      !searchTerm ||
      (i.employee?.fullName || i.employee?.full_name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (i.employee?.employeeNumber || i.employee?.employee_number || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || i.status === statusFilter;
    const matchesType =
      !typeFilter ||
      (i.incidentTypeId || i.incident_type_id) === parseInt(typeFilter);
    const matchesEnterprise =
      !enterpriseFilter ||
      (i.enterpriseId || i.enterprise_id) === parseInt(enterpriseFilter);

    return matchesSearch && matchesStatus && matchesType && matchesEnterprise;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Hourglass size={16} className='text-yellow-500' />;
      case "approved":
        return <CheckCircle size={16} className='text-green-500' />;
      case "rejected":
        return <XCircle size={16} className='text-red-500' />;
      case "cancelled":
        return <AlertCircle size={16} className='text-gray-500 dark:text-gray-400' />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status, label) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      approved: "bg-green-100 text-green-800 border-green-200 dark:border-gray-700",
      rejected: "bg-red-100 text-red-800 border-red-200 dark:border-gray-700",
      cancelled: "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border-gray-200 dark:border-gray-700",
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${colors[status]}`}
      >
        {getStatusIcon(status)}
        {label}
      </span>
    );
  };

  if (loading && incidents.length === 0) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600'></div>
      </div>
    );
  }

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "AlertTriangle"}
              className='w-7 h-7 text-white'
            />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Incidencias"}
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {submodule?.description ||
                "Permisos, faltas, enfermedades y otras incidencias"}
            </p>
          </div>
        </div>
        <div className='flex gap-2'>
          {incidentTypes.length === 0 && enterpriseFilter && (
            <button
              onClick={handleCreateDefaults}
              className='flex items-center gap-2 px-4 py-2 border border-amber-500 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors'
            >
              Crear Tipos por Defecto
            </button>
          )}
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm transition-all'
          >
            <Plus size={18} />
            Nueva Incidencia
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className='flex flex-wrap gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600'>
        <div className='flex-1 min-w-64'>
          <div className='relative'>
            <Search
              size={18}
              className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
            />
            <input
              type='text'
              placeholder='Buscar por empleado...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
            />
          </div>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
        >
          <option value=''>Todos los estados</option>
          <option value='pending'>Pendientes</option>
          <option value='approved'>Aprobadas</option>
          <option value='rejected'>Rechazadas</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
        >
          <option value=''>Todos los tipos</option>
          {incidentTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
        <select
          value={enterpriseFilter}
          onChange={(e) => setEnterpriseFilter(e.target.value)}
          className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 dark:bg-gray-700'
        >
          <option value=''>Todas las empresas</option>
          {enterprises.map((ent) => (
            <option key={ent.id} value={ent.id}>
              {ent.name}
            </option>
          ))}
        </select>
      </div>

      {/* Lista */}
      <div className='space-y-4'>
        {filteredIncidents.length === 0 ? (
          <div className='text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-600'>
            <div className='w-3 h-3 rounded-full bg-amber-400 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-700 dark:text-gray-300 mb-2'>
              No hay incidencias registradas
            </h3>
            <p className='text-sm text-gray-500 dark:text-gray-400 mb-5'>
              Comienza registrando una nueva incidencia
            </p>
            <button
              onClick={handleCreate}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm transition-colors'
            >
              <Plus size={18} />
              Nueva Incidencia
            </button>
          </div>
        ) : (
          <AnimatePresence>
            {filteredIncidents.map((incident, index) => (
              <motion.div
                key={incident.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600 hover:shadow-md transition-shadow overflow-hidden'
              >
                <div className='p-5'>
                  <div className='flex items-start justify-between'>
                    <div className='flex items-start gap-4'>
                      <div
                        className='w-3 h-3 rounded-full mt-2 shrink-0 ring-4 ring-opacity-20'
                        style={{
                          backgroundColor:
                            incident.incidentType?.color ||
                            incident.incident_type?.color ||
                            "#f59e0b",
                          boxShadow: `0 0 0 4px ${incident.incidentType?.color || incident.incident_type?.color || "#f59e0b"}20`,
                        }}
                      />
                      <div>
                        <h3 className='font-semibold text-gray-900 dark:text-white'>
                          {incident.employee?.fullName ||
                            incident.employee?.full_name}
                        </h3>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>
                          {incident.incidentType?.name ||
                            incident.incident_type?.name}{" "}
                          • {incident.employee?.enterprise?.name}
                        </p>
                        <div className='flex items-center gap-4 mt-2'>
                          <span className='flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300'>
                            <CalendarDays size={14} />
                            {formatDateShort(
                              incident.startDate || incident.start_date,
                            )}
                            {(incident.startDate || incident.start_date) !==
                              (incident.endDate || incident.end_date) &&
                              ` - ${formatDateShort(incident.endDate || incident.end_date)}`}
                          </span>
                          <span className='flex items-center gap-1 text-sm font-medium text-amber-600'>
                            <Clock size={14} />
                            {incident.days}{" "}
                            {incident.days === 1 ? "día" : "días"}
                          </span>
                          {(incident.startTime || incident.start_time) && (
                            <span className='text-sm text-gray-500 dark:text-gray-400'>
                              {incident.startTime || incident.start_time} -{" "}
                              {incident.endTime || incident.end_time}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className='flex items-center gap-3'>
                      {getStatusBadge(
                        incident.status,
                        incident.statusLabel || incident.status_label,
                      )}

                      {/* Documento adjunto */}
                      {(incident.documentUrl || incident.document_url) && (
                        <a
                          href={incident.documentUrl || incident.document_url}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                          title='Ver documento'
                        >
                          <FileText size={18} />
                        </a>
                      )}

                      {/* Acciones según estado */}
                      <div className='flex items-center gap-1'>
                        {incident.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleApprove(incident)}
                              className='p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors'
                              title='Aprobar'
                            >
                              <Check size={18} />
                            </button>
                            <button
                              onClick={() => handleReject(incident)}
                              className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                              title='Rechazar'
                            >
                              <X size={18} />
                            </button>
                            <button
                              onClick={() => handleEdit(incident)}
                              className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                              title='Editar'
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(incident)}
                              className='p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors'
                              title='Eliminar'
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Motivo o razón de rechazo */}
                  {(incident.reason ||
                    incident.rejectionReason ||
                    incident.rejection_reason) && (
                    <div className='mt-4 pt-4 border-t border-gray-100 dark:border-gray-600'>
                      {incident.reason && (
                        <p className='text-sm text-gray-600 dark:text-gray-400'>
                          <span className='font-medium'>Motivo:</span>{" "}
                          {incident.reason}
                        </p>
                      )}
                      {(incident.rejectionReason ||
                        incident.rejection_reason) && (
                        <p className='text-sm text-red-600'>
                          <span className='font-medium'>
                            Motivo de rechazo:
                          </span>{" "}
                          {incident.rejectionReason ||
                            incident.rejection_reason}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Modales */}
      <IncidentFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingIncident(null);
        }}
        incident={editingIncident}
        onSave={handleSave}
        employees={employees}
        incidentTypes={incidentTypes}
        categories={categories}
        onCreateType={createIncidentType}
        saving={saving}
        alert={alert}
      />

      <RejectModal
        isOpen={isRejectModalOpen}
        onClose={() => {
          setIsRejectModalOpen(false);
          setRejectingId(null);
        }}
        onConfirm={handleConfirmReject}
        loading={saving}
      />
    </div>
  );
};

export default IncidenciasView;

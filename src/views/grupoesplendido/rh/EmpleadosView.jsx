import { useState, useEffect, useRef } from "react";
import Select from "react-select";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Search,
  QrCode,
  KeyRound,
  Download,
  Eye,
  UserX,
  Building2,
  Briefcase,
  Calendar,
  Filter,
  MoreVertical,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Clock,
  AlertCircle,
  Camera,
  Sun,
  Award,
  CalendarDays,
  TrendingUp,
  Settings2,
} from "lucide-react";
import {
  useEmployees,
  useDepartments,
  usePositions,
  useWorkSchedules,
  useVacations,
} from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import { useConfirm } from "../../../contexts/ConfirmContext";
import {
  Modal,
  Button,
  Card,
  Badge,
  LoadingScreen,
  DynamicIcon,
} from "../../../components/sistema";
import { useWorkspace } from "../../../contexts/WorkspaceContext";
import QRCode from "react-qr-code";
import { enterprisesAPI } from "../../../services/api";
import {
  formatDate,
  formatDateShort,
  formatDateForInput,
} from "../../../utils/dateFormatter";

// Estilos para react-select
const selectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "var(--select-bg, #fff)",
    borderColor: state.isFocused ? "#3b82f6" : "#d1d5db",
    borderRadius: "0.5rem",
    minHeight: "42px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(59, 130, 246, 0.2)" : "none",
    "&:hover": { borderColor: "#3b82f6" },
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
      ? "#3b82f6"
      : state.isFocused
        ? "#eff6ff"
        : "transparent",
    color: state.isSelected ? "#fff" : "#374151",
    "&:active": { backgroundColor: "#bfdbfe" },
  }),
  singleValue: (base) => ({
    ...base,
    color: "var(--select-text, #374151)",
  }),
  input: (base) => ({
    ...base,
    color: "var(--select-text, #374151)",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#9ca3af",
  }),
};

// Modal para formulario de empleado - REDISEÑADO
const EmployeeFormModal = ({
  isOpen,
  onClose,
  employee,
  enterprises,
  departments,
  positions,
  schedules,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    enterprise_id: "",
    department_id: "",
    position_id: "",
    work_schedule_id: "",
    employee_number: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    curp: "",
    rfc: "",
    nss: "",
    checker_key: "",
    birth_date: "",
    hire_date: "",
    address: "",
    emergency_contact: "",
    emergency_phone: "",
    status: "active",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");

  // Opciones para react-select
  const enterpriseOptions = enterprises.map((e) => ({
    value: e.id,
    label: e.name,
  }));
  const departmentOptions = departments
    .filter(
      (d) =>
        !formData.enterprise_id ||
        String(d.enterpriseId || d.enterprise_id) ===
          String(formData.enterprise_id),
    )
    .map((d) => ({ value: d.id, label: d.name }));
  const positionOptions = positions
    .filter(
      (p) =>
        !formData.department_id ||
        String(p.departmentId || p.department_id) ===
          String(formData.department_id),
    )
    .map((p) => ({ value: p.id, label: p.name }));
  const scheduleOptions = schedules.map((s) => ({
    value: s.id,
    label: s.name,
  }));
  const statusOptions = [
    { value: "active", label: "Activo" },
    { value: "inactive", label: "Inactivo" },
    { value: "on_leave", label: "Con permiso" },
    { value: "suspended", label: "Suspendido" },
  ];

  useEffect(() => {
    if (employee) {
      setFormData({
        enterprise_id: employee.enterpriseId || employee.enterprise_id || "",
        department_id: employee.departmentId || employee.department_id || "",
        position_id: employee.positionId || employee.position_id || "",
        work_schedule_id:
          employee.workScheduleId || employee.work_schedule_id || "",
        employee_number:
          employee.employeeNumber || employee.employee_number || "",
        first_name: employee.firstName || employee.first_name || "",
        last_name: employee.lastName || employee.last_name || "",
        email: employee.email || "",
        phone: employee.phone || "",
        curp: employee.curp || "",
        rfc: employee.rfc || "",
        nss: employee.nss || "",
        checker_key: employee.checkerKey || employee.checker_key || "",
        birth_date: formatDateForInput(
          employee.birthDate || employee.birth_date,
        ),
        hire_date: formatDateForInput(employee.hireDate || employee.hire_date),
        address: employee.address || "",
        emergency_contact:
          employee.emergencyContact || employee.emergency_contact || "",
        emergency_phone:
          employee.emergencyPhone || employee.emergency_phone || "",
        status: employee.status || "active",
      });
      if (employee.photo) {
        setPhotoPreview(employee.photoUrl || employee.photo_url);
      }
    } else {
      setFormData({
        enterprise_id: enterprises[0]?.id || "",
        department_id: "",
        position_id: "",
        work_schedule_id: "",
        employee_number: "",
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        curp: "",
        rfc: "",
        nss: "",
        checker_key: "",
        birth_date: "",
        hire_date: new Date().toISOString().split("T")[0],
        address: "",
        emergency_contact: "",
        emergency_phone: "",
        status: "active",
      });
      setPhotoFile(null);
      setPhotoPreview(null);
      setActiveTab("personal");
    }
  }, [employee, enterprises, isOpen]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Limpiar datos antes de enviar - convertir strings vacíos a null para campos opcionales
    const cleanData = Object.fromEntries(
      Object.entries(formData)
        .filter(([key]) => {
          // No enviar employee_number si es nuevo empleado (el backend lo genera)
          if (!employee && key === "employee_number") return false;
          return true;
        })
        .map(([key, value]) => {
          // Mantener valores válidos, convertir strings vacíos a null
          if (value === "" || value === undefined) {
            return [key, null];
          }
          return [key, value];
        }),
    );
    onSave(cleanData, photoFile);
  };

  const tabs = [
    { id: "personal", label: "Datos Personales", icon: User },
    { id: "laboral", label: "Datos Laborales", icon: Briefcase },
    { id: "documentos", label: "Documentos", icon: CreditCard },
    { id: "emergencia", label: "Contacto Emergencia", icon: AlertCircle },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={employee ? "Editar Empleado" : "Nuevo Empleado"}
      size='xl'
    >
      <form onSubmit={handleSubmit} className='space-y-6'>
        {/* Header con foto y datos básicos */}
        <div className='flex items-start gap-6 p-4 bg-linear-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl'>
          {/* Foto */}
          <div className='relative group'>
            <div className='w-28 h-28 rounded-xl bg-white dark:bg-gray-600 shadow-lg overflow-hidden flex items-center justify-center border-4 border-white dark:border-gray-500'>
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt='Preview'
                  className='w-full h-full object-cover'
                />
              ) : (
                <Users size={40} className='text-gray-300 dark:text-gray-400' />
              )}
            </div>
            <input
              type='file'
              accept='image/*'
              onChange={handlePhotoChange}
              className='hidden'
              id='photo-upload'
            />
            <label
              htmlFor='photo-upload'
              className='absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-xl'
            >
              <Camera size={24} className='text-white' />
            </label>
          </div>

          {/* Info rápida */}
          <div className='grow grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                Nombre(s) *
              </label>
              <input
                type='text'
                value={formData.first_name}
                onChange={(e) =>
                  setFormData({ ...formData, first_name: e.target.value })
                }
                className='w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='Juan'
                required
              />
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                Apellidos *
              </label>
              <input
                type='text'
                value={formData.last_name}
                onChange={(e) =>
                  setFormData({ ...formData, last_name: e.target.value })
                }
                className='w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='Pérez García'
                required
              />
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                Código de Empleado
              </label>
              <input
                type='text'
                value={
                  employee
                    ? formData.employee_number || "Se asignará al guardar"
                    : "Se generará automáticamente"
                }
                disabled
                className='w-full px-3 py-2 bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed font-mono'
              />
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                Estado
              </label>
              <Select
                value={statusOptions.find((o) => o.value === formData.status)}
                onChange={(opt) =>
                  setFormData({ ...formData, status: opt?.value || "active" })
                }
                options={statusOptions}
                styles={selectStyles}
                placeholder='Seleccionar...'
                className='text-sm'
              />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className='flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg'>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type='button'
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <tab.icon size={16} />
              <span className='hidden sm:inline'>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Contenido de tabs */}
        <div className='min-h-[280px]'>
          {/* Tab: Datos Personales */}
          {activeTab === "personal" && (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Mail size={14} className='inline mr-1' /> Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                  placeholder='empleado@empresa.com'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Phone size={14} className='inline mr-1' /> Teléfono
                </label>
                <input
                  type='tel'
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                  placeholder='(000) 000-0000'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Calendar size={14} className='inline mr-1' /> Fecha de
                  Nacimiento
                </label>
                <input
                  type='date'
                  value={formData.birth_date}
                  onChange={(e) =>
                    setFormData({ ...formData, birth_date: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div className='md:col-span-2'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <MapPin size={14} className='inline mr-1' /> Dirección
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                  rows={2}
                  placeholder='Calle, número, colonia, ciudad...'
                />
              </div>
            </div>
          )}

          {/* Tab: Datos Laborales */}
          {activeTab === "laboral" && (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Building2 size={14} className='inline mr-1' /> Empresa *
                </label>
                <Select
                  value={enterpriseOptions.find(
                    (o) => String(o.value) === String(formData.enterprise_id),
                  )}
                  onChange={(opt) =>
                    setFormData({
                      ...formData,
                      enterprise_id: opt?.value || "",
                      department_id: "",
                      position_id: "",
                    })
                  }
                  options={enterpriseOptions}
                  styles={selectStyles}
                  placeholder='Seleccionar empresa...'
                  isClearable
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Users size={14} className='inline mr-1' /> Departamento
                </label>
                <Select
                  value={departmentOptions.find(
                    (o) => String(o.value) === String(formData.department_id),
                  )}
                  onChange={(opt) =>
                    setFormData({
                      ...formData,
                      department_id: opt?.value || "",
                      position_id: "",
                    })
                  }
                  options={departmentOptions}
                  styles={selectStyles}
                  placeholder='Seleccionar departamento...'
                  isClearable
                  isDisabled={!formData.enterprise_id}
                  noOptionsMessage={() =>
                    formData.enterprise_id
                      ? "No hay departamentos"
                      : "Selecciona empresa primero"
                  }
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Briefcase size={14} className='inline mr-1' /> Puesto
                </label>
                <Select
                  value={positionOptions.find(
                    (o) => String(o.value) === String(formData.position_id),
                  )}
                  onChange={(opt) =>
                    setFormData({ ...formData, position_id: opt?.value || "" })
                  }
                  options={positionOptions}
                  styles={selectStyles}
                  placeholder='Seleccionar puesto...'
                  isClearable
                  isDisabled={!formData.department_id}
                  noOptionsMessage={() =>
                    formData.department_id
                      ? "No hay puestos"
                      : "Selecciona departamento primero"
                  }
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Clock size={14} className='inline mr-1' /> Horario de Trabajo
                </label>
                <Select
                  value={scheduleOptions.find(
                    (o) =>
                      String(o.value) === String(formData.work_schedule_id),
                  )}
                  onChange={(opt) =>
                    setFormData({
                      ...formData,
                      work_schedule_id: opt?.value || "",
                    })
                  }
                  options={scheduleOptions}
                  styles={selectStyles}
                  placeholder='Seleccionar horario...'
                  isClearable
                  noOptionsMessage={() => "No hay horarios registrados"}
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Calendar size={14} className='inline mr-1' /> Fecha de
                  Ingreso *
                </label>
                <input
                  type='date'
                  value={formData.hire_date}
                  onChange={(e) =>
                    setFormData({ ...formData, hire_date: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                  required
                />
              </div>
            </div>
          )}

          {/* Tab: Documentos */}
          {activeTab === "documentos" && (
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  CURP
                </label>
                <input
                  type='text'
                  value={formData.curp}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      curp: e.target.value.toUpperCase(),
                    })
                  }
                  maxLength={18}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 font-mono'
                  placeholder='XXXX000000XXXXXX00'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  RFC
                </label>
                <input
                  type='text'
                  value={formData.rfc}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      rfc: e.target.value.toUpperCase(),
                    })
                  }
                  maxLength={13}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 font-mono'
                  placeholder='XXXX000000XXX'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  NSS (IMSS)
                </label>
                <input
                  type='text'
                  value={formData.nss}
                  onChange={(e) =>
                    setFormData({ ...formData, nss: e.target.value })
                  }
                  maxLength={11}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 font-mono'
                  placeholder='00000000000'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  ID / Llave Checador
                </label>
                <input
                  type='text'
                  value={formData.checker_key}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      checker_key: e.target.value.toUpperCase(),
                    })
                  }
                  maxLength={50}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 font-mono'
                  placeholder='Ej. CHK-000123'
                />
              </div>
            </div>
          )}

          {/* Tab: Contacto de Emergencia */}
          {activeTab === "emergencia" && (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <User size={14} className='inline mr-1' /> Nombre del Contacto
                </label>
                <input
                  type='text'
                  value={formData.emergency_contact}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergency_contact: e.target.value,
                    })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                  placeholder='Nombre completo'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  <Phone size={14} className='inline mr-1' /> Teléfono de
                  Emergencia
                </label>
                <input
                  type='tel'
                  value={formData.emergency_phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergency_phone: e.target.value,
                    })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500'
                  placeholder='(000) 000-0000'
                />
              </div>
              <div className='md:col-span-2 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg'>
                <p className='text-sm text-amber-700 dark:text-amber-400'>
                  <AlertCircle size={16} className='inline mr-2' />
                  Este contacto será notificado en caso de emergencia laboral.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer con botones */}
        <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-600'>
          <button
            type='button'
            onClick={onClose}
            className='px-5 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors font-medium'
          >
            Cancelar
          </button>
          <button
            type='submit'
            className='px-5 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg shadow-lg shadow-blue-600/25 transition-all font-medium'
          >
            {employee ? "Actualizar Empleado" : "Crear Empleado"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Modal para ver credencial con QR
const CredentialModal = ({
  isOpen,
  onClose,
  employee,
  onRegenerateQR,
  onRegeneratePIN,
}) => {
  if (!employee) return null;

  const fullName = `${employee.firstName || employee.first_name} ${employee.lastName || employee.last_name}`;
  const qrCode = employee.qrCode || employee.qr_code;
  const pin = employee.pin;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Credencial del Empleado'>
      <div className='text-center space-y-6'>
        {/* Foto y datos básicos */}
        <div className='flex flex-col items-center'>
          <div className='w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden mb-4'>
            {employee.photoUrl || employee.photo_url ? (
              <img
                src={employee.photoUrl || employee.photo_url}
                alt={fullName}
                className='w-full h-full object-cover'
              />
            ) : (
              <Users size={60} className='w-full h-full p-6 text-gray-400' />
            )}
          </div>
          <h3 className='text-xl font-bold dark:text-white'>{fullName}</h3>
          <p className='text-gray-500 dark:text-gray-400'>
            {employee.employeeNumber || employee.employee_number}
          </p>
          <p className='text-sm text-gray-400'>
            {employee.position?.name} - {employee.department?.name}
          </p>
        </div>

        {/* Código QR */}
        <div className='p-4 bg-white dark:bg-gray-800 rounded-lg inline-block mx-auto'>
          <QRCode value={qrCode || "INVALID"} size={180} />
        </div>
        <p className='text-sm text-gray-500 dark:text-gray-400 font-mono'>
          {qrCode}
        </p>

        {/* PIN */}
        <div className='p-4 bg-gray-100 dark:bg-gray-700 rounded-lg'>
          <p className='text-sm text-gray-500 dark:text-gray-400 mb-1'>
            PIN de acceso
          </p>
          <p className='text-3xl font-mono font-bold dark:text-white tracking-widest'>
            {pin || "------"}
          </p>
        </div>

        {/* Acciones */}
        <div className='flex justify-center gap-4'>
          <Button
            variant='secondary'
            onClick={() => onRegenerateQR(employee.id)}
          >
            <QrCode size={16} className='mr-2' />
            Nuevo QR
          </Button>
          <Button
            variant='secondary'
            onClick={() => onRegeneratePIN(employee.id)}
          >
            <KeyRound size={16} className='mr-2' />
            Nuevo PIN
          </Button>
          <Button variant='primary' onClick={() => window.print()}>
            <Download size={16} className='mr-2' />
            Imprimir
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// Modal de detalle del empleado con información de vacaciones
const EmployeeDetailModal = ({
  isOpen,
  onClose,
  employee,
  vacationInfo,
  loadingVacation,
  onAdjustVacation,
  savingAdjustment,
}) => {
  const [showAdjustment, setShowAdjustment] = useState(false);
  const [adjustmentDays, setAdjustmentDays] = useState(0);
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [adjustmentYear, setAdjustmentYear] = useState(
    new Date().getFullYear(),
  );

  useEffect(() => {
    if (isOpen) {
      setShowAdjustment(false);
      setAdjustmentDays(0);
      setAdjustmentReason("");
      setAdjustmentYear(new Date().getFullYear());
    }
  }, [isOpen]);

  if (!employee) return null;

  const fullName =
    employee.fullName ||
    employee.full_name ||
    `${employee.firstName || employee.first_name} ${employee.lastName || employee.last_name}`;

  // Datos de vacaciones - buscar en ambos formatos (camelCase y snake_case)
  const accumulated = vacationInfo?.accumulated || {};
  const currentBalance =
    vacationInfo?.currentBalance || vacationInfo?.current_balance || {};

  const totalAccumulated =
    accumulated.totalAccumulatedDays ??
    accumulated.total_accumulated_days ??
    currentBalance.totalDays ??
    currentBalance.total_days ??
    0;
  const totalUsed =
    accumulated.totalUsedDays ??
    accumulated.total_used_days ??
    currentBalance.usedDays ??
    currentBalance.used_days ??
    0;
  const totalPending =
    accumulated.totalPendingDays ??
    accumulated.total_pending_days ??
    currentBalance.pendingDays ??
    currentBalance.pending_days ??
    0;
  const totalAdjustment =
    accumulated.totalAdjustmentDays ??
    accumulated.total_adjustment_days ??
    currentBalance.adjustmentDays ??
    currentBalance.adjustment_days ??
    0;
  const totalAvailable =
    accumulated.totalAvailableDays ??
    accumulated.total_available_days ??
    currentBalance.availableDays ??
    currentBalance.available_days ??
    0;
  const breakdown = accumulated.breakdown || [];

  // Si no hay datos acumulados, usar entitled_days
  const entitledDays =
    vacationInfo?.entitledDays ?? vacationInfo?.entitled_days ?? 0;
  const displayAvailable = totalAvailable > 0 ? totalAvailable : entitledDays;
  const displayTotal =
    totalAccumulated > 0 ? totalAccumulated + totalAdjustment : entitledDays;

  const handleSubmitAdjustment = async (e) => {
    e.preventDefault();
    await onAdjustVacation(
      employee.id,
      adjustmentDays,
      adjustmentReason,
      adjustmentYear,
    );
    setShowAdjustment(false);
    setAdjustmentDays(0);
    setAdjustmentReason("");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='Detalle del Empleado'
      size='xl'
    >
      <div className='space-y-6'>
        {/* Información básica del empleado */}
        <div className='flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl'>
          <div className='w-20 h-20 rounded-full bg-linear-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0'>
            {employee.photo || employee.photoUrl || employee.photo_url ? (
              <img
                src={employee.photo || employee.photoUrl || employee.photo_url}
                alt={fullName}
                className='w-full h-full rounded-full object-cover'
              />
            ) : (
              fullName?.charAt(0)?.toUpperCase()
            )}
          </div>
          <div className='flex-1'>
            <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
              {fullName}
            </h3>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {employee.employeeNumber || employee.employee_number}
            </p>
            <div className='flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400'>
              <span className='flex items-center gap-1'>
                <Building2 size={14} />
                {employee.enterprise?.name || "Sin empresa"}
              </span>
              <span className='flex items-center gap-1'>
                <Briefcase size={14} />
                {employee.position?.name || "Sin puesto"}
              </span>
            </div>
            <div className='flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400'>
              <span className='flex items-center gap-1'>
                <Calendar size={14} />
                Ingreso:{" "}
                {formatDateShort(employee.hireDate || employee.hire_date)}
              </span>
              <span className='flex items-center gap-1'>
                <Clock size={14} />
                {employee.workSchedule?.name ||
                  employee.work_schedule?.name ||
                  "Sin horario asignado"}
              </span>
            </div>
            <div className='flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400'>
              {employee.email && (
                <span className='flex items-center gap-1'>
                  <Mail size={14} />
                  {employee.email}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Sección de Vacaciones */}
        <div className='border-t dark:border-gray-600 pt-4'>
          <div className='flex items-center justify-between mb-4'>
            <h4 className='text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
              <Sun size={20} className='text-amber-500' />
              Información de Vacaciones
            </h4>
            {!showAdjustment && (
              <button
                onClick={() => setShowAdjustment(true)}
                className='flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 rounded-lg transition-colors'
              >
                <Settings2 size={16} />
                Ajustar Días
              </button>
            )}
          </div>

          {loadingVacation ? (
            <div className='flex items-center justify-center h-32'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600'></div>
            </div>
          ) : vacationInfo ? (
            <div className='space-y-4'>
              {/* Días disponibles destacados */}
              <div className='bg-linear-to-r from-emerald-500 to-teal-500 rounded-xl p-4 text-white text-center shadow-lg'>
                <span className='text-sm opacity-90 block mb-1'>
                  Días Disponibles
                </span>
                <span className='text-4xl font-bold'>{displayAvailable}</span>
                <span className='text-sm opacity-75 block mt-1'>
                  de {displayTotal} días acumulados
                </span>
              </div>

              {/* Grid de información */}
              <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                <div className='bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center'>
                  <span className='text-xs text-gray-500 dark:text-gray-400 block'>
                    Antigüedad
                  </span>
                  <span className='text-lg font-bold text-emerald-600'>
                    {vacationInfo.seniorityText ||
                      vacationInfo.seniority_text ||
                      "N/A"}
                  </span>
                </div>
                <div className='bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center'>
                  <span className='text-xs text-gray-500 dark:text-gray-400 block'>
                    Este año
                  </span>
                  <span className='text-lg font-bold text-blue-600'>
                    {entitledDays} días
                  </span>
                </div>
                <div className='bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center'>
                  <span className='text-xs text-gray-500 dark:text-gray-400 block'>
                    Usados
                  </span>
                  <span className='text-lg font-bold text-red-500'>
                    {totalUsed}
                  </span>
                </div>
                <div className='bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center'>
                  <span className='text-xs text-gray-500 dark:text-gray-400 block'>
                    Pendientes
                  </span>
                  <span className='text-lg font-bold text-yellow-600'>
                    {totalPending}
                  </span>
                </div>
              </div>

              {/* Desglose por año */}
              {breakdown.length > 0 && (
                <div className='bg-white dark:bg-gray-800 rounded-lg p-3 border dark:border-gray-600'>
                  <h5 className='text-xs font-medium text-gray-500 dark:text-gray-400 mb-2'>
                    Desglose por año de servicio
                  </h5>
                  <div className='flex flex-wrap gap-2'>
                    {breakdown.map((item) => (
                      <span
                        key={item.year}
                        className='px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs'
                      >
                        Año {item.year}:{" "}
                        <strong>
                          {item.entitledDays || item.entitled_days}
                        </strong>{" "}
                        días
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Info de ajuste */}
              {totalAdjustment !== 0 && (
                <div className='p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm'>
                  <span className='text-blue-700 dark:text-blue-300'>
                    <strong>Ajuste aplicado:</strong>{" "}
                    {totalAdjustment > 0 ? "+" : ""}
                    {totalAdjustment} días
                    {(vacationInfo.currentBalance?.adjustmentReason ||
                      vacationInfo.currentBalance?.adjustment_reason) && (
                      <span className='text-gray-500 dark:text-gray-400 ml-2'>
                        (
                        {vacationInfo.currentBalance.adjustmentReason ||
                          vacationInfo.currentBalance.adjustment_reason}
                        )
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className='text-center text-gray-500 dark:text-gray-400 py-8'>
              No se pudo cargar la información de vacaciones
            </div>
          )}

          {/* Formulario de ajuste */}
          {showAdjustment && (
            <form
              onSubmit={handleSubmitAdjustment}
              className='mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl space-y-4 border border-blue-200 dark:border-blue-800'
            >
              <div className='flex items-center justify-between'>
                <h5 className='font-semibold text-blue-800 dark:text-blue-200'>
                  Ajustar días de vacaciones
                </h5>
                <button
                  type='button'
                  onClick={() => setShowAdjustment(false)}
                  className='text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                >
                  ✕
                </button>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Año
                  </label>
                  <select
                    value={adjustmentYear}
                    onChange={(e) =>
                      setAdjustmentYear(parseInt(e.target.value))
                    }
                    className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
                  >
                    {[...Array(3)].map((_, i) => {
                      const y = new Date().getFullYear() - 1 + i;
                      return (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Días de ajuste *
                  </label>
                  <input
                    type='number'
                    value={adjustmentDays}
                    onChange={(e) =>
                      setAdjustmentDays(parseInt(e.target.value) || 0)
                    }
                    className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
                    min='-365'
                    max='365'
                    required
                  />
                </div>
              </div>

              {adjustmentDays !== 0 && (
                <div
                  className={`p-2 rounded text-sm ${adjustmentDays > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                >
                  {adjustmentDays > 0
                    ? `+${adjustmentDays} días se agregarán`
                    : `${adjustmentDays} días se restarán`}
                </div>
              )}

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Motivo *
                </label>
                <textarea
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
                  rows={2}
                  placeholder='Ej: Días del año anterior, corrección...'
                  required
                />
              </div>

              <div className='flex justify-end gap-2'>
                <button
                  type='button'
                  onClick={() => setShowAdjustment(false)}
                  className='px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
                >
                  Cancelar
                </button>
                <button
                  type='submit'
                  disabled={
                    savingAdjustment ||
                    !adjustmentReason.trim() ||
                    adjustmentDays === 0
                  }
                  className='px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50'
                >
                  {savingAdjustment ? "Aplicando..." : "Aplicar Ajuste"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Botones */}
        <div className='flex justify-end pt-4 border-t dark:border-gray-600'>
          <Button variant='secondary' onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export const EmpleadosView = () => {
  const { submodule } = useWorkspace();
  const {
    employees,
    loading,
    pagination,
    loadEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    regenerateQR,
    regeneratePIN,
    getCredential,
  } = useEmployees();

  const { departments, loadDepartments } = useDepartments(false);
  const { positions, loadPositions } = usePositions(false);
  const { schedules, loadSchedules } = useWorkSchedules(false);
  const { getEmployeeVacationInfo, applyAdjustment } = useVacations();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isCredentialModalOpen, setIsCredentialModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [enterprises, setEnterprises] = useState([]);

  // Estado para vacaciones del empleado seleccionado
  const [vacationInfo, setVacationInfo] = useState(null);
  const [loadingVacation, setLoadingVacation] = useState(false);
  const [savingAdjustment, setSavingAdjustment] = useState(false);

  // Filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEnterprise, setFilterEnterprise] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Ref para evitar búsqueda en montaje inicial
  const isInitialMount = useRef(true);

  useEffect(() => {
    loadDepartments();
    loadPositions();
    loadSchedules();
    loadEnterprises();
  }, []);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error cargando empresas:", err);
    }
  };

  const handleSearch = () => {
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (filterEnterprise) params.enterprise_id = filterEnterprise;
    if (filterStatus) params.status = filterStatus;
    loadEmployees(params);
  };

  useEffect(() => {
    // Evitar búsqueda en el montaje inicial
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const delayDebounce = setTimeout(() => {
      handleSearch();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm, filterEnterprise, filterStatus]);

  const handleCreate = () => {
    setSelectedEmployee(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setIsFormModalOpen(true);
  };

  const handleDelete = async (employee) => {
    const name = `${employee.firstName || employee.first_name} ${employee.lastName || employee.last_name}`;
    const confirmed = await confirmDelete(`¿Eliminar al empleado "${name}"?`);
    if (confirmed) {
      try {
        await deleteEmployee(employee.id);
        alert.success("Empleado eliminado");
      } catch (err) {
        alert.error(err.message);
      }
    }
  };

  const handleShowCredential = async (employee) => {
    try {
      const credential = await getCredential(employee.id);
      setSelectedEmployee({ ...employee, ...credential });
      setIsCredentialModalOpen(true);
    } catch (err) {
      alert.error("Error obteniendo credencial");
    }
  };

  const handleShowDetail = async (employee) => {
    setSelectedEmployee(employee);
    setIsDetailModalOpen(true);
    setLoadingVacation(true);
    setVacationInfo(null);

    try {
      const result = await getEmployeeVacationInfo(employee.id);
      if (result.success) {
        setVacationInfo(result.data);
      } else {
        console.error("Error cargando vacaciones:", result.message);
      }
    } catch (err) {
      console.error("Error cargando vacaciones:", err);
    } finally {
      setLoadingVacation(false);
    }
  };

  const handleAdjustVacation = async (employeeId, days, reason, year) => {
    setSavingAdjustment(true);
    try {
      await applyAdjustment(employeeId, days, reason, year);
      alert.success("Ajuste aplicado correctamente");
      // Recargar info de vacaciones
      const result = await getEmployeeVacationInfo(employeeId);
      if (result.success) {
        setVacationInfo(result.data);
      }
    } catch (err) {
      alert.error(err.message || "Error aplicando ajuste");
    } finally {
      setSavingAdjustment(false);
    }
  };

  const handleSave = async (data, photoFile) => {
    try {
      if (selectedEmployee) {
        await updateEmployee(selectedEmployee.id, data, photoFile);
        alert.success("Empleado actualizado");
      } else {
        await createEmployee(data, photoFile);
        alert.success("Empleado creado");
      }
      setIsFormModalOpen(false);
    } catch (err) {
      alert.error(err.message);
    }
  };

  const handleRegenerateQR = async (id) => {
    try {
      const result = await regenerateQR(id);
      setSelectedEmployee((prev) => ({
        ...prev,
        qrCode: result.qrCode || result.qr_code,
      }));
      alert.success("Código QR regenerado");
    } catch (err) {
      alert.error(err.message);
    }
  };

  const handleRegeneratePIN = async (id) => {
    try {
      const result = await regeneratePIN(id);
      setSelectedEmployee((prev) => ({ ...prev, pin: result.pin }));
      alert.success("PIN regenerado");
    } catch (err) {
      alert.error(err.message);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: { variant: "success", label: "Activo" },
      inactive: { variant: "secondary", label: "Inactivo" },
      on_leave: { variant: "warning", label: "Con permiso" },
      suspended: { variant: "danger", label: "Suspendido" },
      terminated: { variant: "danger", label: "Dado de baja" },
    };
    const config = variants[status] || variants.inactive;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (loading && employees.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <div className='p-6'>
      {/* Header */}
      <div className='flex justify-between items-center mb-6'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Users"}
              className='w-7 h-7 text-white'
            />
          </div>
          <div>
            <h1 className='text-2xl font-bold dark:text-white'>
              {submodule?.name || "Empleados"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>
              {submodule?.description ||
                "Gestión de personal de todas las empresas"}
            </p>
          </div>
        </div>
        <Button onClick={handleCreate} variant='primary'>
          <Plus size={18} className='mr-2' />
          Nuevo Empleado
        </Button>
      </div>

      {/* Filtros */}
      <Card className='mb-6'>
        <div className='p-4 flex flex-col md:flex-row gap-4'>
          <div className='flex-1 relative'>
            <Search
              size={18}
              className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
            />
            <input
              type='text'
              placeholder='Buscar por nombre, número o email...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
          <select
            value={filterEnterprise}
            onChange={(e) => setFilterEnterprise(e.target.value)}
            className='px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
          >
            <option value=''>Todas las empresas</option>
            {enterprises.map((ent) => (
              <option key={ent.id} value={ent.id}>
                {ent.name}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className='px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
          >
            <option value=''>Todos los estados</option>
            <option value='active'>Activos</option>
            <option value='inactive'>Inactivos</option>
            <option value='on_leave'>Con permiso</option>
            <option value='suspended'>Suspendidos</option>
            <option value='terminated'>Dados de baja</option>
          </select>
        </div>
      </Card>

      {/* Tabla de empleados */}
      <Card>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Empleado
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Empresa
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Departamento / Puesto
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Ingreso
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Estado
                </th>
                <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {employees.map((emp) => (
                <tr
                  key={emp.id}
                  className='hover:bg-gray-50 dark:hover:bg-gray-700'
                >
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600 overflow-hidden shrink-0'>
                        {emp.photoUrl || emp.photo_url ? (
                          <img
                            src={emp.photoUrl || emp.photo_url}
                            alt=''
                            className='w-full h-full object-cover'
                          />
                        ) : (
                          <Users className='w-full h-full p-2 text-gray-400' />
                        )}
                      </div>
                      <div>
                        <p className='font-medium dark:text-white'>
                          {emp.firstName || emp.first_name}{" "}
                          {emp.lastName || emp.last_name}
                        </p>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>
                          {emp.employeeNumber || emp.employee_number}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                      <Building2 size={14} />
                      {emp.enterprise?.name}
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <p className='text-sm dark:text-white'>
                      {emp.department?.name || "-"}
                    </p>
                    <p className='text-sm text-gray-500 dark:text-gray-400'>
                      {emp.position?.name || "-"}
                    </p>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400'>
                    <div className='flex items-center gap-2'>
                      <Calendar size={14} />
                      {formatDateShort(emp.hireDate || emp.hire_date)}
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    {getStatusBadge(emp.status)}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-right'>
                    <div className='flex justify-end gap-1'>
                      <button
                        onClick={() => handleShowDetail(emp)}
                        className='p-2 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg'
                        title='Ver detalle'
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleShowCredential(emp)}
                        className='p-2 text-purple-600 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg'
                        title='Ver credencial'
                      >
                        <QrCode size={18} />
                      </button>
                      <button
                        onClick={() => handleEdit(emp)}
                        className='p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg'
                        title='Editar'
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(emp)}
                        className='p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg'
                        title='Eliminar'
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {employees.length === 0 && (
            <div className='p-12 text-center text-gray-500 dark:text-gray-400'>
              <Users size={48} className='mx-auto mb-4 opacity-50' />
              <p>No se encontraron empleados</p>
            </div>
          )}
        </div>

        {/* Paginación */}
        {pagination.lastPage > 1 && (
          <div className='p-4 border-t dark:border-gray-600 flex justify-between items-center'>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Mostrando {employees.length} de {pagination.total} empleados
            </p>
            <div className='flex gap-2'>
              <Button
                variant='secondary'
                size='sm'
                disabled={pagination.currentPage === 1}
                onClick={() =>
                  loadEmployees({ page: pagination.currentPage - 1 })
                }
              >
                Anterior
              </Button>
              <span className='px-4 py-2 text-sm dark:text-white'>
                Página {pagination.currentPage} de {pagination.lastPage}
              </span>
              <Button
                variant='secondary'
                size='sm'
                disabled={pagination.currentPage === pagination.lastPage}
                onClick={() =>
                  loadEmployees({ page: pagination.currentPage + 1 })
                }
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Modals */}
      <EmployeeFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        employee={selectedEmployee}
        enterprises={enterprises}
        departments={departments}
        positions={positions}
        schedules={schedules}
        onSave={handleSave}
      />

      <CredentialModal
        isOpen={isCredentialModalOpen}
        onClose={() => setIsCredentialModalOpen(false)}
        employee={selectedEmployee}
        onRegenerateQR={handleRegenerateQR}
        onRegeneratePIN={handleRegeneratePIN}
      />

      <EmployeeDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        employee={selectedEmployee}
        vacationInfo={vacationInfo}
        loadingVacation={loadingVacation}
        onAdjustVacation={handleAdjustVacation}
        savingAdjustment={savingAdjustment}
      />
    </div>
  );
};

export default EmpleadosView;

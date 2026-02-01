import { useState, useEffect } from "react";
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
} from "lucide-react";
import {
  useEmployees,
  useDepartments,
  usePositions,
} from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import { useConfirm } from "../../../contexts/ConfirmContext";
import {
  Modal,
  Button,
  Card,
  Badge,
  LoadingScreen,
} from "../../../components/sistema";
import QRCode from "react-qr-code";
import { enterprisesAPI } from "../../../services/api";

// Modal para formulario de empleado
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
    birth_date: "",
    hire_date: "",
    address: "",
    emergency_contact: "",
    emergency_phone: "",
    status: "active",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const filteredDepartments = departments.filter(
    (d) =>
      !formData.enterprise_id ||
      d.enterpriseId === formData.enterprise_id ||
      d.enterprise_id === formData.enterprise_id,
  );
  const filteredPositions = positions.filter(
    (p) =>
      !formData.department_id ||
      p.departmentId === formData.department_id ||
      p.department_id === formData.department_id,
  );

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
        birth_date: employee.birthDate || employee.birth_date || "",
        hire_date: employee.hireDate || employee.hire_date || "",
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
        birth_date: "",
        hire_date: new Date().toISOString().split("T")[0],
        address: "",
        emergency_contact: "",
        emergency_phone: "",
        status: "active",
      });
      setPhotoFile(null);
      setPhotoPreview(null);
    }
  }, [employee, enterprises]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, photoFile);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={employee ? "Editar Empleado" : "Nuevo Empleado"}
      size='xl'
    >
      <form onSubmit={handleSubmit} className='space-y-6'>
        {/* Foto */}
        <div className='flex items-center gap-4'>
          <div className='w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center'>
            {photoPreview ? (
              <img
                src={photoPreview}
                alt='Preview'
                className='w-full h-full object-cover'
              />
            ) : (
              <Users size={40} className='text-gray-400' />
            )}
          </div>
          <div>
            <input
              type='file'
              accept='image/*'
              onChange={handlePhotoChange}
              className='hidden'
              id='photo-upload'
            />
            <label
              htmlFor='photo-upload'
              className='cursor-pointer px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
            >
              Subir foto
            </label>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {/* Empresa */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Empresa *
            </label>
            <select
              value={formData.enterprise_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  enterprise_id: e.target.value,
                  department_id: "",
                  position_id: "",
                })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
              required
            >
              <option value=''>Seleccionar</option>
              {enterprises.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.name}
                </option>
              ))}
            </select>
          </div>

          {/* Departamento */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Departamento
            </label>
            <select
              value={formData.department_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  department_id: e.target.value,
                  position_id: "",
                })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            >
              <option value=''>Seleccionar</option>
              {filteredDepartments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Puesto */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Puesto
            </label>
            <select
              value={formData.position_id}
              onChange={(e) =>
                setFormData({ ...formData, position_id: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            >
              <option value=''>Seleccionar</option>
              {filteredPositions.map((pos) => (
                <option key={pos.id} value={pos.id}>
                  {pos.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {/* Número de empleado */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              No. Empleado *
            </label>
            <input
              type='text'
              value={formData.employee_number}
              onChange={(e) =>
                setFormData({ ...formData, employee_number: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
              required
            />
          </div>

          {/* Horario */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Horario de Trabajo
            </label>
            <select
              value={formData.work_schedule_id}
              onChange={(e) =>
                setFormData({ ...formData, work_schedule_id: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            >
              <option value=''>Seleccionar</option>
              {schedules.map((sch) => (
                <option key={sch.id} value={sch.id}>
                  {sch.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {/* Nombre */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Nombre(s) *
            </label>
            <input
              type='text'
              value={formData.first_name}
              onChange={(e) =>
                setFormData({ ...formData, first_name: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
              required
            />
          </div>

          {/* Apellidos */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Apellidos *
            </label>
            <input
              type='text'
              value={formData.last_name}
              onChange={(e) =>
                setFormData({ ...formData, last_name: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
              required
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {/* Email */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Email
            </label>
            <input
              type='email'
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>

          {/* Teléfono */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Teléfono
            </label>
            <input
              type='tel'
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {/* CURP */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              CURP
            </label>
            <input
              type='text'
              value={formData.curp}
              onChange={(e) =>
                setFormData({ ...formData, curp: e.target.value.toUpperCase() })
              }
              maxLength={18}
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>

          {/* RFC */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              RFC
            </label>
            <input
              type='text'
              value={formData.rfc}
              onChange={(e) =>
                setFormData({ ...formData, rfc: e.target.value.toUpperCase() })
              }
              maxLength={13}
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>

          {/* NSS */}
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
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {/* Fecha nacimiento */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha de Nacimiento
            </label>
            <input
              type='date'
              value={formData.birth_date}
              onChange={(e) =>
                setFormData({ ...formData, birth_date: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>

          {/* Fecha ingreso */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha de Ingreso *
            </label>
            <input
              type='date'
              value={formData.hire_date}
              onChange={(e) =>
                setFormData({ ...formData, hire_date: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
              required
            />
          </div>
        </div>

        {/* Dirección */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Dirección
          </label>
          <textarea
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
            className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            rows={2}
          />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {/* Contacto emergencia */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Contacto de Emergencia
            </label>
            <input
              type='text'
              value={formData.emergency_contact}
              onChange={(e) =>
                setFormData({ ...formData, emergency_contact: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>

          {/* Teléfono emergencia */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Teléfono Emergencia
            </label>
            <input
              type='tel'
              value={formData.emergency_phone}
              onChange={(e) =>
                setFormData({ ...formData, emergency_phone: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
        </div>

        {/* Estado */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Estado
          </label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
            className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
          >
            <option value='active'>Activo</option>
            <option value='inactive'>Inactivo</option>
            <option value='on_leave'>Con permiso</option>
            <option value='suspended'>Suspendido</option>
          </select>
        </div>

        <div className='flex justify-end gap-2 pt-4'>
          <Button variant='secondary' onClick={onClose}>
            Cancelar
          </Button>
          <Button type='submit' variant='primary'>
            {employee ? "Actualizar" : "Crear"}
          </Button>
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
        <div className='p-4 bg-white rounded-lg inline-block mx-auto'>
          <QRCode value={qrCode || "INVALID"} size={180} />
        </div>
        <p className='text-sm text-gray-500 font-mono'>{qrCode}</p>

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

export const EmpleadosView = () => {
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
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isCredentialModalOpen, setIsCredentialModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [enterprises, setEnterprises] = useState([]);
  const [schedules, setSchedules] = useState([]);

  // Filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEnterprise, setFilterEnterprise] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    loadDepartments();
    loadPositions();
    loadEnterprises();
    loadSchedules();
  }, []);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error cargando empresas:", err);
    }
  };

  const loadSchedules = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8000/api"}/grupoesplendido/rh/horarios`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            Accept: "application/json",
          },
        },
      );
      const data = await response.json();
      setSchedules(data.data || data || []);
    } catch (err) {
      console.error("Error cargando horarios:", err);
    }
  };

  const handleSearch = () => {
    const params = {
      search: searchTerm || undefined,
      enterprise_id: filterEnterprise || undefined,
      status: filterStatus || undefined,
    };
    loadEmployees(params);
  };

  useEffect(() => {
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
        <div>
          <h1 className='text-2xl font-bold dark:text-white'>Empleados</h1>
          <p className='text-gray-600 dark:text-gray-400'>
            Gestión de personal de todas las empresas
          </p>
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
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Empleado
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Empresa
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Departamento / Puesto
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Ingreso
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Estado
                </th>
                <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase'>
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
                      <div className='w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600 overflow-hidden flex-shrink-0'>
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
                      {emp.hireDate || emp.hire_date}
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    {getStatusBadge(emp.status)}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-right'>
                    <div className='flex justify-end gap-1'>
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
            <div className='p-12 text-center text-gray-500'>
              <Users size={48} className='mx-auto mb-4 opacity-50' />
              <p>No se encontraron empleados</p>
            </div>
          )}
        </div>

        {/* Paginación */}
        {pagination.lastPage > 1 && (
          <div className='p-4 border-t dark:border-gray-700 flex justify-between items-center'>
            <p className='text-sm text-gray-500'>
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
    </div>
  );
};

export default EmpleadosView;

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Select from "react-select";
import {
  Calendar,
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
  Sun,
  AlertCircle,
  CheckCircle,
  XCircle,
  Hourglass,
  BookOpen,
  Award,
  TrendingUp,
  Info,
  History,
  FileText,
  Printer,
  Download,
} from "lucide-react";
import { useVacations, useEmployees } from "../../../hooks/grupoesplendido/rh";
import { useAlert, useModuleChannel } from "../../../hooks";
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
    borderColor: state.isFocused ? "#10b981" : "#d1d5db",
    borderRadius: "0.5rem",
    minHeight: "42px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(16, 185, 129, 0.2)" : "none",
    "&:hover": { borderColor: "#10b981" },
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
      ? "#10b981"
      : state.isFocused
        ? "#d1fae5"
        : "transparent",
    color: state.isSelected ? "#fff" : "#374151",
    "&:active": { backgroundColor: "#059669" },
  }),
  singleValue: (base) => ({ ...base, color: "#374151" }),
  input: (base) => ({ ...base, color: "#374151" }),
  placeholder: (base) => ({ ...base, color: "#9ca3af" }),
};

// Componente simplificado para mostrar días disponibles del empleado
const EmployeeVacationInfoPanel = ({ vacationInfo, loading }) => {
  if (loading) {
    return (
      <div className='p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800 animate-pulse'>
        <div className='h-4 bg-emerald-200 rounded w-1/3 mb-2'></div>
        <div className='h-3 bg-emerald-200 rounded w-2/3'></div>
      </div>
    );
  }

  if (!vacationInfo) return null;

  // Datos acumulados - buscar en ambos formatos (camelCase y snake_case)
  const accumulated = vacationInfo.accumulated || {};

  // Si no hay datos en accumulated, intentar obtener del currentBalance
  const currentBalance =
    vacationInfo.currentBalance || vacationInfo.current_balance || {};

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

  // Si aún no hay datos, mostrar los días de este año (entitled_days)
  const entitledDays =
    vacationInfo.entitledDays ?? vacationInfo.entitled_days ?? 0;
  const displayAvailable = totalAvailable > 0 ? totalAvailable : entitledDays;
  const displayTotal =
    totalAccumulated > 0 ? totalAccumulated + totalAdjustment : entitledDays;

  return (
    <div className='p-4 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800'>
      {/* Días disponibles destacados */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='w-12 h-12 bg-linear-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg'>
            {displayAvailable}
          </div>
          <div>
            <span className='text-sm text-gray-600 dark:text-gray-400 block'>
              Días Disponibles
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              de {displayTotal} acumulados
            </span>
          </div>
        </div>
        <div className='text-right text-sm'>
          <div className='text-gray-600 dark:text-gray-400'>
            <span className='text-red-500 font-medium'>{totalUsed}</span> usados
            {totalPending > 0 && (
              <span className='ml-2 text-yellow-600 font-medium'>
                ({totalPending} pendientes)
              </span>
            )}
          </div>
          <div className='text-xs text-gray-500 dark:text-gray-400'>
            Antigüedad:{" "}
            {vacationInfo.seniorityText || vacationInfo.seniority_text || "N/A"}
          </div>
        </div>
      </div>
    </div>
  );
};

// Modal de Tabla LFT México
const VacationTableModal = ({ isOpen, onClose }) => {
  const { getVacationTable } = useVacations();
  const [tableData, setTableData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTable = async () => {
      if (isOpen) {
        setLoading(true);
        const result = await getVacationTable();
        if (result.success) {
          setTableData(result.data);
        }
        setLoading(false);
      }
    };
    loadTable();
  }, [isOpen, getVacationTable]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='Tabla de Vacaciones - Ley Federal del Trabajo México'
      size='lg'
    >
      {loading ? (
        <div className='flex items-center justify-center h-40'>
          <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600'></div>
        </div>
      ) : tableData ? (
        <div className='space-y-4'>
          <div className='p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800'>
            <h4 className='font-semibold text-emerald-800 dark:text-emerald-200 mb-1'>
              {tableData.reform || "Vacaciones Dignas 2023"}
            </h4>
            <p className='text-sm text-emerald-600 dark:text-emerald-400'>
              {tableData.note}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-2'>
              Fuente: {tableData.source}
            </p>
          </div>

          <div className='overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600'>
            <table className='w-full'>
              <thead className='bg-emerald-600 text-white'>
                <tr>
                  <th className='px-4 py-3 text-left font-semibold'>
                    Años de Servicio
                  </th>
                  <th className='px-4 py-3 text-center font-semibold'>
                    Días de Vacaciones
                  </th>
                  <th className='px-4 py-3 text-left font-semibold'>
                    Descripción
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {tableData.table?.map((row, index) => (
                  <tr
                    key={index}
                    className={`${index % 2 === 0 ? "bg-white dark:bg-gray-800" : "bg-gray-50 dark:bg-gray-900"} hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors`}
                  >
                    <td className='px-4 py-3 font-medium'>{row.years}</td>
                    <td className='px-4 py-3 text-center'>
                      <span className='inline-flex items-center justify-center w-12 h-8 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg font-bold'>
                        {row.days}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-400'>
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className='text-center text-gray-500 dark:text-gray-400 py-8'>
          No se pudo cargar la tabla
        </p>
      )}
    </Modal>
  );
};

// Modal de documento de vacaciones para firma - Diseño moderno
const VacationDocumentModal = ({ isOpen, onClose, vacation, enterprise }) => {
  const printRef = useRef();

  // Base URL del storage de Laravel
  const STORAGE_BASE_URL = "http://sentinelapi.localhost/storage";

  // Obtener los días de la solicitud - campo principal: days_requested
  const getDays = () => {
    return (
      vacation?.daysRequested ||
      vacation?.days_requested ||
      vacation?.businessDays ||
      vacation?.business_days ||
      vacation?.days ||
      vacation?.totalDays ||
      vacation?.total_days ||
      0
    );
  };

  // Construir URL completa del logo
  const buildLogoUrl = (logoPath) => {
    if (!logoPath) return null;
    // Si ya es una URL completa, devolverla
    if (logoPath.startsWith("http://") || logoPath.startsWith("https://")) {
      return logoPath;
    }
    // Construir URL completa desde la ruta del storage
    return `${STORAGE_BASE_URL}/${logoPath}`;
  };

  // Obtener logo de la empresa del empleado
  const getEnterpriseLogo = () => {
    const emp = vacation?.employee || {};
    const empEnterprise = emp.enterprise || {};

    // Priorizar logo_url (URL completa desde el backend)
    // luego logo (ruta relativa que necesita construir URL)
    const logoUrlOrPath =
      empEnterprise.logoUrl ||
      empEnterprise.logo_url ||
      enterprise?.logoUrl ||
      enterprise?.logo_url ||
      empEnterprise.logo ||
      enterprise?.logo ||
      null;

    return buildLogoUrl(logoUrlOrPath);
  };

  const getEnterpriseName = () => {
    const emp = vacation?.employee || {};
    const empEnterprise = emp.enterprise || {};
    return empEnterprise.name || enterprise?.name || "GRUPO ESPLÉNDIDO";
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    const printWindow = window.open("", "_blank");
    const logoUrl = getEnterpriseLogo();
    const enterpriseName = getEnterpriseName();
    const days = getDays();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Solicitud de Vacaciones - ${vacation?.employee?.fullName || vacation?.employee?.full_name}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', system-ui, sans-serif; 
            font-size: 11pt;
            line-height: 1.6;
            padding: 1.5cm;
            color: #1f2937;
            background: #fff;
          }
          .document { max-width: 700px; margin: 0 auto; }
          .header { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            padding-bottom: 20px; 
            border-bottom: 3px solid #10b981;
            margin-bottom: 25px;
          }
          .logo-section { display: flex; align-items: center; gap: 12px; }
          .logo-img { max-height: 50px; max-width: 120px; object-fit: contain; }
          .logo-text { font-size: 16pt; font-weight: 700; color: #10b981; }
          .company-info { font-size: 9pt; color: #6b7280; margin-top: 4px; }
          .folio-section { text-align: right; }
          .folio { font-size: 10pt; color: #6b7280; }
          .folio-number { font-size: 12pt; font-weight: 600; color: #1f2937; }
          .title { 
            text-align: center; 
            font-size: 14pt; 
            font-weight: 600; 
            color: #1f2937; 
            margin: 20px 0;
            padding: 12px 0;
            background: linear-gradient(to right, #f0fdf4, #ecfdf5, #f0fdf4);
            border-radius: 8px;
          }
          .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
          .card { 
            background: #f9fafb; 
            border: 1px solid #e5e7eb; 
            border-radius: 8px; 
            padding: 16px;
          }
          .card-title { 
            font-size: 10pt; 
            font-weight: 600; 
            color: #10b981; 
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .field { margin: 8px 0; }
          .field-label { font-size: 9pt; color: #6b7280; display: block; }
          .field-value { font-size: 10pt; color: #1f2937; font-weight: 500; }
          .highlight-card {
            background: linear-gradient(135deg, #10b981, #14b8a6);
            color: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            margin: 20px 0;
          }
          .highlight-title { font-size: 10pt; opacity: 0.9; }
          .highlight-value { font-size: 24pt; font-weight: 700; }
          .highlight-subtitle { font-size: 9pt; opacity: 0.8; }
          .status-badge { 
            display: inline-block; 
            padding: 4px 12px; 
            border-radius: 20px; 
            font-size: 9pt;
            font-weight: 500;
          }
          .status-pending { background: #fef3c7; color: #92400e; }
          .status-approved { background: #d1fae5; color: #065f46; }
          .status-rejected { background: #fee2e2; color: #991b1b; }
          .notes { 
            background: #f3f4f6; 
            padding: 12px 16px; 
            border-radius: 8px; 
            border-left: 4px solid #10b981; 
            font-size: 10pt;
            margin: 20px 0;
          }
          .signatures { 
            display: flex; 
            justify-content: space-around; 
            margin-top: 50px; 
            padding-top: 20px;
          }
          .signature-box { text-align: center; width: 40%; }
          .signature-line { 
            border-top: 2px solid #1f2937; 
            margin-top: 50px; 
            padding-top: 8px; 
          }
          .signature-name { font-weight: 600; font-size: 10pt; }
          .signature-role { font-size: 9pt; color: #6b7280; }
          .footer { 
            margin-top: 30px; 
            padding-top: 15px; 
            border-top: 1px solid #e5e7eb; 
            font-size: 8pt; 
            color: #9ca3af; 
            text-align: center; 
          }
          @media print {
            body { padding: 1cm; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="document">
          <div class="header">
            <div class="logo-section">
              ${logoUrl ? `<img src="${logoUrl}" alt="${enterpriseName}" class="logo-img" />` : ""}
              <div>
                <div class="logo-text">${enterpriseName}</div>
                <div class="company-info">Recursos Humanos</div>
              </div>
            </div>
            <div class="folio-section">
              <div class="folio">Folio</div>
              <div class="folio-number">VAC-${vacation?.id?.toString().padStart(6, "0")}</div>
            </div>
          </div>
          ${printContent.innerHTML}
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  if (!vacation) return null;

  const employee = vacation.employee || {};
  const days = getDays();
  const logoUrl = getEnterpriseLogo();
  const enterpriseName = getEnterpriseName();

  const statusLabels = {
    pending: "Pendiente",
    approved: "Aprobado",
    rejected: "Rechazado",
    cancelled: "Cancelado",
  };
  const statusClasses = {
    pending: "status-pending",
    approved: "status-approved",
    rejected: "status-rejected",
    cancelled: "status-rejected",
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='Documento de Solicitud de Vacaciones'
      size='xl'
    >
      {/* Botones de acción */}
      <div className='flex justify-end gap-2 mb-4 no-print'>
        <button
          onClick={handlePrint}
          className='flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors'
        >
          <Printer size={18} />
          Imprimir
        </button>
      </div>

      {/* Documento */}
      <div
        ref={printRef}
        className='bg-white p-6 rounded-lg border dark:bg-white dark:bg-gray-800 dark:text-gray-900 dark:text-white'
      >
        <div className='document'>
          {/* Título */}
          <div className='title text-center text-lg font-semibold py-3 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 rounded-lg mb-4'>
            Solicitud de Vacaciones
          </div>

          {/* Grid de información */}
          <div className='grid-2'>
            {/* Datos del empleado */}
            <div className='card'>
              <div className='card-title'>Datos del Empleado</div>
              <div className='field'>
                <span className='field-label'>Nombre</span>
                <span className='field-value'>
                  {employee.fullName || employee.full_name}
                </span>
              </div>
              <div className='field'>
                <span className='field-label'>No. Empleado</span>
                <span className='field-value'>
                  {employee.employeeNumber || employee.employee_number}
                </span>
              </div>
              <div className='field'>
                <span className='field-label'>Departamento</span>
                <span className='field-value'>
                  {employee.department?.name || "N/A"}
                </span>
              </div>
              <div className='field'>
                <span className='field-label'>Puesto</span>
                <span className='field-value'>
                  {employee.position?.name || "N/A"}
                </span>
              </div>
            </div>

            {/* Datos de la solicitud */}
            <div className='card'>
              <div className='card-title'>Datos de la Solicitud</div>
              <div className='field'>
                <span className='field-label'>Fecha de Solicitud</span>
                <span className='field-value'>
                  {formatDateShort(vacation.createdAt || vacation.created_at)}
                </span>
              </div>
              <div className='field'>
                <span className='field-label'>Año Vacacional</span>
                <span className='field-value'>
                  {vacation.vacationYear || vacation.vacation_year}
                </span>
              </div>
              <div className='field'>
                <span className='field-label'>Fecha Ingreso</span>
                <span className='field-value'>
                  {formatDateShort(employee.hireDate || employee.hire_date)}
                </span>
              </div>
              <div className='field'>
                <span className='field-label'>Estado</span>
                <span className='field-value'>
                  <span
                    className={`status-badge ${statusClasses[vacation.status] || "status-pending"}`}
                  >
                    {statusLabels[vacation.status] || vacation.status}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Período de vacaciones destacado */}
          <div className='highlight-card bg-linear-to-r from-emerald-500 to-teal-500 text-white p-5 rounded-xl text-center my-4'>
            <div className='highlight-title text-sm opacity-90'>
              Período de Vacaciones
            </div>
            <div className='highlight-value text-3xl font-bold my-1'>
              {days} {days === 1 ? "día" : "días"}
            </div>
            <div className='highlight-subtitle text-xs opacity-80'>
              Del {formatDateShort(vacation.startDate || vacation.start_date)}{" "}
              al {formatDateShort(vacation.endDate || vacation.end_date)}
            </div>
          </div>

          {/* Observaciones si existen */}
          {vacation.notes && (
            <div className='notes'>
              <strong>Observaciones:</strong> {vacation.notes}
            </div>
          )}

          {/* Firmas */}
          <div className='signatures'>
            <div className='signature-box'>
              <div className='signature-line'>
                <div className='signature-name'>
                  {employee.fullName || employee.full_name}
                </div>
                <div className='signature-role'>Empleado Solicitante</div>
              </div>
            </div>
            <div className='signature-box'>
              <div className='signature-line'>
                <div className='signature-name'>
                  _____________________________
                </div>
                <div className='signature-role'>Autoriza: Recursos Humanos</div>
              </div>
            </div>
          </div>

          {/* Pie de página */}
          <div className='footer'>
            Documento generado el{" "}
            {new Date().toLocaleDateString("es-MX", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            {" • "}
            Requiere firma para validez
          </div>
        </div>
      </div>
    </Modal>
  );
};

// Modal de formulario
const VacationFormModal = ({
  isOpen,
  onClose,
  vacation,
  onSave,
  employees,
  saving,
}) => {
  const [formData, setFormData] = useState({
    employeeId: "",
    startDate: "",
    endDate: "",
    reason: "",
    vacationYear: new Date().getFullYear(),
  });
  const [balance, setBalance] = useState(null);
  const [vacationInfo, setVacationInfo] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const { getBalance, getEmployeeVacationInfo } = useVacations();

  useEffect(() => {
    if (vacation) {
      setFormData({
        employeeId: vacation.employeeId || vacation.employee_id || "",
        startDate: vacation.startDate || vacation.start_date || "",
        endDate: vacation.endDate || vacation.end_date || "",
        reason: vacation.reason || "",
        vacationYear:
          vacation.vacationYear ||
          vacation.vacation_year ||
          new Date().getFullYear(),
      });
    } else {
      setFormData({
        employeeId: "",
        startDate: "",
        endDate: "",
        reason: "",
        vacationYear: new Date().getFullYear(),
      });
      setBalance(null);
      setVacationInfo(null);
    }
  }, [vacation, isOpen]);

  // Cargar balance e información de vacaciones cuando se selecciona empleado
  useEffect(() => {
    const loadEmployeeInfo = async () => {
      if (formData.employeeId) {
        setLoadingInfo(true);

        // Cargar balance
        const balanceResult = await getBalance(
          formData.employeeId,
          formData.vacationYear,
        );
        if (balanceResult.success) {
          setBalance(balanceResult.data);
        }

        // Cargar información completa de vacaciones según LFT
        const infoResult = await getEmployeeVacationInfo(formData.employeeId);
        if (infoResult.success) {
          setVacationInfo(infoResult.data);
        }

        setLoadingInfo(false);
      }
    };
    loadEmployeeInfo();
  }, [
    formData.employeeId,
    formData.vacationYear,
    getBalance,
    getEmployeeVacationInfo,
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      employee_id: formData.employeeId,
      start_date: formData.startDate,
      end_date: formData.endDate,
      reason: formData.reason,
      vacation_year: formData.vacationYear,
    });
  };

  const employeeOptions = employees.map((emp) => ({
    value: emp.id,
    label: `${emp.fullName || emp.full_name} - ${emp.employeeNumber || emp.employee_number}`,
  }));

  const selectedEmployee = employeeOptions.find(
    (opt) => opt.value === formData.employeeId,
  );

  // Calcular días seleccionados
  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    let days = 0;
    const current = new Date(start);
    while (current <= end) {
      if (current.getDay() !== 0 && current.getDay() !== 6) days++;
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  const daysSelected = calculateDays();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={vacation ? "Editar Solicitud" : "Nueva Solicitud de Vacaciones"}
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
            isDisabled={!!vacation}
          />
        </div>

        {/* Información de vacaciones del empleado según LFT */}
        {(vacationInfo || loadingInfo) && (
          <EmployeeVacationInfoPanel
            vacationInfo={vacationInfo}
            loading={loadingInfo}
          />
        )}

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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
              required
            />
          </div>
        </div>

        {/* Días seleccionados */}
        {daysSelected > 0 && (
          <div className='p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg'>
            <span className='text-sm text-blue-800 dark:text-blue-200'>
              <CalendarDays size={16} className='inline mr-2' />
              Días hábiles solicitados: <strong>{daysSelected}</strong>
            </span>
          </div>
        )}

        {/* Año vacacional */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Año del Período Vacacional
          </label>
          <select
            value={formData.vacationYear}
            onChange={(e) =>
              setFormData({
                ...formData,
                vacationYear: parseInt(e.target.value),
              })
            }
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
          >
            {[...Array(3)].map((_, i) => {
              const year = new Date().getFullYear() - 1 + i;
              return (
                <option key={year} value={year}>
                  {year}
                </option>
              );
            })}
          </select>
        </div>

        {/* Motivo */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Motivo / Notas
          </label>
          <textarea
            value={formData.reason}
            onChange={(e) =>
              setFormData({ ...formData, reason: e.target.value })
            }
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
            rows={3}
            placeholder='Opcional...'
          />
        </div>

        {/* Botones */}
        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-600'>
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
            className='px-6 py-2 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg shadow-lg transition-all disabled:opacity-50'
          >
            {saving
              ? "Guardando..."
              : vacation
                ? "Actualizar"
                : "Crear Solicitud"}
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
      title='Rechazar Solicitud'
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
export const VacacionesView = () => {
  const { submodule } = useWorkspace();
  const {
    vacations,
    loading,
    error,
    fetchVacations,
    createVacation,
    updateVacation,
    deleteVacation,
    approveVacation,
    rejectVacation,
    cancelVacation,
    initializeBalances,
  } = useVacations();

  const { employees, loadEmployees } = useEmployees();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVacation, setEditingVacation] = useState(null);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState(null);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
  const [documentVacation, setDocumentVacation] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [enterprises, setEnterprises] = useState([]);
  const [enterpriseFilter, setEnterpriseFilter] = useState("");

  // Escuchar eventos de tiempo real para solicitudes de vacaciones
  useModuleChannel(
    {
      enterprise: "grupoesplendido",
      application: "administration",
      module: "rh",
    },
    "vacation-request.updated",
    (event) => {
      console.log("📬 Evento de vacaciones recibido:", event);
      // Recargar las vacaciones cuando se crea/cancela una solicitud desde el perfil
      if (event.action === "created" || event.action === "cancelled") {
        fetchVacations();
        alert.info(
          event.action === "created"
            ? "Nueva solicitud de vacaciones recibida"
            : "Solicitud de vacaciones cancelada",
        );
      }
    },
  );

  useEffect(() => {
    loadEmployees();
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

  const handleCreate = () => {
    setEditingVacation(null);
    setIsModalOpen(true);
  };

  const handleEdit = (vacation) => {
    setEditingVacation(vacation);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      const result = editingVacation
        ? await updateVacation(editingVacation.id, data)
        : await createVacation(data);

      if (result.success) {
        alert.success(
          editingVacation
            ? "Solicitud actualizada exitosamente"
            : "Solicitud creada exitosamente",
        );
        setIsModalOpen(false);
        setEditingVacation(null);
      } else {
        alert.error(result.message || "Error al guardar");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vacation) => {
    const confirmed = await confirmDelete(
      "¿Eliminar esta solicitud de vacaciones?",
    );
    if (confirmed) {
      const result = await deleteVacation(vacation.id);
      if (result.success) {
        alert.success("Solicitud eliminada");
      } else {
        alert.error(result.message || "Error al eliminar");
      }
    }
  };

  const handleApprove = async (vacation) => {
    const result = await approveVacation(vacation.id);
    if (result.success) {
      alert.success("Solicitud aprobada");
    } else {
      alert.error(result.message || "Error al aprobar");
    }
  };

  const handleReject = (vacation) => {
    setRejectingId(vacation.id);
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = async (reason) => {
    setSaving(true);
    try {
      const result = await rejectVacation(rejectingId, reason);
      if (result.success) {
        alert.success("Solicitud rechazada");
        setIsRejectModalOpen(false);
        setRejectingId(null);
      } else {
        alert.error(result.message || "Error al rechazar");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (vacation) => {
    const confirmed = await confirmDelete(
      "¿Cancelar esta solicitud de vacaciones?",
      "Cancelar solicitud",
    );
    if (confirmed) {
      const result = await cancelVacation(vacation.id);
      if (result.success) {
        alert.success("Solicitud cancelada");
      } else {
        alert.error(result.message || "Error al cancelar");
      }
    }
  };

  // Abrir documento de vacaciones
  const handleOpenDocument = (vacation) => {
    setDocumentVacation(vacation);
    setIsDocumentModalOpen(true);
  };

  // Filtrar vacaciones
  const filteredVacations = vacations.filter((v) => {
    const matchesSearch =
      !searchTerm ||
      (v.employee?.fullName || v.employee?.full_name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (v.employee?.employeeNumber || v.employee?.employee_number || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || v.status === statusFilter;
    const matchesEnterprise =
      !enterpriseFilter ||
      (v.enterpriseId || v.enterprise_id) === parseInt(enterpriseFilter);

    return matchesSearch && matchesStatus && matchesEnterprise;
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

  if (loading && vacations.length === 0) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600'></div>
      </div>
    );
  }

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Calendar"}
              className='w-7 h-7 text-white'
            />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Vacaciones"}
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {submodule?.description ||
                "Gestión de solicitudes según Ley Federal del Trabajo México"}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <button
            onClick={() => setIsTableModalOpen(true)}
            className='flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all'
          >
            <BookOpen size={18} />
            Ver Tabla LFT
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:shadow-xl'
          >
            <Plus size={20} />
            Nueva Solicitud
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
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
            />
          </div>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
        >
          <option value=''>Todos los estados</option>
          <option value='pending'>Pendientes</option>
          <option value='approved'>Aprobadas</option>
          <option value='rejected'>Rechazadas</option>
          <option value='cancelled'>Canceladas</option>
        </select>
        <select
          value={enterpriseFilter}
          onChange={(e) => setEnterpriseFilter(e.target.value)}
          className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700'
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
        {filteredVacations.length === 0 ? (
          <div className='text-center py-20 bg-linear-to-br from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-700'>
            <Calendar
              size={64}
              className='mx-auto text-emerald-300 dark:text-emerald-700 mb-4'
            />
            <h3 className='text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2'>
              No hay solicitudes de vacaciones
            </h3>
            <p className='text-gray-500 dark:text-gray-400 mb-6'>
              Comienza creando una nueva solicitud
            </p>
            <button
              onClick={handleCreate}
              className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl shadow-lg'
            >
              <Plus size={20} />
              Nueva Solicitud
            </button>
          </div>
        ) : (
          <AnimatePresence>
            {filteredVacations.map((vacation, index) => (
              <motion.div
                key={vacation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow overflow-hidden'
              >
                <div className='p-5'>
                  <div className='flex items-start justify-between'>
                    <div className='flex items-start gap-4'>
                      <div className='w-12 h-12 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg'>
                        <User size={24} className='text-white' />
                      </div>
                      <div>
                        <h3 className='font-semibold text-gray-900 dark:text-white'>
                          {vacation.employee?.fullName ||
                            vacation.employee?.full_name}
                        </h3>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>
                          {vacation.employee?.position?.name} •{" "}
                          {vacation.employee?.enterprise?.name}
                        </p>
                        <div className='flex items-center gap-4 mt-2'>
                          <span className='flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300'>
                            <CalendarDays size={14} />
                            {formatDateShort(
                              vacation.startDate || vacation.start_date,
                            )}{" "}
                            -{" "}
                            {formatDateShort(
                              vacation.endDate || vacation.end_date,
                            )}
                          </span>
                          <span className='flex items-center gap-1 text-sm font-medium text-emerald-600'>
                            <Clock size={14} />
                            {vacation.daysRequested ||
                              vacation.days_requested}{" "}
                            días
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className='flex items-center gap-3'>
                      {getStatusBadge(
                        vacation.status,
                        vacation.statusLabel || vacation.status_label,
                      )}

                      {/* Acciones según estado */}
                      <div className='flex items-center gap-1'>
                        {/* Botón de documento */}
                        <button
                          onClick={() => handleOpenDocument(vacation)}
                          className='p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors'
                          title='Generar documento para firma'
                        >
                          <FileText size={18} />
                        </button>

                        {vacation.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleApprove(vacation)}
                              className='p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors'
                              title='Aprobar'
                            >
                              <Check size={18} />
                            </button>
                            <button
                              onClick={() => handleReject(vacation)}
                              className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                              title='Rechazar'
                            >
                              <X size={18} />
                            </button>
                            <button
                              onClick={() => handleEdit(vacation)}
                              className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                              title='Editar'
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(vacation)}
                              className='p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors'
                              title='Eliminar'
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                        {vacation.status === "approved" && (
                          <button
                            onClick={() => handleCancel(vacation)}
                            className='px-3 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Motivo o razón de rechazo */}
                  {(vacation.reason ||
                    vacation.rejectionReason ||
                    vacation.rejection_reason) && (
                    <div className='mt-4 pt-4 border-t dark:border-gray-600'>
                      {vacation.reason && (
                        <p className='text-sm text-gray-600 dark:text-gray-400'>
                          <span className='font-medium'>Motivo:</span>{" "}
                          {vacation.reason}
                        </p>
                      )}
                      {(vacation.rejectionReason ||
                        vacation.rejection_reason) && (
                        <p className='text-sm text-red-600'>
                          <span className='font-medium'>
                            Motivo de rechazo:
                          </span>{" "}
                          {vacation.rejectionReason ||
                            vacation.rejection_reason}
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
      <VacationFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingVacation(null);
        }}
        vacation={editingVacation}
        onSave={handleSave}
        employees={employees}
        saving={saving}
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

      <VacationTableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
      />

      <VacationDocumentModal
        isOpen={isDocumentModalOpen}
        onClose={() => {
          setIsDocumentModalOpen(false);
          setDocumentVacation(null);
        }}
        vacation={documentVacation}
        enterprise={enterprises.find(
          (e) =>
            e.id ===
            (documentVacation?.employee?.enterpriseId ||
              documentVacation?.employee?.enterprise_id),
        )}
      />
    </div>
  );
};

export default VacacionesView;

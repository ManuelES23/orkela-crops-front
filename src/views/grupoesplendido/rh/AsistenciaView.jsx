import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Clock,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Calendar,
  Search,
  Download,
  Filter,
  Building2,
  ArrowRight,
  RefreshCw,
  FileSpreadsheet,
  FileText,
  CalendarRange,
} from "lucide-react";
import {
  useAttendance,
  useDepartments,
  useIncidents,
} from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import {
  Card,
  Badge,
  Button,
  LoadingScreen,
  Modal,
} from "../../../components/sistema";
import { formatDateShort } from "../../../utils/dateFormatter";
import { useWorkspace } from "../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../components/sistema";

// Componente de estadísticas rápidas
const StatCard = ({ icon: Icon, label, value, color, subtext }) => (
  <Card className='p-4'>
    <div className='flex items-center gap-4'>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className='text-white' />
      </div>
      <div>
        <p className='text-2xl font-bold dark:text-white'>{value}</p>
        <p className='text-sm text-gray-500 dark:text-gray-400'>{label}</p>
        {subtext && <p className='text-xs text-gray-400'>{subtext}</p>}
      </div>
    </div>
  </Card>
);

// Formatear fecha legible
const formatDateDisplay = (dateValue) => {
  if (!dateValue) return "-";
  try {
    // Si ya viene como objeto Date
    if (dateValue instanceof Date) {
      return dateValue.toLocaleDateString("es-MX", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }

    // Si viene como string
    if (typeof dateValue === "string") {
      // Extraer solo la parte de fecha si viene con hora (formato ISO)
      const dateOnly = dateValue.split("T")[0];
      const [year, month, day] = dateOnly.split("-").map(Number);
      const date = new Date(year, month - 1, day, 12, 0, 0);

      if (isNaN(date.getTime())) return dateValue;

      return date.toLocaleDateString("es-MX", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }

    return String(dateValue);
  } catch {
    return String(dateValue);
  }
};

// Formatear hora con AM/PM
const formatTime = (timeValue) => {
  if (!timeValue) return "-";
  try {
    // Si viene como datetime completo (ej: "2025-02-04T09:00:00.000000Z")
    if (typeof timeValue === "string" && timeValue.includes("T")) {
      const isoTime = timeValue.split("T")[1]?.slice(0, 5);
      if (isoTime && /^\d{2}:\d{2}$/.test(isoTime)) {
        const [hours, minutes] = isoTime.split(":");
        const h = parseInt(hours, 10);
        const period = h >= 12 ? "PM" : "AM";
        const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
        return `${h12}:${minutes} ${period}`;
      }
    }

    // Si viene como hora simple (ej: "09:00:00" o "09:00")
    if (typeof timeValue === "string" && timeValue.match(/^\d{1,2}:\d{2}/)) {
      const [hours, minutes] = timeValue.split(":");
      const h = parseInt(hours, 10);
      const m = minutes || "00";
      const period = h >= 12 ? "PM" : "AM";
      const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
      return `${h12}:${m.substring(0, 2)} ${period}`;
    }

    // Intentar parsear como Date
    const date = new Date(timeValue);
    if (!isNaN(date.getTime())) {
      return date.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    }

    return String(timeValue);
  } catch {
    return String(timeValue);
  }
};

// Fecha ISO local (YYYY-MM-DD) sin corrimiento por UTC.
const toLocalISODate = (date = new Date()) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

// Formatear retardo en horas o minutos según corresponda
const formatLateTime = (minutes) => {
  if (!minutes || minutes <= 0) return null;

  if (minutes > 59) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins > 0) {
      return `+${hours}h ${mins}m`;
    }
    return `+${hours}h`;
  }
  return `+${minutes} min`;
};

// Componente para una fila de asistencia
const AttendanceRow = ({ record, incidents = [] }) => {
  // Si es un registro de incidencia (ausencia justificada)
  if (record.isIncidentRecord) {
    const employee = record.employee || {};
    const incident = record.incident;
    const fullName =
      employee.fullName ||
      employee.full_name ||
      `${employee.firstName || employee.first_name || ""} ${employee.lastName || employee.last_name || ""}`.trim();

    return (
      <tr className='hover:bg-amber-50/50 dark:hover:bg-amber-900/10 bg-amber-50/30 dark:bg-amber-900/5'>
        <td className='px-6 py-4 whitespace-nowrap'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center'>
              <Users size={16} className='text-amber-600' />
            </div>
            <div>
              <p className='font-medium dark:text-white'>
                {fullName || "Sin nombre"}
              </p>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                {employee.employeeNumber || employee.employee_number}
              </p>
            </div>
          </div>
        </td>
        <td className='px-6 py-4 whitespace-nowrap'>
          <span className='text-gray-700 dark:text-gray-300 font-medium'>
            {formatDateDisplay(record.date)}
          </span>
        </td>
        <td className='px-6 py-4 whitespace-nowrap' colSpan={2}>
          <div className='flex items-center gap-2'>
            <span
              className='w-2.5 h-2.5 rounded-full shrink-0'
              style={{
                backgroundColor:
                  incident?.incidentType?.color ||
                  incident?.incident_type?.color ||
                  "#f59e0b",
              }}
            />
            <span className='text-amber-700 dark:text-amber-400 font-medium'>
              {incident?.incidentType?.name ||
                incident?.incident_type?.name ||
                "Incidencia"}
            </span>
          </div>
        </td>
        <td className='px-6 py-4 whitespace-nowrap text-center'>
          <span className='text-gray-400'>-</span>
        </td>
        <td className='px-6 py-4 whitespace-nowrap'>
          <span className='text-gray-400'>-</span>
        </td>
        <td className='px-6 py-4 whitespace-nowrap'>
          <Badge variant='warning'>Incidencia</Badge>
        </td>
        <td className='px-6 py-4 whitespace-nowrap'>
          <div className='flex items-center gap-2'>
            <span className='text-sm text-gray-700 dark:text-gray-300'>
              {incident?.motivo || incident?.reason || "Ausencia justificada"}
            </span>
            {(incident?.incidentType?.isPaid ||
              incident?.incident_type?.is_paid) && (
              <span className='text-xs text-green-600 bg-green-50 dark:bg-green-900/30 px-1.5 py-0.5 rounded'>
                C/G
              </span>
            )}
          </div>
        </td>
      </tr>
    );
  }

  // Mapear estados del backend al frontend
  const mapStatus = (backendStatus, checkIn, checkOut, lateMinutes) => {
    // Si tiene entrada y salida, está completo
    if (checkIn && checkOut) {
      if (lateMinutes > 0) return "late";
      return "on_time";
    }

    // Si solo tiene entrada, está incompleto (en curso)
    if (checkIn && !checkOut) {
      if (lateMinutes > 0) return "late";
      return "in_progress";
    }

    // Mapear estados del backend
    const statusMap = {
      present: "on_time",
      late: "late",
      early_leave: "early_departure",
      absent: "absent",
      on_time: "on_time",
      early_departure: "early_departure",
    };

    return statusMap[backendStatus] || "incomplete";
  };

  const getStatusBadge = (status) => {
    const config = {
      on_time: { variant: "success", label: "A tiempo" },
      late: { variant: "warning", label: "Retardo" },
      early_departure: { variant: "info", label: "Salida temprana" },
      absent: { variant: "danger", label: "Falta" },
      incomplete: { variant: "secondary", label: "Sin salida" },
      in_progress: { variant: "info", label: "En curso" },
    };
    const c = config[status] || config.incomplete;
    return <Badge variant={c.variant}>{c.label}</Badge>;
  };

  const employee = record.employee || {};
  const fullName =
    employee.fullName ||
    employee.full_name ||
    `${employee.firstName || employee.first_name || ""} ${employee.lastName || employee.last_name || ""}`.trim();
  const checkIn = record.checkIn || record.check_in;
  const checkOut = record.checkOut || record.check_out;
  const lateMinutes = record.lateMinutes || record.late_minutes || 0;
  const hoursWorked = record.hoursWorked || record.hours_worked;

  // Obtener incidencia del empleado para esta fecha
  const employeeIncident = incidents.find((inc) => {
    const empId = inc.employeeId || inc.employee_id;
    const startDate = inc.startDate || inc.start_date;
    const endDate = inc.endDate || inc.end_date;
    const status = inc.status;
    const validStatus = ["approved", "pending"].includes(status);
    return (
      empId === employee.id &&
      record.date >= startDate &&
      record.date <= endDate &&
      validStatus
    );
  });

  // Calcular estado real basado en los datos
  const displayStatus = mapStatus(
    record.status,
    checkIn,
    checkOut,
    lateMinutes,
  );

  return (
    <tr className='hover:bg-gray-50 dark:hover:bg-gray-700'>
      <td className='px-6 py-4 whitespace-nowrap'>
        <div className='flex items-center gap-3'>
          <div className='w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center'>
            <Users size={16} className='text-gray-400' />
          </div>
          <div>
            <p className='font-medium dark:text-white'>
              {fullName || "Sin nombre"}
            </p>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {employee.employeeNumber || employee.employee_number}
            </p>
          </div>
        </div>
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        <span className='text-gray-700 dark:text-gray-300 font-medium'>
          {formatDateDisplay(record.date)}
        </span>
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        <div className='flex items-center gap-2'>
          <CheckCircle size={14} className='text-green-500' />
          <span className='dark:text-white font-medium text-green-600'>
            {formatTime(checkIn)}
          </span>
        </div>
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        <div className='flex items-center gap-2'>
          {checkOut ? (
            <>
              <XCircle size={14} className='text-orange-500' />
              <span className='dark:text-white font-medium text-orange-600'>
                {formatTime(checkOut)}
              </span>
            </>
          ) : (
            <span className='text-gray-400 italic'>Pendiente</span>
          )}
        </div>
      </td>
      <td className='px-6 py-4 whitespace-nowrap text-center'>
        {hoursWorked ? (
          <span className='text-blue-600 font-medium'>
            {typeof hoursWorked === "number"
              ? hoursWorked.toFixed(1)
              : hoursWorked}{" "}
            hrs
          </span>
        ) : (
          <span className='text-gray-400'>-</span>
        )}
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        {formatLateTime(lateMinutes) ? (
          <span className='text-orange-500 font-medium bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded'>
            {formatLateTime(lateMinutes)}
          </span>
        ) : (
          <span className='text-gray-400'>-</span>
        )}
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        {getStatusBadge(displayStatus)}
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        {employeeIncident ? (
          <div className='flex items-center gap-2'>
            <span
              className='w-2.5 h-2.5 rounded-full shrink-0'
              style={{
                backgroundColor:
                  employeeIncident.incidentType?.color ||
                  employeeIncident.incident_type?.color ||
                  "#f59e0b",
              }}
            />
            <span className='text-sm text-gray-700 dark:text-gray-300'>
              {employeeIncident.incidentType?.name ||
                employeeIncident.incident_type?.name}
            </span>
            {(employeeIncident.incidentType?.isPaid ||
              employeeIncident.incident_type?.is_paid) && (
              <span className='text-xs text-green-600 bg-green-50 dark:bg-green-900/30 px-1.5 py-0.5 rounded'>
                C/G
              </span>
            )}
          </div>
        ) : (
          <span className='text-gray-400'>-</span>
        )}
      </td>
    </tr>
  );
};

// Modal de exportación
const ExportModal = ({ isOpen, onClose, filters, records, onExport }) => {
  const [exportType, setExportType] = useState("excel");
  const [dateRange, setDateRange] = useState({
    start: filters.date || filters.start_date || toLocalISODate(),
    end: filters.end_date || toLocalISODate(),
  });
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await onExport(exportType, dateRange);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='Exportar Registros de Asistencia'
      size='md'
    >
      <div className='space-y-4'>
        {/* Tipo de exportación */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Formato de Exportación
          </label>
          <div className='grid grid-cols-2 gap-3'>
            <button
              onClick={() => setExportType("excel")}
              className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                exportType === "excel"
                  ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                  : "border-gray-200 dark:border-gray-600 hover:border-green-300"
              }`}
            >
              <FileSpreadsheet
                size={24}
                className={
                  exportType === "excel" ? "text-green-600" : "text-gray-400"
                }
              />
              <span
                className={
                  exportType === "excel"
                    ? "text-green-700 font-medium"
                    : "text-gray-600 dark:text-gray-300"
                }
              >
                Excel (.csv)
              </span>
            </button>
            <button
              onClick={() => setExportType("pdf")}
              className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                exportType === "pdf"
                  ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                  : "border-gray-200 dark:border-gray-600 hover:border-red-300"
              }`}
            >
              <FileText
                size={24}
                className={
                  exportType === "pdf" ? "text-red-600" : "text-gray-400"
                }
              />
              <span
                className={
                  exportType === "pdf"
                    ? "text-red-700 font-medium"
                    : "text-gray-600 dark:text-gray-300"
                }
              >
                PDF
              </span>
            </button>
          </div>
        </div>

        {/* Rango de fechas */}
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha Inicio
            </label>
            <input
              type='date'
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha Fin
            </label>
            <input
              type='date'
              value={dateRange.end}
              min={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
        </div>

        {/* Info */}
        <div className='p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg'>
          <p className='text-sm text-blue-700 dark:text-blue-300'>
            <CalendarRange size={14} className='inline mr-2' />
            Se exportarán los registros del {formatDateShort(
              dateRange.start,
            )}{" "}
            al {formatDateShort(dateRange.end)}
          </p>
        </div>

        {/* Botones */}
        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-600'>
          <Button variant='secondary' onClick={onClose}>
            Cancelar
          </Button>
          <Button variant='primary' onClick={handleExport} disabled={exporting}>
            {exporting ? (
              <>
                <RefreshCw size={18} className='mr-2 animate-spin' />
                Exportando...
              </>
            ) : (
              <>
                <Download size={18} className='mr-2' />
                Exportar {exportType.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export const AsistenciaView = () => {
  const { submodule } = useWorkspace();
  const {
    records,
    loading,
    dashboard,
    loadRecords,
    loadDashboard,
    importFromExcel,
    getPayrollSummary,
    fetchRecordsForExport,
  } = useAttendance();
  const { departments } = useDepartments();
  const { incidents, fetchIncidents } = useIncidents();
  const alert = useAlert();

  const [enterprises, setEnterprises] = useState([]);
  const [filterMode, setFilterMode] = useState("single"); // single | range
  const [filters, setFilters] = useState({
    date: toLocalISODate(),
    start_date: toLocalISODate(),
    end_date: toLocalISODate(),
    enterprise_id: "",
    department_id: "",
    status: "",
  });
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importingExcel, setImportingExcel] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const [payrollLoading, setPayrollLoading] = useState(false);
  const [payrollData, setPayrollData] = useState(null);
  const [payrollFilters, setPayrollFilters] = useState({
    start_date: toLocalISODate(),
    end_date: toLocalISODate(),
  });

  // Crear registros combinados: asistencia normal + registros virtuales de incidencias
  const combinedRecords = useMemo(() => {
    // Obtener la fecha actual del filtro (solo para modo single)
    const currentDate = filterMode === "single" ? filters.date : null;

    // Si estamos en modo rango, no crear registros virtuales (complejo)
    if (filterMode === "range") return records;
    if (!currentDate) return records;

    // Obtener IDs de empleados que ya tienen registro de asistencia para esta fecha
    const employeesWithRecords = new Set(
      records.map((r) => r.employee?.id).filter(Boolean),
    );

    // Filtrar incidencias aprobadas para la fecha actual
    const incidentsForDate = incidents.filter((inc) => {
      const startDate = inc.startDate || inc.start_date;
      const endDate = inc.endDate || inc.end_date;
      const status = inc.status;

      // Solo incidencias aprobadas
      if (status !== "approved") return false;

      // Verificar que la fecha cae dentro del rango de la incidencia
      return currentDate >= startDate && currentDate <= endDate;
    });

    // Crear registros virtuales para empleados con incidencia pero sin registro de asistencia
    const virtualRecords = incidentsForDate
      .filter((inc) => {
        const employeeId = inc.employeeId || inc.employee_id;
        return !employeesWithRecords.has(employeeId);
      })
      .map((inc) => ({
        id: `incident-${inc.id}`,
        date: currentDate,
        employee: inc.employee,
        checkIn: null,
        checkOut: null,
        status: "incident",
        isIncidentRecord: true,
        incident: inc,
      }));

    return [...records, ...virtualRecords];
  }, [records, incidents, filters.date, filterMode]);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://sentinelapi.localhost/api";

  useEffect(() => {
    loadEnterprises();
    loadDashboard();
    loadRecords({ date: filters.date });
    fetchIncidents(); // Cargar incidencias para reportes
  }, []);

  const loadEnterprises = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/enterprises`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("sentinel_token")}`,
          Accept: "application/json",
        },
      });
      const data = await response.json();
      setEnterprises(data.data || []);
    } catch (err) {
      console.error("Error loading enterprises:", err);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Construir filtros según el modo actual
    if (filterMode === "single") {
      loadRecords({
        date: key === "date" ? value : newFilters.date,
        enterprise_id: newFilters.enterprise_id || undefined,
        department_id: newFilters.department_id || undefined,
        status: newFilters.status || undefined,
      });
    } else {
      loadRecords({
        start_date: newFilters.start_date,
        end_date: newFilters.end_date,
        enterprise_id: newFilters.enterprise_id || undefined,
        department_id: newFilters.department_id || undefined,
        status: newFilters.status || undefined,
      });
    }
  };

  const handleRefresh = () => {
    loadDashboard(filters.enterprise_id || null);

    // Construir filtros según el modo actual (sin incluir campos vacíos)
    if (filterMode === "range") {
      loadRecords({
        start_date: filters.start_date,
        end_date: filters.end_date,
        enterprise_id: filters.enterprise_id || undefined,
        department_id: filters.department_id || undefined,
        status: filters.status || undefined,
      });
    } else {
      loadRecords({
        date: filters.date,
        enterprise_id: filters.enterprise_id || undefined,
        department_id: filters.department_id || undefined,
        status: filters.status || undefined,
      });
    }
  };

  const handleLoadRecentRecords = useCallback(() => {
    const endDate = toLocalISODate();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    const startDate = toLocalISODate(start);

    const nextFilters = {
      ...filters,
      start_date: startDate,
      end_date: endDate,
      date: endDate,
    };

    setFilters(nextFilters);
    setFilterMode("range");
    loadRecords({
      start_date: startDate,
      end_date: endDate,
      enterprise_id: nextFilters.enterprise_id || undefined,
      department_id: nextFilters.department_id || undefined,
      status: nextFilters.status || undefined,
    });
  }, [filters, loadRecords]);

  const formatMoney = (value) => {
    const amount = Number(value || 0);
    return amount.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2,
    });
  };

  const handleExcelImport = async () => {
    if (!importFile) {
      alert.warning("Selecciona un archivo Excel o CSV antes de importar");
      return;
    }

    try {
      setImportingExcel(true);
      const response = await importFromExcel(
        importFile,
        filters.enterprise_id || null,
      );

      const summary = response?.data || null;
      setImportSummary(summary);
      alert.success(response?.message || "Archivo importado correctamente");
      setImportFile(null);

      // Si el archivo trae fechas fuera del filtro actual, cambiar la vista
      // al rango importado para que el usuario vea inmediatamente los registros.
      const startDate = summary?.startDate || summary?.start_date;
      const endDate = summary?.endDate || summary?.end_date;

      if (
        startDate &&
        endDate &&
        (summary?.created > 0 || summary?.updated > 0)
      ) {
        const nextFilters = {
          ...filters,
          start_date: startDate,
          end_date: endDate,
          date: startDate,
        };
        setFilters(nextFilters);
        setFilterMode("range");
        loadRecords({
          start_date: startDate,
          end_date: endDate,
          enterprise_id: nextFilters.enterprise_id || undefined,
          department_id: nextFilters.department_id || undefined,
          status: nextFilters.status || undefined,
        });
        loadDashboard(nextFilters.enterprise_id || null);
      } else {
        handleRefresh();
      }
    } catch (err) {
      alert.error(err.message || "No se pudo importar el archivo");
    } finally {
      setImportingExcel(false);
    }
  };

  const handleLoadPayroll = async () => {
    if (!payrollFilters.start_date || !payrollFilters.end_date) {
      alert.warning("Selecciona fecha inicio y fecha fin");
      return;
    }

    try {
      setPayrollLoading(true);
      const response = await getPayrollSummary({
        start_date: payrollFilters.start_date,
        end_date: payrollFilters.end_date,
        enterprise_id: filters.enterprise_id || undefined,
      });
      setPayrollData(response?.data || null);
      alert.success("Prenómina calculada correctamente");
    } catch (err) {
      alert.error(err.message || "No se pudo generar la prenómina");
    } finally {
      setPayrollLoading(false);
    }
  };

  const handleFilterModeChange = (mode) => {
    setFilterMode(mode);
    if (mode === "single") {
      loadRecords({ ...filters, date: filters.date });
    } else {
      loadRecords({
        start_date: filters.start_date,
        end_date: filters.end_date,
        enterprise_id: filters.enterprise_id,
        department_id: filters.department_id,
        status: filters.status,
      });
    }
  };

  // Función para obtener incidencias de un empleado en una fecha específica
  const getEmployeeIncidents = (employeeId, date) => {
    return incidents.filter((inc) => {
      const empId = inc.employeeId || inc.employee_id;
      const startDate = inc.startDate || inc.start_date;
      const endDate = inc.endDate || inc.end_date;
      const status = inc.status;
      // Incluir incidencias aprobadas o pendientes que coincidan con la fecha
      const validStatus = ["approved", "pending"].includes(status);
      return (
        empId === employeeId &&
        date >= startDate &&
        date <= endDate &&
        validStatus
      );
    });
  };

  // Función de exportar a Excel (CSV)
  const exportToExcel = (data, dateRange) => {
    const headers = [
      "Empleado",
      "No. Empleado",
      "Fecha",
      "Entrada",
      "Salida",
      "Horas Trabajadas",
      "Retardo",
      "Estado",
      "Incidencia",
    ];

    const getStatusLabelCSV = (status, checkIn, checkOut, lateMinutes) => {
      if (checkIn && checkOut) {
        return lateMinutes > 0 ? "Retardo" : "A tiempo";
      }
      if (checkIn && !checkOut) {
        return lateMinutes > 0 ? "Retardo (en curso)" : "En curso";
      }
      const labels = {
        present: "A tiempo",
        late: "Retardo",
        absent: "Falta",
        early_leave: "Salida temprana",
      };
      return labels[status] || status || "Sin registro";
    };

    const rows = data.map((record) => {
      const employee = record.employee || {};
      const employeeId = employee.id;
      const checkIn = record.checkIn || record.check_in;
      const checkOut = record.checkOut || record.check_out;
      const hoursWorked = record.hoursWorked || record.hours_worked;
      const lateMinutes = record.lateMinutes || record.late_minutes || 0;

      // Obtener incidencias del empleado para esta fecha
      const employeeIncidents = getEmployeeIncidents(employeeId, record.date);
      const incidentText = employeeIncidents
        .map((inc) => {
          const typeName =
            inc.incidentType?.name || inc.incident_type?.name || "Incidencia";
          const statusLabel = inc.status === "pending" ? "(Pendiente)" : "";
          return `${typeName}${statusLabel ? " " + statusLabel : ""}`;
        })
        .join(", ");

      return [
        employee.fullName ||
          employee.full_name ||
          `${employee.firstName || employee.first_name || ""} ${employee.lastName || employee.last_name || ""}`.trim(),
        employee.employeeNumber || employee.employee_number || "",
        record.date,
        checkIn || "",
        checkOut || "",
        hoursWorked
          ? typeof hoursWorked === "number"
            ? hoursWorked.toFixed(1)
            : hoursWorked
          : "",
        formatLateTime(lateMinutes) || "",
        getStatusLabelCSV(record.status, checkIn, checkOut, lateMinutes),
        incidentText,
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `asistencia_${dateRange.start}_${dateRange.end}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // Función de exportar a PDF
  const exportToPDF = (data, dateRange) => {
    const printWindow = window.open("", "_blank");
    const styles = `
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; color: #333; margin-bottom: 5px; }
        h3 { text-align: center; color: #666; margin-top: 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 10px; }
        th { background: #2563eb; color: white; padding: 8px; text-align: left; }
        td { padding: 6px; border-bottom: 1px solid #ddd; }
        tr:nth-child(even) { background: #f9fafb; }
        .badge { padding: 2px 8px; border-radius: 12px; font-size: 9px; }
        .present, .on_time { background: #dcfce7; color: #166534; }
        .late { background: #fef3c7; color: #92400e; }
        .absent { background: #fee2e2; color: #991b1b; }
        .incomplete, .in_progress { background: #dbeafe; color: #1e40af; }
        .early_leave, .early_departure { background: #e0e7ff; color: #3730a3; }
        .incident { background: #fef3c7; color: #92400e; font-size: 9px; }
        @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
      </style>
    `;

    const getStatusLabel = (status, checkIn, checkOut, lateMinutes) => {
      // Determinar estado real
      if (checkIn && checkOut) {
        if (lateMinutes > 0) return "Retardo";
        return "A tiempo";
      }
      if (checkIn && !checkOut) {
        if (lateMinutes > 0) return "Retardo (en curso)";
        return "En curso";
      }

      const labels = {
        present: "A tiempo",
        on_time: "A tiempo",
        late: "Retardo",
        absent: "Falta",
        incomplete: "Sin salida",
        in_progress: "En curso",
        early_departure: "Salida temprana",
        early_leave: "Salida temprana",
      };
      return labels[status] || status;
    };

    const getStatusClass = (status, checkIn, checkOut, lateMinutes) => {
      if (checkIn && checkOut) {
        return lateMinutes > 0 ? "late" : "present";
      }
      if (checkIn && !checkOut) {
        return lateMinutes > 0 ? "late" : "in_progress";
      }
      return status || "incomplete";
    };

    // Función auxiliar para formatear retardo en el PDF
    const formatLateForPDF = (minutes) => {
      if (!minutes || minutes <= 0) return "-";
      if (minutes > 59) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (mins > 0) {
          return `+${hours}h ${mins}m`;
        }
        return `+${hours}h`;
      }
      return `+${minutes} min`;
    };

    const tableRows = data
      .map((record) => {
        const employee = record.employee || {};
        const employeeId = employee.id;
        const checkIn = record.checkIn || record.check_in || "";
        const checkOut = record.checkOut || record.check_out || "";
        const hoursWorked = record.hoursWorked || record.hours_worked;
        const lateMinutes = record.lateMinutes || record.late_minutes || 0;
        const statusClass = getStatusClass(
          record.status,
          checkIn,
          checkOut,
          lateMinutes,
        );
        const statusLabel = getStatusLabel(
          record.status,
          checkIn,
          checkOut,
          lateMinutes,
        );

        // Obtener incidencias del empleado para esta fecha
        const employeeIncidents = getEmployeeIncidents(employeeId, record.date);
        const incidentText = employeeIncidents
          .map((inc) => {
            const typeName =
              inc.incidentType?.name || inc.incident_type?.name || "Incidencia";
            const statusLabel = inc.status === "pending" ? "(Pend.)" : "";
            return `${typeName}${statusLabel ? " " + statusLabel : ""}`;
          })
          .join(", ");

        return `
        <tr>
          <td>${employee.fullName || employee.full_name || `${employee.firstName || employee.first_name || ""} ${employee.lastName || employee.last_name || ""}`.trim()}</td>
          <td>${employee.employeeNumber || employee.employee_number || ""}</td>
          <td>${record.date}</td>
          <td>${checkIn}</td>
          <td>${checkOut || "Pendiente"}</td>
          <td>${hoursWorked ? (typeof hoursWorked === "number" ? hoursWorked.toFixed(1) : hoursWorked) + " hrs" : "-"}</td>
          <td>${formatLateForPDF(lateMinutes)}</td>
          <td><span class="badge ${statusClass}">${statusLabel}</span></td>
          <td>${incidentText ? `<span class="incident">${incidentText}</span>` : "-"}</td>
        </tr>
      `;
      })
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de Asistencia</title>
        ${styles}
      </head>
      <body>
        <h1>Reporte de Asistencia</h1>
        <h3>Del ${formatDateShort(dateRange.start)} al ${formatDateShort(dateRange.end)}</h3>
        <table>
          <thead>
            <tr>
              <th>Empleado</th>
              <th>No. Empleado</th>
              <th>Fecha</th>
              <th>Entrada</th>
              <th>Salida</th>
              <th>Horas</th>
              <th>Retardo</th>
              <th>Estado</th>
              <th>Incidencia</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Manejador de exportación
  const handleExportWithRange = async (exportType, dateRange) => {
    try {
      // Usar fetchRecordsForExport para no afectar el estado de la tabla
      const dataToExport = await fetchRecordsForExport({
        start_date: dateRange.start,
        end_date: dateRange.end,
        enterprise_id: filters.enterprise_id || undefined,
        department_id: filters.department_id || undefined,
        status: filters.status || undefined,
      });

      if (!dataToExport || dataToExport.length === 0) {
        alert.warning(
          "No hay registros para exportar en el rango seleccionado",
        );
        return;
      }

      if (exportType === "excel") {
        exportToExcel(dataToExport, dateRange);
        alert.success(
          `Archivo Excel exportado con ${dataToExport.length} registros`,
        );
      } else {
        exportToPDF(dataToExport, dateRange);
        alert.success("PDF generado - usa Ctrl+P para guardar/imprimir");
      }
      setIsExportModalOpen(false);
    } catch (err) {
      console.error("Export error:", err);
      alert.error("Error al exportar los datos");
    }
  };

  if (loading && !dashboard) {
    return <LoadingScreen />;
  }

  return (
    <div className='p-6'>
      {/* Header */}
      <div className='flex justify-between items-center mb-6'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Clock"}
              className='w-7 h-7 text-white'
            />
          </div>
          <div>
            <h1 className='text-2xl font-bold dark:text-white'>
              {submodule?.name || "Asistencia"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>
              {submodule?.description ||
                "Control y seguimiento de asistencia del personal"}
            </p>
          </div>
        </div>
        <div className='flex gap-2'>
          <Button variant='secondary' onClick={handleRefresh}>
            <RefreshCw size={18} className='mr-2' />
            Actualizar
          </Button>
          <Button variant='primary' onClick={() => setIsExportModalOpen(true)}>
            <Download size={18} className='mr-2' />
            Exportar
          </Button>
        </div>
      </div>

      {/* Dashboard Stats */}
      {dashboard && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6'>
          <StatCard
            icon={Users}
            label='Presentes'
            value={dashboard.checkedIn || dashboard.checked_in || 0}
            color='bg-green-500'
            subtext={`de ${dashboard.totalEmployees || dashboard.total_employees || 0} empleados`}
          />
          <StatCard
            icon={Clock}
            label='Retardos'
            value={dashboard.late || 0}
            color='bg-yellow-500'
          />
          <StatCard
            icon={XCircle}
            label='Ausentes'
            value={dashboard.absent || 0}
            color='bg-red-500'
          />
          <StatCard
            icon={AlertTriangle}
            label='Sin Salida'
            value={dashboard.pendingCheckout || dashboard.pending_checkout || 0}
            color='bg-blue-500'
          />
          <StatCard
            icon={Calendar}
            label='Incidencias'
            value={combinedRecords.filter((r) => r.isIncidentRecord).length}
            color='bg-amber-500'
            subtext='Ausencias justificadas'
          />
        </div>
      )}

      {/* Filtros */}
      <Card className='mb-6'>
        <div className='p-4 space-y-4'>
          {/* Toggle de modo de fecha */}
          <div className='flex items-center gap-4'>
            <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
              Filtrar por:
            </span>
            <div className='flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1'>
              <button
                onClick={() => handleFilterModeChange("single")}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filterMode === "single"
                    ? "bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Día específico
              </button>
              <button
                onClick={() => handleFilterModeChange("range")}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filterMode === "range"
                    ? "bg-white dark:bg-gray-600 shadow text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <CalendarRange size={14} className='inline mr-1' />
                Rango de fechas
              </button>
            </div>
          </div>

          <div className='flex flex-col md:flex-row gap-4 items-end'>
            {filterMode === "single" ? (
              <div className='flex-1'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Fecha
                </label>
                <input
                  type='date'
                  value={filters.date}
                  onChange={(e) => handleFilterChange("date", e.target.value)}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                />
              </div>
            ) : (
              <>
                <div className='flex-1'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Fecha Inicio
                  </label>
                  <input
                    type='date'
                    value={filters.start_date}
                    onChange={(e) =>
                      handleFilterChange("start_date", e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  />
                </div>
                <div className='flex-1'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Fecha Fin
                  </label>
                  <input
                    type='date'
                    value={filters.end_date}
                    min={filters.start_date}
                    onChange={(e) =>
                      handleFilterChange("end_date", e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  />
                </div>
              </>
            )}
            <div className='flex-1'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Empresa
              </label>
              <select
                value={filters.enterprise_id}
                onChange={(e) =>
                  handleFilterChange("enterprise_id", e.target.value)
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              >
                <option value=''>Todas las empresas</option>
                {enterprises.map((ent) => (
                  <option key={ent.id} value={ent.id}>
                    {ent.name}
                  </option>
                ))}
              </select>
            </div>
            <div className='flex-1'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Estado
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              >
                <option value=''>Todos</option>
                <option value='present'>A tiempo</option>
                <option value='late'>Retardo</option>
                <option value='early_leave'>Salida temprana</option>
                <option value='absent'>Falta</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Carga de archivo y prenómina */}
      <Card className='mb-6'>
        <div className='p-4 space-y-6'>
          <div>
            <h2 className='text-lg font-semibold text-gray-900 dark:text-gray-100'>
              Carga de Asistencias y Prenómina
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Sube el archivo del checador y después consulta la prenómina por
              rango de fechas.
            </p>
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40 space-y-3'>
              <h3 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
                1) Importar archivo de asistencia
              </h3>
              <input
                type='file'
                accept='.xlsx,.xls,.csv,.txt,.ods'
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white'
              />
              {importFile && (
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Archivo: {importFile.name}
                </p>
              )}
              <Button
                onClick={handleExcelImport}
                disabled={importingExcel || !importFile}
              >
                {importingExcel ? "Importando..." : "Cargar asistencias"}
              </Button>

              {importSummary && (
                <div className='space-y-3'>
                  <div className='grid grid-cols-2 gap-2 text-xs'>
                    <div className='p-2 rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600'>
                      Filas:{" "}
                      <strong>
                        {importSummary.totalRows ??
                          importSummary.total_rows ??
                          0}
                      </strong>
                    </div>
                    <div className='p-2 rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600'>
                      Creados: <strong>{importSummary.created ?? 0}</strong>
                    </div>
                    <div className='p-2 rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600'>
                      Actualizados:{" "}
                      <strong>{importSummary.updated ?? 0}</strong>
                    </div>
                    <div className='p-2 rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600'>
                      Sin match:{" "}
                      <strong>
                        {importSummary.notMatched ??
                          importSummary.not_matched ??
                          0}
                      </strong>
                    </div>
                    <div className='p-2 rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600'>
                      Filas inválidas:{" "}
                      <strong>
                        {importSummary.invalidRows ??
                          importSummary.invalid_rows ??
                          0}
                      </strong>
                    </div>
                  </div>

                  {!!(
                    importSummary.unmatchedKeys?.length ||
                    importSummary.unmatched_keys?.length
                  ) && (
                    <div className='p-3 rounded-xl border border-amber-200 bg-amber-50/80 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-200'>
                      <p className='font-semibold mb-1'>
                        Llaves sin coincidencia
                      </p>
                      <p className='break-all'>
                        {(
                          importSummary.unmatchedKeys ??
                          importSummary.unmatched_keys ??
                          []
                        ).join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40 space-y-3'>
              <h3 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
                2) Generar prenómina
              </h3>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                    Fecha inicio
                  </label>
                  <input
                    type='date'
                    value={payrollFilters.start_date}
                    onChange={(e) =>
                      setPayrollFilters((prev) => ({
                        ...prev,
                        start_date: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                    Fecha fin
                  </label>
                  <input
                    type='date'
                    value={payrollFilters.end_date}
                    min={payrollFilters.start_date}
                    onChange={(e) =>
                      setPayrollFilters((prev) => ({
                        ...prev,
                        end_date: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white'
                  />
                </div>
              </div>
              <Button onClick={handleLoadPayroll} disabled={payrollLoading}>
                {payrollLoading ? "Calculando..." : "Ver prenómina"}
              </Button>
            </div>
          </div>

          {payrollData && (
            <div className='space-y-3'>
              <div className='flex flex-wrap gap-3 text-sm'>
                <span className='px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'>
                  Empleados: {payrollData.totals?.employees ?? 0}
                </span>
                <span className='px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'>
                  Total bruto:{" "}
                  {formatMoney(
                    payrollData.totals?.grossPay ??
                      payrollData.totals?.gross_pay ??
                      0,
                  )}
                </span>
              </div>

              <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
                <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                  <thead className='bg-gray-50 dark:bg-gray-800'>
                    <tr>
                      <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                        Empleado
                      </th>
                      <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                        Llave checador
                      </th>
                      <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                        Días efectivos
                      </th>
                      <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                        Salario base
                      </th>
                      <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                        Tarifa diaria
                      </th>
                      <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                        Pago bruto
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800'>
                    {(payrollData.employees || []).map((row) => (
                      <tr
                        key={row.employeeId || row.employee_id || row.code}
                        className='hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      >
                        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                          {row.fullName || row.full_name || "Sin nombre"}
                        </td>
                        <td className='px-4 py-3 text-sm font-mono text-gray-600 dark:text-gray-400'>
                          {row.checkerKey || row.checker_key || "-"}
                        </td>
                        <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                          {Number(
                            row.effectiveDays ?? row.effective_days ?? 0,
                          ).toFixed(2)}
                        </td>
                        <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                          {formatMoney(
                            row.baseSalary ??
                              row.base_salary ??
                              row.salary ??
                              0,
                          )}
                        </td>
                        <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                          {formatMoney(
                            row.dailyRateCalculated ??
                              row.daily_rate_calculated ??
                              row.dailyRate ??
                              row.daily_rate ??
                              0,
                          )}
                        </td>
                        <td className='px-4 py-3 text-sm text-right font-semibold text-gray-900 dark:text-gray-100'>
                          {formatMoney(row.grossPay ?? row.gross_pay ?? 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Tabla de registros */}
      <Card>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-600'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Empleado
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Fecha
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Entrada
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Salida
                </th>
                <th className='px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Horas
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Retardo
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Estado
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                  Incidencia
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-600'>
              {combinedRecords.map((record) => (
                <AttendanceRow
                  key={record.id}
                  record={record}
                  incidents={incidents}
                />
              ))}
            </tbody>
          </table>

          {combinedRecords.length === 0 && (
            <div className='p-12 text-center text-gray-500 dark:text-gray-400'>
              <Clock size={48} className='mx-auto mb-4 opacity-50' />
              <p>No hay registros de asistencia para esta fecha</p>
              <div className='mt-4'>
                <Button variant='secondary' onClick={handleLoadRecentRecords}>
                  Ver ultimos 7 dias
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Modal de Exportación */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        filters={filters}
        records={records}
        onExport={handleExportWithRange}
      />
    </div>
  );
};

export default AsistenciaView;

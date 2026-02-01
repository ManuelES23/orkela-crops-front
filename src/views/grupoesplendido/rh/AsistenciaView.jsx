import { useState, useEffect, useCallback } from "react";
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
} from "lucide-react";
import {
  useAttendance,
  useDepartments,
} from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import {
  Card,
  Badge,
  Button,
  LoadingScreen,
  Modal,
} from "../../../components/sistema";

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

// Componente para una fila de asistencia
const AttendanceRow = ({ record }) => {
  const getStatusBadge = (status) => {
    const config = {
      on_time: { variant: "success", label: "A tiempo" },
      late: { variant: "warning", label: "Tarde" },
      early_departure: { variant: "info", label: "Salida temprana" },
      absent: { variant: "danger", label: "Falta" },
      incomplete: { variant: "secondary", label: "Incompleto" },
    };
    const c = config[status] || config.incomplete;
    return <Badge variant={c.variant}>{c.label}</Badge>;
  };

  const formatTime = (time) => {
    if (!time) return "-";
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const employee = record.employee || {};
  const fullName = `${employee.firstName || employee.first_name || ""} ${
    employee.lastName || employee.last_name || ""
  }`.trim();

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
      <td className='px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400'>
        {record.date}
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        <div className='flex items-center gap-2'>
          <CheckCircle size={14} className='text-green-500' />
          <span className='dark:text-white'>
            {formatTime(record.checkIn || record.check_in)}
          </span>
        </div>
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        <div className='flex items-center gap-2'>
          {record.checkOut || record.check_out ? (
            <>
              <XCircle size={14} className='text-red-500' />
              <span className='dark:text-white'>
                {formatTime(record.checkOut || record.check_out)}
              </span>
            </>
          ) : (
            <span className='text-gray-400'>Pendiente</span>
          )}
        </div>
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        {record.lateMinutes || record.late_minutes ? (
          <span className='text-orange-500 text-sm'>
            +{record.lateMinutes || record.late_minutes} min
          </span>
        ) : (
          <span className='text-gray-400'>-</span>
        )}
      </td>
      <td className='px-6 py-4 whitespace-nowrap'>
        {getStatusBadge(record.status)}
      </td>
    </tr>
  );
};

export const AsistenciaView = () => {
  const { records, loading, dashboard, loadRecords, loadDashboard, getReport } =
    useAttendance();
  const { departments } = useDepartments();
  const alert = useAlert();

  const [enterprises, setEnterprises] = useState([]);
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    enterprise_id: "",
    department_id: "",
    status: "",
  });

  useEffect(() => {
    loadEnterprises();
    loadDashboard();
    loadRecords({ date: filters.date });
  }, []);

  const loadEnterprises = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8000/api"}/enterprises`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            Accept: "application/json",
          },
        },
      );
      const data = await response.json();
      setEnterprises(data.data || []);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    loadRecords(newFilters);
  };

  const handleRefresh = () => {
    loadDashboard(filters.enterprise_id || null);
    loadRecords(filters);
  };

  const handleExport = async () => {
    try {
      const report = await getReport({
        start_date: filters.date,
        end_date: filters.date,
        enterprise_id: filters.enterprise_id || undefined,
      });
      alert.info("Reporte generado - funcionalidad de descarga pendiente");
    } catch (err) {
      alert.error("Error generando reporte");
    }
  };

  if (loading && !dashboard) {
    return <LoadingScreen />;
  }

  return (
    <div className='p-6'>
      {/* Header */}
      <div className='flex justify-between items-center mb-6'>
        <div>
          <h1 className='text-2xl font-bold dark:text-white'>Asistencia</h1>
          <p className='text-gray-600 dark:text-gray-400'>
            Control y seguimiento de asistencia del personal
          </p>
        </div>
        <div className='flex gap-2'>
          <Button variant='secondary' onClick={handleRefresh}>
            <RefreshCw size={18} className='mr-2' />
            Actualizar
          </Button>
          <Button variant='primary' onClick={handleExport}>
            <Download size={18} className='mr-2' />
            Exportar
          </Button>
        </div>
      </div>

      {/* Dashboard Stats */}
      {dashboard && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
          <StatCard
            icon={Users}
            label='Presentes'
            value={dashboard.present || 0}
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
        </div>
      )}

      {/* Filtros */}
      <Card className='mb-6'>
        <div className='p-4 flex flex-col md:flex-row gap-4 items-end'>
          <div className='flex-1'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha
            </label>
            <input
              type='date'
              value={filters.date}
              onChange={(e) => handleFilterChange("date", e.target.value)}
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            />
          </div>
          <div className='flex-1'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Empresa
            </label>
            <select
              value={filters.enterprise_id}
              onChange={(e) =>
                handleFilterChange("enterprise_id", e.target.value)
              }
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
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
              className='w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600'
            >
              <option value=''>Todos</option>
              <option value='on_time'>A tiempo</option>
              <option value='late'>Tarde</option>
              <option value='early_departure'>Salida temprana</option>
              <option value='incomplete'>Incompleto</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tabla de registros */}
      <Card>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Empleado
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Fecha
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Entrada
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Salida
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Retardo
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {records.map((record) => (
                <AttendanceRow key={record.id} record={record} />
              ))}
            </tbody>
          </table>

          {records.length === 0 && (
            <div className='p-12 text-center text-gray-500'>
              <Clock size={48} className='mx-auto mb-4 opacity-50' />
              <p>No hay registros de asistencia para esta fecha</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AsistenciaView;

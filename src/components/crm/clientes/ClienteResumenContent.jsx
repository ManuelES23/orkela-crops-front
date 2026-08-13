import { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  MapPin,
  UserCheck,
  Activity,
  TrendingUp,
  Users2,
  DollarSign,
} from "lucide-react";

const formatCurrency = (value) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));

const formatDate = (value) => {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
};

/**
 * ClienteResumenContent
 * Cuerpo reutilizable del resumen ejecutivo de un cliente: métricas +
 * datos de contacto + oportunidades/actividades recientes. Sin chrome de
 * modal — contenido migrado de ClienteResumenModal (retirado en la Tarea
 * 8, ver spec 2026-08-13) a la tab "Resumen" de ClienteDetallePanel.
 *
 * `activo` controla cuándo se dispara el fetch: "esta tab está
 * seleccionada ahora mismo" — mismo patrón que ActividadTimelineList y
 * ContactosList del piloto de Prospectos.
 */
export const ClienteResumenContent = ({
  cliente,
  fetchResumen,
  activo = true,
}) => {
  const [loading, setLoading] = useState(false);
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    if (!activo || !cliente?.id) {
      return;
    }
    let cancelado = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchResumen(cliente.id);
        if (!cancelado) setResumen(data);
      } catch (err) {
        console.error("Error al cargar resumen:", err);
        if (!cancelado) setResumen(null);
      } finally {
        if (!cancelado) setLoading(false);
      }
    };
    load();
    return () => {
      cancelado = true;
    };
  }, [activo, cliente, fetchResumen]);

  const metricas = resumen?.metricas || {
    contactos: 0,
    oportunidades: 0,
    actividades: 0,
    valor_pipeline: 0,
  };

  if (loading) {
    return (
      <div className='flex justify-center py-16'>
        <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-crm-start' />
      </div>
    );
  }

  return (
    <div className='p-4 space-y-6'>
      {/* Métricas */}
      <div className='grid grid-cols-2 gap-3'>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            <Users2 className='w-3.5 h-3.5' />
            Contactos
          </div>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {metricas.contactos}
          </p>
        </div>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            <TrendingUp className='w-3.5 h-3.5' />
            Oportunidades
          </div>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {metricas.oportunidades}
          </p>
        </div>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            <Activity className='w-3.5 h-3.5' />
            Actividades
          </div>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {metricas.actividades}
          </p>
        </div>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-linear-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-900/10'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-300'>
            <DollarSign className='w-3.5 h-3.5' />
            Pipeline
          </div>
          <p className='text-xl font-bold text-emerald-800 dark:text-emerald-200 mt-1'>
            {formatCurrency(metricas.valor_pipeline)}
          </p>
        </div>
      </div>

      {/* Contacto */}
      <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-4'>
        <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
          <UserCheck className='w-4 h-4 text-crm-start dark:text-crm-end' />
          Datos de contacto
        </h3>
        <div className='grid grid-cols-1 gap-3 text-sm'>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
            <Mail className='w-4 h-4 text-gray-400' />
            {cliente?.email || (
              <span className='text-gray-400'>Sin email</span>
            )}
          </div>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
            <Phone className='w-4 h-4 text-gray-400' />
            {cliente?.telefono || (
              <span className='text-gray-400'>Sin teléfono</span>
            )}
          </div>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
            <MapPin className='w-4 h-4 text-gray-400' />
            {cliente?.region?.nombre || (
              <span className='text-gray-400'>Sin región</span>
            )}
          </div>
        </div>
      </div>

      {/* Oportunidades recientes */}
      <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
            <TrendingUp className='w-4 h-4 text-crm-start dark:text-crm-end' />
            Oportunidades recientes
          </h3>
        </div>
        {resumen?.oportunidades?.length ? (
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b border-gray-200 dark:border-gray-700 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                <th className='text-left py-2 px-4'>Fecha</th>
                <th className='text-left py-2 px-4'>Etapa</th>
                <th className='text-right py-2 px-4'>Valor</th>
              </tr>
            </thead>
            <tbody>
              {resumen.oportunidades.map((o) => (
                <tr
                  key={o.id}
                  className='border-b border-gray-100 dark:border-gray-700/40 last:border-0'
                >
                  <td className='py-2 px-4 text-gray-600 dark:text-gray-300'>
                    {formatDate(o.created_at)}
                  </td>
                  <td className='py-2 px-4'>
                    <span className='inline-flex px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'>
                      {o.etapa}
                    </span>
                  </td>
                  <td className='py-2 px-4 text-right font-medium text-gray-800 dark:text-white'>
                    {formatCurrency(o.valor_estimado)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className='py-8 text-center text-sm text-gray-400 dark:text-gray-500'>
            Sin oportunidades registradas
          </div>
        )}
      </div>

      {/* Actividades recientes */}
      <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
            <Activity className='w-4 h-4 text-crm-start dark:text-crm-end' />
            Actividades recientes
          </h3>
        </div>
        {resumen?.actividades?.length ? (
          <ul className='divide-y divide-gray-100 dark:divide-gray-700/40'>
            {resumen.actividades.map((a) => (
              <li
                key={a.id}
                className='px-4 py-3 flex items-start justify-between gap-4 text-sm'
              >
                <div>
                  <span className='inline-flex px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 mr-2'>
                    {a.tipo}
                  </span>
                  <span className='text-gray-700 dark:text-gray-300'>
                    {a.descripcion || "Sin descripción"}
                  </span>
                </div>
                <span className='text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap'>
                  {formatDate(a.created_at)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className='py-8 text-center text-sm text-gray-400 dark:text-gray-500'>
            Sin actividades registradas
          </div>
        )}
      </div>
    </div>
  );
};

export default ClienteResumenContent;

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  UserCheck,
  Activity,
  TrendingUp,
  Users2,
  DollarSign,
} from "lucide-react";

/**
 * ClienteResumenModal
 * Muestra el resumen ejecutivo del cliente: métricas + últimas oportunidades y actividades.
 */
export const ClienteResumenModal = ({
  isOpen,
  onClose,
  cliente,
  fetchResumen,
}) => {
  const [loading, setLoading] = useState(false);
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    if (!isOpen || !cliente?.id) {
      setResumen(null);
      return;
    }
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchResumen(cliente.id);
        setResumen(data);
      } catch (err) {
        console.error("Error al cargar resumen:", err);
        setResumen(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isOpen, cliente, fetchResumen]);

  if (!isOpen) return null;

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

  const metricas = resumen?.metricas || {
    contactos: 0,
    oportunidades: 0,
    actividades: 0,
    valor_pipeline: 0,
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
          <div className='flex items-center gap-3'>
            <div className='p-2.5 bg-linear-to-br from-blue-500 to-indigo-600 rounded-lg shadow-md shadow-blue-500/30'>
              <User className='w-6 h-6 text-white' />
            </div>
            <div>
              <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
                {cliente?.nombre}
              </h2>
              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                {cliente?.rfc || "Sin RFC"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            aria-label='Cerrar'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Contenido */}
        <div className='overflow-y-auto flex-1 p-6 space-y-6'>
          {loading ? (
            <div className='flex justify-center py-16'>
              <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
            </div>
          ) : (
            <>
              {/* Métricas */}
              <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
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
                  <UserCheck className='w-4 h-4 text-blue-500' />
                  Datos de contacto
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-3 text-sm'>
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
                    <TrendingUp className='w-4 h-4 text-blue-500' />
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
                    <Activity className='w-4 h-4 text-blue-500' />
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
            </>
          )}
        </div>

        {/* Footer */}
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ClienteResumenModal;

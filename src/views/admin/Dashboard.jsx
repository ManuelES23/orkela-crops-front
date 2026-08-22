import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Users,
  Building2,
  FolderKanban,
  Activity,
  ArrowUpRight,
  AlertCircle,
  UserX,
  ClipboardCheck,
  CheckCircle2,
} from "lucide-react";
import { brand } from "../../brand.config";
import { useEnterprises, useUsers, useApplications } from "../../hooks/admin";
import { useActivityLogs } from "../../hooks/admin/logs/useActivityLogs";
import { usePendingApprovals } from "../../hooks/sistema/usePendingApprovals";
import { formatRelativeTime } from "../../utils/dateFormatter";

const ACTION_LABEL = {
  create: "creó",
  update: "actualizó",
  delete: "eliminó",
  login: "inició sesión",
  logout: "cerró sesión",
};

const ACTION_DOT = {
  create: "bg-emerald-500",
  update: "bg-blue-500",
  delete: "bg-red-500",
  login: "bg-brand-500",
  logout: "bg-gray-400",
};

const Dashboard = () => {
  const shouldReduceMotion = useReducedMotion();

  const { enterprises, loading: loadingEnterprises } = useEnterprises();
  const { users, loading: loadingUsers } = useUsers();
  const { applications, loading: loadingApplications } = useApplications();

  const {
    logs,
    cargando: loadingLogs,
    estadisticas,
    cargarLogs,
    cargarEstadisticas,
  } = useActivityLogs();

  const { summary: approvals, loading: loadingApprovals } =
    usePendingApprovals();

  useEffect(() => {
    cargarLogs({ per_page: 6 }, 1);
    cargarEstadisticas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadingStats = loadingEnterprises || loadingUsers || loadingApplications;

  const stats = useMemo(() => {
    const activeEnterprises = enterprises.filter((e) => e.active).length;
    const activeApps = applications.filter((a) => a.active).length;
    const usersSinEmpresa = users.filter(
      (u) => !(u.permissions?.enterprises?.length),
    ).length;

    return [
      {
        title: "Empresas",
        value: enterprises.length,
        sub: `${activeEnterprises} activa${activeEnterprises !== 1 ? "s" : ""}`,
        icon: Building2,
      },
      {
        title: "Usuarios",
        value: users.length,
        sub:
          usersSinEmpresa > 0
            ? `${usersSinEmpresa} sin empresa asignada`
            : "Todos con empresa asignada",
        subWarn: usersSinEmpresa > 0,
        icon: Users,
      },
      {
        title: "Aplicaciones",
        value: applications.length,
        sub: `${activeApps} activa${activeApps !== 1 ? "s" : ""}`,
        icon: FolderKanban,
      },
      {
        title: "Actividad (30 días)",
        value: estadisticas?.total_logs ?? "—",
        sub: "eventos registrados",
        icon: Activity,
      },
    ];
  }, [enterprises, users, applications, estadisticas]);

  // Alertas reales: usuarios sin empresa + aprobaciones pendientes del
  // usuario autenticado. Nada inventado — si no hay nada que atender, se
  // muestra un estado "al día" en vez de rellenar con ruido.
  const usersSinEmpresa = users.filter(
    (u) => !(u.permissions?.enterprises?.length),
  );
  const alerts = [
    ...(usersSinEmpresa.length > 0
      ? [
          {
            key: "sin-empresa",
            icon: UserX,
            tone: "warning",
            message: `${usersSinEmpresa.length} usuario${usersSinEmpresa.length !== 1 ? "s" : ""} sin empresa asignada`,
          },
        ]
      : []),
    ...(approvals.canApprove && approvals.totalPending > 0
      ? [
          {
            key: "pendientes",
            icon: ClipboardCheck,
            tone: "info",
            message: `${approvals.totalPending} aprobación${approvals.totalPending !== 1 ? "es" : ""} pendiente${approvals.totalPending !== 1 ? "s" : ""}`,
          },
        ]
      : []),
  ];

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='font-display text-3xl font-medium text-gray-900 dark:text-white'>
          Panel de administración
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-2'>
          Bienvenido al panel de control de {brand.shortName}
        </p>
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: shouldReduceMotion ? 0 : index * 0.08 }}
              className='bg-white dark:bg-gray-800 rounded-[16px_16px_16px_6px] shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow'
            >
              <div className='flex items-start justify-between'>
                <div className='flex-1'>
                  <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                    {stat.title}
                  </p>
                  <p className='text-3xl font-bold text-gray-900 dark:text-white tabular-nums'>
                    {loadingStats ? (
                      <span className='inline-block h-8 w-14 rounded bg-gray-200 dark:bg-gray-700 animate-pulse align-middle' />
                    ) : (
                      stat.value
                    )}
                  </p>
                  <div className='flex items-center gap-1 mt-2'>
                    <span
                      className={`text-sm font-medium ${
                        stat.subWarn
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {stat.sub}
                    </span>
                  </div>
                </div>
                <div className='bg-linear-to-br from-brand-500 to-brand-600 p-3 rounded-lg shrink-0'>
                  <Icon className='w-6 h-6 text-white' />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Actividad Reciente */}
        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0, x: -20 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
          transition={{ delay: shouldReduceMotion ? 0 : 0.3 }}
          className='lg:col-span-2 bg-white dark:bg-gray-800 rounded-[16px_16px_16px_6px] shadow-sm border border-gray-200 dark:border-gray-700 p-6'
        >
          <div className='flex items-center justify-between mb-6'>
            <h2 className='font-display text-xl font-medium text-gray-900 dark:text-white'>
              Actividad reciente
            </h2>
            <Link
              to='/admin/logs'
              className='text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1'
            >
              Ver todo
              <ArrowUpRight className='w-4 h-4' />
            </Link>
          </div>

          {loadingLogs ? (
            <div className='space-y-4'>
              {[0, 1, 2].map((i) => (
                <div key={i} className='flex items-center gap-4 p-4'>
                  <div className='w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse shrink-0' />
                  <div className='flex-1 space-y-2'>
                    <div className='h-3.5 w-3/5 rounded bg-gray-200 dark:bg-gray-700 animate-pulse' />
                    <div className='h-3 w-1/4 rounded bg-gray-200 dark:bg-gray-700 animate-pulse' />
                  </div>
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className='text-center py-10 text-sm text-gray-500 dark:text-gray-400'>
              Aún no hay actividad registrada.
            </div>
          ) : (
            <div className='space-y-1'>
              {logs.map((log) => (
                <div
                  key={log.id}
                  className='flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors'
                >
                  <div className='relative shrink-0'>
                    <div className='w-10 h-10 bg-linear-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white font-medium'>
                      {(log.user?.name || "S").charAt(0).toUpperCase()}
                    </div>
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white dark:ring-gray-800 ${
                        ACTION_DOT[log.action] || "bg-gray-400"
                      }`}
                    />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm text-gray-900 dark:text-white'>
                      <span className='font-medium'>
                        {log.user?.name || "Sistema"}
                      </span>{" "}
                      {ACTION_LABEL[log.action] || log.action}{" "}
                      {log.model && (
                        <span className='font-medium text-brand-600'>
                          {log.model}
                          {log.model_id ? ` #${log.model_id}` : ""}
                        </span>
                      )}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      {formatRelativeTime(log.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Alertas reales */}
        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0, x: 20 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
          transition={{ delay: shouldReduceMotion ? 0 : 0.35 }}
          className='bg-white dark:bg-gray-800 rounded-[16px_16px_16px_6px] shadow-sm border border-gray-200 dark:border-gray-700 p-6'
        >
          <div className='flex items-center gap-2 mb-6'>
            <AlertCircle className='w-5 h-5 text-amber-500' />
            <h2 className='font-display text-xl font-medium text-gray-900 dark:text-white'>
              Alertas
            </h2>
          </div>

          {loadingUsers || loadingApprovals ? (
            <div className='space-y-3'>
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className='h-14 rounded-lg bg-gray-100 dark:bg-gray-700/50 animate-pulse'
                />
              ))}
            </div>
          ) : alerts.length === 0 ? (
            <div className='flex flex-col items-center text-center py-6'>
              <CheckCircle2 className='w-8 h-8 text-emerald-500 mb-2' />
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Sin alertas pendientes
              </p>
            </div>
          ) : (
            <div className='space-y-3'>
              {alerts.map((alert) => {
                const AlertIcon = alert.icon;
                const tone =
                  alert.tone === "warning"
                    ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/40"
                    : "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/40";
                return (
                  <div
                    key={alert.key}
                    className={`flex items-center gap-3 p-4 rounded-lg border ${tone}`}
                  >
                    <AlertIcon className='w-4 h-4 shrink-0' />
                    <p className='text-sm font-medium'>{alert.message}</p>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

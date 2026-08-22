import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FileText,
  Search,
  SearchX,
  Filter,
  ChevronDown,
  Calendar,
  User,
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  LogIn,
  LogOut,
  Users as UsersIcon,
  TrendingUp,
} from "lucide-react";
import { useActivityLogs } from "../../../hooks/admin/logs/useActivityLogs";
import { LogDetailModal } from "../../../components/admin/logs/LogDetailModal";

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

const EMPTY_FILTERS = {
  search: "",
  action: "",
  model: "",
  user_id: "",
  start_date: "",
  end_date: "",
  enterprise: "",
  application: "",
  module: "",
  submodule: "",
};

const ACTION_META = {
  create: {
    label: "Creación",
    icon: Plus,
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  update: {
    label: "Actualización",
    icon: Pencil,
    className:
      "bg-blue-50 text-blue-700 dark:bg-blue-900/25 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  delete: {
    label: "Eliminación",
    icon: Trash2,
    className: "bg-red-50 text-red-700 dark:bg-red-900/25 dark:text-red-400",
    dot: "bg-red-500",
  },
  login: {
    label: "Inicio de sesión",
    icon: LogIn,
    className:
      "bg-purple-50 text-purple-700 dark:bg-purple-900/25 dark:text-purple-400",
    dot: "bg-purple-500",
  },
  logout: {
    label: "Cierre de sesión",
    icon: LogOut,
    className:
      "bg-gray-100 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300",
    dot: "bg-gray-400",
  },
};

const getActionMeta = (action) =>
  ACTION_META[action] || {
    label: action || "Desconocida",
    icon: Activity,
    className: "bg-gray-100 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300",
    dot: "bg-gray-400",
  };

const ADVANCED_FILTER_KEYS = [
  "action",
  "model",
  "enterprise",
  "application",
  "module",
  "submodule",
  "start_date",
  "end_date",
];

/**
 * Vista de Logs de Actividad
 * Panel para administradores para ver todos los movimientos del sistema
 */
export const LogsView = () => {
  const { logs, cargando, paginacion, estadisticas, cargarLogs, cargarEstadisticas, obtenerLog } =
    useActivityLogs();
  const shouldReduceMotion = useReducedMotion();

  const [filtros, setFiltros] = useState(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [logSeleccionado, setLogSeleccionado] = useState(null);
  const [modalDetalle, setModalDetalle] = useState(false);

  useEffect(() => {
    cargarLogs(EMPTY_FILTERS, 1);
    cargarEstadisticas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aplicarFiltros = () => {
    cargarLogs(filtros, 1);
  };

  const limpiarFiltros = () => {
    setFiltros(EMPTY_FILTERS);
    cargarLogs(EMPTY_FILTERS, 1);
  };

  const refrescar = () => {
    cargarLogs(filtros, paginacion.current_page);
    cargarEstadisticas();
  };

  const cambiarPagina = (pagina) => {
    cargarLogs(filtros, pagina);
  };

  const verDetalle = async (log) => {
    const detalle = await obtenerLog(log.id);
    if (detalle) {
      setLogSeleccionado(detalle);
      setModalDetalle(true);
    }
  };

  const activeAdvancedCount = ADVANCED_FILTER_KEYS.filter(
    (key) => filtros[key] !== "",
  ).length;

  const hasNoLogsAtAll =
    !cargando && logs.length === 0 && paginacion.total === 0 && activeAdvancedCount === 0 && !filtros.search;
  const hasNoResults = !cargando && logs.length === 0 && !hasNoLogsAtAll;

  // KPIs de contexto del header, derivados de datos reales (paginación + estadísticas de 30 días).
  const kpis = useMemo(() => {
    const topAction = estadisticas?.by_action
      ?.slice()
      .sort((a, b) => b.count - a.count)[0];
    const topUser = estadisticas?.by_user
      ?.slice()
      .sort((a, b) => b.count - a.count)[0];

    return {
      totalFiltrado: paginacion.total,
      ultimos30Dias: estadisticas?.total_logs ?? null,
      topAction: topAction
        ? { label: getActionMeta(topAction.action).label, count: topAction.count }
        : null,
      topUser: topUser
        ? { name: topUser.user?.name || "—", count: topUser.count }
        : null,
    };
  }, [paginacion.total, estadisticas]);

  return (
    <div className='space-y-6'>
      {/* Header con contexto inmediato (KPIs) y blob decorativo de marca */}
      <div className='relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 sm:p-7'>
        <span
          aria-hidden='true'
          className='mark-aura absolute -top-16 -right-10 pointer-events-none'
          style={{
            width: 260,
            height: 260,
            background: "var(--color-brand-500)",
            opacity: 0.14,
            borderRadius: HEADER_BLOB_B,
            filter: "blur(30px)",
            "--mark-a": HEADER_BLOB_A,
            "--mark-b": HEADER_BLOB_B,
          }}
        />

        <div className='relative flex items-center justify-between gap-4 flex-wrap'>
          <div className='flex items-center gap-3'>
            <div className='p-2.5 bg-linear-to-br from-brand-500 to-brand-600 rounded-xl shadow-lg shadow-brand-500/20'>
              <FileText className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Registro de Actividad
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                Monitoreo de todas las acciones realizadas en el sistema
              </p>
            </div>
          </div>
          <motion.button
            onClick={refrescar}
            disabled={cargando}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            className='flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900'
          >
            <RefreshCw className={`w-5 h-5 ${cargando ? "animate-spin" : ""}`} />
            Actualizar
          </motion.button>
        </div>

        <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
          <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
            <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
              {kpis.totalFiltrado}
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              Registros {activeAdvancedCount > 0 || filtros.search ? "(filtro actual)" : "totales"}
            </span>
          </div>
          <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
            <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
              {kpis.ultimos30Dias ?? "—"}
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              Últimos 30 días
            </span>
          </div>
          <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
            <div className='flex items-center gap-1.5 text-gray-900 dark:text-white'>
              <TrendingUp className='w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0' />
              <span className='font-display text-sm font-semibold truncate'>
                {kpis.topAction ? kpis.topAction.label : "—"}
              </span>
            </div>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              Acción más frecuente {kpis.topAction ? `(${kpis.topAction.count})` : ""}
            </span>
          </div>
          <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
            <div className='flex items-center gap-1.5 text-gray-900 dark:text-white'>
              <UsersIcon className='w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0' />
              <span className='font-display text-sm font-semibold truncate'>
                {kpis.topUser ? kpis.topUser.name : "—"}
              </span>
            </div>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              Usuario más activo {kpis.topUser ? `(${kpis.topUser.count})` : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-5'>
        <div className='flex items-center gap-3 flex-wrap'>
          <div className='relative flex-1 min-w-[220px]'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5' />
            <input
              type='text'
              value={filtros.search}
              onChange={(e) => setFiltros({ ...filtros, search: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && aplicarFiltros()}
              placeholder='Buscar por usuario, acción, modelo...'
              aria-label='Buscar en el registro de actividad'
              className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
            />
          </div>

          <button
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className='relative flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
          >
            <Filter className='w-4 h-4' />
            Filtros avanzados
            {activeAdvancedCount > 0 && (
              <span className='inline-flex items-center justify-center w-5 h-5 text-xs font-semibold rounded-full bg-brand-500 text-white'>
                {activeAdvancedCount}
              </span>
            )}
            <ChevronDown
              className={`w-4 h-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`}
            />
          </button>

          <button
            onClick={aplicarFiltros}
            className='px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-sm hover:shadow-md transition-shadow font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
          >
            Aplicar
          </button>
          {(activeAdvancedCount > 0 || filtros.search) && (
            <button
              onClick={limpiarFiltros}
              className='px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Limpiar
            </button>
          )}
        </div>

        <AnimatePresence initial={false}>
          {filtersOpen && (
            <motion.div
              initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
              animate={shouldReduceMotion ? undefined : { height: "auto", opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className='overflow-hidden'
            >
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 mt-4 border-t border-gray-100 dark:border-gray-700'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    <Activity className='w-4 h-4 inline mr-1' />
                    Acción
                  </label>
                  <select
                    value={filtros.action}
                    onChange={(e) => setFiltros({ ...filtros, action: e.target.value })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  >
                    <option value=''>Todas</option>
                    <option value='create'>Creación</option>
                    <option value='update'>Actualización</option>
                    <option value='delete'>Eliminación</option>
                    <option value='login'>Inicio de sesión</option>
                    <option value='logout'>Cierre de sesión</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    <FileText className='w-4 h-4 inline mr-1' />
                    Modelo
                  </label>
                  <select
                    value={filtros.model}
                    onChange={(e) => setFiltros({ ...filtros, model: e.target.value })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  >
                    <option value=''>Todos</option>
                    <option value='Cultivo'>Cultivos</option>
                    <option value='CicloAgricola'>Ciclos Agrícolas</option>
                    <option value='User'>Usuarios</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Empresa
                  </label>
                  <input
                    type='text'
                    value={filtros.enterprise}
                    onChange={(e) => setFiltros({ ...filtros, enterprise: e.target.value })}
                    placeholder='ej: splendidfarms'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Aplicación
                  </label>
                  <input
                    type='text'
                    value={filtros.application}
                    onChange={(e) => setFiltros({ ...filtros, application: e.target.value })}
                    placeholder='ej: administration'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Módulo
                  </label>
                  <input
                    type='text'
                    value={filtros.module}
                    onChange={(e) => setFiltros({ ...filtros, module: e.target.value })}
                    placeholder='ej: agricola'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Submódulo
                  </label>
                  <input
                    type='text'
                    value={filtros.submodule}
                    onChange={(e) => setFiltros({ ...filtros, submodule: e.target.value })}
                    placeholder='ej: cultivos'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    <Calendar className='w-4 h-4 inline mr-1' />
                    Desde
                  </label>
                  <input
                    type='date'
                    value={filtros.start_date}
                    onChange={(e) => setFiltros({ ...filtros, start_date: e.target.value })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    <Calendar className='w-4 h-4 inline mr-1' />
                    Hasta
                  </label>
                  <input
                    type='date'
                    value={filtros.end_date}
                    onChange={(e) => setFiltros({ ...filtros, end_date: e.target.value })}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm'
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading: skeleton de filas en vez de spinner genérico */}
      {cargando && (
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className='flex items-center gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700 last:border-0 animate-pulse'
            >
              <div className='w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0' />
              <div className='flex-1 space-y-2'>
                <div className='h-3.5 w-1/4 rounded bg-gray-200 dark:bg-gray-700' />
                <div className='h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
              </div>
              <div className='h-5 w-20 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0' />
            </div>
          ))}
        </div>
      )}

      {/* Empty state: no hay ningún log en el sistema */}
      {hasNoLogsAtAll && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <FileText className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Aún no hay actividad registrada
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Cuando los usuarios empiecen a crear, editar o eliminar registros en el
            sistema, aparecerán aquí.
          </p>
        </div>
      )}

      {/* Empty state: los filtros no encontraron nada */}
      {hasNoResults && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-gray-100 dark:bg-gray-700/50 rounded-full mb-4'>
            <SearchX className='w-8 h-8 text-gray-400 dark:text-gray-500' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Sin resultados
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            No encontramos registros que coincidan con los filtros aplicados.
          </p>
          <button
            onClick={limpiarFiltros}
            className='mt-4 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* Tabla de Logs */}
      {!cargando && logs.length > 0 && (
        <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead className='bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700'>
                <tr>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Fecha/Hora
                  </th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Usuario
                  </th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Acción
                  </th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Módulo
                  </th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    IP
                  </th>
                  <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <motion.tbody
                initial={shouldReduceMotion ? undefined : "hidden"}
                animate={shouldReduceMotion ? undefined : "show"}
                transition={{ staggerChildren: 0.03 }}
                className='bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700'
              >
                {logs.map((log) => {
                  const meta = getActionMeta(log.action);
                  const ActionIcon = meta.icon;
                  return (
                    <motion.tr
                      key={log.id}
                      variants={shouldReduceMotion ? undefined : rowVariants}
                      className='group relative hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                    >
                      <td className='relative px-6 py-4 whitespace-nowrap'>
                        <span
                          aria-hidden='true'
                          className='absolute left-0 top-0 bottom-0 w-1 bg-brand-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-center'
                        />
                        <span className='text-sm text-gray-900 dark:text-white'>
                          {new Date(log.created_at).toLocaleString("es-MX")}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='flex items-center gap-3'>
                          <div className='w-9 h-9 bg-linear-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0 ring-2 ring-brand-100 dark:ring-brand-900/40'>
                            {log.user?.name ? (
                              log.user.name.charAt(0).toUpperCase()
                            ) : (
                              <User className='w-4 h-4' />
                            )}
                          </div>
                          <div className='min-w-0'>
                            <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                              {log.user?.name || "Sistema"}
                            </p>
                            <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                              {log.user?.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${meta.className}`}
                        >
                          <ActionIcon className='w-3.5 h-3.5' />
                          {meta.label}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='text-sm text-gray-900 dark:text-white'>
                          {log.model || "—"}
                        </div>
                        {log.model_id && (
                          <div className='text-xs text-gray-500 dark:text-gray-400'>
                            ID: {log.model_id}
                          </div>
                        )}
                        {(log.enterprise || log.application || log.module || log.submodule) && (
                          <div className='text-xs text-brand-600 dark:text-brand-400 mt-1 truncate max-w-[220px]'>
                            {log.enterprise && `${log.enterprise}`}
                            {log.application && ` / ${log.application}`}
                            {log.module && ` / ${log.module}`}
                            {log.submodule && ` / ${log.submodule}`}
                          </div>
                        )}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400'>
                        {log.ip_address || "—"}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                        <div className='flex items-center justify-end opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity'>
                          <button
                            onClick={() => verDetalle(log)}
                            className='p-2 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                            title='Ver detalle'
                            aria-label={`Ver detalle del registro de ${log.user?.name || "Sistema"}`}
                          >
                            <Eye className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </motion.tbody>
            </table>
          </div>

          {/* Paginación */}
          {paginacion.last_page > 1 && (
            <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between flex-wrap gap-3'>
              <div className='text-sm text-gray-600 dark:text-gray-400'>
                Mostrando{" "}
                <span className='font-medium text-gray-900 dark:text-white tabular-nums'>
                  {(paginacion.current_page - 1) * paginacion.per_page + 1}
                </span>{" "}
                a{" "}
                <span className='font-medium text-gray-900 dark:text-white tabular-nums'>
                  {Math.min(paginacion.current_page * paginacion.per_page, paginacion.total)}
                </span>{" "}
                de{" "}
                <span className='font-medium text-gray-900 dark:text-white tabular-nums'>
                  {paginacion.total}
                </span>{" "}
                registros
              </div>
              <div className='flex items-center gap-2'>
                <button
                  onClick={() => cambiarPagina(paginacion.current_page - 1)}
                  disabled={paginacion.current_page === 1}
                  aria-label='Página anterior'
                  className='p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
                >
                  <ChevronLeft className='w-4 h-4' />
                </button>
                <span className='px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 tabular-nums'>
                  Página {paginacion.current_page} de {paginacion.last_page}
                </span>
                <button
                  onClick={() => cambiarPagina(paginacion.current_page + 1)}
                  disabled={paginacion.current_page === paginacion.last_page}
                  aria-label='Página siguiente'
                  className='p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'
                >
                  <ChevronRight className='w-4 h-4' />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal de Detalle */}
      <LogDetailModal
        abierto={modalDetalle}
        alCerrar={() => {
          setModalDetalle(false);
          setLogSeleccionado(null);
        }}
        log={logSeleccionado}
      />
    </div>
  );
};

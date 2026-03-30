import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Search,
  Filter,
  Calendar,
  User,
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
} from "lucide-react";
import { useActivityLogs } from "../../../hooks/admin/logs/useActivityLogs";
import { LogDetailModal } from "../../../components/admin/logs/LogDetailModal";

/**
 * Vista de Logs de Actividad
 * Panel para administradores para ver todos los movimientos del sistema
 */
export const LogsView = () => {
  const { logs, cargando, paginacion, cargarLogs, obtenerLog } =
    useActivityLogs();

  const [filtros, setFiltros] = useState({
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
  });

  const [logSeleccionado, setLogSeleccionado] = useState(null);
  const [modalDetalle, setModalDetalle] = useState(false);

  useEffect(() => {
    cargarLogs(filtros, 1);
  }, []);

  const aplicarFiltros = () => {
    cargarLogs(filtros, 1);
  };

  const limpiarFiltros = () => {
    setFiltros({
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
    });
    cargarLogs({}, 1);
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

  const getActionBadgeColor = (action) => {
    const colors = {
      create: "bg-green-100 text-green-700 border-green-200 dark:border-gray-700",
      update: "bg-blue-100 text-blue-700 border-blue-200 dark:border-gray-700",
      delete: "bg-red-100 text-red-700 border-red-200 dark:border-gray-700",
      login: "bg-purple-100 text-purple-700 border-purple-200 dark:border-gray-700",
      logout: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700",
    };
    return colors[action] || "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700";
  };

  const getActionText = (action) => {
    const texts = {
      create: "Creación",
      update: "Actualización",
      delete: "Eliminación",
      login: "Inicio de sesión",
      logout: "Cierre de sesión",
    };
    return texts[action] || action;
  };

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3'>
            <FileText className='w-8 h-8 text-blue-600' />
            Registro de Actividad
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Monitoreo de todas las acciones realizadas en el sistema
          </p>
        </div>
        <button
          onClick={() => cargarLogs(filtros, paginacion.current_page)}
          disabled={cargando}
          className='flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50'
        >
          <RefreshCw className={`w-5 h-5 ${cargando ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      {/* Filtros */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
        <div className='flex items-center gap-2 mb-4'>
          <Filter className='w-5 h-5 text-gray-600 dark:text-gray-400' />
          <h2 className='text-lg font-semibold text-gray-900 dark:text-white'>Filtros</h2>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {/* Búsqueda */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <Search className='w-4 h-4 inline mr-1' />
              Búsqueda
            </label>
            <input
              type='text'
              value={filtros.search}
              onChange={(e) =>
                setFiltros({ ...filtros, search: e.target.value })
              }
              placeholder='Usuario, acción, modelo...'
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Acción */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <Activity className='w-4 h-4 inline mr-1' />
              Acción
            </label>
            <select
              value={filtros.action}
              onChange={(e) =>
                setFiltros({ ...filtros, action: e.target.value })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            >
              <option value=''>Todas</option>
              <option value='create'>Creación</option>
              <option value='update'>Actualización</option>
              <option value='delete'>Eliminación</option>
              <option value='login'>Inicio de sesión</option>
              <option value='logout'>Cierre de sesión</option>
            </select>
          </div>

          {/* Modelo */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <FileText className='w-4 h-4 inline mr-1' />
              Módulo
            </label>
            <select
              value={filtros.model}
              onChange={(e) =>
                setFiltros({ ...filtros, model: e.target.value })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            >
              <option value=''>Todos</option>
              <option value='Cultivo'>Cultivos</option>
              <option value='CicloAgricola'>Ciclos Agrícolas</option>
              <option value='User'>Usuarios</option>
            </select>
          </div>

          {/* Empresa */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <FileText className='w-4 h-4 inline mr-1' />
              Empresa
            </label>
            <input
              type='text'
              value={filtros.enterprise}
              onChange={(e) =>
                setFiltros({ ...filtros, enterprise: e.target.value })
              }
              placeholder='ej: splendidfarms'
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Aplicación */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <FileText className='w-4 h-4 inline mr-1' />
              Aplicación
            </label>
            <input
              type='text'
              value={filtros.application}
              onChange={(e) =>
                setFiltros({ ...filtros, application: e.target.value })
              }
              placeholder='ej: administration'
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Módulo */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <FileText className='w-4 h-4 inline mr-1' />
              Módulo
            </label>
            <input
              type='text'
              value={filtros.module}
              onChange={(e) =>
                setFiltros({ ...filtros, module: e.target.value })
              }
              placeholder='ej: agricola'
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Submódulo */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <FileText className='w-4 h-4 inline mr-1' />
              Submódulo
            </label>
            <input
              type='text'
              value={filtros.submodule}
              onChange={(e) =>
                setFiltros({ ...filtros, submodule: e.target.value })
              }
              placeholder='ej: cultivos'
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Fecha Inicio */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <Calendar className='w-4 h-4 inline mr-1' />
              Desde
            </label>
            <input
              type='date'
              value={filtros.start_date}
              onChange={(e) =>
                setFiltros({ ...filtros, start_date: e.target.value })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Fecha Fin */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              <Calendar className='w-4 h-4 inline mr-1' />
              Hasta
            </label>
            <input
              type='date'
              value={filtros.end_date}
              onChange={(e) =>
                setFiltros({ ...filtros, end_date: e.target.value })
              }
              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>

          {/* Botones */}
          <div className='flex gap-2 items-end'>
            <button
              onClick={aplicarFiltros}
              className='flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium'
            >
              Aplicar
            </button>
            <button
              onClick={limpiarFiltros}
              className='px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Logs */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        {cargando ? (
          <div className='p-12 text-center'>
            <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto'></div>
            <p className='text-gray-600 dark:text-gray-400 mt-4'>Cargando logs...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className='p-12 text-center'>
            <FileText className='w-16 h-16 text-gray-400 mx-auto mb-4' />
            <p className='text-gray-600 dark:text-gray-400'>No se encontraron registros</p>
          </div>
        ) : (
          <>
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
                <tbody className='bg-white divide-y divide-gray-200 dark:divide-gray-700'>
                  {logs.map((log) => (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                    >
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white'>
                        {new Date(log.created_at).toLocaleString("es-MX")}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='flex items-center'>
                          <User className='w-4 h-4 text-gray-400 mr-2' />
                          <div>
                            <div className='text-sm font-medium text-gray-900 dark:text-white'>
                              {log.user?.name || "Sistema"}
                            </div>
                            <div className='text-xs text-gray-500 dark:text-gray-400'>
                              {log.user?.email || "-"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getActionBadgeColor(
                            log.action
                          )}`}
                        >
                          {getActionText(log.action)}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='text-sm text-gray-900 dark:text-white'>
                          {log.model || "-"}
                        </div>
                        {log.model_id && (
                          <div className='text-xs text-gray-500 dark:text-gray-400'>
                            ID: {log.model_id}
                          </div>
                        )}
                        {(log.enterprise ||
                          log.application ||
                          log.module ||
                          log.submodule) && (
                          <div className='text-xs text-blue-600 mt-1'>
                            {log.enterprise && `${log.enterprise}`}
                            {log.application && ` / ${log.application}`}
                            {log.module && ` / ${log.module}`}
                            {log.submodule && ` / ${log.submodule}`}
                          </div>
                        )}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400'>
                        {log.ip_address || "-"}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                        <button
                          onClick={() => verDetalle(log)}
                          className='text-blue-600 hover:text-blue-900 inline-flex items-center gap-1'
                        >
                          <Eye className='w-4 h-4' />
                          Ver detalle
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {paginacion.last_page > 1 && (
              <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between'>
                <div className='text-sm text-gray-700 dark:text-gray-300'>
                  Mostrando{" "}
                  {(paginacion.current_page - 1) * paginacion.per_page + 1} a{" "}
                  {Math.min(
                    paginacion.current_page * paginacion.per_page,
                    paginacion.total
                  )}{" "}
                  de {paginacion.total} registros
                </div>
                <div className='flex gap-2'>
                  <button
                    onClick={() => cambiarPagina(paginacion.current_page - 1)}
                    disabled={paginacion.current_page === 1}
                    className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    <ChevronLeft className='w-5 h-5' />
                  </button>
                  <span className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300'>
                    Página {paginacion.current_page} de {paginacion.last_page}
                  </span>
                  <button
                    onClick={() => cambiarPagina(paginacion.current_page + 1)}
                    disabled={paginacion.current_page === paginacion.last_page}
                    className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    <ChevronRight className='w-5 h-5' />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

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

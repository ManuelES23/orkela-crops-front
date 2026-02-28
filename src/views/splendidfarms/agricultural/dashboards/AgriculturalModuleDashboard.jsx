import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { useWorkspaceNavigation } from "../../../../hooks/workspace";
import { motion } from "framer-motion";
import {
  Sprout,
  TrendingUp,
  TrendingDown,
  Calendar,
  MapPin,
  ChevronRight,
  BarChart3,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { DynamicIcon } from "../../../../components/sistema";

/**
 * Dashboard del Módulo Agrícola
 * Muestra métricas consolidadas de todos los submódulos agrícolas
 */
const AgriculturalModuleDashboard = () => {
  const navigate = useNavigate();
  const { workspace, getFilteredSubmodulesForModule } = useWorkspace();
  const { navigateToWorkspace } = useWorkspaceNavigation();
  const [submodules, setSubmodules] = useState([]);

  // Datos simulados de métricas - En producción vendrían del backend
  const [metrics, setMetrics] = useState({
    totalCultivos: 45,
    cultivosActivos: 38,
    cultivosEnCosecha: 7,
    hectareasTotales: 1250,
    hectareasEnProduccion: 980,
    siembrasDelMes: 12,
    cosechasDelMes: 8,
    produccionEstimada: 2450, // Toneladas
    eficienciaPromedio: 87, // Porcentaje
  });

  // Cargar submódulos del módulo actual
  useEffect(() => {
    if (workspace.module) {
      const availableSubmodules = getFilteredSubmodulesForModule(
        workspace.module
      );
      setSubmodules(availableSubmodules);
    }
  }, [workspace.module, getFilteredSubmodulesForModule]);

  // Navegar a un submódulo
  const handleSelectSubmodule = (submodule) => {
    navigateToWorkspace({
      module: workspace.module,
      submodule: submodule,
    });
  };

  // Tarjetas de métricas principales
  const mainMetrics = [
    {
      id: 1,
      title: "Total Cultivos",
      value: metrics.totalCultivos,
      subtitle: `${metrics.cultivosActivos} activos`,
      icon: Sprout,
      color: "green",
      trend: "+12%",
      trendUp: true,
    },
    {
      id: 2,
      title: "Hectáreas",
      value: metrics.hectareasTotales,
      subtitle: `${metrics.hectareasEnProduccion} en producción`,
      icon: MapPin,
      color: "blue",
      trend: "+5%",
      trendUp: true,
    },
    {
      id: 3,
      title: "Siembras del Mes",
      value: metrics.siembrasDelMes,
      subtitle: "En progreso",
      icon: Calendar,
      color: "purple",
      trend: "+8%",
      trendUp: true,
    },
    {
      id: 4,
      title: "Eficiencia",
      value: `${metrics.eficienciaPromedio}%`,
      subtitle: "Promedio general",
      icon: BarChart3,
      color: "orange",
      trend: "-2%",
      trendUp: false,
    },
  ];

  // Actividad reciente simulada
  const recentActivity = [
    {
      id: 1,
      action: "Nueva siembra registrada",
      detail: "Lote A-12 - Maíz",
      time: "Hace 2 horas",
      icon: Sprout,
      color: "green",
    },
    {
      id: 2,
      action: "Cosecha completada",
      detail: "Lote B-08 - Trigo",
      time: "Hace 5 horas",
      icon: CheckCircle2,
      color: "blue",
    },
    {
      id: 3,
      action: "Alerta de riego",
      detail: "Lote C-15 requiere atención",
      time: "Hace 1 día",
      icon: AlertCircle,
      color: "amber",
    },
    {
      id: 4,
      action: "Actualización de inventario",
      detail: "Fertilizantes - Stock bajo",
      time: "Hace 2 días",
      icon: Activity,
      color: "purple",
    },
  ];

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='space-y-2'>
        <div className='flex items-center gap-3'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <Sprout className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {workspace.module?.name || "Gestión Agrícola"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>
              Panel de control y métricas consolidadas
            </p>
          </div>
        </div>
      </div>

      {/* Métricas Principales */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        {mainMetrics.map((metric, index) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow'
          >
            <div className='flex items-start justify-between mb-4'>
              <div className={`p-3 bg-${metric.color}-100 rounded-lg`}>
                <metric.icon className={`w-6 h-6 text-${metric.color}-600`} />
              </div>
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  metric.trendUp ? "text-green-600" : "text-red-600"
                }`}
              >
                {metric.trendUp ? (
                  <TrendingUp className='w-4 h-4' />
                ) : (
                  <TrendingDown className='w-4 h-4' />
                )}
                {metric.trend}
              </div>
            </div>
            <div>
              <h3 className='text-2xl font-bold text-gray-900 dark:text-white mb-1'>
                {metric.value}
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-400 font-medium'>
                {metric.title}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>{metric.subtitle}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Contenido en dos columnas */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Submódulos - 2 columnas */}
        <div className='lg:col-span-2'>
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <div className='flex items-center justify-between mb-6'>
              <div className='flex items-center gap-2'>
                <BarChart3 className='w-5 h-5 text-blue-600' />
                <h2 className='text-xl font-bold text-gray-900 dark:text-white'>
                  Accesos Rápidos
                </h2>
              </div>
              <span className='text-sm text-gray-500 dark:text-gray-400'>
                {submodules.length} submódulos
              </span>
            </div>

            {submodules.length === 0 ? (
              <div className='text-center py-12'>
                <Activity className='w-16 h-16 mx-auto text-gray-300 mb-4' />
                <p className='text-gray-500 dark:text-gray-400'>No hay submódulos disponibles</p>
              </div>
            ) : (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {submodules.map((submodule, index) => (
                  <motion.button
                    key={submodule.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleSelectSubmodule(submodule)}
                    className='flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 transition-all group text-left'
                  >
                    <div className='p-2.5 bg-white dark:bg-gray-800 rounded-lg shadow-sm group-hover:shadow-md transition-shadow'>
                      <DynamicIcon
                        name={submodule.icon || "FileText"}
                        className='w-5 h-5 text-blue-600'
                      />
                    </div>
                    <div className='flex-1 min-w-0'>
                      <h3 className='font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors truncate'>
                        {submodule.name}
                      </h3>
                      {submodule.description && (
                        <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                          {submodule.description}
                        </p>
                      )}
                    </div>
                    <ChevronRight className='w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all' />
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actividad Reciente - 1 columna */}
        <div className='lg:col-span-1'>
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <div className='flex items-center gap-2 mb-6'>
              <Clock className='w-5 h-5 text-purple-600' />
              <h2 className='text-xl font-bold text-gray-900 dark:text-white'>
                Actividad Reciente
              </h2>
            </div>

            <div className='space-y-4'>
              {recentActivity.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className='flex items-start gap-3 pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0'
                >
                  <div
                    className={`p-2 bg-${activity.color}-100 rounded-lg shrink-0`}
                  >
                    <activity.icon
                      className={`w-4 h-4 text-${activity.color}-600`}
                    />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm font-medium text-gray-900 dark:text-white'>
                      {activity.action}
                    </p>
                    <p className='text-xs text-gray-600 dark:text-gray-400 mt-0.5'>
                      {activity.detail}
                    </p>
                    <p className='text-xs text-gray-400 mt-1'>
                      {activity.time}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <button className='w-full mt-6 py-2 px-4 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2'>
              Ver toda la actividad
              <ArrowUpRight className='w-4 h-4' />
            </button>
          </div>
        </div>
      </div>

      {/* Estadísticas adicionales */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <div className='bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white'>
          <div className='flex items-center justify-between mb-4'>
            <h3 className='text-lg font-semibold'>En Cosecha</h3>
            <CheckCircle2 className='w-6 h-6 opacity-80' />
          </div>
          <p className='text-3xl font-bold mb-1'>{metrics.cultivosEnCosecha}</p>
          <p className='text-sm text-green-100'>Cultivos listos</p>
        </div>

        <div className='bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white'>
          <div className='flex items-center justify-between mb-4'>
            <h3 className='text-lg font-semibold'>Cosechas del Mes</h3>
            <Calendar className='w-6 h-6 opacity-80' />
          </div>
          <p className='text-3xl font-bold mb-1'>{metrics.cosechasDelMes}</p>
          <p className='text-sm text-blue-100'>Completadas</p>
        </div>

        <div className='bg-linear-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white'>
          <div className='flex items-center justify-between mb-4'>
            <h3 className='text-lg font-semibold'>Producción Estimada</h3>
            <TrendingUp className='w-6 h-6 opacity-80' />
          </div>
          <p className='text-3xl font-bold mb-1'>
            {metrics.produccionEstimada}
          </p>
          <p className='text-sm text-purple-100'>Toneladas este mes</p>
        </div>
      </div>
    </div>
  );
};

export default AgriculturalModuleDashboard;

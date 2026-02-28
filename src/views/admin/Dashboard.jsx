import React from "react";
import { motion } from "framer-motion";
import {
  Users,
  Building2,
  FolderKanban,
  Activity,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";

const Dashboard = () => {
  const stats = [
    {
      title: "Total Usuarios",
      value: "156",
      change: "+12%",
      trend: "up",
      icon: Users,
      color: "blue",
    },
    {
      title: "Empresas Activas",
      value: "8",
      change: "+2",
      trend: "up",
      icon: Building2,
      color: "green",
    },
    {
      title: "Aplicaciones",
      value: "24",
      change: "+4",
      trend: "up",
      icon: FolderKanban,
      color: "purple",
    },
    {
      title: "Sistema",
      value: "98.5%",
      change: "-0.2%",
      trend: "down",
      icon: Activity,
      color: "orange",
    },
  ];

  const recentActivity = [
    {
      user: "Juan Pérez",
      action: "creó nueva empresa",
      target: "Tech Solutions",
      time: "Hace 5 min",
    },
    {
      user: "María García",
      action: "actualizó aplicación",
      target: "Contabilidad",
      time: "Hace 15 min",
    },
    {
      user: "Carlos López",
      action: "agregó usuario",
      target: "Ana Martínez",
      time: "Hace 1 hora",
    },
    {
      user: "Laura Torres",
      action: "modificó permisos",
      target: "Ventas App",
      time: "Hace 2 horas",
    },
  ];

  const systemAlerts = [
    {
      type: "warning",
      message: "3 usuarios sin asignar empresa",
      time: "Hace 30 min",
    },
    {
      type: "info",
      message: "Backup programado para esta noche",
      time: "Hace 1 hora",
    },
    {
      type: "success",
      message: "Actualización de sistema completada",
      time: "Hace 3 horas",
    },
  ];

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
          Panel de Administración
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-2'>
          Bienvenido al panel de control de SENTINEL 3.0
        </p>
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: "bg-blue-500",
            green: "bg-green-500",
            purple: "bg-purple-500",
            orange: "bg-orange-500",
          };

          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow'
            >
              <div className='flex items-start justify-between'>
                <div className='flex-1'>
                  <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>{stat.title}</p>
                  <p className='text-3xl font-bold text-gray-900 dark:text-white'>
                    {stat.value}
                  </p>
                  <div className='flex items-center gap-1 mt-2'>
                    {stat.trend === "up" ? (
                      <TrendingUp className='w-4 h-4 text-green-500' />
                    ) : (
                      <TrendingDown className='w-4 h-4 text-red-500' />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        stat.trend === "up" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {stat.change}
                    </span>
                    <span className='text-sm text-gray-500 dark:text-gray-400'>
                      vs mes anterior
                    </span>
                  </div>
                </div>
                <div className={`${colorClasses[stat.color]} p-3 rounded-lg`}>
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
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className='lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'
        >
          <div className='flex items-center justify-between mb-6'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
              Actividad Reciente
            </h2>
            <button className='text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1'>
              Ver todo
              <ArrowUpRight className='w-4 h-4' />
            </button>
          </div>
          <div className='space-y-4'>
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                className='flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors'
              >
                <div className='w-10 h-10 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium shrink-0'>
                  {activity.user.charAt(0)}
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm text-gray-900 dark:text-white'>
                    <span className='font-medium'>{activity.user}</span>{" "}
                    {activity.action}{" "}
                    <span className='font-medium text-blue-600'>
                      {activity.target}
                    </span>
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Alertas del Sistema */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'
        >
          <div className='flex items-center gap-2 mb-6'>
            <AlertCircle className='w-5 h-5 text-orange-500' />
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Alertas</h2>
          </div>
          <div className='space-y-3'>
            {systemAlerts.map((alert, index) => {
              const typeColors = {
                warning: "bg-orange-100 text-orange-800 border-orange-200",
                info: "bg-blue-100 text-blue-800 border-blue-200 dark:border-gray-700",
                success: "bg-green-100 text-green-800 border-green-200 dark:border-gray-700",
              };

              return (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${typeColors[alert.type]}`}
                >
                  <p className='text-sm font-medium'>{alert.message}</p>
                  <p className='text-xs opacity-75 mt-1'>{alert.time}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

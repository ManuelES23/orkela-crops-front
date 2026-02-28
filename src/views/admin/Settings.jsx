import React from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Database,
  Bell,
  Mail,
  Lock,
  Palette,
  Globe,
  Server,
  Save,
} from "lucide-react";

const Settings = () => {
  const settingsSections = [
    {
      title: "Seguridad",
      icon: Shield,
      color: "blue",
      settings: [
        { name: "Autenticación de dos factores", type: "toggle", value: false },
        { name: "Tiempo de sesión (minutos)", type: "number", value: 120 },
        { name: "Intentos de login permitidos", type: "number", value: 5 },
      ],
    },
    {
      title: "Base de Datos",
      icon: Database,
      color: "green",
      settings: [
        { name: "Backup automático", type: "toggle", value: true },
        { name: "Frecuencia de backup (días)", type: "number", value: 1 },
        { name: "Retención de backups (días)", type: "number", value: 30 },
      ],
    },
    {
      title: "Notificaciones",
      icon: Bell,
      color: "purple",
      settings: [
        { name: "Notificaciones por email", type: "toggle", value: true },
        { name: "Notificaciones del sistema", type: "toggle", value: true },
        { name: "Alertas de seguridad", type: "toggle", value: true },
      ],
    },
    {
      title: "Email",
      icon: Mail,
      color: "orange",
      settings: [
        { name: "Servidor SMTP", type: "text", value: "smtp.gmail.com" },
        { name: "Puerto SMTP", type: "number", value: 587 },
        {
          name: "Email remitente",
          type: "email",
          value: "noreply@sentinel.com",
        },
      ],
    },
  ];

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
          Configuración del Sistema
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-2'>
          Administra la configuración global de SENTINEL 3.0
        </p>
      </div>

      {/* Settings Sections */}
      <div className='space-y-6'>
        {settingsSections.map((section, index) => {
          const Icon = section.icon;
          const colorClasses = {
            blue: "bg-blue-500",
            green: "bg-green-500",
            purple: "bg-purple-500",
            orange: "bg-orange-500",
          };

          return (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
            >
              <div className='p-6 border-b border-gray-200 dark:border-gray-700'>
                <div className='flex items-center gap-3'>
                  <div
                    className={`${colorClasses[section.color]} p-2 rounded-lg`}
                  >
                    <Icon className='w-5 h-5 text-white' />
                  </div>
                  <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
                    {section.title}
                  </h2>
                </div>
              </div>

              <div className='p-6 space-y-4'>
                {section.settings.map((setting, settingIndex) => (
                  <div
                    key={settingIndex}
                    className='flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0'
                  >
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                      {setting.name}
                    </label>
                    {setting.type === "toggle" ? (
                      <button
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          setting.value ? "bg-blue-600" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-gray-800 transition-transform ${
                            setting.value ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    ) : (
                      <input
                        type={setting.type}
                        defaultValue={setting.value}
                        className='px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm'
                        style={{ maxWidth: "200px" }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Save Button */}
      <div className='flex justify-end'>
        <button className='flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30'>
          <Save className='w-5 h-5' />
          Guardar Configuración
        </button>
      </div>

      {/* System Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className='bg-linear-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200 dark:border-gray-700'
      >
        <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
          <Server className='w-5 h-5 text-blue-600' />
          Información del Sistema
        </h3>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <div>
            <p className='text-sm text-gray-600 dark:text-gray-400'>Versión</p>
            <p className='text-lg font-semibold text-gray-900 dark:text-white'>3.0.0</p>
          </div>
          <div>
            <p className='text-sm text-gray-600 dark:text-gray-400'>Entorno</p>
            <p className='text-lg font-semibold text-gray-900 dark:text-white'>Producción</p>
          </div>
          <div>
            <p className='text-sm text-gray-600 dark:text-gray-400'>Última actualización</p>
            <p className='text-lg font-semibold text-gray-900 dark:text-white'>4 Dic 2025</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Settings;

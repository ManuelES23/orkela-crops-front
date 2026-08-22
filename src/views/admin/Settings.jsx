import React, { useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Settings as SettingsIcon,
  ShieldCheck,
  Database,
  Bell,
  Mail,
  Server,
  Save,
  AlertCircle,
  Check,
  Loader2,
} from "lucide-react";
import { useSettings } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

// Metadatos de presentación por grupo — los valores en sí vienen del
// backend (tabla `system_settings`), esto solo decide ícono/color/orden.
const GROUP_META = {
  security: { title: "Seguridad", icon: ShieldCheck, order: 1, className: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" },
  database: { title: "Base de Datos", icon: Database, order: 2, className: "bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400" },
  notifications: { title: "Notificaciones", icon: Bell, order: 3, className: "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400" },
  email: { title: "Email", icon: Mail, order: 4, className: "bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400" },
};

const getGroupMeta = (group) =>
  GROUP_META[group] || { title: group, icon: SettingsIcon, order: 99, className: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400" };

const ENVIRONMENT_LABELS = {
  local: "Local",
  development: "Desarrollo",
  staging: "Staging",
  production: "Producción",
  testing: "Pruebas",
};

const Settings = () => {
  const { groups, systemInfo, loading, saving, save } = useSettings();
  const alert = useAlert();
  const shouldReduceMotion = useReducedMotion();

  const [pendingChanges, setPendingChanges] = useState({});

  const orderedGroups = useMemo(() => {
    if (!groups) return [];
    return Object.entries(groups).sort(
      (a, b) => getGroupMeta(a[0]).order - getGroupMeta(b[0]).order,
    );
  }, [groups]);

  const totalSettings = useMemo(
    () => orderedGroups.reduce((sum, [, items]) => sum + items.length, 0),
    [orderedGroups],
  );

  const pendingCount = Object.keys(pendingChanges).length;
  const hasPendingChanges = pendingCount > 0;

  const getValue = (setting) =>
    pendingChanges[setting.key] !== undefined
      ? pendingChanges[setting.key]
      : setting.value;

  const setValue = (setting, value) => {
    setPendingChanges((prev) => ({ ...prev, [setting.key]: value }));
  };

  const handleSave = async () => {
    try {
      const payload = Object.entries(pendingChanges).map(([key, value]) => ({
        key,
        value,
      }));
      await save(payload);
      setPendingChanges({});
      alert.success("Configuración guardada exitosamente");
    } catch (err) {
      alert.error(err.message || "Error al guardar la configuración");
    }
  };

  return (
    <div className='space-y-6'>
      {/* Header con contexto inmediato (datos reales del entorno) y blob decorativo de marca */}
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

        <div className='relative flex items-center gap-3'>
          <div className='p-2.5 bg-linear-to-br from-brand-500 to-brand-600 rounded-xl shadow-lg shadow-brand-500/20'>
            <SettingsIcon className='w-6 h-6 text-white' />
          </div>
          <div>
            <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
              Configuración del Sistema
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Administra la configuración global del panel de administración
            </p>
          </div>
        </div>

        {systemInfo && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {totalSettings}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Configuraciones
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white truncate'>
                {ENVIRONMENT_LABELS[systemInfo.environment] || systemInfo.environment}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Entorno
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {systemInfo.version}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Versión
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span
                className={`block font-display text-2xl font-semibold tabular-nums ${
                  hasPendingChanges
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {pendingCount}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Cambios sin guardar
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Loading: skeleton de tarjetas en vez de spinner genérico */}
      {loading && (
        <div className='space-y-4'>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse'
            >
              <div className='flex items-center gap-3 mb-4'>
                <div className='w-9 h-9 rounded-lg bg-gray-200 dark:bg-gray-700 shrink-0' />
                <div className='h-4 w-32 rounded bg-gray-200 dark:bg-gray-700' />
              </div>
              <div className='space-y-3'>
                {[0, 1, 2].map((j) => (
                  <div key={j} className='h-8 rounded bg-gray-100 dark:bg-gray-700/50' />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Settings Sections */}
      {!loading && (
        <div className='space-y-6'>
          {orderedGroups.map(([group, items], index) => {
            const meta = getGroupMeta(group);
            const Icon = meta.icon;

            return (
              <motion.div
                key={group}
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ delay: shouldReduceMotion ? 0 : index * 0.05 }}
                className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
              >
                <div className='p-6 border-b border-gray-200 dark:border-gray-700'>
                  <div className='flex items-center gap-3'>
                    <div className={`p-2 rounded-lg ${meta.className}`}>
                      <Icon className='w-5 h-5' />
                    </div>
                    <h2 className='font-display text-xl font-semibold text-gray-900 dark:text-white'>
                      {meta.title}
                    </h2>
                  </div>
                </div>

                <div className='p-6 space-y-1'>
                  {items
                    .slice()
                    .sort((a, b) => a.order - b.order)
                    .map((setting) => {
                      const currentValue = getValue(setting);
                      const isDirty = pendingChanges[setting.key] !== undefined;

                      return (
                        <div
                          key={setting.key}
                          className='flex items-center justify-between gap-4 py-3 border-b border-gray-100 dark:border-gray-700 last:border-0'
                        >
                          <label
                            htmlFor={`setting-${setting.key}`}
                            className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'
                          >
                            {setting.label}
                            {isDirty && (
                              <span
                                aria-hidden='true'
                                className='w-1.5 h-1.5 rounded-full bg-amber-500'
                                title='Cambio sin guardar'
                              />
                            )}
                          </label>

                          {setting.type === "boolean" ? (
                            <button
                              id={`setting-${setting.key}`}
                              role='switch'
                              aria-checked={currentValue}
                              onClick={() => setValue(setting, !currentValue)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 shrink-0 ${
                                currentValue
                                  ? "bg-linear-to-r from-brand-500 to-brand-600"
                                  : "bg-gray-300 dark:bg-gray-600"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  currentValue ? "translate-x-6" : "translate-x-1"
                                }`}
                              />
                            </button>
                          ) : (
                            <input
                              id={`setting-${setting.key}`}
                              type={setting.type === "integer" ? "number" : setting.type}
                              value={currentValue ?? ""}
                              onChange={(e) => setValue(setting, e.target.value)}
                              className='px-3 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-colors shrink-0'
                              style={{ maxWidth: "220px" }}
                            />
                          )}
                        </div>
                      );
                    })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Save Button */}
      {!loading && (
        <div className='flex items-center justify-between'>
          <div className='text-sm'>
            {hasPendingChanges ? (
              <span className='text-amber-600 dark:text-amber-400 flex items-center gap-1.5'>
                <AlertCircle className='w-4 h-4' />
                {pendingCount} cambio{pendingCount !== 1 ? "s" : ""} sin guardar
              </span>
            ) : (
              <span className='text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5'>
                <Check className='w-4 h-4' />
                Todos los cambios guardados
              </span>
            )}
          </div>
          <motion.button
            onClick={handleSave}
            disabled={!hasPendingChanges || saving}
            whileHover={shouldReduceMotion || !hasPendingChanges ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion || !hasPendingChanges ? undefined : { scale: 0.97 }}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
              hasPendingChanges
                ? "bg-linear-to-r from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
            }`}
          >
            {saving ? (
              <Loader2 className='w-5 h-5 animate-spin' />
            ) : (
              <Save className='w-5 h-5' />
            )}
            Guardar Configuración
          </motion.button>
        </div>
      )}

      {/* System Info — valores reales del entorno, nunca fijos */}
      {systemInfo && (
        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          className='bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 rounded-xl p-6'
        >
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
            <Server className='w-5 h-5 text-brand-600 dark:text-brand-400' />
            Información del Sistema
          </h3>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400'>Versión</p>
              <p className='text-lg font-semibold text-gray-900 dark:text-white tabular-nums'>
                {systemInfo.version}
              </p>
            </div>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400'>Entorno</p>
              <p className='text-lg font-semibold text-gray-900 dark:text-white'>
                {ENVIRONMENT_LABELS[systemInfo.environment] || systemInfo.environment}
              </p>
            </div>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400'>Laravel</p>
              <p className='text-lg font-semibold text-gray-900 dark:text-white tabular-nums'>
                {systemInfo.laravelVersion}
              </p>
            </div>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Último cambio de esquema
              </p>
              <p className='text-lg font-semibold text-gray-900 dark:text-white tabular-nums'>
                {systemInfo.lastSchemaChange
                  ? new Date(systemInfo.lastSchemaChange.replace(" ", "T")).toLocaleDateString("es-MX", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Settings;

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const AlertContext = createContext();

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useAlert debe ser usado dentro de AlertProvider");
  }
  return context;
};

// success(msg)/error(msg)/etc. siguen aceptando un número como segundo
// argumento (duración en ms, compatibilidad con todos los call-sites
// existentes). También aceptan un objeto de opciones para casos nuevos que
// quieran título o una acción (ej. "Deshacer") sin romper nada previo.
const resolveOptions = (value) => {
  if (typeof value === "number") return { duration: value };
  if (value && typeof value === "object") return value;
  return {};
};

const alertStyles = {
  success: {
    icon: "text-green-600 dark:text-green-400",
    accent: "border-l-green-500 dark:border-l-green-400",
    bar: "bg-green-500 dark:bg-green-400",
    Icon: CheckCircle,
  },
  error: {
    icon: "text-red-600 dark:text-red-400",
    accent: "border-l-red-500 dark:border-l-red-400",
    bar: "bg-red-500 dark:bg-red-400",
    Icon: XCircle,
  },
  warning: {
    icon: "text-amber-600 dark:text-amber-400",
    accent: "border-l-amber-500 dark:border-l-amber-400",
    bar: "bg-amber-500 dark:bg-amber-400",
    Icon: AlertTriangle,
  },
  info: {
    icon: "text-blue-600 dark:text-blue-400",
    accent: "border-l-blue-500 dark:border-l-blue-400",
    bar: "bg-blue-500 dark:bg-blue-400",
    Icon: Info,
  },
};

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);
  const shouldReduceMotion = useReducedMotion();

  const removeAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  const showAlert = useCallback(
    (message, type = "info", durationOrOptions) => {
      const { duration = 5000, title, action } = resolveOptions(durationOrOptions);
      const id = Date.now() + Math.random();
      setAlerts((prev) => [...prev, { id, message, type, duration, title, action }]);

      if (duration > 0) {
        setTimeout(() => removeAlert(id), duration);
      }

      return id;
    },
    [removeAlert],
  );

  const success = useCallback(
    (message, durationOrOptions) => showAlert(message, "success", durationOrOptions),
    [showAlert],
  );

  const error = useCallback(
    (message, durationOrOptions) => showAlert(message, "error", durationOrOptions),
    [showAlert],
  );

  const warning = useCallback(
    (message, durationOrOptions) => showAlert(message, "warning", durationOrOptions),
    [showAlert],
  );

  const info = useCallback(
    (message, durationOrOptions) => showAlert(message, "info", durationOrOptions),
    [showAlert],
  );

  // Memoizado: sin esto, AlertProvider crea un objeto `value` nuevo en cada render
  // (y re-renderiza en CADA toast que aparece en toda la app, y de nuevo ~5s después
  // al auto-descartarse). Cualquier consumidor que liste `useAlert()` en un array de
  // dependencias (ej. ChecadorCampoSfView) vería ese efecto re-ejecutarse en cada
  // toast ajeno a él. Las funciones ya son estables (useCallback), así que memoizar
  // el objeto contenedor es suficiente.
  const value = useMemo(
    () => ({ showAlert, success, error, warning, info, removeAlert }),
    [showAlert, success, error, warning, info, removeAlert],
  );

  return (
    <AlertContext.Provider value={value}>
      {children}

      {/* Contenedor de alertas — abajo a la derecha para no tapar la campana
          de notificaciones ni el menú de usuario del header. Vive siempre
          montado (nunca se desmonta) con aria-live para que un lector de
          pantalla anuncie los mensajes que van entrando; los toasts
          individuales ya no necesitan su propio aria-live. */}
      <div
        role='status'
        aria-live='polite'
        aria-atomic='false'
        className='fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none'
      >
        <AnimatePresence mode='popLayout'>
          {alerts.map((alert) => {
            const style = alertStyles[alert.type];
            const Icon = style.Icon;

            return (
              <motion.div
                key={alert.id}
                layout
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10, scale: shouldReduceMotion ? 1 : 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 6, scale: shouldReduceMotion ? 1 : 0.97 }}
                transition={{ duration: shouldReduceMotion ? 0.12 : 0.22, ease: [0.2, 0.9, 0.3, 1] }}
                className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 border-l-4 ${style.accent} rounded-xl shadow-xl pointer-events-auto overflow-hidden`}
              >
                {alert.duration > 0 && (
                  <div className='h-0.5 bg-gray-100 dark:bg-gray-700'>
                    <motion.div
                      className={`h-full ${style.bar}`}
                      style={{ transformOrigin: "left" }}
                      initial={{ scaleX: 1 }}
                      animate={{ scaleX: 0 }}
                      transition={{ duration: alert.duration / 1000, ease: "linear" }}
                    />
                  </div>
                )}

                <div className='flex items-start gap-2.5 px-3.5 py-3'>
                  <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${style.icon}`} />

                  <div className='flex-1 min-w-0'>
                    {alert.title && (
                      <p className='text-[13px] font-semibold text-gray-900 dark:text-white leading-snug'>
                        {alert.title}
                      </p>
                    )}
                    <p className='text-[13px] text-gray-600 dark:text-gray-300 leading-snug'>
                      {alert.message}
                    </p>
                    {alert.action && (
                      <button
                        onClick={() => {
                          alert.action.onClick?.();
                          removeAlert(alert.id);
                        }}
                        className={`mt-1.5 text-xs font-semibold ${style.icon} hover:underline underline-offset-2`}
                      >
                        {alert.action.label}
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => removeAlert(alert.id)}
                    aria-label='Cerrar alerta'
                    className='shrink-0 p-0.5 rounded-md text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                  >
                    <X className='w-3.5 h-3.5' />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </AlertContext.Provider>
  );
};

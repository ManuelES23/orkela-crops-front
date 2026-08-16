import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const AlertContext = createContext();

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("useAlert debe ser usado dentro de AlertProvider");
  }
  return context;
};

const alertStyles = {
  success: {
    bg: "bg-linear-to-r from-green-50 to-emerald-50 dark:from-green-900/40 dark:to-emerald-900/40",
    border: "border-green-200 dark:border-green-700",
    icon: "text-green-600",
    text: "text-green-900 dark:text-green-100",
    iconBg: "bg-green-100 dark:bg-green-800",
    Icon: CheckCircle,
  },
  error: {
    bg: "bg-linear-to-r from-red-50 to-rose-50 dark:from-red-900/40 dark:to-rose-900/40",
    border: "border-red-200 dark:border-red-700",
    icon: "text-red-600",
    text: "text-red-900 dark:text-red-100",
    iconBg: "bg-red-100 dark:bg-red-800",
    Icon: XCircle,
  },
  warning: {
    bg: "bg-linear-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/40 dark:to-amber-900/40",
    border: "border-yellow-200 dark:border-yellow-700",
    icon: "text-yellow-600",
    text: "text-yellow-900 dark:text-yellow-100",
    iconBg: "bg-yellow-100 dark:bg-yellow-800",
    Icon: AlertTriangle,
  },
  info: {
    bg: "bg-linear-to-r from-blue-50 to-cyan-50 dark:from-blue-900/40 dark:to-cyan-900/40",
    border: "border-blue-200 dark:border-blue-700",
    icon: "text-blue-600",
    text: "text-blue-900 dark:text-blue-100",
    iconBg: "bg-blue-100 dark:bg-blue-800",
    Icon: Info,
  },
};

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);

  const showAlert = useCallback((message, type = "info", duration = 5000) => {
    const id = Date.now() + Math.random();
    const alert = { id, message, type };

    setAlerts((prev) => [...prev, alert]);

    if (duration > 0) {
      setTimeout(() => {
        removeAlert(id);
      }, duration);
    }

    return id;
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  const success = useCallback(
    (message, duration) => {
      return showAlert(message, "success", duration);
    },
    [showAlert],
  );

  const error = useCallback(
    (message, duration) => {
      return showAlert(message, "error", duration);
    },
    [showAlert],
  );

  const warning = useCallback(
    (message, duration) => {
      return showAlert(message, "warning", duration);
    },
    [showAlert],
  );

  const info = useCallback(
    (message, duration) => {
      return showAlert(message, "info", duration);
    },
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

      {/* Alert Container */}
      <div className='fixed top-4 right-4 z-50 space-y-3 max-w-md w-full pointer-events-none'>
        <AnimatePresence mode='popLayout'>
          {alerts.map((alert) => {
            const style = alertStyles[alert.type];
            const Icon = style.Icon;

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: -20, scale: 0.95, x: 100 }}
                animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
                exit={{ opacity: 0, x: 100, scale: 0.95 }}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30,
                  mass: 0.8,
                }}
                className={`${style.bg} ${style.border} border-2 rounded-xl shadow-2xl backdrop-blur-sm pointer-events-auto overflow-hidden`}
              >
                <div className='flex items-start gap-3 p-4'>
                  {/* Icon */}
                  <motion.div
                    className={`${style.iconBg} rounded-full p-2 shrink-0`}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                  >
                    <Icon className={`w-5 h-5 ${style.icon}`} />
                  </motion.div>

                  {/* Message */}
                  <div className='flex-1 pt-0.5'>
                    <p
                      className={`text-sm font-medium ${style.text} leading-relaxed`}
                    >
                      {alert.message}
                    </p>
                  </div>

                  {/* Close Button */}
                  <button
                    onClick={() => removeAlert(alert.id)}
                    className={`${style.text} hover:opacity-70 transition-opacity shrink-0 p-1 hover:bg-white/50 rounded-lg`}
                  >
                    <X className='w-4 h-4' />
                  </button>
                </div>

                {/* Progress Bar */}
                <motion.div
                  className={`h-1 ${style.icon.replace(
                    "text-",
                    "bg-",
                  )} opacity-30`}
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 5, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </AlertContext.Provider>
  );
};

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Trash2,
  AlertCircle,
  Info,
  Calendar,
  Clock,
  Users,
  Settings,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useNotifications } from "../../hooks";
import { DynamicIcon } from "./DynamicIcon";

/**
 * Panel de notificaciones del sistema
 *
 * Uso:
 *   <NotificationsPanel />
 *
 * Se usa típicamente en la barra superior junto al perfil del usuario
 */
export const NotificationsPanel = ({ className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    loading,
    initialized,
    markAsRead,
    markAllAsRead,
    dismiss,
    dismissAllRead,
    refresh,
  } = useNotifications();

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Obtener icono por categoría
  const getCategoryIcon = (category, customIcon) => {
    if (customIcon) {
      return <DynamicIcon name={customIcon} size={18} />;
    }

    const icons = {
      system: Settings,
      vacation: Calendar,
      attendance: Clock,
      rh: Users,
      alert: AlertCircle,
      info: Info,
    };

    const IconComponent = icons[category] || Info;
    return <IconComponent size={18} />;
  };

  // Obtener color por prioridad
  const getPriorityColor = (priority) => {
    const colors = {
      urgent: "bg-red-100 text-red-800 border-red-200 dark:border-gray-700",
      high: "bg-orange-100 text-orange-800 border-orange-200",
      normal: "bg-blue-100 text-blue-800 border-blue-200 dark:border-gray-700",
      low: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700",
    };
    return colors[priority] || colors.normal;
  };

  // Obtener color de icono por categoría
  const getCategoryColor = (category, customColor) => {
    if (customColor) return customColor;

    const colors = {
      system: "text-slate-600",
      vacation: "text-emerald-600",
      attendance: "text-blue-600",
      rh: "text-purple-600",
      alert: "text-red-600",
      info: "text-sky-600",
    };
    return colors[category] || "text-gray-600 dark:text-gray-400";
  };

  // Formatear fecha relativa
  const formatRelativeTime = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Ahora";
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;

    return date.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
    });
  };

  // Normalizar propiedad isRead (puede venir como is_read del backend)
  const isNotificationRead = (notification) => {
    return notification.isRead || notification.is_read || false;
  };

  const handleMarkAsRead = async (e, notificationId) => {
    e.stopPropagation();
    await markAsRead(notificationId);
  };

  const handleDismiss = async (e, notificationId) => {
    e.stopPropagation();
    await dismiss(notificationId);
  };

  const handleNotificationClick = (notification) => {
    // Marcar como leída si no lo está
    if (!isNotificationRead(notification)) {
      markAsRead(notification.id);
    }

    // Navegar si tiene actionUrl
    const url = notification.actionUrl || notification.action_url;
    if (url) {
      // Si es una URL interna (empieza con /), usar navigate
      if (url.startsWith("/")) {
        navigate(url);
      } else {
        // URL externa
        window.open(url, "_blank");
      }
      setIsOpen(false);
    }
  };

  return (
    <div ref={panelRef} className={`relative ${className}`}>
      {/* Botón de notificaciones */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/30'
        aria-label='Notificaciones'
      >
        <Bell size={20} className='text-gray-600 dark:text-gray-400' />

        {/* Badge de conteo */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className='absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1'
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Panel desplegable */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className='absolute right-0 top-full mt-2 w-96 max-h-[80vh] bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50'
          >
            {/* Header */}
            <div className='px-4 py-3 bg-linear-to-r from-blue-600 to-blue-700 text-white flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Bell size={18} />
                <span className='font-medium'>Notificaciones</span>
                {unreadCount > 0 && (
                  <span className='bg-white/20 text-white text-xs px-2 py-0.5 rounded-full'>
                    {unreadCount} nuevas
                  </span>
                )}
              </div>

              <div className='flex items-center gap-1'>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className='p-1.5 hover:bg-white/10 rounded-lg transition-colors'
                    title='Marcar todas como leídas'
                  >
                    <CheckCheck size={16} />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className='p-1.5 hover:bg-white/10 rounded-lg transition-colors'
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Lista de notificaciones */}
            <div className='overflow-y-auto max-h-[calc(80vh-120px)]'>
              {!initialized && loading ? (
                <div className='flex items-center justify-center py-12'>
                  <Loader2 className='animate-spin text-blue-500' size={24} />
                </div>
              ) : notifications.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-12 text-gray-400'>
                  <Bell size={48} className='mb-3 opacity-50' />
                  <p className='font-medium'>Sin notificaciones</p>
                  <p className='text-sm'>Estás al día</p>
                </div>
              ) : (
                <div className='divide-y divide-gray-100 dark:divide-gray-700'>
                  {notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      onClick={() => handleNotificationClick(notification)}
                      className={`
                        p-4 cursor-pointer transition-colors group
                        ${
                          isNotificationRead(notification)
                            ? "bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                            : "bg-blue-50/50 dark:bg-blue-900/20 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                        }
                      `}
                    >
                      <div className='flex gap-3'>
                        {/* Icono */}
                        <div
                          className={`
                          shrink-0 w-10 h-10 rounded-full flex items-center justify-center
                          ${isNotificationRead(notification) ? "bg-gray-100 dark:bg-gray-700" : "bg-blue-100"}
                          ${getCategoryColor(notification.category, notification.iconColor)}
                        `}
                        >
                          {getCategoryIcon(
                            notification.category,
                            notification.icon,
                          )}
                        </div>

                        {/* Contenido */}
                        <div className='flex-1 min-w-0'>
                          <div className='flex items-start justify-between gap-2'>
                            <div className='flex-1 min-w-0'>
                              <p
                                className={`font-medium text-sm truncate ${isNotificationRead(notification) ? "text-gray-700 dark:text-gray-300" : "text-gray-900 dark:text-white"}`}
                              >
                                {notification.title}
                              </p>
                              <p className='text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-0.5'>
                                {notification.message}
                              </p>
                            </div>

                            {/* Prioridad badge */}
                            {notification.priority === "urgent" ||
                            notification.priority === "high" ? (
                              <span
                                className={`
                                shrink-0 text-xs px-1.5 py-0.5 rounded border
                                ${getPriorityColor(notification.priority)}
                              `}
                              >
                                {notification.priority === "urgent"
                                  ? "Urgente"
                                  : "Alta"}
                              </span>
                            ) : null}
                          </div>

                          {/* Meta info y acciones */}
                          <div className='flex items-center justify-between mt-2'>
                            <span className='text-xs text-gray-400'>
                              {formatRelativeTime(
                                notification.createdAt ||
                                  notification.created_at,
                              )}
                            </span>

                            <div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                              {!isNotificationRead(notification) && (
                                <button
                                  onClick={(e) =>
                                    handleMarkAsRead(e, notification.id)
                                  }
                                  className='p-1 hover:bg-gray-200 rounded transition-colors'
                                  title='Marcar como leída'
                                >
                                  <Check size={14} className='text-gray-500 dark:text-gray-400' />
                                </button>
                              )}
                              <button
                                onClick={(e) =>
                                  handleDismiss(e, notification.id)
                                }
                                className='p-1 hover:bg-red-100 rounded transition-colors'
                                title='Descartar'
                              >
                                <Trash2
                                  size={14}
                                  className='text-gray-400 hover:text-red-500'
                                />
                              </button>
                              {(notification.actionUrl ||
                                notification.action_url) && (
                                <ChevronRight
                                  size={14}
                                  className='text-gray-400'
                                />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Indicador de no leída */}
                        {!isNotificationRead(notification) && (
                          <div className='shrink-0 w-2 h-2 mt-2 rounded-full bg-blue-500' />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className='px-4 py-2 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between'>
                <button
                  onClick={dismissAllRead}
                  className='text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 transition-colors'
                >
                  Limpiar leídas
                </button>
                <button
                  onClick={refresh}
                  className='text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors'
                >
                  Actualizar
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationsPanel;

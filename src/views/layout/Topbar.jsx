import React, { useState } from "react";
import { useAuth } from "../../hooks/sistema";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Moon,
  Sun,
  HelpCircle,
} from "lucide-react";
import ThemeToggle from "../../components/sistema/ThemeToggle";

const Topbar = () => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    {
      id: 1,
      title: "Nuevo usuario registrado",
      time: "Hace 5 min",
      unread: true,
    },
    { id: 2, title: "Empresa actualizada", time: "Hace 1 hora", unread: true },
    { id: 3, title: "Backup completado", time: "Hace 2 horas", unread: false },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 shadow-sm'>
      <div className='px-6 py-4'>
        <div className='flex items-center justify-between'>
          {/* Búsqueda */}
          <div className='flex-1 max-w-2xl'>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5' />
              <input
                type='text'
                placeholder='Buscar usuarios, empresas, aplicaciones...'
                className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500'
              />
            </div>
          </div>

          {/* Acciones rápidas */}
          <div className='flex items-center gap-4 ml-6'>
            {/* Notificaciones */}
            <div className='relative'>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className='relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
              >
                <Bell className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                {unreadCount > 0 && (
                  <span className='absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse' />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div
                      className='fixed inset-0 z-10'
                      onClick={() => setShowNotifications(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className='absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-20'
                    >
                      <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
                        <div className='flex items-center justify-between'>
                          <h3 className='font-semibold text-gray-900 dark:text-white'>
                            Notificaciones
                          </h3>
                          {unreadCount > 0 && (
                            <span className='bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full'>
                              {unreadCount} nuevas
                            </span>
                          )}
                        </div>
                      </div>
                      <div className='max-h-96 overflow-y-auto'>
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors ${
                              notification.unread
                                ? "bg-blue-50/50 dark:bg-blue-900/20"
                                : ""
                            }`}
                          >
                            <div className='flex items-start gap-3'>
                              {notification.unread && (
                                <div className='w-2 h-2 bg-blue-500 rounded-full mt-2' />
                              )}
                              <div className='flex-1'>
                                <p className='text-sm font-medium text-gray-900 dark:text-white'>
                                  {notification.title}
                                </p>
                                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                                  {notification.time}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className='p-3 border-t border-gray-200 dark:border-gray-700'>
                        <button className='text-sm text-blue-600 hover:text-blue-700 font-medium w-full text-center'>
                          Ver todas las notificaciones
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Ayuda */}
            <button className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'>
              <HelpCircle className='w-5 h-5 text-gray-600 dark:text-gray-400' />
            </button>

            {/* Modo claro/oscuro */}
            <ThemeToggle />

            {/* Menú de usuario */}
            <div className='relative'>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className='flex items-center gap-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
              >
                <div className='w-8 h-8 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium'>
                  {user?.name?.charAt(0).toUpperCase() || "A"}
                </div>
                <div className='text-left hidden md:block'>
                  <p className='text-sm font-medium text-gray-900 dark:text-white'>
                    {user?.name || "Admin"}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    {user?.email || "admin@sentinel.com"}
                  </p>
                </div>
                <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400' />
              </button>

              <AnimatePresence>
                {showUserMenu && (
                  <>
                    <div
                      className='fixed inset-0 z-10'
                      onClick={() => setShowUserMenu(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className='absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-20'
                    >
                      <div className='p-3 border-b border-gray-200 dark:border-gray-700'>
                        <p className='text-sm font-medium text-gray-900 dark:text-white'>
                          {user?.name}
                        </p>
                        <p className='text-xs text-gray-500 dark:text-gray-400'>
                          {user?.email}
                        </p>
                      </div>
                      <div className='p-2'>
                        <button className='w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'>
                          <User className='w-4 h-4' />
                          Mi Perfil
                        </button>
                        <button className='w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'>
                          <Settings className='w-4 h-4' />
                          Configuración
                        </button>
                      </div>
                      <div className='p-2 border-t border-gray-200 dark:border-gray-700'>
                        <button
                          onClick={logout}
                          className='w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                        >
                          <LogOut className='w-4 h-4' />
                          Cerrar Sesión
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

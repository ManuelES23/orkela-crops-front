import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  ChevronRight,
  ChevronDown,
  Bell,
  HelpCircle,
  Settings,
  LogOut,
  Building2,
  Layers,
  Check,
  AppWindow,
} from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";

/**
 * Topbar para usuarios normales
 * Breadcrumb, notificaciones y menú de usuario
 */
const UserTopbar = ({
  setSidebarOpen,
  enterprise,
  application,
  availableApplications = [],
  onChangeApplication,
  user,
  notifications,
  notificationsList,
  showNotifications,
  setShowNotifications,
  showUserMenu,
  setShowUserMenu,
  handleLogout,
}) => {
  const [showAppMenu, setShowAppMenu] = useState(false);
  const appButtonRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

  // Calcular posición del dropdown cuando se abre
  useEffect(() => {
    if (showAppMenu && appButtonRef.current) {
      const rect = appButtonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, [showAppMenu]);

  // Componente del dropdown (se renderiza con portal)
  const AppDropdown = () => {
    if (!showAppMenu || availableApplications.length <= 1) return null;

    return createPortal(
      <>
        <div
          className='fixed inset-0 z-[100]'
          onClick={() => setShowAppMenu(false)}
        />
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          style={{
            position: "fixed",
            top: dropdownPosition.top,
            left: dropdownPosition.left,
          }}
          className='w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-[101] py-2 max-h-80 overflow-hidden'
        >
          <div className='px-3 py-2 border-b border-gray-100'>
            <p className='text-xs font-medium text-gray-500 uppercase tracking-wide'>
              Cambiar aplicación
            </p>
          </div>
          <div className='overflow-y-auto max-h-64'>
            {availableApplications.map((app) => (
              <button
                key={app.id}
                onClick={() => {
                  if (app.id !== application?.id) {
                    onChangeApplication?.(app);
                  }
                  setShowAppMenu(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-colors ${
                  app.id === application?.id
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    app.id === application?.id ? "bg-blue-100" : "bg-gray-100"
                  }`}
                >
                  {app.icon ? (
                    <DynamicIcon
                      name={app.icon}
                      className={`w-4 h-4 ${app.id === application?.id ? "text-blue-600" : "text-gray-600"}`}
                    />
                  ) : (
                    <Layers
                      className={`w-4 h-4 ${app.id === application?.id ? "text-blue-600" : "text-gray-600"}`}
                    />
                  )}
                </div>
                <div className='flex-1 min-w-0 text-left'>
                  <p className='text-sm font-medium truncate'>{app.name}</p>
                </div>
                {app.id === application?.id && (
                  <Check className='w-4 h-4 text-blue-600 shrink-0' />
                )}
              </button>
            ))}
          </div>
        </motion.div>
      </>,
      document.body,
    );
  };

  return (
    <header className='bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm'>
      <div className='px-4 md:px-6 py-3'>
        <div className='flex items-center justify-between gap-4'>
          {/* Botón menú móvil */}
          <button
            onClick={() => setSidebarOpen(true)}
            className='lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors'
          >
            <Menu className='w-5 h-5 text-gray-600' />
          </button>

          {/* Breadcrumb con empresa y aplicación */}
          <div className='flex items-center gap-2 md:gap-3 flex-1 min-w-0'>
            {/* Logo y nombre de empresa */}
            <div className='flex items-center gap-2 px-2 py-1.5 bg-gray-50 rounded-lg border border-gray-200 shrink-0'>
              <div className='w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center border border-gray-200'>
                {enterprise?.logo ? (
                  <img
                    src={enterprise.logo}
                    alt={enterprise?.name}
                    className='w-4 h-4 object-contain'
                  />
                ) : enterprise?.icon ? (
                  <DynamicIcon
                    name={enterprise.icon}
                    className='w-4 h-4 text-blue-600'
                  />
                ) : (
                  <Building2 className='w-4 h-4 text-blue-600' />
                )}
              </div>
              <div className='hidden md:block'>
                <p className='text-[10px] text-gray-500 leading-tight'>
                  Empresa
                </p>
                <p className='text-xs font-semibold text-gray-900 truncate max-w-[100px] lg:max-w-[140px]'>
                  {enterprise?.name || "Sin empresa"}
                </p>
              </div>
            </div>

            {/* Separador */}
            <ChevronRight className='w-3.5 h-3.5 text-gray-400 hidden md:block shrink-0' />

            {/* Aplicación actual - con dropdown */}
            <button
              ref={appButtonRef}
              onClick={() =>
                availableApplications.length > 1 && setShowAppMenu(!showAppMenu)
              }
              className={`flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-2 bg-blue-50 rounded-xl border border-blue-200 shrink-0 transition-colors ${
                availableApplications.length > 1
                  ? "hover:bg-blue-100 hover:border-blue-300 cursor-pointer"
                  : "cursor-default"
              }`}
            >
              {application?.icon ? (
                <DynamicIcon
                  name={application.icon}
                  className='w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600'
                />
              ) : (
                <Layers className='w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600' />
              )}
              <div className='hidden sm:block'>
                <p className='text-xs text-blue-600'>Aplicación</p>
                <p className='text-sm font-semibold text-blue-900 truncate max-w-[120px] md:max-w-none'>
                  {application?.name || "Sin aplicación"}
                </p>
              </div>
              {availableApplications.length > 1 && (
                <ChevronDown
                  className={`w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600 transition-transform ${showAppMenu ? "rotate-180" : ""}`}
                />
              )}
            </button>

            {/* Dropdown de aplicaciones (portal) */}
            <AnimatePresence>
              <AppDropdown />
            </AnimatePresence>
          </div>

          {/* Acciones rápidas */}
          <div className='flex items-center gap-1.5 md:gap-3'>
            {/* Notificaciones */}
            <div className='relative'>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className='relative p-2 md:p-2.5 hover:bg-gray-100 rounded-xl transition-colors'
              >
                <Bell className='w-4 h-4 md:w-5 md:h-5 text-gray-600' />
                {notifications > 0 && (
                  <span className='absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse' />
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
                      className='absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-20'
                    >
                      <div className='p-4 border-b border-gray-100'>
                        <div className='flex items-center justify-between'>
                          <h3 className='font-semibold text-gray-900'>
                            Notificaciones
                          </h3>
                          {notifications > 0 && (
                            <span className='bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full font-medium'>
                              {notifications} nuevas
                            </span>
                          )}
                        </div>
                      </div>
                      <div className='max-h-80 overflow-y-auto'>
                        {notificationsList.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                              notification.unread ? "bg-blue-50/50" : ""
                            }`}
                          >
                            <div className='flex items-start gap-3'>
                              {notification.unread && (
                                <div className='w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0' />
                              )}
                              <div className='flex-1'>
                                <p className='text-sm font-medium text-gray-900'>
                                  {notification.title}
                                </p>
                                <p className='text-xs text-gray-500 mt-1'>
                                  {notification.time}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className='p-3 border-t border-gray-100'>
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
            <button className='hidden sm:flex p-2 md:p-2.5 hover:bg-gray-100 rounded-xl transition-colors'>
              <HelpCircle className='w-4 h-4 md:w-5 md:h-5 text-gray-600' />
            </button>

            {/* Menú de usuario */}
            <div className='relative'>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className='flex items-center gap-2 md:gap-3 p-1.5 md:p-2 hover:bg-gray-100 rounded-xl transition-colors'
              >
                <div className='w-8 h-8 md:w-9 md:h-9 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold shadow-md text-sm'>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className='text-left hidden lg:block'>
                  <p className='text-sm font-medium text-gray-900'>
                    {user?.name || "Usuario"}
                  </p>
                  <p className='text-xs text-gray-500'>
                    {user?.email || "usuario@email.com"}
                  </p>
                </div>
                <ChevronDown className='w-4 h-4 text-gray-600 hidden md:block' />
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
                      className='absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-20 py-2'
                    >
                      <div className='px-4 py-3 border-b border-gray-100'>
                        <p className='text-sm font-medium text-gray-900'>
                          {user?.name}
                        </p>
                        <p className='text-xs text-gray-500'>{user?.email}</p>
                      </div>
                      <div className='py-2'>
                        <button className='w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors'>
                          <Settings className='w-4 h-4' />
                          <span className='text-sm'>Configuración</span>
                        </button>
                        <button
                          onClick={handleLogout}
                          className='w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors'
                        >
                          <LogOut className='w-4 h-4' />
                          <span className='text-sm'>Cerrar sesión</span>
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

export default UserTopbar;

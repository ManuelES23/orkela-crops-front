import React, { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/sistema";
import { motion } from "framer-motion";
import {
  Home,
  FileText,
  BarChart3,
  Settings,
  Bell,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";

/**
 * Layout de Usuario Regular
 * Sidebar simplificado con opciones específicas de la aplicación seleccionada
 * Menos opciones administrativas, enfocado en funcionalidad del usuario
 */
const LayoutUser = ({ children }) => {
  const { user, currentApplication, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const userMenuItems = [
    { title: "Inicio", path: "/app/home", icon: Home },
    { title: "Documentos", path: "/app/documents", icon: FileText },
    { title: "Reportes", path: "/app/reports", icon: BarChart3 },
    { title: "Configuración", path: "/app/settings", icon: Settings },
  ];

  return (
    <div className='flex h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Sidebar para escritorio */}
      <aside className='hidden md:flex md:flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700'>
        {/* Header */}
        <div className='p-6 border-b border-gray-200 dark:border-gray-700'>
          <div className='flex items-center gap-3'>
            <div className='bg-linear-to-br from-blue-500 to-blue-600 p-2 rounded-lg'>
              <Home className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-bold text-gray-900 dark:text-white'>
                SENTINEL
              </h1>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                {currentApplication?.name || "Aplicación"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className='flex-1 p-4 overflow-y-auto'>
          <div className='space-y-1'>
            {userMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`
                  }
                >
                  <Icon className='w-5 h-5' />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* User info */}
        <div className='p-4 border-t border-gray-200 dark:border-gray-700'>
          <div className='flex items-center gap-3 mb-3'>
            <div className='w-10 h-10 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium'>
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className='flex-1 min-w-0'>
              <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                {user?.name}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                {user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className='w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
          >
            <LogOut className='w-4 h-4' />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <div className='flex-1 flex flex-col overflow-hidden'>
        {/* Topbar móvil */}
        <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 md:hidden'>
          <div className='flex items-center justify-between px-4 py-3'>
            <div className='flex items-center gap-2'>
              <div className='bg-linear-to-br from-blue-500 to-blue-600 p-2 rounded-lg'>
                <Home className='w-5 h-5 text-white' />
              </div>
              <h1 className='font-bold text-gray-900 dark:text-white'>
                SENTINEL
              </h1>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
            >
              {isMobileMenuOpen ? (
                <X className='w-6 h-6 text-gray-600 dark:text-gray-400' />
              ) : (
                <Menu className='w-6 h-6 text-gray-600 dark:text-gray-400' />
              )}
            </button>
          </div>

          {/* Menú móvil */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className='border-t border-gray-200 dark:border-gray-700'
            >
              <nav className='p-4'>
                {userMenuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
                          isActive
                            ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        }`
                      }
                    >
                      <Icon className='w-5 h-5' />
                      <span>{item.title}</span>
                    </NavLink>
                  );
                })}
                <button
                  onClick={logout}
                  className='w-full flex items-center gap-3 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors mt-4'
                >
                  <LogOut className='w-4 h-4' />
                  Cerrar Sesión
                </button>
              </nav>
            </motion.div>
          )}
        </header>

        {/* Topbar escritorio */}
        <header className='hidden md:block bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700'>
          <div className='px-6 py-4'>
            <div className='flex items-center justify-between'>
              <div>
                <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
                  {currentApplication?.name || "Bienvenido"}
                </h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  {currentApplication?.description || "Panel de usuario"}
                </p>
              </div>
              <button className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative'>
                <Bell className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                <span className='absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full' />
              </button>
            </div>
          </div>
        </header>

        {/* Área de contenido */}
        <main className='flex-1 overflow-y-auto'>{children || <Outlet />}</main>
      </div>
    </div>
  );
};

export default LayoutUser;

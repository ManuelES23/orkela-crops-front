import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  UserCog,
  Database,
  Bell,
  Lock,
  Layers,
  FileText,
  Activity,
  ClipboardCheck,
  ArrowRightLeft,
} from "lucide-react";
import { brand } from "../../brand.config";

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const menuItems = [
    {
      title: "Panel",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      description: "Vista general del sistema",
    },
    {
      title: "Usuarios",
      path: "/admin/users",
      icon: Users,
      description: "Gestión de usuarios",
    },
    {
      title: "Empresas",
      path: "/admin/enterprises",
      icon: Building2,
      description: "Gestión de empresas",
    },
    {
      title: "Aplicaciones",
      path: "/admin/applications",
      icon: FolderKanban,
      description: "Gestión de aplicaciones",
    },
    {
      title: "Módulos",
      path: "/admin/modules",
      icon: Layers,
      description: "Gestión de módulos",
    },
    {
      title: "Submódulos",
      path: "/admin/submodules",
      icon: FileText,
      description: "Gestión de submódulos",
    },
    {
      title: "Permisos",
      path: "/admin/permissions",
      icon: Lock,
      description: "Asignación de permisos",
    },
    {
      title: "Tipos de Permisos",
      path: "/admin/permission-types",
      icon: Shield,
      description: "Gestión de tipos de permisos",
    },
    {
      title: "Logs",
      path: "/admin/logs",
      icon: Activity,
      description: "Registro de actividad",
    },
    {
      title: "Aprobaciones",
      path: "/admin/approval-config",
      icon: ClipboardCheck,
      description: "Flujos de aprobación",
    },
    {
      title: "Acceso Entidades",
      path: "/admin/entity-access",
      icon: ArrowRightLeft,
      description: "Almacenes compartidos entre empresas",
    },
    {
      title: "Configuración",
      path: "/admin/settings",
      icon: Settings,
      description: "Configuración del sistema",
    },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className='bg-linear-to-b from-blue-900 via-blue-800 to-blue-900 text-white h-screen sticky top-0 shadow-2xl z-20'
    >
      <div className='flex flex-col h-full'>
        {/* Header del Sidebar */}
        <div className='p-6 border-b border-blue-700/50'>
          <div className='flex items-center justify-between'>
            <AnimatePresence mode='wait'>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className='flex items-center gap-3'
                >
                  <div className='bg-blue-500 p-2 rounded-lg overflow-visible'>
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className='w-6 h-6 object-contain'
                      style={{ transform: "scale(3.5)" }}
                    />
                  </div>
                  <div>
                    <h1 className='font-bold text-lg'>{brand.shortName}</h1>
                    <p className='text-xs text-blue-300'>Panel Admin</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className='p-2 hover:bg-blue-700/50 rounded-lg transition-colors ml-auto'
            >
              {isCollapsed ? (
                <ChevronRight className='w-5 h-5' />
              ) : (
                <ChevronLeft className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className='flex-1 overflow-y-auto py-6 px-3'>
          <div className='space-y-2'>
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group relative ${
                      isActive
                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/50"
                        : "hover:bg-blue-700/50 text-blue-100"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className='shrink-0 flex items-center justify-center'>
                        <Icon className='w-5 h-5' />
                      </div>

                      <AnimatePresence mode='wait'>
                        {!isCollapsed && (
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className='flex-1'
                          >
                            <div className='font-medium'>{item.title}</div>
                            {!isActive && (
                              <div className='text-xs text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity'>
                                {item.description}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Tooltip para modo colapsado */}
                      {isCollapsed && (
                        <div className='absolute left-full ml-2 px-3 py-2 bg-blue-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-xl z-50'>
                          <div className='font-medium'>{item.title}</div>
                          <div className='text-xs text-blue-300'>
                            {item.description}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Footer del Sidebar */}
        <div className='p-4 border-t border-blue-700/50'>
          <AnimatePresence mode='wait'>
            {!isCollapsed ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className='bg-blue-800/50 rounded-lg p-3 backdrop-blur-sm'
              >
                <div className='flex items-center gap-3'>
                  <div className='bg-blue-500 p-2 rounded-full'>
                    <UserCog className='w-4 h-4' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm font-medium truncate'>Modo Admin</p>
                    <p className='text-xs text-blue-300'>Acceso total</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className='flex justify-center'
              >
                <div className='bg-blue-500 p-2 rounded-full'>
                  <UserCog className='w-5 h-5' />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
};

export default Sidebar;

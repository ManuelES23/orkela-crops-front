import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Home,
  Building2,
  Layers,
} from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";
import { useEmpaqueOA } from "../../../contexts/EmpaqueOAContext";
import { brand } from "../../../brand.config";

/**
 * Sidebar para usuarios normales
 * Navegación de módulos y submódulos con diseño moderno
 */
const UserSidebar = ({
  sidebarCollapsed,
  setSidebarCollapsed,
  sidebarOpen,
  setSidebarOpen,
  enterprise,
  application,
  modules,
  workspace,
  expandedModules,
  handleSelectModule,
  handleSelectSubmodule,
  getFilteredSubmodulesForModule,
  handleChangeEnterprise,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { empaqueActivo } = useEmpaqueOA();

  const tieneHidrotermico =
    empaqueActivo?.usaHidrotermico === true ||
    empaqueActivo?.usa_hidrotermico === true ||
    empaqueActivo?.usaHidrotermico === 1 ||
    empaqueActivo?.usa_hidrotermico === 1 ||
    empaqueActivo?.usaHidrotermico === "1" ||
    empaqueActivo?.usa_hidrotermico === "1";

  // Filter lavado submodule based on entity usa_hidrotermico config
  const getSubmodules = (module) => {
    const subs = getFilteredSubmodulesForModule(module);
    if (module.slug === "empaque" && !tieneHidrotermico) {
      return subs.filter((s) => s.slug !== "lavado");
    }
    return subs;
  };

  return (
    <motion.aside
      initial={false}
      animate={{
        width: sidebarCollapsed ? 80 : 280,
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={`bg-linear-to-b from-brand-900 via-brand-800 to-brand-900 text-white h-screen shadow-2xl z-50 flex flex-col lg:sticky top-0 fixed ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Header del Sidebar - Branding del Sistema */}
      <div className='p-5 border-b border-brand-700/50 relative'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            {sidebarCollapsed && (
              <div className='bg-white p-1.5 rounded-[12px_12px_12px_4px] shadow-lg shrink-0'>
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className='w-7 h-7 object-contain'
                />
              </div>
            )}
            <AnimatePresence mode='wait'>
              {!sidebarCollapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className='flex flex-col gap-1'
                >
                  <img
                    src={brand.logoHorizontalUrl}
                    alt={brand.name}
                    className='h-8 w-auto object-contain'
                  />
                  <p className='text-xs text-brand-300'>Versión 3.0</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Botón cerrar en móvil */}
          <button
            onClick={() => setSidebarOpen(false)}
            className='lg:hidden p-2 hover:bg-brand-700/50 rounded-lg transition-colors'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Botón colapsar/expandir en el borde - solo desktop */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className='hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-brand-600 hover:bg-brand-500 rounded-full items-center justify-center shadow-lg border-2 border-white transition-all z-10'
        >
          {sidebarCollapsed ? (
            <ChevronRight className='w-4 h-4 text-white' />
          ) : (
            <ChevronLeft className='w-4 h-4 text-white' />
          )}
        </button>
      </div>

      {/* Navegación de módulos */}
      <nav className='flex-1 overflow-y-auto overflow-x-hidden py-4 px-3'>
        <div className='space-y-1'>
          {/* Botón de Inicio */}
          <button
            onClick={() => navigate("/inicio")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 group relative ${
              location.pathname === "/inicio" && !workspace.module
                ? "text-white"
                : "hover:bg-brand-700/50 text-brand-100"
            }`}
          >
            {location.pathname === "/inicio" && !workspace.module && (
              <motion.div
                layoutId='user-sidebar-active-pill'
                className='absolute inset-0 bg-brand-500 rounded-lg shadow-lg shadow-brand-500/50'
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <Home className='relative z-10 w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110' />
            <AnimatePresence mode='wait'>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className='relative z-10 font-medium'
                >
                  Inicio
                </motion.span>
              )}
            </AnimatePresence>

            {/* Tooltip para modo colapsado */}
            {sidebarCollapsed && (
              <div className='absolute left-full ml-2 px-3 py-2 bg-brand-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-xl z-50'>
                Inicio
              </div>
            )}
          </button>

          {/* Módulos y submódulos */}
          {modules.map((module) => {
            const submodules = getSubmodules(module);
            const isExpanded = expandedModules[module.id];
            const isActiveModule = workspace.module?.id === module.id;

            return (
              <div key={module.id}>
                {/* Módulo */}
                <button
                  onClick={() => handleSelectModule(module)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 group relative ${
                    isActiveModule
                      ? "text-white"
                      : "hover:bg-brand-700/50 text-brand-100"
                  }`}
                >
                  {isActiveModule && (
                    <motion.div
                      layoutId='user-sidebar-active-pill'
                      className='absolute inset-0 bg-brand-500 rounded-lg shadow-lg shadow-brand-500/50'
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <DynamicIcon
                    name={module.icon || "Layers"}
                    className='relative z-10 w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110'
                  />

                  <AnimatePresence mode='wait'>
                    {!sidebarCollapsed && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className='relative z-10 flex-1 flex items-center justify-between min-w-0'
                      >
                        <span className='font-medium truncate'>
                          {module.name}
                        </span>
                        {submodules.length > 0 && (
                          <motion.div
                            animate={{ rotate: isExpanded ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronRight className='w-4 h-4' />
                          </motion.div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Tooltip para modo colapsado */}
                  {sidebarCollapsed && (
                    <div className='absolute left-full ml-2 px-3 py-2 bg-brand-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-xl z-50'>
                      <div className='font-medium'>{module.name}</div>
                      <div className='text-xs text-brand-300'>
                        {submodules.length} submódulos
                      </div>
                    </div>
                  )}
                </button>

                {/* Submódulos */}
                <AnimatePresence>
                  {isExpanded && !sidebarCollapsed && submodules.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='ml-4 pl-4 border-l border-brand-700/50 space-y-1 mt-1 overflow-hidden'
                    >
                      {submodules.map((submodule) => (
                        <button
                          key={submodule.id}
                          onClick={() =>
                            handleSelectSubmodule(module, submodule)
                          }
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                            workspace.submodule?.id === submodule.id
                              ? "bg-brand-600/50 text-white font-medium"
                              : "text-brand-200 hover:bg-brand-700/30 hover:text-white"
                          }`}
                        >
                          <DynamicIcon
                            name={submodule.icon || "FileText"}
                            className='w-4 h-4 shrink-0'
                          />
                          <span className='truncate'>{submodule.name}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Footer del Sidebar */}
      <div className='p-3 border-t border-brand-700/50'>
        <AnimatePresence mode='wait'>
          {!sidebarCollapsed ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <button
                onClick={handleChangeEnterprise}
                className='w-full flex items-center gap-3 px-4 py-3 text-brand-200 hover:bg-brand-700/50 rounded-lg transition-colors text-sm'
              >
                <Building2 className='w-5 h-5' />
                <span>Cambiar empresa</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='space-y-2'
            >
              <button
                onClick={handleChangeEnterprise}
                className='w-full flex items-center justify-center p-3 text-brand-200 hover:bg-brand-700/50 rounded-lg transition-colors group relative'
                title='Cambiar empresa'
              >
                <Building2 className='w-5 h-5' />
                <div className='absolute left-full ml-2 px-3 py-2 bg-brand-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-xl z-50'>
                  Cambiar empresa
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
};

export default UserSidebar;

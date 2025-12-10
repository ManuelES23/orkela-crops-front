import React, { useState, useEffect } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  LogOut,
  Settings,
  Bell,
  Search,
  Home,
  Building2,
  Layers,
} from "lucide-react";
import { DynamicIcon } from "../../components/DynamicIcon";

/**
 * Dashboard Principal
 * Layout operativo con sidebar, header y navegación de módulos/submódulos
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const {
    enterprise,
    application,
    setModule,
    setSubmodule,
    getAvailableModules,
    getAvailableSubmodules,
    getFilteredSubmodulesForModule,
    workspace,
  } = useWorkspace();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});
  const [modules, setModules] = useState([]);
  const [notifications, setNotifications] = useState(3);

  // Redirigir si no hay empresa/aplicación seleccionada
  useEffect(() => {
    if (!enterprise) {
      navigate("/select-enterprise");
    } else if (!application) {
      navigate("/select-application");
    }
  }, [enterprise, application, navigate]);

  // Cargar módulos disponibles
  useEffect(() => {
    if (application) {
      const availableModules = getAvailableModules();
      setModules(availableModules);

      // Auto-expandir el primer módulo
      if (
        availableModules.length > 0 &&
        Object.keys(expandedModules).length === 0
      ) {
        setExpandedModules({ [availableModules[0].id]: true });
      }
    }
  }, [application]);

  // Toggle módulo
  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  // Seleccionar módulo
  const handleSelectModule = (module) => {
    setModule(module);
    // Expandir el módulo si no está expandido
    if (!expandedModules[module.id]) {
      toggleModule(module.id);
    }
  };

  // Seleccionar submódulo
  const handleSelectSubmodule = (module, submodule) => {
    setModule(module);
    setSubmodule(submodule);
    // Aquí puedes navegar a la ruta del submódulo si tienes rutas configuradas
    // navigate(`/dashboard/${submodule.path}`);
  };

  // Cerrar sesión
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Cambiar empresa
  const handleChangeEnterprise = () => {
    navigate("/select-enterprise");
  };

  // Cambiar aplicación
  const handleChangeApplication = () => {
    navigate("/select-application");
  };

  return (
    <div className='min-h-screen bg-gray-50 flex'>
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 20 }}
            className='w-64 bg-white border-r border-gray-200 shrink-0 flex flex-col fixed lg:sticky top-0 h-screen z-30 shadow-lg lg:shadow-none'
          >
            {/* Logo y empresa */}
            <div className='p-4 border-b border-gray-200'>
              <div className='flex items-center gap-3 mb-3'>
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    enterprise?.primary_color
                      ? ""
                      : "bg-linear-to-br from-blue-500 to-blue-600"
                  }`}
                  style={{
                    background: enterprise?.primary_color
                      ? `linear-gradient(135deg, ${
                          enterprise.primary_color
                        } 0%, ${
                          enterprise.secondary_color || enterprise.primary_color
                        } 100%)`
                      : undefined,
                  }}
                >
                  {enterprise?.logo ? (
                    <img
                      src={enterprise.logo}
                      alt={enterprise?.name}
                      className='w-6 h-6 object-contain'
                    />
                  ) : (
                    <DynamicIcon
                      name={enterprise?.icon || "Building2"}
                      className='w-5 h-5 text-white'
                    />
                  )}
                </div>
                <div className='flex-1 min-w-0'>
                  <h2 className='text-sm font-bold text-gray-900 truncate'>
                    {enterprise?.name}
                  </h2>
                  <p className='text-xs text-gray-500 truncate'>
                    {application?.name}
                  </p>
                </div>
              </div>

              <button
                onClick={handleChangeApplication}
                className='w-full text-xs text-blue-600 hover:text-blue-700 font-medium'
              >
                Cambiar aplicación
              </button>
            </div>

            {/* Navegación de módulos */}
            <div className='flex-1 overflow-y-auto p-3'>
              <nav className='space-y-1'>
                {/* Inicio */}
                <button
                  onClick={() => navigate("/dashboard")}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    location.pathname === "/dashboard"
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Home className='w-5 h-5' />
                  <span className='text-sm font-medium'>Inicio</span>
                </button>

                {/* Módulos y submódulos */}
                {modules.map((module) => {
                  // Filtrar submódulos por permisos del usuario
                  const submodules = getFilteredSubmodulesForModule(module);
                  const isExpanded = expandedModules[module.id];

                  return (
                    <div key={module.id} className='space-y-1'>
                      {/* Módulo */}
                      <button
                        onClick={() => handleSelectModule(module)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                          workspace.module?.id === module.id
                            ? "bg-amber-50 text-amber-700"
                            : "text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        <DynamicIcon
                          name={module.icon || "Layers"}
                          className='w-5 h-5 shrink-0'
                        />
                        <span className='text-sm font-medium flex-1 text-left truncate'>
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
                      </button>

                      {/* Submódulos */}
                      <AnimatePresence>
                        {isExpanded && submodules.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className='pl-8 space-y-1 overflow-hidden'
                          >
                            {submodules.map((submodule) => (
                              <button
                                key={submodule.id}
                                onClick={() =>
                                  handleSelectSubmodule(module, submodule)
                                }
                                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                  workspace.submodule?.id === submodule.id
                                    ? "bg-cyan-50 text-cyan-700 font-medium"
                                    : "text-gray-600 hover:bg-gray-50"
                                }`}
                              >
                                <DynamicIcon
                                  name={submodule.icon || "FileText"}
                                  className='w-4 h-4 shrink-0'
                                />
                                <span className='truncate'>
                                  {submodule.name}
                                </span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Footer del sidebar */}
            <div className='p-3 border-t border-gray-200'>
              <button
                onClick={handleChangeEnterprise}
                className='w-full flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors text-sm'
              >
                <Building2 className='w-4 h-4' />
                <span>Cambiar empresa</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Contenido principal */}
      <div className='flex-1 flex flex-col min-w-0'>
        {/* Header */}
        <header className='bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm'>
          <div className='px-4 py-3'>
            <div className='flex items-center justify-between'>
              {/* Left: Toggle sidebar + Search */}
              <div className='flex items-center gap-3 flex-1'>
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
                >
                  {sidebarOpen ? (
                    <X className='w-5 h-5 text-gray-600' />
                  ) : (
                    <Menu className='w-5 h-5 text-gray-600' />
                  )}
                </button>

                {/* Breadcrumb */}
                <div className='hidden md:flex items-center gap-2 text-sm text-gray-600'>
                  <span className='font-medium text-gray-900'>
                    {application?.name}
                  </span>
                  {workspace.module && (
                    <>
                      <ChevronRight className='w-4 h-4' />
                      <span className='font-medium text-gray-900'>
                        {workspace.module.name}
                      </span>
                    </>
                  )}
                  {workspace.submodule && (
                    <>
                      <ChevronRight className='w-4 h-4' />
                      <span className='text-gray-600'>
                        {workspace.submodule.name}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Notifications + Profile */}
              <div className='flex items-center gap-3'>
                {/* Búsqueda */}
                <button className='hidden sm:flex p-2 hover:bg-gray-100 rounded-lg transition-colors'>
                  <Search className='w-5 h-5 text-gray-600' />
                </button>

                {/* Notificaciones */}
                <button className='relative p-2 hover:bg-gray-100 rounded-lg transition-colors'>
                  <Bell className='w-5 h-5 text-gray-600' />
                  {notifications > 0 && (
                    <span className='absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full' />
                  )}
                </button>

                {/* Configuración */}
                <button className='p-2 hover:bg-gray-100 rounded-lg transition-colors'>
                  <Settings className='w-5 h-5 text-gray-600' />
                </button>

                {/* Perfil */}
                <div className='flex items-center gap-2 pl-3 border-l border-gray-200'>
                  <div className='w-8 h-8 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold'>
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <button
                    onClick={handleLogout}
                    className='hidden sm:block p-2 hover:bg-gray-100 rounded-lg transition-colors'
                    title='Cerrar sesión'
                  >
                    <LogOut className='w-5 h-5 text-gray-600' />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Contenido */}
        <main className='flex-1 overflow-y-auto p-6'>
          {workspace.submodule ? (
            // Contenido del submódulo seleccionado
            <div>
              <div className='mb-6'>
                <h1 className='text-2xl font-bold text-gray-900 mb-2'>
                  {workspace.submodule.name}
                </h1>
                {workspace.submodule.description && (
                  <p className='text-gray-600'>
                    {workspace.submodule.description}
                  </p>
                )}
              </div>

              {/* Aquí se renderizaría el contenido del submódulo */}
              <div className='bg-white rounded-xl border border-gray-200 p-6'>
                <p className='text-gray-600 text-center py-12'>
                  Contenido del submódulo "{workspace.submodule.name}"
                </p>
              </div>
            </div>
          ) : workspace.module ? (
            // Vista del módulo (mostrar submódulos)
            <div>
              <div className='mb-6'>
                <h1 className='text-2xl font-bold text-gray-900 mb-2'>
                  {workspace.module.name}
                </h1>
                {workspace.module.description && (
                  <p className='text-gray-600'>
                    {workspace.module.description}
                  </p>
                )}
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {getFilteredSubmodulesForModule(workspace.module).map(
                  (submodule) => (
                    <motion.button
                      key={submodule.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() =>
                        handleSelectSubmodule(workspace.module, submodule)
                      }
                      className='bg-white border border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-lg transition-all text-left'
                    >
                      <div className='w-12 h-12 bg-linear-to-br from-cyan-500 to-cyan-600 rounded-lg flex items-center justify-center mb-4'>
                        <DynamicIcon
                          name={submodule.icon || "FileText"}
                          className='w-6 h-6 text-white'
                        />
                      </div>
                      <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                        {submodule.name}
                      </h3>
                      {submodule.description && (
                        <p className='text-sm text-gray-600 line-clamp-2'>
                          {submodule.description}
                        </p>
                      )}
                    </motion.button>
                  )
                )}
              </div>
            </div>
          ) : (
            // Vista de inicio (dashboard home)
            <div>
              <h1 className='text-2xl font-bold text-gray-900 mb-6'>
                ¡Bienvenido, {user?.name}!
              </h1>

              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                {modules.map((module, index) => {
                  const filteredSubmodules =
                    getFilteredSubmodulesForModule(module);
                  return (
                    <motion.button
                      key={module.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleSelectModule(module)}
                      className='bg-white border border-gray-200 rounded-xl p-6 hover:border-amber-300 hover:shadow-lg transition-all text-left'
                    >
                      <div className='w-14 h-14 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center mb-4'>
                        <DynamicIcon
                          name={module.icon || "Layers"}
                          className='w-7 h-7 text-white'
                        />
                      </div>
                      <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                        {module.name}
                      </h3>
                      {module.description && (
                        <p className='text-sm text-gray-600 mb-3 line-clamp-2'>
                          {module.description}
                        </p>
                      )}
                      <div className='flex items-center justify-between pt-3 border-t border-gray-100'>
                        <span className='text-xs text-gray-500'>
                          {filteredSubmodules.length} submódulos
                        </span>
                        <ChevronRight className='w-4 h-4 text-gray-400' />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Overlay para cerrar sidebar en móvil */}
      {sidebarOpen && (
        <div
          className='fixed inset-0 bg-black/20 z-20 lg:hidden'
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;

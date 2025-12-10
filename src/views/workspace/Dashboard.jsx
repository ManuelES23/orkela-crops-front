import React, { useState, useEffect } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { DynamicIcon } from "../../components/DynamicIcon";
import UserSidebar from "../../components/layout/UserSidebar";
import UserTopbar from "../../components/layout/UserTopbar";

/**
 * Dashboard Principal - Usuario Normal
 * Layout moderno con sidebar azul, header limpio y navegación de módulos/submódulos
 * Diseño basado en el panel de administración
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

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Para móviles
  const [expandedModules, setExpandedModules] = useState({});
  const [modules, setModules] = useState([]);
  const [notifications, setNotifications] = useState(3);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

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

  // Notificaciones simuladas
  const notificationsList = [
    {
      id: 1,
      title: "Nueva actualización disponible",
      time: "Hace 5 min",
      unread: true,
    },
    {
      id: 2,
      title: "Tarea completada exitosamente",
      time: "Hace 1 hora",
      unread: true,
    },
    {
      id: 3,
      title: "Recordatorio de revisión",
      time: "Hace 2 horas",
      unread: false,
    },
  ];

  return (
    <div className='flex h-screen bg-gray-50'>
      {/* Overlay para móviles */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className='fixed inset-0 bg-black/50 z-40 lg:hidden'
          />
        )}
      </AnimatePresence>

      {/* Sidebar Component */}
      <UserSidebar
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        enterprise={enterprise}
        application={application}
        modules={modules}
        workspace={workspace}
        expandedModules={expandedModules}
        handleSelectModule={handleSelectModule}
        handleSelectSubmodule={handleSelectSubmodule}
        getFilteredSubmodulesForModule={getFilteredSubmodulesForModule}
        handleChangeEnterprise={handleChangeEnterprise}
      />

      {/* Contenido principal */}
      <div className='flex-1 flex flex-col min-w-0 overflow-hidden'>
        {/* Topbar Component */}
        <UserTopbar
          setSidebarOpen={setSidebarOpen}
          enterprise={enterprise}
          application={application}
          user={user}
          notifications={notifications}
          notificationsList={notificationsList}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          showUserMenu={showUserMenu}
          setShowUserMenu={setShowUserMenu}
          handleLogout={handleLogout}
        />

        {/* Área de contenido */}
        <main className='flex-1 overflow-y-auto'>
          <div className='container mx-auto px-4 md:px-6 py-4 md:py-8'>
            {workspace.submodule ? (
              // Contenido del submódulo seleccionado
              <div className='space-y-6'>
                <div>
                  <h1 className='text-3xl font-bold text-gray-900'>
                    {workspace.submodule.name}
                  </h1>
                  {workspace.submodule.description && (
                    <p className='text-gray-600 mt-2'>
                      {workspace.submodule.description}
                    </p>
                  )}
                </div>

                {/* Placeholder del contenido del submódulo */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='bg-white rounded-xl shadow-sm border border-gray-200 p-8'
                >
                  <div className='text-center py-12'>
                    <div className='w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                      <DynamicIcon
                        name={workspace.submodule.icon || "FileText"}
                        className='w-8 h-8 text-blue-600'
                      />
                    </div>
                    <p className='text-gray-500'>
                      Contenido del submódulo "{workspace.submodule.name}"
                    </p>
                  </div>
                </motion.div>
              </div>
            ) : workspace.module ? (
              // Vista del módulo (mostrar submódulos como tarjetas)
              <div className='space-y-6'>
                <div>
                  <h1 className='text-3xl font-bold text-gray-900'>
                    {workspace.module.name}
                  </h1>
                  {workspace.module.description && (
                    <p className='text-gray-600 mt-2'>
                      {workspace.module.description}
                    </p>
                  )}
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                  {getFilteredSubmodulesForModule(workspace.module).map(
                    (submodule, index) => (
                      <motion.button
                        key={submodule.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -4, transition: { duration: 0.2 } }}
                        onClick={() =>
                          handleSelectSubmodule(workspace.module, submodule)
                        }
                        className='bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-blue-200 transition-all text-left group'
                      >
                        <div className='w-12 h-12 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/25'>
                          <DynamicIcon
                            name={submodule.icon || "FileText"}
                            className='w-6 h-6 text-white'
                          />
                        </div>
                        <h3 className='text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors'>
                          {submodule.name}
                        </h3>
                        {submodule.description && (
                          <p className='text-sm text-gray-600 line-clamp-2'>
                            {submodule.description}
                          </p>
                        )}
                        <div className='flex items-center gap-1 mt-4 text-blue-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity'>
                          <span>Acceder</span>
                          <ArrowUpRight className='w-4 h-4' />
                        </div>
                      </motion.button>
                    )
                  )}
                </div>
              </div>
            ) : (
              // Vista de inicio (dashboard home)
              <div className='space-y-6'>
                <div>
                  <h1 className='text-3xl font-bold text-gray-900'>
                    ¡Bienvenido, {user?.name}!
                  </h1>
                  <p className='text-gray-600 mt-2'>
                    Selecciona un módulo para comenzar a trabajar en{" "}
                    {application?.name}
                  </p>
                </div>

                {/* Grid de módulos estilo admin */}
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
                        whileHover={{ y: -4, transition: { duration: 0.2 } }}
                        onClick={() => handleSelectModule(module)}
                        className='bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-blue-200 transition-all text-left group'
                      >
                        <div className='flex items-start justify-between'>
                          <div className='flex-1'>
                            <div className='w-14 h-14 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/25'>
                              <DynamicIcon
                                name={module.icon || "Layers"}
                                className='w-7 h-7 text-white'
                              />
                            </div>
                            <h3 className='text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors'>
                              {module.name}
                            </h3>
                            {module.description && (
                              <p className='text-sm text-gray-600 line-clamp-2 mb-4'>
                                {module.description}
                              </p>
                            )}
                            <div className='flex items-center justify-between pt-4 border-t border-gray-100'>
                              <span className='text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full'>
                                {filteredSubmodules.length}{" "}
                                {filteredSubmodules.length === 1
                                  ? "submódulo"
                                  : "submódulos"}
                              </span>
                              <div className='flex items-center gap-1 text-blue-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity'>
                                <span>Ver</span>
                                <ArrowUpRight className='w-4 h-4' />
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

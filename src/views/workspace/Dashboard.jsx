import React, { useState, useEffect } from "react";
import { useNavigate, Outlet, useLocation, useParams } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { useTemporadaOA } from "../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../contexts/EmpaqueOAContext";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  DynamicIcon,
  LoadingScreen,
  UserSidebar,
  UserTopbar,
} from "../../components/sistema";
import { WelcomeScreen, ModuleLoader } from "../../components/workspace";
import { useWorkspaceNavigation } from "../../hooks/workspace";
import TemporadaSelectorOA from "../../components/splendidfarms/operacion-agricola/TemporadaSelectorOA";
import EmpaqueSelectorOA from "../../components/splendidfarms/operacion-agricola/EmpaqueSelectorOA";

/**
 * Dashboard Principal - Usuario Normal
 * Layout moderno con sidebar de marca, header limpio y navegación de módulos/submódulos
 * Diseño basado en el panel de administración
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { enterpriseSlug, applicationSlug, moduleSlug, submoduleSlug } =
    useParams();
  const { user, logout, loading: authLoading } = useAuth();
  const {
    enterprise,
    application,
    setModule,
    setSubmodule,
    setEnterprise,
    getAvailableModules,
    getAvailableSubmodules,
    getFilteredSubmodulesForModule,
    getAvailableApplications,
    getAvailableEnterprises,
    setApplication,
    workspace,
    permissionsLoading,
    enterpriseHierarchy,
    hierarchyLoading,
    userPermissions,
  } = useWorkspace();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Para móviles
  const [expandedModules, setExpandedModules] = useState({});
  const [modules, setModules] = useState([]);
  const [notifications, setNotifications] = useState(3);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Hook para manejar navegación con rutas dinámicas
  const { navigateToWorkspace, currentPath } = useWorkspaceNavigation();

  // Temporada OA - selector de temporada para Operación Agrícola
  const { temporadaActiva, tieneTemporada, limpiarTemporada } =
    useTemporadaOA();
  const { tieneEmpaque, limpiarEmpaque, empaqueActivo } = useEmpaqueOA();
  const isOperacionAgricola = application?.slug === "operacion-agricola";
  const isEmpaqueModule = isOperacionAgricola && moduleSlug === "empaque";

  // Limpiar temporada cuando se cambia de aplicación (fuera de OA)
  useEffect(() => {
    if (application && !isOperacionAgricola && tieneTemporada) {
      limpiarTemporada();
    }
    if (application && !isOperacionAgricola && tieneEmpaque) {
      limpiarEmpaque();
    }
  }, [application?.slug]);

  // Limpiar empaque cuando se sale del módulo empaque
  useEffect(() => {
    if (
      isOperacionAgricola &&
      moduleSlug &&
      moduleSlug !== "empaque" &&
      tieneEmpaque
    ) {
      limpiarEmpaque();
    }
  }, [moduleSlug]);

  // Verificar si ya se mostró el welcome screen en esta sesión
  const getWelcomeKey = () => {
    if (!enterprise?.id || !application?.id) return null;
    return `sentinel_welcome_${enterprise.id}_${application.id}`;
  };

  const [showWelcome, setShowWelcome] = useState(() => {
    const welcomeKey = getWelcomeKey();
    if (!welcomeKey) return false;
    // Solo mostrar si NO existe la clave en sessionStorage
    return !sessionStorage.getItem(welcomeKey);
  });

  // Guardar en sessionStorage cuando se completa el welcome
  const handleWelcomeComplete = () => {
    const welcomeKey = getWelcomeKey();
    if (welcomeKey) {
      sessionStorage.setItem(welcomeKey, "shown");
    }
    setShowWelcome(false);
  };

  // Redirigir si no hay empresa/aplicación seleccionada (solo después de cargar)
  useEffect(() => {
    // Esperar a que auth y permisos terminen de cargar
    if (authLoading || permissionsLoading) {
      return;
    }

    if (!enterprise) {
      navigate("/select-enterprise");
    } else if (!application) {
      navigate("/select-application");
    }
  }, [enterprise, application, navigate, authLoading, permissionsLoading]);

  // Cargar módulos disponibles
  useEffect(() => {
    // Esperar a que la jerarquía Y los permisos estén cargados
    if (
      application &&
      enterpriseHierarchy &&
      !hierarchyLoading &&
      userPermissions
    ) {
      const availableModules = getAvailableModules();
      console.log("Módulos disponibles:", availableModules);
      setModules(availableModules);

      // Sincronizar el módulo/submódulo desde la URL si existen
      if (moduleSlug && availableModules.length > 0) {
        const currentModule = availableModules.find(
          (m) => m.slug === moduleSlug,
        );
        if (currentModule) {
          // Si hay módulo en URL, establecerlo en el workspace
          if (workspace.module?.slug !== moduleSlug) {
            setModule(currentModule);
          }
          setExpandedModules({ [currentModule.id]: true });

          // Si también hay submódulo en URL, establecerlo
          if (submoduleSlug && currentModule.submodules) {
            const currentSubmodule = currentModule.submodules.find(
              (s) => s.slug === submoduleSlug,
            );
            if (
              currentSubmodule &&
              workspace.submodule?.slug !== submoduleSlug
            ) {
              setSubmodule(currentSubmodule);
            }
          }
        } else {
          setExpandedModules({});
        }
      } else {
        // Si no hay módulo en la URL (estamos en inicio), no expandir ninguno
        setExpandedModules({});
      }
    } else {
      console.log("Esperando datos:", {
        application: !!application,
        enterpriseHierarchy: !!enterpriseHierarchy,
        hierarchyLoading,
        userPermissions: !!userPermissions,
      });
    }
  }, [
    application,
    enterpriseHierarchy,
    hierarchyLoading,
    userPermissions,
    moduleSlug,
    submoduleSlug,
  ]);

  // Toggle módulo
  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  // Seleccionar módulo
  const handleSelectModule = (module) => {
    // Solo expandir el módulo seleccionado y colapsar todos los demás
    setExpandedModules({ [module.id]: true });

    // Navegar al módulo usando la ruta dinámica
    navigateToWorkspace({ module });
  };

  // Seleccionar submódulo
  const handleSelectSubmodule = (module, submodule) => {
    // Asegurar que el módulo padre esté expandido al seleccionar un submódulo
    setExpandedModules({ [module.id]: true });

    // Navegar al submódulo usando la ruta dinámica
    navigateToWorkspace({ module, submodule });
  };

  // Sincronizar expandedModules con la URL cuando cambie moduleSlug
  useEffect(() => {
    if (!moduleSlug) {
      // Si no hay módulo en la URL (estamos en inicio), colapsar todos
      setExpandedModules({});
    } else if (modules.length > 0) {
      // Si hay un módulo en la URL, expandir solo ese
      const currentModule = modules.find((m) => m.slug === moduleSlug);
      if (currentModule) {
        setExpandedModules({ [currentModule.id]: true });
      }
    }
  }, [moduleSlug, modules]);

  // Cerrar sesión
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Cambiar empresa
  const handleChangeEnterprise = () => {
    navigate("/select-enterprise");
  };

  // Cambiar aplicación (navegar a selector)
  const handleChangeApplicationPage = () => {
    navigate("/select-application");
  };

  // Cambiar a una aplicación específica directamente
  const handleSelectApplication = (app) => {
    if (app.id !== application?.id) {
      // Establecer la nueva aplicación en el contexto
      setApplication(app);
      // Navegar al dashboard de la nueva aplicación
      navigate(`/${enterprise.slug}/${app.slug}`);
    }
  };

  // Obtener aplicaciones y empresas disponibles (quick-switch del topbar)
  const availableApplications = getAvailableApplications();
  const availableEnterprises = getAvailableEnterprises();

  // Cambiar a una empresa distinta directamente desde el topbar — como no
  // sabemos a qué aplicación de la nueva empresa quiere entrar, se manda a
  // elegirla (mismo flujo que "Cambiar empresa" del sidebar).
  const handleSelectEnterprise = (ent) => {
    if (ent.id !== enterprise?.id) {
      setEnterprise(ent);
      navigate("/select-application");
    }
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
    },
  ];

  // Mostrar loading mientras se cargan auth y permisos
  if (authLoading || permissionsLoading) {
    return <LoadingScreen message='Cargando workspace...' />;
  }

  // Mostrar loading mientras se carga la jerarquía
  if (hierarchyLoading) {
    return <LoadingScreen message='Cargando módulos...' />;
  }

  return (
    <>
      {showWelcome ? (
        /* Pantalla de bienvenida */
        <WelcomeScreen
          show={showWelcome}
          onComplete={handleWelcomeComplete}
          enterprise={enterprise}
          application={application}
          user={user}
        />
      ) : (
        /* Dashboard principal */
        <div className='flex h-screen bg-gray-50 dark:bg-gray-900'>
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
              availableApplications={availableApplications}
              onChangeApplication={handleSelectApplication}
              availableEnterprises={availableEnterprises}
              onChangeEnterprise={handleSelectEnterprise}
              user={user}
              notifications={notifications}
              notificationsList={notificationsList}
              showNotifications={showNotifications}
              setShowNotifications={setShowNotifications}
              showUserMenu={showUserMenu}
              setShowUserMenu={setShowUserMenu}
              handleLogout={handleLogout}
              temporadaActiva={isOperacionAgricola ? temporadaActiva : null}
              onCambiarTemporada={
                isOperacionAgricola && tieneTemporada
                  ? limpiarTemporada
                  : undefined
              }
              empaqueActivo={isEmpaqueModule ? empaqueActivo : null}
              onCambiarEmpaque={
                isEmpaqueModule && tieneEmpaque ? limpiarEmpaque : undefined
              }
            />

            {/* Área de contenido */}
            <main className='flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900'>
              {workspace.submodule || workspace.module ? (
                // Cargar dinámicamente el módulo o submódulo usando ModuleLoader
                <ModuleLoader />
              ) : (
                // Vista de inicio (dashboard home) - Mostrar módulos disponibles
                <div className='container mx-auto px-4 md:px-6 py-4 md:py-8'>
                  <div className='space-y-6'>
                    <div>
                      <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                        ¡Bienvenido, {user?.name}!
                      </h1>
                      <p className='text-gray-600 dark:text-gray-400 mt-2'>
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
                            whileHover={{
                              y: -4,
                              transition: { duration: 0.2 },
                            }}
                            onClick={() => handleSelectModule(module)}
                            className='bg-white dark:bg-gray-800 rounded-[16px_16px_16px_6px] shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md hover:border-brand-200 dark:border-gray-700 dark:hover:border-brand-700 transition-all text-left group'
                          >
                            <div className='flex items-start justify-between'>
                              <div className='flex-1'>
                                <div className='w-14 h-14 bg-linear-to-br from-brand-500 to-brand-600 rounded-[10px_10px_10px_3px] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-brand-500/25'>
                                  <DynamicIcon
                                    name={module.icon || "Layers"}
                                    className='w-7 h-7 text-white'
                                  />
                                </div>
                                <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors'>
                                  {module.name}
                                </h3>
                                {module.description && (
                                  <p className='text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4'>
                                    {module.description}
                                  </p>
                                )}
                                <div className='flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700'>
                                  <span className='text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-full'>
                                    {filteredSubmodules.length}{" "}
                                    {filteredSubmodules.length === 1
                                      ? "submódulo"
                                      : "submódulos"}
                                  </span>
                                  <div className='flex items-center gap-1 text-brand-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity'>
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
                </div>
              )}
            </main>
          </div>
        </div>
      )}

      {/* Modal obligatorio de selección de temporada para Operación Agrícola */}
      {isOperacionAgricola && !tieneTemporada && <TemporadaSelectorOA />}

      {/* Modal obligatorio de selección de empaque cuando se entra al módulo */}
      {isEmpaqueModule && tieneTemporada && !tieneEmpaque && (
        <EmpaqueSelectorOA />
      )}
    </>
  );
};

export default Dashboard;

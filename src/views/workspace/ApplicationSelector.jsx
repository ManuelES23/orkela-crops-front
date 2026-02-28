import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspaceNavigation } from "../../hooks/workspace";
import { ChevronLeft, FolderKanban, Building2, LogOut } from "lucide-react";
import {
  LoadingScreen,
  SearchBar,
  Badge,
  Button,
} from "../../components/sistema";
import { ApplicationCard } from "../../components/workspace";

/**
 * Selector de Aplicación (Refactorizado)
 * Muestra las aplicaciones disponibles de la empresa seleccionada
 */
const ApplicationSelector = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { navigateToWorkspace } = useWorkspaceNavigation();
  const {
    enterprise,
    setApplication,
    getAvailableApplications,
    hierarchyLoading,
    enterpriseHierarchy,
  } = useWorkspace();

  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Redirigir si no hay empresa seleccionada
  useEffect(() => {
    if (!enterprise) {
      navigate("/select-enterprise");
    }
  }, [enterprise, navigate]);

  // Cargar aplicaciones disponibles
  useEffect(() => {
    if (enterprise && enterpriseHierarchy) {
      const availableApps = getAvailableApplications();
      setApplications(availableApps);
    }
  }, [enterprise, enterpriseHierarchy]);

  // Manejar selección de aplicación
  const handleSelectApplication = (application) => {
    setSelectedApplication(application);
    setApplication(application);
    setTimeout(() => {
      navigateToWorkspace({ enterprise, application });
    }, 300);
  };

  // Volver al selector de empresas
  const handleGoBack = () => {
    navigate("/select-enterprise");
  };

  // Cerrar sesión
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Filtrar aplicaciones por búsqueda
  const filteredApplications = applications.filter((app) =>
    app.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (hierarchyLoading) {
    return <LoadingScreen message='Cargando aplicaciones disponibles...' />;
  }

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Header unificado */}
      <div className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-10'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex items-center justify-between'>
            {/* Lado izquierdo: Logo SENTINEL + Breadcrumb empresa */}
            <div className='flex items-center gap-3'>
              {/* Logo SENTINEL */}
              <div className='flex items-center gap-3'>
                <div className='relative'>
                  <div className='w-10 h-10 sm:w-11 sm:h-11 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg overflow-visible'>
                    <img
                      src='/img/logos/icono-logo.blanco.png'
                      alt='Sentinel'
                      className='w-8 h-8 object-contain'
                      style={{ transform: "scale(2.6)" }}
                    />
                  </div>
                  <div className='absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm' />
                </div>
                <div className='hidden lg:block'>
                  <h1 className='text-lg sm:text-xl font-bold text-gray-900 dark:text-white tracking-tight'>
                    SENTINEL
                  </h1>
                  <p className='text-xs text-blue-600 font-medium'>
                    Sistema de Gestión
                  </p>
                </div>
              </div>

              {/* Separador */}
              <div className='h-8 w-px bg-gray-300 dark:bg-gray-600' />

              {/* Botón volver */}
              <button
                onClick={handleGoBack}
                className='flex items-center gap-2 px-3 py-2 hover:bg-blue-50 dark:hover:bg-gray-700 rounded-lg transition-all border border-gray-200 dark:border-gray-600 hover:border-blue-200 dark:border-gray-700 shadow-sm'
              >
                <ChevronLeft className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                <span className='hidden sm:inline text-sm font-semibold text-gray-700 dark:text-gray-300'>
                  Volver
                </span>
              </button>

              {/* Separador */}
              <div className='h-8 w-px bg-gray-300 dark:bg-gray-600 hidden md:block' />

              {/* Breadcrumb de empresa */}
              <div className='hidden md:flex items-center gap-3 px-4 py-2 bg-blue-50 dark:bg-gray-700 rounded-xl border border-blue-100 dark:border-gray-600'>
                <div className='w-10 h-10 rounded-lg flex items-center justify-center bg-white dark:bg-gray-600 shadow-md p-2'>
                  {enterprise?.logo ? (
                    <img
                      src={enterprise.logo}
                      alt={enterprise?.name}
                      className='w-full h-full object-contain'
                    />
                  ) : (
                    <Building2 className='w-5 h-5 text-blue-600' />
                  )}
                </div>
                <div>
                  <p className='text-xs text-blue-600 font-semibold'>
                    Empresa seleccionada
                  </p>
                  <p className='text-sm font-bold text-gray-900 dark:text-white'>
                    {enterprise?.name}
                  </p>
                </div>
              </div>
            </div>

            {/* Lado derecho: Usuario + Logout */}
            <div className='flex items-center gap-3'>
              <div className='flex items-center gap-3 px-4 py-2 bg-blue-50 dark:bg-gray-700 rounded-xl border border-blue-100 dark:border-gray-600'>
                <div className='w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-md'>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className='hidden md:block'>
                  <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                    {user?.name}
                  </p>
                  <p className='text-xs text-blue-600'>{user?.email}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className='p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all shadow-sm border border-gray-200 dark:border-gray-600 hover:border-red-200 dark:border-gray-700'
                title='Cerrar sesión'
              >
                <LogOut className='w-5 h-5' />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
        {/* Indicador de progreso y título */}
        <div className='mb-8'>
          <div className='flex items-center justify-center gap-2 mb-6'>
            <Badge variant='primary' size='md'>
              <FolderKanban className='w-3.5 h-3.5 mr-1' />
              Paso 2 de 2
            </Badge>
          </div>
          <div className='text-center mb-8'>
            <h2 className='text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2'>
              Selecciona una Aplicación
            </h2>
            <p className='text-base sm:text-lg text-gray-600 dark:text-gray-400'>
              Tienes acceso a{" "}
              <span className='font-semibold text-blue-600'>
                {applications.length}
              </span>{" "}
              {applications.length === 1 ? "aplicación" : "aplicaciones"} en{" "}
              <span className='font-semibold'>{enterprise?.name}</span>
            </p>
          </div>

          {/* Barra de búsqueda */}
          {applications.length > 3 && (
            <div className='max-w-xl mx-auto'>
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                onClear={() => setSearchTerm("")}
                placeholder='Buscar aplicación...'
              />
            </div>
          )}
        </div>

        {/* Lista de aplicaciones */}
        {filteredApplications.length === 0 ? (
          <div className='text-center py-20'>
            <div className='bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-sm border border-gray-100 dark:border-gray-700 max-w-md mx-auto'>
              <div className='w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                <FolderKanban className='w-10 h-10 text-blue-600' />
              </div>
              <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
                {searchTerm
                  ? "No se encontraron resultados"
                  : "Sin aplicaciones disponibles"}
              </h3>
              <p className='text-gray-500 dark:text-gray-400 mb-6'>
                {searchTerm
                  ? "Intenta con otro término de búsqueda"
                  : "Contacta al administrador para solicitar acceso"}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className='px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors'
                >
                  Limpiar búsqueda
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8'>
            {filteredApplications.map((application, index) => (
              <ApplicationCard
                key={application.id}
                application={application}
                onSelect={handleSelectApplication}
                isSelected={selectedApplication?.id === application.id}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationSelector;

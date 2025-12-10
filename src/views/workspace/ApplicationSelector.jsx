import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { ChevronLeft, FolderKanban, Building2 } from "lucide-react";
import {
  LoadingScreen,
  SearchBar,
  Badge,
  Button,
} from "../../components/common";
import { ApplicationCard } from "../../components/workspace";

/**
 * Selector de Aplicación (Refactorizado)
 * Muestra las aplicaciones disponibles de la empresa seleccionada
 */
const ApplicationSelector = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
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
      navigate("/dashboard");
    }, 300);
  };

  // Volver al selector de empresas
  const handleGoBack = () => {
    navigate("/select-enterprise");
  };

  // Filtrar aplicaciones por búsqueda
  const filteredApplications = applications.filter((app) =>
    app.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (hierarchyLoading) {
    return <LoadingScreen message='Cargando aplicaciones disponibles...' />;
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header con breadcrumb */}
      <div className='bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <button
                onClick={handleGoBack}
                className='flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors'
              >
                <ChevronLeft className='w-5 h-5 text-gray-600' />
                <span className='hidden sm:inline text-sm font-medium text-gray-700'>
                  Volver
                </span>
              </button>

              {/* Breadcrumb de empresa */}
              <div className='flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg'>
                <div
                  className='w-8 h-8 rounded-lg flex items-center justify-center shadow-sm'
                  style={{
                    background: enterprise?.primary_color
                      ? `linear-gradient(135deg, ${
                          enterprise.primary_color
                        } 0%, ${
                          enterprise.secondary_color || enterprise.primary_color
                        } 100%)`
                      : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  }}
                >
                  {enterprise?.logo ? (
                    <img
                      src={enterprise.logo}
                      alt={enterprise?.name}
                      className='w-5 h-5 object-contain'
                    />
                  ) : (
                    <Building2 className='w-4 h-4 text-white' />
                  )}
                </div>
                <div className='hidden sm:block'>
                  <p className='text-xs text-gray-500'>Empresa</p>
                  <p className='text-sm font-medium text-gray-900'>
                    {enterprise?.name}
                  </p>
                </div>
              </div>
            </div>

            <div className='w-8 h-8 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-md'>
              {user?.name?.charAt(0)?.toUpperCase()}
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
            <h2 className='text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2'>
              Selecciona una Aplicación
            </h2>
            <p className='text-base sm:text-lg text-gray-600'>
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
            <div className='bg-white rounded-2xl p-12 shadow-sm border border-gray-100 max-w-md mx-auto'>
              <div className='w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                <FolderKanban className='w-10 h-10 text-blue-600' />
              </div>
              <h3 className='text-xl font-semibold text-gray-900 mb-2'>
                {searchTerm
                  ? "No se encontraron resultados"
                  : "Sin aplicaciones disponibles"}
              </h3>
              <p className='text-gray-500 mb-6'>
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

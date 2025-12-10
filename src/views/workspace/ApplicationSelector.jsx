import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Loader2,
  Search,
  X,
  ChevronLeft,
  FolderKanban,
} from "lucide-react";
import { DynamicIcon } from "../../components/DynamicIcon";

/**
 * Selector de Aplicación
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
    // Navegar al dashboard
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
    return (
      <div className='min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50'>
        <div className='text-center'>
          <Loader2 className='w-12 h-12 text-blue-600 animate-spin mx-auto mb-4' />
          <p className='text-gray-600'>Cargando aplicaciones disponibles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50'>
      {/* Header */}
      <div className='bg-white border-b border-gray-200 shadow-sm'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <button
                onClick={handleGoBack}
                className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
                title='Volver'
              >
                <ChevronLeft className='w-5 h-5 text-gray-600' />
              </button>

              {/* Breadcrumb */}
              <div className='flex items-center gap-2'>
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
                <div>
                  <h1 className='text-sm font-medium text-gray-500'>
                    {enterprise?.name}
                  </h1>
                  <p className='text-xs text-gray-400'>
                    Selecciona una aplicación
                  </p>
                </div>
              </div>
            </div>

            <div className='flex items-center gap-2'>
              <div className='w-8 h-8 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold'>
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Título y búsqueda */}
        <div className='mb-8'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='text-center mb-6'
          >
            <h2 className='text-3xl font-bold text-gray-900 mb-2'>
              Selecciona una Aplicación
            </h2>
            <p className='text-gray-600'>
              Tienes acceso a {applications.length}{" "}
              {applications.length === 1 ? "aplicación" : "aplicaciones"} en{" "}
              {enterprise?.name}
            </p>
          </motion.div>

          {/* Barra de búsqueda */}
          {applications.length > 3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className='max-w-md mx-auto'
            >
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <input
                  type='text'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder='Buscar aplicación...'
                  className='w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
                  >
                    <X className='w-5 h-5' />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </div>

        {/* Lista de aplicaciones */}
        {filteredApplications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='text-center py-12'
          >
            <FolderKanban className='w-16 h-16 text-gray-300 mx-auto mb-4' />
            <p className='text-gray-500 text-lg'>
              {searchTerm
                ? "No se encontraron aplicaciones"
                : "No tienes acceso a ninguna aplicación"}
            </p>
            {!searchTerm && (
              <p className='text-gray-400 text-sm mt-2'>
                Contacta al administrador para solicitar acceso
              </p>
            )}
          </motion.div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
            <AnimatePresence>
              {filteredApplications.map((app, index) => (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  onClick={() => handleSelectApplication(app)}
                  className={`cursor-pointer bg-white rounded-xl border-2 p-6 transition-all duration-200 ${
                    selectedApplication?.id === app.id
                      ? "border-blue-500 shadow-xl"
                      : "border-gray-200 hover:border-blue-300 hover:shadow-lg"
                  }`}
                >
                  {/* Icono de la aplicación */}
                  <div className='flex items-start justify-between mb-4'>
                    <div className='w-14 h-14 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center'>
                      {app.icon ? (
                        <DynamicIcon
                          name={app.icon}
                          className='w-7 h-7 text-white'
                        />
                      ) : (
                        <FolderKanban className='w-7 h-7 text-white' />
                      )}
                    </div>

                    <ArrowRight className='w-5 h-5 text-gray-400 hover:text-blue-600 transition-colors' />
                  </div>

                  {/* Información */}
                  <h3 className='text-lg font-bold text-gray-900 mb-2'>
                    {app.name}
                  </h3>

                  {app.description && (
                    <p className='text-sm text-gray-600 line-clamp-2 mb-3'>
                      {app.description}
                    </p>
                  )}

                  {/* Footer del card */}
                  <div className='flex items-center justify-between pt-3 border-t border-gray-100'>
                    <span className='text-xs text-gray-500'>
                      {app.modules?.length || 0} módulos
                    </span>
                    <span className='px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full'>
                      Activo
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationSelector;

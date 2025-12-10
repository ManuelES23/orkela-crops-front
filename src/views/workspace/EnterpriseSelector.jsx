import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  ArrowRight,
  Loader2,
  Shield,
  LogOut,
  Search,
  X,
} from "lucide-react";
import { DynamicIcon } from "../../components/DynamicIcon";
import { enterprisesAPI } from "../../services/api";

/**
 * Selector de Empresa
 * Muestra las empresas a las que el usuario tiene acceso
 */
const EnterpriseSelector = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { setEnterprise, getAvailableEnterprises, permissionsLoading } =
    useWorkspace();

  const [enterprises, setEnterprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEnterprise, setSelectedEnterprise] = useState(null);

  // Cargar empresas disponibles cuando los permisos estén listos
  useEffect(() => {
    if (!permissionsLoading) {
      loadEnterprises();
    }
  }, [permissionsLoading]);

  const loadEnterprises = async () => {
    setLoading(true);
    try {
      // Obtener IDs de empresas a las que el usuario tiene acceso
      const availableEnterprises = getAvailableEnterprises();
      const enterpriseIds = availableEnterprises.map((e) => Number(e.id));

      if (enterpriseIds.length === 0) {
        setEnterprises([]);
        setLoading(false);
        return;
      }

      // Cargar información completa de las empresas
      const response = await enterprisesAPI.getAll();
      const allEnterprises = response.data || response;

      // Filtrar solo las empresas a las que tiene acceso
      const userEnterprises = allEnterprises.filter((e) =>
        enterpriseIds.includes(Number(e.id))
      );

      setEnterprises(userEnterprises);
    } catch (error) {
      console.error("Error loading enterprises:", error);
    } finally {
      setLoading(false);
    }
  };

  // Manejar selección de empresa
  const handleSelectEnterprise = (enterprise) => {
    setSelectedEnterprise(enterprise);
    setEnterprise(enterprise);
    // Navegar al selector de aplicaciones
    setTimeout(() => {
      navigate("/select-application");
    }, 300);
  };

  // Filtrar empresas por búsqueda
  const filteredEnterprises = enterprises.filter((enterprise) =>
    enterprise.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Cerrar sesión
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (loading || permissionsLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50'>
        <div className='text-center'>
          <Loader2 className='w-12 h-12 text-blue-600 animate-spin mx-auto mb-4' />
          <p className='text-gray-600'>Cargando empresas disponibles...</p>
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
              <div className='w-12 h-12 bg-linear-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center'>
                <Shield className='w-6 h-6 text-white' />
              </div>
              <div>
                <h1 className='text-xl font-bold text-gray-900'>
                  SENTINEL 3.0
                </h1>
                <p className='text-sm text-gray-500'>Selecciona tu empresa</p>
              </div>
            </div>

            <div className='flex items-center gap-4'>
              <div className='flex items-center gap-2'>
                <div className='w-10 h-10 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold'>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className='hidden sm:block'>
                  <p className='text-sm font-medium text-gray-900'>
                    {user?.name}
                  </p>
                  <p className='text-xs text-gray-500'>{user?.email}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className='p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all'
                title='Cerrar sesión'
              >
                <LogOut className='w-5 h-5' />
              </button>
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
              Selecciona una Empresa
            </h2>
            <p className='text-gray-600'>
              Tienes acceso a {enterprises.length}{" "}
              {enterprises.length === 1 ? "empresa" : "empresas"}
            </p>
          </motion.div>

          {/* Barra de búsqueda */}
          {enterprises.length > 3 && (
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
                  placeholder='Buscar empresa...'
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

        {/* Lista de empresas */}
        {filteredEnterprises.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='text-center py-12'
          >
            <Building2 className='w-16 h-16 text-gray-300 mx-auto mb-4' />
            <p className='text-gray-500 text-lg'>
              {searchTerm
                ? "No se encontraron empresas"
                : "No tienes acceso a ninguna empresa"}
            </p>
            {!searchTerm && (
              <p className='text-gray-400 text-sm mt-2'>
                Contacta al administrador para solicitar acceso
              </p>
            )}
          </motion.div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            <AnimatePresence>
              {filteredEnterprises.map((enterprise, index) => (
                <motion.div
                  key={enterprise.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  onClick={() => handleSelectEnterprise(enterprise)}
                  className={`cursor-pointer bg-white rounded-xl border-2 p-6 transition-all duration-200 ${
                    selectedEnterprise?.id === enterprise.id
                      ? "border-blue-500 shadow-xl"
                      : "border-gray-200 hover:border-blue-300 hover:shadow-lg"
                  }`}
                >
                  {/* Icono de la empresa */}
                  <div className='flex items-start justify-between mb-4'>
                    <div
                      className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                        enterprise.primary_color
                          ? ""
                          : "bg-linear-to-br from-blue-500 to-blue-600"
                      }`}
                      style={{
                        background: enterprise.primary_color
                          ? `linear-gradient(135deg, ${
                              enterprise.primary_color
                            } 0%, ${
                              enterprise.secondary_color ||
                              enterprise.primary_color
                            } 100%)`
                          : undefined,
                      }}
                    >
                      {enterprise.logo ? (
                        <img
                          src={enterprise.logo}
                          alt={enterprise.name}
                          className='w-10 h-10 object-contain'
                        />
                      ) : (
                        <DynamicIcon
                          name={enterprise.icon || "Building2"}
                          className='w-8 h-8 text-white'
                        />
                      )}
                    </div>

                    <ArrowRight className='w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors' />
                  </div>

                  {/* Información */}
                  <h3 className='text-lg font-bold text-gray-900 mb-2'>
                    {enterprise.name}
                  </h3>

                  {enterprise.description && (
                    <p className='text-sm text-gray-600 line-clamp-2 mb-3'>
                      {enterprise.description}
                    </p>
                  )}

                  {/* Footer del card */}
                  <div className='flex items-center justify-between pt-3 border-t border-gray-100'>
                    <span className='text-xs text-gray-500'>
                      {enterprise.slug}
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

        {/* Botón de volver (si es admin) */}
        {user?.role === "admin" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className='text-center mt-8'
          >
            <button
              onClick={() => navigate("/admin/dashboard")}
              className='text-blue-600 hover:text-blue-700 font-medium transition-colors'
            >
              ← Volver al panel de administración
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default EnterpriseSelector;

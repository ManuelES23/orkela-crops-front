import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { Building2 } from "lucide-react";
import { enterprisesAPI } from "../../services/api";
import { LoadingScreen, SearchBar, Badge } from "../../components/sistema";
import { SelectorHeader, EnterpriseCard } from "../../components/workspace";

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
    return <LoadingScreen message='Cargando empresas disponibles...' />;
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <SelectorHeader user={user} onLogout={handleLogout} />

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
        {/* Título de la página */}
        <div className='text-center mb-8'>
          <h1 className='text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2'>
            Selecciona tu Empresa
          </h1>
          <p className='text-sm sm:text-base text-gray-600'>
            Tienes acceso a {enterprises.length}{" "}
            {enterprises.length === 1 ? "empresa" : "empresas"}
          </p>
        </div>

        {/* Indicador de progreso */}
        <div className='flex items-center justify-center gap-2 mb-8'>
          <Badge variant='primary' size='md'>
            <Building2 className='w-3.5 h-3.5 mr-1' />
            Paso 1 de 2
          </Badge>
        </div>

        {/* Barra de búsqueda */}
        {enterprises.length > 3 && (
          <div className='max-w-xl mx-auto mb-8'>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              onClear={() => setSearchTerm("")}
              placeholder='Buscar empresa...'
            />
          </div>
        )}

        {/* Lista de empresas */}
        {filteredEnterprises.length === 0 ? (
          <div className='text-center py-20'>
            <div className='bg-white rounded-2xl p-12 shadow-sm border border-gray-100 max-w-md mx-auto'>
              <div className='w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                <Building2 className='w-10 h-10 text-gray-400' />
              </div>
              <h3 className='text-xl font-semibold text-gray-900 mb-2'>
                {searchTerm
                  ? "No se encontraron resultados"
                  : "Sin acceso a empresas"}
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
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'>
            {filteredEnterprises.map((enterprise, index) => (
              <EnterpriseCard
                key={enterprise.id}
                enterprise={enterprise}
                onSelect={handleSelectEnterprise}
                isSelected={selectedEnterprise?.id === enterprise.id}
                index={index}
              />
            ))}
          </div>
        )}

        {/* Botón de volver para admin */}
        {user?.role === "admin" && (
          <div className='text-center mt-8'>
            <button
              onClick={() => navigate("/admin/dashboard")}
              className='text-blue-600 hover:text-blue-700 font-medium transition-colors'
            >
              ← Volver al panel de administración
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnterpriseSelector;

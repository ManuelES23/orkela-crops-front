import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Search, FolderKanban } from "lucide-react";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspaceNavigation } from "../../hooks/workspace";
import { LoadingScreen, DynamicIcon } from "../../components/sistema";
import { StageTopBar } from "../../components/workspace";
import { stageGradient } from "../../utils";

/**
 * Selector de Aplicación — "Lanzador"
 * Sigue sobre el mismo degradado de color que la empresa elegida en el
 * paso anterior (continuidad de "Mirador"), pero en vez de tarjetas usa
 * iconos flotantes tipo launcher: sin caja/borde alrededor de cada opción,
 * solo ícono + etiqueta. Empresas = blob orgánico (vivo); aplicaciones =
 * ícono geométrico (herramienta) — la forma marca la diferencia de tipo.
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
  const prefersReducedMotion = useReducedMotion();

  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [entering, setEntering] = useState(null);

  useEffect(() => {
    if (!enterprise) {
      navigate("/select-enterprise");
    }
  }, [enterprise, navigate]);

  useEffect(() => {
    if (enterprise && enterpriseHierarchy) {
      setApplications(getAvailableApplications());
    }
  }, [enterprise, enterpriseHierarchy]);

  const handleSelectApplication = (application) => {
    if (application.isActive === false || entering) return;
    setEntering(application.id);
    setApplication(application);
    setTimeout(() => {
      navigateToWorkspace({ enterprise, application });
    }, 220);
  };

  const handleGoBack = () => navigate("/select-enterprise");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const filteredApplications = applications.filter((app) =>
    app.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const background = useMemo(
    () => stageGradient(enterprise?.color),
    [enterprise?.color],
  );

  if (hierarchyLoading) {
    return <LoadingScreen message='Cargando aplicaciones disponibles...' />;
  }

  return (
    <div
      className='min-h-screen flex flex-col'
      style={{ backgroundImage: background }}
    >
      <StageTopBar
        user={user}
        onLogout={handleLogout}
        onBack={handleGoBack}
        backLabel={enterprise?.name}
      />

      <main className='flex-1 flex flex-col items-center px-4 sm:px-6 py-8 sm:py-10'>
        <p className='text-white/70 text-xs sm:text-sm font-semibold tracking-wide uppercase mb-3'>
          Elige una aplicación
        </p>
        <h2 className='font-display text-2xl sm:text-3xl md:text-4xl font-medium text-white mb-2 text-center text-balance'>
          ¿Con qué vamos a trabajar hoy?
        </h2>
        <p className='text-white/75 text-sm sm:text-base mb-8 sm:mb-10 text-center'>
          {applications.length}{" "}
          {applications.length === 1 ? "aplicación" : "aplicaciones"} en{" "}
          <span className='font-semibold text-white'>{enterprise?.name}</span>
        </p>

        {applications.length > 6 && (
          <div className='w-full max-w-sm mb-10'>
            <div className='flex items-center gap-2.5 bg-white/12 border border-white/25 rounded-full px-4 py-2.5 focus-within:bg-white/18 transition-colors'>
              <Search className='w-4 h-4 text-white/60 shrink-0' />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder='Buscar aplicación…'
                className='bg-transparent outline-none text-sm text-white placeholder-white/50 w-full'
              />
            </div>
          </div>
        )}

        {filteredApplications.length === 0 ? (
          <div className='bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-10 max-w-md text-center'>
            <div className='w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-5'>
              <FolderKanban className='w-8 h-8 text-white' />
            </div>
            <h3 className='font-display text-xl text-white mb-2'>
              {searchTerm
                ? "Sin resultados"
                : "Sin aplicaciones disponibles"}
            </h3>
            <p className='text-white/75 text-sm mb-4'>
              {searchTerm
                ? "Intenta con otro término de búsqueda"
                : "Contacta al administrador para solicitar acceso"}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className='text-sm font-semibold text-white underline underline-offset-4 decoration-white/40'
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <div className='flex flex-wrap justify-center gap-x-8 gap-y-8 sm:gap-x-10 sm:gap-y-10 max-w-3xl'>
            {filteredApplications.map((application, i) => {
              const inactive = application.isActive === false;
              return (
                <motion.button
                  key={application.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.35 }}
                  onClick={() => handleSelectApplication(application)}
                  disabled={inactive || entering === application.id}
                  aria-disabled={inactive}
                  className={`group flex flex-col items-center gap-3 w-24 sm:w-28 ${
                    inactive ? "opacity-45 cursor-not-allowed" : ""
                  }`}
                >
                  <span
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/14 border border-white/25 backdrop-blur-sm flex items-center justify-center shadow-lg transition-all ${
                      inactive
                        ? ""
                        : "group-hover:bg-white/24 group-hover:-translate-y-1 group-hover:shadow-xl group-focus-visible:bg-white/24"
                    } group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-white group-focus-visible:outline-offset-2`}
                  >
                    {entering === application.id ? (
                      <span className='w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin' />
                    ) : (
                      <DynamicIcon
                        name={application.icon}
                        className='w-7 h-7 sm:w-9 sm:h-9 text-white'
                      />
                    )}
                  </span>
                  <span className='text-white text-xs sm:text-sm font-medium text-center leading-tight'>
                    {application.name}
                  </span>
                  {inactive && (
                    <span className='text-white/60 text-[11px]'>Inactiva</span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ApplicationSelector;

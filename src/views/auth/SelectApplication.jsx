import React from "react";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  LogOut,
  Loader2,
  Lock,
  Folder,
} from "lucide-react";
import { useAuth, useEnterpriseApplications } from "../../hooks";
import { brand } from "../../brand.config";

function SelectApplication() {
  const {
    user,
    currentEnterprise,
    hasApplicationAccess,
    setCurrentApplication,
    setCurrentEnterprise,
    logout,
  } = useAuth();

  const { applications, loading } = useEnterpriseApplications(
    currentEnterprise?.id
  );

  // Si no hay empresa seleccionada, redirigir a selección de empresa
  if (!currentEnterprise) {
    return <Navigate to='/select-enterprise' replace />;
  }

  const handleApplicationSelect = (application) => {
    setCurrentApplication(application);
  };

  const handleLogout = () => {
    logout();
  };

  const goBackToEnterprises = () => {
    // Limpiar empresa actual para volver a la selección
    setCurrentEnterprise(null);
  };

  return (
    <div className='min-h-screen bg-linear-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden'>
      {/* Animated background */}
      <div className='absolute inset-0 overflow-hidden'>
        <motion.div
          className='absolute -top-40 -right-40 w-96 h-96 bg-brand-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20'
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className='absolute -bottom-40 -left-40 w-96 h-96 bg-brand-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20'
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.25, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />
      </div>

      <motion.div
        className='max-w-6xl w-full space-y-8 relative z-10'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className='text-center'>
          <motion.div
            className='mx-auto h-24 w-24 bg-white/20 backdrop-blur-lg rounded-[24px_24px_24px_8px] flex items-center justify-center shadow-2xl border border-white/30'
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <img src={brand.logoUrl} alt={brand.name} className='w-12 h-12 object-contain' />
          </motion.div>
          <motion.h2
            className='font-display mt-8 text-4xl font-semibold text-white tracking-tight drop-shadow-lg'
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Selecciona tu aplicación
          </motion.h2>
          <motion.div
            className='mt-4 inline-flex items-center justify-center space-x-3 bg-white/15 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20'
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            {currentEnterprise.logo ? (
              <img
                src={currentEnterprise.logo}
                alt={currentEnterprise.name}
                className='w-6 h-6 object-cover rounded-full border border-white/30'
              />
            ) : (
              <span
                className='w-3 h-3 rounded-full shadow-lg animate-pulse'
                style={{ backgroundColor: currentEnterprise.color }}
              ></span>
            )}
            <p className='text-sm text-white font-semibold'>
              {currentEnterprise.name}
            </p>
            <span className='text-white/50'>•</span>
            <p className='text-sm text-white/80'>{user?.name}</p>
          </motion.div>
        </div>

        <motion.div
          className='bg-white/15 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8'
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {loading ? (
              <motion.div
                className='col-span-full text-center py-12'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Loader2 className='animate-spin h-16 w-16 text-white mx-auto' />
                <p className='mt-6 text-white font-medium text-lg'>
                  Cargando aplicaciones...
                </p>
              </motion.div>
            ) : applications.length > 0 ? (
              applications.map((application, index) => {
                const hasAccess = hasApplicationAccess(
                  currentEnterprise.id,
                  application.id
                );

                return (
                  <motion.div
                    key={application.id}
                    className={`
                      rounded-[16px_16px_16px_6px] p-6 group
                      ${
                        hasAccess
                          ? "bg-white/20 backdrop-blur-sm border-2 border-white/30 hover:bg-white/25 hover:border-brand-300 cursor-pointer"
                          : "bg-white/5 backdrop-blur-sm border-2 border-white/10 cursor-not-allowed opacity-40"
                      }
                    `}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={
                      hasAccess
                        ? {
                            scale: 1.05,
                            boxShadow:
                              "0 20px 25px -5px rgba(89, 180, 95, 0.35)",
                          }
                        : {}
                    }
                  >
                    <div className='text-center'>
                      <motion.div
                        className='text-6xl mb-4'
                        whileHover={hasAccess ? { scale: 1.2, rotate: 5 } : {}}
                      >
                        {application.icon}
                      </motion.div>
                      <h3 className='text-xl font-bold text-white mb-2'>
                        {application.name}
                      </h3>
                      <p className='text-sm text-white/80 mb-5 line-clamp-2 min-h-10'>
                        {application.description}
                      </p>

                      {hasAccess ? (
                        <Link
                          to={application.path}
                          onClick={() => handleApplicationSelect(application)}
                        >
                          <motion.button
                            className='w-full flex items-center justify-center px-4 py-2.5 border-2 border-brand-400/50 text-sm font-bold rounded-xl text-white bg-brand-600/70 hover:bg-brand-500 hover:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-300 transition-all duration-200'
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            Acceder
                            <ArrowRight className='ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform' />
                          </motion.button>
                        </Link>
                      ) : (
                        <div className='text-center py-2.5 text-sm text-white/40 font-semibold flex items-center justify-center'>
                          <Lock className='w-4 h-4 mr-2' />
                          Sin acceso
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <motion.div
                className='col-span-full text-center py-12'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Folder className='w-16 h-16 text-white/50 mx-auto mb-4' />
                <p className='text-white/70 text-lg'>
                  No hay aplicaciones disponibles para esta empresa
                </p>
              </motion.div>
            )}
          </div>

          {/* Navegación */}
          <div className='mt-8 pt-6 border-t border-white/20 flex flex-col sm:flex-row gap-4 justify-between'>
            <Link to='/select-enterprise' onClick={goBackToEnterprises}>
              <motion.button
                className='w-full flex items-center justify-center px-6 py-3 border-2 border-white/30 rounded-xl text-sm font-bold text-white bg-white/10 hover:bg-white/20 hover:border-white/50 focus:outline-none focus:ring-2 focus:ring-brand-300 transition-all duration-200 group'
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ArrowLeft className='mr-2 w-5 h-5 group-hover:-translate-x-1 transition-transform' />
                Cambiar empresa
              </motion.button>
            </Link>

            <motion.button
              onClick={handleLogout}
              className='flex items-center justify-center px-6 py-3 border-2 border-white/30 rounded-xl text-sm font-bold text-white bg-white/10 hover:bg-white/20 hover:border-white/50 focus:outline-none focus:ring-2 focus:ring-brand-300 transition-all duration-200 group'
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <LogOut className='mr-2 w-5 h-5' />
              Cerrar sesión
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default SelectApplication;

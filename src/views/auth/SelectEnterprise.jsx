import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Building2,
  ArrowRight,
  LogOut,
  Loader2,
  Lock,
} from "lucide-react";
import { useAuth, useEnterprises } from "../../hooks";
import { brand } from "../../brand.config";

function SelectEnterprise() {
  const { user, hasEnterpriseAccess, setCurrentEnterprise, logout } = useAuth();
  const { enterprises, loading } = useEnterprises();

  const handleEnterpriseSelect = (enterprise) => {
    setCurrentEnterprise(enterprise);
  };

  const handleLogout = () => {
    logout();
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
        className='max-w-5xl w-full space-y-8 relative z-10'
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
            Selecciona tu empresa
          </motion.h2>
          <motion.p
            className='mt-3 text-base text-white/90 font-medium'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Bienvenido, <span className='font-bold'>{user?.name}</span>. Elige
            la empresa a la que deseas acceder.
          </motion.p>
        </div>

        <motion.div
          className='bg-white/15 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8'
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            {loading ? (
              <motion.div
                className='col-span-full text-center py-12'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Loader2 className='animate-spin h-16 w-16 text-white mx-auto' />
                <p className='mt-6 text-white font-medium text-lg'>
                  Cargando empresas...
                </p>
              </motion.div>
            ) : (
              enterprises.map((enterprise) => {
                const hasAccess = hasEnterpriseAccess(enterprise.slug);

                return (
                  <motion.div
                    key={enterprise.id}
                    className={`
                      relative rounded-[16px_16px_16px_6px] p-6 group
                      ${
                        hasAccess
                          ? "bg-white/20 backdrop-blur-sm border-2 border-white/30 hover:bg-white/25 hover:border-brand-300 cursor-pointer"
                          : "bg-white/5 backdrop-blur-sm border-2 border-white/10 cursor-not-allowed opacity-40"
                      }
                    `}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={
                      hasAccess
                        ? {
                            scale: 1.03,
                            boxShadow:
                              "0 20px 25px -5px rgba(89, 180, 95, 0.35)",
                          }
                        : {}
                    }
                  >
                    {/* Indicador de color de empresa con gradiente */}
                    <div
                      className='absolute top-0 left-0 w-full h-1.5 rounded-t-[16px]'
                      style={{
                        background: `linear-gradient(90deg, ${enterprise.color}, ${enterprise.color}dd)`,
                      }}
                    ></div>

                    <div className='pt-3'>
                      <div className='flex items-center space-x-3 mb-3'>
                        {enterprise.logo ? (
                          <img
                            src={enterprise.logo}
                            alt={enterprise.name}
                            className='w-10 h-10 object-cover rounded-lg border-2 border-white/30'
                          />
                        ) : (
                          <Building2 className='w-6 h-6 text-white' />
                        )}
                        <h3 className='text-xl font-bold text-white'>
                          {enterprise.name}
                        </h3>
                      </div>
                      <p className='text-sm text-white/80 mb-5 line-clamp-2'>
                        {enterprise.description}
                      </p>

                      {hasAccess ? (
                        <Link
                          to='/select-application'
                          onClick={() => handleEnterpriseSelect(enterprise)}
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
            )}
          </div>

          {/* Botón de logout */}
          <div className='mt-8 pt-6 border-t border-white/20'>
            <motion.button
              onClick={handleLogout}
              className='w-full flex justify-center items-center py-3 px-4 border-2 border-white/30 rounded-xl text-sm font-bold text-white bg-white/10 hover:bg-white/20 hover:border-white/50 focus:outline-none focus:ring-2 focus:ring-brand-300 transition-all duration-200 group'
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <LogOut className='mr-2 w-5 h-5 group-hover:-translate-x-1 transition-transform' />
              Cerrar sesión
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default SelectEnterprise;

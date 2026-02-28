import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, Shield } from "lucide-react";

/**
 * Pantalla de bienvenida con animación
 * Aparece durante 5 segundos al entrar al dashboard
 */
const WelcomeScreen = ({ show, onComplete, enterprise, application, user }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (show) {
      // Animar el progreso de 0 a 100% en 5 segundos
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 2; // 100 / 50 pasos = 2% por paso
        });
      }, 100); // 5000ms / 50 pasos = 100ms por paso

      // Llamar a onComplete después de 5 segundos
      const timeout = setTimeout(() => {
        onComplete();
      }, 5000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.5 }}
          className='fixed inset-0 z-9999 flex items-center justify-center bg-linear-to-br from-blue-600 via-blue-700 to-blue-900'
        >
          {/* Partículas de fondo animadas */}
          <div className='absolute inset-0 overflow-hidden'>
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  opacity: 0,
                  scale: 0,
                  x: Math.random() * window.innerWidth,
                  y: Math.random() * window.innerHeight,
                }}
                animate={{
                  opacity: [0, 0.6, 0],
                  scale: [0, 1, 0],
                  y: [
                    Math.random() * window.innerHeight,
                    Math.random() * window.innerHeight - 200,
                  ],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
                className='absolute w-2 h-2 bg-white dark:bg-gray-800 rounded-full'
              />
            ))}
          </div>

          {/* Contenido principal */}
          <div className='relative z-10 text-center px-4 sm:px-6 max-w-2xl'>
            {/* Logo animado */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 20,
                delay: 0.2,
              }}
              className='flex justify-center mb-8'
            >
              <div className='relative'>
                <div className='w-24 h-24 sm:w-28 sm:h-28 bg-white dark:bg-gray-800 rounded-3xl flex items-center justify-center shadow-2xl overflow-visible'>
                  <img
                    src='/img/logos/icono-logo.blanco.png'
                    alt='Sentinel'
                    className='w-16 h-16 object-contain'
                    style={{
                      transform: "scale(4.2)",
                      filter:
                        "brightness(0) saturate(100%) invert(32%) sepia(93%) saturate(1754%) hue-rotate(213deg) brightness(95%) contrast(93%)",
                    }}
                  />
                </div>
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className='absolute -top-2 -right-2'
                >
                  <Sparkles className='w-8 h-8 text-yellow-300' />
                </motion.div>
              </div>
            </motion.div>

            {/* Texto de bienvenida */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <h1 className='text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4'>
                ¡Bienvenido a SENTINEL!
              </h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className='text-lg sm:text-xl text-blue-100 mb-8'
              >
                Estamos preparando tu información, espera unos segundos...
              </motion.p>

              {/* Información del usuario */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                className='flex flex-col sm:flex-row items-center justify-center gap-4 mb-10'
              >
                <div className='flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20'>
                  <div className='w-10 h-10 bg-white dark:bg-gray-800 rounded-lg flex items-center justify-center'>
                    {enterprise?.logo ? (
                      <img
                        src={enterprise.logo}
                        alt={enterprise.name}
                        className='w-8 h-8 object-contain'
                      />
                    ) : (
                      <Shield className='w-6 h-6 text-blue-600' />
                    )}
                  </div>
                  <div className='text-left'>
                    <p className='text-xs text-blue-200 font-medium'>Empresa</p>
                    <p className='text-sm font-bold text-white'>
                      {enterprise?.name}
                    </p>
                  </div>
                </div>

                <div className='flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20'>
                  <div className='text-left'>
                    <p className='text-xs text-blue-200 font-medium'>
                      Aplicación
                    </p>
                    <p className='text-sm font-bold text-white'>
                      {application?.name}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Barra de progreso */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.5 }}
              className='relative'
            >
              <div className='w-full max-w-md mx-auto h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm'>
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                  className='h-full bg-linear-to-r from-white via-blue-100 to-white rounded-full shadow-lg'
                />
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8 }}
                className='text-sm text-blue-100 mt-4 flex items-center justify-center gap-2'
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Loader2 className='w-4 h-4' />
                </motion.div>
                <span>Cargando workspace...</span>
              </motion.div>
            </motion.div>

            {/* Mensaje adicional */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
              className='text-sm text-blue-200 mt-8'
            >
              Hola,{" "}
              <span className='font-semibold text-white'>{user?.name}</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeScreen;

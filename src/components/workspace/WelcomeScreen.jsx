import React, { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { brand } from "../../brand.config";

// Meta de diseño para toda "cortina" del flujo (ver LoadingScreen): fluida,
// nunca más de 3s. Aquí el dato ya está listo cuando esto se monta (Dashboard
// solo la muestra después de que hierarchyLoading termina) — es un momento de
// marca, no una espera real, así que no necesita sincronizarse con datos.
const WELCOME_DURATION_MS = 2400;
const WELCOME_DURATION_S = WELCOME_DURATION_MS / 1000;
const SEED_COUNT = 6;
// Cada "semilla" se enciende en secuencia y la última coincide exactamente
// con onComplete — reemplaza la barra de progreso genérica por una lectura
// literal de "sembrando" que sí comunica avance real.
const SEEDS_START_S = 0.9;
const SEED_STEP_S = (WELCOME_DURATION_S - SEEDS_START_S) / SEED_COUNT;

// Brote de dos hojas — mismo trazo para el acento que "crece" junto al logo
// y (a menor tamaño, relleno) para el ícono de carga inferior. Un solo dibujo
// reutilizado en dos tratamientos en vez de dos íconos distintos.
const Sprout = ({ className, filled = false, drawn = false, delay = 0 }) => {
  const shared = filled
    ? { fill: "currentColor", stroke: "none" }
    : { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" };
  const Path = drawn ? motion.path : "path";
  const drawProps = (extraDelay, duration) =>
    drawn
      ? {
          initial: { pathLength: 0 },
          animate: { pathLength: 1 },
          transition: { duration, delay: delay + extraDelay, ease: "easeInOut" },
        }
      : {};
  return (
    <svg viewBox='0 0 48 48' className={className} aria-hidden='true' {...shared}>
      <Path d='M24 40 C24 28 24 20 24 8' {...drawProps(0, 0.5)} />
      <Path d='M24 22c0-8 8-12 14-12 0 8-6 14-14 12z' {...drawProps(0.35, 0.45)} />
      <Path d='M24 30c0-7-7-10-13-10 0 7 6 13 13 10z' {...drawProps(0.5, 0.45)} />
    </svg>
  );
};

/**
 * Pantalla de bienvenida con animación — momento de marca breve al entrar
 * a una aplicación (los módulos/submódulos/sidebar ya están cargados).
 * Dirección "Campo Vivo": surcos de campo de fondo, un brote que se dibuja
 * trazo a trazo y el progreso se lee como semillas que se van sembrando.
 */
const WelcomeScreen = ({ show, onComplete, enterprise, application, user }) => {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!show) return;
    const timeout = setTimeout(onComplete, WELCOME_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: shouldReduceMotion ? 0.15 : 0.4 }}
          role='status'
          aria-live='polite'
          className='fixed inset-0 z-9999 flex items-center justify-center bg-linear-to-b from-brand-800 via-brand-900 to-[#1c2416] overflow-hidden'
        >
          {/* Surcos de campo — líneas verticales desplazándose lentamente,
              referencia directa a "Crops" sin ser literal. Desactivado con
              reduced motion (queda el patrón estático). */}
          <motion.div
            aria-hidden='true'
            className='absolute inset-0 opacity-40'
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 40px)",
            }}
            animate={shouldReduceMotion ? {} : { backgroundPositionX: [0, 40] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          />

          {/* Resplandor cálido de horizonte — contraste ámbar sobre el verde
              de marca, como amanecer sobre un campo. */}
          <motion.div
            aria-hidden='true'
            className='absolute inset-x-0 -bottom-1/4 h-2/3'
            style={{
              background:
                "radial-gradient(60% 100% at 50% 100%, rgba(245,178,63,0.35), transparent 70%)",
            }}
            animate={shouldReduceMotion ? { opacity: 0.85 } : { opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Contenido principal */}
          <div className='relative z-10 text-center px-4 sm:px-6 max-w-2xl'>
            {/* Logo — marca oficial, entra creciendo desde abajo (sin giro,
                para que la metáfora sea "crecer", no "girar"). */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: 20 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.2 }
                  : { type: "spring", stiffness: 200, damping: 18, delay: 0.1 }
              }
              className='flex justify-center mb-8'
            >
              <div className='relative'>
                <div className='flex items-center justify-center'>
                  <img
                    src={brand.logoLightUrl}
                    alt={brand.name}
                    className='w-44 sm:w-52 lg:w-64 h-auto object-contain drop-shadow-2xl'
                  />
                </div>
                <Sprout
                  drawn={!shouldReduceMotion}
                  delay={0.5}
                  className='absolute -top-2 -right-2 w-8 h-8 text-amber-300'
                />
              </div>
            </motion.div>

            {/* Texto de bienvenida */}
            <motion.div
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: shouldReduceMotion ? 0.1 : 0.25, duration: 0.4 }}
            >
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: shouldReduceMotion ? 0.15 : 0.35 }}
                className='text-lg sm:text-xl text-white/85 mb-8'
              >
                Cultivando tu espacio de trabajo…
              </motion.p>

              {/* Información del usuario */}
              <motion.div
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: shouldReduceMotion ? 0.2 : 0.55 }}
                className='flex flex-col sm:flex-row items-center justify-center gap-4 mb-10'
              >
                <div className='flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-md rounded-full border border-amber-200/25'>
                  <div className='w-10 h-10 bg-white dark:bg-gray-800 rounded-lg flex items-center justify-center'>
                    {enterprise?.logo ? (
                      <img
                        src={enterprise.logo}
                        alt={enterprise.name}
                        className='w-8 h-8 object-contain'
                      />
                    ) : (
                      <Sprout filled className='w-6 h-6 text-brand-600' />
                    )}
                  </div>
                  <div className='text-left'>
                    <p className='text-xs text-white/65 font-medium'>Empresa</p>
                    <p className='text-sm font-bold text-white'>
                      {enterprise?.name}
                    </p>
                  </div>
                </div>

                <div className='flex items-center gap-3 px-5 py-3 bg-white/10 backdrop-blur-md rounded-full border border-amber-200/25'>
                  <div className='text-left'>
                    <p className='text-xs text-white/65 font-medium'>
                      Aplicación
                    </p>
                    <p className='text-sm font-bold text-white'>
                      {application?.name}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Semillas — su avance es la coreografía real de la cortina: la
                última se enciende justo cuando onComplete se dispara. */}
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: shouldReduceMotion ? 0.25 : 0.7 }}
              className='relative'
            >
              <div
                className='flex items-center justify-center gap-3'
                role='progressbar'
                aria-valuemin={0}
                aria-valuemax={SEED_COUNT}
                aria-valuenow={shouldReduceMotion ? SEED_COUNT : undefined}
              >
                {Array.from({ length: SEED_COUNT }).map((_, i) => (
                  <motion.span
                    key={i}
                    aria-hidden='true'
                    className='w-2.5 h-2.5 rounded-full bg-amber-300'
                    initial={{ opacity: shouldReduceMotion ? 1 : 0.15, scale: shouldReduceMotion ? 1 : 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.3 }
                        : {
                            delay: SEEDS_START_S + SEED_STEP_S * (i + 1),
                            duration: 0.35,
                            type: "spring",
                            stiffness: 300,
                            damping: 15,
                          }
                    }
                  />
                ))}
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: shouldReduceMotion ? 0.3 : 0.9 }}
                className='text-sm text-white/85 mt-4 flex items-center justify-center gap-2'
              >
                {shouldReduceMotion ? (
                  <Sprout filled className='w-4 h-4' />
                ) : (
                  <motion.div
                    aria-hidden='true'
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                  >
                    <Sprout filled className='w-4 h-4' />
                  </motion.div>
                )}
                <span>Preparando la temporada…</span>
              </motion.div>
            </motion.div>

            {/* Mensaje adicional */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: shouldReduceMotion ? 0.35 : 1.2 }}
              className='text-sm text-white/65 mt-8'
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

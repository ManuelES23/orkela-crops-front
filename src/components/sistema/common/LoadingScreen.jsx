import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

// Mismo lenguaje de blob orgánico que EnterpriseMark (selector de empresa),
// pero con un morph mucho más rápido — aquí la forma debe leerse como
// "trabajando activamente", no como la respiración lenta de una insignia.
const SHAPE_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const SHAPE_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

const REASSURANCE_DELAY_MS = 3000;

/**
 * Pantalla de carga reutilizable ("cortina") — se muestra al entrar a una
 * empresa/aplicación mientras se resuelve la jerarquía/workspace.
 *
 * El límite de 3s es una meta de diseño, no un corte forzado: en el caso
 * normal la cortina desaparece apenas los datos están listos (casi siempre
 * muy por debajo de 3s). Si la carga real se alarga, no se congela ni
 * desaparece mostrando una vista a medio cargar — a los 3s el mensaje
 * cruza a un aviso de que sigue trabajando.
 */
const LoadingScreen = ({ message = "Cargando...", className = "" }) => {
  const shouldReduceMotion = useReducedMotion();
  const [showReassurance, setShowReassurance] = useState(false);

  useEffect(() => {
    const timer = setTimeout(
      () => setShowReassurance(true),
      REASSURANCE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, []);

  const loopTransition = shouldReduceMotion
    ? undefined
    : { duration: 1.4, repeat: Infinity, ease: "easeInOut" };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: shouldReduceMotion ? 0.1 : 0.25 }}
      role='status'
      aria-live='polite'
      className={`min-h-dvh flex items-center justify-center bg-linear-to-br from-brand-50 via-brand-100 to-brand-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 ${className}`}
    >
      <div className='flex flex-col items-center text-center'>
        <div className='relative w-16 h-16 mb-5'>
          <motion.span
            aria-hidden='true'
            className='absolute inset-0 rounded-full'
            style={{
              background: "var(--color-brand-500)",
              opacity: 0.3,
              filter: "blur(10px)",
            }}
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.3, 1] }}
            transition={loopTransition}
          />
          <motion.span
            aria-hidden='true'
            className='absolute inset-0 bg-linear-to-br from-brand-500 to-brand-600 shadow-lg shadow-brand-500/30'
            initial={false}
            animate={
              shouldReduceMotion
                ? { borderRadius: SHAPE_A }
                : { borderRadius: [SHAPE_A, SHAPE_B, SHAPE_A] }
            }
            transition={loopTransition}
          />
        </div>

        <AnimatePresence mode='wait'>
          <motion.p
            key={showReassurance ? "reassurance" : "message"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className='text-sm font-medium text-gray-600 dark:text-gray-400'
          >
            {showReassurance
              ? "Esto está tardando más de lo normal, un momento…"
              : message}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;

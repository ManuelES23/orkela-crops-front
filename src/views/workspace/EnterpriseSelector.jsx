import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight, Building2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { LoadingScreen } from "../../components/sistema";
import { EnterpriseMark, StageTopBar } from "../../components/workspace";
import { stageGradient } from "../../utils";

/**
 * Selector de Empresa — "Mirador"
 * Una empresa protagonista a la vez, sobre un degradado de su propio color
 * (enterprise.color). El mismo color viaja a ApplicationSelector cuando se
 * entra, para que el cambio de contexto se sienta como continuidad espacial
 * en vez de una pantalla desconectada.
 *
 * Todas las empresas quedan siempre montadas (nada de AnimatePresence/exit):
 * cada una se transforma según su posición relativa al índice activo, vía
 * transición CSS (no framer-motion `animate`). Dos hallazgos durante el
 * desarrollo, ambos reproducibles solo bajo StrictMode de React 19 en dev
 * (no deberían afectar producción, pero no vale la pena depender de eso):
 * 1) AnimatePresence + exit variants nunca dispara el callback de "salida
 *    completa" — el estado avanza bien (confirmado con logging) pero el
 *    hijo anterior queda atascado en pantalla para siempre.
 * 2) `<motion.div animate={{...}}>` con los valores cambiando entre renders
 *    (no en el mount) tampoco aplicaba la transición — el estilo inline
 *    nunca se actualizaba. Por eso este carrusel usa `style` + transición
 *    CSS nativa en vez de framer-motion para el cambio de slide activo.
 */
const STAGE_OFFSET = 56;

const EnterpriseSelector = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { setEnterprise, getAvailableEnterprises, permissionsLoading } =
    useWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const [enterprises, setEnterprises] = useState([]);
  const [index, setIndex] = useState(0);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    if (!permissionsLoading) {
      setEnterprises(getAvailableEnterprises());
    }
  }, [permissionsLoading, getAvailableEnterprises]);

  const total = enterprises.length;
  const active = enterprises[index];

  const goTo = useCallback(
    (nextIndex) => {
      if (total === 0) return;
      setIndex((nextIndex + total) % total);
    },
    [total],
  );

  const handlePrev = useCallback(() => goTo(index - 1), [goTo, index]);
  const handleNext = useCallback(() => goTo(index + 1), [goTo, index]);

  const handleEnter = useCallback(
    (enterprise) => {
      if (!enterprise || entering) return;
      setEntering(true);
      setEnterprise(enterprise);
      setTimeout(() => navigate("/select-application"), 220);
    },
    [entering, navigate, setEnterprise],
  );

  // Navegación por teclado (← → y Enter)
  useEffect(() => {
    if (total <= 1 && !active) return;
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
      else if (e.key === "Enter" && active) handleEnter(active);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [total, active, handlePrev, handleNext, handleEnter]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const background = useMemo(
    () => stageGradient(active?.color),
    [active?.color],
  );

  if (permissionsLoading) {
    return <LoadingScreen message='Cargando empresas disponibles...' />;
  }

  if (total === 0) {
    return (
      <div
        className='min-h-screen flex flex-col'
        style={{ backgroundImage: stageGradient(null) }}
      >
        <StageTopBar user={user} onLogout={handleLogout} />
        <div className='flex-1 flex items-center justify-center px-6'>
          <div className='bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-10 max-w-md text-center'>
            <div className='w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-5'>
              <Building2 className='w-8 h-8 text-white' />
            </div>
            <h3 className='font-display text-2xl text-white mb-2'>
              Sin acceso a empresas
            </h3>
            <p className='text-white/75 text-sm'>
              Contacta al administrador para solicitar acceso.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const prev = enterprises[(index - 1 + total) % total];
  const next = enterprises[(index + 1) % total];

  return (
    <div
      className='min-h-screen flex flex-col transition-[background] duration-500'
      style={{ backgroundImage: background }}
    >
      <StageTopBar user={user} onLogout={handleLogout} />

      <main className='flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-6 relative overflow-hidden'>
        <p className='text-white/70 text-xs sm:text-sm font-semibold tracking-wide uppercase mb-6 sm:mb-8'>
          Selecciona tu empresa
          {total > 1 && (
            <span className='ml-2 text-white/50 normal-case font-medium'>
              · {index + 1} / {total}
            </span>
          )}
        </p>

        <div className='w-full max-w-3xl flex items-center justify-center gap-2 sm:gap-6 md:gap-10'>
          {total > 1 && (
            <button
              onClick={handlePrev}
              aria-label='Empresa anterior'
              className='w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 flex items-center justify-center text-white shrink-0 transition-colors'
            >
              <ChevronLeft className='w-5 h-5' />
            </button>
          )}

          {total > 1 && (
            <button
              onClick={handlePrev}
              className='hidden sm:block flex-1 max-w-[130px] text-center text-white/45 text-sm font-medium truncate hover:text-white/70 transition-colors'
            >
              {prev.name}
            </button>
          )}

          <div className='flex-[2] min-w-0 relative' style={{ minHeight: 260 }}>
            {enterprises.map((enterprise, i) => {
              const isActive = i === index;
              const offset = prefersReducedMotion ? 0 : (i - index) * STAGE_OFFSET;
              return (
                <div
                  key={enterprise.id}
                  style={{
                    opacity: isActive ? 1 : 0,
                    transform: `translateX(${offset}px)`,
                    transition: prefersReducedMotion
                      ? "opacity 150ms ease"
                      : "opacity 320ms ease, transform 420ms cubic-bezier(0.16,1,0.3,1)",
                  }}
                  inert={!isActive}
                  aria-hidden={!isActive}
                  className='text-center absolute inset-0 flex flex-col items-center justify-center'
                >
                  <EnterpriseMark
                    color={enterprise.color}
                    name={enterprise.name}
                    logoUrl={enterprise.logo}
                    seed={enterprise.id}
                    size='lg'
                    className='mx-auto mb-5'
                  />
                  <h2 className='font-display text-2xl sm:text-3xl md:text-4xl font-medium text-white mb-2 text-balance'>
                    {enterprise.name}
                  </h2>
                  {enterprise.description && (
                    <p className='text-white/80 text-sm sm:text-[15px] max-w-md mx-auto mb-6 leading-relaxed'>
                      {enterprise.description}
                    </p>
                  )}
                  <button
                    onClick={() => handleEnter(enterprise)}
                    disabled={entering}
                    className='inline-flex items-center gap-2 bg-white text-gray-900 font-semibold text-sm sm:text-base rounded-xl px-6 py-3 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:translate-y-0'
                  >
                    {entering ? "Entrando..." : "Entrar"}
                    <ArrowRight className='w-4 h-4 sm:w-5 sm:h-5' />
                  </button>
                </div>
              );
            })}
          </div>

          {total > 1 && (
            <button
              onClick={handleNext}
              className='hidden sm:block flex-1 max-w-[130px] text-center text-white/45 text-sm font-medium truncate hover:text-white/70 transition-colors'
            >
              {next.name}
            </button>
          )}

          {total > 1 && (
            <button
              onClick={handleNext}
              aria-label='Siguiente empresa'
              className='w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 flex items-center justify-center text-white shrink-0 transition-colors'
            >
              <ChevronRight className='w-5 h-5' />
            </button>
          )}
        </div>

        {total > 1 && (
          <div className='flex items-center gap-2 mt-8 sm:mt-10'>
            {enterprises.map((e, i) => (
              <button
                key={e.id}
                onClick={() => goTo(i)}
                aria-label={`Ir a ${e.name}`}
                aria-current={i === index}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-2 bg-white/35 hover:bg-white/55"
                }`}
              />
            ))}
          </div>
        )}

        {user?.role === "admin" && (
          <button
            onClick={() => navigate("/admin/dashboard")}
            className='mt-8 text-white/70 hover:text-white text-sm font-medium transition-colors underline underline-offset-4 decoration-white/30'
          >
            Volver al panel de administración
          </button>
        )}
      </main>
    </div>
  );
};

export default EnterpriseSelector;


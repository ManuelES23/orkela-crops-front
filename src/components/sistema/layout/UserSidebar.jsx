import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ChevronRight, ChevronLeft, Home, Building2 } from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";
import { useEmpaqueOA } from "../../../contexts/EmpaqueOAContext";
import { brand } from "../../../brand.config";

/**
 * Sidebar para usuarios normales — "Riel + panel".
 *
 * El riel angosto (72px) es siempre visible y solo cambia de módulo — mismo
 * ancho y mecánica de click que el rail del panel admin (ver
 * `views/layout/Sidebar.jsx`), para que quien usa ambos paneles reconozca el
 * gesto. Lo que colapsa/expande (`sidebarCollapsed`) ya no es el sidebar
 * entero: es el panel de submódulos, que vive pegado al riel y muestra el
 * contenido del módulo activo (`workspace.module`), no de un acordeón local.
 *
 * Antes, con el sidebar colapsado a íconos, los submódulos de un módulo
 * expandido quedaban completamente inaccesibles (el bloque que los renderiza
 * dependía de `!sidebarCollapsed`). Acá el riel nunca se oculta, así que
 * cambiar de módulo siempre funciona; solo el detalle de submódulos se puede
 * plegar.
 */
const Tooltip = ({ children }) => (
  <span
    aria-hidden='true'
    className='pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-brand-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/trigger:opacity-100'
  >
    {children}
  </span>
);

const railButton =
  "relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-900";
const railButtonIdle = "text-brand-200/80 hover:bg-white/10 hover:text-white";
const railButtonOn = "bg-white/15 text-white";

const ActiveMark = ({ prefersReducedMotion }) => (
  <motion.span
    aria-hidden='true'
    layoutId='user-rail-active-mark'
    className='absolute -left-2 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-amber-400'
    transition={
      prefersReducedMotion
        ? { duration: 0 }
        : { type: "spring", stiffness: 380, damping: 32 }
    }
  />
);

const PANEL_WIDTH = 240;

const UserSidebar = ({
  sidebarCollapsed,
  setSidebarCollapsed,
  sidebarOpen,
  setSidebarOpen,
  application,
  modules,
  workspace,
  handleSelectModule,
  handleSelectSubmodule,
  getFilteredSubmodulesForModule,
  handleChangeEnterprise,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { empaqueActivo } = useEmpaqueOA();

  const tieneHidrotermico =
    empaqueActivo?.usaHidrotermico === true ||
    empaqueActivo?.usa_hidrotermico === true ||
    empaqueActivo?.usaHidrotermico === 1 ||
    empaqueActivo?.usa_hidrotermico === 1 ||
    empaqueActivo?.usaHidrotermico === "1" ||
    empaqueActivo?.usa_hidrotermico === "1";

  // Filter lavado submodule based on entity usa_hidrotermico config
  const getSubmodules = (module) => {
    const subs = getFilteredSubmodulesForModule(module);
    if (module.slug === "empaque" && !tieneHidrotermico) {
      return subs.filter((s) => s.slug !== "lavado");
    }
    return subs;
  };

  const isHome = location.pathname === "/inicio" && !workspace.module;
  const activeModule = modules.find((m) => workspace.module?.id === m.id);
  const activeSubmodules = activeModule ? getSubmodules(activeModule) : [];
  const panelOpen = !sidebarCollapsed;

  return (
    <motion.aside
      initial={false}
      className={`flex h-screen z-50 lg:sticky top-0 fixed transition-transform duration-300 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Riel de módulos — nunca se oculta */}
      <div className='relative flex w-[72px] shrink-0 flex-col items-center bg-brand-900 py-4 shadow-2xl'>
        <div className='group/trigger relative mb-4'>
          <button
            onClick={() => navigate("/inicio")}
            aria-label={`${brand.name} — Inicio`}
            className='flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10 transition-colors hover:bg-white/15'
          >
            <img src={brand.logoUrl} alt='' className='h-6 w-6 object-contain' />
          </button>
          <Tooltip>{brand.name}</Tooltip>
        </div>

        {/* Botón cerrar en móvil — siempre presente, el riel nunca se pliega */}
        <button
          onClick={() => setSidebarOpen(false)}
          aria-label='Cerrar menú'
          className='lg:hidden absolute right-1.5 top-2 p-1 rounded-md text-brand-300 hover:bg-white/10 hover:text-white transition-colors'
        >
          <X className='w-4 h-4' />
        </button>

        <nav
          className='flex flex-1 flex-col items-center gap-1.5 overflow-y-auto overflow-x-hidden px-2.5 py-1'
          aria-label='Módulos'
        >
          <div className='group/trigger relative flex w-full justify-center'>
            <button
              onClick={() => navigate("/inicio")}
              aria-label='Inicio'
              className={`${railButton} ${isHome ? railButtonOn : railButtonIdle}`}
            >
              {isHome && <ActiveMark prefersReducedMotion={prefersReducedMotion} />}
              <Home className='w-[19px] h-[19px]' />
            </button>
            <Tooltip>Inicio</Tooltip>
          </div>

          {modules.map((module) => {
            const isActive = workspace.module?.id === module.id;
            return (
              <div key={module.id} className='group/trigger relative flex w-full justify-center'>
                <button
                  onClick={() => handleSelectModule(module)}
                  aria-label={module.name}
                  aria-pressed={isActive}
                  className={`${railButton} ${isActive ? railButtonOn : railButtonIdle}`}
                >
                  {isActive && <ActiveMark prefersReducedMotion={prefersReducedMotion} />}
                  <DynamicIcon
                    name={module.icon || "Layers"}
                    className='w-[19px] h-[19px]'
                  />
                </button>
                <Tooltip>{module.name}</Tooltip>
              </div>
            );
          })}
        </nav>

        <div className='group/trigger relative mt-2'>
          <button
            onClick={handleChangeEnterprise}
            aria-label='Cambiar empresa'
            className={`${railButton} h-10 w-10 ${railButtonIdle}`}
          >
            <Building2 className='w-[18px] h-[18px]' />
          </button>
          <Tooltip>Cambiar empresa</Tooltip>
        </div>

        {/* Plegar/mostrar panel de submódulos — solo escritorio */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={panelOpen ? "Ocultar submódulos" : "Mostrar submódulos"}
          aria-expanded={panelOpen}
          className='hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-brand-600 hover:bg-brand-500 rounded-full items-center justify-center shadow-lg border-2 border-white transition-all z-10'
        >
          {panelOpen ? (
            <ChevronLeft className='w-4 h-4 text-white' />
          ) : (
            <ChevronRight className='w-4 h-4 text-white' />
          )}
        </button>
      </div>

      {/* Panel de submódulos — contextual al módulo activo */}
      <motion.div
        initial={false}
        animate={{
          width: panelOpen ? PANEL_WIDTH : 0,
          opacity: panelOpen ? 1 : 0,
        }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: "easeInOut" }}
        className='overflow-hidden bg-linear-to-b from-brand-800 to-brand-900 border-l border-brand-700/50 shadow-2xl'
      >
        <div style={{ width: PANEL_WIDTH }} className='h-full flex flex-col py-5 px-4'>
          <AnimatePresence mode='wait'>
            {activeModule ? (
              <motion.div
                key={activeModule.id}
                initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: prefersReducedMotion ? 0 : -8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                className='flex flex-col h-full min-h-0'
              >
                <p className='text-[11px] uppercase tracking-wide text-brand-300 mb-1 truncate'>
                  {application?.name}
                </p>
                <h2 className='text-white font-semibold text-base mb-4 truncate'>
                  {activeModule.name}
                </h2>
                <div className='flex-1 overflow-y-auto overflow-x-hidden space-y-1 -mx-1 px-1'>
                  {activeSubmodules.length > 0 ? (
                    activeSubmodules.map((submodule, i) => {
                      const isActive = workspace.submodule?.id === submodule.id;
                      return (
                        <motion.button
                          key={submodule.id}
                          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: prefersReducedMotion ? 0 : i * 0.03 }}
                          onClick={() => handleSelectSubmodule(activeModule, submodule)}
                          aria-current={isActive ? "page" : undefined}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors duration-150 ${
                            isActive
                              ? "bg-brand-600/50 text-white font-medium"
                              : "text-brand-200 hover:bg-brand-700/40 hover:text-white"
                          }`}
                        >
                          <DynamicIcon
                            name={submodule.icon || "FileText"}
                            className='w-4 h-4 shrink-0'
                          />
                          <span className='truncate'>{submodule.name}</span>
                        </motion.button>
                      );
                    })
                  ) : (
                    <p className='text-sm text-brand-300 px-1'>
                      Este módulo no tiene submódulos.
                    </p>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key='empty'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                className='flex-1 flex items-center justify-center text-center px-2'
              >
                <p className='text-sm text-brand-300'>
                  Elegí un módulo del riel para ver sus opciones.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.aside>
  );
};

export default UserSidebar;

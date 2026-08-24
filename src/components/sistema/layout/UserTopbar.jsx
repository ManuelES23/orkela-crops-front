import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  LogOut,
  Building2,
  Layers,
  Check,
  User,
  Leaf,
  X,
  Package,
} from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";
import NotificationsPanel from "../NotificationsPanel";
import PendingApprovalsButton from "../PendingApprovalsButton";
import ThemeToggle from "../ThemeToggle";
import PWAInstallButton from "../PWAInstallButton";

/**
 * Dropdown genérico de cambio rápido (empresa o aplicación comparten el
 * mismo patrón) — vive fuera de UserTopbar para no recrearse en cada render.
 */
const SwitcherDropdown = ({
  show,
  position,
  onClose,
  label,
  items,
  activeId,
  onSelect,
  renderIcon,
}) => {
  if (!show || items.length <= 1) return null;

  return createPortal(
    <>
      <div className='fixed inset-0 z-100' onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        style={{
          position: "fixed",
          top: position.top,
          left: position.left,
        }}
        className='w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-101 py-2 max-h-80 overflow-hidden'
      >
        <div className='px-3 py-2 border-b border-gray-100 dark:border-gray-700'>
          <p className='text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
            {label}
          </p>
        </div>
        <div className='overflow-y-auto max-h-64'>
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!isActive) onSelect(item);
                  onClose();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 transition-colors ${
                  isActive
                    ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 overflow-hidden ${
                    isActive ? "bg-brand-100" : "bg-gray-100 dark:bg-gray-700"
                  }`}
                >
                  {renderIcon(item, isActive)}
                </div>
                <div className='flex-1 min-w-0 text-left'>
                  <p className='text-sm font-medium truncate'>{item.name}</p>
                </div>
                {isActive && <Check className='w-4 h-4 text-brand-600 shrink-0' />}
              </button>
            );
          })}
        </div>
      </motion.div>
    </>,
    document.body,
  );
};

/**
 * Topbar para usuarios normales
 * Breadcrumb, notificaciones y menú de usuario
 */
const UserTopbar = ({
  setSidebarOpen,
  enterprise,
  application,
  availableApplications = [],
  onChangeApplication,
  availableEnterprises = [],
  onChangeEnterprise,
  user,
  showUserMenu,
  setShowUserMenu,
  handleLogout,
  temporadaActiva,
  onCambiarTemporada,
  empaqueActivo,
  onCambiarEmpaque,
}) => {
  const navigate = useNavigate();
  const [showAppMenu, setShowAppMenu] = useState(false);
  const [showEnterpriseMenu, setShowEnterpriseMenu] = useState(false);
  const appButtonRef = useRef(null);
  const enterpriseButtonRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

  // Calcular posición del dropdown que esté abierto (app o empresa)
  useEffect(() => {
    const ref = showAppMenu ? appButtonRef : showEnterpriseMenu ? enterpriseButtonRef : null;
    if (ref?.current) {
      const rect = ref.current.getBoundingClientRect();
      setDropdownPosition({ top: rect.bottom + 8, left: rect.left });
    }
  }, [showAppMenu, showEnterpriseMenu]);

  return (
    <header className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 shadow-sm'>
      <div className='px-3 sm:px-4 md:px-6 h-14 flex items-center gap-2 sm:gap-3'>
        {/* ── Botón menú lateral (solo móvil/tablet) ─────────────── */}
        <button
          onClick={() => setSidebarOpen(true)}
          className='lg:hidden shrink-0 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
        >
          <Menu className='w-5 h-5 text-gray-600 dark:text-gray-400' />
        </button>

        {/* ── BREADCRUMB ──────────────────────────────────────────── */}
        <div className='flex items-center gap-1.5 sm:gap-2 md:gap-3 flex-1 min-w-0 overflow-hidden'>
          {/* MÓVIL (<sm): empresa + app en texto compacto apilado */}
          <div className='flex sm:hidden flex-col leading-tight min-w-0 flex-1'>
            <span className='text-[10px] text-gray-400 dark:text-gray-500 truncate'>
              {enterprise?.name || "Empresa"}
            </span>
            <span className='text-sm font-semibold text-gray-900 dark:text-white truncate'>
              {application?.name || "Aplicación"}
            </span>
          </div>

          {/* TABLET/DESKTOP (≥sm): badge empresa + badge app ─────── */}
          <div className='hidden sm:flex items-center gap-2 md:gap-3 shrink-0'>
            {/* Badge empresa con dropdown */}
            <button
              ref={enterpriseButtonRef}
              onClick={() =>
                availableEnterprises.length > 1 &&
                setShowEnterpriseMenu(!showEnterpriseMenu)
              }
              className={`flex items-center gap-2 px-2 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors ${
                availableEnterprises.length > 1
                  ? "hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
                  : "cursor-default"
              }`}
            >
              <div className='w-6 h-6 md:w-7 md:h-7 rounded-lg bg-white dark:bg-gray-600 shadow-sm flex items-center justify-center border border-gray-200 dark:border-gray-500 shrink-0'>
                {enterprise?.logo ? (
                  <img
                    src={enterprise.logo}
                    alt={enterprise?.name}
                    className='w-4 h-4 object-contain'
                  />
                ) : enterprise?.icon ? (
                  <DynamicIcon
                    name={enterprise.icon}
                    className='w-3.5 h-3.5 text-brand-600'
                  />
                ) : (
                  <Building2 className='w-3.5 h-3.5 text-brand-600' />
                )}
              </div>
              <div className='hidden md:block'>
                <p className='text-[10px] text-gray-500 dark:text-gray-400 leading-tight'>
                  Empresa
                </p>
                <p className='text-xs font-semibold text-gray-900 dark:text-white truncate max-w-[90px] lg:max-w-[130px]'>
                  {enterprise?.name || "Sin empresa"}
                </p>
              </div>
              {availableEnterprises.length > 1 && (
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gray-500 transition-transform shrink-0 hidden md:block ${showEnterpriseMenu ? "rotate-180" : ""}`}
                />
              )}
            </button>

            <ChevronRight className='w-3.5 h-3.5 text-gray-400 shrink-0 hidden md:block' />

            {/* Badge aplicación con dropdown */}
            <button
              ref={appButtonRef}
              onClick={() =>
                availableApplications.length > 1 && setShowAppMenu(!showAppMenu)
              }
              className={`flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 md:py-2 bg-brand-50 dark:bg-brand-900/30 rounded-xl border border-brand-200 dark:border-brand-800 shrink-0 transition-colors ${
                availableApplications.length > 1
                  ? "hover:bg-brand-100 dark:hover:bg-brand-900/50 cursor-pointer"
                  : "cursor-default"
              }`}
            >
              {application?.icon ? (
                <DynamicIcon
                  name={application.icon}
                  className='w-3.5 h-3.5 md:w-4 md:h-4 text-brand-600 shrink-0'
                />
              ) : (
                <Layers className='w-3.5 h-3.5 md:w-4 md:h-4 text-brand-600 shrink-0' />
              )}
              <div className='hidden sm:block'>
                <p className='text-[10px] text-brand-500 dark:text-brand-400 leading-tight'>
                  Aplicación
                </p>
                <p className='text-xs md:text-sm font-semibold text-brand-900 dark:text-brand-100 truncate max-w-[100px] md:max-w-[140px] lg:max-w-none'>
                  {application?.name || "Sin aplicación"}
                </p>
              </div>
              {availableApplications.length > 1 && (
                <ChevronDown
                  className={`w-3.5 h-3.5 text-brand-600 transition-transform shrink-0 ${showAppMenu ? "rotate-180" : ""}`}
                />
              )}
            </button>

            {/* Dropdowns de cambio rápido (portal) */}
            <AnimatePresence>
              <SwitcherDropdown
                key='enterprise-switcher'
                show={showEnterpriseMenu}
                position={dropdownPosition}
                onClose={() => setShowEnterpriseMenu(false)}
                label='Cambiar empresa'
                items={availableEnterprises}
                activeId={enterprise?.id}
                onSelect={onChangeEnterprise}
                renderIcon={(ent, isActive) =>
                  ent.logo ? (
                    <img src={ent.logo} alt={ent.name} className='w-full h-full object-contain p-1' />
                  ) : (
                    <Building2
                      className={`w-4 h-4 ${isActive ? "text-brand-600" : "text-gray-600 dark:text-gray-400"}`}
                    />
                  )
                }
              />
              <SwitcherDropdown
                key='application-switcher'
                show={showAppMenu}
                position={dropdownPosition}
                onClose={() => setShowAppMenu(false)}
                label='Cambiar aplicación'
                items={availableApplications}
                activeId={application?.id}
                onSelect={onChangeApplication}
                renderIcon={(app, isActive) => (
                  <DynamicIcon
                    name={app.icon || "Layers"}
                    className={`w-4 h-4 ${isActive ? "text-brand-600" : "text-gray-600 dark:text-gray-400"}`}
                  />
                )}
              />
            </AnimatePresence>
          </div>

          {/* ── BADGES CONTEXTO (temporada / empaque) — SIEMPRE VISIBLES ── */}

          {/* Badge temporada */}
          {temporadaActiva && (
            <div className='flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 md:px-3 py-1.5 bg-lime-50 dark:bg-lime-900/30 rounded-xl border border-lime-200 dark:border-lime-800 shrink-0'>
              <Leaf className='w-3.5 h-3.5 text-lime-600 shrink-0' />
              {/* Móvil: solo ícono + X */}
              {/* Tablet (sm): nombre truncado */}
              <span className='hidden sm:block md:hidden text-xs font-semibold text-lime-800 dark:text-lime-300 truncate max-w-[70px]'>
                {temporadaActiva.nombre}
              </span>
              {/* Desktop (≥md): label + nombre */}
              <div className='hidden md:block'>
                <p className='text-[10px] text-lime-600 dark:text-lime-400 leading-tight'>
                  Temporada
                </p>
                <p className='text-xs font-semibold text-lime-800 dark:text-lime-300 truncate max-w-[100px] lg:max-w-40'>
                  {temporadaActiva.nombre}
                </p>
              </div>
              {onCambiarTemporada && (
                <button
                  onClick={onCambiarTemporada}
                  className='p-0.5 hover:bg-lime-200 dark:hover:bg-lime-800 rounded-md transition-colors'
                  title={`Temporada: ${temporadaActiva.nombre} — toca para cambiar`}
                >
                  <X className='w-3 h-3 text-lime-600' />
                </button>
              )}
            </div>
          )}

          {/* Badge empaque */}
          {empaqueActivo && (
            <div className='flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 md:px-3 py-1.5 bg-violet-50 dark:bg-violet-900/30 rounded-xl border border-violet-200 dark:border-violet-800 shrink-0'>
              <Package className='w-3.5 h-3.5 text-violet-600 shrink-0' />
              {/* Móvil: solo ícono + X */}
              {/* Tablet (sm): nombre truncado */}
              <span className='hidden sm:block md:hidden text-xs font-semibold text-violet-800 dark:text-violet-300 truncate max-w-[70px]'>
                {empaqueActivo.name}
              </span>
              {/* Desktop (≥md): label + nombre */}
              <div className='hidden md:block'>
                <p className='text-[10px] text-violet-600 dark:text-violet-400 leading-tight'>
                  Empaque
                </p>
                <p className='text-xs font-semibold text-violet-800 dark:text-violet-300 truncate max-w-[100px] lg:max-w-40'>
                  {empaqueActivo.name}
                </p>
              </div>
              {onCambiarEmpaque && (
                <button
                  onClick={onCambiarEmpaque}
                  className='p-0.5 hover:bg-violet-200 dark:hover:bg-violet-800 rounded-md transition-colors'
                  title={`Empaque: ${empaqueActivo.name} — toca para cambiar`}
                >
                  <X className='w-3 h-3 text-violet-600' />
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── ACCIONES RÁPIDAS ─────────────────────────────────────── */}
        <div className='flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0'>
          {/* Pendientes por aprobar */}
          <PendingApprovalsButton />

          {/* Notificaciones */}
          <NotificationsPanel />

          {/* Instalar PWA */}
          <PWAInstallButton />

          {/* Modo claro/oscuro (oculto en móvil muy pequeño) */}
          <span className='hidden sm:block'>
            <ThemeToggle />
          </span>

          {/* Ayuda (solo ≥md) */}
          <button className='hidden md:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors'>
            <HelpCircle className='w-4 h-4 md:w-5 md:h-5 text-gray-600 dark:text-gray-400' />
          </button>

          {/* Menú de usuario */}
          <div className='relative'>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className='flex items-center gap-1.5 md:gap-2 p-1 sm:p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors'
            >
              <div className='w-8 h-8 bg-linear-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white font-semibold shadow-md text-sm shrink-0'>
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className='text-left hidden lg:block'>
                <p className='text-sm font-medium text-gray-900 dark:text-white leading-tight'>
                  {user?.name || "Usuario"}
                </p>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  {user?.email || "usuario@email.com"}
                </p>
              </div>
              <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400 hidden lg:block' />
            </button>

            <AnimatePresence>
              {showUserMenu && (
                <>
                  <div
                    className='fixed inset-0 z-10'
                    onClick={() => setShowUserMenu(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className='absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-20 py-2'
                  >
                    <div className='px-4 py-3 border-b border-gray-100 dark:border-gray-700'>
                      <p className='text-sm font-medium text-gray-900 dark:text-white'>
                        {user?.name}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        {user?.email}
                      </p>
                    </div>
                    {/* ThemeToggle en móvil dentro del menú */}
                    <div className='sm:hidden px-4 py-2 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between'>
                      <span className='text-sm text-gray-700 dark:text-gray-300'>
                        Tema
                      </span>
                      <ThemeToggle />
                    </div>
                    <div className='py-2'>
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate("/profile");
                        }}
                        className='w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                      >
                        <User className='w-4 h-4' />
                        <span className='text-sm'>Mi Perfil</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className='w-full flex items-center gap-3 px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors'
                      >
                        <LogOut className='w-4 h-4' />
                        <span className='text-sm'>Cerrar sesión</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};

export default UserTopbar;

import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/sistema";
import { useReducedMotion } from "framer-motion";
import {
  Bell,
  Search,
  User,
  LogOut,
  Settings,
  ChevronDown,
  HelpCircle,
} from "lucide-react";
import ThemeToggle from "../../components/sistema/ThemeToggle";

/**
 * Topbar del panel admin.
 *
 * Los paneles (notificaciones, menú de usuario) están siempre montados y se
 * muestran/ocultan por transición CSS + `inert`, no por `AnimatePresence`
 * con `exit`: bajo StrictMode de React 19 ese patrón nunca dispara el
 * callback de salida y el panel queda pegado en el DOM con opacity:0 —
 * invisible pero seguía interceptando clics (mismo hallazgo que en
 * EnterpriseSelector y en el flyout del Sidebar).
 */

const Panel = ({ id, open, align = "right", width = "w-80", children }) => {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div
      id={id}
      role='menu'
      inert={!open}
      style={{
        opacity: open ? 1 : 0,
        transform: `translateY(${open ? 0 : -8}px)`,
        pointerEvents: open ? "auto" : "none",
        transition: prefersReducedMotion
          ? "opacity 120ms ease"
          : "opacity 160ms ease, transform 160ms cubic-bezier(0.4,0,0.2,1)",
      }}
      className={`absolute top-full mt-2 ${align === "right" ? "right-0" : "left-0"} ${width} z-20 rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-900/5 dark:border-gray-700 dark:bg-gray-800 dark:shadow-black/20`}
    >
      {children}
    </div>
  );
};

const IconButton = ({ icon: Icon, label, badge, onClick, active }) => (
  <button
    type='button'
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900 ${
      active
        ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
        : "text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
    }`}
  >
    <Icon className='h-[19px] w-[19px]' />
    {badge && (
      <span className='absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-900' />
    )}
  </button>
);

const Topbar = () => {
  const { user, logout } = useAuth();
  const [openPanel, setOpenPanel] = useState(null); // "notifications" | "user" | null
  // Una ref por widget (no una para todo el header): la barra de búsqueda
  // vive en el mismo <header> que los paneles, así que "hacer clic fuera"
  // tiene que evaluarse contra el trigger+panel de cada widget, no contra
  // el header completo — si no, clickear la búsqueda no cerraba nada.
  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  const notifications = [
    {
      id: 1,
      title: "Nuevo usuario registrado",
      time: "Hace 5 min",
      unread: true,
    },
    { id: 2, title: "Empresa actualizada", time: "Hace 1 hora", unread: true },
    { id: 3, title: "Backup completado", time: "Hace 2 horas", unread: false },
  ];
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (!openPanel) return undefined;
    const activeRef = openPanel === "notifications" ? notificationsRef : userMenuRef;
    const handlePointerDown = (e) => {
      if (activeRef.current && !activeRef.current.contains(e.target)) setOpenPanel(null);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpenPanel(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPanel]);

  const toggle = (panel) =>
    setOpenPanel((current) => (current === panel ? null : panel));

  const userInitial = user?.name?.charAt(0).toUpperCase() || "A";

  return (
    <header className='sticky top-0 z-10 h-16 shrink-0 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'>
      <div className='flex h-full items-center justify-between gap-6 px-6'>
        {/* Búsqueda */}
        <div className='min-w-0 flex-1 max-w-md'>
          <div className='relative'>
            <Search className='pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500' />
            <input
              type='text'
              placeholder='Buscar usuarios, empresas, aplicaciones…'
              className='w-full rounded-xl border border-transparent bg-gray-100 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:bg-gray-800'
            />
          </div>
        </div>

        {/* Acciones */}
        <div className='flex shrink-0 items-center gap-1.5'>
          {/* Notificaciones */}
          <div className='relative' ref={notificationsRef}>
            <IconButton
              icon={Bell}
              label='Notificaciones'
              badge={unreadCount > 0}
              active={openPanel === "notifications"}
              onClick={() => toggle("notifications")}
            />
            <Panel id='notifications-panel' open={openPanel === "notifications"}>
              <div className='flex items-center justify-between border-b border-gray-100 p-4 dark:border-gray-700'>
                <h3 className='font-display text-[15px] font-medium text-gray-900 dark:text-white'>
                  Notificaciones
                </h3>
                {unreadCount > 0 && (
                  <span className='rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'>
                    {unreadCount} nuevas
                  </span>
                )}
              </div>
              <div className='max-h-96 overflow-y-auto'>
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    role='menuitem'
                    className={`cursor-pointer border-b border-gray-50 p-4 transition-colors last:border-b-0 hover:bg-gray-50 dark:border-gray-700/60 dark:hover:bg-gray-700/40 ${
                      notification.unread ? "bg-brand-50/40 dark:bg-brand-900/10" : ""
                    }`}
                  >
                    <div className='flex items-start gap-3'>
                      <div
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          notification.unread ? "bg-brand-500" : "bg-transparent"
                        }`}
                      />
                      <div className='min-w-0 flex-1'>
                        <p className='truncate text-sm font-medium text-gray-900 dark:text-white'>
                          {notification.title}
                        </p>
                        <p className='mt-0.5 text-xs text-gray-500 dark:text-gray-400'>
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className='border-t border-gray-100 p-2.5 dark:border-gray-700'>
                <button
                  type='button'
                  className='w-full rounded-lg py-1.5 text-center text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50 hover:text-brand-700 dark:text-brand-400 dark:hover:bg-brand-900/20'
                >
                  Ver todas las notificaciones
                </button>
              </div>
            </Panel>
          </div>

          {/* Ayuda */}
          <IconButton icon={HelpCircle} label='Ayuda' onClick={() => {}} />

          {/* Modo claro/oscuro */}
          <ThemeToggle />

          <div className='mx-1 h-6 w-px bg-gray-200 dark:bg-gray-700' aria-hidden='true' />

          {/* Menú de usuario */}
          <div className='relative' ref={userMenuRef}>
            <button
              type='button'
              onClick={() => toggle("user")}
              aria-haspopup='menu'
              aria-expanded={openPanel === "user"}
              aria-controls='user-panel'
              className={`flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900 ${
                openPanel === "user"
                  ? "bg-gray-100 dark:bg-gray-800"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <div className='flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-sm font-semibold text-white'>
                {userInitial}
              </div>
              <div className='hidden text-left md:block'>
                <p className='text-sm font-medium leading-tight text-gray-900 dark:text-white'>
                  {user?.name || "Admin"}
                </p>
                <p className='text-xs leading-tight text-gray-500 dark:text-gray-400'>
                  {user?.email || "admin@orkelacrops.com"}
                </p>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-gray-400 transition-transform duration-150 dark:text-gray-500 ${
                  openPanel === "user" ? "rotate-180" : ""
                }`}
              />
            </button>

            <Panel id='user-panel' open={openPanel === "user"} width='w-56'>
              <div className='border-b border-gray-100 p-3 dark:border-gray-700'>
                <p className='truncate text-sm font-medium text-gray-900 dark:text-white'>
                  {user?.name}
                </p>
                <p className='truncate text-xs text-gray-500 dark:text-gray-400'>
                  {user?.email}
                </p>
              </div>
              <div className='p-1.5'>
                <button
                  type='button'
                  role='menuitem'
                  className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-700 dark:text-gray-300 dark:hover:bg-brand-900/20 dark:hover:text-brand-300'
                >
                  <User className='h-4 w-4 opacity-70' />
                  Mi Perfil
                </button>
                <button
                  type='button'
                  role='menuitem'
                  className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-brand-50 hover:text-brand-700 dark:text-gray-300 dark:hover:bg-brand-900/20 dark:hover:text-brand-300'
                >
                  <Settings className='h-4 w-4 opacity-70' />
                  Configuración
                </button>
              </div>
              <div className='border-t border-gray-100 p-1.5 dark:border-gray-700'>
                <button
                  type='button'
                  role='menuitem'
                  onClick={logout}
                  className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                >
                  <LogOut className='h-4 w-4' />
                  Cerrar Sesión
                </button>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

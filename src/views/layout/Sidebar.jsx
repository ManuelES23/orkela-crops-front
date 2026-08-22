import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  Settings,
  Shield,
  UserCog,
  Layers,
  FileText,
  Activity,
  ClipboardCheck,
  ArrowRightLeft,
  Lock,
} from "lucide-react";
import { brand } from "../../brand.config";

/**
 * Sidebar del panel admin — "Muelle".
 *
 * Rail angosto de solo íconos, siempre visible (sin colapsar): las 12
 * secciones se agrupan por dominio, y los grupos con más de un ítem se
 * abren como un panel flotante ("flyout") a un clic, en vez de estirar el
 * rail o navegar a una lista intermedia. Los grupos de un solo ítem
 * (Panel, Configuración) navegan directo, sin flyout.
 *
 * Por qué clic y no hover: confiar solo en hover para abrir el flyout deja
 * fuera a touch/teclado (ver `hover-vs-tap` en la guía de UX del proyecto).
 * El clic además funciona igual en mouse y touch, y es trivialmente
 * accesible por teclado (el trigger es un <button> real).
 */

const isPathActive = (pathname, itemPath) =>
  pathname === itemPath || pathname.startsWith(`${itemPath}/`);

const NAV_GROUPS = [
  {
    id: "general",
    items: [
      {
        path: "/admin/dashboard",
        label: "Panel",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: "estructura",
    label: "Estructura",
    items: [
      { path: "/admin/enterprises", label: "Empresas", icon: Building2 },
      { path: "/admin/applications", label: "Aplicaciones", icon: FolderKanban },
      { path: "/admin/modules", label: "Módulos", icon: Layers },
      { path: "/admin/submodules", label: "Submódulos", icon: FileText },
    ],
  },
  {
    id: "accesos",
    label: "Accesos",
    items: [
      { path: "/admin/users", label: "Usuarios", icon: Users },
      { path: "/admin/permissions", label: "Permisos", icon: Lock },
      {
        path: "/admin/permission-types",
        label: "Tipos de Permisos",
        icon: Shield,
      },
    ],
  },
  {
    id: "operacion",
    label: "Operación",
    items: [
      { path: "/admin/logs", label: "Logs", icon: Activity },
      {
        path: "/admin/approval-config",
        label: "Aprobaciones",
        icon: ClipboardCheck,
      },
      {
        path: "/admin/entity-access",
        label: "Acceso Entidades",
        icon: ArrowRightLeft,
      },
    ],
  },
  {
    id: "sistema",
    items: [
      { path: "/admin/settings", label: "Configuración", icon: Settings },
    ],
  },
];

const Tooltip = ({ children }) => (
  <span
    aria-hidden='true'
    className='pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/trigger:opacity-100'
  >
    {children}
  </span>
);

const ActiveMark = () => (
  <span
    aria-hidden='true'
    className='absolute -left-2.5 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-brand-400'
  />
);

const railButton =
  "relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-900";
const railButtonIdle = "text-brand-200/80 hover:bg-white/10 hover:text-white";
const railButtonOn = "bg-white/15 text-white";

const SingleItem = ({ item }) => {
  const Icon = item.icon;
  return (
    <div className='group/trigger relative flex w-full justify-center'>
      <NavLink
        to={item.path}
        aria-label={item.label}
        className={({ isActive }) =>
          `${railButton} ${isActive ? railButtonOn : railButtonIdle}`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <ActiveMark />}
            <Icon className='h-[19px] w-[19px]' />
          </>
        )}
      </NavLink>
      <Tooltip>{item.label}</Tooltip>
    </div>
  );
};

const FlyoutItem = ({ item, onNavigate }) => {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      role='menuitem'
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] font-medium transition-colors duration-150 ${
          isActive
            ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
            : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
        }`
      }
    >
      <Icon className='h-4 w-4 shrink-0 opacity-70' />
      <span className='truncate'>{item.label}</span>
    </NavLink>
  );
};

const GroupTrigger = ({ group, isOpen, onToggle, onClose, prefersReducedMotion }) => {
  const location = useLocation();
  const activeItem = group.items.find((it) => isPathActive(location.pathname, it.path));
  const hasActive = Boolean(activeItem);
  const Icon = (activeItem || group.items[0]).icon;
  const panelId = `sidebar-flyout-${group.id}`;

  return (
    <div className='group/trigger relative flex w-full justify-center'>
      <button
        type='button'
        onClick={onToggle}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={group.label}
        className={`${railButton} ${isOpen ? railButtonOn : railButtonIdle}`}
      >
        {hasActive && <ActiveMark />}
        <Icon className='h-[19px] w-[19px]' />
      </button>
      {!isOpen && <Tooltip>{group.label}</Tooltip>}

      {/* Siempre montado (nunca AnimatePresence/exit): bajo StrictMode de
          React 19, un motion.div con exit nunca llama a su callback de
          salida y el nodo queda pegado en el DOM con opacity:0 — invisible
          pero seguía interceptando clics del contenido de abajo (mismo
          hallazgo que en EnterpriseSelector). Se resuelve igual: transición
          CSS + pointer-events + inert en vez de exit variants. */}
      <div
        id={panelId}
        role='menu'
        aria-label={group.label}
        inert={!isOpen}
        style={{
          opacity: isOpen ? 1 : 0,
          transform: `translateY(-50%) translateX(${isOpen ? 0 : -8}px)`,
          pointerEvents: isOpen ? "auto" : "none",
          transition: prefersReducedMotion
            ? "opacity 120ms ease"
            : "opacity 160ms ease, transform 160ms cubic-bezier(0.4,0,0.2,1)",
        }}
        className='absolute left-[calc(100%+10px)] top-1/2 z-40 w-60 rounded-2xl border border-black/5 bg-white p-2 shadow-2xl shadow-black/20 dark:border-white/10 dark:bg-gray-800'
      >
        <p className='px-2.5 pb-2 pt-1 font-display text-[13px] font-medium text-gray-400 dark:text-gray-500'>
          {group.label}
        </p>
        <div className='flex flex-col gap-0.5'>
          {group.items.map((item) => (
            <FlyoutItem key={item.path} item={item} onNavigate={onClose} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Sidebar = () => {
  const [openGroup, setOpenGroup] = useState(null);
  const railRef = useRef(null);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  // Cerrar el flyout al navegar.
  useEffect(() => {
    setOpenGroup(null);
  }, [location.pathname]);

  // Cerrar al hacer clic fuera del rail, o con Escape.
  useEffect(() => {
    if (!openGroup) return undefined;

    const handlePointerDown = (e) => {
      if (railRef.current && !railRef.current.contains(e.target)) {
        setOpenGroup(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpenGroup(null);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openGroup]);

  return (
    <aside
      ref={railRef}
      className='relative z-30 flex h-screen w-[72px] shrink-0 flex-col items-center bg-brand-900 py-4'
    >
      <div className='group/trigger relative mb-5'>
        <NavLink
          to='/admin/dashboard'
          aria-label={`${brand.name} — Panel Admin`}
          className='flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10 transition-colors hover:bg-white/15'
        >
          <img src={brand.logoUrl} alt='' className='h-6 w-6 object-contain' />
        </NavLink>
        <Tooltip>{brand.name} · Panel Admin</Tooltip>
      </div>

      {/* Sin overflow-y-auto a propósito: con solo 5 grupos el contenido
          cabe siempre, y overflow-y (aunque sea solo en Y) fuerza overflow-x
          a "auto" también — eso recortaba el flyout, que se posiciona
          absolute hacia afuera del rail, en vez de dejarlo flotar sobre el
          contenido. Si algún día hay tantos grupos que no quepan, el flyout
          tendría que portalarse fuera de <nav> antes de reactivar el scroll. */}
      <nav
        className='flex flex-1 flex-col items-center gap-1 px-2.5'
        aria-label='Navegación del panel de administración'
      >
        {NAV_GROUPS.map((group, index) => (
          <React.Fragment key={group.id}>
            {index > 0 && <div className='my-2 h-px w-7 bg-white/10' aria-hidden='true' />}
            {group.items.length > 1 ? (
              <GroupTrigger
                group={group}
                isOpen={openGroup === group.id}
                onToggle={() =>
                  setOpenGroup((current) => (current === group.id ? null : group.id))
                }
                onClose={() => setOpenGroup(null)}
                prefersReducedMotion={prefersReducedMotion}
              />
            ) : (
              <SingleItem item={group.items[0]} />
            )}
          </React.Fragment>
        ))}
      </nav>

      <div className='group/trigger relative mt-2'>
        <div className='flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-white ring-2 ring-brand-900'>
          <UserCog className='h-4.5 w-4.5' />
        </div>
        <Tooltip>Administrador · Acceso total</Tooltip>
      </div>
    </aside>
  );
};

export default Sidebar;

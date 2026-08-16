import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardCheck,
  X,
  ExternalLink,
  Loader2,
  Palmtree,
  AlertCircle,
  FileText,
  ShieldCheck,
  Check,
} from "lucide-react";
import { usePendingApprovals } from "../../hooks";
import { useWorkspace } from "../../contexts/WorkspaceContext";

/**
 * Botón de pendientes por aprobar para la barra superior
 * Muestra un badge con el total y un dropdown con los procesos pendientes
 */
export const PendingApprovalsButton = ({ className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const navigate = useNavigate();
  const { enterprise } = useWorkspace();

  const {
    summary,
    pendingItems,
    loading,
    detailsLoading,
    loadDetails,
    refresh,
  } = usePendingApprovals();

  // Cerrar al clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Cargar detalles al abrir
  useEffect(() => {
    if (isOpen && !pendingItems) {
      loadDetails();
    }
  }, [isOpen, pendingItems, loadDetails]);

  const TYPE_ICONS = {
    vacation_requests: Palmtree,
    incidents: AlertCircle,
    purchase_orders: FileText,
    inventory_movements: ClipboardCheck,
    field_check_review: ShieldCheck,
  };

  const TYPE_COLORS = {
    vacation_requests: "text-emerald-600",
    incidents: "text-amber-600",
    purchase_orders: "text-blue-600",
    inventory_movements: "text-purple-600",
    field_check_review: "text-indigo-600",
  };

  const MODULE_LABELS = {
    "grupoesplendido/rh": "RH",
    "splendidfarms/inventario": "Inventario",
    administration: "Administración",
  };

  const SCOPE_LABELS = {
    own_department: "Mi departamento",
    child_departments: "Mi área y subdepartamentos",
    enterprise: "Toda la empresa",
  };

  const SCOPE_COLORS = {
    own_department: "text-blue-500",
    child_departments: "text-indigo-500",
    enterprise: "text-emerald-500",
  };

  // No mostrar si no puede aprobar
  if (!summary.canApprove) return null;

  const handleNavigate = () => {
    navigate("/profile?tab=approvals");
    setIsOpen(false);
  };

  return (
    <div ref={panelRef} className={`relative ${className}`}>
      {/* Botón */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/30'
        aria-label='Pendientes por aprobar'
        title='Pendientes por aprobar'
      >
        <ClipboardCheck
          size={20}
          className='text-gray-600 dark:text-gray-400'
        />

        {/* Badge */}
        <AnimatePresence>
          {summary.totalPending > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className='absolute -top-0.5 -right-0.5 bg-amber-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1'
            >
              {summary.totalPending > 99 ? "99+" : summary.totalPending}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Panel desplegable */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className='absolute right-0 top-full mt-2 w-80 max-h-[70vh] bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50'
          >
            {/* Header */}
            <div className='px-4 py-3 bg-linear-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <ShieldCheck size={18} />
                <span className='font-medium'>Por Aprobar</span>
                {summary.totalPending > 0 && (
                  <span className='bg-white/20 text-white text-xs px-2 py-0.5 rounded-full'>
                    {summary.totalPending}
                  </span>
                )}
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className='p-1.5 hover:bg-white/10 rounded-lg transition-colors'
              >
                <X size={16} />
              </button>
            </div>

            {/* Contenido */}
            <div className='overflow-y-auto max-h-[calc(70vh-100px)]'>
              {loading && summary.processes.length === 0 ? (
                <div className='flex items-center justify-center py-12'>
                  <Loader2 className='animate-spin text-amber-500' size={24} />
                </div>
              ) : summary.processes.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-12 text-gray-400'>
                  <Check size={48} className='mb-3 text-green-400 opacity-70' />
                  <p className='font-medium text-gray-600 dark:text-gray-400'>Todo al día</p>
                  <p className='text-sm text-gray-400'>Sin pendientes</p>
                </div>
              ) : (
                <div className='divide-y divide-gray-100 dark:divide-gray-700'>
                  {summary.processes.map((process) => {
                    const Icon = TYPE_ICONS[process.code] || ClipboardCheck;
                    const colorClass =
                      TYPE_COLORS[process.code] || "text-gray-600 dark:text-gray-400";
                    const pendingCount =
                      process.pendingCount ?? process.pending_count ?? 0;
                    const processScope = process.scope ?? "own_department";

                    return (
                      <div
                        key={process.code}
                        onClick={() => {
                          if (
                            process.route &&
                            process.route !== "/profile?tab=approvals" &&
                            enterprise?.slug
                          ) {
                            navigate(`/${enterprise.slug}${process.route}`);
                            setIsOpen(false);
                            return;
                          }
                          handleNavigate();
                        }}
                        className='flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors group'
                      >
                        <div
                          className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-700 ${colorClass}`}
                        >
                          <Icon size={18} />
                        </div>
                        <div className='flex-1 min-w-0'>
                          <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                            {process.name}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                            {MODULE_LABELS[process.module] || process.module}
                            <span
                              className={`ml-1.5 ${SCOPE_COLORS[processScope] || "text-gray-400"}`}
                            >
                              · {SCOPE_LABELS[processScope] || processScope}
                            </span>
                          </p>
                        </div>
                        <div className='flex items-center gap-2 shrink-0'>
                          <span className='inline-flex items-center justify-center min-w-6 h-6 px-1.5 bg-red-100 text-red-700 text-xs font-bold rounded-full'>
                            {pendingCount}
                          </span>
                          <ExternalLink
                            size={14}
                            className='text-gray-300 group-hover:text-blue-500 transition-colors'
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className='px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between'>
              <button
                onClick={() => {
                  navigate("/profile?tab=approvals");
                  setIsOpen(false);
                }}
                className='text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors'
              >
                Ver en perfil
              </button>
              <button
                onClick={refresh}
                className='text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 transition-colors'
              >
                Actualizar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PendingApprovalsButton;

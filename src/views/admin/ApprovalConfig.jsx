import { useState, useMemo, useEffect } from "react";
import ReactModal from "react-modal";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  Plus,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronRight,
  Settings,
  Crown,
  Briefcase,
  Building2,
  Globe,
  FolderTree,
  Users,
  Info,
  X,
  ListChecks,
} from "lucide-react";
import { useApprovalProcesses } from "../../hooks/admin";
import { useAlert } from "../../hooks";
import { useConfirm } from "../../contexts/ConfirmContext";
import { enterprisesAPI } from "../../services/api";
import "../../components/sistema/Modal.css";

// ===== CONSTANTES =====

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

const MODULE_LABELS = {
  "grupoesplendido/rh": "Grupo Espléndido - RH",
  "splendidfarms/inventario": "Splendid Farms - Inventario",
};

const SCOPE_LABELS = {
  own_department: "Solo su departamento",
  child_departments: "Departamento e hijos",
  enterprise: "Toda la empresa",
};

const SCOPE_ICONS = {
  own_department: FolderTree,
  child_departments: Users,
  enterprise: Globe,
};

// ===== MODAL: AGREGAR/EDITAR REGLA =====

const StepFormModal = ({
  isOpen,
  onClose,
  step,
  formData,
  onSave,
  saving,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // El formulario se inicializa directamente desde `step` vía lazy
  // initializer; el padre remonta este componente con una `key` distinta
  // por regla/proceso (ver <StepFormModal> en ApprovalConfig), así que no
  // hace falta sincronizar este estado con un efecto cuando `step` cambia.
  const [data, setData] = useState(() =>
    step
      ? {
          approver_type:
            step.approverType || step.approver_type || "hierarchy_level",
          min_hierarchy_level: String(
            step.minHierarchyLevel ?? step.min_hierarchy_level ?? 4,
          ),
          position_id: String(step.positionId || step.position_id || ""),
          enterprise_id: String(
            step.enterpriseId || step.enterprise_id || "",
          ),
          approval_scope:
            step.approvalScope || step.approval_scope || "own_department",
          can_approve: step.canApprove ?? step.can_approve ?? true,
          can_reject: step.canReject ?? step.can_reject ?? true,
          is_active: step.isActive ?? step.is_active ?? true,
        }
      : {
          approver_type: "hierarchy_level",
          min_hierarchy_level: "4",
          position_id: "",
          enterprise_id: "",
          approval_scope: "own_department",
          can_approve: true,
          can_reject: true,
          is_active: true,
        },
  );

  const [enterprises, setEnterprises] = useState([]);

  useEffect(() => {
    let cancelled = false;
    enterprisesAPI
      .getAll()
      .then((response) => {
        if (!cancelled) setEnterprises(response.data || response || []);
      })
      .catch((err) => {
        console.error("Error loading enterprises:", err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const hierarchyLevels =
    formData?.hierarchyLevels || formData?.hierarchy_levels || {};
  const approverPositions =
    formData?.approverPositions || formData?.approver_positions || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...data,
      min_hierarchy_level:
        data.approver_type === "hierarchy_level"
          ? parseInt(data.min_hierarchy_level)
          : null,
      position_id:
        data.approver_type === "position"
          ? parseInt(data.position_id) || null
          : null,
      enterprise_id: data.enterprise_id ? parseInt(data.enterprise_id) : null,
    };
    onSave(payload);
  };

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
      contentLabel={step ? "Editar Regla" : "Nueva Regla de Aprobación"}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 28 }
            }
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg mx-auto overflow-hidden max-h-[90vh] flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
              <h2 className='font-display text-xl font-semibold text-gray-900 dark:text-white'>
                {step ? "Editar Regla" : "Nueva Regla de Aprobación"}
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                aria-label='Cerrar'
              >
                <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </button>
            </div>

            {/* Form */}
            <div className='overflow-y-auto flex-1'>
              <form onSubmit={handleSubmit} className='p-6 space-y-4'>
                {/* Tipo de aprobador */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Tipo de Aprobador *
                  </label>
                  <select
                    value={data.approver_type}
                    onChange={(e) =>
                      setData({ ...data, approver_type: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                  >
                    <option value='hierarchy_level'>Por nivel jerárquico</option>
                    <option value='position'>Por puesto específico</option>
                  </select>
                </div>

                {/* Nivel jerárquico mínimo */}
                {data.approver_type === "hierarchy_level" && (
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                      <Crown size={14} className='inline mr-1' />
                      Nivel jerárquico mínimo *
                    </label>
                    <select
                      value={data.min_hierarchy_level}
                      onChange={(e) =>
                        setData({
                          ...data,
                          min_hierarchy_level: e.target.value,
                        })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                    >
                      {Object.entries(hierarchyLevels).map(([level, label]) => (
                        <option key={level} value={level}>
                          {level}. {label}
                        </option>
                      ))}
                    </select>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Cualquier puesto con este nivel o superior podrá aprobar
                    </p>
                  </div>
                )}

                {/* Puesto específico */}
                {data.approver_type === "position" && (
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                      <Briefcase size={14} className='inline mr-1' />
                      Puesto aprobador *
                    </label>
                    <select
                      value={data.position_id}
                      onChange={(e) =>
                        setData({ ...data, position_id: e.target.value })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                    >
                      <option value=''>Seleccionar puesto...</option>
                      {approverPositions.map((pos) => (
                        <option key={pos.id} value={pos.id}>
                          {pos.name}
                          {pos.enterprise?.name ? ` (${pos.enterprise.name})` : ""}
                        </option>
                      ))}
                    </select>
                    {approverPositions.length === 0 && (
                      <p className='text-xs text-amber-600 dark:text-amber-400 mt-1'>
                        No hay puestos con &quot;Puede aprobar&quot; habilitado.
                        Configure primero los puestos en Catálogo de Puestos.
                      </p>
                    )}
                  </div>
                )}

                {/* Empresa (alcance) */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    <Building2 size={14} className='inline mr-1' />
                    Empresa (opcional)
                  </label>
                  <select
                    value={data.enterprise_id}
                    onChange={(e) =>
                      setData({ ...data, enterprise_id: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                  >
                    <option value=''>Todas las empresas</option>
                    {enterprises.map((ent) => (
                      <option key={ent.id} value={ent.id}>
                        {ent.name}
                      </option>
                    ))}
                  </select>
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                    Dejar vacío para que aplique a todas las empresas
                  </p>
                </div>

                {/* Alcance de aprobación */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Alcance de Aprobación
                  </label>
                  <select
                    value={data.approval_scope}
                    onChange={(e) =>
                      setData({ ...data, approval_scope: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                  >
                    <option value='own_department'>Solo su departamento</option>
                    <option value='child_departments'>Departamento e hijos</option>
                    <option value='enterprise'>Toda la empresa</option>
                  </select>
                </div>

                {/* Permisos */}
                <div className='flex gap-6'>
                  <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={data.can_approve}
                      onChange={(e) =>
                        setData({ ...data, can_approve: e.target.checked })
                      }
                      className='w-4 h-4 text-emerald-600 border-gray-300 dark:border-gray-600 rounded focus:ring-emerald-500'
                    />
                    <span className='text-sm text-gray-700 dark:text-gray-300'>
                      Puede aprobar
                    </span>
                  </label>
                  <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={data.can_reject}
                      onChange={(e) =>
                        setData({ ...data, can_reject: e.target.checked })
                      }
                      className='w-4 h-4 text-red-600 border-gray-300 dark:border-gray-600 rounded focus:ring-red-500'
                    />
                    <span className='text-sm text-gray-700 dark:text-gray-300'>
                      Puede rechazar
                    </span>
                  </label>
                </div>

                {/* Activo */}
                <label className='flex items-center gap-2 cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={data.is_active}
                    onChange={(e) =>
                      setData({ ...data, is_active: e.target.checked })
                    }
                    className='w-4 h-4 text-brand-600 border-gray-300 dark:border-gray-600 rounded focus:ring-brand-500'
                  />
                  <span className='text-sm text-gray-700 dark:text-gray-300'>
                    Regla activa
                  </span>
                </label>

                {/* Botones */}
                <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                  <button
                    type='button'
                    onClick={onClose}
                    className='px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors'
                  >
                    Cancelar
                  </button>
                  <button
                    type='submit'
                    disabled={saving}
                    className='px-6 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                  >
                    {saving ? "Guardando..." : step ? "Actualizar" : "Agregar Regla"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ReactModal>
  );
};

// ===== COMPONENTE: TARJETA DE PROCESO =====

const ProcessCard = ({
  process,
  index,
  formData,
  shouldReduceMotion,
  onToggle,
  onAddStep,
  onEditStep,
  onDeleteStep,
}) => {
  const [expanded, setExpanded] = useState(false);
  const steps = process.steps || [];
  const requiresApproval =
    process.requiresApproval ?? process.requires_approval;
  const needsRules = requiresApproval && steps.length === 0;

  return (
    <motion.div
      layout
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ delay: shouldReduceMotion ? 0 : index * 0.04 }}
      className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'
    >
      {/* Header */}
      <div className='p-4'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex items-center gap-3 min-w-0'>
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                requiresApproval
                  ? "bg-brand-100 dark:bg-brand-900/30"
                  : "bg-gray-100 dark:bg-gray-700"
              }`}
            >
              <ShieldCheck
                size={22}
                className={
                  requiresApproval
                    ? "text-brand-600 dark:text-brand-400"
                    : "text-gray-400"
                }
              />
            </div>
            <div className='min-w-0'>
              <h3 className='font-display font-semibold text-gray-900 dark:text-white truncate'>
                {process.name}
              </h3>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                {MODULE_LABELS[process.module] || process.module}
              </p>
            </div>
          </div>

          {/* Toggle aprobación */}
          <button
            onClick={() => onToggle(process.id)}
            aria-pressed={requiresApproval}
            aria-label={
              requiresApproval
                ? `Desactivar aprobación para ${process.name}`
                : `Activar aprobación para ${process.name}`
            }
            title={
              requiresApproval ? "Desactivar aprobación" : "Activar aprobación"
            }
            className={`p-1.5 rounded-lg transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
              requiresApproval
                ? "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 focus:ring-emerald-500"
                : "text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-400"
            }`}
          >
            {requiresApproval ? (
              <ToggleRight size={24} />
            ) : (
              <ToggleLeft size={24} />
            )}
          </button>
        </div>

        {process.description && (
          <p className='text-sm text-gray-600 dark:text-gray-400 mt-2 ml-[52px]'>
            {process.description}
          </p>
        )}

        {/* Stats y expand */}
        <div className='flex items-center justify-between mt-3 ml-[52px] flex-wrap gap-2'>
          <div className='flex items-center gap-2 flex-wrap'>
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
                requiresApproval
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
              }`}
            >
              {requiresApproval ? "Requiere aprobación" : "Sin aprobación"}
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              {steps.length} regla{steps.length !== 1 ? "s" : ""}
            </span>
            {needsRules && (
              <span className='inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'>
                <ShieldAlert size={12} />
                Sin reglas — cualquiera puede aprobar
              </span>
            )}
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className='flex items-center gap-1 text-sm text-brand-600 dark:text-brand-400 hover:underline focus:outline-none focus:ring-2 focus:ring-brand-500 rounded'
          >
            <Settings size={14} />
            Configurar
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>
      </div>

      {/* Reglas expandibles */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { height: "auto", opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='border-t border-gray-200 dark:border-gray-700 overflow-hidden'
          >
            <div className='p-4 bg-gray-50 dark:bg-gray-900/50 space-y-3'>
              <div className='flex items-center justify-between mb-2'>
                <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300'>
                  Reglas de Aprobación
                </h4>
                <button
                  onClick={() => onAddStep(process.id)}
                  className='flex items-center gap-1 px-3 py-1.5 text-sm bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-sm hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900'
                >
                  <Plus size={14} />
                  Agregar
                </button>
              </div>

              {steps.length > 0 ? (
                <div className='space-y-2'>
                  {steps.map((step) => (
                    <StepRow
                      key={step.id}
                      step={step}
                      formData={formData}
                      onEdit={() => onEditStep(process.id, step)}
                      onDelete={() => onDeleteStep(process.id, step.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className='text-center py-6 text-gray-500 dark:text-gray-400'>
                  <Info size={24} className='mx-auto mb-2 opacity-50' />
                  <p className='text-sm'>
                    Sin reglas configuradas.
                    <br />
                    Cualquier usuario autenticado podrá aprobar.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ===== FILA DE REGLA =====

const StepRow = ({ step, formData, onEdit, onDelete }) => {
  const approverType = step.approverType || step.approver_type;
  const scope = step.approvalScope || step.approval_scope;
  const hierarchyLevel = step.minHierarchyLevel ?? step.min_hierarchy_level;
  const isActive = step.isActive ?? step.is_active;
  const canApprove = step.canApprove ?? step.can_approve;
  const canReject = step.canReject ?? step.can_reject;
  const ScopeIcon = SCOPE_ICONS[scope] || Globe;

  const hierarchyLevels =
    formData?.hierarchyLevels || formData?.hierarchy_levels || {};
  const levelLabel =
    hierarchyLevels[hierarchyLevel] || `Nivel ${hierarchyLevel}`;

  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
        isActive
          ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
          : "bg-gray-100 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 opacity-60"
      }`}
    >
      <div className='flex items-center gap-3 min-w-0'>
        <div className='p-1.5 bg-brand-100 dark:bg-brand-900/30 rounded-lg shrink-0'>
          {approverType === "hierarchy_level" ? (
            <Crown size={16} className='text-brand-600 dark:text-brand-400' />
          ) : (
            <Briefcase
              size={16}
              className='text-brand-600 dark:text-brand-400'
            />
          )}
        </div>
        <div className='min-w-0'>
          <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
            {approverType === "hierarchy_level"
              ? `Nivel ${hierarchyLevel} (${levelLabel}) o superior`
              : step.position?.name || "Puesto específico"}
          </p>
          <div className='flex items-center gap-2 mt-0.5 flex-wrap'>
            {/* Empresa */}
            <span className='inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400'>
              <Building2 size={10} />
              {step.enterprise?.name || "Todas"}
            </span>
            {/* Alcance */}
            <span className='inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400'>
              <ScopeIcon size={10} />
              {SCOPE_LABELS[scope] || scope}
            </span>
            {/* Permisos */}
            {canApprove && (
              <span className='px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs rounded-full'>
                Aprobar
              </span>
            )}
            {canReject && (
              <span className='px-1.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs rounded-full'>
                Rechazar
              </span>
            )}
            {!isActive && (
              <span className='px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full'>
                Inactiva
              </span>
            )}
          </div>
        </div>
      </div>

      <div className='flex items-center gap-1 shrink-0'>
        <button
          onClick={onEdit}
          className='p-1.5 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
          title='Editar'
          aria-label='Editar regla'
        >
          <Edit size={14} />
        </button>
        <button
          onClick={onDelete}
          className='p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
          title='Eliminar'
          aria-label='Eliminar regla'
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

// ===== VISTA PRINCIPAL =====

const ApprovalConfig = () => {
  const {
    processes,
    formData,
    loading,
    toggleApproval,
    addStep,
    updateStep,
    deleteStep,
  } = useApprovalProcesses();

  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();

  const [stepModal, setStepModal] = useState({
    open: false,
    processId: null,
    step: null,
  });
  // Se incrementa cada vez que se abre el modal (nueva regla o editar), para
  // usarse como `key` de <StepFormModal> y forzar un remount limpio en vez
  // de resetear su estado interno con un efecto — igual que `openId` en
  // UserFormModal.jsx. Así el formulario también se reinicia al reabrir
  // "Agregar" para el mismo proceso sin cambiar de regla.
  const [stepModalInstance, setStepModalInstance] = useState(0);
  const [saving, setSaving] = useState(false);
  const [filterModule, setFilterModule] = useState("");

  // Agrupar procesos por módulo
  const groupedProcesses = useMemo(() => {
    const filtered = filterModule
      ? processes.filter((p) => p.module === filterModule)
      : processes;

    return filtered.reduce((acc, process) => {
      const module = process.module || "otros";
      if (!acc[module]) acc[module] = [];
      acc[module].push(process);
      return acc;
    }, {});
  }, [processes, filterModule]);

  const modules = useMemo(
    () => [...new Set(processes.map((p) => p.module))],
    [processes],
  );

  // KPIs de contexto del header, derivados de datos reales de los procesos cargados.
  const kpis = useMemo(() => {
    const active = processes.filter(
      (p) => p.requiresApproval ?? p.requires_approval,
    );
    const totalSteps = processes.reduce(
      (sum, p) => sum + (p.steps?.length || 0),
      0,
    );
    const missingRules = active.filter(
      (p) => (p.steps?.length || 0) === 0,
    ).length;

    return {
      total: processes.length,
      active: active.length,
      totalSteps,
      missingRules,
    };
  }, [processes]);

  const handleToggle = async (processId) => {
    try {
      const result = await toggleApproval(processId);
      alert.success(result?.message || "Proceso actualizado");
    } catch (err) {
      alert.error(err.message);
    }
  };

  const handleAddStep = (processId) => {
    setStepModal({ open: true, processId, step: null });
    setStepModalInstance((id) => id + 1);
  };

  const handleEditStep = (processId, step) => {
    setStepModal({ open: true, processId, step });
    setStepModalInstance((id) => id + 1);
  };

  const handleDeleteStep = async (processId, stepId) => {
    const confirmed = await confirmDelete(
      "¿Eliminar esta regla de aprobación?",
    );
    if (confirmed) {
      try {
        await deleteStep(processId, stepId);
        alert.success("Regla eliminada");
      } catch (err) {
        alert.error(err.message);
      }
    }
  };

  const handleSaveStep = async (data) => {
    setSaving(true);
    try {
      if (stepModal.step) {
        await updateStep(stepModal.processId, stepModal.step.id, data);
        alert.success("Regla actualizada");
      } else {
        await addStep(stepModal.processId, data);
        alert.success("Regla agregada");
      }
      setStepModal({ open: false, processId: null, step: null });
    } catch (err) {
      alert.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const hasNoProcesses = !loading && processes.length === 0;

  return (
    <div className='space-y-6'>
      {/* Header con contexto inmediato (KPIs) y blob decorativo de marca */}
      <div className='relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 sm:p-7'>
        <span
          aria-hidden='true'
          className='mark-aura absolute -top-16 -right-10 pointer-events-none'
          style={{
            width: 260,
            height: 260,
            background: "var(--color-brand-500)",
            opacity: 0.14,
            borderRadius: HEADER_BLOB_B,
            filter: "blur(30px)",
            "--mark-a": HEADER_BLOB_A,
            "--mark-b": HEADER_BLOB_B,
          }}
        />

        <div className='relative flex items-center gap-3'>
          <div className='p-2.5 bg-linear-to-br from-brand-500 to-brand-600 rounded-xl shadow-lg shadow-brand-500/20'>
            <ShieldCheck className='w-6 h-6 text-white' />
          </div>
          <div>
            <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
              Procesos de Aprobación
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Configura qué procesos requieren autorización y quién puede
              aprobarlos
            </p>
          </div>
        </div>

        {!hasNoProcesses && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.total}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Procesos totales
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.active}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Con aprobación activa
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.totalSteps}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Reglas configuradas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span
                className={`block font-display text-2xl font-semibold tabular-nums ${
                  kpis.missingRules > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {kpis.missingRules}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Activos sin reglas
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Info banner */}
      <div className='bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 rounded-xl p-4'>
        <div className='flex items-start gap-3'>
          <Info
            size={20}
            className='text-brand-600 dark:text-brand-400 mt-0.5 shrink-0'
          />
          <div className='text-sm text-brand-900 dark:text-brand-200'>
            <p className='font-medium mb-1'>¿Cómo funciona?</p>
            <ul className='space-y-1 text-brand-800/90 dark:text-brand-300'>
              <li>
                • Activa o desactiva la aprobación para cada proceso con el
                toggle
              </li>
              <li>
                • Configura reglas para definir quién puede aprobar/rechazar
                cada proceso
              </li>
              <li>
                • Las reglas pueden basarse en <strong>nivel jerárquico</strong>{" "}
                (ej: Gerente o superior) o en un{" "}
                <strong>puesto específico</strong>
              </li>
              <li>
                • Si no hay reglas configuradas, cualquier usuario autenticado
                puede aprobar
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Filtro por módulo */}
      {modules.length > 1 && (
        <div className='flex gap-2 flex-wrap'>
          <button
            onClick={() => setFilterModule("")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 ${
              !filterModule
                ? "bg-linear-to-r from-brand-500 to-brand-600 text-white shadow-sm"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            Todos
          </button>
          {modules.map((mod) => (
            <button
              key={mod}
              onClick={() => setFilterModule(mod)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                filterModule === mod
                  ? "bg-linear-to-r from-brand-500 to-brand-600 text-white shadow-sm"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {MODULE_LABELS[mod] || mod}
            </button>
          ))}
        </div>
      )}

      {/* Loading: skeleton de tarjetas en vez de spinner genérico */}
      {loading && processes.length === 0 && (
        <div className='space-y-4'>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 animate-pulse'
            >
              <div className='flex items-center gap-3'>
                <div className='w-11 h-11 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0' />
                <div className='flex-1 space-y-2'>
                  <div className='h-3.5 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                  <div className='h-3 w-1/4 rounded bg-gray-200 dark:bg-gray-700' />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Procesos agrupados */}
      {!loading &&
        Object.entries(groupedProcesses).map(([module, moduleProcesses]) => (
          <div key={module} className='space-y-4'>
            <h2 className='font-display text-lg font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2'>
              <Building2 size={18} className='text-gray-400' />
              {MODULE_LABELS[module] || module}
            </h2>
            <div className='space-y-4'>
              {moduleProcesses.map((process, index) => (
                <ProcessCard
                  key={process.id}
                  process={process}
                  index={index}
                  formData={formData}
                  shouldReduceMotion={shouldReduceMotion}
                  onToggle={handleToggle}
                  onAddStep={handleAddStep}
                  onEditStep={handleEditStep}
                  onDeleteStep={handleDeleteStep}
                />
              ))}
            </div>
          </div>
        ))}

      {/* Empty state: sin procesos configurados */}
      {hasNoProcesses && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <ListChecks className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            No hay procesos configurados
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Los procesos de aprobación se crean automáticamente con los
            módulos del sistema.
          </p>
        </div>
      )}

      {/* Modal de regla */}
      <StepFormModal
        key={stepModalInstance}
        isOpen={stepModal.open}
        onClose={() =>
          setStepModal({ open: false, processId: null, step: null })
        }
        step={stepModal.step}
        formData={formData}
        onSave={handleSaveStep}
        saving={saving}
      />
    </div>
  );
};

export default ApprovalConfig;

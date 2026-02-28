import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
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
} from "lucide-react";
import { useApprovalProcesses } from "../../hooks/admin";
import { useAlert } from "../../hooks";
import { useConfirm } from "../../contexts/ConfirmContext";
import { Modal } from "../../components/sistema";
import { enterprisesAPI } from "../../services/api";

// ===== CONSTANTES =====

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

const APPROVER_TYPE_LABELS = {
  hierarchy_level: "Por nivel jerárquico",
  position: "Por puesto específico",
};

// ===== MODAL: AGREGAR/EDITAR REGLA =====

const StepFormModal = ({
  isOpen,
  onClose,
  step,
  processId,
  formData,
  onSave,
  saving,
}) => {
  const [data, setData] = useState({
    approver_type: "hierarchy_level",
    min_hierarchy_level: "4",
    position_id: "",
    enterprise_id: "",
    approval_scope: "own_department",
    can_approve: true,
    can_reject: true,
    is_active: true,
  });

  const [enterprises, setEnterprises] = useState([]);

  useEffect(() => {
    loadEnterprises();
  }, []);

  useEffect(() => {
    if (step) {
      setData({
        approver_type:
          step.approverType || step.approver_type || "hierarchy_level",
        min_hierarchy_level: String(
          step.minHierarchyLevel ?? step.min_hierarchy_level ?? 4,
        ),
        position_id: String(step.positionId || step.position_id || ""),
        enterprise_id: String(step.enterpriseId || step.enterprise_id || ""),
        approval_scope:
          step.approvalScope || step.approval_scope || "own_department",
        can_approve: step.canApprove ?? step.can_approve ?? true,
        can_reject: step.canReject ?? step.can_reject ?? true,
        is_active: step.isActive ?? step.is_active ?? true,
      });
    } else {
      setData({
        approver_type: "hierarchy_level",
        min_hierarchy_level: "4",
        position_id: "",
        enterprise_id: "",
        approval_scope: "own_department",
        can_approve: true,
        can_reject: true,
        is_active: true,
      });
    }
  }, [step, isOpen]);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error loading enterprises:", err);
    }
  };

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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step ? "Editar Regla" : "Nueva Regla de Aprobación"}
    >
      <form onSubmit={handleSubmit} className='space-y-4'>
        {/* Tipo de aprobador */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Tipo de Aprobador *
          </label>
          <select
            value={data.approver_type}
            onChange={(e) =>
              setData({ ...data, approver_type: e.target.value })
            }
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
          >
            <option value='hierarchy_level'>Por nivel jerárquico</option>
            <option value='position'>Por puesto específico</option>
          </select>
        </div>

        {/* Nivel jerárquico mínimo */}
        {data.approver_type === "hierarchy_level" && (
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              <Crown size={14} className='inline mr-1' />
              Nivel jerárquico mínimo *
            </label>
            <select
              value={data.min_hierarchy_level}
              onChange={(e) =>
                setData({ ...data, min_hierarchy_level: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              <Briefcase size={14} className='inline mr-1' />
              Puesto aprobador *
            </label>
            <select
              value={data.position_id}
              onChange={(e) =>
                setData({ ...data, position_id: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            <Building2 size={14} className='inline mr-1' />
            Empresa (opcional)
          </label>
          <select
            value={data.enterprise_id}
            onChange={(e) =>
              setData({ ...data, enterprise_id: e.target.value })
            }
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Alcance de Aprobación
          </label>
          <select
            value={data.approval_scope}
            onChange={(e) =>
              setData({ ...data, approval_scope: e.target.value })
            }
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
          >
            <option value='own_department'>Solo su departamento</option>
            <option value='child_departments'>Departamento e hijos</option>
            <option value='enterprise'>Toda la empresa</option>
          </select>
        </div>

        {/* Permisos */}
        <div className='flex gap-6'>
          <label className='flex items-center gap-2'>
            <input
              type='checkbox'
              checked={data.can_approve}
              onChange={(e) =>
                setData({ ...data, can_approve: e.target.checked })
              }
              className='w-4 h-4 text-green-600 border-gray-300 dark:border-gray-600 rounded'
            />
            <span className='text-sm text-gray-700 dark:text-gray-300'>
              Puede aprobar
            </span>
          </label>
          <label className='flex items-center gap-2'>
            <input
              type='checkbox'
              checked={data.can_reject}
              onChange={(e) =>
                setData({ ...data, can_reject: e.target.checked })
              }
              className='w-4 h-4 text-red-600 border-gray-300 dark:border-gray-600 rounded'
            />
            <span className='text-sm text-gray-700 dark:text-gray-300'>
              Puede rechazar
            </span>
          </label>
        </div>

        {/* Activo */}
        <label className='flex items-center gap-2'>
          <input
            type='checkbox'
            checked={data.is_active}
            onChange={(e) => setData({ ...data, is_active: e.target.checked })}
            className='w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded'
          />
          <span className='text-sm text-gray-700 dark:text-gray-300'>
            Regla activa
          </span>
        </label>

        {/* Botones */}
        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-600'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-lg dark:hover:bg-gray-600'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={saving}
            className='px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg disabled:opacity-50'
          >
            {saving ? "Guardando..." : step ? "Actualizar" : "Agregar Regla"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ===== COMPONENTE: TARJETA DE PROCESO =====

const ProcessCard = ({
  process,
  formData,
  onToggle,
  onEdit,
  onDelete,
  onAddStep,
  onEditStep,
  onDeleteStep,
}) => {
  const [expanded, setExpanded] = useState(false);
  const steps = process.steps || [];
  const requiresApproval =
    process.requiresApproval ?? process.requires_approval;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 shadow-sm overflow-hidden'
    >
      {/* Header */}
      <div className='p-4'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex items-center gap-3 min-w-0'>
            <div
              className={`p-2.5 rounded-xl ${
                requiresApproval
                  ? "bg-blue-100 dark:bg-blue-900/30"
                  : "bg-gray-100 dark:bg-gray-700"
              }`}
            >
              <ShieldCheck
                size={22}
                className={
                  requiresApproval
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-400"
                }
              />
            </div>
            <div className='min-w-0'>
              <h3 className='font-semibold text-gray-900 dark:text-white truncate'>
                {process.name}
              </h3>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                {MODULE_LABELS[process.module] || process.module}
              </p>
            </div>
          </div>

          <div className='flex items-center gap-2 shrink-0'>
            {/* Toggle aprobación */}
            <button
              onClick={() => onToggle(process.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                requiresApproval
                  ? "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30"
                  : "text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title={
                requiresApproval
                  ? "Desactivar aprobación"
                  : "Activar aprobación"
              }
            >
              {requiresApproval ? (
                <ToggleRight size={24} />
              ) : (
                <ToggleLeft size={24} />
              )}
            </button>
          </div>
        </div>

        {process.description && (
          <p className='text-sm text-gray-600 dark:text-gray-400 mt-2 ml-[52px]'>
            {process.description}
          </p>
        )}

        {/* Stats y expand */}
        <div className='flex items-center justify-between mt-3 ml-[52px]'>
          <div className='flex items-center gap-3'>
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
                requiresApproval
                  ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
              }`}
            >
              {requiresApproval ? "Requiere aprobación" : "Sin aprobación"}
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              {steps.length} regla{steps.length !== 1 ? "s" : ""}
            </span>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className='flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline'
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
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='border-t border-gray-200 dark:border-gray-600'
          >
            <div className='p-4 bg-gray-50 dark:bg-gray-900/50 space-y-3'>
              <div className='flex items-center justify-between mb-2'>
                <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300'>
                  Reglas de Aprobación
                </h4>
                <button
                  onClick={() => onAddStep(process.id)}
                  className='flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'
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
          ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600"
          : "bg-gray-100 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 opacity-60"
      }`}
    >
      <div className='flex items-center gap-3 min-w-0'>
        <div className='p-1.5 bg-amber-100 dark:bg-amber-900/30 rounded-lg shrink-0'>
          {approverType === "hierarchy_level" ? (
            <Crown size={16} className='text-amber-600 dark:text-amber-400' />
          ) : (
            <Briefcase
              size={16}
              className='text-amber-600 dark:text-amber-400'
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
              <span className='px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded-full'>
                Aprobar
              </span>
            )}
            {canReject && (
              <span className='px-1.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs rounded-full'>
                Rechazar
              </span>
            )}
          </div>
        </div>
      </div>

      <div className='flex items-center gap-1 shrink-0'>
        <button
          onClick={onEdit}
          className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
          title='Editar'
        >
          <Edit size={14} />
        </button>
        <button
          onClick={onDelete}
          className='p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
          title='Eliminar'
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
  const { confirmDelete, confirmAction } = useConfirm();

  const [stepModal, setStepModal] = useState({
    open: false,
    processId: null,
    step: null,
  });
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
  };

  const handleEditStep = (processId, step) => {
    setStepModal({ open: true, processId, step });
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

  if (loading && processes.length === 0) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-600/25'>
            <ShieldCheck className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Procesos de Aprobación
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Configura qué procesos requieren autorización y quién puede
              aprobarlos
            </p>
          </div>
        </div>
      </div>

      {/* Info banner */}
      <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4 mb-6'>
        <div className='flex items-start gap-3'>
          <Info
            size={20}
            className='text-blue-600 dark:text-blue-400 mt-0.5 shrink-0'
          />
          <div className='text-sm text-blue-800 dark:text-blue-200'>
            <p className='font-medium mb-1'>¿Cómo funciona?</p>
            <ul className='space-y-1 text-blue-700 dark:text-blue-300'>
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
        <div className='flex gap-2 mb-6 flex-wrap'>
          <button
            onClick={() => setFilterModule("")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              !filterModule
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            Todos
          </button>
          {modules.map((mod) => (
            <button
              key={mod}
              onClick={() => setFilterModule(mod)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterModule === mod
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {MODULE_LABELS[mod] || mod}
            </button>
          ))}
        </div>
      )}

      {/* Procesos agrupados */}
      {Object.entries(groupedProcesses).map(([module, moduleProcesses]) => (
        <div key={module} className='mb-8'>
          <h2 className='text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2'>
            <Building2 size={18} className='text-gray-400' />
            {MODULE_LABELS[module] || module}
          </h2>
          <div className='space-y-4'>
            {moduleProcesses.map((process) => (
              <ProcessCard
                key={process.id}
                process={process}
                formData={formData}
                onToggle={handleToggle}
                onAddStep={handleAddStep}
                onEditStep={handleEditStep}
                onDeleteStep={handleDeleteStep}
              />
            ))}
          </div>
        </div>
      ))}

      {processes.length === 0 && !loading && (
        <div className='text-center py-20 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600'>
          <ShieldCheck size={48} className='mx-auto mb-4 text-gray-400' />
          <h3 className='text-xl font-bold text-gray-800 dark:text-white mb-2'>
            No hay procesos configurados
          </h3>
          <p className='text-gray-500 dark:text-gray-400'>
            Los procesos de aprobación se crean automáticamente con los módulos
            del sistema
          </p>
        </div>
      )}

      {/* Modal de regla */}
      <StepFormModal
        isOpen={stepModal.open}
        onClose={() =>
          setStepModal({ open: false, processId: null, step: null })
        }
        step={stepModal.step}
        processId={stepModal.processId}
        formData={formData}
        onSave={handleSaveStep}
        saving={saving}
      />
    </div>
  );
};

export default ApprovalConfig;

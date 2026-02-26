import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  ChevronRight,
  ChevronDown,
  Users,
  FolderTree,
  User,
  Briefcase,
  MapPin,
} from "lucide-react";
import Select from "react-select";
import {
  useDepartments,
  useEmployees,
} from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../contexts/WorkspaceContext";
import { Modal, Badge, DynamicIcon } from "../../../components/sistema";
import { enterprisesAPI } from "../../../services/api";

// Estilos personalizados para react-select
const selectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "var(--select-bg, #fff)",
    borderColor: state.isFocused ? "#6366f1" : "#d1d5db",
    borderRadius: "0.5rem",
    minHeight: "42px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(99, 102, 241, 0.2)" : "none",
    "&:hover": { borderColor: "#6366f1" },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "var(--select-bg, #fff)",
    borderRadius: "0.5rem",
    boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
    zIndex: 50,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#6366f1"
      : state.isFocused
        ? "#eef2ff"
        : "transparent",
    color: state.isSelected ? "#fff" : "#374151",
    "&:active": { backgroundColor: "#c7d2fe" },
  }),
  singleValue: (base) => ({
    ...base,
    color: "var(--select-text, #374151)",
  }),
  input: (base) => ({
    ...base,
    color: "var(--select-text, #374151)",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#9ca3af",
  }),
};

const DepartmentFormModal = ({
  isOpen,
  onClose,
  department,
  enterprises,
  onSave,
  saving,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    enterprise_id: "",
    parent_id: null,
    manager_id: null,
    is_active: true,
  });

  // Convertir enterprises a formato react-select
  const enterpriseOptions = enterprises.map((ent) => ({
    value: ent.id,
    label: ent.name,
  }));

  useEffect(() => {
    if (department) {
      setFormData({
        name: department.name || "",
        description: department.description || "",
        enterprise_id:
          department.enterpriseId || department.enterprise_id || "",
        parent_id: department.parentId || department.parent_id || null,
        manager_id: department.managerId || department.manager_id || null,
        is_active: department.isActive ?? department.is_active ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        enterprise_id: enterprises[0]?.id || "",
        parent_id: null,
        manager_id: null,
        is_active: true,
      });
    }
  }, [department, enterprises, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const selectedEnterprise = enterpriseOptions.find(
    (opt) => String(opt.value) === String(formData.enterprise_id),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={department ? "Editar Departamento" : "Nuevo Departamento"}
    >
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            <Building2 size={14} className='inline mr-1' />
            Empresa *
          </label>
          <Select
            value={selectedEnterprise}
            onChange={(option) =>
              setFormData({ ...formData, enterprise_id: option?.value || "" })
            }
            options={enterpriseOptions}
            placeholder='Buscar empresa...'
            isClearable
            isSearchable
            styles={selectStyles}
            noOptionsMessage={() => "No hay empresas"}
            className='react-select-container'
            classNamePrefix='react-select'
          />
        </div>

        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Nombre *
          </label>
          <input
            type='text'
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            placeholder='Nombre del departamento'
            required
          />
        </div>

        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Descripción
          </label>
          <textarea
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            rows={3}
            placeholder='Descripción del departamento...'
          />
        </div>

        <div className='flex items-center gap-2'>
          <input
            type='checkbox'
            id='dept_is_active'
            checked={formData.is_active}
            onChange={(e) =>
              setFormData({ ...formData, is_active: e.target.checked })
            }
            className='w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500'
          />
          <label
            htmlFor='dept_is_active'
            className='text-sm text-gray-700 dark:text-gray-300'
          >
            Departamento activo
          </label>
        </div>

        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-600'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={saving || !formData.enterprise_id}
            className='px-6 py-2 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-lg shadow-lg shadow-teal-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {saving
              ? "Guardando..."
              : department
                ? "Actualizar"
                : "Crear Departamento"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ===== CONSTANTS PARA RELACIONES DE ÁREAS =====

const RELATIONSHIP_LABELS = {
  manages: "Administra",
  operates_in: "Opera en",
  supports: "Da soporte",
};

const RELATIONSHIP_COLORS = {
  manages: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  operates_in:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  supports:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
};

// Modal para gestionar áreas vinculadas a un departamento
const AreaManagementModal = ({
  isOpen,
  onClose,
  department,
  areaFunctions,
}) => {
  const [areas, setAreas] = useState([]);
  const [available, setAvailable] = useState([]);
  const [loadingAreas, setLoadingAreas] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    area_id: "",
    relationship_type: "operates_in",
    is_primary: false,
    notes: "",
  });
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  useEffect(() => {
    if (isOpen && department) loadAreas();
  }, [isOpen, department]);

  const loadAreas = async () => {
    setLoadingAreas(true);
    try {
      const [a, av] = await Promise.all([
        areaFunctions.getDepartmentAreas(department.id),
        areaFunctions.getAvailableAreas(department.id),
      ]);
      setAreas(a);
      setAvailable(av);
    } catch (err) {
      console.error("Error loading areas:", err);
    } finally {
      setLoadingAreas(false);
    }
  };

  const handleAssign = async () => {
    if (!addForm.area_id) return;
    try {
      await areaFunctions.assignArea(department.id, addForm);
      alert.success("Área vinculada al departamento");
      setShowAdd(false);
      setAddForm({
        area_id: "",
        relationship_type: "operates_in",
        is_primary: false,
        notes: "",
      });
      loadAreas();
    } catch (err) {
      alert.error(err.message);
    }
  };

  const handleUnassign = async (areaId, areaName) => {
    const confirmed = await confirmDelete(
      `¿Desvincular el área "${areaName}"?`,
    );
    if (confirmed) {
      try {
        await areaFunctions.unassignArea(department.id, areaId);
        alert.success("Área desvinculada");
        loadAreas();
      } catch (err) {
        alert.error(err.message);
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Áreas - ${department?.name || ""}`}
    >
      <div className='space-y-4'>
        {loadingAreas ? (
          <div className='flex justify-center py-8'>
            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600' />
          </div>
        ) : (
          <>
            {/* Áreas asignadas */}
            {areas.length > 0 ? (
              <div className='space-y-2'>
                {areas.map((area) => {
                  const relType =
                    area.pivot?.relationshipType ||
                    area.pivot?.relationship_type ||
                    "operates_in";
                  return (
                    <div
                      key={area.id}
                      className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg'
                    >
                      <div className='flex items-center gap-3 min-w-0'>
                        <MapPin
                          size={16}
                          className='shrink-0 text-teal-600 dark:text-teal-400'
                        />
                        <div className='min-w-0'>
                          <p className='font-medium text-gray-900 dark:text-white truncate'>
                            {area.name}
                          </p>
                          <div className='flex items-center gap-2 mt-0.5'>
                            <span
                              className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${
                                RELATIONSHIP_COLORS[relType] ||
                                RELATIONSHIP_COLORS.operates_in
                              }`}
                            >
                              {RELATIONSHIP_LABELS[relType] || "Opera en"}
                            </span>
                            {(area.pivot?.isPrimary ??
                              area.pivot?.is_primary) && (
                              <span className='px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-full font-medium'>
                                Principal
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleUnassign(area.id, area.name)}
                        className='p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors shrink-0'
                        title='Desvincular'
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className='text-center py-6 text-gray-500 dark:text-gray-400'>
                <MapPin size={32} className='mx-auto mb-2 opacity-50' />
                <p className='text-sm'>No hay áreas vinculadas</p>
              </div>
            )}

            {/* Formulario para agregar */}
            {showAdd ? (
              <div className='p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg space-y-3 border border-teal-200 dark:border-teal-700'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Área *
                  </label>
                  <select
                    value={addForm.area_id}
                    onChange={(e) =>
                      setAddForm({ ...addForm, area_id: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  >
                    <option value=''>Seleccionar área...</option>
                    {available.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Tipo de relación
                  </label>
                  <select
                    value={addForm.relationship_type}
                    onChange={(e) =>
                      setAddForm({
                        ...addForm,
                        relationship_type: e.target.value,
                      })
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  >
                    <option value='operates_in'>Opera en</option>
                    <option value='manages'>Administra</option>
                    <option value='supports'>Da soporte</option>
                  </select>
                </div>
                <div className='flex items-center gap-2'>
                  <input
                    type='checkbox'
                    id='is_primary_area'
                    checked={addForm.is_primary}
                    onChange={(e) =>
                      setAddForm({ ...addForm, is_primary: e.target.checked })
                    }
                    className='w-4 h-4 text-teal-600 border-gray-300 rounded'
                  />
                  <label
                    htmlFor='is_primary_area'
                    className='text-sm text-gray-700 dark:text-gray-300'
                  >
                    Área principal
                  </label>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Notas
                  </label>
                  <input
                    type='text'
                    value={addForm.notes}
                    onChange={(e) =>
                      setAddForm({ ...addForm, notes: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                    placeholder='Notas opcionales...'
                  />
                </div>
                <div className='flex gap-2'>
                  <button
                    onClick={handleAssign}
                    disabled={!addForm.area_id}
                    className='px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm disabled:opacity-50'
                  >
                    Vincular
                  </button>
                  <button
                    onClick={() => setShowAdd(false)}
                    className='px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-lg text-sm'
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              available.length > 0 && (
                <button
                  onClick={() => setShowAdd(true)}
                  className='flex items-center gap-2 px-4 py-2 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-lg transition-colors text-sm font-medium w-full justify-center border border-dashed border-teal-300 dark:border-teal-600'
                >
                  <Plus size={16} />
                  Vincular Área
                </button>
              )
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

// ===== COMPONENTES DEL ÁRBOL ORGANIZACIONAL =====

// Componente para mostrar un empleado en el árbol
const EmployeeTreeItem = ({ employee }) => {
  const photoUrl = employee.photo || employee.photoUrl;
  const position =
    employee.position?.name || employee.positionName || "Sin puesto";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className='flex items-center gap-3 py-2 px-3 ml-12 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
    >
      {/* Línea conectora */}
      <div className='absolute left-[52px] w-4 h-0.5 bg-purple-300 dark:bg-purple-500/50' />

      {/* Avatar del empleado */}
      <div className='relative flex-shrink-0'>
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={employee.fullName || employee.full_name}
            className='w-8 h-8 rounded-full object-cover border-2 border-purple-200 dark:border-purple-600'
          />
        ) : (
          <div className='w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center'>
            <User size={14} className='text-white' />
          </div>
        )}
      </div>

      {/* Info del empleado */}
      <div className='flex-grow min-w-0'>
        <p className='text-sm font-medium text-gray-800 dark:text-gray-200 truncate'>
          {employee.fullName ||
            employee.full_name ||
            `${employee.firstName || employee.first_name} ${employee.lastName || employee.last_name}`}
        </p>
        <p className='text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1'>
          <Briefcase size={10} />
          {position}
        </p>
      </div>
    </motion.div>
  );
};

// Componente para mostrar un departamento con sus empleados
const DepartmentTreeItem = ({
  department,
  employees = [],
  onEdit,
  onDelete,
  onManageAreas,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const deptEmployees = employees.filter(
    (emp) => (emp.departmentId || emp.department_id) === department.id,
  );
  const hasEmployees = deptEmployees.length > 0;
  const isActive = department.isActive ?? department.is_active ?? true;

  return (
    <div className='relative ml-8'>
      {/* Línea vertical conectora */}
      <div className='absolute left-[19px] top-0 w-0.5 h-full bg-blue-300 dark:bg-blue-500/50' />

      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className={`flex items-center gap-3 p-3 my-1 rounded-xl transition-all duration-200 hover:shadow-md relative ${
          isActive
            ? "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600"
            : "bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-600 opacity-60"
        }`}
      >
        {/* Línea horizontal conectora */}
        <div className='absolute -left-4 top-1/2 w-4 h-0.5 bg-teal-300 dark:bg-teal-500/50' />

        {/* Botón expandir */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          disabled={!hasEmployees}
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
            hasEmployees
              ? "bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
              : "bg-transparent cursor-default"
          }`}
        >
          {hasEmployees && (
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRight
                size={16}
                className='text-blue-500 dark:text-blue-400'
              />
            </motion.div>
          )}
        </button>

        {/* Ícono del departamento */}
        <div className='flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg'>
          <FolderTree size={20} className='text-white' />
        </div>

        {/* Información del departamento */}
        <div className='flex-grow min-w-0'>
          <div className='flex items-center gap-2'>
            <h4 className='font-semibold text-gray-900 dark:text-white truncate'>
              {department.name}
            </h4>
            {!isActive && (
              <Badge variant='secondary' size='sm'>
                Inactivo
              </Badge>
            )}
          </div>
          {department.description && (
            <p className='text-sm text-gray-500 dark:text-gray-400 truncate'>
              {department.description}
            </p>
          )}
        </div>

        {/* Contadores */}
        <div className='flex items-center gap-2'>
          {department.areas && department.areas.length > 0 && (
            <button
              onClick={() => onManageAreas(department)}
              className='flex items-center gap-1 px-3 py-1.5 bg-teal-50 dark:bg-teal-900/30 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors'
              title='Gestionar áreas'
            >
              <MapPin
                size={14}
                className='text-teal-500 dark:text-teal-400'
              />
              <span className='text-sm font-medium text-teal-700 dark:text-teal-300'>
                {department.areas.length}
              </span>
            </button>
          )}
          <div className='flex items-center gap-1 px-3 py-1.5 bg-purple-50 dark:bg-purple-900/30 rounded-lg'>
            <Users
              size={14}
              className='text-purple-500 dark:text-purple-400'
            />
            <span className='text-sm font-medium text-purple-700 dark:text-purple-300'>
              {deptEmployees.length}
            </span>
          </div>
        </div>

        {/* Acciones */}
        <div className='flex items-center gap-1'>
          <button
            onClick={() => onManageAreas(department)}
            className='p-2 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/30 rounded-lg transition-colors'
            title='Áreas'
          >
            <MapPin size={16} />
          </button>
          <button
            onClick={() => onEdit(department)}
            className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
            title='Editar'
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete(department)}
            className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
            title='Eliminar'
          >
            <Trash2 size={16} />
          </button>
        </div>
      </motion.div>

      {/* Lista de empleados */}
      <AnimatePresence>
        {isExpanded && hasEmployees && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className='relative ml-4'
          >
            {deptEmployees.map((employee) => (
              <EmployeeTreeItem key={employee.id} employee={employee} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Componente para mostrar una empresa con sus departamentos
const EnterpriseTreeItem = ({
  enterprise,
  departments,
  employees,
  onEdit,
  onDelete,
  onManageAreas,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const enterpriseDepts = departments.filter(
    (dept) => (dept.enterpriseId || dept.enterprise_id) === enterprise.id,
  );
  const hasDepartments = enterpriseDepts.length > 0;
  const totalEmployees = employees.filter((emp) =>
    enterpriseDepts.some(
      (d) => d.id === (emp.departmentId || emp.department_id),
    ),
  ).length;

  return (
    <div className='relative mb-4'>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className='flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 border border-teal-200 dark:border-teal-700/50 shadow-sm hover:shadow-md transition-all'
      >
        {/* Botón expandir */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          disabled={!hasDepartments}
          className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            hasDepartments
              ? "bg-teal-100 dark:bg-teal-800/50 hover:bg-teal-200 dark:hover:bg-teal-800 cursor-pointer"
              : "bg-transparent cursor-default"
          }`}
        >
          {hasDepartments && (
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRight
                size={20}
                className='text-teal-600 dark:text-teal-400'
              />
            </motion.div>
          )}
        </button>

        {/* Logo/Ícono de empresa */}
        <div className='flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/30'>
          <Building2 size={24} className='text-white' />
        </div>

        {/* Información de empresa */}
        <div className='flex-grow min-w-0'>
          <h3 className='text-lg font-bold text-teal-800 dark:text-teal-200 truncate'>
            {enterprise.name}
          </h3>
          <p className='text-sm text-teal-600 dark:text-teal-400'>
            {enterpriseDepts.length} departamentos • {totalEmployees} empleados
          </p>
        </div>

        {/* Badges informativos */}
        <div className='flex items-center gap-2'>
          <div className='flex items-center gap-1 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/40 rounded-lg'>
            <FolderTree
              size={14}
              className='text-blue-600 dark:text-blue-400'
            />
            <span className='text-sm font-semibold text-blue-700 dark:text-blue-300'>
              {enterpriseDepts.length}
            </span>
          </div>
          <div className='flex items-center gap-1 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/40 rounded-lg'>
            <Users size={14} className='text-purple-600 dark:text-purple-400' />
            <span className='text-sm font-semibold text-purple-700 dark:text-purple-300'>
              {totalEmployees}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Departamentos de esta empresa */}
      <AnimatePresence>
        {isExpanded && hasDepartments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className='relative mt-2 ml-6'
          >
            {/* Línea vertical del árbol */}
            <div className='absolute left-0 top-0 w-0.5 h-full bg-teal-300 dark:bg-teal-500/50' />

            {enterpriseDepts.map((dept) => (
              <DepartmentTreeItem
                key={dept.id}
                department={dept}
                employees={employees}
                onEdit={onEdit}
                onDelete={onDelete}
                onManageAreas={onManageAreas}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const DepartamentosView = () => {
  const { submodule } = useWorkspace();
  const {
    departments,
    loading,
    loadDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentAreas,
    getAvailableAreas,
    assignArea,
    updateAreaRelation,
    unassignArea,
  } = useDepartments();

  const { employees, loadEmployees } = useEmployees(false);

  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [enterprises, setEnterprises] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [viewMode, setViewMode] = useState("tree"); // tree | list
  const [saving, setSaving] = useState(false);
  const [loadingTree, setLoadingTree] = useState(true);
  const [areaModalDept, setAreaModalDept] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoadingTree(true);
    try {
      await Promise.all([
        loadEnterprises(),
        loadDepartments(),
        loadAllEmployees(),
      ]);
    } finally {
      setLoadingTree(false);
    }
  };

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error cargando empresas:", err);
    }
  };

  const loadAllEmployees = async () => {
    try {
      const data = await loadEmployees({ per_page: 1000, is_active: true });
      setAllEmployees(data || []);
    } catch (err) {
      console.error("Error cargando empleados:", err);
    }
  };

  const handleCreate = () => {
    setSelectedDepartment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (department) => {
    setSelectedDepartment(department);
    setIsModalOpen(true);
  };

  const handleDelete = async (department) => {
    const confirmed = await confirmDelete(
      `¿Eliminar el departamento "${department.name}"?`,
    );
    if (confirmed) {
      try {
        await deleteDepartment(department.id);
        await loadDepartments();
        alert.success("Departamento eliminado");
      } catch (err) {
        alert.error(err.message);
      }
    }
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (selectedDepartment) {
        await updateDepartment(selectedDepartment.id, data);
        alert.success("Departamento actualizado exitosamente");
      } else {
        await createDepartment(data);
        alert.success("Departamento creado exitosamente");
      }
      await loadDepartments();
      setIsModalOpen(false);
    } catch (err) {
      alert.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Obtener empresas que tienen departamentos
  const enterprisesWithDepts = enterprises.filter((ent) =>
    departments.some(
      (dept) => (dept.enterpriseId || dept.enterprise_id) === ent.id,
    ),
  );

  if ((loading || loadingTree) && departments.length === 0) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl shadow-lg shadow-teal-500/25'>
            <DynamicIcon
              name={submodule?.icon || "FolderTree"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Catálogo de Departamentos"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {departments?.length || 0} departamentos registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          {/* Toggle Vista */}
          <div className='flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1'>
            <button
              onClick={() => setViewMode("tree")}
              className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
                viewMode === "tree"
                  ? "bg-white dark:bg-gray-600 text-teal-600 dark:text-teal-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <FolderTree size={16} />
              <span className='hidden sm:inline'>Árbol</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-white dark:bg-gray-600 text-teal-600 dark:text-teal-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Building2 size={16} />
              <span className='hidden sm:inline'>Lista</span>
            </button>
          </div>

          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-xl shadow-lg shadow-teal-600/20 transition-all hover:shadow-xl hover:shadow-teal-600/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Departamento
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div className='bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-600 overflow-hidden'>
        {viewMode === "tree" ? (
          <div className='p-4'>
            {enterprisesWithDepts.length > 0 ? (
              enterprisesWithDepts.map((enterprise) => (
                <EnterpriseTreeItem
                  key={enterprise.id}
                  enterprise={enterprise}
                  departments={departments}
                  employees={allEmployees}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onManageAreas={(dept) => setAreaModalDept(dept)}
                />
              ))
            ) : (
              <div className='text-center py-20'>
                <div className='inline-block p-6 bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-gray-700 dark:to-gray-600 rounded-full mb-6'>
                  <FolderTree className='w-16 h-16 text-teal-600 dark:text-teal-400' />
                </div>
                <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
                  No hay departamentos registrados
                </h3>
                <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
                  Comienza agregando los departamentos de tu organización
                </p>
                <button
                  onClick={handleCreate}
                  className='inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-xl shadow-lg shadow-teal-600/30 transition-all hover:shadow-xl hover:shadow-teal-600/40 font-semibold'
                >
                  <Plus className='w-5 h-5' />
                  Crear Primer Departamento
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            {departments.length > 0 ? (
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-600'>
                <thead className='bg-gray-50 dark:bg-gray-800/50'>
                  <tr>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Departamento
                    </th>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Empresa
                    </th>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Empleados
                    </th>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Áreas
                    </th>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Estado
                    </th>
                    <th className='px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-600'>
                  {departments.map((dept, index) => (
                    <motion.tr
                      key={dept.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/50 group'
                    >
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='flex items-center gap-3'>
                          <div className='w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center'>
                            <FolderTree className='w-5 h-5 text-white' />
                          </div>
                          <span className='font-medium text-gray-900 dark:text-white'>
                            {dept.name}
                          </span>
                        </div>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <span className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                          <Building2 size={14} />
                          {dept.enterprise?.name || "-"}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <span className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                          <Users size={14} />
                          {dept.employeesCount || dept.employees_count || 0}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <button
                          onClick={() => setAreaModalDept(dept)}
                          className='flex items-center gap-2 text-teal-600 dark:text-teal-400 hover:underline text-sm'
                        >
                          <MapPin size={14} />
                          {dept.areas?.length || 0} áreas
                        </button>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <Badge
                          variant={
                            dept.isActive || dept.is_active
                              ? "success"
                              : "secondary"
                          }
                        >
                          {dept.isActive || dept.is_active
                            ? "Activo"
                            : "Inactivo"}
                        </Badge>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-right'>
                        <div className='flex items-center justify-end gap-2'>
                          <button
                            onClick={() => handleEdit(dept)}
                            className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(dept)}
                            className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className='text-center py-20'>
                <FolderTree size={48} className='mx-auto mb-4 text-gray-400' />
                <p className='text-gray-500 dark:text-gray-400'>
                  No hay departamentos registrados
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <DepartmentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        department={selectedDepartment}
        enterprises={enterprises}
        onSave={handleSave}
        saving={saving}
      />

      <AreaManagementModal
        isOpen={!!areaModalDept}
        onClose={() => setAreaModalDept(null)}
        department={areaModalDept}
        areaFunctions={{
          getDepartmentAreas,
          getAvailableAreas,
          assignArea,
          updateAreaRelation,
          unassignArea,
        }}
      />
    </div>
  );
};

export default DepartamentosView;

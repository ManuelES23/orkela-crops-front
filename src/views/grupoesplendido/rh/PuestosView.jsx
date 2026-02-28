import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Users,
  Search,
  Building2,
  FolderTree,
  LayoutGrid,
  List,
  TrendingUp,
  Award,
  Crown,
  Shield,
} from "lucide-react";
import Select from "react-select";
import {
  usePositions,
  useDepartments,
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

// Modal de formulario de puesto
const APPROVAL_SCOPE_LABELS = {
  own_department: "Solo su departamento",
  child_departments: "Departamento e hijos",
  enterprise: "Toda la empresa",
};

const PositionFormModal = ({
  isOpen,
  onClose,
  position,
  enterprises,
  departments,
  hierarchyLevels = {},
  onSave,
  saving,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    enterprise_id: "",
    department_id: "",
    min_salary: "",
    max_salary: "",
    hierarchy_level: "7",
    can_approve: false,
    approval_scope: "own_department",
    is_active: true,
  });

  // Convertir a opciones de react-select
  const enterpriseOptions = enterprises.map((ent) => ({
    value: ent.id,
    label: ent.name,
  }));

  // Filtrar departamentos por empresa seleccionada
  const filteredDepartments = departments.filter(
    (dept) =>
      !formData.enterprise_id ||
      String(dept.enterpriseId || dept.enterprise_id) ===
        String(formData.enterprise_id),
  );

  const departmentOptions = filteredDepartments.map((dept) => ({
    value: dept.id,
    label: dept.name,
  }));

  useEffect(() => {
    if (position) {
      setFormData({
        name: position.name || "",
        description: position.description || "",
        enterprise_id: position.enterpriseId || position.enterprise_id || "",
        department_id: position.departmentId || position.department_id || "",
        min_salary: position.minSalary || position.min_salary || "",
        max_salary: position.maxSalary || position.max_salary || "",
        hierarchy_level: String(
          position.hierarchyLevel ?? position.hierarchy_level ?? 7,
        ),
        can_approve: position.canApprove ?? position.can_approve ?? false,
        approval_scope:
          position.approvalScope || position.approval_scope || "own_department",
        is_active: position.isActive ?? position.is_active ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        enterprise_id: "",
        department_id: "",
        min_salary: "",
        max_salary: "",
        hierarchy_level: "7",
        can_approve: false,
        approval_scope: "own_department",
        is_active: true,
      });
    }
  }, [position, isOpen]);

  const handleEnterpriseChange = (option) => {
    setFormData({
      ...formData,
      enterprise_id: option?.value || "",
      department_id: "", // Reset departamento al cambiar empresa
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      min_salary: formData.min_salary ? parseFloat(formData.min_salary) : null,
      max_salary: formData.max_salary ? parseFloat(formData.max_salary) : null,
      hierarchy_level: parseInt(formData.hierarchy_level) || 7,
    });
  };

  const selectedEnterprise = enterpriseOptions.find(
    (opt) => String(opt.value) === String(formData.enterprise_id),
  );

  const selectedDepartment = departmentOptions.find(
    (opt) => String(opt.value) === String(formData.department_id),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={position ? "Editar Puesto" : "Nuevo Puesto"}
    >
      <form onSubmit={handleSubmit} className='space-y-4'>
        {/* Empresa */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            <Building2 size={14} className='inline mr-1' />
            Empresa *
          </label>
          <Select
            value={selectedEnterprise}
            onChange={handleEnterpriseChange}
            options={enterpriseOptions}
            placeholder='Buscar empresa...'
            isClearable
            isSearchable
            styles={selectStyles}
            noOptionsMessage={() => "No hay empresas"}
          />
        </div>

        {/* Departamento */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            <FolderTree size={14} className='inline mr-1' />
            Departamento
          </label>
          <Select
            value={selectedDepartment}
            onChange={(option) =>
              setFormData({ ...formData, department_id: option?.value || "" })
            }
            options={departmentOptions}
            placeholder={
              formData.enterprise_id
                ? "Buscar departamento..."
                : "Primero seleccione una empresa"
            }
            isClearable
            isSearchable
            isDisabled={!formData.enterprise_id}
            styles={selectStyles}
            noOptionsMessage={() => "No hay departamentos"}
          />
        </div>

        {/* Nombre */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Nombre del Puesto *
          </label>
          <input
            type='text'
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
            placeholder='Ej: Gerente de Operaciones'
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Descripción
          </label>
          <textarea
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
            rows={3}
            placeholder='Descripción de las responsabilidades del puesto...'
          />
        </div>

        {/* Salarios */}
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Salario Mínimo
            </label>
            <div className='relative'>
              <DollarSign
                size={16}
                className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
              />
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.min_salary}
                onChange={(e) =>
                  setFormData({ ...formData, min_salary: e.target.value })
                }
                className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
                placeholder='0.00'
              />
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Salario Máximo
            </label>
            <div className='relative'>
              <DollarSign
                size={16}
                className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
              />
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.max_salary}
                onChange={(e) =>
                  setFormData({ ...formData, max_salary: e.target.value })
                }
                className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
                placeholder='0.00'
              />
            </div>
          </div>
        </div>

        {/* Jerarquía Organizacional */}
        <div className='p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg space-y-3'>
          <h4 className='text-sm font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-2'>
            <Crown size={14} />
            Jerarquía Organizacional
          </h4>

          {/* Nivel Jerárquico */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Nivel Jerárquico
            </label>
            <select
              value={formData.hierarchy_level}
              onChange={(e) =>
                setFormData({ ...formData, hierarchy_level: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
            >
              {Array.isArray(hierarchyLevels) &&
                hierarchyLevels.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.value}. {item.label}
                  </option>
                ))}
            </select>
          </div>

          {/* Puede Aprobar */}
          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              id='can_approve'
              checked={formData.can_approve}
              onChange={(e) =>
                setFormData({ ...formData, can_approve: e.target.checked })
              }
              className='w-4 h-4 text-indigo-600 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500'
            />
            <label
              htmlFor='can_approve'
              className='text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1'
            >
              <Shield size={14} className='text-emerald-600' />
              Puede aprobar solicitudes
            </label>
          </div>

          {/* Alcance de Aprobación */}
          {formData.can_approve && (
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Alcance de Aprobación
              </label>
              <select
                value={formData.approval_scope}
                onChange={(e) =>
                  setFormData({ ...formData, approval_scope: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
              >
                <option value='own_department'>Solo su departamento</option>
                <option value='child_departments'>Departamento e hijos</option>
                <option value='enterprise'>Toda la empresa</option>
              </select>
            </div>
          )}
        </div>

        {/* Activo */}
        <div className='flex items-center gap-2'>
          <input
            type='checkbox'
            id='pos_is_active'
            checked={formData.is_active}
            onChange={(e) =>
              setFormData({ ...formData, is_active: e.target.checked })
            }
            className='w-4 h-4 text-indigo-600 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500'
          />
          <label
            htmlFor='pos_is_active'
            className='text-sm text-gray-700 dark:text-gray-300'
          >
            Puesto activo
          </label>
        </div>

        {/* Botones */}
        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-600'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-lg transition-colors dark:hover:bg-gray-600'
          >
            Cancelar
          </button>
          <button
            type='submit'
            disabled={saving || !formData.enterprise_id}
            className='px-6 py-2 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-lg shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {saving ? "Guardando..." : position ? "Actualizar" : "Crear Puesto"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const PuestosView = () => {
  const { submodule } = useWorkspace();
  const {
    positions,
    loading,
    createPosition,
    updatePosition,
    deletePosition,
    getHierarchyLevels,
  } = usePositions();

  const { departments, loadDepartments } = useDepartments(false);
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterEnterprise, setFilterEnterprise] = useState("");
  const [enterprises, setEnterprises] = useState([]);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [hierarchyLevels, setHierarchyLevels] = useState([]);

  useEffect(() => {
    loadDepartments();
    loadEnterprises();
    loadHierarchyLevels();
  }, [loadDepartments]);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error cargando empresas:", err);
    }
  };

  const loadHierarchyLevels = async () => {
    try {
      const levels = await getHierarchyLevels();
      setHierarchyLevels(levels);
    } catch (err) {
      console.error("Error cargando niveles jerárquicos:", err);
    }
  };

  const handleCreate = () => {
    setSelectedPosition(null);
    setIsModalOpen(true);
  };

  const handleEdit = (position) => {
    setSelectedPosition(position);
    setIsModalOpen(true);
  };

  const handleDelete = async (position) => {
    const confirmed = await confirmDelete(
      `¿Eliminar el puesto "${position.name}"?`,
    );
    if (confirmed) {
      try {
        await deletePosition(position.id);
        alert.success("Puesto eliminado exitosamente");
      } catch (err) {
        alert.error(err.message);
      }
    }
  };

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (selectedPosition) {
        await updatePosition(selectedPosition.id, data);
        alert.success("Puesto actualizado exitosamente");
      } else {
        await createPosition(data);
        alert.success("Puesto creado exitosamente");
      }
      setIsModalOpen(false);
    } catch (err) {
      alert.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredPositions = positions.filter((pos) => {
    const matchesSearch =
      pos.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pos.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pos.enterprise?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment =
      !filterDepartment ||
      String(pos.departmentId || pos.department_id) ===
        String(filterDepartment);
    const matchesEnterprise =
      !filterEnterprise ||
      String(pos.enterpriseId || pos.enterprise_id) ===
        String(filterEnterprise);
    return matchesSearch && matchesDepartment && matchesEnterprise;
  });

  // Filtrar departamentos por empresa seleccionada
  const filteredDepartments = departments.filter(
    (dept) =>
      !filterEnterprise ||
      String(dept.enterpriseId || dept.enterprise_id) ===
        String(filterEnterprise),
  );

  const formatCurrency = (value) => {
    if (!value) return "-";
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(value);
  };

  if (loading && positions.length === 0) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Briefcase"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Catálogo de Puestos"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {positions?.length || 0} puestos registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          {/* Toggle Vista */}
          <div className='flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1'>
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
                viewMode === "grid"
                  ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white"
              }`}
            >
              <LayoutGrid size={16} />
              <span className='hidden sm:inline'>Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white"
              }`}
            >
              <List size={16} />
              <span className='hidden sm:inline'>Lista</span>
            </button>
          </div>

          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:shadow-xl hover:shadow-indigo-600/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Puesto
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 p-4 mb-6'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1 relative'>
            <Search
              size={18}
              className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
            />
            <input
              type='text'
              placeholder='Buscar puestos...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500'
            />
          </div>
          <select
            value={filterEnterprise}
            onChange={(e) => {
              setFilterEnterprise(e.target.value);
              setFilterDepartment(""); // Reset departamento
            }}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-w-[180px]'
          >
            <option value=''>Todas las empresas</option>
            {enterprises.map((ent) => (
              <option key={ent.id} value={ent.id}>
                {ent.name}
              </option>
            ))}
          </select>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-w-[200px]'
          >
            <option value=''>Todos los departamentos</option>
            {filteredDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {!filterEnterprise &&
                  dept.enterprise?.name &&
                  `[${dept.enterprise.name}] `}
                {dept.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lista de puestos */}
      {filteredPositions && filteredPositions.length > 0 ? (
        <AnimatePresence mode='wait'>
          {viewMode === "grid" ? (
            /* Vista Grid - Tarjetas */
            <motion.div
              key='grid'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
            >
              {filteredPositions.map((position, index) => (
                <motion.div
                  key={position.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-600 hover:shadow-lg hover:border-indigo-300 dark:hover:border-indigo-500 transition-all overflow-hidden group'
                >
                  {/* Header de la tarjeta con gradiente */}
                  <div className='relative h-24 bg-linear-to-br from-indigo-500 via-indigo-600 to-purple-600 p-4'>
                    <div className='absolute top-3 right-3 flex gap-1'>
                      <button
                        onClick={() => handleEdit(position)}
                        className='p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm'
                        title='Editar'
                      >
                        <Edit size={14} className='text-white' />
                      </button>
                      <button
                        onClick={() => handleDelete(position)}
                        className='p-1.5 bg-white/20 hover:bg-red-500/80 rounded-lg transition-colors backdrop-blur-sm'
                        title='Eliminar'
                      >
                        <Trash2 size={14} className='text-white' />
                      </button>
                    </div>

                    {/* Badge de código */}
                    <div className='absolute bottom-3 left-4'>
                      <span className='px-2 py-1 bg-white/20 backdrop-blur-sm rounded-md text-xs font-bold text-white'>
                        {position.code || `#${position.id}`}
                      </span>
                    </div>

                    {/* Ícono flotante */}
                    <div className='absolute -bottom-6 right-4 w-14 h-14 bg-white dark:bg-gray-700 rounded-xl shadow-lg flex items-center justify-center border-2 border-white dark:border-gray-600 group-hover:scale-110 transition-transform'>
                      <Briefcase className='w-7 h-7 text-indigo-600 dark:text-indigo-400' />
                    </div>
                  </div>

                  {/* Contenido */}
                  <div className='p-4 pt-10'>
                    <div className='mb-3'>
                      <div className='flex items-center gap-2 mb-1'>
                        <h3 className='font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors'>
                          {position.name}
                        </h3>
                        {!(position.isActive ?? position.is_active ?? true) && (
                          <span className='px-1.5 py-0.5 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 text-xs rounded font-medium'>
                            Inactivo
                          </span>
                        )}
                      </div>
                      {(position.hierarchyLabel ||
                        position.hierarchy_label) && (
                        <div className='flex items-center gap-1.5 mb-1'>
                          <span className='inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs rounded-full font-medium'>
                            <Crown size={10} />
                            {position.hierarchyLabel ||
                              position.hierarchy_label}
                          </span>
                          {(position.canApprove ?? position.can_approve) && (
                            <span className='inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs rounded-full font-medium'>
                              <Shield size={10} />
                              Aprobador
                            </span>
                          )}
                        </div>
                      )}
                      {position.description && (
                        <p className='text-sm text-gray-500 dark:text-gray-400 line-clamp-2'>
                          {position.description}
                        </p>
                      )}
                    </div>

                    {/* Info de empresa y departamento */}
                    <div className='space-y-2 mb-4'>
                      {position.enterprise?.name && (
                        <div className='flex items-center gap-2 text-sm'>
                          <Building2
                            size={14}
                            className='text-gray-400 shrink-0'
                          />
                          <span className='text-gray-600 dark:text-gray-400 truncate'>
                            {position.enterprise.name}
                          </span>
                        </div>
                      )}
                      {position.department?.name && (
                        <div className='flex items-center gap-2 text-sm'>
                          <FolderTree
                            size={14}
                            className='text-gray-400 shrink-0'
                          />
                          <span className='text-gray-600 dark:text-gray-400 truncate'>
                            {position.department.name}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Stats de salario y empleados */}
                    <div className='flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700'>
                      <div className='flex items-center gap-1.5'>
                        <div className='p-1.5 bg-green-100 dark:bg-green-900/30 rounded-lg'>
                          <TrendingUp
                            size={14}
                            className='text-green-600 dark:text-green-400'
                          />
                        </div>
                        <div className='text-xs'>
                          <p className='text-gray-500 dark:text-gray-400'>
                            Salario
                          </p>
                          <p className='font-semibold text-gray-800 dark:text-gray-200'>
                            {formatCurrency(
                              position.minSalary || position.min_salary,
                            )}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-1.5'>
                        <div className='p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg'>
                          <Users
                            size={14}
                            className='text-purple-600 dark:text-purple-400'
                          />
                        </div>
                        <div className='text-xs text-right'>
                          <p className='text-gray-500 dark:text-gray-400'>
                            Empleados
                          </p>
                          <p className='font-semibold text-gray-800 dark:text-gray-200'>
                            {position.employeesCount ||
                              position.employees_count ||
                              0}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            /* Vista Lista - Tabla */
            <motion.div
              key='list'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden'
            >
              {/* Header de tabla */}
              <div className='grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                <div className='col-span-3'>Puesto</div>
                <div className='col-span-2'>Empresa</div>
                <div className='col-span-2'>Departamento</div>
                <div className='col-span-2'>Rango Salarial</div>
                <div className='col-span-1 text-center'>Empleados</div>
                <div className='col-span-1 text-center'>Estado</div>
                <div className='col-span-1 text-right'>Acciones</div>
              </div>

              {/* Filas */}
              <div className='divide-y divide-gray-100 dark:divide-gray-700'>
                {filteredPositions.map((position, index) => (
                  <motion.div
                    key={position.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className='grid grid-cols-12 gap-4 px-4 py-3 items-center hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group'
                  >
                    {/* Puesto */}
                    <div className='col-span-3 flex items-center gap-3 min-w-0'>
                      <div className='shrink-0 w-10 h-10 bg-linear-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center'>
                        <Briefcase className='w-5 h-5 text-white' />
                      </div>
                      <div className='min-w-0'>
                        <p className='font-medium text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors'>
                          {position.name}
                        </p>
                        <p className='text-xs text-gray-500 dark:text-gray-400'>
                          {position.code || `#${position.id}`}
                        </p>
                        {(position.hierarchyLabel ||
                          position.hierarchy_label) && (
                          <p className='text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-0.5'>
                            <Crown size={10} />
                            {position.hierarchyLabel ||
                              position.hierarchy_label}
                            {(position.canApprove ?? position.can_approve) && (
                              <span className='ml-1 text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5'>
                                <Shield size={10} /> Aprobador
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Empresa */}
                    <div className='col-span-2 min-w-0'>
                      <p className='text-sm text-gray-700 dark:text-gray-300 truncate'>
                        {position.enterprise?.name || "-"}
                      </p>
                    </div>

                    {/* Departamento */}
                    <div className='col-span-2 min-w-0'>
                      <p className='text-sm text-gray-700 dark:text-gray-300 truncate'>
                        {position.department?.name || "-"}
                      </p>
                    </div>

                    {/* Salario */}
                    <div className='col-span-2'>
                      <p className='text-sm font-medium text-gray-800 dark:text-gray-200'>
                        {formatCurrency(
                          position.minSalary || position.min_salary,
                        )}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        hasta{" "}
                        {formatCurrency(
                          position.maxSalary || position.max_salary,
                        )}
                      </p>
                    </div>

                    {/* Empleados */}
                    <div className='col-span-1 text-center'>
                      <span className='inline-flex items-center justify-center w-8 h-8 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-semibold'>
                        {position.employeesCount ||
                          position.employees_count ||
                          0}
                      </span>
                    </div>

                    {/* Estado */}
                    <div className='col-span-1 text-center'>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          (position.isActive ?? position.is_active ?? true)
                            ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                            : "bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        {(position.isActive ?? position.is_active ?? true)
                          ? "Activo"
                          : "Inactivo"}
                      </span>
                    </div>

                    {/* Acciones */}
                    <div className='col-span-1 flex items-center justify-end gap-1'>
                      <button
                        onClick={() => handleEdit(position)}
                        className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                        title='Editar'
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(position)}
                        className='p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                        title='Eliminar'
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        <div className='text-center py-20 bg-linear-to-br from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-700'>
          <div className='inline-block p-6 bg-white dark:bg-gray-800 rounded-full shadow-lg mb-6'>
            <Briefcase className='w-16 h-16 text-indigo-600' />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay puestos registrados
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza agregando los puestos de trabajo de tu organización
          </p>
          <button
            onClick={handleCreate}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:shadow-xl hover:shadow-indigo-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primer Puesto
          </button>
        </div>
      )}

      {/* Modal */}
      <PositionFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        position={selectedPosition}
        enterprises={enterprises}
        departments={departments}
        hierarchyLevels={hierarchyLevels}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
};

export default PuestosView;

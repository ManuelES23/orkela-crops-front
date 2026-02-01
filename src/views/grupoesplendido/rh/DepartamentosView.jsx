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
} from "lucide-react";
import Select from "react-select";
import { useDepartments } from "../../../hooks/grupoesplendido/rh";
import { useAlert } from "../../../hooks";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { Modal, Badge } from "../../../components/sistema";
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

        <div className='flex justify-end gap-3 pt-4 border-t dark:border-gray-700'>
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

const DepartmentTreeItem = ({ department, level = 0, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = department.children && department.children.length > 0;

  return (
    <div>
      <div
        className={`flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors ${
          level > 0 ? "ml-6" : ""
        }`}
      >
        <div className='flex items-center gap-2'>
          {hasChildren ? (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded'
            >
              {isExpanded ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>
          ) : (
            <span className='w-6' />
          )}
          <Building2 size={18} className='text-blue-500' />
          <span className='font-medium dark:text-white'>{department.name}</span>
          {!department.isActive && !department.is_active && (
            <Badge variant='secondary' size='sm'>
              Inactivo
            </Badge>
          )}
          {department.employeesCount > 0 && (
            <Badge variant='info' size='sm'>
              <Users size={12} className='mr-1' />
              {department.employeesCount || department.employees_count}
            </Badge>
          )}
        </div>
        <div className='flex gap-2'>
          <button
            onClick={() => onEdit(department)}
            className='p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded'
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => onDelete(department)}
            className='p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded'
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            {department.children.map((child) => (
              <DepartmentTreeItem
                key={child.id}
                department={child}
                level={level + 1}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const DepartamentosView = () => {
  const {
    departments,
    loading,
    loadDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentTree,
  } = useDepartments();

  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [enterprises, setEnterprises] = useState([]);
  const [treeView, setTreeView] = useState([]);
  const [viewMode, setViewMode] = useState("tree"); // tree | list
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEnterprises();
    loadTree();
  }, []);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error cargando empresas:", err);
    }
  };

  const loadTree = async () => {
    try {
      const tree = await getDepartmentTree();
      setTreeView(tree);
    } catch (err) {
      console.error("Error cargando árbol:", err);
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
        await loadTree();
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
      await loadTree();
      setIsModalOpen(false);
    } catch (err) {
      alert.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading && departments.length === 0) {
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
            <FolderTree className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Catálogo de Departamentos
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
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        {viewMode === "tree" ? (
          <div className='divide-y dark:divide-gray-700'>
            {treeView.length > 0 ? (
              treeView.map((dept) => (
                <DepartmentTreeItem
                  key={dept.id}
                  department={dept}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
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
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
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
                      Estado
                    </th>
                    <th className='px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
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
    </div>
  );
};

export default DepartamentosView;

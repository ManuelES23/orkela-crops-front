import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
} from "lucide-react";
import Select from "react-select";
import {
  usePositions,
  useDepartments,
} from "../../../hooks/grupoesplendido/rh";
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

// Modal de formulario de puesto
const PositionFormModal = ({
  isOpen,
  onClose,
  position,
  enterprises,
  departments,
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
            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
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
            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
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
                className='w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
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
                className='w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                placeholder='0.00'
              />
            </div>
          </div>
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
            className='w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500'
          />
          <label
            htmlFor='pos_is_active'
            className='text-sm text-gray-700 dark:text-gray-300'
          >
            Puesto activo
          </label>
        </div>

        {/* Botones */}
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
            className='px-6 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-lg shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {saving ? "Guardando..." : position ? "Actualizar" : "Crear Puesto"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const PuestosView = () => {
  const { positions, loading, createPosition, updatePosition, deletePosition } =
    usePositions();

  const { departments, loadDepartments } = useDepartments(false);
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [enterprises, setEnterprises] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadDepartments();
    loadEnterprises();
  }, [loadDepartments]);

  const loadEnterprises = async () => {
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || response || []);
    } catch (err) {
      console.error("Error cargando empresas:", err);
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
    return matchesSearch && matchesDepartment;
  });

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
          <div className='p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/25'>
            <Briefcase className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Catálogo de Puestos
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {positions?.length || 0} puestos registrados
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:shadow-xl hover:shadow-indigo-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Puesto
        </button>
      </div>

      {/* Filtros */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6'>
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
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            />
          </div>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className='px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white min-w-[200px]'
          >
            <option value=''>Todos los departamentos</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.enterprise?.name && `[${dept.enterprise.name}] `}
                {dept.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lista de puestos */}
      {filteredPositions && filteredPositions.length > 0 ? (
        <div className='space-y-3'>
          {filteredPositions.map((position, index) => (
            <motion.div
              key={position.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500 transition-all overflow-hidden group'
            >
              <div className='flex items-center gap-4 p-4'>
                {/* Código/ID Badge */}
                <div className='flex-shrink-0'>
                  <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-600 group-hover:border-indigo-200 dark:group-hover:border-indigo-500 transition-colors'>
                    <span className='text-xs font-bold text-gray-600 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors'>
                      {position.code || `#${position.id}`}
                    </span>
                  </div>
                </div>

                {/* Icono */}
                <div className='flex-shrink-0'>
                  <div className='w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform'>
                    <Briefcase className='w-7 h-7 text-white' />
                  </div>
                </div>

                {/* Info principal */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-1'>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate'>
                      {position.name}
                    </h3>
                    <Badge
                      variant={
                        position.isActive || position.is_active
                          ? "success"
                          : "secondary"
                      }
                    >
                      {position.isActive || position.is_active
                        ? "Activo"
                        : "Inactivo"}
                    </Badge>
                  </div>
                  <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400'>
                    {position.enterprise?.name && (
                      <span className='flex items-center gap-1'>
                        <Building2 size={14} />
                        {position.enterprise.name}
                      </span>
                    )}
                    {position.department?.name && (
                      <span className='flex items-center gap-1'>
                        <FolderTree size={14} />
                        {position.department.name}
                      </span>
                    )}
                    <span className='flex items-center gap-1'>
                      <DollarSign size={14} />
                      {formatCurrency(
                        position.minSalary || position.min_salary,
                      )}{" "}
                      -{" "}
                      {formatCurrency(
                        position.maxSalary || position.max_salary,
                      )}
                    </span>
                    <span className='flex items-center gap-1'>
                      <Users size={14} />
                      {position.employeesCount ||
                        position.employees_count ||
                        0}{" "}
                      empleados
                    </span>
                  </div>
                  {position.description && (
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1'>
                      {position.description}
                    </p>
                  )}
                </div>

                {/* Acciones */}
                <div className='flex-shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => handleEdit(position)}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-700 font-medium text-sm'
                  >
                    <Edit className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => handleDelete(position)}
                    className='flex items-center justify-center p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:hover:border-red-700'
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className='text-center py-20 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-700'>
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
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all hover:shadow-xl hover:shadow-indigo-600/40 font-semibold'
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
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
};

export default PuestosView;

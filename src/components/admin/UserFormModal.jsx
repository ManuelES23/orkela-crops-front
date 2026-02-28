import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  Lock,
  Shield,
  Users,
  Building2,
  Search,
} from "lucide-react";

/**
 * Modal para crear y editar usuarios
 * Permite crear usuarios manualmente o a partir de un empleado existente
 */
export const UserFormModal = ({
  isOpen,
  onClose,
  user,
  formData,
  setFormData,
  onSubmit,
  availableEmployees = [],
  loadingEmployees = false,
  onLoadEmployees,
}) => {
  const [createMode, setCreateMode] = useState("manual"); // 'manual' | 'employee'
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Reset al abrir/cerrar modal
  useEffect(() => {
    if (isOpen) {
      setCreateMode("manual");
      setSearchTerm("");
      setSelectedEmployee(null);
    }
  }, [isOpen]);

  // Cargar empleados cuando se cambia a modo empleado
  useEffect(() => {
    if (
      createMode === "employee" &&
      onLoadEmployees &&
      !user &&
      availableEmployees.length === 0 &&
      !loadingEmployees
    ) {
      onLoadEmployees();
    }
  }, [createMode, user]); // Solo depender de createMode y user para evitar loops

  const isEditing = !!user;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    // Auto-llenar datos del formulario desde el empleado
    setFormData((prev) => ({
      ...prev,
      name: employee.fullName || `${employee.firstName} ${employee.lastName}`,
      email: employee.email || "",
      phone: employee.phone || "",
      employeeId: employee.id,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  const filteredEmployees = availableEmployees.filter((emp) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      emp.fullName?.toLowerCase().includes(searchLower) ||
      emp.email?.toLowerCase().includes(searchLower) ||
      emp.employeeNumber?.toLowerCase().includes(searchLower) ||
      emp.department?.toLowerCase().includes(searchLower)
    );
  });

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <div
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Fixed */}
        <div className='bg-linear-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 px-6 py-5 border-b border-blue-200 dark:border-gray-700 shrink-0 rounded-t-2xl'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg'>
                <User className='w-6 h-6 text-white' />
              </div>
              <div>
                <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                  {isEditing ? "Editar Usuario" : "Nuevo Usuario"}
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                  {isEditing
                    ? "Actualiza los datos del usuario"
                    : "Crea un nuevo usuario en el sistema"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className='text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg'
            >
              <X className='w-6 h-6' />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className='flex-1 overflow-y-auto'>
          {/* Mode Selector (solo para nuevo usuario) */}
          {!isEditing && (
            <div className='px-6 pt-5'>
              <div className='flex gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl'>
                <button
                  type='button'
                  onClick={() => {
                    setCreateMode("manual");
                    setSelectedEmployee(null);
                    setFormData((prev) => ({
                      ...prev,
                      name: "",
                      email: "",
                      phone: "",
                      employeeId: null,
                    }));
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                    createMode === "manual"
                      ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white"
                  }`}
                >
                  <User className='w-4 h-4' />
                  Manual
                </button>
                <button
                  type='button'
                  onClick={() => setCreateMode("employee")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                    createMode === "employee"
                      ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white"
                  }`}
                >
                  <Users className='w-4 h-4' />
                  Desde Empleado
                </button>
              </div>
            </div>
          )}

          {/* Employee Selector */}
          {!isEditing && createMode === "employee" && (
            <div className='px-6 pt-4'>
              <div className='relative mb-3'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                <input
                  type='text'
                  placeholder='Buscar empleado por nombre, email o número...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              {loadingEmployees ? (
                <div className='py-8 text-center text-gray-500 dark:text-gray-400'>
                  <div className='animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2'></div>
                  <span>Cargando empleados...</span>
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className='py-8 text-center text-gray-500 dark:text-gray-400'>
                  <Users className='w-8 h-8 mx-auto mb-2 text-gray-300' />
                  <p className='text-sm'>No hay empleados disponibles</p>
                  <p className='text-xs text-gray-400 mt-1'>
                    Solo se muestran empleados activos sin cuenta de usuario
                  </p>
                </div>
              ) : (
                <div className='max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl divide-y'>
                  {filteredEmployees.map((employee) => (
                    <button
                      key={employee.id}
                      type='button'
                      onClick={() => handleEmployeeSelect(employee)}
                      className={`w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors ${
                        selectedEmployee?.id === employee.id
                          ? "bg-blue-50 border-l-4 border-blue-500"
                          : ""
                      }`}
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 dark:text-gray-400 font-medium'>
                          {employee.fullName?.charAt(0) ||
                            employee.firstName?.charAt(0) ||
                            "?"}
                        </div>
                        <div className='flex-1 min-w-0'>
                          <p className='font-medium text-gray-900 dark:text-white truncate'>
                            {employee.fullName ||
                              `${employee.firstName} ${employee.lastName}`}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                            {employee.email || "Sin email"} •{" "}
                            {employee.employeeNumber}
                          </p>
                          {employee.department && (
                            <p className='text-xs text-gray-400 flex items-center gap-1 mt-0.5'>
                              <Building2 className='w-3 h-3' />
                              {employee.department}{" "}
                              {employee.position && `- ${employee.position}`}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {selectedEmployee && (
                <div className='mt-3 p-3 bg-green-50 border border-green-200 dark:border-gray-700 rounded-xl'>
                  <p className='text-sm text-green-700 font-medium'>
                    ✓ Empleado seleccionado:{" "}
                    {selectedEmployee.fullName ||
                      `${selectedEmployee.firstName} ${selectedEmployee.lastName}`}
                  </p>
                  <p className='text-xs text-green-600 mt-1'>
                    Los datos se han pre-llenado. Solo necesitas definir la
                    contraseña y rol.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className='p-6'>
            <div className='space-y-5'>
              {/* Nombre */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre Completo <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <User className='w-5 h-5' />
                  </div>
                  <input
                    type='text'
                    name='name'
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={
                      !isEditing &&
                      createMode === "employee" &&
                      selectedEmployee
                    }
                    placeholder='Ej: Juan Pérez'
                    className={`w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      !isEditing &&
                      createMode === "employee" &&
                      selectedEmployee
                        ? "bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400"
                        : ""
                    }`}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Correo Electrónico <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Mail className='w-5 h-5' />
                  </div>
                  <input
                    type='email'
                    name='email'
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={
                      !isEditing &&
                      createMode === "employee" &&
                      selectedEmployee?.email
                    }
                    placeholder='correo@ejemplo.com'
                    className={`w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      !isEditing &&
                      createMode === "employee" &&
                      selectedEmployee?.email
                        ? "bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400"
                        : ""
                    }`}
                  />
                </div>
              </div>

              {/* Teléfono */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Teléfono
                  <span className='text-gray-400 text-xs font-normal ml-2'>
                    (Opcional)
                  </span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Phone className='w-5 h-5' />
                  </div>
                  <input
                    type='tel'
                    name='phone'
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder='1234567890'
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Contraseña{" "}
                  {!isEditing && <span className='text-red-500'>*</span>}
                  {isEditing && (
                    <span className='text-gray-400 text-xs font-normal ml-2'>
                      (Dejar en blanco para mantener la actual)
                    </span>
                  )}
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Lock className='w-5 h-5' />
                  </div>
                  <input
                    type='password'
                    name='password'
                    value={formData.password}
                    onChange={handleChange}
                    required={!isEditing}
                    placeholder={isEditing ? "••••••••" : "Mínimo 8 caracteres"}
                    minLength={8}
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                  />
                </div>
                {!isEditing && (
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                    La contraseña debe tener al menos 8 caracteres
                  </p>
                )}
              </div>

              {/* Rol */}
              <div>
                <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                  Rol del Usuario <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Shield className='w-5 h-5' />
                  </div>
                  <select
                    name='role'
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600'
                  >
                    <option value='user'>Usuario</option>
                    <option value='admin'>Administrador</option>
                    <option value='superadmin'>Super Administrador</option>
                  </select>
                </div>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1.5 ml-1'>
                  Define el nivel de acceso del usuario en el sistema
                </p>
              </div>

              {/* Info Box */}
              {!isEditing && (
                <div className='bg-blue-50 border border-blue-200 dark:border-gray-700 rounded-xl p-4'>
                  <p className='text-sm text-blue-900 font-medium mb-1'>
                    📌 Nota importante
                  </p>
                  <p className='text-xs text-blue-700'>
                    {createMode === "employee" && selectedEmployee
                      ? "El usuario se creará vinculado al empleado seleccionado. Podrás gestionar permisos después."
                      : 'Después de crear el usuario, podrás asignarle permisos específicos a empresas, aplicaciones y módulos desde el botón de "Gestionar Permisos".'}
                  </p>
                </div>
              )}

              {/* Submit button inside form for form submission */}
              <button type='submit' className='hidden' id='user-form-submit' />
            </div>
          </form>
        </div>

        {/* Actions - Fixed at bottom */}
        <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 shrink-0 rounded-b-2xl'>
          <button
            type='button'
            onClick={onClose}
            className='px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium'
          >
            Cancelar
          </button>
          <button
            type='button'
            onClick={() => document.getElementById("user-form-submit")?.click()}
            disabled={
              !isEditing && createMode === "employee" && !selectedEmployee
            }
            className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-600/20 font-medium disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {isEditing ? "Actualizar Usuario" : "Crear Usuario"}
          </button>
        </div>
      </div>
    </div>
  );
};

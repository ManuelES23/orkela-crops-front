import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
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
  CheckCircle2,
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
  const shouldReduceMotion = useReducedMotion();

  // openId cambia cada vez que el modal pasa de cerrado a abierto (ajuste de
  // estado durante el render, no en un efecto: https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  // Se usa como key para forzar un remount limpio de UserFormModalContent en
  // vez de resetear createMode/searchTerm/selectedEmployee con un efecto; a
  // diferencia de una key basada solo en user?.id, sigue siendo única aunque
  // se reabra el modal para "nuevo usuario" dos veces seguidas antes de que
  // termine la animación de salida de AnimatePresence.
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [openId, setOpenId] = useState(0);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setOpenId((id) => id + 1);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <UserFormModalContent
          key={openId}
          onClose={onClose}
          user={user}
          formData={formData}
          setFormData={setFormData}
          onSubmit={onSubmit}
          availableEmployees={availableEmployees}
          loadingEmployees={loadingEmployees}
          onLoadEmployees={onLoadEmployees}
          shouldReduceMotion={shouldReduceMotion}
        />
      )}
    </AnimatePresence>
  );
};

const UserFormModalContent = ({
  onClose,
  user,
  formData,
  setFormData,
  onSubmit,
  availableEmployees,
  loadingEmployees,
  onLoadEmployees,
  shouldReduceMotion,
}) => {
  const [createMode, setCreateMode] = useState("manual"); // 'manual' | 'employee'
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : undefined}
      className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 300, damping: 28 }
        }
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Fixed */}
        <div className='bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 px-6 py-5 border-b border-gray-200 dark:border-gray-700 shrink-0 rounded-t-2xl'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-linear-to-br from-brand-500 to-brand-600 rounded-xl shadow-lg shadow-brand-500/20'>
                <User className='w-6 h-6 text-white' />
              </div>
              <div>
                <h2 className='font-display text-2xl font-semibold text-gray-900 dark:text-white'>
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
              className='text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500'
              aria-label='Cerrar'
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
                      ? "bg-white dark:bg-gray-800 text-brand-700 dark:text-brand-400 shadow-sm"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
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
                      ? "bg-white dark:bg-gray-800 text-brand-700 dark:text-brand-400 shadow-sm"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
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
                  aria-label='Buscar empleado'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-900/40 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500'
                />
              </div>

              {loadingEmployees ? (
                <div className='py-8 text-center text-gray-500 dark:text-gray-400'>
                  <div className='animate-spin w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full mx-auto mb-2'></div>
                  <span>Cargando empleados...</span>
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className='py-8 text-center text-gray-500 dark:text-gray-400'>
                  <Users className='w-8 h-8 mx-auto mb-2 text-gray-300 dark:text-gray-600' />
                  <p className='text-sm'>No hay empleados disponibles</p>
                  <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>
                    Solo se muestran empleados activos sin cuenta de usuario
                  </p>
                </div>
              ) : (
                <div className='max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl divide-y divide-gray-100 dark:divide-gray-700'>
                  {filteredEmployees.map((employee) => (
                    <button
                      key={employee.id}
                      type='button'
                      onClick={() => handleEmployeeSelect(employee)}
                      className={`w-full px-4 py-3 text-left hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors ${
                        selectedEmployee?.id === employee.id
                          ? "bg-brand-50 dark:bg-brand-900/20 border-l-4 border-brand-500"
                          : ""
                      }`}
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-brand-700 dark:text-brand-400 font-medium shrink-0'>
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
                            <p className='text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 mt-0.5'>
                              <Building2 className='w-3 h-3 shrink-0' />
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
                <div className='mt-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl'>
                  <p className='text-sm text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5'>
                    <CheckCircle2 className='w-4 h-4 shrink-0' />
                    Empleado seleccionado:{" "}
                    {selectedEmployee.fullName ||
                      `${selectedEmployee.firstName} ${selectedEmployee.lastName}`}
                  </p>
                  <p className='text-xs text-emerald-600 dark:text-emerald-500 mt-1'>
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
                <label
                  htmlFor='user-name'
                  className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                >
                  Nombre Completo <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <User className='w-5 h-5' />
                  </div>
                  <input
                    id='user-name'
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
                    className={`w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all ${
                      !isEditing &&
                      createMode === "employee" &&
                      selectedEmployee
                        ? "bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400"
                        : "dark:bg-gray-900/40"
                    }`}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor='user-email'
                  className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                >
                  Correo Electrónico <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Mail className='w-5 h-5' />
                  </div>
                  <input
                    id='user-email'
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
                    className={`w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all ${
                      !isEditing &&
                      createMode === "employee" &&
                      selectedEmployee?.email
                        ? "bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400"
                        : "dark:bg-gray-900/40"
                    }`}
                  />
                </div>
              </div>

              {/* Teléfono */}
              <div>
                <label
                  htmlFor='user-phone'
                  className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                >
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
                    id='user-phone'
                    type='tel'
                    name='phone'
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder='1234567890'
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-900/40 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <label
                  htmlFor='user-password'
                  className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                >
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
                    id='user-password'
                    type='password'
                    name='password'
                    value={formData.password}
                    onChange={handleChange}
                    required={!isEditing}
                    placeholder={
                      isEditing ? "••••••••" : "Mínimo 8 caracteres"
                    }
                    minLength={8}
                    autoComplete={isEditing ? "new-password" : "new-password"}
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-900/40 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all'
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
                <label
                  htmlFor='user-role'
                  className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'
                >
                  Rol del Usuario <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                    <Shield className='w-5 h-5' />
                  </div>
                  <select
                    id='user-role'
                    name='role'
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className='w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all appearance-none bg-white dark:bg-gray-900/40 dark:text-white'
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
                <div className='bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-900/40 rounded-xl p-4'>
                  <p className='text-sm text-brand-900 dark:text-brand-300 font-medium mb-1'>
                    Nota importante
                  </p>
                  <p className='text-xs text-brand-700 dark:text-brand-400'>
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
            className='px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-gray-400'
          >
            Cancelar
          </button>
          <motion.button
            type='button'
            whileHover={shouldReduceMotion ? undefined : { y: -1 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
            onClick={() =>
              document.getElementById("user-form-submit")?.click()
            }
            disabled={
              !isEditing && createMode === "employee" && !selectedEmployee
            }
            className='px-6 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-xl shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
          >
            {isEditing ? "Actualizar Usuario" : "Crear Usuario"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

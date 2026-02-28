import React, { useState, useEffect, useCallback } from "react";
import {
  useUsers,
  useEnterprises,
  useHierarchicalPermissions,
} from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { DynamicIcon } from "../../components/sistema";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Users,
  Building2,
  AppWindow,
  FolderKanban,
  FileText,
  ChevronDown,
  ChevronRight,
  Check,
  Search,
  Save,
  RefreshCw,
  User,
  Plus,
  Trash2,
  X,
  Settings,
  Lock,
  Unlock,
  Eye,
  Edit,
  PlusCircle,
  MinusCircle,
  Loader2,
} from "lucide-react";

const Permissions = () => {
  // Hooks
  const { users, loading: loadingUsers } = useUsers();
  const { enterprises, loading: loadingEnterprises } = useEnterprises();
  const {
    userPermissions,
    enterpriseHierarchy,
    permissionTypes,
    loading: loadingPermissions,
    fetchUserPermissions,
    fetchEnterpriseHierarchy,
    fetchPermissionTypes,
    toggleEnterpriseAccess,
    toggleApplicationAccess,
    toggleModuleAccess,
    toggleSubmoduleAccess,
    toggleSubmodulePermission,
    addPermissionType,
    removePermissionType,
  } = useHierarchicalPermissions();
  const { showAlert } = useAlert();

  // Estado local
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedEnterprises, setExpandedEnterprises] = useState({});
  const [expandedApplications, setExpandedApplications] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [expandedSubmodules, setExpandedSubmodules] = useState({});
  const [showPermissionTypeModal, setShowPermissionTypeModal] = useState(false);
  const [selectedSubmoduleForPermission, setSelectedSubmoduleForPermission] =
    useState(null);
  const [newPermissionType, setNewPermissionType] = useState({
    slug: "",
    name: "",
    description: "",
  });
  const [actionLoading, setActionLoading] = useState({});

  // Cargar permisos del usuario cuando se selecciona
  useEffect(() => {
    if (selectedUser) {
      fetchUserPermissions(selectedUser.id);
    }
  }, [selectedUser, fetchUserPermissions]);

  // Filtrar usuarios
  const filteredUsers =
    users?.filter(
      (user) =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  // Verificar si el usuario tiene acceso a una empresa
  const hasEnterpriseAccess = useCallback(
    (enterpriseId) => {
      return (
        userPermissions?.enterprises?.some(
          (e) => e.enterprise_id === enterpriseId && e.is_active
        ) || false
      );
    },
    [userPermissions]
  );

  // Verificar si el usuario tiene acceso a una aplicación
  const hasApplicationAccess = useCallback(
    (applicationId) => {
      return (
        userPermissions?.applications?.some(
          (a) => a.application_id === applicationId && a.is_active
        ) || false
      );
    },
    [userPermissions]
  );

  // Verificar si el usuario tiene acceso a un módulo
  const hasModuleAccess = useCallback(
    (moduleId) => {
      return (
        userPermissions?.modules?.some(
          (m) => m.module_id === moduleId && m.is_active
        ) || false
      );
    },
    [userPermissions]
  );

  // Verificar si el usuario tiene acceso a un submódulo
  const hasSubmoduleAccess = useCallback(
    (submoduleId) => {
      return (
        userPermissions?.submodules?.some(
          (s) => s.submodule_id === submoduleId && s.is_active
        ) || false
      );
    },
    [userPermissions]
  );

  // Obtener permisos de un submódulo para el usuario
  const getSubmodulePermissions = useCallback(
    (submoduleId) => {
      return (
        userPermissions?.submodule_permissions?.filter(
          (p) => p.submodule_id === submoduleId
        ) || []
      );
    },
    [userPermissions]
  );

  // Toggle de accesos con loading individual
  const handleToggleEnterprise = async (enterpriseId, currentState) => {
    if (!selectedUser) return;
    const key = `enterprise-${enterpriseId}`;
    setActionLoading((prev) => ({ ...prev, [key]: true }));
    try {
      await toggleEnterpriseAccess(
        selectedUser.id,
        enterpriseId,
        !currentState
      );
      await fetchUserPermissions(selectedUser.id);
    } finally {
      setActionLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleToggleApplication = async (applicationId, currentState) => {
    if (!selectedUser) return;
    const key = `application-${applicationId}`;
    setActionLoading((prev) => ({ ...prev, [key]: true }));
    try {
      await toggleApplicationAccess(
        selectedUser.id,
        applicationId,
        !currentState
      );
      await fetchUserPermissions(selectedUser.id);
    } finally {
      setActionLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleToggleModule = async (moduleId, currentState) => {
    if (!selectedUser) return;
    const key = `module-${moduleId}`;
    setActionLoading((prev) => ({ ...prev, [key]: true }));
    try {
      await toggleModuleAccess(selectedUser.id, moduleId, !currentState);
      await fetchUserPermissions(selectedUser.id);
    } finally {
      setActionLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleToggleSubmodule = async (submoduleId, currentState) => {
    if (!selectedUser) return;
    const key = `submodule-${submoduleId}`;
    setActionLoading((prev) => ({ ...prev, [key]: true }));
    try {
      await toggleSubmoduleAccess(selectedUser.id, submoduleId, !currentState);
      await fetchUserPermissions(selectedUser.id);
    } finally {
      setActionLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleTogglePermission = async (
    submoduleId,
    permissionTypeId,
    currentState
  ) => {
    if (!selectedUser) return;
    const key = `permission-${submoduleId}-${permissionTypeId}`;
    setActionLoading((prev) => ({ ...prev, [key]: true }));
    try {
      await toggleSubmodulePermission(
        selectedUser.id,
        submoduleId,
        permissionTypeId,
        !currentState
      );
      await fetchUserPermissions(selectedUser.id);
    } finally {
      setActionLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Expandir empresa y cargar jerarquía
  const handleExpandEnterprise = async (enterpriseId) => {
    const isExpanded = expandedEnterprises[enterpriseId];
    setExpandedEnterprises((prev) => ({
      ...prev,
      [enterpriseId]: !isExpanded,
    }));

    if (!isExpanded) {
      await fetchEnterpriseHierarchy(enterpriseId);
    }
  };

  // Abrir modal para agregar tipo de permiso
  const openPermissionTypeModal = async (submodule) => {
    setSelectedSubmoduleForPermission(submodule);
    await fetchPermissionTypes(submodule.id);
    setShowPermissionTypeModal(true);
    setNewPermissionType({ slug: "", name: "", description: "" });
  };

  // Agregar nuevo tipo de permiso
  const handleAddPermissionType = async () => {
    if (
      !selectedSubmoduleForPermission ||
      !newPermissionType.slug ||
      !newPermissionType.name
    ) {
      showAlert("Debes completar el slug y nombre del permiso", "error");
      return;
    }

    try {
      await addPermissionType(
        selectedSubmoduleForPermission.id,
        newPermissionType
      );
      await fetchPermissionTypes(selectedSubmoduleForPermission.id);
      setNewPermissionType({ slug: "", name: "", description: "" });
    } catch (error) {
      // Error ya manejado por el hook
    }
  };

  // Eliminar tipo de permiso
  const handleRemovePermissionType = async (permissionTypeId) => {
    if (!selectedSubmoduleForPermission) return;

    try {
      await removePermissionType(
        selectedSubmoduleForPermission.id,
        permissionTypeId
      );
      await fetchPermissionTypes(selectedSubmoduleForPermission.id);
    } catch (error) {
      // Error ya manejado por el hook
    }
  };

  // Componente de checkbox con loading
  const AccessCheckbox = ({ checked, onChange, loading, disabled, label }) => (
    <button
      onClick={onChange}
      disabled={loading || disabled}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : loading
          ? "cursor-wait"
          : "cursor-pointer hover:bg-gray-100"
      } ${checked ? "text-blue-600" : "text-gray-500 dark:text-gray-400"}`}
    >
      {loading ? (
        <Loader2 className='w-4 h-4 animate-spin' />
      ) : checked ? (
        <Check className='w-4 h-4' />
      ) : (
        <div className='w-4 h-4 border-2 border-gray-300 dark:border-gray-600 rounded' />
      )}
      {label && <span className='text-sm'>{label}</span>}
    </button>
  );

  // Renderizar permisos de un submódulo
  const renderSubmodulePermissions = (submodule, permTypes) => {
    const userSubmodulePermissions = getSubmodulePermissions(submodule.id);

    return (
      <div className='pl-12 py-2 border-t border-gray-100 dark:border-gray-700'>
        <div className='flex flex-wrap gap-2'>
          {permTypes.map((permType) => {
            const userPerm = userSubmodulePermissions.find(
              (p) => p.permission_type_id === permType.id
            );
            const isGranted = userPerm?.is_granted || false;
            const loadingKey = `permission-${submodule.id}-${permType.id}`;

            return (
              <button
                key={permType.id}
                onClick={() =>
                  handleTogglePermission(submodule.id, permType.id, isGranted)
                }
                disabled={actionLoading[loadingKey]}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isGranted
                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
                } ${actionLoading[loadingKey] ? "opacity-50" : ""}`}
              >
                {actionLoading[loadingKey] ? (
                  <Loader2 className='w-3 h-3 animate-spin' />
                ) : isGranted ? (
                  <Check className='w-3 h-3' />
                ) : null}
                {permType.name}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className='p-6'>
      {/* Header */}
      <div className='flex items-center gap-3 mb-6'>
        <div className='p-3 bg-blue-100 rounded-xl'>
          <Shield className='w-6 h-6 text-blue-600' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
            Permisos Jerárquicos
          </h1>
          <p className='text-gray-500 dark:text-gray-400'>
            Gestiona los permisos de acceso: Empresa → Aplicación → Módulo →
            Submódulo → Permisos
          </p>
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
        {/* Panel de usuarios */}
        <div className='lg:col-span-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700'>
          <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
            <h2 className='text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2 mb-3'>
              <Users className='w-5 h-5 text-blue-600' />
              Usuarios
            </h2>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Buscar usuario...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              />
            </div>
          </div>

          <div className='max-h-[calc(100vh-320px)] overflow-y-auto'>
            {loadingUsers ? (
              <div className='flex items-center justify-center p-8'>
                <Loader2 className='w-6 h-6 animate-spin text-blue-600' />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className='p-4 text-center text-gray-500 dark:text-gray-400'>
                No se encontraron usuarios
              </div>
            ) : (
              filteredUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full p-4 text-left border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                    selectedUser?.id === user.id
                      ? "bg-blue-50 border-l-4 border-l-blue-600"
                      : ""
                  }`}
                >
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold'>
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div className='flex-1 min-w-0'>
                      <p className='font-medium text-gray-900 dark:text-white truncate'>
                        {user.name}
                      </p>
                      <p className='text-sm text-gray-500 dark:text-gray-400 truncate'>
                        {user.email}
                      </p>
                    </div>
                    {selectedUser?.id === user.id && (
                      <ChevronRight className='w-5 h-5 text-blue-600' />
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Panel de permisos */}
        <div className='lg:col-span-8 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700'>
          {!selectedUser ? (
            <div className='flex flex-col items-center justify-center h-full p-8 text-center'>
              <div className='p-4 bg-gray-100 dark:bg-gray-700 rounded-full mb-4'>
                <User className='w-12 h-12 text-gray-400' />
              </div>
              <h3 className='text-lg font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Selecciona un usuario
              </h3>
              <p className='text-gray-500 dark:text-gray-400 max-w-md'>
                Selecciona un usuario de la lista para gestionar sus permisos de
                acceso a empresas, aplicaciones, módulos y submódulos.
              </p>
            </div>
          ) : (
            <>
              {/* Header del usuario seleccionado */}
              <div className='p-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-white dark:from-gray-800 dark:to-gray-800'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg'>
                      {selectedUser.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
                        {selectedUser.name}
                      </h3>
                      <p className='text-sm text-gray-500 dark:text-gray-400'>
                        {selectedUser.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => fetchUserPermissions(selectedUser.id)}
                    className='flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                    disabled={loadingPermissions}
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${
                        loadingPermissions ? "animate-spin" : ""
                      }`}
                    />
                    Actualizar
                  </button>
                </div>
              </div>

              {/* Lista de empresas con jerarquía */}
              <div className='max-h-[calc(100vh-380px)] overflow-y-auto'>
                {loadingEnterprises ? (
                  <div className='flex items-center justify-center p-8'>
                    <Loader2 className='w-6 h-6 animate-spin text-blue-600' />
                  </div>
                ) : enterprises?.length === 0 ? (
                  <div className='p-4 text-center text-gray-500 dark:text-gray-400'>
                    No hay empresas disponibles
                  </div>
                ) : (
                  enterprises?.map((enterprise) => {
                    const hasAccess = hasEnterpriseAccess(enterprise.id);
                    const isExpanded = expandedEnterprises[enterprise.id];
                    const loadingKey = `enterprise-${enterprise.id}`;

                    return (
                      <div
                        key={enterprise.id}
                        className='border-b border-gray-100 dark:border-gray-700'
                      >
                        {/* Fila de Empresa */}
                        <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700'>
                          <button
                            onClick={() =>
                              handleExpandEnterprise(enterprise.id)
                            }
                            className='p-1 hover:bg-gray-200 rounded'
                          >
                            {isExpanded ? (
                              <ChevronDown className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                            ) : (
                              <ChevronRight className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                            )}
                          </button>

                          <div className='p-2 bg-blue-100 rounded-lg'>
                            <Building2 className='w-5 h-5 text-blue-600' />
                          </div>

                          <div className='flex-1'>
                            <p className='font-medium text-gray-900 dark:text-white'>
                              {enterprise.name}
                            </p>
                            <p className='text-xs text-gray-500 dark:text-gray-400'>
                              {enterprise.slug}
                            </p>
                          </div>

                          <AccessCheckbox
                            checked={hasAccess}
                            onChange={() =>
                              handleToggleEnterprise(enterprise.id, hasAccess)
                            }
                            loading={actionLoading[loadingKey]}
                            label={hasAccess ? "Con acceso" : "Sin acceso"}
                          />
                        </div>

                        {/* Aplicaciones de la empresa */}
                        <AnimatePresence>
                          {isExpanded && hasAccess && enterpriseHierarchy && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className='overflow-hidden'
                            >
                              {enterpriseHierarchy.applications?.map((app) => {
                                const appHasAccess = hasApplicationAccess(
                                  app.id
                                );
                                const appIsExpanded =
                                  expandedApplications[app.id];
                                const appLoadingKey = `application-${app.id}`;

                                return (
                                  <div key={app.id} className='pl-6'>
                                    {/* Fila de Aplicación */}
                                    <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-2 border-blue-200 dark:border-gray-700'>
                                      <button
                                        onClick={() =>
                                          setExpandedApplications((prev) => ({
                                            ...prev,
                                            [app.id]: !prev[app.id],
                                          }))
                                        }
                                        className='p-1 hover:bg-gray-200 rounded'
                                      >
                                        {appIsExpanded ? (
                                          <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                        ) : (
                                          <ChevronRight className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                        )}
                                      </button>

                                      <div className='p-2 bg-purple-100 rounded-lg'>
                                        <AppWindow className='w-4 h-4 text-purple-600' />
                                      </div>

                                      <div className='flex-1'>
                                        <p className='font-medium text-gray-800 dark:text-white'>
                                          {app.name}
                                        </p>
                                      </div>

                                      <AccessCheckbox
                                        checked={appHasAccess}
                                        onChange={() =>
                                          handleToggleApplication(
                                            app.id,
                                            appHasAccess
                                          )
                                        }
                                        loading={actionLoading[appLoadingKey]}
                                      />
                                    </div>

                                    {/* Módulos de la aplicación */}
                                    <AnimatePresence>
                                      {appIsExpanded && appHasAccess && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{
                                            height: "auto",
                                            opacity: 1,
                                          }}
                                          exit={{ height: 0, opacity: 0 }}
                                          className='overflow-hidden'
                                        >
                                          {app.modules?.map((module) => {
                                            const modHasAccess =
                                              hasModuleAccess(module.id);
                                            const modIsExpanded =
                                              expandedModules[module.id];
                                            const modLoadingKey = `module-${module.id}`;

                                            return (
                                              <div
                                                key={module.id}
                                                className='pl-6'
                                              >
                                                {/* Fila de Módulo */}
                                                <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-2 border-purple-200 dark:border-gray-700'>
                                                  <button
                                                    onClick={() =>
                                                      setExpandedModules(
                                                        (prev) => ({
                                                          ...prev,
                                                          [module.id]:
                                                            !prev[module.id],
                                                        })
                                                      )
                                                    }
                                                    className='p-1 hover:bg-gray-200 rounded'
                                                  >
                                                    {modIsExpanded ? (
                                                      <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                    ) : (
                                                      <ChevronRight className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                    )}
                                                  </button>

                                                  <div className='p-2 bg-green-100 rounded-lg'>
                                                    <DynamicIcon
                                                      name={
                                                        module.icon ||
                                                        "FolderKanban"
                                                      }
                                                      className='w-4 h-4 text-green-600'
                                                    />
                                                  </div>

                                                  <div className='flex-1'>
                                                    <p className='font-medium text-gray-800 dark:text-white'>
                                                      {module.name}
                                                    </p>
                                                  </div>

                                                  <AccessCheckbox
                                                    checked={modHasAccess}
                                                    onChange={() =>
                                                      handleToggleModule(
                                                        module.id,
                                                        modHasAccess
                                                      )
                                                    }
                                                    loading={
                                                      actionLoading[
                                                        modLoadingKey
                                                      ]
                                                    }
                                                  />
                                                </div>

                                                {/* Submódulos del módulo */}
                                                <AnimatePresence>
                                                  {modIsExpanded &&
                                                    modHasAccess && (
                                                      <motion.div
                                                        initial={{
                                                          height: 0,
                                                          opacity: 0,
                                                        }}
                                                        animate={{
                                                          height: "auto",
                                                          opacity: 1,
                                                        }}
                                                        exit={{
                                                          height: 0,
                                                          opacity: 0,
                                                        }}
                                                        className='overflow-hidden'
                                                      >
                                                        {module.submodules?.map(
                                                          (submodule) => {
                                                            const subHasAccess =
                                                              hasSubmoduleAccess(
                                                                submodule.id
                                                              );
                                                            const subIsExpanded =
                                                              expandedSubmodules[
                                                                submodule.id
                                                              ];
                                                            const subLoadingKey = `submodule-${submodule.id}`;

                                                            return (
                                                              <div
                                                                key={
                                                                  submodule.id
                                                                }
                                                                className='pl-6'
                                                              >
                                                                {/* Fila de Submódulo */}
                                                                <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-l-2 border-green-200 dark:border-gray-700'>
                                                                  <button
                                                                    onClick={() =>
                                                                      setExpandedSubmodules(
                                                                        (
                                                                          prev
                                                                        ) => ({
                                                                          ...prev,
                                                                          [submodule.id]:
                                                                            !prev[
                                                                              submodule
                                                                                .id
                                                                            ],
                                                                        })
                                                                      )
                                                                    }
                                                                    className='p-1 hover:bg-gray-200 rounded'
                                                                    disabled={
                                                                      !subHasAccess
                                                                    }
                                                                  >
                                                                    {subIsExpanded ? (
                                                                      <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                                    ) : (
                                                                      <ChevronRight className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                                    )}
                                                                  </button>

                                                                  <div className='p-2 bg-orange-100 rounded-lg'>
                                                                    <DynamicIcon
                                                                      name={
                                                                        submodule.icon ||
                                                                        "FileText"
                                                                      }
                                                                      className='w-4 h-4 text-orange-600'
                                                                    />
                                                                  </div>

                                                                  <div className='flex-1'>
                                                                    <p className='font-medium text-gray-800 dark:text-white'>
                                                                      {
                                                                        submodule.name
                                                                      }
                                                                    </p>
                                                                  </div>

                                                                  <button
                                                                    onClick={() =>
                                                                      openPermissionTypeModal(
                                                                        submodule
                                                                      )
                                                                    }
                                                                    className='p-1.5 text-gray-500 dark:text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                                                                    title='Gestionar tipos de permisos'
                                                                  >
                                                                    <Settings className='w-4 h-4' />
                                                                  </button>

                                                                  <AccessCheckbox
                                                                    checked={
                                                                      subHasAccess
                                                                    }
                                                                    onChange={() =>
                                                                      handleToggleSubmodule(
                                                                        submodule.id,
                                                                        subHasAccess
                                                                      )
                                                                    }
                                                                    loading={
                                                                      actionLoading[
                                                                        subLoadingKey
                                                                      ]
                                                                    }
                                                                  />
                                                                </div>

                                                                {/* Permisos del submódulo */}
                                                                <AnimatePresence>
                                                                  {subIsExpanded &&
                                                                    subHasAccess &&
                                                                    submodule
                                                                      .permission_types
                                                                      ?.length >
                                                                      0 && (
                                                                      <motion.div
                                                                        initial={{
                                                                          height: 0,
                                                                          opacity: 0,
                                                                        }}
                                                                        animate={{
                                                                          height:
                                                                            "auto",
                                                                          opacity: 1,
                                                                        }}
                                                                        exit={{
                                                                          height: 0,
                                                                          opacity: 0,
                                                                        }}
                                                                        className='overflow-hidden bg-gray-50 dark:bg-gray-800/50 border-l-2 border-orange-200 ml-6'
                                                                      >
                                                                        {renderSubmodulePermissions(
                                                                          submodule,
                                                                          submodule.permission_types
                                                                        )}
                                                                      </motion.div>
                                                                    )}
                                                                </AnimatePresence>
                                                              </div>
                                                            );
                                                          }
                                                        )}
                                                      </motion.div>
                                                    )}
                                                </AnimatePresence>
                                              </div>
                                            );
                                          })}
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal para gestionar tipos de permisos */}
      <AnimatePresence>
        {showPermissionTypeModal && selectedSubmoduleForPermission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'
            onClick={() => setShowPermissionTypeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-hidden'
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header del modal */}
              <div className='p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-linear-to-r from-blue-50 to-white dark:from-gray-800 dark:to-gray-800'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
                    Tipos de Permisos
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    {selectedSubmoduleForPermission.name}
                  </p>
                </div>
                <button
                  onClick={() => setShowPermissionTypeModal(false)}
                  className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
                >
                  <X className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                </button>
              </div>

              {/* Contenido del modal */}
              <div className='p-4 overflow-y-auto max-h-[50vh]'>
                {/* Lista de permisos existentes */}
                <div className='space-y-2 mb-4'>
                  {permissionTypes?.length === 0 ? (
                    <p className='text-gray-500 dark:text-gray-400 text-center py-4'>
                      No hay tipos de permisos definidos
                    </p>
                  ) : (
                    permissionTypes?.map((permType) => (
                      <div
                        key={permType.id}
                        className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg'
                      >
                        <div>
                          <p className='font-medium text-gray-800 dark:text-white'>
                            {permType.name}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                            Slug: {permType.slug}
                            {permType.description &&
                              ` • ${permType.description}`}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            handleRemovePermissionType(permType.id)
                          }
                          className='p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Formulario para agregar nuevo */}
                <div className='border-t border-gray-200 dark:border-gray-700 pt-4'>
                  <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-3'>
                    Agregar nuevo tipo de permiso
                  </h4>
                  <div className='space-y-3'>
                    <div className='grid grid-cols-2 gap-3'>
                      <input
                        type='text'
                        placeholder='Slug (ej: can_export)'
                        value={newPermissionType.slug}
                        onChange={(e) =>
                          setNewPermissionType((prev) => ({
                            ...prev,
                            slug: e.target.value,
                          }))
                        }
                        className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                      />
                      <input
                        type='text'
                        placeholder='Nombre (ej: Exportar)'
                        value={newPermissionType.name}
                        onChange={(e) =>
                          setNewPermissionType((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                      />
                    </div>
                    <input
                      type='text'
                      placeholder='Descripción (opcional)'
                      value={newPermissionType.description}
                      onChange={(e) =>
                        setNewPermissionType((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                    />
                    <button
                      onClick={handleAddPermissionType}
                      disabled={
                        !newPermissionType.slug || !newPermissionType.name
                      }
                      className='w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      <Plus className='w-4 h-4' />
                      Agregar Permiso
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Permissions;

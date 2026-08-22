import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  useUsers,
  useEnterprises,
  useHierarchicalPermissions,
} from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { DynamicIcon } from "../../components/sistema";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Shield,
  Users,
  Building2,
  AppWindow,
  ChevronDown,
  ChevronRight,
  Check,
  Search,
  SearchX,
  RefreshCw,
  User,
  Plus,
  Trash2,
  X,
  Settings,
  Loader2,
} from "lucide-react";

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

// Misma convención de color por nivel que Permissions.jsx, para que ambas
// vistas del mismo árbol jerárquico se lean igual.
const LEVEL_STYLES = {
  enterprise: { bg: "bg-brand-100 dark:bg-brand-900/30", text: "text-brand-600 dark:text-brand-400" },
  application: { bg: "bg-sky-100 dark:bg-sky-900/30", text: "text-sky-600 dark:text-sky-400" },
  module: { bg: "bg-violet-100 dark:bg-violet-900/30", text: "text-violet-600 dark:text-violet-400" },
  submodule: { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-600 dark:text-amber-400" },
};

const PermissionsNew = () => {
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
  const shouldReduceMotion = useReducedMotion();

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
  //
  // `fetchAPI` convierte la respuesta a camelCase (ver `caseConverter.js`) y
  // `getUserPermissions` devuelve cada registro con `id` = id de la propia
  // entidad (empresa/app/módulo/submódulo), no una FK `*_id` — con los
  // nombres de campo snake_case originales estas comprobaciones siempre
  // daban `undefined`/false y el árbol se veía "sin acceso" para todo, sin
  // importar los datos reales.
  const hasEnterpriseAccess = useCallback(
    (enterpriseId) => {
      return (
        userPermissions?.enterprises?.some(
          (e) => e.id === enterpriseId && e.isActive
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
          (a) => a.id === applicationId && a.isActive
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
          (m) => m.id === moduleId && m.isActive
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
          (s) => s.id === submoduleId && s.isActive
        ) || false
      );
    },
    [userPermissions]
  );

  // Obtener permisos de un submódulo para el usuario
  const getSubmodulePermissions = useCallback(
    (submoduleId) => {
      return (
        userPermissions?.submodulePermissions?.filter(
          (p) => p.submoduleId === submoduleId
        ) || []
      );
    },
    [userPermissions]
  );

  // KPIs de contexto del header — solo con datos reales del usuario seleccionado.
  const kpis = useMemo(() => {
    if (!userPermissions) return null;
    return {
      enterprises: userPermissions.enterprises?.filter((e) => e.isActive).length || 0,
      applications: userPermissions.applications?.filter((a) => a.isActive).length || 0,
      modules: userPermissions.modules?.filter((m) => m.isActive).length || 0,
      submodules: userPermissions.submodules?.filter((s) => s.isActive).length || 0,
    };
  }, [userPermissions]);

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
    } catch {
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
    } catch {
      // Error ya manejado por el hook
    }
  };

  // Componente de checkbox con loading
  const AccessCheckbox = ({ checked, onChange, loading, disabled, label }) => (
    <button
      onClick={onChange}
      disabled={loading || disabled}
      aria-pressed={checked}
      aria-label={label}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : loading
          ? "cursor-wait"
          : "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
      } ${checked ? "text-emerald-600 dark:text-emerald-400" : "text-gray-500 dark:text-gray-400"}`}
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
              (p) => p.permissionTypeId === permType.id
            );
            const isGranted = userPerm?.isGranted || false;
            const loadingKey = `permission-${submodule.id}-${permType.id}`;

            return (
              <button
                key={permType.id}
                onClick={() =>
                  handleTogglePermission(submodule.id, permType.id, isGranted)
                }
                disabled={actionLoading[loadingKey]}
                aria-pressed={isGranted}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                  isGranted
                    ? "bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-400 hover:bg-brand-200 dark:hover:bg-brand-900/50"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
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
    <div className='space-y-6'>
      {/* Header con contexto inmediato (KPIs del usuario seleccionado) y blob decorativo de marca */}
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
            <Shield className='w-6 h-6 text-white' />
          </div>
          <div>
            <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
              Permisos Jerárquicos
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Empresa → Aplicación → Módulo → Submódulo → Permisos
            </p>
          </div>
        </div>

        {kpis && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.enterprises}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Empresas con acceso
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.applications}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Aplicaciones
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.modules}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Módulos
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.submodules}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Submódulos
              </span>
            </div>
          </div>
        )}
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6'>
        {/* Panel de usuarios */}
        <div className='lg:col-span-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
            <h2 className='font-display font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3'>
              <Users className='w-5 h-5 text-brand-600 dark:text-brand-400' />
              Usuarios
            </h2>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Buscar usuario...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label='Buscar usuario por nombre o email'
                className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
              />
            </div>
          </div>

          <div className='max-h-[calc(100vh-320px)] overflow-y-auto'>
            {loadingUsers ? (
              <div className='flex items-center justify-center p-8'>
                <Loader2 className='w-6 h-6 animate-spin text-brand-600' />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                <SearchX className='w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-gray-600' />
                <p className='text-sm'>No se encontraron usuarios</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`group relative w-full p-4 text-left border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500 ${
                    selectedUser?.id === user.id
                      ? "bg-brand-50 dark:bg-brand-900/20"
                      : ""
                  }`}
                >
                  <span
                    aria-hidden='true'
                    className={`absolute left-0 top-0 bottom-0 w-1 bg-brand-500 transition-transform origin-center ${
                      selectedUser?.id === user.id ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100"
                    }`}
                  />
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-full bg-linear-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-semibold shrink-0 ring-2 ring-brand-100 dark:ring-brand-900/40'>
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
                      <ChevronRight className='w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0' />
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
            <div className='flex flex-col items-center justify-center h-full py-16 px-6 text-center'>
              <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
                <User className='w-8 h-8 text-brand-600 dark:text-brand-400' />
              </div>
              <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
                Selecciona un usuario
              </h3>
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-md'>
                Selecciona un usuario de la lista para gestionar sus permisos de
                acceso a empresas, aplicaciones, módulos y submódulos.
              </p>
            </div>
          ) : (
            <>
              {/* Header del usuario seleccionado */}
              <div className='p-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700'>
                <div className='flex items-center justify-between gap-3'>
                  <div className='flex items-center gap-3 min-w-0'>
                    <div className='w-12 h-12 rounded-full bg-linear-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-bold text-lg shrink-0'>
                      {selectedUser.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div className='min-w-0'>
                      <h3 className='font-display font-semibold text-gray-900 dark:text-white truncate'>
                        {selectedUser.name}
                      </h3>
                      <p className='text-sm text-gray-600 dark:text-gray-400 truncate'>
                        {selectedUser.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => fetchUserPermissions(selectedUser.id)}
                    disabled={loadingPermissions}
                    aria-label='Actualizar permisos'
                    className='flex items-center gap-2 px-3 py-2 text-brand-600 dark:text-brand-400 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 shrink-0'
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
                    <Loader2 className='w-6 h-6 animate-spin text-brand-600' />
                  </div>
                ) : enterprises?.length === 0 ? (
                  <div className='p-4 text-center text-gray-500 dark:text-gray-400 text-sm'>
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
                        className='border-b border-gray-100 dark:border-gray-700 last:border-0'
                      >
                        {/* Fila de Empresa */}
                        <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50'>
                          <button
                            onClick={() =>
                              handleExpandEnterprise(enterprise.id)
                            }
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? "Contraer" : "Expandir"} ${enterprise.name}`}
                            className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
                          >
                            {isExpanded ? (
                              <ChevronDown className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                            ) : (
                              <ChevronRight className='w-5 h-5 text-gray-600 dark:text-gray-400' />
                            )}
                          </button>

                          <div className={`p-2 rounded-lg ${LEVEL_STYLES.enterprise.bg}`}>
                            <Building2 className={`w-5 h-5 ${LEVEL_STYLES.enterprise.text}`} />
                          </div>

                          <div className='flex-1 min-w-0'>
                            <p className='font-medium text-gray-900 dark:text-white truncate'>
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
                              initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                              animate={shouldReduceMotion ? undefined : { height: "auto", opacity: 1 }}
                              exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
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
                                    <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 border-l-2 border-brand-200 dark:border-gray-700'>
                                      <button
                                        onClick={() =>
                                          setExpandedApplications((prev) => ({
                                            ...prev,
                                            [app.id]: !prev[app.id],
                                          }))
                                        }
                                        aria-expanded={appIsExpanded}
                                        className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
                                      >
                                        {appIsExpanded ? (
                                          <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                        ) : (
                                          <ChevronRight className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                        )}
                                      </button>

                                      <div className={`p-2 rounded-lg ${LEVEL_STYLES.application.bg}`}>
                                        <AppWindow className={`w-4 h-4 ${LEVEL_STYLES.application.text}`} />
                                      </div>

                                      <div className='flex-1 min-w-0'>
                                        <p className='font-medium text-gray-800 dark:text-white truncate'>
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
                                        label={`Acceso a ${app.name}`}
                                      />
                                    </div>

                                    {/* Módulos de la aplicación */}
                                    <AnimatePresence>
                                      {appIsExpanded && appHasAccess && (
                                        <motion.div
                                          initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                                          animate={shouldReduceMotion ? undefined : {
                                            height: "auto",
                                            opacity: 1,
                                          }}
                                          exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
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
                                                <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 border-l-2 border-sky-200 dark:border-gray-700'>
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
                                                    aria-expanded={modIsExpanded}
                                                    className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
                                                  >
                                                    {modIsExpanded ? (
                                                      <ChevronDown className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                    ) : (
                                                      <ChevronRight className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                    )}
                                                  </button>

                                                  <div className={`p-2 rounded-lg ${LEVEL_STYLES.module.bg}`}>
                                                    <DynamicIcon
                                                      name={
                                                        module.icon ||
                                                        "FolderKanban"
                                                      }
                                                      className={`w-4 h-4 ${LEVEL_STYLES.module.text}`}
                                                    />
                                                  </div>

                                                  <div className='flex-1 min-w-0'>
                                                    <p className='font-medium text-gray-800 dark:text-white truncate'>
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
                                                    label={`Acceso a ${module.name}`}
                                                  />
                                                </div>

                                                {/* Submódulos del módulo */}
                                                <AnimatePresence>
                                                  {modIsExpanded &&
                                                    modHasAccess && (
                                                      <motion.div
                                                        initial={shouldReduceMotion ? undefined : {
                                                          height: 0,
                                                          opacity: 0,
                                                        }}
                                                        animate={shouldReduceMotion ? undefined : {
                                                          height: "auto",
                                                          opacity: 1,
                                                        }}
                                                        exit={shouldReduceMotion ? undefined : {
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
                                                                <div className='flex items-center gap-2 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 border-l-2 border-violet-200 dark:border-gray-700'>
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
                                                                    aria-expanded={subIsExpanded}
                                                                    className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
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

                                                                  <div className={`p-2 rounded-lg ${LEVEL_STYLES.submodule.bg}`}>
                                                                    <DynamicIcon
                                                                      name={
                                                                        submodule.icon ||
                                                                        "FileText"
                                                                      }
                                                                      className={`w-4 h-4 ${LEVEL_STYLES.submodule.text}`}
                                                                    />
                                                                  </div>

                                                                  <div className='flex-1 min-w-0'>
                                                                    <p className='font-medium text-gray-800 dark:text-white truncate'>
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
                                                                    className='p-1.5 text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                                                                    title='Gestionar tipos de permisos'
                                                                    aria-label={`Gestionar tipos de permisos de ${submodule.name}`}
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
                                                                    label={`Acceso a ${submodule.name}`}
                                                                  />
                                                                </div>

                                                                {/* Permisos del submódulo */}
                                                                <AnimatePresence>
                                                                  {subIsExpanded &&
                                                                    subHasAccess &&
                                                                    submodule
                                                                      .permissionTypes
                                                                      ?.length >
                                                                      0 && (
                                                                      <motion.div
                                                                        initial={shouldReduceMotion ? undefined : {
                                                                          height: 0,
                                                                          opacity: 0,
                                                                        }}
                                                                        animate={shouldReduceMotion ? undefined : {
                                                                          height:
                                                                            "auto",
                                                                          opacity: 1,
                                                                        }}
                                                                        exit={shouldReduceMotion ? undefined : {
                                                                          height: 0,
                                                                          opacity: 0,
                                                                        }}
                                                                        className='overflow-hidden bg-gray-50 dark:bg-gray-800/50 border-l-2 border-amber-200 dark:border-gray-700 ml-6'
                                                                      >
                                                                        {renderSubmodulePermissions(
                                                                          submodule,
                                                                          submodule.permissionTypes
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
              initial={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0 }}
              animate={shouldReduceMotion ? undefined : { scale: 1, opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col'
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header del modal */}
              <div className='p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
                <div className='min-w-0'>
                  <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
                    Tipos de Permisos
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400 truncate'>
                    {selectedSubmoduleForPermission.name}
                  </p>
                </div>
                <button
                  onClick={() => setShowPermissionTypeModal(false)}
                  className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 shrink-0'
                  aria-label='Cerrar'
                >
                  <X className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                </button>
              </div>

              {/* Contenido del modal */}
              <div className='p-4 overflow-y-auto flex-1'>
                {/* Lista de permisos existentes */}
                <div className='space-y-2 mb-4'>
                  {permissionTypes?.length === 0 ? (
                    <p className='text-gray-500 dark:text-gray-400 text-center py-4 text-sm'>
                      No hay tipos de permisos definidos
                    </p>
                  ) : (
                    permissionTypes?.map((permType) => (
                      <div
                        key={permType.id}
                        className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg'
                      >
                        <div className='min-w-0'>
                          <p className='font-medium text-gray-800 dark:text-white truncate'>
                            {permType.name}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                            Slug: {permType.slug}
                            {permType.description &&
                              ` • ${permType.description}`}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            handleRemovePermissionType(permType.id)
                          }
                          className='p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 shrink-0'
                          aria-label={`Eliminar tipo de permiso ${permType.name}`}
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
                        className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-colors'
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
                        className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-colors'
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
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-colors'
                    />
                    <button
                      onClick={handleAddPermissionType}
                      disabled={
                        !newPermissionType.slug || !newPermissionType.name
                      }
                      className='w-full flex items-center justify-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-sm hover:shadow-md transition-shadow disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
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

export default PermissionsNew;

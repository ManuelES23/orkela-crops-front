import React, { useState, useEffect } from "react";
import { useUsers, useEnterprises } from "../../hooks/admin";
import { hierarchicalPermissionsAPI } from "../../services/api";
import { useAlert } from "../../contexts/AlertContext";
import { DynamicIcon } from "../../components/sistema";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Users,
  Building2,
  ChevronDown,
  ChevronRight,
  Search,
  Save,
  RefreshCw,
  User,
  AlertCircle,
  Loader2,
  Check,
  Eye,
  Edit3,
  Trash2,
  Key,
} from "lucide-react";

/**
 * Vista de gestión de permisos jerárquicos
 * Sistema: Usuario → Empresa → Aplicación → Módulo → Submódulo → Permisos Granulares
 */
const Permissions = () => {
  const { users, loading: loadingUsers } = useUsers();
  const { enterprises, loading: loadingEnterprises } = useEnterprises();
  const alert = useAlert();

  // Estado del usuario seleccionado
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Estado de carga
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [saving, setSaving] = useState(false);

  // Estado de expansión del árbol
  const [expandedEnterprises, setExpandedEnterprises] = useState({});
  const [expandedApplications, setExpandedApplications] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [expandedSubmodules, setExpandedSubmodules] = useState({});

  // Permisos del usuario y jerarquías
  const [userPermissions, setUserPermissions] = useState(null);
  const [enterpriseHierarchies, setEnterpriseHierarchies] = useState({});

  // Cambios pendientes
  const [pendingChanges, setPendingChanges] = useState({
    enterprises: {},
    applications: {},
    modules: {},
    submodules: {},
    submodulePermissions: {}, // { submoduleId_permissionTypeId: boolean }
  });

  // Cargar permisos cuando se selecciona un usuario
  useEffect(() => {
    if (selectedUser) {
      loadUserPermissions(selectedUser.id);
    } else {
      setUserPermissions(null);
      setEnterpriseHierarchies({});
      setExpandedEnterprises({});
      setExpandedApplications({});
      setExpandedModules({});
      setExpandedSubmodules({});
      setPendingChanges({
        enterprises: {},
        applications: {},
        modules: {},
        submodules: {},
        submodulePermissions: {},
      });
    }
  }, [selectedUser]);

  // Cargar permisos del usuario
  const loadUserPermissions = async (userId) => {
    setLoadingPermissions(true);
    try {
      const response = await hierarchicalPermissionsAPI.getUserPermissions(
        userId
      );
      const permissions = response.data || response;
      setUserPermissions(permissions);
      setPendingChanges({
        enterprises: {},
        applications: {},
        modules: {},
        submodules: {},
        submodulePermissions: {},
      });
    } catch (err) {
      console.error("Error loading user permissions:", err);
      alert.error("Error al cargar los permisos del usuario");
    } finally {
      setLoadingPermissions(false);
    }
  };

  // Cargar jerarquía de una empresa
  const loadEnterpriseHierarchy = async (enterpriseId) => {
    if (enterpriseHierarchies[enterpriseId]) return;

    try {
      const response = await hierarchicalPermissionsAPI.getEnterpriseHierarchy(
        enterpriseId
      );
      const hierarchy = response.data || response;
      setEnterpriseHierarchies((prev) => ({
        ...prev,
        [enterpriseId]: hierarchy,
      }));
    } catch (err) {
      console.error("Error loading enterprise hierarchy:", err);
    }
  };

  // Verificar si el usuario tiene acceso a una entidad
  const hasAccess = (type, id) => {
    if (pendingChanges[type]?.[id] !== undefined) {
      return pendingChanges[type][id];
    }
    if (!userPermissions) return false;

    switch (type) {
      case "enterprises":
        return userPermissions.enterprises?.some(
          (e) => e.id === id && e.is_active
        );
      case "applications":
        return userPermissions.applications?.some(
          (a) => a.id === id && a.is_active
        );
      case "modules":
        return userPermissions.modules?.some((m) => m.id === id && m.is_active);
      case "submodules":
        return userPermissions.submodules?.some(
          (s) => s.id === id && s.is_active
        );
      default:
        return false;
    }
  };

  // Verificar si el usuario tiene un permiso específico de submódulo
  const hasSubmodulePermission = (submoduleId, permissionTypeId) => {
    const pendingKey = `${submoduleId}_${permissionTypeId}`;
    if (pendingChanges.submodulePermissions[pendingKey] !== undefined) {
      return pendingChanges.submodulePermissions[pendingKey];
    }
    if (!userPermissions?.submodule_permissions) return false;

    return userPermissions.submodule_permissions.some(
      (p) =>
        p.submodule_id === submoduleId &&
        p.permission_type_id === permissionTypeId &&
        p.is_granted
    );
  };

  // Toggle acceso
  const toggleAccess = (type, id) => {
    const currentAccess = hasAccess(type, id);
    setPendingChanges((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [id]: !currentAccess,
      },
    }));
  };

  // Toggle permiso específico de submódulo
  const toggleSubmodulePermission = (submoduleId, permissionTypeId) => {
    const pendingKey = `${submoduleId}_${permissionTypeId}`;
    const currentPermission = hasSubmodulePermission(
      submoduleId,
      permissionTypeId
    );
    setPendingChanges((prev) => ({
      ...prev,
      submodulePermissions: {
        ...prev.submodulePermissions,
        [pendingKey]: !currentPermission,
      },
    }));
  };

  // Funciones de toggle para expansión
  const toggleEnterprise = (enterpriseId) => {
    const isExpanding = !expandedEnterprises[enterpriseId];
    setExpandedEnterprises((prev) => ({
      ...prev,
      [enterpriseId]: isExpanding,
    }));
    if (isExpanding) loadEnterpriseHierarchy(enterpriseId);
  };

  const toggleApplication = (applicationId) => {
    setExpandedApplications((prev) => ({
      ...prev,
      [applicationId]: !prev[applicationId],
    }));
  };

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const toggleSubmodule = (submoduleId) => {
    setExpandedSubmodules((prev) => ({
      ...prev,
      [submoduleId]: !prev[submoduleId],
    }));
  };

  // Guardar cambios
  const handleSave = async () => {
    if (!selectedUser) return;

    setSaving(true);
    try {
      const promises = [];

      // Guardar cambios de empresas
      for (const [id, isActive] of Object.entries(pendingChanges.enterprises)) {
        promises.push(
          hierarchicalPermissionsAPI.assignEnterpriseAccess(
            selectedUser.id,
            parseInt(id),
            isActive
          )
        );
      }

      // Guardar cambios de aplicaciones
      for (const [id, isActive] of Object.entries(
        pendingChanges.applications
      )) {
        promises.push(
          hierarchicalPermissionsAPI.assignApplicationAccess(
            selectedUser.id,
            parseInt(id),
            isActive
          )
        );
      }

      // Guardar cambios de módulos
      for (const [id, isActive] of Object.entries(pendingChanges.modules)) {
        promises.push(
          hierarchicalPermissionsAPI.assignModuleAccess(
            selectedUser.id,
            parseInt(id),
            isActive
          )
        );
      }

      // Guardar cambios de submódulos
      for (const [id, isActive] of Object.entries(pendingChanges.submodules)) {
        promises.push(
          hierarchicalPermissionsAPI.assignSubmoduleAccess(
            selectedUser.id,
            parseInt(id),
            isActive
          )
        );
      }

      // Guardar cambios de permisos granulares de submódulos
      for (const [key, isGranted] of Object.entries(
        pendingChanges.submodulePermissions
      )) {
        const [submoduleId, permissionTypeId] = key.split("_").map(Number);
        promises.push(
          hierarchicalPermissionsAPI.assignSubmodulePermission(
            selectedUser.id,
            submoduleId,
            permissionTypeId,
            isGranted
          )
        );
      }

      await Promise.all(promises);
      await loadUserPermissions(selectedUser.id);
      alert.success("Permisos guardados exitosamente");
    } catch (err) {
      console.error("Error saving permissions:", err);
      alert.error("Error al guardar los permisos");
    } finally {
      setSaving(false);
    }
  };

  // Verificar si hay cambios pendientes
  const hasPendingChanges = () => {
    return (
      Object.keys(pendingChanges.enterprises).length > 0 ||
      Object.keys(pendingChanges.applications).length > 0 ||
      Object.keys(pendingChanges.modules).length > 0 ||
      Object.keys(pendingChanges.submodules).length > 0 ||
      Object.keys(pendingChanges.submodulePermissions).length > 0
    );
  };

  // Contar cambios pendientes
  const countPendingChanges = () => {
    return (
      Object.keys(pendingChanges.enterprises).length +
      Object.keys(pendingChanges.applications).length +
      Object.keys(pendingChanges.modules).length +
      Object.keys(pendingChanges.submodules).length +
      Object.keys(pendingChanges.submodulePermissions).length
    );
  };

  // Filtrar usuarios
  const filteredUsers =
    users?.filter(
      (user) =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  // Obtener icono para tipo de permiso
  const getPermissionIcon = (slug) => {
    switch (slug?.toLowerCase()) {
      case "ver":
      case "view":
        return Eye;
      case "editar":
      case "edit":
        return Edit3;
      case "eliminar":
      case "delete":
        return Trash2;
      default:
        return Key;
    }
  };

  // Obtener color para tipo de permiso
  const getPermissionColor = (slug) => {
    switch (slug?.toLowerCase()) {
      case "ver":
      case "view":
        return "bg-green-100 text-green-600 border-green-300";
      case "editar":
      case "edit":
        return "bg-yellow-100 text-yellow-600 border-yellow-300";
      case "eliminar":
      case "delete":
        return "bg-red-100 text-red-600 border-red-300";
      default:
        return "bg-blue-100 text-blue-600 border-blue-300";
    }
  };

  // Componente de checkbox de acceso
  const AccessCheckbox = ({ checked, onChange, size = "normal" }) => {
    const sizeClasses = size === "small" ? "w-5 h-5" : "w-6 h-6";
    const iconSize = size === "small" ? "w-3 h-3" : "w-4 h-4";

    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onChange();
        }}
        className={`${sizeClasses} rounded border-2 flex items-center justify-center transition-all ${
          checked
            ? "bg-green-500 border-green-500 text-white"
            : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-gray-400"
        }`}
      >
        {checked && <Check className={iconSize} />}
      </button>
    );
  };

  // Componente de checkbox para permisos de submódulo
  const PermissionCheckbox = ({
    checked,
    onChange,
    label,
    icon: Icon,
    colorClass,
  }) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
        checked
          ? colorClass
          : "bg-gray-50 dark:bg-gray-800/50 text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
      }`}
    >
      <Icon className='w-4 h-4' />
      <span className='text-xs font-medium'>{label}</span>
      {checked && <Check className='w-3 h-3' />}
    </button>
  );

  if (loadingUsers || loadingEnterprises) {
    return (
      <div className='flex items-center justify-center h-64'>
        <Loader2 className='w-8 h-8 animate-spin text-blue-600' />
      </div>
    );
  }

  return (
    <div className='p-6'>
      {/* Header */}
      <div className='mb-8'>
        <div className='flex items-center gap-3 mb-2'>
          <div className='p-2 bg-blue-100 rounded-lg'>
            <Shield className='w-6 h-6 text-blue-600' />
          </div>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>
            Gestión de Permisos
          </h1>
        </div>
        <p className='text-gray-600 dark:text-gray-400 ml-12'>
          Asigna acceso y permisos granulares a cada usuario
        </p>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Panel de Usuarios */}
        <div className='lg:col-span-1'>
          <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'>
            <div className='bg-linear-to-r from-blue-600 to-indigo-600 text-white p-4'>
              <div className='flex items-center gap-2'>
                <Users className='w-5 h-5' />
                <h2 className='font-semibold'>Seleccionar Usuario</h2>
              </div>
            </div>

            <div className='p-4 border-b border-gray-100 dark:border-gray-700'>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
                <input
                  type='text'
                  placeholder='Buscar usuario...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm'
                />
              </div>
            </div>

            <div className='max-h-[500px] overflow-y-auto'>
              {filteredUsers.length === 0 ? (
                <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                  <User className='w-12 h-12 mx-auto mb-2 text-gray-300' />
                  <p>No se encontraron usuarios</p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <motion.button
                    key={user.id}
                    whileHover={{ backgroundColor: "#f3f4f6" }}
                    onClick={() => setSelectedUser(user)}
                    className={`w-full p-4 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 text-left transition-colors ${
                      selectedUser?.id === user.id
                        ? "bg-blue-50 border-l-4 border-l-blue-500"
                        : ""
                    }`}
                  >
                    <div className='w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold'>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className='flex-1 min-w-0'>
                      <p className='font-medium text-gray-800 dark:text-white truncate'>
                        {user.name}
                      </p>
                      <p className='text-sm text-gray-500 dark:text-gray-400 truncate'>
                        {user.email}
                      </p>
                    </div>
                  </motion.button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Panel de Permisos */}
        <div className='lg:col-span-2'>
          {!selectedUser ? (
            <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-12 text-center'>
              <Shield className='w-16 h-16 mx-auto mb-4 text-gray-300' />
              <h3 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                Selecciona un usuario
              </h3>
              <p className='text-gray-500 dark:text-gray-400'>
                Elige un usuario de la lista para gestionar sus permisos
              </p>
            </div>
          ) : (
            <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'>
              {/* Header del usuario */}
              <div className='bg-linear-to-r from-blue-600 to-indigo-600 text-white p-4'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold'>
                      {selectedUser.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className='font-semibold text-lg'>
                        {selectedUser.name}
                      </h2>
                      <p className='text-blue-100 text-sm'>
                        {selectedUser.email}
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    {hasPendingChanges() && (
                      <span className='bg-yellow-500 text-yellow-900 text-xs px-2 py-1 rounded-full flex items-center gap-1'>
                        <AlertCircle className='w-3 h-3' />
                        {countPendingChanges()} cambios
                      </span>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => loadUserPermissions(selectedUser.id)}
                      className='p-2 hover:bg-white/20 rounded-lg transition-colors'
                      title='Recargar permisos'
                    >
                      <RefreshCw
                        className={`w-5 h-5 ${
                          loadingPermissions ? "animate-spin" : ""
                        }`}
                      />
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Leyenda */}
              <div className='px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between'>
                <div className='flex items-center gap-4 text-xs'>
                  <span className='flex items-center gap-1'>
                    <div className='w-4 h-4 rounded bg-green-500 flex items-center justify-center'>
                      <Check className='w-3 h-3 text-white' />
                    </div>
                    Con acceso
                  </span>
                  <span className='flex items-center gap-1'>
                    <div className='w-4 h-4 rounded border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'></div>
                    Sin acceso
                  </span>
                </div>
                <span className='text-xs text-gray-500 dark:text-gray-400'>
                  Expande los submódulos para ver permisos específicos
                </span>
              </div>

              {/* Árbol de permisos */}
              <div className='max-h-[500px] overflow-y-auto'>
                {loadingPermissions ? (
                  <div className='p-12 text-center'>
                    <Loader2 className='w-8 h-8 animate-spin text-blue-600 mx-auto' />
                    <p className='text-gray-500 dark:text-gray-400 mt-2'>Cargando permisos...</p>
                  </div>
                ) : (
                  enterprises?.map((enterprise) => {
                    const isExpanded = expandedEnterprises[enterprise.id];
                    const hierarchy = enterpriseHierarchies[enterprise.id];
                    const hasEnterpriseAccess = hasAccess(
                      "enterprises",
                      enterprise.id
                    );

                    return (
                      <div
                        key={enterprise.id}
                        className='border-b border-gray-200 dark:border-gray-700'
                      >
                        {/* Empresa */}
                        <div className='flex items-center gap-2 p-4 hover:bg-gray-50 dark:hover:bg-gray-700'>
                          <button
                            onClick={() => toggleEnterprise(enterprise.id)}
                            className='p-1 hover:bg-gray-200 rounded'
                          >
                            {isExpanded ? (
                              <ChevronDown className='w-5 h-5 text-gray-400' />
                            ) : (
                              <ChevronRight className='w-5 h-5 text-gray-400' />
                            )}
                          </button>
                          <div className='p-2 bg-green-100 rounded-lg'>
                            <Building2 className='w-5 h-5 text-green-600' />
                          </div>
                          <div className='flex-1'>
                            <p className='font-semibold text-gray-800 dark:text-white'>
                              {enterprise.name}
                            </p>
                            <p className='text-xs text-gray-500 dark:text-gray-400'>
                              {enterprise.description || "Empresa"}
                            </p>
                          </div>
                          <AccessCheckbox
                            checked={hasEnterpriseAccess}
                            onChange={() =>
                              toggleAccess("enterprises", enterprise.id)
                            }
                          />
                        </div>

                        {/* Aplicaciones */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className='overflow-hidden bg-gray-50 dark:bg-gray-800/50'
                            >
                              {!hierarchy ? (
                                <div className='p-4 pl-12 text-gray-500 dark:text-gray-400 text-sm flex items-center gap-2'>
                                  <Loader2 className='w-4 h-4 animate-spin' />
                                  Cargando aplicaciones...
                                </div>
                              ) : hierarchy.applications?.length === 0 ? (
                                <div className='p-4 pl-12 text-gray-400 text-sm'>
                                  No hay aplicaciones configuradas
                                </div>
                              ) : (
                                hierarchy.applications?.map((app) => {
                                  const isAppExpanded =
                                    expandedApplications[app.id];
                                  const hasAppAccess = hasAccess(
                                    "applications",
                                    app.id
                                  );

                                  return (
                                    <div key={app.id}>
                                      {/* Aplicación */}
                                      <div className='flex items-center gap-2 p-3 pl-12 hover:bg-gray-100 border-t border-gray-200 dark:border-gray-700'>
                                        <button
                                          onClick={() =>
                                            toggleApplication(app.id)
                                          }
                                          className='p-1 hover:bg-gray-200 rounded'
                                        >
                                          {app.modules?.length > 0 ? (
                                            isAppExpanded ? (
                                              <ChevronDown className='w-4 h-4 text-gray-400' />
                                            ) : (
                                              <ChevronRight className='w-4 h-4 text-gray-400' />
                                            )
                                          ) : (
                                            <div className='w-4' />
                                          )}
                                        </button>
                                        <div className='p-1.5 bg-blue-100 rounded'>
                                          <DynamicIcon
                                            name={app.icon || "FolderKanban"}
                                            className='w-4 h-4 text-blue-600'
                                          />
                                        </div>
                                        <div className='flex-1'>
                                          <p className='font-medium text-gray-700 dark:text-gray-300'>
                                            {app.name}
                                          </p>
                                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                                            {app.modules?.length || 0} módulos
                                          </p>
                                        </div>
                                        <AccessCheckbox
                                          checked={hasAppAccess}
                                          onChange={() =>
                                            toggleAccess("applications", app.id)
                                          }
                                        />
                                      </div>

                                      {/* Módulos */}
                                      <AnimatePresence>
                                        {isAppExpanded &&
                                          app.modules?.length > 0 && (
                                            <motion.div
                                              initial={{
                                                height: 0,
                                                opacity: 0,
                                              }}
                                              animate={{
                                                height: "auto",
                                                opacity: 1,
                                              }}
                                              exit={{ height: 0, opacity: 0 }}
                                              className='overflow-hidden bg-white dark:bg-gray-800'
                                            >
                                              {app.modules.map((module) => {
                                                const isModExpanded =
                                                  expandedModules[module.id];
                                                const hasModuleAccess =
                                                  hasAccess(
                                                    "modules",
                                                    module.id
                                                  );

                                                return (
                                                  <div key={module.id}>
                                                    {/* Módulo */}
                                                    <div className='flex items-center gap-2 p-3 pl-20 hover:bg-gray-50 dark:hover:bg-gray-700 border-t border-gray-100 dark:border-gray-700'>
                                                      <button
                                                        onClick={() =>
                                                          toggleModule(
                                                            module.id
                                                          )
                                                        }
                                                        className='p-1 hover:bg-gray-200 rounded'
                                                      >
                                                        {module.submodules
                                                          ?.length > 0 ? (
                                                          isModExpanded ? (
                                                            <ChevronDown className='w-4 h-4 text-gray-400' />
                                                          ) : (
                                                            <ChevronRight className='w-4 h-4 text-gray-400' />
                                                          )
                                                        ) : (
                                                          <div className='w-4' />
                                                        )}
                                                      </button>
                                                      <div className='p-1.5 bg-purple-100 rounded'>
                                                        <DynamicIcon
                                                          name={
                                                            module.icon ||
                                                            "Layers"
                                                          }
                                                          className='w-4 h-4 text-purple-600'
                                                        />
                                                      </div>
                                                      <div className='flex-1'>
                                                        <p className='font-medium text-gray-700 dark:text-gray-300'>
                                                          {module.name}
                                                        </p>
                                                        <p className='text-xs text-gray-500 dark:text-gray-400'>
                                                          {module.submodules
                                                            ?.length || 0}{" "}
                                                          submódulos
                                                        </p>
                                                      </div>
                                                      <AccessCheckbox
                                                        checked={
                                                          hasModuleAccess
                                                        }
                                                        onChange={() =>
                                                          toggleAccess(
                                                            "modules",
                                                            module.id
                                                          )
                                                        }
                                                      />
                                                    </div>

                                                    {/* Submódulos */}
                                                    <AnimatePresence>
                                                      {isModExpanded &&
                                                        module.submodules
                                                          ?.length > 0 && (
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
                                                            className='overflow-hidden bg-gray-50 dark:bg-gray-800/50/50'
                                                          >
                                                            {module.submodules.map(
                                                              (submodule) => {
                                                                const isSubExpanded =
                                                                  expandedSubmodules[
                                                                    submodule.id
                                                                  ];
                                                                const hasSubAccess =
                                                                  hasAccess(
                                                                    "submodules",
                                                                    submodule.id
                                                                  );
                                                                const permissionTypes =
                                                                  submodule.permission_types ||
                                                                  [];

                                                                return (
                                                                  <div
                                                                    key={
                                                                      submodule.id
                                                                    }
                                                                  >
                                                                    {/* Submódulo */}
                                                                    <div className='flex items-center gap-2 p-3 pl-28 hover:bg-gray-100 border-t border-gray-100 dark:border-gray-700'>
                                                                      <button
                                                                        onClick={() =>
                                                                          toggleSubmodule(
                                                                            submodule.id
                                                                          )
                                                                        }
                                                                        className='p-1 hover:bg-gray-200 rounded'
                                                                      >
                                                                        {permissionTypes.length >
                                                                        0 ? (
                                                                          isSubExpanded ? (
                                                                            <ChevronDown className='w-4 h-4 text-gray-400' />
                                                                          ) : (
                                                                            <ChevronRight className='w-4 h-4 text-gray-400' />
                                                                          )
                                                                        ) : (
                                                                          <div className='w-4' />
                                                                        )}
                                                                      </button>
                                                                      <div className='p-1.5 bg-indigo-100 rounded'>
                                                                        <DynamicIcon
                                                                          name={
                                                                            submodule.icon ||
                                                                            "FileText"
                                                                          }
                                                                          className='w-4 h-4 text-indigo-600'
                                                                        />
                                                                      </div>
                                                                      <div className='flex-1'>
                                                                        <p className='font-medium text-gray-700 dark:text-gray-300'>
                                                                          {
                                                                            submodule.name
                                                                          }
                                                                        </p>
                                                                        {permissionTypes.length >
                                                                          0 && (
                                                                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                                                                            {
                                                                              permissionTypes.length
                                                                            }{" "}
                                                                            permisos
                                                                            disponibles
                                                                          </p>
                                                                        )}
                                                                      </div>
                                                                      <AccessCheckbox
                                                                        checked={
                                                                          hasSubAccess
                                                                        }
                                                                        onChange={() =>
                                                                          toggleAccess(
                                                                            "submodules",
                                                                            submodule.id
                                                                          )
                                                                        }
                                                                      />
                                                                    </div>

                                                                    {/* Permisos granulares del submódulo */}
                                                                    <AnimatePresence>
                                                                      {isSubExpanded &&
                                                                        permissionTypes.length >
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
                                                                            className='overflow-hidden'
                                                                          >
                                                                            <div className='p-3 pl-36 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700'>
                                                                              <p className='text-xs font-medium text-gray-500 dark:text-gray-400 mb-2'>
                                                                                Permisos
                                                                                específicos:
                                                                              </p>
                                                                              <div className='flex flex-wrap gap-2'>
                                                                                {permissionTypes.map(
                                                                                  (
                                                                                    permType
                                                                                  ) => {
                                                                                    const Icon =
                                                                                      getPermissionIcon(
                                                                                        permType.slug
                                                                                      );
                                                                                    const colorClass =
                                                                                      getPermissionColor(
                                                                                        permType.slug
                                                                                      );
                                                                                    const hasPermission =
                                                                                      hasSubmodulePermission(
                                                                                        submodule.id,
                                                                                        permType.id
                                                                                      );

                                                                                    return (
                                                                                      <PermissionCheckbox
                                                                                        key={
                                                                                          permType.id
                                                                                        }
                                                                                        checked={
                                                                                          hasPermission
                                                                                        }
                                                                                        onChange={() =>
                                                                                          toggleSubmodulePermission(
                                                                                            submodule.id,
                                                                                            permType.id
                                                                                          )
                                                                                        }
                                                                                        label={
                                                                                          permType.name
                                                                                        }
                                                                                        icon={
                                                                                          Icon
                                                                                        }
                                                                                        colorClass={
                                                                                          colorClass
                                                                                        }
                                                                                      />
                                                                                    );
                                                                                  }
                                                                                )}
                                                                              </div>
                                                                            </div>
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
                                })
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer con botón guardar */}
              <div className='p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between'>
                <div className='text-sm text-gray-500 dark:text-gray-400'>
                  {hasPendingChanges() ? (
                    <span className='text-yellow-600 flex items-center gap-1'>
                      <AlertCircle className='w-4 h-4' />
                      {countPendingChanges()} cambios sin guardar
                    </span>
                  ) : (
                    <span className='text-green-600 flex items-center gap-1'>
                      <Check className='w-4 h-4' />
                      Todos los cambios guardados
                    </span>
                  )}
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={!hasPendingChanges() || saving}
                  className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${
                    hasPendingChanges()
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {saving ? (
                    <Loader2 className='w-4 h-4 animate-spin' />
                  ) : (
                    <Save className='w-4 h-4' />
                  )}
                  Guardar Cambios
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Permissions;

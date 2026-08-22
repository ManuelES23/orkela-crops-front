import React, { useState, useEffect, useMemo } from "react";
import { useUsers, useEnterprises } from "../../hooks/admin";
import { hierarchicalPermissionsAPI } from "../../services/api";
import { useAlert } from "../../contexts/AlertContext";
import { DynamicIcon } from "../../components/sistema";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Shield,
  Users,
  Building2,
  ChevronDown,
  ChevronRight,
  Search,
  SearchX,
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

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

// Convención de color por nivel de jerarquía — consistente entre esta vista
// y PermissionsNew.jsx: empresa=marca, aplicación=cielo, módulo=violeta,
// submódulo=ámbar. No es semántico (bien/mal), solo ayuda a escanear
// visualmente en qué profundidad del árbol estás.
const LEVEL_STYLES = {
  enterprise: { bg: "bg-brand-100 dark:bg-brand-900/30", text: "text-brand-600 dark:text-brand-400" },
  application: { bg: "bg-sky-100 dark:bg-sky-900/30", text: "text-sky-600 dark:text-sky-400" },
  module: { bg: "bg-violet-100 dark:bg-violet-900/30", text: "text-violet-600 dark:text-violet-400" },
  submodule: { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-600 dark:text-amber-400" },
};

/**
 * Vista de gestión de permisos jerárquicos
 * Sistema: Usuario → Empresa → Aplicación → Módulo → Submódulo → Permisos Granulares
 */
const Permissions = () => {
  const { users, loading: loadingUsers } = useUsers();
  const { enterprises, loading: loadingEnterprises } = useEnterprises();
  const alert = useAlert();
  const shouldReduceMotion = useReducedMotion();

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

    // `fetchAPI` convierte la respuesta a camelCase (ver `caseConverter.js`),
    // así que los campos reales son `isActive`, no `is_active` — con
    // snake_case esta comprobación siempre daba `undefined`/false y el
    // árbol se veía "sin acceso" para todo, sin importar los datos reales.
    switch (type) {
      case "enterprises":
        return userPermissions.enterprises?.some(
          (e) => e.id === id && e.isActive
        );
      case "applications":
        return userPermissions.applications?.some(
          (a) => a.id === id && a.isActive
        );
      case "modules":
        return userPermissions.modules?.some((m) => m.id === id && m.isActive);
      case "submodules":
        return userPermissions.submodules?.some(
          (s) => s.id === id && s.isActive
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
    if (!userPermissions?.submodulePermissions) return false;

    return userPermissions.submodulePermissions.some(
      (p) =>
        p.submoduleId === submoduleId &&
        p.permissionTypeId === permissionTypeId &&
        p.isGranted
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
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700";
      case "editar":
      case "edit":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-300 dark:border-amber-700";
      case "eliminar":
      case "delete":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-300 dark:border-red-700";
      default:
        return "bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-400 border-brand-300 dark:border-brand-700";
    }
  };

  // Componente de checkbox de acceso
  const AccessCheckbox = ({ checked, onChange, label, size = "normal" }) => {
    const sizeClasses = size === "small" ? "w-5 h-5" : "w-6 h-6";
    const iconSize = size === "small" ? "w-3 h-3" : "w-4 h-4";

    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onChange();
        }}
        aria-pressed={checked}
        aria-label={label}
        title={label}
        className={`${sizeClasses} rounded border-2 flex items-center justify-center transition-all shrink-0 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 dark:focus:ring-offset-gray-800 ${
          checked
            ? "bg-emerald-500 border-emerald-500 text-white"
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
      aria-pressed={checked}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 ${
        checked
          ? colorClass
          : "bg-gray-50 dark:bg-gray-800/50 text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
      }`}
    >
      <Icon className='w-4 h-4' />
      <span className='text-xs font-medium'>{label}</span>
      {checked && <Check className='w-3 h-3' />}
    </button>
  );

  const isInitialLoading = loadingUsers || loadingEnterprises;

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
              Gestión de Permisos
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Asigna acceso y permisos granulares a cada usuario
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

      {isInitialLoading ? (
        <div className='flex items-center justify-center h-64'>
          <Loader2 className='w-8 h-8 animate-spin text-brand-600' />
        </div>
      ) : (
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Panel de Usuarios */}
          <div className='lg:col-span-1'>
            <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'>
              <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
                <div className='flex items-center gap-2 mb-3'>
                  <Users className='w-5 h-5 text-brand-600 dark:text-brand-400' />
                  <h2 className='font-display font-semibold text-gray-900 dark:text-white'>
                    Seleccionar Usuario
                  </h2>
                </div>
                <div className='relative'>
                  <Search className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4' />
                  <input
                    type='text'
                    placeholder='Buscar usuario...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label='Buscar usuario por nombre o email'
                    className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-colors'
                  />
                </div>
              </div>

              <div className='max-h-[500px] overflow-y-auto'>
                {filteredUsers.length === 0 ? (
                  <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                    <SearchX className='w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-gray-600' />
                    <p className='text-sm'>No se encontraron usuarios</p>
                  </div>
                ) : (
                  filteredUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => setSelectedUser(user)}
                      className={`group relative w-full p-4 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700 last:border-0 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500 ${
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
                      <div className='w-10 h-10 rounded-full bg-linear-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-medium shrink-0 ring-2 ring-brand-100 dark:ring-brand-900/40'>
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className='flex-1 min-w-0'>
                        <p className='font-medium text-gray-900 dark:text-white truncate text-sm'>
                          {user.name}
                        </p>
                        <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                          {user.email}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Panel de Permisos */}
          <div className='lg:col-span-2'>
            {!selectedUser ? (
              <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
                <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
                  <Shield className='w-8 h-8 text-brand-600 dark:text-brand-400' />
                </div>
                <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
                  Selecciona un usuario
                </h3>
                <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
                  Elige un usuario de la lista para gestionar sus permisos
                </p>
              </div>
            ) : (
              <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'>
                {/* Header del usuario */}
                <div className='bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 p-4 border-b border-gray-200 dark:border-gray-700'>
                  <div className='flex items-center justify-between gap-3'>
                    <div className='flex items-center gap-3 min-w-0'>
                      <div className='w-11 h-11 rounded-full bg-linear-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-semibold shrink-0'>
                        {selectedUser.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className='min-w-0'>
                        <h2 className='font-display font-semibold text-gray-900 dark:text-white truncate'>
                          {selectedUser.name}
                        </h2>
                        <p className='text-gray-600 dark:text-gray-400 text-sm truncate'>
                          {selectedUser.email}
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-2 shrink-0'>
                      {hasPendingChanges() && (
                        <span className='inline-flex items-center gap-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs px-2 py-1 rounded-full font-medium'>
                          <AlertCircle className='w-3 h-3' />
                          {countPendingChanges()} cambios
                        </span>
                      )}
                      <motion.button
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                        onClick={() => loadUserPermissions(selectedUser.id)}
                        className='p-2 text-gray-600 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                        title='Recargar permisos'
                        aria-label='Recargar permisos'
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
                <div className='px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between flex-wrap gap-2'>
                  <div className='flex items-center gap-4 text-xs'>
                    <span className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                      <div className='w-4 h-4 rounded bg-emerald-500 flex items-center justify-center'>
                        <Check className='w-3 h-3 text-white' />
                      </div>
                      Con acceso
                    </span>
                    <span className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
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
                      <Loader2 className='w-8 h-8 animate-spin text-brand-600 mx-auto' />
                      <p className='text-gray-500 dark:text-gray-400 mt-2 text-sm'>Cargando permisos...</p>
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
                          className='border-b border-gray-200 dark:border-gray-700 last:border-0'
                        >
                          {/* Empresa */}
                          <div className='flex items-center gap-2 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50'>
                            <button
                              onClick={() => toggleEnterprise(enterprise.id)}
                              aria-expanded={isExpanded}
                              aria-label={`${isExpanded ? "Contraer" : "Expandir"} ${enterprise.name}`}
                              className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
                            >
                              {isExpanded ? (
                                <ChevronDown className='w-5 h-5 text-gray-400' />
                              ) : (
                                <ChevronRight className='w-5 h-5 text-gray-400' />
                              )}
                            </button>
                            <div className={`p-2 rounded-lg ${LEVEL_STYLES.enterprise.bg}`}>
                              <Building2 className={`w-5 h-5 ${LEVEL_STYLES.enterprise.text}`} />
                            </div>
                            <div className='flex-1 min-w-0'>
                              <p className='font-semibold text-gray-900 dark:text-white truncate'>
                                {enterprise.name}
                              </p>
                              <p className='text-xs text-gray-500 dark:text-gray-400'>
                                {enterprise.description || "Empresa"}
                              </p>
                            </div>
                            <AccessCheckbox
                              checked={hasEnterpriseAccess}
                              label={`Acceso de ${selectedUser.name} a ${enterprise.name}`}
                              onChange={() =>
                                toggleAccess("enterprises", enterprise.id)
                              }
                            />
                          </div>

                          {/* Aplicaciones */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                                animate={shouldReduceMotion ? undefined : { height: "auto", opacity: 1 }}
                                exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                                className='overflow-hidden bg-gray-50 dark:bg-gray-800/50'
                              >
                                {!hierarchy ? (
                                  <div className='p-4 pl-12 text-gray-500 dark:text-gray-400 text-sm flex items-center gap-2'>
                                    <Loader2 className='w-4 h-4 animate-spin' />
                                    Cargando aplicaciones...
                                  </div>
                                ) : hierarchy.applications?.length === 0 ? (
                                  <div className='p-4 pl-12 text-gray-400 dark:text-gray-500 text-sm'>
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
                                        <div className='flex items-center gap-2 p-3 pl-12 hover:bg-gray-100 dark:hover:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700'>
                                          <button
                                            onClick={() =>
                                              toggleApplication(app.id)
                                            }
                                            aria-expanded={isAppExpanded}
                                            className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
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
                                          <div className={`p-1.5 rounded ${LEVEL_STYLES.application.bg}`}>
                                            <DynamicIcon
                                              name={app.icon || "FolderKanban"}
                                              className={`w-4 h-4 ${LEVEL_STYLES.application.text}`}
                                            />
                                          </div>
                                          <div className='flex-1 min-w-0'>
                                            <p className='font-medium text-gray-700 dark:text-gray-300 truncate'>
                                              {app.name}
                                            </p>
                                            <p className='text-xs text-gray-500 dark:text-gray-400'>
                                              {app.modules?.length || 0} módulos
                                            </p>
                                          </div>
                                          <AccessCheckbox
                                            checked={hasAppAccess}
                                            label={`Acceso a ${app.name}`}
                                            size='small'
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
                                                initial={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                                                animate={shouldReduceMotion ? undefined : { height: "auto", opacity: 1 }}
                                                exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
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
                                                      <div className='flex items-center gap-2 p-3 pl-20 hover:bg-gray-50 dark:hover:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700'>
                                                        <button
                                                          onClick={() =>
                                                            toggleModule(
                                                              module.id
                                                            )
                                                          }
                                                          aria-expanded={isModExpanded}
                                                          className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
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
                                                        <div className={`p-1.5 rounded ${LEVEL_STYLES.module.bg}`}>
                                                          <DynamicIcon
                                                            name={
                                                              module.icon ||
                                                              "Layers"
                                                            }
                                                            className={`w-4 h-4 ${LEVEL_STYLES.module.text}`}
                                                          />
                                                        </div>
                                                        <div className='flex-1 min-w-0'>
                                                          <p className='font-medium text-gray-700 dark:text-gray-300 truncate'>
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
                                                          label={`Acceso a ${module.name}`}
                                                          size='small'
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
                                                              className='overflow-hidden bg-gray-50 dark:bg-gray-800/50'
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
                                                                    submodule.permissionTypes ||
                                                                    [];

                                                                  return (
                                                                    <div
                                                                      key={
                                                                        submodule.id
                                                                      }
                                                                    >
                                                                      {/* Submódulo */}
                                                                      <div className='flex items-center gap-2 p-3 pl-28 hover:bg-gray-100 dark:hover:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700'>
                                                                        <button
                                                                          onClick={() =>
                                                                            toggleSubmodule(
                                                                              submodule.id
                                                                            )
                                                                          }
                                                                          aria-expanded={isSubExpanded}
                                                                          className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-brand-500'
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
                                                                        <div className={`p-1.5 rounded ${LEVEL_STYLES.submodule.bg}`}>
                                                                          <DynamicIcon
                                                                            name={
                                                                              submodule.icon ||
                                                                              "FileText"
                                                                            }
                                                                            className={`w-4 h-4 ${LEVEL_STYLES.submodule.text}`}
                                                                          />
                                                                        </div>
                                                                        <div className='flex-1 min-w-0'>
                                                                          <p className='font-medium text-gray-700 dark:text-gray-300 truncate'>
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
                                                                          label={`Acceso a ${submodule.name}`}
                                                                          size='small'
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
                <div className='p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between flex-wrap gap-3'>
                  <div className='text-sm'>
                    {hasPendingChanges() ? (
                      <span className='text-amber-600 dark:text-amber-400 flex items-center gap-1'>
                        <AlertCircle className='w-4 h-4' />
                        {countPendingChanges()} cambios sin guardar
                      </span>
                    ) : (
                      <span className='text-emerald-600 dark:text-emerald-400 flex items-center gap-1'>
                        <Check className='w-4 h-4' />
                        Todos los cambios guardados
                      </span>
                    )}
                  </div>
                  <motion.button
                    whileHover={shouldReduceMotion || !hasPendingChanges() ? undefined : { scale: 1.02 }}
                    whileTap={shouldReduceMotion || !hasPendingChanges() ? undefined : { scale: 0.98 }}
                    onClick={handleSave}
                    disabled={!hasPendingChanges() || saving}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
                      hasPendingChanges()
                        ? "bg-linear-to-r from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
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
      )}
    </div>
  );
};

export default Permissions;

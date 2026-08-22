import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import {
  X,
  Save,
  Building2,
  ChevronDown,
  ChevronRight,
  Check,
  Loader2,
  RefreshCw,
  Shield,
  AlertCircle,
  Settings,
  Eye,
  Edit3,
  Trash2,
  Plus,
  Key,
} from "lucide-react";
import { DynamicIcon } from "../sistema";
import { hierarchicalPermissionsAPI } from "../../services/api";
import { STORAGE_KEYS } from "../../config/api.config";
import "../sistema/Modal.css";

/**
 * Modal para gestionar permisos jerárquicos de un usuario
 * Sistema: Usuario → Empresa → Aplicación → Módulo → Submódulo → Permisos
 */
const UserHierarchicalPermissionsModal = ({
  isOpen,
  onClose,
  user,
  enterprises,
  onSaveSuccess,
}) => {
  // Estado de la UI
  const [expandedEnterprises, setExpandedEnterprises] = useState({});
  const [expandedApplications, setExpandedApplications] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [expandedSubmodules, setExpandedSubmodules] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const abortControllerRef = React.useRef(null);

  // Estado de permisos del usuario
  const [userPermissions, setUserPermissions] = useState(null);

  // Estado de jerarquías cargadas por empresa
  const [enterpriseHierarchies, setEnterpriseHierarchies] = useState({});

  // Estado de cambios pendientes
  const [pendingChanges, setPendingChanges] = useState({
    enterprises: {},
    applications: {},
    modules: {},
    submodules: {},
    submodulePermissions: {}, // { submoduleId_permissionTypeId: boolean }
  });

  // Cargar permisos del usuario al abrir el modal
  useEffect(() => {
    if (isOpen && user) {
      loadUserPermissions();
    }
  }, [isOpen, user]);

  // Cargar permisos actuales del usuario
  const loadUserPermissions = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const response = await hierarchicalPermissionsAPI.getUserPermissions(
        user.id,
      );
      setUserPermissions(response.data || response);
    } catch (err) {
      console.error("Error loading user permissions:", err);
      setError("Error al cargar los permisos del usuario");
    } finally {
      setLoading(false);
    }
  };

  // Cargar jerarquía de una empresa
  const loadEnterpriseHierarchy = async (enterpriseId) => {
    if (enterpriseHierarchies[enterpriseId]) return;

    try {
      const response =
        await hierarchicalPermissionsAPI.getEnterpriseHierarchy(enterpriseId);
      setEnterpriseHierarchies((prev) => ({
        ...prev,
        [enterpriseId]: response.data || response,
      }));
    } catch (err) {
      console.error("Error loading enterprise hierarchy:", err);
    }
  };

  // Verificar si el usuario tiene acceso a una entidad
  const hasAccess = (type, id) => {
    // Primero verificar cambios pendientes
    if (pendingChanges[type]?.[id] !== undefined) {
      return pendingChanges[type][id];
    }

    // Luego verificar permisos actuales
    if (!userPermissions) return false;

    switch (type) {
      case "enterprises":
        return userPermissions.enterprises?.some(
          (e) => e.id === id && e.isActive,
        );
      case "applications":
        return userPermissions.applications?.some(
          (a) => a.id === id && a.isActive,
        );
      case "modules":
        return userPermissions.modules?.some((m) => m.id === id && m.isActive);
      case "submodules":
        return userPermissions.submodules?.some(
          (s) => s.id === id && s.isActive,
        );
      default:
        return false;
    }
  };

  // Verificar si el usuario tiene un permiso específico de submódulo
  const hasSubmodulePermission = (submoduleId, permissionTypeId) => {
    // Primero verificar cambios pendientes
    const pendingKey = `${submoduleId}_${permissionTypeId}`;
    if (pendingChanges.submodulePermissions[pendingKey] !== undefined) {
      return pendingChanges.submodulePermissions[pendingKey];
    }

    // Luego verificar permisos actuales
    if (!userPermissions?.submodulePermissions) return false;

    return userPermissions.submodulePermissions.some(
      (p) =>
        p.submoduleId === submoduleId &&
        p.permissionTypeId === permissionTypeId &&
        p.isGranted,
    );
  };

  // Toggle acceso a entidad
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
      permissionTypeId,
    );
    setPendingChanges((prev) => ({
      ...prev,
      submodulePermissions: {
        ...prev.submodulePermissions,
        [pendingKey]: !currentPermission,
      },
    }));
  };

  // Expandir/colapsar empresa
  const toggleEnterprise = (enterpriseId) => {
    const isExpanding = !expandedEnterprises[enterpriseId];
    setExpandedEnterprises((prev) => ({
      ...prev,
      [enterpriseId]: isExpanding,
    }));

    if (isExpanding) {
      loadEnterpriseHierarchy(enterpriseId);
    }
  };

  // Expandir/colapsar aplicación
  const toggleApplication = (applicationId) => {
    setExpandedApplications((prev) => ({
      ...prev,
      [applicationId]: !prev[applicationId],
    }));
  };

  // Expandir/colapsar módulo
  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  // Expandir/colapsar submódulo (para ver permisos)
  const toggleSubmodule = (submoduleId) => {
    setExpandedSubmodules((prev) => ({
      ...prev,
      [submoduleId]: !prev[submoduleId],
    }));
  };

  // Verificar si todos los permisos de un submódulo están asignados
  const areAllSubmodulePermissionsGranted = (submodule) => {
    const permissionTypes =
      submodule.permission_types || submodule.permissionTypes || [];
    if (permissionTypes.length === 0) return false;

    return permissionTypes.every((perm) =>
      hasSubmodulePermission(submodule.id, perm.id),
    );
  };

  // Verificar si todos los permisos de un módulo están asignados
  const areAllModulePermissionsGranted = (module) => {
    if (!module.submodules || module.submodules.length === 0) return false;

    return module.submodules.every((submodule) => {
      const subHasAccess = hasAccess("submodules", submodule.id);
      const allPerms = areAllSubmodulePermissionsGranted(submodule);
      return subHasAccess && allPerms;
    });
  };

  // Verificar si todos los permisos de una aplicación están asignados
  const areAllApplicationPermissionsGranted = (application) => {
    if (!application.modules || application.modules.length === 0) return false;

    return application.modules.every((module) => {
      return areAllModulePermissionsGranted(module);
    });
  };

  // Verificar si todos los permisos de una empresa están asignados
  const areAllEnterprisePermissionsGranted = (hierarchy) => {
    if (
      !hierarchy ||
      !hierarchy.applications ||
      hierarchy.applications.length === 0
    )
      return false;

    return hierarchy.applications.every((app) => {
      return areAllApplicationPermissionsGranted(app);
    });
  };

  // Asignar todos los permisos de un submódulo
  const grantAllSubmodulePermissions = (submodule) => {
    const permissionTypes =
      submodule.permission_types || submodule.permissionTypes || [];

    // Verificar si todos los permisos ya están asignados
    const allGranted = permissionTypes.every((perm) =>
      hasSubmodulePermission(submodule.id, perm.id),
    );

    // Si todos están asignados, quitarlos; si no, asignarlos
    const newValue = !allGranted;

    // Dar o quitar acceso al submódulo
    setPendingChanges((prev) => ({
      ...prev,
      submodules: {
        ...prev.submodules,
        [submodule.id]: newValue,
      },
    }));

    // Activar o desactivar todos sus permisos
    const newPermissions = {};
    permissionTypes.forEach((perm) => {
      const key = `${submodule.id}_${perm.id}`;
      newPermissions[key] = newValue;
    });

    setPendingChanges((prev) => ({
      ...prev,
      submodulePermissions: {
        ...prev.submodulePermissions,
        ...newPermissions,
      },
    }));
  };

  // Asignar todos los permisos de un módulo y sus submódulos
  const grantAllModulePermissions = (module) => {
    // Verificar si todo ya está asignado
    const allSubmodulesGranted = module.submodules?.every((submodule) => {
      const subHasAccess = hasAccess("submodules", submodule.id);
      const permissionTypes =
        submodule.permission_types || submodule.permissionTypes || [];
      const allPermsGranted = permissionTypes.every((perm) =>
        hasSubmodulePermission(submodule.id, perm.id),
      );
      return subHasAccess && allPermsGranted;
    });

    const newValue = !allSubmodulesGranted;

    // Dar o quitar acceso al módulo
    setPendingChanges((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [module.id]: newValue,
      },
    }));

    // Dar o quitar acceso a todos los submódulos y sus permisos
    const newSubmodules = {};
    const newPermissions = {};

    module.submodules?.forEach((submodule) => {
      newSubmodules[submodule.id] = newValue;
      const permissionTypes =
        submodule.permission_types || submodule.permissionTypes || [];
      permissionTypes.forEach((perm) => {
        const key = `${submodule.id}_${perm.id}`;
        newPermissions[key] = newValue;
      });
    });

    setPendingChanges((prev) => ({
      ...prev,
      submodules: {
        ...prev.submodules,
        ...newSubmodules,
      },
      submodulePermissions: {
        ...prev.submodulePermissions,
        ...newPermissions,
      },
    }));
  };

  // Asignar todos los permisos de una aplicación
  const grantAllApplicationPermissions = (application) => {
    // Verificar si todo ya está asignado
    let allGranted = true;
    application.modules?.forEach((module) => {
      module.submodules?.forEach((submodule) => {
        if (!hasAccess("submodules", submodule.id)) {
          allGranted = false;
          return;
        }
        const permissionTypes =
          submodule.permission_types || submodule.permissionTypes || [];
        permissionTypes.forEach((perm) => {
          if (!hasSubmodulePermission(submodule.id, perm.id)) {
            allGranted = false;
          }
        });
      });
    });

    const newValue = !allGranted;

    // Dar o quitar acceso a la aplicación
    setPendingChanges((prev) => ({
      ...prev,
      applications: {
        ...prev.applications,
        [application.id]: newValue,
      },
    }));

    // Dar o quitar acceso a todos los módulos, submódulos y permisos
    const newModules = {};
    const newSubmodules = {};
    const newPermissions = {};

    application.modules?.forEach((module) => {
      newModules[module.id] = newValue;
      module.submodules?.forEach((submodule) => {
        newSubmodules[submodule.id] = newValue;
        const permissionTypes =
          submodule.permission_types || submodule.permissionTypes || [];
        permissionTypes.forEach((perm) => {
          const key = `${submodule.id}_${perm.id}`;
          newPermissions[key] = newValue;
        });
      });
    });

    setPendingChanges((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        ...newModules,
      },
      submodules: {
        ...prev.submodules,
        ...newSubmodules,
      },
      submodulePermissions: {
        ...prev.submodulePermissions,
        ...newPermissions,
      },
    }));
  };

  // Asignar todos los permisos de una empresa
  const grantAllEnterprisePermissions = (enterprise, hierarchy) => {
    if (!hierarchy) return;

    // Verificar si todo ya está asignado
    let allGranted = true;
    hierarchy.applications?.forEach((app) => {
      app.modules?.forEach((module) => {
        module.submodules?.forEach((submodule) => {
          if (!hasAccess("submodules", submodule.id)) {
            allGranted = false;
            return;
          }
          const permissionTypes =
            submodule.permission_types || submodule.permissionTypes || [];
          permissionTypes.forEach((perm) => {
            if (!hasSubmodulePermission(submodule.id, perm.id)) {
              allGranted = false;
            }
          });
        });
      });
    });

    const newValue = !allGranted;

    // Dar o quitar acceso a la empresa
    setPendingChanges((prev) => ({
      ...prev,
      enterprises: {
        ...prev.enterprises,
        [enterprise.id]: newValue,
      },
    }));

    // Dar o quitar acceso a todo lo demás
    const newApplications = {};
    const newModules = {};
    const newSubmodules = {};
    const newPermissions = {};

    hierarchy.applications?.forEach((app) => {
      newApplications[app.id] = newValue;
      app.modules?.forEach((module) => {
        newModules[module.id] = newValue;
        module.submodules?.forEach((submodule) => {
          newSubmodules[submodule.id] = newValue;
          const permissionTypes =
            submodule.permission_types || submodule.permissionTypes || [];
          permissionTypes.forEach((perm) => {
            const key = `${submodule.id}_${perm.id}`;
            newPermissions[key] = newValue;
          });
        });
      });
    });

    setPendingChanges((prev) => ({
      ...prev,
      applications: {
        ...prev.applications,
        ...newApplications,
      },
      modules: {
        ...prev.modules,
        ...newModules,
      },
      submodules: {
        ...prev.submodules,
        ...newSubmodules,
      },
      submodulePermissions: {
        ...prev.submodulePermissions,
        ...newPermissions,
      },
    }));
  };

  // Guardar cambios
  const handleSave = async () => {
    setSaving(true);
    setProgress(0);
    setError(null);

    try {
      setProgress(10);

      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) {
        throw new Error("Sesión expirada. Inicia sesión nuevamente.");
      }

      const requestOptions = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const buildActiveIds = (currentList = [], type) => {
        const activeSet = new Set(
          currentList.filter((item) => item.isActive).map((item) => item.id),
        );

        Object.entries(pendingChanges[type]).forEach(([id, isActive]) => {
          const numericId = Number(id);
          if (isActive) {
            activeSet.add(numericId);
          } else {
            activeSet.delete(numericId);
          }
        });

        return Array.from(activeSet);
      };

      const payload = {
        enterprises: buildActiveIds(userPermissions?.enterprises || [], "enterprises"),
        applications: buildActiveIds(
          userPermissions?.applications || [],
          "applications",
        ),
        modules: buildActiveIds(userPermissions?.modules || [], "modules"),
        submodules: buildActiveIds(userPermissions?.submodules || [], "submodules"),
        permissions: Object.entries(pendingChanges.submodulePermissions).map(
          ([key, isGranted]) => {
            const [submoduleId, permissionTypeId] = key.split("_").map(Number);
            return {
              submodule_id: submoduleId,
              permission_type_id: permissionTypeId,
              is_granted: isGranted,
            };
          },
        ),
      };

      setProgress(40);

      await hierarchicalPermissionsAPI.bulkAssignPermissions(
        user.id,
        payload,
        requestOptions,
      );

      setProgress(85);

      // Limpiar cambios pendientes solo de los que se guardaron exitosamente
      setPendingChanges({
        enterprises: {},
        applications: {},
        modules: {},
        submodules: {},
        submodulePermissions: {},
      });

      // Recargar permisos
      await loadUserPermissions();
      setProgress(100);

      if (onSaveSuccess) {
        onSaveSuccess();
      }
    } catch (err) {
      console.error("Error crítico al guardar permisos:", err);
      if (err.message?.includes("Unauthenticated")) {
        setError(
          "Tu sesión expiró mientras se guardaban permisos. Cierra sesión e inicia nuevamente.",
        );
      } else {
        setError(`Error crítico: ${err.message}`);
      }
    } finally {
      setSaving(false);
      setProgress(0);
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

  // Reset al cerrar
  const handleClose = () => {
    // Prevenir cerrar mientras se está guardando
    if (saving) return;

    setPendingChanges({
      enterprises: {},
      applications: {},
      modules: {},
      submodules: {},
      submodulePermissions: {},
    });
    setExpandedEnterprises({});
    setExpandedApplications({});
    setExpandedModules({});
    setExpandedSubmodules({});
    setError(null);
    onClose();
  };

  if (!user) return null;
  const handleCancelSave = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setSaving(false);
    setProgress(0);
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
    >
      {isOpen && (
        <div className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl mx-auto overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200'>
          {/* Header */}
          <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='w-12 h-12 bg-linear-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white font-bold text-lg'>
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div>
                <h2 className='font-display text-xl font-semibold text-gray-900 dark:text-white'>
                  Permisos de {user.name}
                </h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
              aria-label='Cerrar'
            >
              <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
            </button>
          </div>

          {/* Content */}
          <div className='flex-1 overflow-y-auto p-6'>
            {/* Error Alert */}
            {error && (
              <div className='mb-4 p-4 bg-red-50 border border-red-200 dark:border-gray-700 rounded-lg flex items-center gap-3'>
                <AlertCircle className='w-5 h-5 text-red-500' />
                <p className='text-red-700'>{error}</p>
              </div>
            )}

            {/* Leyenda */}
            <div className='mb-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700'>
              <p className='text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium'>
                Leyenda de colores:
              </p>
              <div className='flex flex-wrap gap-3 text-xs'>
                <span className='flex items-center gap-1'>
                  <span className='w-3 h-3 rounded bg-purple-500'></span>{" "}
                  Empresa
                </span>
                <span className='flex items-center gap-1'>
                  <span className='w-3 h-3 rounded bg-green-500'></span>{" "}
                  Aplicación
                </span>
                <span className='flex items-center gap-1'>
                  <span className='w-3 h-3 rounded bg-amber-500'></span> Módulo
                </span>
                <span className='flex items-center gap-1'>
                  <span className='w-3 h-3 rounded bg-cyan-500'></span>{" "}
                  Submódulo
                </span>
                <span className='flex items-center gap-1'>
                  <span className='w-3 h-3 rounded bg-pink-500'></span> Permisos
                </span>
              </div>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className='flex flex-col items-center justify-center py-12'>
                <Loader2 className='w-10 h-10 text-brand-600 animate-spin mb-4' />
                <p className='text-gray-600 dark:text-gray-400'>
                  Cargando permisos...
                </p>
              </div>
            ) : (
              <div className='space-y-3'>
                {/* Header de sección */}
                <div className='flex items-center justify-between mb-4'>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
                    <Shield className='w-5 h-5 text-brand-600' />
                    Jerarquía de Accesos
                  </h3>
                  <button
                    onClick={loadUserPermissions}
                    className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-brand-600 transition-colors'
                  >
                    <RefreshCw className='w-4 h-4' />
                    Recargar
                  </button>
                </div>

                {/* Lista de empresas */}
                {enterprises && enterprises.length > 0 ? (
                  enterprises.map((enterprise) => (
                    <EnterpriseItem
                      key={enterprise.id}
                      enterprise={enterprise}
                      isExpanded={expandedEnterprises[enterprise.id]}
                      hasAccess={hasAccess("enterprises", enterprise.id)}
                      onToggleExpand={() => toggleEnterprise(enterprise.id)}
                      onToggleAccess={() =>
                        toggleAccess("enterprises", enterprise.id)
                      }
                      onGrantAll={() =>
                        grantAllEnterprisePermissions(
                          enterprise,
                          enterpriseHierarchies[enterprise.id],
                        )
                      }
                      allGranted={areAllEnterprisePermissionsGranted(
                        enterpriseHierarchies[enterprise.id],
                      )}
                      hierarchy={enterpriseHierarchies[enterprise.id]}
                      expandedApplications={expandedApplications}
                      expandedModules={expandedModules}
                      expandedSubmodules={expandedSubmodules}
                      onToggleApplication={toggleApplication}
                      onToggleModule={toggleModule}
                      onToggleSubmodule={toggleSubmodule}
                      hasApplicationAccess={(id) =>
                        hasAccess("applications", id)
                      }
                      hasModuleAccess={(id) => hasAccess("modules", id)}
                      hasSubmoduleAccess={(id) => hasAccess("submodules", id)}
                      onToggleApplicationAccess={(id) =>
                        toggleAccess("applications", id)
                      }
                      onToggleModuleAccess={(id) => toggleAccess("modules", id)}
                      onToggleSubmoduleAccess={(id) =>
                        toggleAccess("submodules", id)
                      }
                      hasSubmodulePermission={hasSubmodulePermission}
                      onToggleSubmodulePermission={toggleSubmodulePermission}
                      onGrantAllApplication={grantAllApplicationPermissions}
                      onGrantAllModule={grantAllModulePermissions}
                      onGrantAllSubmodule={grantAllSubmodulePermissions}
                      areAllApplicationPermissionsGranted={
                        areAllApplicationPermissionsGranted
                      }
                      areAllModulePermissionsGranted={
                        areAllModulePermissionsGranted
                      }
                      areAllSubmodulePermissionsGranted={
                        areAllSubmodulePermissionsGranted
                      }
                    />
                  ))
                ) : (
                  <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                    <Building2 className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                    <p className='text-gray-600 dark:text-gray-400'>
                      No hay empresas disponibles
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Barra de progreso */}
          {saving && (
            <div className='px-6 py-3 bg-brand-50 dark:bg-brand-900/20 border-b border-brand-200 dark:border-brand-800 shrink-0'>
              <div className='flex items-center gap-3'>
                <div className='flex-1'>
                  <div className='flex items-center justify-between mb-1'>
                    <span className='text-xs font-medium text-brand-700 dark:text-brand-400'>
                      Guardando permisos...
                    </span>
                    <span className='text-xs font-semibold text-brand-600 dark:text-brand-300'>
                      {progress}%
                    </span>
                  </div>
                  <div className='w-full h-2 bg-brand-200 dark:bg-brand-800 rounded-full overflow-hidden'>
                    <div
                      className='h-full bg-linear-to-r from-brand-500 to-brand-600 transition-all duration-300'
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 shrink-0'>
            <div className='flex items-center justify-between'>
              <div className='text-sm text-gray-500 dark:text-gray-400'>
                {hasPendingChanges() && (
                  <span className='text-amber-600 font-medium'>
                    {countPendingChanges()} cambio(s) sin guardar
                  </span>
                )}
              </div>
              <div className='flex gap-3'>
                <button
                  onClick={handleClose}
                  className='px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-gray-400'
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !hasPendingChanges()}
                  className='flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                >
                  {saving ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className='w-4 h-4' />
                      Guardar Cambios
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

/**
 * Componente para mostrar una empresa y su jerarquía
 */
const EnterpriseItem = ({
  enterprise,
  isExpanded,
  hasAccess,
  onToggleExpand,
  onToggleAccess,
  onGrantAll,
  allGranted,
  hierarchy,
  expandedApplications,
  expandedModules,
  expandedSubmodules,
  onToggleApplication,
  onToggleModule,
  onToggleSubmodule,
  hasApplicationAccess,
  hasModuleAccess,
  hasSubmoduleAccess,
  onToggleApplicationAccess,
  onToggleModuleAccess,
  onToggleSubmoduleAccess,
  hasSubmodulePermission,
  onToggleSubmodulePermission,
  onGrantAllApplication,
  onGrantAllModule,
  onGrantAllSubmodule,
  areAllApplicationPermissionsGranted,
  areAllModulePermissionsGranted,
  areAllSubmodulePermissionsGranted,
}) => {
  return (
    <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
      {/* Enterprise Header */}
      <div
        className={`flex items-center gap-3 p-4 cursor-pointer transition-colors ${
          hasAccess
            ? "bg-purple-50 hover:bg-purple-100"
            : "bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
        onClick={onToggleExpand}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleAccess();
          }}
          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
            hasAccess
              ? "bg-purple-600 border-purple-600 text-white"
              : "border-gray-300 dark:border-gray-600 hover:border-purple-400"
          }`}
        >
          {hasAccess && <Check className='w-4 h-4' />}
        </button>

        <div className='flex items-center gap-2 text-gray-500 dark:text-gray-400'>
          {isExpanded ? (
            <ChevronDown className='w-5 h-5' />
          ) : (
            <ChevronRight className='w-5 h-5' />
          )}
        </div>

        <div className='w-10 h-10 bg-linear-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center'>
          <Building2 className='w-5 h-5 text-white' />
        </div>

        <div className='flex-1 min-w-0'>
          <p className='font-semibold text-gray-900 dark:text-white'>
            {enterprise.name}
          </p>
          {enterprise.description && (
            <p className='text-sm text-gray-500 dark:text-gray-400 truncate'>
              {enterprise.description}
            </p>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onGrantAll();
          }}
          title={
            allGranted
              ? "Quitar todos los permisos de esta empresa"
              : "Asignar todos los permisos de esta empresa"
          }
          className={`px-2 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${
            allGranted
              ? "text-red-700 bg-red-100 hover:bg-red-200"
              : "text-purple-700 bg-purple-100 hover:bg-purple-200"
          }`}
        >
          {allGranted ? (
            <>
              <X className='w-3 h-3' />
              Quitar
            </>
          ) : (
            <>
              <Check className='w-3 h-3' />
              Todos
            </>
          )}
        </button>

        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            hasAccess
              ? "bg-purple-100 text-purple-700"
              : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
          }`}
        >
          {hasAccess ? "Con acceso" : "Sin acceso"}
        </span>
      </div>

      {/* Applications List */}
      {isExpanded && (
        <div className='border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 animate-in fade-in slide-in-from-top-2 duration-200'>
          <div className='p-3 pl-12 space-y-2'>
            {hierarchy?.applications?.length > 0 ? (
              hierarchy.applications.map((app) => (
                <ApplicationItem
                  key={app.id}
                  application={app}
                  isExpanded={expandedApplications[app.id]}
                  hasAccess={hasApplicationAccess(app.id)}
                  onToggleExpand={() => onToggleApplication(app.id)}
                  onToggleAccess={() => onToggleApplicationAccess(app.id)}
                  onGrantAll={() => onGrantAllApplication(app)}
                  allGranted={areAllApplicationPermissionsGranted(app)}
                  expandedModules={expandedModules}
                  expandedSubmodules={expandedSubmodules}
                  onToggleModule={onToggleModule}
                  onToggleSubmodule={onToggleSubmodule}
                  hasModuleAccess={hasModuleAccess}
                  hasSubmoduleAccess={hasSubmoduleAccess}
                  onToggleModuleAccess={onToggleModuleAccess}
                  onToggleSubmoduleAccess={onToggleSubmoduleAccess}
                  parentHasAccess={hasAccess}
                  hasSubmodulePermission={hasSubmodulePermission}
                  onToggleSubmodulePermission={onToggleSubmodulePermission}
                  onGrantAllModule={onGrantAllModule}
                  onGrantAllSubmodule={onGrantAllSubmodule}
                  areAllModulePermissionsGranted={
                    areAllModulePermissionsGranted
                  }
                  areAllSubmodulePermissionsGranted={
                    areAllSubmodulePermissionsGranted
                  }
                />
              ))
            ) : (
              <div className='text-center py-4 text-gray-500 dark:text-gray-400 text-sm'>
                <Loader2 className='w-5 h-5 animate-spin mx-auto mb-2' />
                Cargando aplicaciones...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Componente para mostrar una aplicación y sus módulos
 */
const ApplicationItem = ({
  application,
  isExpanded,
  hasAccess,
  onToggleExpand,
  onToggleAccess,
  onGrantAll,
  allGranted,
  expandedModules,
  expandedSubmodules,
  onToggleModule,
  onToggleSubmodule,
  hasModuleAccess,
  hasSubmoduleAccess,
  onToggleModuleAccess,
  onToggleSubmoduleAccess,
  parentHasAccess,
  hasSubmodulePermission,
  onToggleSubmodulePermission,
  onGrantAllModule,
  onGrantAllSubmodule,
  areAllModulePermissionsGranted,
  areAllSubmodulePermissionsGranted,
}) => {
  return (
    <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800'>
      {/* Application Header */}
      <div
        className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
          hasAccess
            ? "bg-green-50 hover:bg-green-100"
            : "hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
        onClick={onToggleExpand}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleAccess();
          }}
          disabled={!parentHasAccess}
          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
            hasAccess
              ? "bg-green-600 border-green-600 text-white"
              : parentHasAccess
                ? "border-gray-300 dark:border-gray-600 hover:border-green-400"
                : "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
          }`}
        >
          {hasAccess && <Check className='w-3 h-3' />}
        </button>

        <div className='flex items-center gap-2 text-gray-400'>
          {isExpanded ? (
            <ChevronDown className='w-4 h-4' />
          ) : (
            <ChevronRight className='w-4 h-4' />
          )}
        </div>

        <div className='w-8 h-8 bg-linear-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center'>
          <DynamicIcon
            name={application.icon || "FolderKanban"}
            className='w-4 h-4 text-white'
          />
        </div>

        <div className='flex-1 min-w-0'>
          <p className='font-medium text-gray-900 dark:text-white text-sm'>
            {application.name}
          </p>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onGrantAll();
          }}
          title={
            allGranted
              ? "Quitar todos los permisos de esta aplicación"
              : "Asignar todos los permisos de esta aplicación"
          }
          className={`px-2 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${
            allGranted
              ? "text-red-700 bg-red-100 hover:bg-red-200"
              : "text-green-700 bg-green-100 hover:bg-green-200"
          }`}
        >
          {allGranted ? (
            <>
              <X className='w-3 h-3' />
              Quitar
            </>
          ) : (
            <>
              <Check className='w-3 h-3' />
              Todos
            </>
          )}
        </button>

        <span className='text-xs text-gray-500 dark:text-gray-400'>
          {application.modules?.length || 0} módulos
        </span>
      </div>

      {/* Modules List */}
      {isExpanded && (
        <div className='border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 animate-in fade-in slide-in-from-top-2 duration-200'>
          <div className='p-2 pl-10 space-y-1'>
            {application.modules?.length > 0 ? (
              application.modules.map((module) => (
                <ModuleItem
                  key={module.id}
                  module={module}
                  isExpanded={expandedModules[module.id]}
                  hasAccess={hasModuleAccess(module.id)}
                  onToggleExpand={() => onToggleModule(module.id)}
                  onToggleAccess={() => onToggleModuleAccess(module.id)}
                  onGrantAll={() => onGrantAllModule(module)}
                  allGranted={areAllModulePermissionsGranted(module)}
                  expandedSubmodules={expandedSubmodules}
                  onToggleSubmodule={onToggleSubmodule}
                  hasSubmoduleAccess={hasSubmoduleAccess}
                  onToggleSubmoduleAccess={onToggleSubmoduleAccess}
                  parentHasAccess={hasAccess}
                  hasSubmodulePermission={hasSubmodulePermission}
                  onToggleSubmodulePermission={onToggleSubmodulePermission}
                  onGrantAllSubmodule={onGrantAllSubmodule}
                  areAllSubmodulePermissionsGranted={
                    areAllSubmodulePermissionsGranted
                  }
                />
              ))
            ) : (
              <p className='text-center py-2 text-gray-400 text-xs'>
                Sin módulos
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Componente para mostrar un módulo y sus submódulos
 */
const ModuleItem = ({
  module,
  isExpanded,
  hasAccess,
  onToggleExpand,
  onToggleAccess,
  onGrantAll,
  allGranted,
  expandedSubmodules,
  onToggleSubmodule,
  hasSubmoduleAccess,
  onToggleSubmoduleAccess,
  parentHasAccess,
  hasSubmodulePermission,
  onToggleSubmodulePermission,
  onGrantAllSubmodule,
  areAllSubmodulePermissionsGranted,
}) => {
  return (
    <div className='border border-gray-200 dark:border-gray-700 rounded overflow-hidden bg-white dark:bg-gray-800'>
      {/* Module Header */}
      <div
        className={`flex items-center gap-2 p-2 cursor-pointer transition-colors ${
          hasAccess
            ? "bg-amber-50 hover:bg-amber-100"
            : "hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
        onClick={onToggleExpand}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleAccess();
          }}
          disabled={!parentHasAccess}
          className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
            hasAccess
              ? "bg-amber-500 border-amber-500 text-white"
              : parentHasAccess
                ? "border-gray-300 dark:border-gray-600 hover:border-amber-400"
                : "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
          }`}
        >
          {hasAccess && <Check className='w-2.5 h-2.5' />}
        </button>

        <div className='flex items-center gap-1 text-gray-400'>
          {isExpanded ? (
            <ChevronDown className='w-3 h-3' />
          ) : (
            <ChevronRight className='w-3 h-3' />
          )}
        </div>

        <div className='w-6 h-6 bg-linear-to-br from-amber-500 to-amber-600 rounded flex items-center justify-center'>
          <DynamicIcon
            name={module.icon || "Layers"}
            className='w-3 h-3 text-white'
          />
        </div>

        <p className='flex-1 text-sm text-gray-800 dark:text-white'>
          {module.name}
        </p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onGrantAll();
          }}
          disabled={!parentHasAccess}
          title={
            allGranted
              ? "Quitar todos los permisos de este módulo"
              : "Asignar todos los permisos de este módulo"
          }
          className={`px-2 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed ${
            allGranted
              ? "text-red-700 bg-red-100 hover:bg-red-200"
              : "text-amber-700 bg-amber-100 hover:bg-amber-200"
          }`}
        >
          {allGranted ? (
            <>
              <X className='w-2.5 h-2.5' />
              Quitar
            </>
          ) : (
            <>
              <Check className='w-2.5 h-2.5' />
              Todos
            </>
          )}
        </button>

        <span className='text-xs text-gray-400'>
          {module.submodules?.length || 0}
        </span>
      </div>

      {/* Submodules List */}
      {isExpanded && (
        <div className='border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 animate-in fade-in slide-in-from-top-2 duration-150'>
          <div className='p-2 pl-8 space-y-1'>
            {module.submodules?.length > 0 ? (
              module.submodules.map((submodule) => (
                <SubmoduleItem
                  key={submodule.id}
                  submodule={submodule}
                  isExpanded={expandedSubmodules[submodule.id]}
                  hasAccess={hasSubmoduleAccess(submodule.id)}
                  onToggleExpand={() => onToggleSubmodule(submodule.id)}
                  onToggleAccess={() => onToggleSubmoduleAccess(submodule.id)}
                  onGrantAll={() => onGrantAllSubmodule(submodule)}
                  allGranted={areAllSubmodulePermissionsGranted(submodule)}
                  parentHasAccess={hasAccess}
                  hasSubmodulePermission={hasSubmodulePermission}
                  onToggleSubmodulePermission={onToggleSubmodulePermission}
                />
              ))
            ) : (
              <p className='text-center py-1 text-gray-400 text-xs'>
                Sin submódulos
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Componente para mostrar un submódulo y sus permisos
 */
const SubmoduleItem = ({
  submodule,
  isExpanded,
  hasAccess,
  onToggleExpand,
  onToggleAccess,
  onGrantAll,
  allGranted,
  parentHasAccess,
  hasSubmodulePermission,
  onToggleSubmodulePermission,
}) => {
  const permissionTypes =
    submodule.permission_types || submodule.permissionTypes || [];
  const hasPermissions = permissionTypes.length > 0;

  // Iconos para tipos de permisos comunes
  const getPermissionIcon = (slug) => {
    const icons = {
      create: Plus,
      read: Eye,
      view: Eye,
      update: Edit3,
      edit: Edit3,
      delete: Trash2,
      remove: Trash2,
    };
    return icons[slug?.toLowerCase()] || Key;
  };

  return (
    <div className='border border-gray-200 dark:border-gray-700 rounded overflow-hidden bg-white dark:bg-gray-800'>
      {/* Submodule Header */}
      <div
        className={`flex items-center gap-2 p-2 cursor-pointer transition-colors ${
          hasAccess
            ? "bg-cyan-50 hover:bg-cyan-100"
            : "hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
        onClick={hasPermissions ? onToggleExpand : undefined}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleAccess();
          }}
          disabled={!parentHasAccess}
          className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
            hasAccess
              ? "bg-cyan-500 border-cyan-500 text-white"
              : parentHasAccess
                ? "border-gray-300 dark:border-gray-600 hover:border-cyan-400"
                : "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
          }`}
        >
          {hasAccess && <Check className='w-2.5 h-2.5' />}
        </button>

        {hasPermissions && (
          <div className='flex items-center gap-1 text-gray-400'>
            {isExpanded ? (
              <ChevronDown className='w-3 h-3' />
            ) : (
              <ChevronRight className='w-3 h-3' />
            )}
          </div>
        )}

        <div className='w-5 h-5 bg-linear-to-br from-cyan-500 to-cyan-600 rounded flex items-center justify-center'>
          <DynamicIcon
            name={submodule.icon || "FileText"}
            className='w-2.5 h-2.5 text-white'
          />
        </div>

        <p className='flex-1 text-xs text-gray-700 dark:text-gray-300'>
          {submodule.name}
        </p>

        {hasPermissions && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onGrantAll();
              }}
              disabled={!parentHasAccess}
              title={
                allGranted
                  ? "Quitar todos los permisos de este submódulo"
                  : "Asignar todos los permisos de este submódulo"
              }
              className={`px-1.5 py-0.5 text-xs font-medium rounded transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                allGranted
                  ? "text-red-700 bg-red-100 hover:bg-red-200"
                  : "text-cyan-700 bg-cyan-100 hover:bg-cyan-200"
              }`}
            >
              {allGranted ? (
                <>
                  <X className='w-2.5 h-2.5' />
                  Quitar
                </>
              ) : (
                <>
                  <Check className='w-2.5 h-2.5' />
                  Todos
                </>
              )}
            </button>
            <span className='flex items-center gap-1 text-xs text-gray-400'>
              <Key className='w-3 h-3' />
              {permissionTypes.length}
            </span>
          </>
        )}
      </div>

      {/* Permissions List */}
      {isExpanded && hasPermissions && (
        <div className='border-t border-gray-100 dark:border-gray-700 bg-pink-50/50 animate-in fade-in slide-in-from-top-2 duration-150'>
          <div className='p-2 pl-6'>
            <div className='flex items-center gap-1 mb-2'>
              <Settings className='w-3 h-3 text-pink-500' />
              <span className='text-xs font-medium text-pink-700'>
                Permisos específicos:
              </span>
            </div>
            <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
              {permissionTypes.map((permission) => {
                const PermIcon = getPermissionIcon(permission.slug);
                const isGranted = hasSubmodulePermission(
                  submodule.id,
                  permission.id,
                );
                const isDisabled = !hasAccess;

                return (
                  <button
                    key={permission.id}
                    onClick={() =>
                      onToggleSubmodulePermission(submodule.id, permission.id)
                    }
                    disabled={isDisabled}
                    className={`flex items-center gap-2 p-2 rounded text-xs transition-all ${
                      isGranted
                        ? "bg-pink-100 text-pink-700 border border-pink-300"
                        : isDisabled
                          ? "bg-gray-100 dark:bg-gray-700 text-gray-400 border border-gray-200 dark:border-gray-700 cursor-not-allowed"
                          : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:border-pink-300 hover:bg-pink-50 dark:hover:bg-gray-600"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center ${
                        isGranted
                          ? "bg-pink-500 border-pink-500 text-white"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      {isGranted && <Check className='w-2.5 h-2.5' />}
                    </div>
                    <PermIcon className='w-3 h-3' />
                    <span className='truncate'>{permission.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserHierarchicalPermissionsModal;

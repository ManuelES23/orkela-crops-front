import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { hierarchicalPermissionsAPI } from "../services/api";
import { STORAGE_KEYS } from "../config/api.config";

/**
 * Contexto del Workspace
 * Maneja la empresa, aplicación y módulo seleccionado actualmente
 * Así como los permisos jerárquicos del usuario
 */
const WorkspaceContext = createContext();

const WORKSPACE_STORAGE_KEY = "sentinel_workspace";

export function WorkspaceProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Estado del workspace actual
  const [workspace, setWorkspace] = useState(() => {
    // Intentar cargar desde localStorage
    const saved = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        console.log("Workspace cargado desde localStorage:", parsed);
        return parsed;
      } catch (error) {
        console.error("Error parsing workspace:", error);
        return {
          enterprise: null,
          application: null,
          module: null,
          submodule: null,
        };
      }
    }
    console.log("No hay workspace en localStorage");
    return {
      enterprise: null,
      application: null,
      module: null,
      submodule: null,
    };
  });

  // Permisos jerárquicos del usuario
  const [userPermissions, setUserPermissions] = useState(null);
  const [permissionsLoading, setPermissionsLoading] = useState(true); // Iniciar en true para esperar carga

  // Jerarquía de la empresa actual (aplicaciones, módulos, submódulos)
  const [enterpriseHierarchy, setEnterpriseHierarchy] = useState(null);
  const [hierarchyLoading, setHierarchyLoading] = useState(false);

  // Cargar permisos del usuario cuando se autentica o limpiar cuando cierra sesión
  useEffect(() => {
    // No hacer nada mientras está cargando la autenticación
    if (authLoading) {
      console.log("Esperando a que termine de cargar auth...");
      return;
    }

    if (isAuthenticated && user) {
      console.log("Usuario autenticado, cargando permisos...");
      loadUserPermissions();
    } else {
      // Solo limpiar workspace cuando NO está cargando Y no hay usuario
      console.log("Usuario NO autenticado, limpiando workspace...");
      setUserPermissions(null);
      setEnterpriseHierarchy(null);
      setPermissionsLoading(false);
      setWorkspace({
        enterprise: null,
        application: null,
        module: null,
        submodule: null,
      });
      // Solo limpiar el workspace, NO todo el localStorage
      localStorage.removeItem(WORKSPACE_STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_APPLICATION);
    }
  }, [isAuthenticated, user, authLoading]);

  // Cargar jerarquía cuando cambia la empresa (solo si está autenticado)
  useEffect(() => {
    if (isAuthenticated && workspace.enterprise?.id) {
      console.log(
        "Iniciando carga de jerarquía para empresa:",
        workspace.enterprise,
      );
      loadEnterpriseHierarchy(workspace.enterprise.id);
    } else {
      console.log(
        "No se carga jerarquía. isAuthenticated:",
        isAuthenticated,
        "enterprise:",
        workspace.enterprise,
      );
    }
  }, [isAuthenticated, workspace.enterprise?.id]);

  // Guardar workspace en localStorage cuando cambia
  useEffect(() => {
    if (isAuthenticated && (workspace.enterprise || workspace.application)) {
      // Guardar todo el workspace incluyendo módulo y submódulo
      const workspaceToSave = {
        enterprise: workspace.enterprise,
        application: workspace.application,
        module: workspace.module,
        submodule: workspace.submodule,
      };
      console.log("Guardando workspace en localStorage:", workspaceToSave);
      localStorage.setItem(
        WORKSPACE_STORAGE_KEY,
        JSON.stringify(workspaceToSave),
      );

      if (workspace.enterprise) {
        localStorage.setItem(
          STORAGE_KEYS.CURRENT_ENTERPRISE,
          JSON.stringify(workspace.enterprise),
        );
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
      }

      if (workspace.application) {
        localStorage.setItem(
          STORAGE_KEYS.CURRENT_APPLICATION,
          JSON.stringify(workspace.application),
        );
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_APPLICATION);
      }
    }
  }, [isAuthenticated, workspace]);

  // Cargar permisos del usuario
  const loadUserPermissions = async () => {
    if (!user) return;

    setPermissionsLoading(true);
    try {
      const response = await hierarchicalPermissionsAPI.getUserPermissions(
        user.id,
      );
      // La API devuelve { status, data: { enterprises, applications, ... } }
      const permissions = response.data || response;
      setUserPermissions(permissions);

      // Re-sincronizar workspace.enterprise con la copia recién cargada de
      // permissions.enterprises. Sesiones que ya estaban logueadas antes de
      // que el backend empezara a devolver mirrorSourceSlug quedan con un
      // workspace.enterprise viejo en localStorage (sin ese campo) hasta
      // que el usuario vuelve a elegir la empresa a mano. No usamos
      // setEnterprise() acá porque resetea application/module/submodule a
      // null; solo queremos refrescar el objeto enterprise preservando la
      // navegación actual.
      setWorkspace((prev) => {
        if (!prev.enterprise?.id) return prev;
        const freshEnterprise = permissions?.enterprises?.find(
          (e) => e.id === prev.enterprise.id,
        );
        if (!freshEnterprise) return prev;
        return { ...prev, enterprise: freshEnterprise };
      });
    } catch (error) {
      console.error("Error loading user permissions:", error);
    } finally {
      setPermissionsLoading(false);
    }
  };

  // Cargar jerarquía de la empresa
  const loadEnterpriseHierarchy = async (enterpriseId) => {
    console.log("Cargando jerarquía de la empresa:", enterpriseId);
    setHierarchyLoading(true);
    try {
      const response =
        await hierarchicalPermissionsAPI.getEnterpriseHierarchy(enterpriseId);
      const hierarchy = response.data || response;
      console.log("Jerarquía cargada:", hierarchy);
      setEnterpriseHierarchy(hierarchy);
    } catch (error) {
      console.error("Error loading enterprise hierarchy:", error);
    } finally {
      setHierarchyLoading(false);
    }
  };

  // Establecer empresa actual
  const setEnterprise = (enterprise) => {
    setWorkspace({
      enterprise,
      application: null,
      module: null,
      submodule: null,
    });
  };

  // Establecer aplicación actual
  const setApplication = (application) => {
    setWorkspace((prev) => ({
      ...prev,
      application,
      module: null,
      submodule: null,
    }));
  };

  // Establecer módulo actual
  const setModule = (module) => {
    setWorkspace((prev) => ({
      ...prev,
      module,
      submodule: null,
    }));
  };

  // Establecer submódulo actual
  const setSubmodule = (submodule) => {
    setWorkspace((prev) => ({
      ...prev,
      submodule,
    }));
  };

  // Limpiar workspace
  const clearWorkspace = () => {
    setWorkspace({
      enterprise: null,
      application: null,
      module: null,
      submodule: null,
    });
    localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_APPLICATION);
  };

  // Verificar si el usuario tiene acceso a una entidad
  const hasAccess = (type, id) => {
    if (!userPermissions) return false;

    switch (type) {
      case "enterprise":
        return (
          userPermissions.enterprises?.some((e) => e.id === id && e.isActive) ||
          false
        );
      case "application":
        return (
          userPermissions.applications?.some(
            (a) => a.id === id && a.isActive,
          ) || false
        );
      case "module":
        return (
          userPermissions.modules?.some((m) => m.id === id && m.isActive) ||
          false
        );
      case "submodule":
        return (
          userPermissions.submodules?.some((s) => s.id === id && s.isActive) ||
          false
        );
      default:
        return false;
    }
  };

  // Verificar si el usuario tiene un permiso específico de submódulo
  const hasSubmodulePermission = (submoduleId, permissionSlug) => {
    if (!userPermissions?.submodulePermissions) return false;

    return userPermissions.submodulePermissions.some(
      (p) =>
        p.submoduleId === submoduleId &&
        p.permissionType?.slug === permissionSlug &&
        p.isGranted,
    );
  };

  // Obtener empresas disponibles para el usuario
  const getAvailableEnterprises = () => {
    if (!userPermissions?.enterprises) {
      return [];
    }
    return userPermissions.enterprises.filter((e) => e.isActive);
  };

  // Obtener aplicaciones disponibles de la empresa actual
  const getAvailableApplications = () => {
    if (!userPermissions?.applications || !workspace.enterprise) return [];

    // Filtrar aplicaciones que pertenecen a la empresa actual y el usuario tiene acceso
    const userAppIds = userPermissions.applications
      .filter((a) => a.isActive)
      .map((a) => a.id);

    if (!enterpriseHierarchy?.applications) return [];

    return enterpriseHierarchy.applications.filter((app) =>
      userAppIds.includes(app.id),
    );
  };

  // Obtener módulos disponibles de la aplicación actual
  const getAvailableModules = () => {
    console.log("getAvailableModules - userPermissions:", userPermissions);
    console.log(
      "getAvailableModules - workspace.application:",
      workspace.application,
    );

    if (!userPermissions?.modules || !workspace.application) {
      console.log(
        "getAvailableModules - retornando [] por falta de permisos o aplicación",
      );
      return [];
    }

    const userModuleIds = userPermissions.modules
      .filter((m) => m.isActive)
      .map((m) => m.id);

    console.log("getAvailableModules - userModuleIds:", userModuleIds);

    if (!workspace.application?.modules) {
      console.log("getAvailableModules - aplicación sin módulos");
      return [];
    }

    const filteredModules = workspace.application.modules.filter((mod) =>
      userModuleIds.includes(mod.id),
    );

    console.log("getAvailableModules - módulos filtrados:", filteredModules);

    return filteredModules;
  };

  // Obtener submódulos disponibles del módulo actual
  const getAvailableSubmodules = () => {
    if (!userPermissions?.submodules || !workspace.module) return [];

    const userSubmoduleIds = userPermissions.submodules
      .filter((s) => s.isActive)
      .map((s) => s.id);

    if (!workspace.module?.submodules) return [];

    return workspace.module.submodules.filter((sub) =>
      userSubmoduleIds.includes(sub.id),
    );
  };

  // Obtener submódulos disponibles para un módulo específico (usado en sidebar)
  const getFilteredSubmodulesForModule = (module) => {
    if (!userPermissions?.submodules || !module) return [];

    const userSubmoduleIds = userPermissions.submodules
      .filter((s) => s.isActive)
      .map((s) => s.id);

    if (!module?.submodules) return [];

    return module.submodules.filter((sub) => userSubmoduleIds.includes(sub.id));
  };

  const value = {
    // Estado del workspace
    workspace,
    enterprise: workspace.enterprise,
    application: workspace.application,
    module: workspace.module,
    submodule: workspace.submodule,

    // Setters
    setEnterprise,
    setApplication,
    setModule,
    setSubmodule,
    clearWorkspace,

    // Permisos
    userPermissions,
    permissionsLoading,
    hasAccess,
    hasSubmodulePermission,

    // Jerarquía
    enterpriseHierarchy,
    hierarchyLoading,
    loadEnterpriseHierarchy,

    // Helpers
    getAvailableEnterprises,
    getAvailableApplications,
    getAvailableModules,
    getAvailableSubmodules,
    getFilteredSubmodulesForModule,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}

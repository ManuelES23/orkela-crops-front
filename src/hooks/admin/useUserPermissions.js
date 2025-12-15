import { useState, useCallback } from "react";
import { userPermissionsAPI } from "../../services/api";

export const useUserPermissions = () => {
  const [permissions, setPermissions] = useState(null);
  const [availablePermissions, setAvailablePermissions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPermissions = useCallback(async (userId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userPermissionsAPI.getAll(userId);
      const permissionsData = response.data || response;
      setPermissions(permissionsData);
      return permissionsData;
    } catch (err) {
      console.error("Error fetching permissions:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAvailablePermissions = useCallback(async (userId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userPermissionsAPI.getAvailable(userId);
      const availableData = response.data || response;
      setAvailablePermissions(availableData);
      return availableData;
    } catch (err) {
      console.error("Error fetching available permissions:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const assignModulePermission = async (
    userId,
    moduleId,
    permissions,
    isActive = true,
    expiresAt = null
  ) => {
    try {
      setError(null);
      await userPermissionsAPI.assignModule(
        userId,
        moduleId,
        permissions,
        isActive,
        expiresAt
      );
      // Refrescar permisos después de asignar
      await fetchPermissions(userId);
      return { success: true };
    } catch (err) {
      console.error("Error assigning module permission:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const assignSubmodulePermission = async (
    userId,
    submoduleId,
    permissions,
    isActive = true,
    expiresAt = null
  ) => {
    try {
      setError(null);
      await userPermissionsAPI.assignSubmodule(
        userId,
        submoduleId,
        permissions,
        isActive,
        expiresAt
      );
      await fetchPermissions(userId);
      return { success: true };
    } catch (err) {
      console.error("Error assigning submodule permission:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const assignBulkPermissions = async (userId, permissionsData) => {
    try {
      setError(null);
      await userPermissionsAPI.assignBulk(userId, permissionsData);
      await fetchPermissions(userId);
      return { success: true };
    } catch (err) {
      console.error("Error assigning bulk permissions:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const revokeModulePermission = async (userId, moduleId) => {
    try {
      setError(null);
      await userPermissionsAPI.revokeModule(userId, moduleId);
      await fetchPermissions(userId);
      return { success: true };
    } catch (err) {
      console.error("Error revoking module permission:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const revokeSubmodulePermission = async (userId, submoduleId) => {
    try {
      setError(null);
      await userPermissionsAPI.revokeSubmodule(userId, submoduleId);
      await fetchPermissions(userId);
      return { success: true };
    } catch (err) {
      console.error("Error revoking submodule permission:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Función helper para verificar si un usuario tiene un permiso específico
  const hasModulePermission = (moduleId, permissionType = "view") => {
    if (!permissions?.module_permissions) return false;
    const modulePermission = permissions.module_permissions.find(
      (mp) => mp.module_id === moduleId
    );
    if (!modulePermission || !modulePermission.is_active) return false;
    return modulePermission.permissions?.[permissionType] || false;
  };

  const hasSubmodulePermission = (submoduleId, permissionType = "view") => {
    if (!permissions?.submodule_permissions) return false;
    const submodulePermission = permissions.submodule_permissions.find(
      (sp) => sp.submodule_id === submoduleId
    );
    if (!submodulePermission || !submodulePermission.is_active) return false;
    return submodulePermission.permissions?.[permissionType] || false;
  };

  return {
    permissions,
    availablePermissions,
    loading,
    error,
    fetchPermissions,
    fetchAvailablePermissions,
    assignModulePermission,
    assignSubmodulePermission,
    assignBulkPermissions,
    revokeModulePermission,
    revokeSubmodulePermission,
    hasModulePermission,
    hasSubmodulePermission,
  };
};

export default useUserPermissions;

import { useState, useCallback } from "react";
import { hierarchicalPermissionsAPI } from "../../services/api";
import { useAlert } from "../../contexts/AlertContext";

/**
 * Hook para gestionar permisos jerárquicos
 * Sistema: Usuario → Empresa → Aplicación → Módulo → Submódulo → Permisos
 */
export const useHierarchicalPermissions = () => {
  const [userPermissions, setUserPermissions] = useState(null);
  const [enterpriseHierarchy, setEnterpriseHierarchy] = useState(null);
  const [permissionTypes, setPermissionTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showAlert } = useAlert();

  // Obtener todos los permisos de un usuario
  const fetchUserPermissions = useCallback(
    async (userId) => {
      setLoading(true);
      setError(null);
      try {
        const response = await hierarchicalPermissionsAPI.getUserPermissions(
          userId
        );
        setUserPermissions(response.data || response);
        return response.data || response;
      } catch (err) {
        setError(err.message);
        showAlert("Error al cargar permisos del usuario", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Obtener jerarquía completa de una empresa
  const fetchEnterpriseHierarchy = useCallback(
    async (enterpriseId) => {
      setLoading(true);
      setError(null);
      try {
        const response =
          await hierarchicalPermissionsAPI.getEnterpriseHierarchy(enterpriseId);
        setEnterpriseHierarchy(response.data || response);
        return response.data || response;
      } catch (err) {
        setError(err.message);
        showAlert("Error al cargar jerarquía de la empresa", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Asignar/revocar acceso a empresa
  const toggleEnterpriseAccess = useCallback(
    async (userId, enterpriseId, isActive, expiresAt = null) => {
      setLoading(true);
      try {
        const response =
          await hierarchicalPermissionsAPI.assignEnterpriseAccess(
            userId,
            enterpriseId,
            isActive,
            expiresAt
          );
        showAlert(
          isActive ? "Acceso a empresa concedido" : "Acceso a empresa revocado",
          "success"
        );
        return response;
      } catch (err) {
        showAlert("Error al modificar acceso a empresa", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Asignar/revocar acceso a aplicación
  const toggleApplicationAccess = useCallback(
    async (userId, applicationId, isActive, expiresAt = null) => {
      setLoading(true);
      try {
        const response =
          await hierarchicalPermissionsAPI.assignApplicationAccess(
            userId,
            applicationId,
            isActive,
            expiresAt
          );
        showAlert(
          isActive
            ? "Acceso a aplicación concedido"
            : "Acceso a aplicación revocado",
          "success"
        );
        return response;
      } catch (err) {
        showAlert("Error al modificar acceso a aplicación", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Asignar/revocar acceso a módulo
  const toggleModuleAccess = useCallback(
    async (userId, moduleId, isActive, expiresAt = null) => {
      setLoading(true);
      try {
        const response = await hierarchicalPermissionsAPI.assignModuleAccess(
          userId,
          moduleId,
          isActive,
          expiresAt
        );
        showAlert(
          isActive ? "Acceso a módulo concedido" : "Acceso a módulo revocado",
          "success"
        );
        return response;
      } catch (err) {
        showAlert("Error al modificar acceso a módulo", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Asignar/revocar acceso a submódulo
  const toggleSubmoduleAccess = useCallback(
    async (userId, submoduleId, isActive, expiresAt = null) => {
      setLoading(true);
      try {
        const response = await hierarchicalPermissionsAPI.assignSubmoduleAccess(
          userId,
          submoduleId,
          isActive,
          expiresAt
        );
        showAlert(
          isActive
            ? "Acceso a submódulo concedido"
            : "Acceso a submódulo revocado",
          "success"
        );
        return response;
      } catch (err) {
        showAlert("Error al modificar acceso a submódulo", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Asignar permiso específico de submódulo
  const toggleSubmodulePermission = useCallback(
    async (userId, submoduleId, permissionTypeId, isGranted) => {
      setLoading(true);
      try {
        const response =
          await hierarchicalPermissionsAPI.assignSubmodulePermission(
            userId,
            submoduleId,
            permissionTypeId,
            isGranted
          );
        showAlert(
          isGranted ? "Permiso concedido" : "Permiso revocado",
          "success"
        );
        return response;
      } catch (err) {
        showAlert("Error al modificar permiso", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Asignación masiva de permisos
  const bulkAssignPermissions = useCallback(
    async (userId, permissions) => {
      setLoading(true);
      try {
        const response = await hierarchicalPermissionsAPI.bulkAssignPermissions(
          userId,
          permissions
        );
        showAlert("Permisos actualizados correctamente", "success");
        return response;
      } catch (err) {
        showAlert("Error al actualizar permisos", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Obtener tipos de permisos de un submódulo
  const fetchPermissionTypes = useCallback(
    async (submoduleId) => {
      setLoading(true);
      try {
        const response =
          await hierarchicalPermissionsAPI.getSubmodulePermissionTypes(
            submoduleId
          );
        setPermissionTypes(response.data || response);
        return response.data || response;
      } catch (err) {
        showAlert("Error al cargar tipos de permisos", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Agregar tipo de permiso a un submódulo
  const addPermissionType = useCallback(
    async (submoduleId, permissionData) => {
      setLoading(true);
      try {
        const response = await hierarchicalPermissionsAPI.addPermissionType(
          submoduleId,
          permissionData
        );
        showAlert("Tipo de permiso agregado", "success");
        return response;
      } catch (err) {
        showAlert("Error al agregar tipo de permiso", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Eliminar tipo de permiso de un submódulo
  const removePermissionType = useCallback(
    async (submoduleId, permissionTypeId) => {
      setLoading(true);
      try {
        const response = await hierarchicalPermissionsAPI.removePermissionType(
          submoduleId,
          permissionTypeId
        );
        showAlert("Tipo de permiso eliminado", "success");
        return response;
      } catch (err) {
        showAlert("Error al eliminar tipo de permiso", "error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showAlert]
  );

  // Limpiar estado
  const clearState = useCallback(() => {
    setUserPermissions(null);
    setEnterpriseHierarchy(null);
    setPermissionTypes([]);
    setError(null);
  }, []);

  return {
    // Estado
    userPermissions,
    enterpriseHierarchy,
    permissionTypes,
    loading,
    error,

    // Acciones de carga
    fetchUserPermissions,
    fetchEnterpriseHierarchy,
    fetchPermissionTypes,

    // Acciones de toggle
    toggleEnterpriseAccess,
    toggleApplicationAccess,
    toggleModuleAccess,
    toggleSubmoduleAccess,
    toggleSubmodulePermission,

    // Acciones de permisos
    bulkAssignPermissions,
    addPermissionType,
    removePermissionType,

    // Utilidades
    clearState,
  };
};

export default useHierarchicalPermissions;

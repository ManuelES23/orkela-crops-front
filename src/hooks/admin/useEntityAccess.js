import { useState, useCallback } from "react";
import { fetchAPI } from "../../services/api";

/**
 * Hook para gestionar el acceso de entidades entre empresas.
 * Permite compartir, revocar y actualizar niveles de acceso
 * a entidades (almacenes/plantas) entre empresas.
 */
export const useEntityAccess = () => {
  const [entities, setEntities] = useState([]);
  const [availableEntities, setAvailableEntities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Cargar entidades accesibles por una empresa
   */
  const loadEntities = useCallback(async (enterpriseId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/entity-access`,
      );
      const data = response.data || [];
      setEntities(data);
      return data;
    } catch (err) {
      console.error("Error al cargar entidades accesibles:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Cargar entidades disponibles para compartir (no asignadas aún)
   */
  const loadAvailable = useCallback(async (enterpriseId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/entity-access/available`,
      );
      const data = response.data || [];
      setAvailableEntities(data);
      return data;
    } catch (err) {
      console.error("Error al cargar entidades disponibles:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Compartir entidades con una empresa
   */
  const shareEntities = useCallback(
    async (enterpriseId, entityIds, accessLevel = "write") => {
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/entity-access/share`,
        {
          method: "POST",
          body: JSON.stringify({
            entity_ids: entityIds,
            access_level: accessLevel,
          }),
        },
      );
      await loadEntities(enterpriseId);
      return response;
    },
    [loadEntities],
  );

  /**
   * Revocar acceso a una entidad
   */
  const revokeAccess = useCallback(
    async (enterpriseId, entityId) => {
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/entity-access/${entityId}`,
        { method: "DELETE" },
      );
      await loadEntities(enterpriseId);
      return response;
    },
    [loadEntities],
  );

  /**
   * Actualizar nivel de acceso (read/write)
   */
  const updateAccessLevel = useCallback(
    async (enterpriseId, entityId, accessLevel) => {
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/entity-access/${entityId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ access_level: accessLevel }),
        },
      );
      await loadEntities(enterpriseId);
      return response;
    },
    [loadEntities],
  );

  return {
    entities,
    availableEntities,
    loading,
    error,
    loadEntities,
    loadAvailable,
    shareEntities,
    revokeAccess,
    updateAccessLevel,
  };
};

export default useEntityAccess;

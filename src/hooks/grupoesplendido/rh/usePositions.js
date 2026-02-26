import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";

/**
 * Hook para gestionar puestos
 */
export const usePositions = (autoLoad = true) => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getContextHeaders = () => ({
    "X-Enterprise-Slug": "grupoesplendido",
    "X-Application-Slug": "rh",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "puestos",
  });

  const loadPositions = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/grupoesplendido/rh/puestos${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data || [];
      setPositions(Array.isArray(data) ? data : data.data || []);
      return data;
    } catch (err) {
      console.error("Error al cargar puestos:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createPosition = useCallback(
    async (data) => {
      const response = await fetchAPI("/grupoesplendido/rh/puestos", {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(data),
      });
      await loadPositions();
      return response.data;
    },
    [loadPositions],
  );

  const updatePosition = useCallback(
    async (id, data) => {
      const response = await fetchAPI(`/grupoesplendido/rh/puestos/${id}`, {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(data),
      });
      await loadPositions();
      return response.data;
    },
    [loadPositions],
  );

  const deletePosition = useCallback(
    async (id) => {
      await fetchAPI(`/grupoesplendido/rh/puestos/${id}`, {
        method: "DELETE",
        headers: getContextHeaders(),
      });
      await loadPositions();
    },
    [loadPositions],
  );

  const getHierarchyLevels = useCallback(async () => {
    const response = await fetchAPI(
      "/grupoesplendido/rh/puestos/hierarchy-levels",
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  useEffect(() => {
    if (autoLoad) {
      loadPositions();
    }
  }, [autoLoad, loadPositions]);

  return {
    positions,
    loading,
    error,
    loadPositions,
    createPosition,
    updatePosition,
    deletePosition,
    getHierarchyLevels,
  };
};

export default usePositions;

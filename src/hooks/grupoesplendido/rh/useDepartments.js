import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";

/**
 * Hook para gestionar departamentos
 */
export const useDepartments = (autoLoad = true) => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getContextHeaders = () => ({
    "X-Enterprise-Slug": "grupoesplendido",
    "X-Application-Slug": "rh",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "departamentos",
  });

  const loadDepartments = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/grupoesplendido/rh/departamentos${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data || [];
      setDepartments(Array.isArray(data) ? data : data.data || []);
      return data;
    } catch (err) {
      console.error("Error al cargar departamentos:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createDepartment = useCallback(
    async (data) => {
      const response = await fetchAPI("/grupoesplendido/rh/departamentos", {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(data),
      });
      await loadDepartments();
      return response.data;
    },
    [loadDepartments],
  );

  const updateDepartment = useCallback(
    async (id, data) => {
      const response = await fetchAPI(
        `/grupoesplendido/rh/departamentos/${id}`,
        {
          method: "PUT",
          headers: getContextHeaders(),
          body: JSON.stringify(data),
        },
      );
      await loadDepartments();
      return response.data;
    },
    [loadDepartments],
  );

  const deleteDepartment = useCallback(
    async (id) => {
      await fetchAPI(`/grupoesplendido/rh/departamentos/${id}`, {
        method: "DELETE",
        headers: getContextHeaders(),
      });
      await loadDepartments();
    },
    [loadDepartments],
  );

  const getDepartmentTree = useCallback(async (enterpriseId = null) => {
    const params = enterpriseId ? `?enterprise_id=${enterpriseId}` : "";
    const response = await fetchAPI(
      `/grupoesplendido/rh/departamentos/tree${params}`,
      {
        headers: getContextHeaders(),
      },
    );
    return response.data || [];
  }, []);

  useEffect(() => {
    if (autoLoad) {
      loadDepartments();
    }
  }, [autoLoad, loadDepartments]);

  return {
    departments,
    loading,
    error,
    loadDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentTree,
  };
};

export default useDepartments;

import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";

/**
 * Hook para gestionar horarios de trabajo
 */
export const useWorkSchedules = (autoLoad = true) => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getContextHeaders = () => ({
    "X-Enterprise-Slug": "grupoesplendido",
    "X-Application-Slug": "rh",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "horarios",
  });

  const loadSchedules = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/grupoesplendido/rh/horarios${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data || [];
      setSchedules(Array.isArray(data) ? data : data.data || []);
      return data;
    } catch (err) {
      console.error("Error al cargar horarios:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createSchedule = useCallback(
    async (data) => {
      const response = await fetchAPI("/grupoesplendido/rh/horarios", {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(data),
      });
      await loadSchedules();
      return response.data;
    },
    [loadSchedules],
  );

  const updateSchedule = useCallback(
    async (id, data) => {
      const response = await fetchAPI(`/grupoesplendido/rh/horarios/${id}`, {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(data),
      });
      await loadSchedules();
      return response.data;
    },
    [loadSchedules],
  );

  const deleteSchedule = useCallback(
    async (id) => {
      await fetchAPI(`/grupoesplendido/rh/horarios/${id}`, {
        method: "DELETE",
        headers: getContextHeaders(),
      });
      await loadSchedules();
    },
    [loadSchedules],
  );

  useEffect(() => {
    if (autoLoad) {
      loadSchedules();
    }
  }, [autoLoad, loadSchedules]);

  return {
    schedules,
    loading,
    error,
    loadSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
  };
};

export default useWorkSchedules;

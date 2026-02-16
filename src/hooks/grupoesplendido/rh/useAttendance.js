import { useState, useCallback } from "react";
import { fetchAPI } from "../../../services/api";

/**
 * Hook para gestionar asistencia
 */
export const useAttendance = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dashboard, setDashboard] = useState(null);

  const getContextHeaders = () => ({
    "X-Enterprise-Slug": "grupoesplendido",
    "X-Application-Slug": "rh",
    "X-Module-Slug": "asistencia",
    "X-Submodule-Slug": "registros",
  });

  const loadRecords = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      // Limpiar parámetros undefined o vacíos
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([_, v]) => v !== undefined && v !== "" && v !== null,
        ),
      );

      const queryString = new URLSearchParams(cleanParams).toString();
      const endpoint = `/grupoesplendido/rh/asistencia${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data?.data || response.data || [];
      setRecords(data);
      return data;
    } catch (err) {
      console.error("Error al cargar registros:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(async (enterpriseId = null) => {
    try {
      setLoading(true);
      const params = enterpriseId ? `?enterprise_id=${enterpriseId}` : "";
      const response = await fetchAPI(
        `/grupoesplendido/rh/asistencia/dashboard${params}`,
        {
          headers: getContextHeaders(),
        },
      );
      setDashboard(response.data);
      return response.data;
    } catch (err) {
      console.error("Error al cargar dashboard:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createRecord = useCallback(async (data) => {
    const response = await fetchAPI("/grupoesplendido/rh/asistencia", {
      method: "POST",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
    return response.data;
  }, []);

  const updateRecord = useCallback(async (id, data) => {
    const response = await fetchAPI(`/grupoesplendido/rh/asistencia/${id}`, {
      method: "PUT",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
    return response.data;
  }, []);

  const deleteRecord = useCallback(async (id) => {
    await fetchAPI(`/grupoesplendido/rh/asistencia/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });
  }, []);

  const getReport = useCallback(async (params) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetchAPI(
      `/grupoesplendido/rh/asistencia/reporte?${queryString}`,
      {
        headers: getContextHeaders(),
      },
    );
    return response.data;
  }, []);

  // Función para obtener registros sin afectar el estado (para exportación)
  const fetchRecordsForExport = useCallback(async (params = {}) => {
    try {
      // Limpiar parámetros undefined o vacíos
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([_, v]) => v !== undefined && v !== "" && v !== null,
        ),
      );

      const queryString = new URLSearchParams(cleanParams).toString();
      const endpoint = `/grupoesplendido/rh/asistencia${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      return response.data?.data || response.data || [];
    } catch (err) {
      console.error("Error al obtener registros para exportar:", err);
      throw err;
    }
  }, []);

  return {
    records,
    loading,
    error,
    dashboard,
    loadRecords,
    loadDashboard,
    createRecord,
    updateRecord,
    deleteRecord,
    getReport,
    fetchRecordsForExport,
  };
};

export default useAttendance;

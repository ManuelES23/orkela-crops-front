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

  const extractRecordList = useCallback((payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.data?.data)) return payload.data.data;
    return [];
  }, []);

  const loadRecords = useCallback(
    async (params = {}) => {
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

        const data = extractRecordList(response?.data);
        setRecords(data);
        return data;
      } catch (err) {
        console.error("Error al cargar registros:", err);
        setError(err.message);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [extractRecordList],
  );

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

  const importFromExcel = useCallback(async (file, enterpriseId = null) => {
    const formData = new FormData();
    formData.append("file", file);
    if (enterpriseId) {
      formData.append("enterprise_id", String(enterpriseId));
    }

    const response = await fetchAPI(
      "/grupoesplendido/rh/asistencia/importar-excel",
      {
        method: "POST",
        headers: getContextHeaders(),
        body: formData,
      },
    );

    // Devolver respuesta completa para exponer success/message/data al consumidor.
    return response;
  }, []);

  const getPayrollSummary = useCallback(async (params) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetchAPI(
      `/grupoesplendido/rh/asistencia/nomina-resumen?${queryString}`,
      {
        headers: getContextHeaders(),
      },
    );
    return response.data;
  }, []);

  // Función para obtener registros sin afectar el estado (para exportación)
  const fetchRecordsForExport = useCallback(
    async (params = {}) => {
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

        return extractRecordList(response?.data);
      } catch (err) {
        console.error("Error al obtener registros para exportar:", err);
        throw err;
      }
    },
    [extractRecordList],
  );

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
    importFromExcel,
    getPayrollSummary,
    fetchRecordsForExport,
  };
};

export default useAttendance;

import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../../services/api";
import { STORAGE_KEYS } from "../../../config/api.config";

const API_BASE = "/grupoesplendido/rh/incidencias";

const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

export function useIncidents(filters = {}) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasFetched = useRef(false);

  const getHeaders = useCallback(
    () => ({
      Authorization: `Bearer ${getAuthToken()}`,
      "X-Enterprise-Slug": "grupoesplendido",
      "X-Application-Slug": "rh",
      "X-Module-Slug": "gestion",
      "X-Submodule-Slug": "incidencias",
    }),
    [],
  );

  // Cargar incidencias
  const fetchIncidents = useCallback(
    async (customFilters = {}) => {
      const token = getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const queryParams = new URLSearchParams();
        const activeFilters = { ...filters, ...customFilters };

        Object.entries(activeFilters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            queryParams.append(key, value);
          }
        });

        const url = queryParams.toString()
          ? `${API_BASE}?${queryParams.toString()}`
          : API_BASE;

        const response = await fetchAPI(url, {
          headers: getHeaders(),
        });

        if (response.success) {
          setIncidents(response.data);
        } else {
          setError(response.message || "Error al cargar incidencias");
        }
      } catch (err) {
        setError(err.message || "Error de conexión");
      } finally {
        setLoading(false);
      }
    },
    [filters, getHeaders],
  );

  // Crear incidencia
  const createIncident = useCallback(
    async (data) => {
      try {
        // Si hay documento, usar FormData
        let body;
        let headers = getHeaders();

        if (data.document) {
          const formData = new FormData();
          Object.entries(data).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
              formData.append(key, value);
            }
          });
          body = formData;
          // No establecer Content-Type, fetch lo hará automáticamente
          delete headers["Content-Type"];
        } else {
          body = JSON.stringify(data);
        }

        const response = await fetchAPI(API_BASE, {
          method: "POST",
          headers,
          body,
        });

        if (response.success) {
          setIncidents((prev) => [response.data, ...prev]);
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Actualizar incidencia
  const updateIncident = useCallback(
    async (id, data) => {
      try {
        let body;
        let headers = getHeaders();

        if (data.document) {
          const formData = new FormData();
          formData.append("_method", "PUT");
          Object.entries(data).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
              formData.append(key, value);
            }
          });
          body = formData;
          delete headers["Content-Type"];

          const response = await fetchAPI(`${API_BASE}/${id}`, {
            method: "POST",
            headers,
            body,
          });

          if (response.success) {
            setIncidents((prev) =>
              prev.map((i) => (i.id === id ? response.data : i)),
            );
          }

          return response;
        } else {
          const response = await fetchAPI(`${API_BASE}/${id}`, {
            method: "PUT",
            headers,
            body: JSON.stringify(data),
          });

          if (response.success) {
            setIncidents((prev) =>
              prev.map((i) => (i.id === id ? response.data : i)),
            );
          }

          return response;
        }
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Eliminar incidencia
  const deleteIncident = useCallback(
    async (id) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}`, {
          method: "DELETE",
          headers: getHeaders(),
        });

        if (response.success) {
          setIncidents((prev) => prev.filter((i) => i.id !== id));
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Aprobar incidencia
  const approveIncident = useCallback(
    async (id) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}/aprobar`, {
          method: "POST",
          headers: getHeaders(),
        });

        if (response.success) {
          setIncidents((prev) =>
            prev.map((i) => (i.id === id ? response.data : i)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Rechazar incidencia
  const rejectIncident = useCallback(
    async (id, rejectionReason) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}/rechazar`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ rejection_reason: rejectionReason }),
        });

        if (response.success) {
          setIncidents((prev) =>
            prev.map((i) => (i.id === id ? response.data : i)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Resumen de incidencias de un empleado
  const getEmployeeSummary = useCallback(
    async (employeeId, year = null) => {
      try {
        const params = new URLSearchParams({ employee_id: employeeId });
        if (year) params.append("year", year);

        const response = await fetchAPI(
          `${API_BASE}/resumen-empleado?${params.toString()}`,
          {
            headers: getHeaders(),
          },
        );

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchIncidents();
    }
  }, [fetchIncidents]);

  return {
    incidents,
    loading,
    error,
    fetchIncidents,
    createIncident,
    updateIncident,
    deleteIncident,
    approveIncident,
    rejectIncident,
    getEmployeeSummary,
  };
}

export default useIncidents;

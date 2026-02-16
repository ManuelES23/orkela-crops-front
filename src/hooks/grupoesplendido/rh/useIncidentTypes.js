import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../../services/api";
import { STORAGE_KEYS } from "../../../config/api.config";

const API_BASE = "/grupoesplendido/rh/tipos-incidencia";

const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

export function useIncidentTypes(filters = {}) {
  const [incidentTypes, setIncidentTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasFetched = useRef(false);

  const getHeaders = useCallback(
    () => ({
      Authorization: `Bearer ${getAuthToken()}`,
      "X-Enterprise-Slug": "grupoesplendido",
      "X-Application-Slug": "rh",
      "X-Module-Slug": "catalogos",
      "X-Submodule-Slug": "tipos-incidencia",
    }),
    [],
  );

  // Cargar tipos de incidencia
  const fetchIncidentTypes = useCallback(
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
          setIncidentTypes(response.data);
        } else {
          setError(response.message || "Error al cargar tipos de incidencia");
        }
      } catch (err) {
        setError(err.message || "Error de conexión");
      } finally {
        setLoading(false);
      }
    },
    [filters, getHeaders],
  );

  // Cargar categorías disponibles
  const fetchCategories = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetchAPI(`${API_BASE}/categorias`, {
        headers: getHeaders(),
      });

      if (response.success) {
        setCategories(response.data);
      }

      return response;
    } catch (err) {
      return { success: false, message: err.message };
    }
  }, [getHeaders]);

  // Crear tipo de incidencia
  const createIncidentType = useCallback(
    async (data) => {
      try {
        const response = await fetchAPI(API_BASE, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(data),
        });

        if (response.success) {
          setIncidentTypes((prev) => [...prev, response.data]);
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Actualizar tipo de incidencia
  const updateIncidentType = useCallback(
    async (id, data) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}`, {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(data),
        });

        if (response.success) {
          setIncidentTypes((prev) =>
            prev.map((t) => (t.id === id ? response.data : t)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Eliminar tipo de incidencia
  const deleteIncidentType = useCallback(
    async (id) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}`, {
          method: "DELETE",
          headers: getHeaders(),
        });

        if (response.success) {
          setIncidentTypes((prev) => prev.filter((t) => t.id !== id));
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Crear tipos por defecto
  const createDefaults = useCallback(
    async (enterpriseId) => {
      try {
        const response = await fetchAPI(`${API_BASE}/crear-defecto`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ enterprise_id: enterpriseId }),
        });

        if (response.success) {
          setIncidentTypes(response.data);
        }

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
      fetchIncidentTypes();
      fetchCategories();
    }
  }, [fetchIncidentTypes, fetchCategories]);

  return {
    incidentTypes,
    categories,
    loading,
    error,
    fetchIncidentTypes,
    fetchCategories,
    createIncidentType,
    updateIncidentType,
    deleteIncidentType,
    createDefaults,
  };
}

export default useIncidentTypes;

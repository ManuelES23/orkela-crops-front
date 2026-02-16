import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../../services/api";

/**
 * Hook para gestionar empleados
 */
export const useEmployees = (autoLoad = true, initialFilters = {}) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });
  const hasFetched = useRef(false);

  const getContextHeaders = () => ({
    "X-Enterprise-Slug": "grupoesplendido",
    "X-Application-Slug": "rh",
    "X-Module-Slug": "empleados",
    "X-Submodule-Slug": "lista",
  });

  const loadEmployees = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      // Filtrar parámetros undefined/null/vacíos
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      );

      const queryParams = {
        page: cleanParams.page || 1,
        per_page: cleanParams.perPage || cleanParams.per_page || 15,
        ...cleanParams,
      };

      const queryString = new URLSearchParams(queryParams).toString();

      const endpoint = `/grupoesplendido/rh/empleados?${queryString}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data?.data || response.data || [];
      setEmployees(data);

      if (response.data) {
        setPagination({
          currentPage: response.data.current_page || 1,
          lastPage: response.data.last_page || 1,
          perPage: response.data.per_page || 15,
          total: response.data.total || data.length,
        });
      }

      return data;
    } catch (err) {
      console.error("Error al cargar empleados:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getEmployee = useCallback(async (id) => {
    const response = await fetchAPI(`/grupoesplendido/rh/empleados/${id}`, {
      headers: getContextHeaders(),
    });
    return response.data;
  }, []);

  const createEmployee = useCallback(
    async (data, photoFile = null) => {
      let body;
      let headers = getContextHeaders();

      if (photoFile) {
        const formData = new FormData();
        Object.keys(data).forEach((key) => {
          if (data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
          }
        });
        formData.append("photo", photoFile);
        body = formData;
      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(data);
      }

      const response = await fetchAPI("/grupoesplendido/rh/empleados", {
        method: "POST",
        headers,
        body,
      });

      await loadEmployees();
      return response.data;
    },
    [loadEmployees],
  );

  const updateEmployee = useCallback(
    async (id, data, photoFile = null) => {
      let body;
      let headers = getContextHeaders();

      if (photoFile) {
        const formData = new FormData();
        formData.append("_method", "PUT");
        Object.keys(data).forEach((key) => {
          if (data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
          }
        });
        formData.append("photo", photoFile);
        body = formData;

        const response = await fetchAPI(`/grupoesplendido/rh/empleados/${id}`, {
          method: "POST", // Con FormData usamos POST + _method=PUT
          headers,
          body,
        });
        await loadEmployees();
        return response.data;
      } else {
        headers["Content-Type"] = "application/json";
        const response = await fetchAPI(`/grupoesplendido/rh/empleados/${id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(data),
        });
        await loadEmployees();
        return response.data;
      }
    },
    [loadEmployees],
  );

  const deleteEmployee = useCallback(
    async (id) => {
      await fetchAPI(`/grupoesplendido/rh/empleados/${id}`, {
        method: "DELETE",
        headers: getContextHeaders(),
      });
      await loadEmployees();
    },
    [loadEmployees],
  );

  const regenerateQR = useCallback(async (id) => {
    const response = await fetchAPI(
      `/grupoesplendido/rh/empleados/${id}/regenerate-qr`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );
    return response.data;
  }, []);

  const regeneratePIN = useCallback(async (id) => {
    const response = await fetchAPI(
      `/grupoesplendido/rh/empleados/${id}/regenerate-pin`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );
    return response.data;
  }, []);

  const getCredential = useCallback(async (id) => {
    const response = await fetchAPI(
      `/grupoesplendido/rh/empleados/${id}/credential`,
      {
        headers: getContextHeaders(),
      },
    );
    return response.data;
  }, []);

  const terminateEmployee = useCallback(
    async (id, terminationDate, notes) => {
      const response = await fetchAPI(
        `/grupoesplendido/rh/empleados/${id}/terminate`,
        {
          method: "POST",
          headers: getContextHeaders(),
          body: JSON.stringify({ terminationDate, notes }),
        },
      );
      await loadEmployees();
      return response.data;
    },
    [loadEmployees],
  );

  useEffect(() => {
    if (autoLoad && !hasFetched.current) {
      hasFetched.current = true;
      loadEmployees(initialFilters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLoad]);

  return {
    employees,
    loading,
    error,
    pagination,
    loadEmployees,
    getEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    regenerateQR,
    regeneratePIN,
    getCredential,
    terminateEmployee,
  };
};

export default useEmployees;

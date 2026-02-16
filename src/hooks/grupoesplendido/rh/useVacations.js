import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../../services/api";
import { STORAGE_KEYS } from "../../../config/api.config";

const API_BASE = "/grupoesplendido/rh/vacaciones";

const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

export function useVacations(filters = {}) {
  const [vacations, setVacations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasFetched = useRef(false);

  const getHeaders = useCallback(
    () => ({
      Authorization: `Bearer ${getAuthToken()}`,
      "X-Enterprise-Slug": "grupoesplendido",
      "X-Application-Slug": "rh",
      "X-Module-Slug": "gestion",
      "X-Submodule-Slug": "vacaciones",
    }),
    [],
  );

  // Cargar solicitudes de vacaciones
  const fetchVacations = useCallback(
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
          setVacations(response.data);
        } else {
          setError(response.message || "Error al cargar vacaciones");
        }
      } catch (err) {
        setError(err.message || "Error de conexión");
      } finally {
        setLoading(false);
      }
    },
    [filters, getHeaders],
  );

  // Crear solicitud de vacaciones
  const createVacation = useCallback(
    async (data) => {
      try {
        const response = await fetchAPI(API_BASE, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(data),
        });

        if (response.success) {
          setVacations((prev) => [response.data, ...prev]);
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Actualizar solicitud
  const updateVacation = useCallback(
    async (id, data) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}`, {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(data),
        });

        if (response.success) {
          setVacations((prev) =>
            prev.map((v) => (v.id === id ? response.data : v)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Eliminar solicitud
  const deleteVacation = useCallback(
    async (id) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}`, {
          method: "DELETE",
          headers: getHeaders(),
        });

        if (response.success) {
          setVacations((prev) => prev.filter((v) => v.id !== id));
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Aprobar solicitud
  const approveVacation = useCallback(
    async (id) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}/aprobar`, {
          method: "POST",
          headers: getHeaders(),
        });

        if (response.success) {
          setVacations((prev) =>
            prev.map((v) => (v.id === id ? response.data : v)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Rechazar solicitud
  const rejectVacation = useCallback(
    async (id, rejectionReason) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}/rechazar`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ rejection_reason: rejectionReason }),
        });

        if (response.success) {
          setVacations((prev) =>
            prev.map((v) => (v.id === id ? response.data : v)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Cancelar solicitud
  const cancelVacation = useCallback(
    async (id) => {
      try {
        const response = await fetchAPI(`${API_BASE}/${id}/cancelar`, {
          method: "POST",
          headers: getHeaders(),
        });

        if (response.success) {
          setVacations((prev) =>
            prev.map((v) => (v.id === id ? response.data : v)),
          );
        }

        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Obtener balance de vacaciones de un empleado
  const getBalance = useCallback(
    async (employeeId, year = null) => {
      try {
        const params = new URLSearchParams({ employee_id: employeeId });
        if (year) params.append("year", year);

        const response = await fetchAPI(
          `${API_BASE}/balance?${params.toString()}`,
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

  // Obtener tabla de vacaciones según LFT México
  const getVacationTable = useCallback(async () => {
    try {
      const response = await fetchAPI(`${API_BASE}/tabla-lft`, {
        headers: getHeaders(),
      });
      return response;
    } catch (err) {
      return { success: false, message: err.message };
    }
  }, [getHeaders]);

  // Obtener información completa de vacaciones de un empleado
  const getEmployeeVacationInfo = useCallback(
    async (employeeId) => {
      try {
        const response = await fetchAPI(
          `${API_BASE}/empleado/${employeeId}/info`,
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

  // Calcular días de vacaciones por años de servicio
  const calculateVacationDays = useCallback(
    async (yearsOfService) => {
      try {
        const response = await fetchAPI(`${API_BASE}/calcular-dias`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ years_of_service: yearsOfService }),
        });
        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Inicializar/recalcular balances para todos los empleados
  const initializeBalances = useCallback(
    async (year = null) => {
      try {
        const body = year ? { year } : {};
        const response = await fetchAPI(`${API_BASE}/inicializar-balances`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(body),
        });
        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Recalcular balance de un empleado específico
  const recalculateEmployeeBalance = useCallback(
    async (employeeId, year = null) => {
      try {
        const body = year ? { year } : {};
        const response = await fetchAPI(
          `${API_BASE}/empleado/${employeeId}/recalcular`,
          {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(body),
          },
        );
        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Aplicar ajuste manual al balance de vacaciones
  const applyAdjustment = useCallback(
    async (employeeId, adjustmentDays, adjustmentReason, year = null) => {
      try {
        const body = {
          adjustment_days: adjustmentDays,
          adjustment_reason: adjustmentReason,
        };
        if (year) body.year = year;

        const response = await fetchAPI(
          `${API_BASE}/empleado/${employeeId}/ajuste`,
          {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(body),
          },
        );
        return response;
      } catch (err) {
        return { success: false, message: err.message };
      }
    },
    [getHeaders],
  );

  // Obtener historial de balances de un empleado
  const getBalanceHistory = useCallback(
    async (employeeId) => {
      try {
        const response = await fetchAPI(
          `${API_BASE}/empleado/${employeeId}/historial`,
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
      fetchVacations();
    }
  }, [fetchVacations]);

  return {
    vacations,
    loading,
    error,
    fetchVacations,
    createVacation,
    updateVacation,
    deleteVacation,
    approveVacation,
    rejectVacation,
    cancelVacation,
    getBalance,
    // Funciones LFT México
    getVacationTable,
    getEmployeeVacationInfo,
    calculateVacationDays,
    initializeBalances,
    recalculateEmployeeBalance,
    // Funciones de ajuste
    applyAdjustment,
    getBalanceHistory,
  };
}

export default useVacations;

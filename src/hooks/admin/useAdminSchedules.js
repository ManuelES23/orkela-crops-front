import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../services/api";

/**
 * Hook para gestionar horarios de trabajo globales a nivel administrativo.
 * Los horarios son globales y se asignan a empresas mediante tabla pivot.
 */
export const useAdminSchedules = (autoLoad = true) => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ==================== CRUD de Horarios Globales ====================

  const loadSchedules = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/admin/schedules${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint);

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
      const response = await fetchAPI("/admin/schedules", {
        method: "POST",
        body: JSON.stringify(data),
      });
      await loadSchedules();
      return response.data;
    },
    [loadSchedules],
  );

  const updateSchedule = useCallback(
    async (id, data) => {
      const response = await fetchAPI(`/admin/schedules/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      await loadSchedules();
      return response.data;
    },
    [loadSchedules],
  );

  const deleteSchedule = useCallback(
    async (id) => {
      await fetchAPI(`/admin/schedules/${id}`, {
        method: "DELETE",
      });
      await loadSchedules();
    },
    [loadSchedules],
  );

  // ==================== Asignación a Empresas ====================

  /**
   * Asignar horario a una empresa
   */
  const assignToEnterprise = useCallback(
    async (scheduleId, enterpriseId, isDefault = false) => {
      const response = await fetchAPI(`/admin/schedules/${scheduleId}/assign`, {
        method: "POST",
        body: JSON.stringify({
          enterprise_id: enterpriseId,
          is_default: isDefault,
        }),
      });
      await loadSchedules();
      return response.data;
    },
    [loadSchedules],
  );

  /**
   * Desasignar horario de una empresa
   */
  const unassignFromEnterprise = useCallback(
    async (scheduleId, enterpriseId) => {
      await fetchAPI(
        `/admin/schedules/${scheduleId}/unassign/${enterpriseId}`,
        {
          method: "DELETE",
        },
      );
      await loadSchedules();
    },
    [loadSchedules],
  );

  /**
   * Obtener horarios asignados a una empresa
   */
  const getEnterpriseSchedules = useCallback(async (enterpriseId) => {
    try {
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/schedules`,
      );
      return response.data || [];
    } catch (err) {
      console.error("Error al obtener horarios de empresa:", err);
      return [];
    }
  }, []);

  /**
   * Obtener horarios disponibles para asignar a una empresa
   */
  const getAvailableSchedules = useCallback(async (enterpriseId) => {
    try {
      const response = await fetchAPI(
        `/admin/enterprises/${enterpriseId}/schedules/available`,
      );
      return response.data || [];
    } catch (err) {
      console.error("Error al obtener horarios disponibles:", err);
      return [];
    }
  }, []);

  /**
   * Filtrar horarios por empresa (desde lista cargada en memoria)
   * Ahora busca en la relación enterprises del schedule
   */
  const getSchedulesByEnterprise = useCallback(
    (enterpriseId) => {
      return schedules.filter((schedule) =>
        schedule.enterprises?.some(
          (e) => String(e.id) === String(enterpriseId),
        ),
      );
    },
    [schedules],
  );

  useEffect(() => {
    if (autoLoad) {
      loadSchedules();
    }
  }, [autoLoad, loadSchedules]);

  return {
    // Estado
    schedules,
    loading,
    error,
    // CRUD
    loadSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    // Asignaciones
    assignToEnterprise,
    unassignFromEnterprise,
    getEnterpriseSchedules,
    getAvailableSchedules,
    getSchedulesByEnterprise,
  };
};

export default useAdminSchedules;

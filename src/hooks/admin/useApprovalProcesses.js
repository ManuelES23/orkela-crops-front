import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../services/api";

/**
 * Hook para gestionar la configuración de procesos de aprobación.
 * Permite definir qué procesos requieren aprobación y quién puede autorizar cada uno.
 */
export const useApprovalProcesses = (autoLoad = true) => {
  const [processes, setProcesses] = useState([]);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ==================== PROCESOS ====================

  const loadProcesses = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/admin/approval-processes${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint);
      const data = response.data || [];
      setProcesses(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar procesos:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFormData = useCallback(async () => {
    try {
      const response = await fetchAPI("/admin/approval-processes/form-data");
      setFormData(response.data || null);
      return response.data;
    } catch (err) {
      console.error("Error al cargar datos del formulario:", err);
      return null;
    }
  }, []);

  const getProcess = useCallback(async (id) => {
    const response = await fetchAPI(`/admin/approval-processes/${id}`);
    return response.data;
  }, []);

  const createProcess = useCallback(
    async (data) => {
      const response = await fetchAPI("/admin/approval-processes", {
        method: "POST",
        body: JSON.stringify(data),
      });
      await loadProcesses();
      return response.data;
    },
    [loadProcesses],
  );

  const updateProcess = useCallback(
    async (id, data) => {
      const response = await fetchAPI(`/admin/approval-processes/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      await loadProcesses();
      return response.data;
    },
    [loadProcesses],
  );

  const deleteProcess = useCallback(
    async (id) => {
      await fetchAPI(`/admin/approval-processes/${id}`, {
        method: "DELETE",
      });
      await loadProcesses();
    },
    [loadProcesses],
  );

  const toggleApproval = useCallback(
    async (id) => {
      const response = await fetchAPI(
        `/admin/approval-processes/${id}/toggle-approval`,
        { method: "POST" },
      );
      await loadProcesses();
      return response.data;
    },
    [loadProcesses],
  );

  // ==================== STEPS (REGLAS) ====================

  const getSteps = useCallback(async (processId) => {
    const response = await fetchAPI(
      `/admin/approval-processes/${processId}/steps`,
    );
    return response.data || [];
  }, []);

  const addStep = useCallback(
    async (processId, data) => {
      const response = await fetchAPI(
        `/admin/approval-processes/${processId}/steps`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
      );
      await loadProcesses();
      return response.data;
    },
    [loadProcesses],
  );

  const updateStep = useCallback(
    async (processId, stepId, data) => {
      const response = await fetchAPI(
        `/admin/approval-processes/${processId}/steps/${stepId}`,
        {
          method: "PUT",
          body: JSON.stringify(data),
        },
      );
      await loadProcesses();
      return response.data;
    },
    [loadProcesses],
  );

  const deleteStep = useCallback(
    async (processId, stepId) => {
      await fetchAPI(
        `/admin/approval-processes/${processId}/steps/${stepId}`,
        { method: "DELETE" },
      );
      await loadProcesses();
    },
    [loadProcesses],
  );

  // ==================== AUTO-LOAD ====================

  useEffect(() => {
    if (autoLoad) {
      loadProcesses();
      loadFormData();
    }
  }, [autoLoad, loadProcesses, loadFormData]);

  return {
    processes,
    formData,
    loading,
    error,
    loadProcesses,
    loadFormData,
    getProcess,
    createProcess,
    updateProcess,
    deleteProcess,
    toggleApproval,
    getSteps,
    addStep,
    updateStep,
    deleteStep,
  };
};

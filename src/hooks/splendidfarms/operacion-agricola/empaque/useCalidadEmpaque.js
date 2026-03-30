import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/empaque/calidad";
const PROCESO_API = "/splendidfarms/operacion-agricola/empaque/proceso";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "calidad",
};

export const useCalidadEmpaque = (temporadaId, entityId) => {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [procesosEnProceso, setProcesosEnProceso] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEvaluaciones = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${API_BASE}?${params}`, {
        headers: contextHeaders,
      });
      setEvaluaciones(data.data || []);
    } catch (err) {
      console.error("Error cargando calidad empaque:", err);
      setEvaluaciones([]);
    }
  }, [temporadaId, entityId]);

  const fetchProcesosEnProceso = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${PROCESO_API}/en-proceso?${params}`, {
        headers: contextHeaders,
      });
      setProcesosEnProceso(data.data || []);
    } catch (err) {
      console.error("Error cargando procesos en proceso:", err);
      setProcesosEnProceso([]);
    }
  }, [temporadaId, entityId]);

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    try {
      await Promise.all([fetchEvaluaciones(), fetchProcesosEnProceso()]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, fetchEvaluaciones, fetchProcesosEnProceso]);

  const createEvaluacion = useCallback(
    async (formData) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchEvaluaciones();
      return data;
    },
    [temporadaId, fetchEvaluaciones],
  );

  const updateEvaluacion = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchEvaluaciones();
      return data;
    },
    [fetchEvaluaciones],
  );

  const deleteEvaluacion = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchEvaluaciones();
    },
    [fetchEvaluaciones],
  );

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    evaluaciones,
    procesosEnProceso,
    loading,
    fetchEvaluaciones,
    createEvaluacion,
    updateEvaluacion,
    deleteEvaluacion,
  };
};

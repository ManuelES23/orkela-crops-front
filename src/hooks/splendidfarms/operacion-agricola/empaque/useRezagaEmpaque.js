import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/empaque/rezaga";
const PROCESO_API = "/splendidfarms/operacion-agricola/empaque/proceso";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "rezaga",
};

export const useRezagaEmpaque = (temporadaId, entityId) => {
  const [rezagas, setRezagas] = useState([]);
  const [procesosEnProceso, setProcesosEnProceso] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRezagas = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${API_BASE}?${params}`, {
        headers: contextHeaders,
      });
      setRezagas(data.data || []);
    } catch (err) {
      console.error("Error cargando rezagas empaque:", err);
      setRezagas([]);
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
      await Promise.all([fetchRezagas(), fetchProcesosEnProceso()]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, fetchRezagas, fetchProcesosEnProceso]);

  const createRezaga = useCallback(
    async (formData) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchRezagas();
      return data;
    },
    [temporadaId, fetchRezagas],
  );

  const updateRezaga = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchRezagas();
      return data;
    },
    [fetchRezagas],
  );

  const deleteRezaga = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchRezagas();
    },
    [fetchRezagas],
  );

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    rezagas,
    procesosEnProceso,
    loading,
    fetchRezagas,
    createRezaga,
    updateRezaga,
    deleteRezaga,
  };
};

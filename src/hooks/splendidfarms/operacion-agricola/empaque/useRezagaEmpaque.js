import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/empaque/rezaga";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "rezaga",
};

export const useRezagaEmpaque = (temporadaId, entityId) => {
  const [rezagas, setRezagas] = useState([]);
  const [procesosDelDia, setProcesosDelDia] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProcesos, setLoadingProcesos] = useState(false);
  const [loadingPendientes, setLoadingPendientes] = useState(false);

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

  const fetchProcesosDelDia = useCallback(
    async (fecha) => {
      if (!temporadaId) return;
      setLoadingProcesos(true);
      try {
        const params = new URLSearchParams({
          temporada_id: temporadaId,
        });
        if (fecha) params.append("fecha", fecha);
        if (entityId) params.append("entity_id", entityId);
        const data = await fetchAPI(`${API_BASE}/procesos-del-dia?${params}`, {
          headers: contextHeaders,
        });
        setProcesosDelDia(data.data || []);
      } catch (err) {
        console.error("Error cargando procesos:", err);
        setProcesosDelDia([]);
      } finally {
        setLoadingProcesos(false);
      }
    },
    [temporadaId, entityId],
  );

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    try {
      await fetchRezagas();
    } finally {
      setLoading(false);
    }
  }, [temporadaId, fetchRezagas]);

  const fetchPendientes = useCallback(async () => {
    if (!temporadaId) return;
    setLoadingPendientes(true);
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${API_BASE}/pendientes?${params}`, {
        headers: contextHeaders,
      });
      setPendientes(data.data || []);
    } catch (err) {
      console.error("Error cargando pendientes rezaga:", err);
      setPendientes([]);
    } finally {
      setLoadingPendientes(false);
    }
  }, [temporadaId, entityId]);

  const createRezaga = useCallback(
    async (formData) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      return data;
    },
    [temporadaId],
  );

  const updateRezaga = useCallback(async (id, formData) => {
    const data = await fetchAPI(`${API_BASE}/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
      headers: { ...contextHeaders, "Content-Type": "application/json" },
    });
    return data;
  }, []);

  const deleteRezaga = useCallback(async (id) => {
    await fetchAPI(`${API_BASE}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    rezagas,
    procesosDelDia,
    pendientes,
    loading,
    loadingProcesos,
    loadingPendientes,
    fetchRezagas,
    fetchProcesosDelDia,
    fetchPendientes,
    createRezaga,
    updateRezaga,
    deleteRezaga,
  };
};

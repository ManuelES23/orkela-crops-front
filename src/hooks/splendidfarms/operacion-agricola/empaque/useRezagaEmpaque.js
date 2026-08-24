import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/rezaga`;
const getProcesoApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/proceso`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "rezaga",
});

export const useRezagaEmpaque = (temporadaId, entityId) => {
  const [rezagas, setRezagas] = useState([]);
  const [procesosDelDia, setProcesosDelDia] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [foliosProcesando, setFoliosProcesando] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProcesos, setLoadingProcesos] = useState(false);
  const [loadingPendientes, setLoadingPendientes] = useState(false);
  const [loadingFoliosProcesando, setLoadingFoliosProcesando] = useState(false);

  const fetchRezagas = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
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
        const data = await fetchAPI(`${getApiBase()}/procesos-del-dia?${params}`, {
          headers: contextHeaders(),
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
      const data = await fetchAPI(`${getApiBase()}/pendientes?${params}`, {
        headers: contextHeaders(),
      });
      setPendientes(data.data || []);
    } catch (err) {
      console.error("Error cargando pendientes rezaga:", err);
      setPendientes([]);
    } finally {
      setLoadingPendientes(false);
    }
  }, [temporadaId, entityId]);

  const fetchFoliosProcesando = useCallback(async () => {
    if (!temporadaId) return;
    setLoadingFoliosProcesando(true);
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getProcesoApi()}/en-proceso?${params}`, {
        headers: contextHeaders(),
      });
      setFoliosProcesando(data.data || []);
    } catch (err) {
      console.error("Error cargando folios en procesando:", err);
      setFoliosProcesando([]);
    } finally {
      setLoadingFoliosProcesando(false);
    }
  }, [temporadaId, entityId]);

  const createRezaga = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      return data;
    },
    [temporadaId],
  );

  const updateRezaga = useCallback(async (id, formData) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
      headers: { ...contextHeaders(), "Content-Type": "application/json" },
    });
    return data;
  }, []);

  const deleteRezaga = useCallback(async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    rezagas,
    procesosDelDia,
    pendientes,
    foliosProcesando,
    loading,
    loadingProcesos,
    loadingPendientes,
    loadingFoliosProcesando,
    fetchRezagas,
    fetchProcesosDelDia,
    fetchPendientes,
    fetchFoliosProcesando,
    createRezaga,
    updateRezaga,
    deleteRezaga,
  };
};

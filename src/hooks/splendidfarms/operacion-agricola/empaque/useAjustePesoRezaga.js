import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/ajuste-peso-rezaga`;
const getRezagaBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/rezaga`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "ajuste-peso-rezaga",
});

export const useAjustePesoRezaga = (temporadaId, entityId) => {
  const [ajustes, setAjustes] = useState([]);
  const [resumen, setResumen] = useState({
    total_ajustes: 0,
    total_kg_perdido: 0,
  });
  const [rezagasPendientes, setRezagasPendientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRezaga, setLoadingRezaga] = useState(false);

  /* ── Cargar ajustes ── */
  const fetchAjustes = useCallback(
    async (filters = {}) => {
      if (!temporadaId) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({ temporada_id: temporadaId });
        if (entityId) params.append("entity_id", entityId);
        if (filters.rezagaId) params.append("rezaga_id", filters.rezagaId);
        if (filters.motivo) params.append("motivo", filters.motivo);
        if (filters.fechaDesde)
          params.append("fecha_desde", filters.fechaDesde);
        if (filters.fechaHasta)
          params.append("fecha_hasta", filters.fechaHasta);
        if (filters.search) params.append("search", filters.search);

        const data = await fetchAPI(`${getApiBase()}?${params}`, {
          headers: contextHeaders(),
        });
        setAjustes(data.data || []);
        setResumen(data.resumen || { total_ajustes: 0, total_kg_perdido: 0 });
      } catch (err) {
        console.error("Error cargando ajustes de peso:", err);
        setAjustes([]);
      } finally {
        setLoading(false);
      }
    },
    [temporadaId, entityId],
  );

  /* ── Cargar rezagas pendientes (para el selector del formulario) ── */
  const fetchRezagasPendientes = useCallback(async () => {
    if (!temporadaId || !entityId) {
      setRezagasPendientes([]);
      return;
    }
    try {
      setLoadingRezaga(true);
      const params = new URLSearchParams({
        temporada_id: String(temporadaId),
        entity_id: String(entityId),
        status: "pendiente",
      });
      const data = await fetchAPI(`${getRezagaBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setRezagasPendientes(data.data || []);
    } catch (err) {
      console.error("Error cargando rezagas pendientes:", err);
      setRezagasPendientes([]);
    } finally {
      setLoadingRezaga(false);
    }
  }, [temporadaId, entityId]);

  /* ── CRUD ── */
  const createAjuste = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId, entityId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchAjustes();
      await fetchRezagasPendientes();
      return data;
    },
    [temporadaId, entityId, fetchAjustes, fetchRezagasPendientes],
  );

  const deleteAjuste = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchAjustes();
      await fetchRezagasPendientes();
    },
    [fetchAjustes, fetchRezagasPendientes],
  );

  /* ── Auto-fetch ── */
  useEffect(() => {
    fetchAjustes();
    fetchRezagasPendientes();
  }, [fetchAjustes, fetchRezagasPendientes]);

  return {
    ajustes,
    resumen,
    rezagasPendientes,
    loading,
    loadingRezaga,
    fetchAjustes,
    fetchRezagasPendientes,
    createAjuste,
    deleteAjuste,
  };
};

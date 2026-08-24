import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/costeo`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "costeo-agricola",
});

export const useCosteoAgricola = () => {
  const { temporadaActiva } = useTemporadaOA();
  const [dashboard, setDashboard] = useState(null);
  const [costeos, setCosteos] = useState([]);
  const [categorias, setCategorias] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ─── Dashboard ───

  const fetchDashboard = useCallback(async () => {
    if (!temporadaActiva?.id) return;
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({ temporada_id: temporadaActiva.id });
      const data = await fetchAPI(`${getApiBase()}/dashboard?${params}`, {
        headers: contextHeaders(),
      });
      setDashboard(data.data);
    } catch (err) {
      console.error("Error cargando dashboard:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [temporadaActiva?.id]);

  // ─── Listado con filtros ───

  const fetchCosteos = useCallback(
    async (filters = {}) => {
      if (!temporadaActiva?.id) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({
          temporada_id: temporadaActiva.id,
          ...filters,
        });
        const data = await fetchAPI(`${getApiBase()}?${params}`, {
          headers: contextHeaders(),
        });
        setCosteos(data.data || []);
        return data.meta;
      } catch (err) {
        console.error("Error cargando costeos:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [temporadaActiva?.id],
  );

  // ─── Detalle por lote ───

  const fetchPorLote = useCallback(
    async (loteId) => {
      if (!temporadaActiva?.id) return null;
      const params = new URLSearchParams({
        temporada_id: temporadaActiva.id,
        lote_id: loteId,
      });
      const data = await fetchAPI(`${getApiBase()}/por-lote?${params}`, {
        headers: contextHeaders(),
      });
      return data.data;
    },
    [temporadaActiva?.id],
  );

  // ─── CRUD manual ───

  const createCosteo = useCallback(
    async (formData) => {
      const payload = { ...formData, temporadaId: temporadaActiva?.id };
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchDashboard();
      return data;
    },
    [temporadaActiva?.id, fetchDashboard],
  );

  const updateCosteo = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchDashboard();
      return data;
    },
    [fetchDashboard],
  );

  const deleteCosteo = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchDashboard();
    },
    [fetchDashboard],
  );

  // ─── Categorías ───

  const fetchCategorias = useCallback(async () => {
    const data = await fetchAPI(`${getApiBase()}/categorias`, {
      headers: contextHeaders(),
    });
    setCategorias(data.data || {});
  }, []);

  useEffect(() => {
    fetchDashboard();
    fetchCategorias();
  }, [fetchDashboard, fetchCategorias]);

  return {
    dashboard,
    costeos,
    categorias,
    loading,
    error,
    fetchDashboard,
    fetchCosteos,
    fetchPorLote,
    createCosteo,
    updateCosteo,
    deleteCosteo,
    temporadaActiva,
  };
};

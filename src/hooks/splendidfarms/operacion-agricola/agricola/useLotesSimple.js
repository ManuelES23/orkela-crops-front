import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/lotes`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "lotes",
});

export const useLotesSimple = (productorId = null) => {
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { temporadaActiva } = useTemporadaOA();

  const fetchLotes = useCallback(async () => {
    if (!temporadaActiva?.id) {
      setLotes([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaActiva.id });
      if (productorId) params.append("productor_id", productorId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setLotes(data.data || []);
    } catch (err) {
      console.error("Error cargando lotes:", err);
    } finally {
      setLoading(false);
    }
  }, [temporadaActiva?.id, productorId]);

  useEffect(() => {
    fetchLotes();
  }, [fetchLotes]);

  const createLote = async (formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(getApiBase(), {
      method: "POST",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setLotes((prev) => [...prev, data.data]);
    return data.data;
  };

  const updateLote = async (id, formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setLotes((prev) => prev.map((l) => (l.id === id ? data.data : l)));
    return data.data;
  };

  const deleteLote = async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    setLotes((prev) => prev.filter((l) => l.id !== id));
  };

  return {
    lotes,
    loading,
    fetchLotes,
    createLote,
    updateLote,
    deleteLote,
    temporadaActiva,
  };
};

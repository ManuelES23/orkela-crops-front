import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const API_BASE = "/splendidfarms/operacion-agricola/agricola/lotes";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "lotes",
};

export const useLotesSimple = () => {
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { temporadaActiva } = useTemporadaOA();

  const fetchLotes = useCallback(async () => {
    try {
      setLoading(true);
      const params = temporadaActiva?.id
        ? `?temporada_id=${temporadaActiva.id}`
        : "";
      const data = await fetchAPI(`${API_BASE}${params}`, {
        headers: contextHeaders,
      });
      setLotes(data.data || []);
    } catch (err) {
      console.error("Error cargando lotes:", err);
    } finally {
      setLoading(false);
    }
  }, [temporadaActiva?.id]);

  useEffect(() => {
    fetchLotes();
  }, [fetchLotes]);

  const createLote = async (formData) => {
    const body = temporadaActiva?.id
      ? { ...formData, temporada_id: temporadaActiva.id }
      : formData;
    const data = await fetchAPI(API_BASE, {
      method: "POST",
      body: JSON.stringify(body),
      headers: contextHeaders,
    });
    setLotes((prev) => [...prev, data.data]);
    return data.data;
  };

  const updateLote = async (id, formData) => {
    const body = temporadaActiva?.id
      ? { ...formData, temporada_id: temporadaActiva.id }
      : formData;
    const data = await fetchAPI(`${API_BASE}/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: contextHeaders,
    });
    setLotes((prev) => prev.map((l) => (l.id === id ? data.data : l)));
    return data.data;
  };

  const deleteLote = async (id) => {
    await fetchAPI(`${API_BASE}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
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

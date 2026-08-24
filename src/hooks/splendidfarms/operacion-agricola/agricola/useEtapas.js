import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/etapas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "etapas",
});

export const useEtapas = () => {
  const [etapas, setEtapas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { temporadaActiva } = useTemporadaOA();

  const fetchEtapas = useCallback(
    async (loteId = null) => {
      if (!temporadaActiva?.id) {
        setEtapas([]);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const params = new URLSearchParams({
          temporada_id: temporadaActiva.id,
        });
        if (loteId) params.set("lote_id", loteId);
        const qs = params.toString() ? `?${params.toString()}` : "";
        const data = await fetchAPI(`${getApiBase()}${qs}`, {
          headers: contextHeaders(),
        });
        setEtapas(data.data || []);
      } catch (err) {
        console.error("Error cargando etapas:", err);
      } finally {
        setLoading(false);
      }
    },
    [temporadaActiva?.id],
  );

  useEffect(() => {
    // Solo ejecutar si tenemos una temporada activa válida
    if (temporadaActiva?.id) {
      fetchEtapas();
    }
  }, [fetchEtapas, temporadaActiva?.id]);

  const createEtapa = async (formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(getApiBase(), {
      method: "POST",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setEtapas((prev) => [...prev, data.data]);
    return data.data;
  };

  const updateEtapa = async (id, formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setEtapas((prev) => prev.map((e) => (e.id === id ? data.data : e)));
    return data.data;
  };

  const deleteEtapa = async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    setEtapas((prev) => prev.filter((e) => e.id !== id));
  };

  const getSuperficieDisponible = async (loteId, excludeEtapaId = null) => {
    let url = `${getApiBase()}/superficie-disponible?lote_id=${loteId}`;
    if (excludeEtapaId) {
      url += `&exclude_id=${excludeEtapaId}`;
    }
    const data = await fetchAPI(url, {
      headers: contextHeaders(),
    });
    return data.data;
  };

  return {
    etapas,
    loading,
    fetchEtapas,
    createEtapa,
    updateEtapa,
    deleteEtapa,
    getSuperficieDisponible,
    temporadaActiva,
  };
};

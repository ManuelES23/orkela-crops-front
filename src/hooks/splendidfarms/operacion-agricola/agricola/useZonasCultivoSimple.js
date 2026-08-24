import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/zonas-cultivo`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "zonas-cultivo",
});

export const useZonasCultivoSimple = () => {
  const [zonas, setZonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { temporadaActiva } = useTemporadaOA();

  const fetchZonas = useCallback(async () => {
    if (!temporadaActiva?.id) {
      setZonas([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaActiva.id });
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setZonas(data.data || []);
    } catch (err) {
      console.error("Error cargando zonas de cultivo:", err);
    } finally {
      setLoading(false);
    }
  }, [temporadaActiva?.id]);

  useEffect(() => {
    fetchZonas();
  }, [fetchZonas]);

  const createZona = async (formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(getApiBase(), {
      method: "POST",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setZonas((prev) => [...prev, data.data]);
    return data.data;
  };

  const updateZona = async (id, formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setZonas((prev) => prev.map((z) => (z.id === id ? data.data : z)));
    return data.data;
  };

  const deleteZona = async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    setZonas((prev) => prev.filter((z) => z.id !== id));
  };

  return {
    zonas,
    loading,
    fetchZonas,
    createZona,
    updateZona,
    deleteZona,
    temporadaActiva,
  };
};

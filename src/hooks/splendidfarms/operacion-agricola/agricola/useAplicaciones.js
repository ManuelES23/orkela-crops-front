import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/aplicaciones`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "aplicaciones",
});

export const useAplicaciones = () => {
  const { temporadaActiva } = useTemporadaOA();
  const [aplicaciones, setAplicaciones] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAplicaciones = useCallback(
    async (filters = {}) => {
      if (!temporadaActiva?.id) return;
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams({
          temporada_id: temporadaActiva.id,
          per_page: 20,
          ...filters,
        });
        const data = await fetchAPI(`${getApiBase()}?${params}`, {
          headers: contextHeaders(),
        });
        setAplicaciones(data.data || []);
        setPagination(data.meta || null);
      } catch (err) {
        console.error("Error cargando aplicaciones:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [temporadaActiva?.id],
  );

  const getAplicacion = useCallback(async (id) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      headers: contextHeaders(),
    });
    return data.data;
  }, []);

  const getFolioPreview = useCallback(async () => {
    if (!temporadaActiva?.id) return null;
    const data = await fetchAPI(
      `${getApiBase()}/folio-preview?temporada_id=${temporadaActiva.id}`,
      { headers: contextHeaders() },
    );
    return data.folio;
  }, [temporadaActiva?.id]);

  const createAplicacion = useCallback(
    async (formData) => {
      const payload = { ...formData, temporadaId: temporadaActiva?.id };
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      return data;
    },
    [temporadaActiva?.id],
  );

  const updateAplicacion = useCallback(async (id, formData) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
      headers: { ...contextHeaders(), "Content-Type": "application/json" },
    });
    return data;
  }, []);

  const deleteAplicacion = useCallback(async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    setAplicaciones((prev) => prev.filter((a) => String(a.id) !== String(id)));
  }, []);

  return {
    aplicaciones,
    pagination,
    loading,
    error,
    fetchAplicaciones,
    getAplicacion,
    getFolioPreview,
    createAplicacion,
    updateAplicacion,
    deleteAplicacion,
  };
};

import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/visitas-campo`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "visitas-campo",
});

export const useVisitasCampo = () => {
  const { temporadaActiva } = useTemporadaOA();
  const [visitas, setVisitas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchVisitas = useCallback(
    async (filters = {}) => {
      if (!temporadaActiva?.id) return;
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams({
          temporada_id: temporadaActiva.id,
          ...filters,
        });
        const data = await fetchAPI(`${getApiBase()}?${params}`, {
          headers: contextHeaders(),
        });
        setVisitas(data.data || []);
      } catch (err) {
        console.error("Error cargando visitas:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [temporadaActiva?.id],
  );

  const getVisita = useCallback(async (id) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      headers: contextHeaders(),
    });
    return data.data;
  }, []);

  const createVisita = useCallback(
    async (formData) => {
      const payload = {
        ...formData,
        temporadaId: temporadaActiva?.id,
      };
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          ...contextHeaders(),
          "Content-Type": "application/json",
        },
      });
      await fetchVisitas();
      return data;
    },
    [temporadaActiva?.id, fetchVisitas],
  );

  const updateVisita = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: {
          ...contextHeaders(),
          "Content-Type": "application/json",
        },
      });
      await fetchVisitas();
      return data;
    },
    [fetchVisitas],
  );

  const deleteVisita = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchVisitas();
    },
    [fetchVisitas],
  );

  const completeVisita = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/completar`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchVisitas();
      return data;
    },
    [fetchVisitas],
  );

  const uploadFotos = useCallback(
    async (visitaId, detalleId, files, descripciones = []) => {
      const formData = new FormData();
      files.forEach((file) => formData.append("fotos[]", file));
      descripciones.forEach((desc) =>
        formData.append("descripciones[]", desc || ""),
      );

      const data = await fetchAPI(
        `${getApiBase()}/${visitaId}/detalles/${detalleId}/fotos`,
        {
          method: "POST",
          body: formData,
          headers: contextHeaders(),
          // No Content-Type — fetch lo pone automáticamente con boundary para FormData
        },
      );
      return data;
    },
    [],
  );

  const deleteFoto = useCallback(async (visitaId, fotoId) => {
    await fetchAPI(`${getApiBase()}/${visitaId}/fotos/${fotoId}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
  }, []);

  useEffect(() => {
    fetchVisitas();
  }, [fetchVisitas]);

  return {
    visitas,
    loading,
    error,
    fetchVisitas,
    getVisita,
    createVisita,
    updateVisita,
    deleteVisita,
    completeVisita,
    uploadFotos,
    deleteFoto,
    temporadaActiva,
  };
};

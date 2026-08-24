import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/plagas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "visitas-campo",
});

export const usePlagas = (cultivoId = null) => {
  const [plagas, setPlagas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPlagas = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (cultivoId) {
        params.append("cultivo_id", cultivoId);
      }
      const url = params.toString()
        ? `${getApiBase()}?${params.toString()}`
        : getApiBase();

      const data = await fetchAPI(url, {
        headers: contextHeaders(),
      });
      setPlagas(data.data || []);
    } catch (err) {
      console.error("Error cargando plagas:", err);
      setPlagas([]);
    } finally {
      setLoading(false);
    }
  }, [cultivoId]);

  const createPlaga = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify(formData),
        headers: {
          ...contextHeaders(),
          "Content-Type": "application/json",
        },
      });
      await fetchPlagas();
      return data;
    },
    [fetchPlagas],
  );

  const updatePlaga = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: {
          ...contextHeaders(),
          "Content-Type": "application/json",
        },
      });
      await fetchPlagas();
      return data;
    },
    [fetchPlagas],
  );

  const deletePlaga = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchPlagas();
    },
    [fetchPlagas],
  );

  useEffect(() => {
    fetchPlagas();
  }, [fetchPlagas]);

  return {
    plagas,
    loading,
    fetchPlagas,
    createPlaga,
    updatePlaga,
    deletePlaga,
  };
};

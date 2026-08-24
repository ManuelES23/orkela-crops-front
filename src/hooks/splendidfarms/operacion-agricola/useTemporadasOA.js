import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/temporadas`;

const getHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "temporadas",
});

/**
 * Hook para obtener temporadas disponibles en Operación Agrícola.
 * Usa el endpoint simplificado de TemporadaOAController.
 */
export const useTemporadasOA = () => {
  const [temporadas, setTemporadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTemporadas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchAPI(getApiBase(), {
        headers: getHeaders(),
      });
      setTemporadas(response.data || []);
    } catch (err) {
      console.error("Error fetching temporadas:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemporadas();
  }, [fetchTemporadas]);

  const getTemporadaById = useCallback(async (id) => {
    try {
      const response = await fetchAPI(`${getApiBase()}/${id}`, {
        headers: getHeaders(),
      });
      return response.data;
    } catch (err) {
      console.error("Error fetching temporada:", err);
      throw err;
    }
  }, []);

  return {
    temporadas,
    loading,
    error,
    refresh: fetchTemporadas,
    getTemporadaById,
  };
};

export default useTemporadasOA;

import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/etapas-fenologicas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "visitas-campo",
});

export const useEtapasFenologicas = (cultivoId) => {
  const [etapasFenologicas, setEtapasFenologicas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEtapasFenologicas = useCallback(async () => {
    if (!cultivoId) {
      setEtapasFenologicas([]);
      return;
    }
    try {
      setLoading(true);
      const data = await fetchAPI(`${getApiBase()}?cultivo_id=${cultivoId}`, {
        headers: contextHeaders(),
      });
      setEtapasFenologicas(data.data || []);
    } catch (err) {
      console.error("Error cargando etapas fenológicas:", err);
      setEtapasFenologicas([]);
    } finally {
      setLoading(false);
    }
  }, [cultivoId]);

  const createEtapaFenologica = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, cultivoId }),
        headers: {
          ...contextHeaders(),
          "Content-Type": "application/json",
        },
      });
      await fetchEtapasFenologicas();
      return data;
    },
    [cultivoId, fetchEtapasFenologicas],
  );

  const updateEtapaFenologica = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: {
          ...contextHeaders(),
          "Content-Type": "application/json",
        },
      });
      await fetchEtapasFenologicas();
      return data;
    },
    [fetchEtapasFenologicas],
  );

  const deleteEtapaFenologica = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchEtapasFenologicas();
    },
    [fetchEtapasFenologicas],
  );

  useEffect(() => {
    fetchEtapasFenologicas();
  }, [fetchEtapasFenologicas]);

  return {
    etapasFenologicas,
    loading,
    fetchEtapasFenologicas,
    createEtapaFenologica,
    updateEtapaFenologica,
    deleteEtapaFenologica,
  };
};

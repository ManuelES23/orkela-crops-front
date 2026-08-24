import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/embarques`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "embarques",
});

export const useEmbarquesEmpaque = (temporadaId, entityId) => {
  const [embarques, setEmbarques] = useState([]);
  const [palletsDisponibles, setPalletsDisponibles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingPallets, setLoadingPallets] = useState(false);

  const fetchEmbarques = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setEmbarques(data.data || []);
    } catch (err) {
      console.error("Error cargando embarques empaque:", err);
      setEmbarques([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, entityId]);

  const fetchPalletsDisponibles = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoadingPallets(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}/pallets-disponibles?${params}`, {
        headers: contextHeaders(),
      });
      setPalletsDisponibles(data.data || []);
    } catch (err) {
      console.error("Error cargando pallets disponibles:", err);
      setPalletsDisponibles([]);
    } finally {
      setLoadingPallets(false);
    }
  }, [temporadaId, entityId]);

  const createEmbarque = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId, entityId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchEmbarques();
      return data;
    },
    [temporadaId, entityId, fetchEmbarques],
  );

  const updateEmbarque = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchEmbarques();
      return data;
    },
    [fetchEmbarques],
  );

  const deleteEmbarque = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchEmbarques();
    },
    [fetchEmbarques],
  );

  useEffect(() => {
    fetchEmbarques();
  }, [fetchEmbarques]);

  return {
    embarques,
    palletsDisponibles,
    loading,
    loadingPallets,
    fetchEmbarques,
    fetchPalletsDisponibles,
    createEmbarque,
    updateEmbarque,
    deleteEmbarque,
  };
};

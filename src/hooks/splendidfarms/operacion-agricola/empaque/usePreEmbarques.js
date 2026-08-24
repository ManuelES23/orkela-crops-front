import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/pre-embarques`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "embarques",
});

export const usePreEmbarques = (temporadaId, entityId) => {
  const [preEmbarques, setPreEmbarques] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  const fetchPreEmbarques = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      params.append("status", "abierto");
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setPreEmbarques(data.data || []);
    } catch (err) {
      console.error("Error cargando pre-embarques:", err);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, entityId]);

  const createPreEmbarque = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId, entityId }),
        headers: contextHeaders(),
      });
      return data;
    },
    [temporadaId, entityId],
  );

  const fetchPreEmbarque = useCallback(async (id) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      headers: contextHeaders(),
    });
    return data.data;
  }, []);

  const scanPallet = useCallback(async (preEmbarqueId, qrCode) => {
    try {
      setScanning(true);
      const data = await fetchAPI(`${getApiBase()}/${preEmbarqueId}/scan`, {
        method: "POST",
        body: JSON.stringify({ qrCode }),
        headers: contextHeaders(),
      });
      return data;
    } finally {
      setScanning(false);
    }
  }, []);

  const removePallet = useCallback(async (preEmbarqueId, produccionId) => {
    const data = await fetchAPI(
      `${getApiBase()}/${preEmbarqueId}/pallets/${produccionId}`,
      {
        method: "DELETE",
        headers: contextHeaders(),
      },
    );
    return data;
  }, []);

  const swapPalletPositions = useCallback(
    async (preEmbarqueId, produccionId1, produccionId2) => {
      const data = await fetchAPI(`${getApiBase()}/${preEmbarqueId}/swap-pallets`, {
        method: "POST",
        body: JSON.stringify({
          produccion_id_1: produccionId1,
          produccion_id_2: produccionId2,
        }),
        headers: contextHeaders(),
      });
      return data;
    },
    [],
  );

  const convertirDatos = useCallback(async (preEmbarqueId) => {
    const data = await fetchAPI(
      `${getApiBase()}/${preEmbarqueId}/convertir-datos`,
      {
        headers: contextHeaders(),
      },
    );
    return data.data;
  }, []);

  const completarPreEmbarque = useCallback(async (preEmbarqueId) => {
    const data = await fetchAPI(`${getApiBase()}/${preEmbarqueId}/completar`, {
      method: "POST",
      headers: contextHeaders(),
    });
    return data;
  }, []);

  const deletePreEmbarque = useCallback(async (id) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    return data;
  }, []);

  return {
    preEmbarques,
    loading,
    scanning,
    fetchPreEmbarques,
    createPreEmbarque,
    fetchPreEmbarque,
    scanPallet,
    removePallet,
    swapPalletPositions,
    convertirDatos,
    completarPreEmbarque,
    deletePreEmbarque,
  };
};

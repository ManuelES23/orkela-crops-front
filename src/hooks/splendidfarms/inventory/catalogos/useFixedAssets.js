import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar Activos Fijos (vehículos, maquinaria, equipo de
 * oficina, etc.). Usa fetchAPI centralizado y soporta múltiples empresas
 * dinámicamente via WorkspaceContext.
 */
export const useFixedAssets = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { enterpriseSlug, getBaseUrl, getContextHeaders, getChannelConfig } =
    useInventoryContext();

  const BASE_URL = getBaseUrl("activos-fijos", "activos");
  const contextHeaders = getContextHeaders("activos-fijos", "activos");

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;

    switch (action) {
      case "created":
        setAssets((prev) => {
          if (prev.find((a) => a.id === data.id)) return prev;
          return [...prev, data].sort((a, b) =>
            (a.name || "").localeCompare(b.name || ""),
          );
        });
        break;

      case "updated":
        setAssets((prev) =>
          prev.map((a) => (a.id === data.id ? { ...a, ...data } : a)),
        );
        break;

      case "deleted":
        setAssets((prev) => prev.filter((a) => a.id !== data.id));
        break;

      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("activos-fijos"),
    "fixed-asset.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    fetchAssets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAssets = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const assetsData = data.data || [];
      setAssets(assetsData);
      return assetsData;
    } catch (err) {
      console.error("Error al cargar activos fijos:", err);
      setError(err.message);
      setAssets([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAsset = useCallback(async (id) => {
    try {
      const data = await fetchAPI(`${BASE_URL}/${id}`, {
        headers: contextHeaders,
      });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar activo fijo:", err);
      throw err;
    }
  }, []);

  const fetchNextCode = useCallback(async () => {
    try {
      const data = await fetchAPI(`${BASE_URL}/next-code`, {
        headers: contextHeaders,
      });
      return data.data?.code || "";
    } catch (err) {
      console.error("Error al obtener el siguiente código:", err);
      return "";
    }
  }, []);

  const createAsset = useCallback(async (assetData) => {
    const isFormData = assetData instanceof FormData;

    const data = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: contextHeaders,
      body: isFormData ? assetData : JSON.stringify(assetData),
    });

    if (data.data && !data.broadcasted) {
      setAssets((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateAsset = useCallback(async (id, assetData) => {
    const isFormData = assetData instanceof FormData;

    if (isFormData) {
      assetData.append("_method", "PUT");
    }

    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: isFormData ? "POST" : "PUT",
      headers: contextHeaders,
      body: isFormData ? assetData : JSON.stringify(assetData),
    });

    if (data.data && !data.broadcasted) {
      setAssets((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...data.data } : a)),
      );
    }

    return data;
  }, []);

  const deleteAsset = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    if (!data.broadcasted) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
    }

    return data;
  }, []);

  return {
    assets,
    loading,
    error,
    fetchAssets,
    fetchAsset,
    fetchNextCode,
    createAsset,
    updateAsset,
    deleteAsset,
    enterpriseSlug,
  };
};

export default useFixedAssets;

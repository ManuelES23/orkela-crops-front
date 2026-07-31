import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useBodegas
 * CRUD del catálogo de bodegas del CRM (pertenecen a una zona).
 * Endpoints: /api/crm/bodegas?zona_id=
 * Canal tiempo real: module.{empresa}.crm.catalogos → 'bodega.updated'
 */
export const useBodegas = () => {
  const [bodegas, setBodegas] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("bodegas");
  const contextHeaders = getContextHeaders("catalogos", "bodegas");

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setBodegas((prev) => {
          if (prev.find((b) => String(b.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setBodegas((prev) =>
          prev.map((b) =>
            String(b.id) === String(data.id) ? { ...b, ...data } : b,
          ),
        );
        break;
      case "deleted":
        setBodegas((prev) =>
          prev.filter((b) => String(b.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("catalogos"),
    "bodega.updated",
    handleRealtimeEvent,
  );

  const fetchBodegas = useCallback(
    async (params = {}) => {
      try {
        setLoading(true);
        setError(null);

        const query = Object.entries(params)
          .filter(([, v]) => v !== "" && v !== null && v !== undefined)
          .reduce((acc, [k, v]) => {
            acc[k] = v;
            return acc;
          }, {});

        const qs = new URLSearchParams(query).toString();
        const url = qs ? `${BASE_URL}?${qs}` : BASE_URL;

        const res = await fetchAPI(url, { headers: contextHeaders });
        setBodegas(res.data || []);
        setPagination(res.meta || null);
      } catch (err) {
        setError(err.message || "Error al cargar bodegas");
        console.error("[useBodegas] fetch:", err);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    fetchBodegas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createBodega = useCallback(
    async (payload) =>
      fetchAPI(BASE_URL, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const updateBodega = useCallback(
    async (id, payload) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const deleteBodega = useCallback(
    async (id) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  return {
    bodegas,
    pagination,
    loading,
    error,
    fetchBodegas,
    createBodega,
    updateBodega,
    deleteBodega,
  };
};

export default useBodegas;

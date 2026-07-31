import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useZonas
 * CRUD del catálogo de zonas del CRM (pertenecen a una región).
 * Endpoints: /api/crm/zonas?region_id=
 * Canal tiempo real: module.{empresa}.crm.catalogos → 'zona.updated'
 */
export const useZonas = () => {
  const [zonas, setZonas] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("zonas");
  const contextHeaders = getContextHeaders("catalogos", "zonas");

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setZonas((prev) => {
          if (prev.find((z) => String(z.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setZonas((prev) =>
          prev.map((z) =>
            String(z.id) === String(data.id) ? { ...z, ...data } : z,
          ),
        );
        break;
      case "deleted":
        setZonas((prev) =>
          prev.filter((z) => String(z.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("catalogos"),
    "zona.updated",
    handleRealtimeEvent,
  );

  const fetchZonas = useCallback(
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
        setZonas(res.data || []);
        setPagination(res.meta || null);
      } catch (err) {
        setError(err.message || "Error al cargar zonas");
        console.error("[useZonas] fetch:", err);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    fetchZonas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createZona = useCallback(
    async (payload) =>
      fetchAPI(BASE_URL, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const updateZona = useCallback(
    async (id, payload) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const deleteZona = useCallback(
    async (id) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  return {
    zonas,
    pagination,
    loading,
    error,
    fetchZonas,
    createZona,
    updateZona,
    deleteZona,
  };
};

export default useZonas;

import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useVendedores
 * CRUD del catálogo de vendedores del CRM (enlazan opcionalmente a un usuario).
 * Endpoints: /api/crm/vendedores (+ usuarios-disponibles, toggle-activo)
 * Canal tiempo real: module.{empresa}.crm.catalogos → 'vendedor.updated'
 */
export const useVendedores = () => {
  const [vendedores, setVendedores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("vendedores");
  const contextHeaders = getContextHeaders("catalogos", "vendedores");

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setVendedores((prev) => {
          if (prev.find((v) => String(v.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setVendedores((prev) =>
          prev.map((v) =>
            String(v.id) === String(data.id) ? { ...v, ...data } : v,
          ),
        );
        break;
      case "deleted":
        setVendedores((prev) =>
          prev.filter((v) => String(v.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("catalogos"),
    "vendedor.updated",
    handleRealtimeEvent,
  );

  const fetchVendedores = useCallback(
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
        setVendedores(res.data || []);
        setPagination(res.meta || null);
      } catch (err) {
        setError(err.message || "Error al cargar vendedores");
        console.error("[useVendedores] fetch:", err);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    fetchVendedores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUsuariosDisponibles = useCallback(
    async () => {
      const res = await fetchAPI(`${BASE_URL}/usuarios-disponibles`, {
        headers: contextHeaders,
      });
      return res?.data || [];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const createVendedor = useCallback(
    async (payload) =>
      fetchAPI(BASE_URL, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const updateVendedor = useCallback(
    async (id, payload) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const toggleActivo = useCallback(
    async (id) =>
      fetchAPI(`${BASE_URL}/${id}/toggle-activo`, {
        method: "PATCH",
        headers: contextHeaders,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const deleteVendedor = useCallback(
    async (id) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  return {
    vendedores,
    pagination,
    loading,
    error,
    fetchVendedores,
    fetchUsuariosDisponibles,
    createVendedor,
    updateVendedor,
    toggleActivo,
    deleteVendedor,
  };
};

export default useVendedores;

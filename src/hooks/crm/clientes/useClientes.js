import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useClientes
 * CRUD de clientes del CRM con soporte de tiempo real vía Reverb.
 * Endpoints:
 *   GET    /api/crm/clientes
 *   GET    /api/crm/clientes/{id}
 *   GET    /api/crm/clientes/{id}/resumen
 *   POST   /api/crm/clientes
 *   PUT    /api/crm/clientes/{id}
 *   DELETE /api/crm/clientes/{id}
 *   PATCH  /api/crm/clientes/{id}/asignar-vendedor
 */
export const useClientes = (initialParams = {}) => {
  const [clientes, setClientes] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    perPage: 15,
    currentPage: 1,
    lastPage: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("clientes");
  const contextHeaders = getContextHeaders("clientes", "clientes");

  // ── Broadcast en tiempo real ───────────────────────────────
  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setClientes((prev) => {
          if (prev.find((c) => String(c.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setClientes((prev) =>
          prev.map((c) =>
            String(c.id) === String(data.id) ? { ...c, ...data } : c,
          ),
        );
        break;
      case "deleted":
        setClientes((prev) =>
          prev.filter((c) => String(c.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("clientes"),
    "cliente.updated",
    handleRealtimeEvent,
  );

  // ── Fetch listado ──────────────────────────────────────────
  const fetchClientes = useCallback(
    async (params = {}) => {
      try {
        setLoading(true);
        setError(null);

        const merged = { ...initialParams, ...params };
        const query = Object.entries(merged)
          .filter(([, v]) => v !== "" && v !== null && v !== undefined)
          .reduce((acc, [k, v]) => {
            acc[k] = v;
            return acc;
          }, {});
        const qs = new URLSearchParams(query).toString();
        const endpoint = `${BASE_URL}${qs ? `?${qs}` : ""}`;

        const response = await fetchAPI(endpoint, { headers: contextHeaders });
        const list = response.data || [];
        setClientes(list);
        if (response.meta) {
          setPagination({
            total: response.meta.total ?? list.length,
            perPage: response.meta.perPage ?? 15,
            currentPage: response.meta.currentPage ?? 1,
            lastPage: response.meta.lastPage ?? 1,
          });
        }
        return response;
      } catch (err) {
        console.error("Error al cargar clientes:", err);
        setError(err.message);
        setClientes([]);
        return null;
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    fetchClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Fetch detalle ──────────────────────────────────────────
  const fetchCliente = useCallback(async (id) => {
    const response = await fetchAPI(`${BASE_URL}/${id}`, {
      headers: contextHeaders,
    });
    return response.data;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchResumen = useCallback(async (id) => {
    const response = await fetchAPI(`${BASE_URL}/${id}/resumen`, {
      headers: contextHeaders,
    });
    return response.data;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createCliente = useCallback(async (payload) => {
    const response = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(payload),
    });
    if (response.data && !response.broadcasted) {
      setClientes((prev) => {
        if (prev.find((c) => String(c.id) === String(response.data.id)))
          return prev;
        return [response.data, ...prev];
      });
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateCliente = useCallback(async (id, payload) => {
    const response = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(payload),
    });
    if (response.data && !response.broadcasted) {
      setClientes((prev) =>
        prev.map((c) =>
          String(c.id) === String(id) ? { ...c, ...response.data } : c,
        ),
      );
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteCliente = useCallback(async (id) => {
    const response = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });
    if (!response.broadcasted) {
      setClientes((prev) => prev.filter((c) => String(c.id) !== String(id)));
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const asignarVendedor = useCallback(async (id, vendedorId) => {
    const response = await fetchAPI(`${BASE_URL}/${id}/asignar-vendedor`, {
      method: "PATCH",
      headers: contextHeaders,
      body: JSON.stringify({ vendedor_id: vendedorId }),
    });
    if (response.data && !response.broadcasted) {
      setClientes((prev) =>
        prev.map((c) =>
          String(c.id) === String(id) ? { ...c, ...response.data } : c,
        ),
      );
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    clientes,
    pagination,
    loading,
    error,
    fetchClientes,
    fetchCliente,
    fetchResumen,
    createCliente,
    updateCliente,
    deleteCliente,
    asignarVendedor,
  };
};

export default useClientes;

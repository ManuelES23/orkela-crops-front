import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useProspectos
 * CRUD de prospectos del CRM con soporte de tiempo real vía Reverb.
 * Endpoints:
 *   GET    /api/crm/prospectos
 *   GET    /api/crm/prospectos/{id}
 *   POST   /api/crm/prospectos
 *   PUT    /api/crm/prospectos/{id}
 *   DELETE /api/crm/prospectos/{id}
 *   POST   /api/crm/prospectos/{id}/convertir-cliente
 *   PATCH  /api/crm/prospectos/{id}/asignar-vendedor
 */
export const useProspectos = (initialParams = {}) => {
  const [prospectos, setProspectos] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    perPage: 15,
    currentPage: 1,
    lastPage: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("prospectos");
  const contextHeaders = getContextHeaders("prospectos", "prospectos");

  // ── Broadcast en tiempo real ───────────────────────────────
  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setProspectos((prev) => {
          if (prev.find((p) => String(p.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setProspectos((prev) =>
          prev.map((p) =>
            String(p.id) === String(data.id) ? { ...p, ...data } : p,
          ),
        );
        break;
      case "deleted":
        setProspectos((prev) =>
          prev.filter((p) => String(p.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("prospectos"),
    "prospecto.updated",
    handleRealtimeEvent,
  );

  // ── Fetch listado ──────────────────────────────────────────
  const fetchProspectos = useCallback(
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
        setProspectos(list);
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
        console.error("Error al cargar prospectos:", err);
        setError(err.message);
        setProspectos([]);
        return null;
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    fetchProspectos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Fetch detalle ──────────────────────────────────────────
  const fetchProspecto = useCallback(async (id) => {
    try {
      const response = await fetchAPI(`${BASE_URL}/${id}`, {
        headers: contextHeaders,
      });
      return response.data;
    } catch (err) {
      console.error("Error al cargar prospecto:", err);
      throw err;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Crear ──────────────────────────────────────────────────
  const createProspecto = useCallback(async (payload) => {
    const response = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(payload),
    });
    if (response.data && !response.broadcasted) {
      setProspectos((prev) => {
        if (prev.find((p) => String(p.id) === String(response.data.id)))
          return prev;
        return [response.data, ...prev];
      });
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Actualizar ─────────────────────────────────────────────
  const updateProspecto = useCallback(async (id, payload) => {
    const response = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(payload),
    });
    if (response.data && !response.broadcasted) {
      setProspectos((prev) =>
        prev.map((p) =>
          String(p.id) === String(id) ? { ...p, ...response.data } : p,
        ),
      );
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Eliminar ───────────────────────────────────────────────
  const deleteProspecto = useCallback(async (id) => {
    const response = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });
    if (!response.broadcasted) {
      setProspectos((prev) => prev.filter((p) => String(p.id) !== String(id)));
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Convertir prospecto a cliente ──────────────────────────
  const convertirCliente = useCallback(async (id) => {
    const response = await fetchAPI(`${BASE_URL}/${id}/convertir-cliente`, {
      method: "POST",
      headers: contextHeaders,
    });
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Asignar vendedor ───────────────────────────────────────
  const asignarVendedor = useCallback(async (id, vendedorId) => {
    const response = await fetchAPI(`${BASE_URL}/${id}/asignar-vendedor`, {
      method: "PATCH",
      headers: contextHeaders,
      body: JSON.stringify({ vendedor_id: vendedorId }),
    });
    if (response.data && !response.broadcasted) {
      setProspectos((prev) =>
        prev.map((p) =>
          String(p.id) === String(id) ? { ...p, ...response.data } : p,
        ),
      );
    }
    return response;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    prospectos,
    pagination,
    loading,
    error,
    fetchProspectos,
    fetchProspecto,
    createProspecto,
    updateProspecto,
    deleteProspecto,
    convertirCliente,
    asignarVendedor,
  };
};

export default useProspectos;

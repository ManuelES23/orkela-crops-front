import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useProductos
 * CRUD del catálogo de productos/servicios del CRM.
 * Endpoints: /api/crm/productos (+ buscar, toggle-activo)
 * Canal tiempo real: module.{empresa}.crm.catalogos → 'producto.updated'
 */
export const useProductos = () => {
  const [productos, setProductos] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("productos");
  const contextHeaders = getContextHeaders("catalogos", "productos");

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setProductos((prev) => {
          if (prev.find((p) => String(p.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setProductos((prev) =>
          prev.map((p) =>
            String(p.id) === String(data.id) ? { ...p, ...data } : p,
          ),
        );
        break;
      case "deleted":
        setProductos((prev) =>
          prev.filter((p) => String(p.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("catalogos"),
    "producto.updated",
    handleRealtimeEvent,
  );

  const fetchProductos = useCallback(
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
        setProductos(res.data || []);
        setPagination(res.meta || null);
      } catch (err) {
        setError(err.message || "Error al cargar productos");
        console.error("[useProductos] fetch:", err);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    fetchProductos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buscarProductos = useCallback(
    async (q = "") => {
      const qs = new URLSearchParams({ q }).toString();
      const res = await fetchAPI(`${BASE_URL}/buscar?${qs}`, {
        headers: contextHeaders,
      });
      return res?.data || [];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const createProducto = useCallback(
    async (payload) =>
      fetchAPI(BASE_URL, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const updateProducto = useCallback(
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

  const deleteProducto = useCallback(
    async (id) =>
      fetchAPI(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  return {
    productos,
    pagination,
    loading,
    error,
    fetchProductos,
    buscarProductos,
    createProducto,
    updateProducto,
    toggleActivo,
    deleteProducto,
  };
};

export default useProductos;

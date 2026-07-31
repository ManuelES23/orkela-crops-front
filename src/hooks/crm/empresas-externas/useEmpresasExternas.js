import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useEmpresasExternas
 * CRUD de empresas externas del CRM con soporte de tiempo real.
 * Endpoints:
 *   GET    /api/crm/empresas-externas
 *   GET    /api/crm/empresas-externas/{id}
 *   POST   /api/crm/empresas-externas
 *   PUT    /api/crm/empresas-externas/{id}
 *   DELETE /api/crm/empresas-externas/{id}
 */
export const useEmpresasExternas = (initialParams = {}) => {
  const [empresas, setEmpresas] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    perPage: 15,
    currentPage: 1,
    lastPage: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("empresas-externas");
  const contextHeaders = getContextHeaders(
    "empresas-externas",
    "empresas-externas",
  );

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    if (!data) return;

    switch (action) {
      case "created":
        setEmpresas((prev) => {
          if (prev.find((e) => String(e.id) === String(data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setEmpresas((prev) =>
          prev.map((e) =>
            String(e.id) === String(data.id) ? { ...e, ...data } : e,
          ),
        );
        break;
      case "deleted":
        setEmpresas((prev) =>
          prev.filter((e) => String(e.id) !== String(data.id)),
        );
        break;
      default:
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("empresas-externas"),
    "empresa-externa.updated",
    handleRealtimeEvent,
  );

  const fetchEmpresas = useCallback(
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
        const url = qs ? `${BASE_URL}?${qs}` : BASE_URL;

        const res = await fetchAPI(url, { headers: contextHeaders });
        setEmpresas(res.data || []);
        if (res.meta) {
          setPagination({
            total: res.meta.total || 0,
            perPage: res.meta.per_page || 15,
            currentPage: res.meta.current_page || 1,
            lastPage: res.meta.last_page || 1,
          });
        }
      } catch (err) {
        setError(err.message || "Error al cargar empresas externas");
        console.error("[useEmpresasExternas] fetch:", err);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    fetchEmpresas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchEmpresa = useCallback(
    async (id) => {
      const res = await fetchAPI(`${BASE_URL}/${id}`, {
        headers: contextHeaders,
      });
      return res.data;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const createEmpresa = useCallback(
    async (payload) => {
      const res = await fetchAPI(BASE_URL, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      });
      return res;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const updateEmpresa = useCallback(
    async (id, payload) => {
      const res = await fetchAPI(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(payload),
      });
      return res;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  const deleteEmpresa = useCallback(
    async (id) => {
      const res = await fetchAPI(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      return res;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  return {
    empresas,
    pagination,
    loading,
    error,
    fetchEmpresas,
    fetchEmpresa,
    createEmpresa,
    updateEmpresa,
    deleteEmpresa,
  };
};

export default useEmpresasExternas;

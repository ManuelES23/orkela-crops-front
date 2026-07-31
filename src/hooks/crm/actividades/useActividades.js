import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useActividades
 * CRUD de actividades comerciales polimórficas (timeline por entidad).
 * Entidades soportadas: prospecto | cliente | oportunidad | empresa_externa.
 * Endpoints:
 *   GET    /api/crm/actividades?entidad_tipo=&entidad_id=&tipo=&search=
 *   GET    /api/crm/actividades/{id}
 *   POST   /api/crm/actividades
 *   PUT    /api/crm/actividades/{id}
 *   DELETE /api/crm/actividades/{id}
 *
 * Uso típico (timeline):
 *   const { actividades, createActividad, ... } =
 *     useActividades({ entidad_tipo: 'cliente', entidad_id: 123 });
 * Uso general (submódulo Actividades): useActividades()
 */
export const useActividades = (initialParams = {}) => {
  const [actividades, setActividades] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    perPage: 50,
    currentPage: 1,
    lastPage: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentEntidad, setCurrentEntidad] = useState({
    tipo: initialParams.entidad_tipo || null,
    id: initialParams.entidad_id || null,
  });

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("actividades");
  const contextHeaders = getContextHeaders("actividades", "actividades");

  // ── Broadcast en tiempo real ───────────────────────────────
  const handleRealtimeEvent = useCallback(
    (event) => {
      const { action, data } = event;
      if (!data) return;

      // Si hay una entidad activa, sólo reaccionar a sus eventos
      const perteneceAEntidad =
        !currentEntidad.tipo ||
        String(data.entidad_id) === String(currentEntidad.id);

      if (!perteneceAEntidad) return;

      switch (action) {
        case "created":
          setActividades((prev) => {
            if (prev.find((a) => String(a.id) === String(data.id))) return prev;
            return [data, ...prev];
          });
          break;
        case "updated":
          setActividades((prev) =>
            prev.map((a) =>
              String(a.id) === String(data.id) ? { ...a, ...data } : a,
            ),
          );
          break;
        case "deleted":
          setActividades((prev) =>
            prev.filter((a) => String(a.id) !== String(data.id)),
          );
          break;
        default:
          break;
      }
    },
    [currentEntidad],
  );

  useModuleChannel(
    getChannelConfig("actividades"),
    "actividad.updated",
    handleRealtimeEvent,
  );

  // ── Fetch listado ──────────────────────────────────────────
  const fetchActividades = useCallback(
    async (params = {}) => {
      try {
        setLoading(true);
        setError(null);

        const merged = { ...initialParams, ...params };
        setCurrentEntidad({
          tipo: merged.entidad_tipo || null,
          id: merged.entidad_id || null,
        });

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
        setActividades(list);
        if (response.meta) {
          setPagination({
            total: response.meta.total ?? list.length,
            perPage: response.meta.perPage ?? 50,
            currentPage: response.meta.currentPage ?? 1,
            lastPage: response.meta.lastPage ?? 1,
          });
        }
        return response;
      } catch (err) {
        console.error("Error al cargar actividades:", err);
        setError(err.message);
        setActividades([]);
        return null;
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    // Si es timeline por entidad, esperar a tener ambos parámetros.
    if (initialParams.entidad_tipo !== undefined) {
      if (initialParams.entidad_tipo && initialParams.entidad_id) {
        fetchActividades();
      } else {
        setLoading(false);
      }
    } else {
      // Vista general del submódulo
      fetchActividades();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialParams.entidad_tipo, initialParams.entidad_id]);

  // ── Mutaciones ─────────────────────────────────────────────
  const createActividad = useCallback(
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

  const updateActividad = useCallback(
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

  const deleteActividad = useCallback(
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
    actividades,
    pagination,
    loading,
    error,
    fetchActividades,
    createActividad,
    updateActividad,
    deleteActividad,
  };
};

export default useActividades;

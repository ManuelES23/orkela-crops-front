import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";
import { useCrmContext } from "../useCrmContext";

/**
 * useContactos
 * CRUD de contactos polimórficos (prospecto | cliente | empresa_externa).
 * Endpoints:
 *   GET    /api/crm/contactos?entidad_tipo=&entidad_id=
 *   POST   /api/crm/contactos
 *   PUT    /api/crm/contactos/{id}
 *   DELETE /api/crm/contactos/{id}
 *
 * Uso típico:
 *   const { contactos, createContacto, ... } = useContactos({ entidad_tipo: 'cliente', entidad_id: 123 });
 */
export const useContactos = (initialParams = {}) => {
  const [contactos, setContactos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentEntidad, setCurrentEntidad] = useState({
    tipo: initialParams.entidad_tipo || null,
    id: initialParams.entidad_id || null,
  });

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useCrmContext();
  const BASE_URL = getBaseUrl("contactos");
  const contextHeaders = getContextHeaders("contactos", "contactos");

  const handleRealtimeEvent = useCallback(
    (event) => {
      const { action, data } = event;
      if (!data) return;

      // Solo actualizar si el evento pertenece a la entidad activa
      const entidadClassMatch =
        !currentEntidad.tipo ||
        String(data.entidad_id) === String(currentEntidad.id);

      if (!entidadClassMatch) return;

      switch (action) {
        case "created":
          setContactos((prev) => {
            if (prev.find((c) => String(c.id) === String(data.id))) return prev;
            return [data, ...prev];
          });
          break;
        case "updated":
          setContactos((prev) =>
            prev.map((c) =>
              String(c.id) === String(data.id) ? { ...c, ...data } : c,
            ),
          );
          break;
        case "deleted":
          setContactos((prev) =>
            prev.filter((c) => String(c.id) !== String(data.id)),
          );
          break;
        default:
          break;
      }
    },
    [currentEntidad],
  );

  useModuleChannel(
    getChannelConfig("contactos"),
    "contacto.updated",
    handleRealtimeEvent,
  );

  const fetchContactos = useCallback(
    async (params = {}) => {
      try {
        setLoading(true);
        setError(null);

        const merged = { ...initialParams, ...params };
        // Actualiza entidad activa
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
        const url = qs ? `${BASE_URL}?${qs}` : BASE_URL;

        const res = await fetchAPI(url, { headers: contextHeaders });
        setContactos(res.data || []);
      } catch (err) {
        setError(err.message || "Error al cargar contactos");
        console.error("[useContactos] fetch:", err);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [BASE_URL],
  );

  useEffect(() => {
    if (initialParams.entidad_tipo && initialParams.entidad_id) {
      fetchContactos();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialParams.entidad_tipo, initialParams.entidad_id]);

  const createContacto = useCallback(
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

  const updateContacto = useCallback(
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

  const deleteContacto = useCallback(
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
    contactos,
    loading,
    error,
    fetchContactos,
    createContacto,
    updateContacto,
    deleteContacto,
  };
};

export default useContactos;

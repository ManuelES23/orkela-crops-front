import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { useModuleChannel } from "../../../../sistema/useEcho";

const getBaseUrl = () =>
  `${API_URL}/${getCurrentEnterpriseSlug()}/administration/compras-agricolas/convenios-compra`;

export const useConveniosCompra = () => {
  const [convenios, setConvenios] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const sameConvenioId = (a, b) => String(a) === String(b);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => ({
    Authorization: `Bearer ${getAuthToken()}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
    "X-Application-Slug": "administration",
    "X-Module-Slug": "compras-agricolas",
    "X-Submodule-Slug": "convenios-compra",
  });

  // Tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    switch (action) {
      case "created":
        setConvenios((prev) => {
          if (prev.find((c) => sameConvenioId(c.id, data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setConvenios((prev) =>
          prev.map((c) =>
            sameConvenioId(c.id, data.id) ? { ...c, ...data } : c,
          ),
        );
        break;
      case "deleted":
        setConvenios((prev) =>
          prev.filter((c) => !sameConvenioId(c.id, data.id)),
        );
        break;
    }
  }, []);

  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "administration",
      module: "compras-agricolas",
    },
    "convenio-compra.updated",
    handleRealtimeEvent,
  );

  // ─── CRUD ───────────────────────────────────────

  const cargarConvenios = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filtros.temporada_id)
        params.append("temporada_id", filtros.temporada_id);
      if (filtros.productor_id)
        params.append("productor_id", filtros.productor_id);
      if (filtros.cultivo_id) params.append("cultivo_id", filtros.cultivo_id);
      if (filtros.modalidad) params.append("modalidad", filtros.modalidad);
      if (filtros.status) params.append("status", filtros.status);

      const url = `${getBaseUrl()}${params.toString() ? `?${params}` : ""}`;
      const response = await fetch(url, { headers: getHeaders() });
      if (!response.ok) throw new Error("Error al cargar convenios");
      const result = await response.json();
      setConvenios(result.data || []);
    } catch (err) {
      setError(err.message);
      setConvenios([]);
    } finally {
      setCargando(false);
    }
  }, []);

  const crearConvenio = useCallback(async (datos) => {
    const response = await fetch(getBaseUrl(), {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al crear convenio");
    }
    const result = await response.json();
    const nuevo = result.data;
    setConvenios((prev) => {
      if (prev.find((c) => sameConvenioId(c.id, nuevo.id))) {
        return prev;
      }
      return [nuevo, ...prev];
    });
    return nuevo;
  }, []);

  const actualizarConvenio = useCallback(async (id, datos) => {
    const response = await fetch(`${getBaseUrl()}/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al actualizar convenio");
    }
    const result = await response.json();
    const actualizado = result.data;
    setConvenios((prev) =>
      prev.map((c) => (sameConvenioId(c.id, id) ? actualizado : c)),
    );
    return actualizado;
  }, []);

  const eliminarConvenio = useCallback(async (id) => {
    const response = await fetch(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al eliminar convenio");
    }
    setConvenios((prev) => prev.filter((c) => !sameConvenioId(c.id, id)));
  }, []);

  // ─── Precios ────────────────────────────────────

  const agregarPrecio = useCallback(async (convenioId, datos) => {
    const response = await fetch(`${getBaseUrl()}/${convenioId}/precios`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al agregar precio");
    }
    const result = await response.json();
    return result.data;
  }, []);

  const actualizarPrecio = useCallback(async (convenioId, precioId, datos) => {
    const response = await fetch(
      `${getBaseUrl()}/${convenioId}/precios/${precioId}`,
      {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(datos),
      },
    );
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al actualizar precio");
    }
    const result = await response.json();
    return result.data;
  }, []);

  const eliminarPrecio = useCallback(async (convenioId, precioId) => {
    const response = await fetch(
      `${getBaseUrl()}/${convenioId}/precios/${precioId}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      },
    );
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al eliminar precio");
    }
  }, []);

  // ─── Lista para selects ─────────────────────────

  const cargarLista = useCallback(async (filtros = {}) => {
    const params = new URLSearchParams();
    if (filtros.temporada_id)
      params.append("temporada_id", filtros.temporada_id);
    if (filtros.productor_id)
      params.append("productor_id", filtros.productor_id);
    if (filtros.cultivo_id) params.append("cultivo_id", filtros.cultivo_id);

    const url = `${getBaseUrl()}/list${params.toString() ? `?${params}` : ""}`;
    const response = await fetch(url, { headers: getHeaders() });
    if (!response.ok) throw new Error("Error al cargar lista de convenios");
    const result = await response.json();
    return result.data || [];
  }, []);

  return {
    convenios,
    cargando,
    error,
    cargarConvenios,
    crearConvenio,
    actualizarConvenio,
    eliminarConvenio,
    agregarPrecio,
    actualizarPrecio,
    eliminarPrecio,
    cargarLista,
  };
};

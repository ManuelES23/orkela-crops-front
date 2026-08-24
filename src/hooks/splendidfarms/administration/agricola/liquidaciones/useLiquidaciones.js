import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { useModuleChannel } from "../../../../sistema/useEcho";

const getBaseUrl = () =>
  `${API_URL}/${getCurrentEnterpriseSlug()}/administration/compras-agricolas/liquidaciones`;

export const useLiquidaciones = () => {
  const [liquidaciones, setLiquidaciones] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const sameLiquidacionId = (a, b) => String(a) === String(b);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => ({
    Authorization: `Bearer ${getAuthToken()}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
    "X-Application-Slug": "administration",
    "X-Module-Slug": "compras-agricolas",
    "X-Submodule-Slug": "liquidaciones",
  });

  // Tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    switch (action) {
      case "created":
        setLiquidaciones((prev) => {
          if (prev.find((l) => sameLiquidacionId(l.id, data.id))) return prev;
          return [data, ...prev];
        });
        break;
      case "updated":
        setLiquidaciones((prev) =>
          prev.map((l) =>
            sameLiquidacionId(l.id, data.id) ? { ...l, ...data } : l,
          ),
        );
        break;
      case "deleted":
        setLiquidaciones((prev) =>
          prev.filter((l) => !sameLiquidacionId(l.id, data.id)),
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
    "liquidacion-consignacion.updated",
    handleRealtimeEvent,
  );

  // ─── CRUD ───────────────────────────────────────

  const cargarLiquidaciones = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filtros.convenio_compra_id)
        params.append("convenio_compra_id", filtros.convenio_compra_id);
      if (filtros.temporada_id)
        params.append("temporada_id", filtros.temporada_id);
      if (filtros.productor_id)
        params.append("productor_id", filtros.productor_id);
      if (filtros.status) params.append("status", filtros.status);

      const url = `${getBaseUrl()}${params.toString() ? `?${params}` : ""}`;
      const response = await fetch(url, { headers: getHeaders() });
      if (!response.ok) throw new Error("Error al cargar liquidaciones");
      const result = await response.json();
      setLiquidaciones(result.data || []);
    } catch (err) {
      setError(err.message);
      setLiquidaciones([]);
    } finally {
      setCargando(false);
    }
  }, []);

  const crearLiquidacion = useCallback(async (datos) => {
    const response = await fetch(getBaseUrl(), {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al crear liquidación");
    }
    const result = await response.json();
    const nueva = result.data;
    setLiquidaciones((prev) => {
      if (prev.find((l) => sameLiquidacionId(l.id, nueva.id))) {
        return prev;
      }
      return [nueva, ...prev];
    });
    return nueva;
  }, []);

  const actualizarLiquidacion = useCallback(async (id, datos) => {
    const response = await fetch(`${getBaseUrl()}/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al actualizar liquidación");
    }
    const result = await response.json();
    const actualizada = result.data;
    setLiquidaciones((prev) =>
      prev.map((l) => (sameLiquidacionId(l.id, id) ? actualizada : l)),
    );
    return actualizada;
  }, []);

  const eliminarLiquidacion = useCallback(async (id) => {
    const response = await fetch(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al eliminar liquidación");
    }
    setLiquidaciones((prev) =>
      prev.filter((l) => !sameLiquidacionId(l.id, id)),
    );
  }, []);

  const recalcular = useCallback(async (id) => {
    const response = await fetch(`${getBaseUrl()}/${id}/recalcular`, {
      method: "POST",
      headers: getHeaders(),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Error al recalcular liquidación");
    }
    const result = await response.json();
    const actualizada = result.data;
    setLiquidaciones((prev) =>
      prev.map((l) => (sameLiquidacionId(l.id, id) ? actualizada : l)),
    );
    return actualizada;
  }, []);

  return {
    liquidaciones,
    cargando,
    error,
    cargarLiquidaciones,
    crearLiquidacion,
    actualizarLiquidacion,
    eliminarLiquidacion,
    recalcular,
  };
};

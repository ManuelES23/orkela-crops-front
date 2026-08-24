import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

const getBaseUrl = () =>
  `${API_URL}/${getCurrentEnterpriseSlug()}/administration/compras-agricolas/abonos`;

export const useAbonos = () => {
  const [abonos, setAbonos] = useState([]);
  const [estadoCuenta, setEstadoCuenta] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = (json = true) => {
    const h = {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "compras-agricolas",
      "X-Submodule-Slug": "abonos",
    };
    if (json) h["Content-Type"] = "application/json";
    return h;
  };

  // ─── CRUD ───────────────────────────────────────

  const cargarAbonos = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filtros.productorId)
        params.append("productor_id", filtros.productorId);
      if (filtros.temporadaId)
        params.append("temporada_id", filtros.temporadaId);
      if (filtros.status) params.append("status", filtros.status);
      if (filtros.fechaInicio)
        params.append("fecha_inicio", filtros.fechaInicio);
      if (filtros.fechaFin) params.append("fecha_fin", filtros.fechaFin);

      const url = `${getBaseUrl()}${params.toString() ? `?${params}` : ""}`;
      const response = await fetch(url, { headers: getHeaders() });
      if (!response.ok) throw new Error("Error al cargar abonos");
      const result = await response.json();
      setAbonos(result.data || []);
      return result.data || [];
    } catch (err) {
      setError(err.message);
      setAbonos([]);
      return [];
    } finally {
      setCargando(false);
    }
  }, []);

  const crearAbono = useCallback(async (datos) => {
    const response = await fetch(getBaseUrl(), {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Error al registrar abono");
    }
    const result = await response.json();
    const nuevo = result.data;
    setAbonos((prev) => [nuevo, ...prev]);
    return nuevo;
  }, []);

  const actualizarAbono = useCallback(async (id, datos) => {
    const response = await fetch(`${getBaseUrl()}/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(datos),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Error al actualizar abono");
    }
    const result = await response.json();
    const actualizado = result.data;
    setAbonos((prev) => prev.map((a) => (a.id === id ? actualizado : a)));
    return actualizado;
  }, []);

  const cancelarAbono = useCallback(async (id, motivo = null) => {
    const response = await fetch(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
      body: JSON.stringify({ motivo_cancelacion: motivo }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Error al cancelar abono");
    }
    setAbonos((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // ─── Estado de cuenta ───────────────────────────

  const cargarEstadoCuenta = useCallback(
    async (productorId, { temporadaId } = {}) => {
      if (!productorId) return null;
      setCargando(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (temporadaId) params.append("temporada_id", temporadaId);
        const url = `${API_URL}/${getCurrentEnterpriseSlug()}/administration/compras-agricolas/abonos/estado-cuenta/${productorId}${
          params.toString() ? `?${params}` : ""
        }`;
        const response = await fetch(url, { headers: getHeaders() });
        if (!response.ok) throw new Error("Error al cargar estado de cuenta");
        const result = await response.json();
        setEstadoCuenta(result.data || null);
        return result.data || null;
      } catch (err) {
        setError(err.message);
        setEstadoCuenta(null);
        return null;
      } finally {
        setCargando(false);
      }
    },
    [],
  );

  return {
    abonos,
    estadoCuenta,
    cargando,
    error,
    cargarAbonos,
    crearAbono,
    actualizarAbono,
    cancelarAbono,
    cargarEstadoCuenta,
  };
};

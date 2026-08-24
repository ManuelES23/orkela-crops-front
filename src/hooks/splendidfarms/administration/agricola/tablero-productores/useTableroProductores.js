import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

const getBaseUrl = () =>
  `${API_URL}/${getCurrentEnterpriseSlug()}/administration/compras-agricolas/tablero-productores`;

export const useTableroProductores = () => {
  const [datos, setDatos] = useState(null);
  const [detalleProductor, setDetalleProductor] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => ({
    Authorization: `Bearer ${getAuthToken()}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
    "X-Application-Slug": "administration",
    "X-Module-Slug": "compras-agricolas",
    "X-Submodule-Slug": "tablero-productores",
  });

  const cargarTablero = useCallback(async (filtros = {}) => {
    if (!filtros.temporada_id) return;
    setCargando(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append("temporada_id", filtros.temporada_id);
      if (filtros.productor_id)
        params.append("productor_id", filtros.productor_id);
      if (filtros.fecha_inicio)
        params.append("fecha_inicio", filtros.fecha_inicio);
      if (filtros.fecha_fin) params.append("fecha_fin", filtros.fecha_fin);

      const response = await fetch(`${getBaseUrl()}?${params}`, {
        headers: getHeaders(),
      });
      if (!response.ok) throw new Error("Error al cargar tablero");
      const result = await response.json();
      setDatos(result.data || null);
    } catch (err) {
      setError(err.message);
      setDatos(null);
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarDetalleProductor = useCallback(
    async (productorId, filtros = {}) => {
      if (!filtros.temporada_id) return;
      setCargando(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.append("temporada_id", filtros.temporada_id);
        if (filtros.fecha_inicio)
          params.append("fecha_inicio", filtros.fecha_inicio);
        if (filtros.fecha_fin) params.append("fecha_fin", filtros.fecha_fin);

        const response = await fetch(`${getBaseUrl()}/${productorId}?${params}`, {
          headers: getHeaders(),
        });
        if (!response.ok)
          throw new Error("Error al cargar detalle del productor");
        const result = await response.json();
        setDetalleProductor(result.data || null);
        return result.data;
      } catch (err) {
        setError(err.message);
        setDetalleProductor(null);
      } finally {
        setCargando(false);
      }
    },
    [],
  );

  // Pre-carga en background (sin afectar estado `cargando`)
  const prefetchDetallesProductores = useCallback(
    async (productorIds, filtros = {}) => {
      if (!filtros.temporada_id || !productorIds?.length) return {};
      const params = new URLSearchParams();
      params.append("temporada_id", filtros.temporada_id);
      if (filtros.fecha_inicio)
        params.append("fecha_inicio", filtros.fecha_inicio);
      if (filtros.fecha_fin) params.append("fecha_fin", filtros.fecha_fin);

      const results = {};
      await Promise.all(
        productorIds.map(async (id) => {
          try {
            const response = await fetch(`${getBaseUrl()}/${id}?${params}`, {
              headers: getHeaders(),
            });
            if (!response.ok) return;
            const result = await response.json();
            if (result?.data) results[id] = result.data;
          } catch {
            // ignorar errores en background
          }
        }),
      );
      return results;
    },
    [],
  );

  return {
    datos,
    detalleProductor,
    cargando,
    error,
    cargarTablero,
    cargarDetalleProductor,
    prefetchDetallesProductores,
  };
};

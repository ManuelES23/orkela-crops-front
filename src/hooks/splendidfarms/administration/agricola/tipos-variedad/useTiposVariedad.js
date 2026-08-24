import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

/**
 * Hook personalizado para gestionar tipos de variedad de cultivos
 */
export const useTiposVariedad = () => {
  const [tiposVariedad, setTiposVariedad] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Obtiene el token de autenticación
   */
  const getAuthToken = () => {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  };

  /**
   * Genera los headers para las peticiones
   */
  const getHeaders = (isFormData = false) => {
    const headers = {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "tipos-variedades",
    };

    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    return headers;
  };

  /**
   * Cargar tipos de variedad con filtros opcionales
   */
  const cargarTiposVariedad = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filtros.variedad_id)
        params.append("variedad_id", filtros.variedad_id);
      if (filtros.search) params.append("search", filtros.search);

      const url = `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/tipos-variedad${
        params.toString() ? `?${params.toString()}` : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al cargar tipos de variedad",
        );
      }

      const result = await response.json();
      const data = result.data || result;
      setTiposVariedad(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error("Error al cargar tipos de variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Obtener un tipo de variedad por ID
   */
  const obtenerTipoVariedad = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/tipos-variedad/${id}`,
        {
          method: "GET",
          headers: getHeaders(),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al obtener tipo de variedad",
        );
      }

      const result = await response.json();
      return result.data || result;
    } catch (err) {
      setError(err.message);
      console.error("Error al obtener tipo de variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Crear un nuevo tipo de variedad
   */
  const crearTipoVariedad = useCallback(async (datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/tipos-variedad`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al crear tipo de variedad");
      }

      const result = await response.json();
      const nuevoTipo = result.data || result;

      // Actualizar estado de manera optimista
      setTiposVariedad((prev) => [nuevoTipo, ...prev]);

      return nuevoTipo;
    } catch (err) {
      setError(err.message);
      console.error("Error al crear tipo de variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Actualizar un tipo de variedad existente
   */
  const actualizarTipoVariedad = useCallback(async (id, datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/tipos-variedad/${id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al actualizar tipo de variedad",
        );
      }

      const result = await response.json();
      const tipoActualizado = result.data || result;

      // Actualizar estado
      setTiposVariedad((prev) =>
        prev.map((tipo) => (tipo.id === id ? tipoActualizado : tipo)),
      );

      return tipoActualizado;
    } catch (err) {
      setError(err.message);
      console.error("Error al actualizar tipo de variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Eliminar un tipo de variedad
   */
  const eliminarTipoVariedad = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/tipos-variedad/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al eliminar tipo de variedad",
        );
      }

      // Actualizar estado
      setTiposVariedad((prev) => prev.filter((tipo) => tipo.id !== id));
    } catch (err) {
      setError(err.message);
      console.error("Error al eliminar tipo de variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    tiposVariedad,
    cargando,
    error,
    cargarTiposVariedad,
    obtenerTipoVariedad,
    crearTipoVariedad,
    actualizarTipoVariedad,
    eliminarTipoVariedad,
  };
};

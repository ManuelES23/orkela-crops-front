import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

/**
 * Hook personalizado para gestionar variedades de cultivos
 */
export const useVariedades = () => {
  const [variedades, setVariedades] = useState([]);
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
      "X-Submodule-Slug": "variedades-cultivo",
    };

    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    return headers;
  };

  /**
   * Cargar todas las variedades
   */
  const cargarVariedades = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      if (filtros.cultivo_id) params.append("cultivo_id", filtros.cultivo_id);
      if (filtros.clasificacion)
        params.append("clasificacion", filtros.clasificacion);
      if (filtros.search) params.append("search", filtros.search);

      const queryString = params.toString();
      const url = `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/variedades${
        queryString ? `?${queryString}` : ""
      }`;

      const response = await fetch(url, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cargar las variedades");
      }

      const data = await response.json();
      setVariedades(data);
      return data;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al cargar las variedades. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al cargar variedades:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Obtener una variedad por ID
   */
  const obtenerVariedad = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/variedades/${id}`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al obtener la variedad");
      }

      return await response.json();
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al obtener la variedad. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al obtener variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Crear una nueva variedad
   */
  const crearVariedad = useCallback(async (datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/variedades`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al crear la variedad");
      }

      const result = await response.json();

      // Actualizar la lista de variedades
      setVariedades((prev) => [result.variedad, ...prev]);

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al crear la variedad. Por favor, verifica los datos e intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al crear variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Actualizar una variedad existente
   */
  const actualizarVariedad = useCallback(async (id, datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/variedades/${id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al actualizar la variedad");
      }

      const result = await response.json();

      // Actualizar la variedad en la lista
      setVariedades((prev) =>
        prev.map((variedad) =>
          variedad.id === id ? result.variedad : variedad
        )
      );

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al actualizar la variedad. Por favor, verifica los datos e intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al actualizar variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Eliminar una variedad
   */
  const eliminarVariedad = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/variedades/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al eliminar la variedad");
      }

      const result = await response.json();

      // Eliminar la variedad de la lista
      setVariedades((prev) => prev.filter((variedad) => variedad.id !== id));

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al eliminar la variedad. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al eliminar variedad:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    variedades,
    cargando,
    error,
    cargarVariedades,
    obtenerVariedad,
    crearVariedad,
    actualizarVariedad,
    eliminarVariedad,
  };
};

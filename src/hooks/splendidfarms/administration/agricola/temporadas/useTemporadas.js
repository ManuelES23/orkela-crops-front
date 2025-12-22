import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";

/**
 * Hook personalizado para gestionar temporadas
 */
export const useTemporadas = () => {
  const [temporadas, setTemporadas] = useState([]);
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
      "X-Enterprise-Slug": "splendidfarms",
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "temporadas",
    };

    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    return headers;
  };

  /**
   * Cargar todas las temporadas
   */
  const cargarTemporadas = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      if (filtros.cultivo_id) params.append("cultivo_id", filtros.cultivo_id);
      if (filtros.locacion) params.append("locacion", filtros.locacion);
      if (filtros.año) params.append("año", filtros.año);
      if (filtros.search) params.append("search", filtros.search);

      const queryString = params.toString();
      const url = `${API_URL}/splendidfarms/administration/agricola/temporadas${
        queryString ? `?${queryString}` : ""
      }`;

      const response = await fetch(url, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cargar las temporadas");
      }

      const data = await response.json();
      setTemporadas(data);
      return data;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al cargar las temporadas. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al cargar temporadas:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Obtener una temporada por ID
   */
  const obtenerTemporada = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/splendidfarms/administration/agricola/temporadas/${id}`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al obtener la temporada");
      }

      return await response.json();
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al obtener la temporada. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al obtener temporada:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Crear una nueva temporada
   */
  const crearTemporada = useCallback(async (datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/splendidfarms/administration/agricola/temporadas`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al crear la temporada");
      }

      const result = await response.json();

      // Actualizar la lista de temporadas
      setTemporadas((prev) => [result.temporada, ...prev]);

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al crear la temporada. Por favor, verifica los datos e intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al crear temporada:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Actualizar una temporada existente
   */
  const actualizarTemporada = useCallback(async (id, datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/splendidfarms/administration/agricola/temporadas/${id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al actualizar la temporada"
        );
      }

      const result = await response.json();

      // Actualizar la temporada en la lista
      setTemporadas((prev) =>
        prev.map((temporada) =>
          temporada.id === id ? result.temporada : temporada
        )
      );

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al actualizar la temporada. Por favor, verifica los datos e intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al actualizar temporada:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Eliminar una temporada
   */
  const eliminarTemporada = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/splendidfarms/administration/agricola/temporadas/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al eliminar la temporada");
      }

      const result = await response.json();

      // Eliminar la temporada de la lista
      setTemporadas((prev) => prev.filter((temporada) => temporada.id !== id));

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al eliminar la temporada. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al eliminar temporada:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Cerrar una temporada
   */
  const cerrarTemporada = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/splendidfarms/administration/agricola/temporadas/${id}/cerrar`,
        {
          method: "POST",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cerrar la temporada");
      }

      const result = await response.json();

      // Actualizar la temporada en la lista
      setTemporadas((prev) =>
        prev.map((temporada) =>
          temporada.id === id ? result.temporada : temporada
        )
      );

      return result;
    } catch (err) {
      const errorMsg =
        err.message ||
        "Error al cerrar la temporada. Por favor, intenta nuevamente.";
      setError(errorMsg);
      console.error("Error al cerrar temporada:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    temporadas,
    cargando,
    error,
    cargarTemporadas,
    obtenerTemporada,
    crearTemporada,
    actualizarTemporada,
    eliminarTemporada,
    cerrarTemporada,
  };
};

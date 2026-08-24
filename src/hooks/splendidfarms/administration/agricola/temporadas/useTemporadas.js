import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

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
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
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
      const url = `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas${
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
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${id}`,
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
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas`,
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
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${id}`,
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
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${id}`,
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
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${id}/cerrar`,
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

  // =====================================================
  // GESTIÓN TEMPORAL
  // =====================================================

  /**
   * Obtener resumen de temporada
   */
  const obtenerResumen = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${id}/resumen`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al obtener resumen");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al obtener el resumen";
      setError(errorMsg);
      console.error("Error al obtener resumen:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Obtener productores asignados
   */
  const obtenerProductores = useCallback(async (temporadaId) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/productores`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al obtener productores");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al obtener productores";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Asignar productor a temporada
   */
  const asignarProductor = useCallback(async (temporadaId, data) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/productores`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al asignar productor");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al asignar productor";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Desasignar productor
   */
  const desasignarProductor = useCallback(async (temporadaId, productorId) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/productores/${productorId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al desasignar productor");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al desasignar productor";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Obtener zonas de cultivo asignadas
   */
  const obtenerZonasCultivo = useCallback(async (temporadaId) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/zonas-cultivo`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al obtener zonas de cultivo"
        );
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al obtener zonas de cultivo";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Asignar zona de cultivo a temporada
   */
  const asignarZonaCultivo = useCallback(async (temporadaId, data) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/zonas-cultivo`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al asignar zona de cultivo"
        );
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al asignar zona de cultivo";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Desasignar zona de cultivo
   */
  const desasignarZonaCultivo = useCallback(async (temporadaId, zonaId) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/zonas-cultivo/${zonaId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al desasignar zona de cultivo"
        );
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al desasignar zona de cultivo";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Obtener lotes asignados
   */
  const obtenerLotes = useCallback(async (temporadaId) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/lotes`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al obtener lotes");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al obtener lotes";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Asignar lote a temporada
   */
  const asignarLote = useCallback(async (temporadaId, data) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/lotes`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al asignar lote");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al asignar lote";
      setError(errorMsg);
      console.error("Error:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Desasignar lote
   */
  const desasignarLote = useCallback(async (temporadaId, loteId) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaId}/lotes/${loteId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al desasignar lote");
      }

      return await response.json();
    } catch (err) {
      const errorMsg = err.message || "Error al desasignar lote";
      setError(errorMsg);
      console.error("Error:", err);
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
    // Gestión temporal
    obtenerResumen,
    obtenerProductores,
    asignarProductor,
    desasignarProductor,
    obtenerZonasCultivo,
    asignarZonaCultivo,
    desasignarZonaCultivo,
    obtenerLotes,
    asignarLote,
    desasignarLote,
  };
};

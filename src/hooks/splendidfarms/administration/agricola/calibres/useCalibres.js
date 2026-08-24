import { useState, useCallback } from "react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

export const useCalibres = () => {
  const [calibres, setCalibres] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const getAuthToken = () => {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  };

  const getHeaders = () => {
    return {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "calibres",
    };
  };

  const cargarCalibres = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filtros.cultivo_id) params.append("cultivo_id", filtros.cultivo_id);
      if (filtros.variedad_id)
        params.append("variedad_id", filtros.variedad_id);
      if (filtros.search) params.append("search", filtros.search);

      const url = `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/calibres${
        params.toString() ? `?${params.toString()}` : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cargar calibres");
      }

      const result = await response.json();
      const data = result.data || result;
      setCalibres(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error("Error al cargar calibres:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarCalibresList = useCallback(async (filtros = {}) => {
    try {
      const params = new URLSearchParams();
      if (filtros.cultivo_id) params.append("cultivo_id", filtros.cultivo_id);
      if (filtros.variedad_id)
        params.append("variedad_id", filtros.variedad_id);

      const url = `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/calibres/list${
        params.toString() ? `?${params.toString()}` : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al cargar lista de calibres",
        );
      }

      const result = await response.json();
      const data = result.data || [];
      setCalibres(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar lista de calibres:", err);
      return [];
    }
  }, []);

  const crearCalibre = useCallback(async (datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/calibres`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al crear calibre");
      }

      const result = await response.json();
      const nuevoCalibre = result.data || result;

      setCalibres((prev) => [nuevoCalibre, ...prev]);
      return nuevoCalibre;
    } catch (err) {
      setError(err.message);
      console.error("Error al crear calibre:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  const actualizarCalibre = useCallback(async (id, datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/calibres/${id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(datos),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al actualizar calibre");
      }

      const result = await response.json();
      const calibreActualizado = result.data || result;

      setCalibres((prev) =>
        prev.map((c) => (c.id === id ? calibreActualizado : c)),
      );
      return calibreActualizado;
    } catch (err) {
      setError(err.message);
      console.error("Error al actualizar calibre:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  const eliminarCalibre = useCallback(async (id) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/calibres/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al eliminar calibre");
      }

      setCalibres((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
      console.error("Error al eliminar calibre:", err);
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    calibres,
    cargando,
    error,
    cargarCalibres,
    cargarCalibresList,
    crearCalibre,
    actualizarCalibre,
    eliminarCalibre,
  };
};

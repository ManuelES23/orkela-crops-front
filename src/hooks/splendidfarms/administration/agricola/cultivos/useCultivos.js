import { useState, useEffect } from "react";
import { STORAGE_KEYS } from "../../../../../config/api.config";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const useCultivos = () => {
  const [cultivos, setCultivos] = useState([]);
  const [cargando, setCargando] = useState(true);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = (isFormData = false) => {
    const headers = {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "X-Enterprise-Slug": "splendidfarms",
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "cultivos",
    };

    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    return headers;
  };

  useEffect(() => {
    cargarCultivos();
  }, []);

  const cargarCultivos = async () => {
    try {
      setCargando(true);
      const response = await fetch(
        `${API_BASE_URL}/splendidfarms/administration/agricola/cultivos`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) throw new Error("Error al cargar cultivos");

      const data = await response.json();
      setCultivos(data.data || []);
    } catch (error) {
      console.error("Error al cargar cultivos:", error);
      setCultivos([]);
    } finally {
      setCargando(false);
    }
  };

  const crearCultivo = async (cultivo) => {
    const formData = new FormData();
    formData.append("nombre", cultivo.nombre);

    if (cultivo.imagenFile) {
      formData.append("imagen", cultivo.imagenFile);
    }

    const response = await fetch(
      `${API_BASE_URL}/splendidfarms/administration/agricola/cultivos`,
      {
        method: "POST",
        headers: getHeaders(true),
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al crear cultivo");
    }

    await cargarCultivos();
    return (await response.json()).data;
  };

  const actualizarCultivo = async (id, cultivo) => {
    const formData = new FormData();
    formData.append("nombre", cultivo.nombre);
    formData.append("_method", "PUT");

    if (cultivo.imagenFile) {
      formData.append("imagen", cultivo.imagenFile);
    }

    const response = await fetch(
      `${API_BASE_URL}/splendidfarms/administration/agricola/cultivos/${id}`,
      {
        method: "POST",
        headers: getHeaders(true),
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al actualizar cultivo");
    }

    await cargarCultivos();
    return (await response.json()).data;
  };

  const eliminarCultivo = async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/splendidfarms/administration/agricola/cultivos/${id}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al eliminar cultivo");
    }

    await cargarCultivos();
  };

  return {
    cultivos,
    cargando,
    crearCultivo,
    actualizarCultivo,
    eliminarCultivo,
    recargar: cargarCultivos,
  };
};

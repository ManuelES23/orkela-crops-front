import { useState, useEffect } from "react";
import { STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const useCiclosAgricolas = () => {
  const [ciclos, setCiclos] = useState([]);
  const [cargando, setCargando] = useState(true);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => {
    return {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "ciclos-agricolas",
    };
  };

  useEffect(() => {
    cargarCiclos();
  }, []);

  const cargarCiclos = async () => {
    try {
      setCargando(true);
      const response = await fetch(
        `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/ciclos-agricolas`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) throw new Error("Error al cargar ciclos agrícolas");

      const data = await response.json();
      setCiclos(data.data || []);
    } catch (error) {
      console.error("Error al cargar ciclos:", error);
      setCiclos([]);
    } finally {
      setCargando(false);
    }
  };

  const crearCiclo = async (ciclo) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/ciclos-agricolas`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(ciclo),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al crear ciclo agrícola");
    }

    await cargarCiclos();
    return (await response.json()).data;
  };

  const actualizarCiclo = async (id, ciclo) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/ciclos-agricolas/${id}`,
      {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(ciclo),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al actualizar ciclo agrícola");
    }

    await cargarCiclos();
    return (await response.json()).data;
  };

  const eliminarCiclo = async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/ciclos-agricolas/${id}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al eliminar ciclo agrícola");
    }

    await cargarCiclos();
  };

  return {
    ciclos,
    cargando,
    crearCiclo,
    actualizarCiclo,
    eliminarCiclo,
    recargar: cargarCiclos,
  };
};

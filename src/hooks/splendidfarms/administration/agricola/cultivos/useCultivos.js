import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useState, useEffect, useCallback } from "react";
import { STORAGE_KEYS } from "../../../../../config/api.config";
import { useModuleChannel } from "../../../../sistema/useEcho";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const useCultivos = () => {
  const [cultivos, setCultivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const sameCultivoId = (a, b) => String(a) === String(b);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = (isFormData = false) => {
    const headers = {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "cultivos",
    };

    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    return headers;
  };

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento en tiempo real recibido:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setCultivos((prev) => {
          // Evitar duplicados
          if (prev.find((c) => sameCultivoId(c.id, data.id))) return prev;
          return [...prev, data].sort((a, b) =>
            a.nombre.localeCompare(b.nombre),
          );
        });
        break;

      case "updated":
        setCultivos((prev) =>
          prev.map((c) =>
            sameCultivoId(c.id, data.id) ? { ...c, ...data } : c,
          ),
        );
        break;

      case "deleted":
        setCultivos((prev) =>
          prev.filter((c) => !sameCultivoId(c.id, data.id)),
        );
        break;

      default:
        console.warn("Acción de cultivo desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo agrícola
  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "administration",
      module: "agricola",
    },
    "cultivo.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    cargarCultivos();
  }, []);

  const cargarCultivos = async () => {
    try {
      setCargando(true);
      const response = await fetch(
        `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/cultivos`,
        {
          headers: getHeaders(),
        },
      );

      if (!response.ok) throw new Error("Error al cargar cultivos");

      const data = await response.json();
      const cultivosData = data.data || [];
      setCultivos(cultivosData);
      return cultivosData;
    } catch (error) {
      console.error("Error al cargar cultivos:", error);
      setCultivos([]);
      return [];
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
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/cultivos`,
      {
        method: "POST",
        headers: getHeaders(true),
        body: formData,
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al crear cultivo");
    }

    const result = await response.json();
    // NO actualizar estado local - esperar evento de broadcast para consistencia
    // El evento llegará a todos los usuarios incluido este
    return result.data;
  };

  const actualizarCultivo = async (id, cultivo) => {
    const formData = new FormData();
    formData.append("nombre", cultivo.nombre);
    formData.append("_method", "PUT");

    if (cultivo.imagenFile) {
      formData.append("imagen", cultivo.imagenFile);
    }

    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/cultivos/${id}`,
      {
        method: "POST",
        headers: getHeaders(true),
        body: formData,
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al actualizar cultivo");
    }

    const result = await response.json();
    // NO actualizar estado local - esperar evento de broadcast
    return result.data;
  };

  const eliminarCultivo = async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/cultivos/${id}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al eliminar cultivo");
    }

    // NO actualizar estado local - esperar evento de broadcast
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

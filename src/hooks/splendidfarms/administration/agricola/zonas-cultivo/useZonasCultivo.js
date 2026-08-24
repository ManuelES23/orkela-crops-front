import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useState, useEffect, useCallback } from "react";
import { STORAGE_KEYS } from "../../../../../config/api.config";
import { useModuleChannel } from "../../../../sistema/useEcho";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const useZonasCultivo = (productorId = null) => {
  const [zonas, setZonas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const sameZonaId = (a, b) => String(a) === String(b);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => {
    return {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "zonas-cultivo",
    };
  };

  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento de zona de cultivo en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setZonas((prev) => {
          if (prev.find((z) => sameZonaId(z.id, data.id))) return prev;
          return [...prev, data].sort((a, b) =>
            a.nombre.localeCompare(b.nombre),
          );
        });
        break;

      case "updated":
        setZonas((prev) =>
          prev.map((z) => (sameZonaId(z.id, data.id) ? { ...z, ...data } : z)),
        );
        break;

      case "deleted":
        setZonas((prev) => prev.filter((z) => !sameZonaId(z.id, data.id)));
        break;

      default:
        console.warn("Acción de zona desconocida:", action);
    }
  }, []);

  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "administration",
      module: "agricola",
    },
    "zona-cultivo.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    cargarZonas();
  }, [productorId]);

  const cargarZonas = async () => {
    try {
      setCargando(true);
      let url = `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/zonas-cultivo`;
      if (productorId) {
        url += `?productor_id=${productorId}`;
      }

      const response = await fetch(url, {
        headers: getHeaders(),
      });

      if (!response.ok) throw new Error("Error al cargar zonas de cultivo");

      const data = await response.json();
      const zonasData = data.data || [];
      setZonas(zonasData);
      return zonasData;
    } catch (error) {
      console.error("Error al cargar zonas de cultivo:", error);
      setZonas([]);
      return [];
    } finally {
      setCargando(false);
    }
  };

  const crearZona = async (zona) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/zonas-cultivo`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(zona),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al crear zona de cultivo");
    }

    const result = await response.json();
    return result.data;
  };

  const actualizarZona = async (id, zona) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/zonas-cultivo/${id}`,
      {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(zona),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al actualizar zona de cultivo");
    }

    const result = await response.json();
    return result.data;
  };

  const eliminarZona = async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/zonas-cultivo/${id}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al eliminar zona de cultivo");
    }
  };

  return {
    zonas,
    cargando,
    crearZona,
    actualizarZona,
    eliminarZona,
    recargar: cargarZonas,
  };
};

import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useState, useEffect, useCallback } from "react";
import { STORAGE_KEYS } from "../../../../../config/api.config";
import { useModuleChannel } from "../../../../sistema/useEcho";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const useLotes = (productorId = null) => {
  const [lotes, setLotes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const sameLoteId = (a, b) => String(a) === String(b);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => {
    return {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "lotes",
    };
  };

  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento de lote en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setLotes((prev) => {
          if (prev.find((l) => sameLoteId(l.id, data.id))) return prev;
          return [...prev, data].sort(
            (a, b) => (b.numero_lote || 0) - (a.numero_lote || 0),
          );
        });
        break;

      case "updated":
        setLotes((prev) =>
          prev.map((l) => (sameLoteId(l.id, data.id) ? { ...l, ...data } : l)),
        );
        break;

      case "deleted":
        setLotes((prev) => prev.filter((l) => !sameLoteId(l.id, data.id)));
        break;

      default:
        console.warn("Acción de lote desconocida:", action);
    }
  }, []);

  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "administration",
      module: "agricola",
    },
    "lote.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    cargarLotes();
  }, [productorId]);

  const cargarLotes = async () => {
    try {
      setCargando(true);
      let url = `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/lotes`;
      if (productorId) {
        url += `?productor_id=${productorId}`;
      }

      const response = await fetch(url, {
        headers: getHeaders(),
      });

      if (!response.ok) throw new Error("Error al cargar lotes");

      const data = await response.json();
      const lotesData = data.data || [];
      setLotes(lotesData);
      return lotesData;
    } catch (error) {
      console.error("Error al cargar lotes:", error);
      setLotes([]);
      return [];
    } finally {
      setCargando(false);
    }
  };

  // Obtener el siguiente número de lote
  const obtenerSiguienteNumero = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/lotes/siguiente-numero`,
        { headers: getHeaders() },
      );
      if (!response.ok) throw new Error("Error al obtener siguiente número");
      const data = await response.json();
      return data.siguiente_numero;
    } catch (error) {
      console.error("Error al obtener siguiente número:", error);
      return null;
    }
  };

  const crearLote = async (lote) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/lotes`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(lote),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al crear lote");
    }

    const result = await response.json();
    return result.data;
  };

  const actualizarLote = async (id, lote) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/lotes/${id}`,
      {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(lote),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al actualizar lote");
    }

    const result = await response.json();
    return result.data;
  };

  const eliminarLote = async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/lotes/${id}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      // Si es 404, el lote ya no existe - eliminarlo de la lista local
      if (response.status === 404) {
        setLotes((prev) => prev.filter((l) => !sameLoteId(l.id, id)));
        throw new Error("El lote ya no existe o fue eliminado anteriormente");
      }
      throw new Error(error.message || "Error al eliminar lote");
    }

    // Eliminar de la lista local después de éxito
    setLotes((prev) => prev.filter((l) => !sameLoteId(l.id, id)));
  };

  return {
    lotes,
    cargando,
    crearLote,
    actualizarLote,
    eliminarLote,
    obtenerSiguienteNumero,
    recargar: cargarLotes,
  };
};

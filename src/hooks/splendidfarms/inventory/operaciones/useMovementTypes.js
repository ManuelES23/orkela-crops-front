import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar tipos de movimiento de inventario
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 */
export const useMovementTypes = () => {
  const [movementTypes, setMovementTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } =
    useInventoryContext();

  const BASE_URL = getBaseUrl("catalogos", "tipos-movimiento");
  const contextHeaders = getContextHeaders("catalogos", "tipos-movimiento");

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log(" [MovementTypes] Evento en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setMovementTypes((prev) => {
          if (prev.find((t) => t.id === data.id)) return prev;
          return [...prev, data].sort((a, b) =>
            (a.name || "").localeCompare(b.name || ""),
          );
        });
        break;

      case "updated":
        setMovementTypes((prev) =>
          prev.map((t) => (t.id === data.id ? { ...t, ...data } : t)),
        );
        break;

      case "deleted":
        setMovementTypes((prev) => prev.filter((t) => t.id !== data.id));
        break;

      default:
        console.warn("Accion de tipo de movimiento desconocida:", action);
    }
  }, []);

  useModuleChannel(
    getChannelConfig("catalogos"),
    "movementType.updated",
    handleRealtimeEvent,
  );

  // Cargar tipos al montar
  useEffect(() => {
    fetchMovementTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMovementTypes = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const typesData = data.data || [];
      setMovementTypes(typesData);
      return typesData;
    } catch (err) {
      console.error("Error al cargar tipos de movimiento:", err);
      setError(err.message);
      setMovementTypes([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Metodos de conveniencia para filtrar por tipo
  const fetchByDirection = useCallback(
    async (direction) => {
      return fetchMovementTypes({ direction });
    },
    [fetchMovementTypes],
  );

  const fetchEntries = useCallback(async () => {
    return fetchMovementTypes({ entriesOnly: true });
  }, [fetchMovementTypes]);

  const fetchExits = useCallback(async () => {
    return fetchMovementTypes({ exitsOnly: true });
  }, [fetchMovementTypes]);

  const fetchTransfers = useCallback(async () => {
    return fetchMovementTypes({ transfersOnly: true });
  }, [fetchMovementTypes]);

  const fetchAdjustments = useCallback(async () => {
    return fetchMovementTypes({ adjustmentsOnly: true });
  }, [fetchMovementTypes]);

  const createMovementType = useCallback(async (typeData) => {
    const data = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(typeData),
    });

    if (data.data && !data.broadcasted) {
      setMovementTypes((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateMovementType = useCallback(async (id, typeData) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(typeData),
    });

    if (data.data && !data.broadcasted) {
      setMovementTypes((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...data.data } : t)),
      );
    }

    return data;
  }, []);

  const deleteMovementType = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    if (!data.broadcasted) {
      setMovementTypes((prev) => prev.filter((t) => t.id !== id));
    }

    return data;
  }, []);

  return {
    movementTypes,
    loading,
    error,
    fetchMovementTypes,
    fetchByDirection,
    fetchEntries,
    fetchExits,
    fetchTransfers,
    fetchAdjustments,
    createMovementType,
    updateMovementType,
    deleteMovementType,
  };
};

export default useMovementTypes;

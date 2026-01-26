import { useState, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar movimientos de inventario
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 * NOTA: Este hook NO auto-carga ya que cada vista necesita filtros diferentes
 */
export const useInventoryMovements = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Headers de contexto para logging del backend
  const getContextHeaders = (submodule = "movimientos") => ({
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "operaciones",
    "X-Submodule-Slug": submodule,
  });

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log(" [Movements] Evento en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setMovements((prev) => {
          if (prev.find((m) => m.id === data.id)) return prev;
          return [data, ...prev]; // Nuevos al principio
        });
        break;

      case "updated":
        setMovements((prev) =>
          prev.map((m) => (m.id === data.id ? { ...m, ...data } : m)),
        );
        break;

      case "deleted":
        setMovements((prev) => prev.filter((m) => m.id !== data.id));
        break;

      case "approved":
      case "cancelled":
        setMovements((prev) =>
          prev.map((m) => (m.id === data.id ? { ...m, ...data } : m)),
        );
        break;

      default:
        console.warn("Accion de movimiento desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del modulo inventario/operaciones
  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "operaciones",
    },
    "movement.updated",
    handleRealtimeEvent,
  );

  const fetchMovements = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/splendidfarms/inventario/operaciones/movimientos${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: getContextHeaders() });
      const movementsData = data.data?.data || data.data || [];
      setMovements(movementsData);
      return movementsData;
    } catch (err) {
      console.error("Error al cargar movimientos:", err);
      setError(err.message);
      setMovements([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMovement = useCallback(async (id) => {
    try {
      const data = await fetchAPI(
        `/splendidfarms/inventario/operaciones/movimientos/${id}`,
        { headers: getContextHeaders() },
      );
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar movimiento:", err);
      throw err;
    }
  }, []);

  const createMovement = useCallback(
    async (movementData, submodule = "movimientos") => {
      const data = await fetchAPI(
        "/splendidfarms/inventario/operaciones/movimientos",
        {
          method: "POST",
          headers: getContextHeaders(submodule),
          body: JSON.stringify(movementData),
        },
      );

      if (data.data && !data.broadcasted) {
        setMovements((prev) => [data.data, ...prev]);
      }

      return data;
    },
    [],
  );

  const updateMovement = useCallback(async (id, movementData) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/operaciones/movimientos/${id}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(movementData),
      },
    );

    if (data.data && !data.broadcasted) {
      setMovements((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...data.data } : m)),
      );
    }

    return data;
  }, []);

  const deleteMovement = useCallback(async (id) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/operaciones/movimientos/${id}`,
      {
        method: "DELETE",
        headers: getContextHeaders(),
      },
    );

    if (!data.broadcasted) {
      setMovements((prev) => prev.filter((m) => m.id !== id));
    }

    return data;
  }, []);

  const approveMovement = useCallback(async (id) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/operaciones/movimientos/${id}/approve`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (data.data && !data.broadcasted) {
      setMovements((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, ...data.data, status: "approved" } : m,
        ),
      );
    }

    return data;
  }, []);

  const cancelMovement = useCallback(async (id, reason = "") => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/operaciones/movimientos/${id}/cancel`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    if (data.data && !data.broadcasted) {
      setMovements((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, ...data.data, status: "cancelled" } : m,
        ),
      );
    }

    return data;
  }, []);

  // Metodos de conveniencia
  const fetchEntries = useCallback(
    (params = {}) => fetchMovements({ ...params, direction: "in" }),
    [fetchMovements],
  );

  const fetchExits = useCallback(
    (params = {}) => fetchMovements({ ...params, direction: "out" }),
    [fetchMovements],
  );

  const fetchTransfers = useCallback(
    (params = {}) => fetchMovements({ ...params, direction: "transfer" }),
    [fetchMovements],
  );

  const fetchAdjustments = useCallback(
    (params = {}) => fetchMovements({ ...params, direction: "adjustment" }),
    [fetchMovements],
  );

  return {
    movements,
    loading,
    error,
    fetchMovements,
    fetchMovement,
    createMovement,
    updateMovement,
    deleteMovement,
    approveMovement,
    cancelMovement,
    fetchEntries,
    fetchExits,
    fetchTransfers,
    fetchAdjustments,
  };
};

export default useInventoryMovements;

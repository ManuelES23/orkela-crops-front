import { useState, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { API_URL, STORAGE_KEYS } from "../../../../config/api.config";
import { toCamelCase } from "../../../../utils/caseConverter";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar movimientos de inventario
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 * NOTA: Este hook NO auto-carga ya que cada vista necesita filtros diferentes
 */
export const useInventoryMovements = () => {
  const [movements, setMovements] = useState([]);
  const [accessibleEntities, setAccessibleEntities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    getBaseUrl,
    getContextHeaders: makeHeaders,
    getChannelConfig,
  } = useInventoryContext();

  const BASE_URL = getBaseUrl("operaciones", "movimientos");
  const getContextHeaders = (submodule = "movimientos") =>
    makeHeaders("operaciones", submodule);

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log(" [Movements] Evento en tiempo real:", event);

    const { action } = event;
    // Convertir snake_case → camelCase para consistencia con fetchAPI
    const data = toCamelCase(event.data ?? {});

    // Normalizar IDs: pueden llegar como number desde API o string desde WebSocket
    const sid = String(data?.id ?? "");

    switch (action) {
      case "created":
        setMovements((prev) => {
          // Upsert: si ya existe por ID (normalizado), actualizar en lugar de duplicar
          const exists = prev.find((m) => String(m.id) === sid);
          if (exists)
            return prev.map((m) =>
              String(m.id) === sid ? { ...m, ...data } : m,
            );
          return [data, ...prev];
        });
        break;

      case "updated":
        setMovements((prev) =>
          prev.map((m) => (String(m.id) === sid ? { ...m, ...data } : m)),
        );
        break;

      case "deleted":
        setMovements((prev) => prev.filter((m) => String(m.id) !== sid));
        break;

      case "approved":
      case "cancelled":
        setMovements((prev) =>
          prev.map((m) => (String(m.id) === sid ? { ...m, ...data } : m)),
        );
        break;

      default:
        console.warn("Accion de movimiento desconocida:", action);
    }
  }, []);

  useModuleChannel(
    getChannelConfig("operaciones"),
    "movement.updated",
    handleRealtimeEvent,
  );

  const fetchMovements = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}${queryString ? `?${queryString}` : ""}`;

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
      const data = await fetchAPI(`${BASE_URL}/${id}`, {
        headers: getContextHeaders(),
      });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar movimiento:", err);
      throw err;
    }
  }, []);

  const createMovement = useCallback(
    async (movementData, submodule = "movimientos") => {
      const data = await fetchAPI(BASE_URL, {
        method: "POST",
        headers: getContextHeaders(submodule),
        body: JSON.stringify(movementData),
      });

      if (data.data && !data.broadcasted) {
        const newId = String(data.data.id ?? "");
        setMovements((prev) => {
          const exists = prev.find((m) => String(m.id) === newId);
          if (exists)
            return prev.map((m) =>
              String(m.id) === newId ? { ...m, ...data.data } : m,
            );
          return [data.data, ...prev];
        });
      }

      return data;
    },
    [],
  );

  const updateMovement = useCallback(async (id, movementData) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: getContextHeaders(),
      body: JSON.stringify(movementData),
    });

    if (data.data && !data.broadcasted) {
      const sid = String(id);
      setMovements((prev) =>
        prev.map((m) => (String(m.id) === sid ? { ...m, ...data.data } : m)),
      );
    }

    return data;
  }, []);

  const deleteMovement = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });

    if (!data.broadcasted) {
      const sid = String(id);
      setMovements((prev) => prev.filter((m) => String(m.id) !== sid));
    }

    return data;
  }, []);

  const approveMovement = useCallback(async (id, payload = null) => {
    const data = await fetchAPI(`${BASE_URL}/${id}/approve`, {
      method: "POST",
      headers: getContextHeaders(),
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });

    if (data.data && !data.broadcasted) {
      const sid = String(id);
      setMovements((prev) =>
        prev.map((m) =>
          String(m.id) === sid ? { ...m, ...data.data, status: "approved" } : m,
        ),
      );
    }

    return data;
  }, []);

  const fetchMovementPdfBlob = useCallback(async (id) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const endpoint = `${API_URL}${BASE_URL}/${id}/pdf`;

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Accept: "application/pdf",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...getContextHeaders(),
      },
    });

    if (!response.ok) {
      let errorMessage = "No se pudo generar el PDF";
      try {
        const payload = await response.json();
        errorMessage = payload?.message || payload?.status || errorMessage;
      } catch {
        // Ignore JSON parsing errors and fallback to default message.
      }
      throw new Error(errorMessage);
    }

    const blob = await response.blob();
    const fileName = `movimiento-${id}.pdf`;

    return { blob, fileName };
  }, []);

  const previewMovementPdf = useCallback(
    async (id) => {
      const { blob, fileName } = await fetchMovementPdfBlob(id);
      const url = window.URL.createObjectURL(blob);
      return { url, blob, fileName };
    },
    [fetchMovementPdfBlob],
  );

  const cancelMovement = useCallback(async (id, reason = "") => {
    const data = await fetchAPI(`${BASE_URL}/${id}/cancel`, {
      method: "POST",
      headers: getContextHeaders(),
      body: JSON.stringify({ reason }),
    });

    if (data.data && !data.broadcasted) {
      const sid = String(id);
      setMovements((prev) =>
        prev.map((m) =>
          String(m.id) === sid
            ? { ...m, ...data.data, status: "cancelled" }
            : m,
        ),
      );
    }

    return data;
  }, []);

  const downloadMovementPdf = useCallback(
    async (id) => {
      const { blob, fileName } = await fetchMovementPdfBlob(id);
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    },
    [fetchMovementPdfBlob],
  );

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

  /**
   * Cargar entidades accesibles para selects de origen/destino
   */
  const fetchAccessibleEntities = useCallback(async () => {
    try {
      const url = getBaseUrl("operaciones", "entidades-accesibles");
      const data = await fetchAPI(url, { headers: getContextHeaders() });
      const entitiesData = data.data || [];
      setAccessibleEntities(entitiesData);
      return entitiesData;
    } catch (err) {
      console.error("Error al cargar entidades accesibles:", err);
      return [];
    }
  }, []);

  /**
   * Obtener el siguiente número de folio para una dirección
   */
  const fetchNextFolio = useCallback(async (direction = "transfer") => {
    try {
      const url = `${BASE_URL}/next-folio?direction=${encodeURIComponent(direction)}`;
      const data = await fetchAPI(url, { headers: getContextHeaders() });
      return data?.data?.nextFolio ?? data?.data?.next_folio ?? "";
    } catch (err) {
      console.error("Error al obtener siguiente folio:", err);
      return "";
    }
  }, []);

  /**
   * Consultar stock de una entidad específica
   */
  const fetchEntityStock = useCallback(async (entityId, params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = getBaseUrl("operaciones", `entidades/${entityId}/stock`);
      const endpoint = `${url}${queryString ? `?${queryString}` : ""}`;
      const data = await fetchAPI(endpoint, { headers: getContextHeaders() });
      return data.data || [];
    } catch (err) {
      console.error("Error al consultar stock:", err);
      throw err;
    }
  }, []);

  return {
    movements,
    accessibleEntities,
    /** Solo entidades propias de la empresa → entradas, salidas, ajustes y origen de transferencias */
    ownEntities: accessibleEntities.filter((e) => e.isOwn),
    /** Entidades vinculadas de otras empresas → solo destino de transferencias y lectura de stock */
    linkedEntities: accessibleEntities.filter((e) => !e.isOwn),
    loading,
    error,
    fetchMovements,
    fetchMovement,
    createMovement,
    updateMovement,
    deleteMovement,
    approveMovement,
    previewMovementPdf,
    cancelMovement,
    downloadMovementPdf,
    fetchEntries,
    fetchExits,
    fetchTransfers,
    fetchAdjustments,
    fetchAccessibleEntities,
    fetchEntityStock,
    fetchNextFolio,
  };
};

export default useInventoryMovements;

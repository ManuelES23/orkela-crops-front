import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar unidades de medida
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 */
export const useUnitsOfMeasure = () => {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } =
    useInventoryContext();

  const BASE_URL = getBaseUrl("catalogos", "unidades");
  const contextHeaders = getContextHeaders("catalogos", "unidades");

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log(" [Units] Evento en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setUnits((prev) => {
          if (prev.find((u) => u.id === data.id)) return prev;
          return [...prev, data];
        });
        break;

      case "updated":
        setUnits((prev) =>
          prev.map((u) => (u.id === data.id ? { ...u, ...data } : u)),
        );
        break;

      case "deleted":
        setUnits((prev) => prev.filter((u) => u.id !== data.id));
        break;

      default:
        console.warn("Acci�n de unidad desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del m�dulo inventario/catalogos
  useModuleChannel(
    getChannelConfig("catalogos"),
    "unit.updated",
    handleRealtimeEvent,
  );

  // Cargar unidades al montar
  useEffect(() => {
    fetchUnits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUnits = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const unitsData = data.data || [];
      setUnits(unitsData);
      return unitsData;
    } catch (err) {
      console.error("Error al cargar unidades:", err);
      setError(err.message);
      setUnits([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUnit = useCallback(async (id) => {
    try {
      const data = await fetchAPI(`${BASE_URL}/${id}`, {
        headers: contextHeaders,
      });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar unidad:", err);
      throw err;
    }
  }, []);

  const createUnit = useCallback(async (unitData) => {
    const data = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(unitData),
    });

    if (data.data && !data.broadcasted) {
      setUnits((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateUnit = useCallback(async (id, unitData) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(unitData),
    });

    if (data.data && !data.broadcasted) {
      setUnits((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...data.data } : u)),
      );
    }

    return data;
  }, []);

  const deleteUnit = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    if (!data.broadcasted) {
      setUnits((prev) => prev.filter((u) => u.id !== id));
    }

    return data;
  }, []);

  const convertUnits = useCallback(async (fromUnitId, toUnitId, quantity) => {
    try {
      const data = await fetchAPI(
        `${BASE_URL}/convert?from_unit_id=${fromUnitId}&to_unit_id=${toUnitId}&quantity=${quantity}`,
        { headers: contextHeaders },
      );
      return data;
    } catch (err) {
      console.error("Error al convertir unidades:", err);
      throw err;
    }
  }, []);

  return {
    units,
    loading,
    error,
    fetchUnits,
    fetchUnit,
    createUnit,
    updateUnit,
    deleteUnit,
    convertUnits,
  };
};

export default useUnitsOfMeasure;

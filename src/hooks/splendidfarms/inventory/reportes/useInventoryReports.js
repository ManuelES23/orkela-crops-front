import { useState, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar reportes de inventario
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 */
export const useInventoryReports = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Estados para almacenar los datos de reportes
  const [stockReport, setStockReport] = useState([]);
  const [movementsReport, setMovementsReport] = useState([]);
  const [valuedReport, setValuedReport] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [productKardex, setProductKardex] = useState([]);
  const [producers, setProducers] = useState([]);
  const [producerKardex, setProducerKardex] = useState([]);

  const {
    enterpriseSlug,
    getContextHeaders: makeHeaders,
    getChannelConfig,
  } = useInventoryContext();

  const BASE_URL = `/${enterpriseSlug}/inventario/reportes`;
  const getContextHeaders = (submodule = "stock") =>
    makeHeaders("reportes", submodule);

  const normalizeList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
  };

  // Handler para eventos en tiempo real (cuando hay nuevos movimientos, actualizar reportes)
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [Reports] Evento en tiempo real:", event);

    const { action } = event;

    // Cuando hay cambios en movimientos, recargar reportes afectados
    if (action === "created" || action === "updated" || action === "deleted") {
      console.log(
        "📊 [Reports] Datos de reportes pueden estar desactualizados",
      );
    }
  }, []);

  useModuleChannel(
    getChannelConfig("operaciones"),
    "movement.updated",
    handleRealtimeEvent,
  );

  // Reporte de stock actual
  const fetchStockReport = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/stock${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("stock"),
      });

      const data = result?.data || result || [];
      setStockReport(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar reporte de stock:", err);
      setError(err.message);
      setStockReport([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Reporte de movimientos (kardex general)
  const fetchMovementsReport = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/movimientos${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("movimientos"),
      });

      const data = result?.data || result || [];
      setMovementsReport(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar reporte de movimientos:", err);
      setError(err.message);
      setMovementsReport([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Reporte valorizado
  const fetchValuedReport = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/valorizado${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("valorizado"),
      });

      const data = result?.data || result || [];
      setValuedReport(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar reporte valorizado:", err);
      setError(err.message);
      setValuedReport([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Alertas de inventario
  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchAPI(`${BASE_URL}/alertas`, {
        headers: getContextHeaders("stock"),
      });

      const data = result?.data || result || [];
      setAlerts(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar alertas:", err);
      setError(err.message);
      setAlerts([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Kardex de producto específico
  const fetchProductKardex = useCallback(async (productId, params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/kardex/${productId}${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("movimientos"),
      });

      const data = result?.data || result || [];
      setProductKardex(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Error al cargar kardex:", err);
      setError(err.message);
      setProductKardex([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Lista de productores para filtro de kardex
  const fetchProducers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchAPI(
        "/splendidfarms/administration/agricola/productores",
        {
          headers: getContextHeaders("movimientos"),
        },
      );

      const data = normalizeList(result?.data || result || []);
      setProducers(data);
      return data;
    } catch (err) {
      console.error("Error al cargar productores:", err);
      setError(err.message);
      setProducers([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Kardex por productor
  const fetchProducerKardex = useCallback(async (producerId, params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/kardex-productor/${producerId}${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("movimientos"),
      });

      const data = normalizeList(result?.data || result || []);
      setProducerKardex(data);
      return data;
    } catch (err) {
      console.error("Error al cargar kardex por productor:", err);
      setError(err.message);
      setProducerKardex([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    stockReport,
    movementsReport,
    valuedReport,
    alerts,
    productKardex,
    producers,
    producerKardex,
    fetchStockReport,
    fetchMovementsReport,
    fetchValuedReport,
    fetchAlerts,
    fetchProductKardex,
    fetchProducers,
    fetchProducerKardex,
  };
};

export default useInventoryReports;

import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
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
  const [productionConsumptionReport, setProductionConsumptionReport] =
    useState([]);
  const [alerts, setAlerts] = useState([]);
  const [productKardex, setProductKardex] = useState([]);
  const [producers, setProducers] = useState([]);
  const [producerKardex, setProducerKardex] = useState([]);

  const {
    enterpriseSlug,
    getBaseUrl,
    getContextHeaders: makeHeaders,
    getChannelConfig,
  } = useInventoryContext();

  const BASE_URL = `/${enterpriseSlug}/inventario/reportes`;
  const MOVEMENTS_BASE_URL = getBaseUrl("operaciones", "movimientos");
  const getContextHeaders = (submodule = "stock") =>
    makeHeaders("reportes", submodule);

  const normalizeList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
  };

  const buildQueryString = (params = {}, keyMap = {}) => {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        return;
      }

      const apiKey = keyMap[key] || key;
      searchParams.append(apiKey, String(value));
    });

    return searchParams.toString();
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

      const queryString = buildQueryString(params, {
        categoryId: "category_id",
        brandId: "brand_id",
        entityId: "entity_id",
        productId: "product_id",
        stockFilter: "stock_filter",
        consumptionDateFrom: "consumption_date_from",
        consumptionDateTo: "consumption_date_to",
      });
      const endpoint = `${BASE_URL}/stock${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("stock"),
      });

      const payload = result?.data || result || {};
      const rows = normalizeList(payload?.stock ?? payload);

      const normalized = rows.map((row) => {
        const totalQuantity = Number(row?.totalQuantity ?? row?.quantity ?? 0);
        const averageCost = Number(
          row?.averageCost ?? row?.unitCost ?? row?.product?.costPrice ?? 0,
        );
        const totalValue = Number(
          row?.totalValue ?? totalQuantity * averageCost,
        );

        return {
          ...row,
          productId: row?.productId ?? row?.product?.id,
          entityId: row?.entityId ?? row?.entity_id ?? row?.entity?.id ?? null,
          totalQuantity,
          averageCost,
          totalValue,
          entity: row?.entity || null,
          product: {
            ...(row?.product || {}),
            brandId: row?.product?.brandId ?? row?.product?.brand?.id ?? null,
            categoryId:
              row?.product?.categoryId ?? row?.product?.category?.id ?? null,
          },
        };
      });

      setStockReport(normalized);
      return normalized;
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

      // El reporte general debe leer desde operaciones para reflejar los movimientos capturados.
      const queryString = buildQueryString(params, {
        startDate: "date_from",
        endDate: "date_to",
        movementTypeId: "movement_type_id",
        productId: "product_id",
        status: "status",
      });
      const endpoint = `${MOVEMENTS_BASE_URL}${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("movimientos"),
      });

      const payload = result?.data || result || {};
      const rows = normalizeList(payload);

      const normalized = rows.map((movement) => ({
        ...movement,
        referenceDate: movement?.movementDate,
        movementNumber: movement?.documentNumber,
      }));

      setMovementsReport(normalized);
      return normalized;
    } catch (err) {
      console.error("Error al cargar reporte de movimientos:", err);
      setError(err.message);
      setMovementsReport([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Reporte de gasto en produccion
  const fetchProductionConsumptionReport = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = buildQueryString(params, {
        dateFrom: "date_from",
        dateTo: "date_to",
        entityId: "entity_id",
        productId: "product_id",
        categoryId: "category_id",
        brandId: "brand_id",
      });
      const endpoint = `${BASE_URL}/gasto-produccion${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("stock"),
      });

      const payload = result?.data || result || {};
      const rows = normalizeList(payload?.rows ?? payload);

      const normalized = rows.map((row) => ({
        ...row,
        entityId: row?.entityId ?? row?.entity_id ?? row?.entity?.id ?? null,
        productId:
          row?.productId ?? row?.product_id ?? row?.product?.id ?? null,
        productionBrand:
          row?.productionBrand ?? row?.production_brand ?? "SIN MARCA",
        consumedQuantity: Number(
          row?.consumedQuantity ?? row?.consumed_quantity ?? 0,
        ),
        consumedCost: Number(row?.consumedCost ?? row?.consumed_cost ?? 0),
      }));

      setProductionConsumptionReport(normalized);
      return {
        rows: normalized,
        totals: payload?.totals || {
          totalConsumedQuantity: normalized.reduce(
            (sum, item) => sum + (item?.consumedQuantity || 0),
            0,
          ),
          totalConsumedCost: normalized.reduce(
            (sum, item) => sum + (item?.consumedCost || 0),
            0,
          ),
        },
      };
    } catch (err) {
      console.error("Error al cargar gasto en producción:", err);
      setError(err.message);
      setProductionConsumptionReport([]);
      return {
        rows: [],
        totals: {
          totalConsumedQuantity: 0,
          totalConsumedCost: 0,
        },
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Reporte valorizado
  const fetchValuedReport = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = buildQueryString(params, {
        categoryId: "category_id",
        withStockOnly: "with_stock_only",
      });
      const endpoint = `${BASE_URL}/valorizado${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("valorizado"),
      });

      const payload = result?.data || result || {};
      const rows = normalizeList(payload?.products ?? payload);
      setValuedReport(rows);
      return rows;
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

      const queryString = buildQueryString(params, {
        dateFrom: "date_from",
        dateTo: "date_to",
        entityId: "entity_id",
      });
      const endpoint = `${BASE_URL}/kardex/${productId}${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("movimientos"),
      });

      const payload = result?.data || result || {};
      const entries = normalizeList(payload?.entries ?? payload);

      const normalized = entries.map((entry) => ({
        ...entry,
        movementDate: entry?.movement?.movementDate,
        documentNumber: entry?.movement?.documentNumber,
        referenceNumber: entry?.movement?.referenceNumber,
      }));

      setProductKardex(normalized);
      return normalized;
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
        `/${getCurrentEnterpriseSlug()}/administration/agricola/productores`,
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

      const queryString = buildQueryString(params, {
        dateFrom: "date_from",
        dateTo: "date_to",
        entityId: "entity_id",
      });
      const endpoint = `${BASE_URL}/kardex-productor/${producerId}${queryString ? `?${queryString}` : ""}`;

      const result = await fetchAPI(endpoint, {
        headers: getContextHeaders("movimientos"),
      });

      const payload = result?.data || result || {};
      const rows = normalizeList(payload);

      const normalized = rows.map((entry) => ({
        ...entry,
        movementDate: entry?.movement?.movementDate,
        documentNumber: entry?.movement?.documentNumber,
        referenceNumber: entry?.movement?.referenceNumber,
      }));

      setProducerKardex(normalized);
      return normalized;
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
    productionConsumptionReport,
    alerts,
    productKardex,
    producers,
    producerKardex,
    fetchStockReport,
    fetchMovementsReport,
    fetchValuedReport,
    fetchProductionConsumptionReport,
    fetchAlerts,
    fetchProductKardex,
    fetchProducers,
    fetchProducerKardex,
  };
};

export default useInventoryReports;

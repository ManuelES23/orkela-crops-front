import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar recepciones de mercancía
 * Incluye CRUD completo, validación de calidad y tiempo real
 */
export const usePurchaseReceipts = (autoLoad = true, initialFilters = {}) => {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });

  // Headers de contexto para logging del backend
  const getContextHeaders = () => ({
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "compras",
    "X-Submodule-Slug": "recepciones",
  });

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [PurchaseReceipts] Evento en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setReceipts((prev) => {
          if (prev.find((r) => r.id === data.id)) return prev;
          return [data, ...prev];
        });
        break;

      case "updated":
      case "validated":
      case "completed":
        setReceipts((prev) =>
          prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)),
        );
        break;

      case "deleted":
      case "cancelled":
        setReceipts((prev) => prev.filter((r) => r.id !== data.id));
        break;

      default:
        console.warn("Acción de recepción desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo compras
  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "compras",
    },
    "purchase-receipt.updated",
    handleRealtimeEvent,
  );

  // Cargar recepciones
  const loadReceipts = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams({
        page: params.page || 1,
        per_page: params.perPage || 15,
        ...params,
      }).toString();

      const endpoint = `/splendidfarms/inventario/compras/recepciones?${queryString}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data?.data || response.data || [];
      setReceipts(data);

      // Actualizar paginación
      if (response.data?.meta || response.data) {
        setPagination({
          currentPage: response.data?.current_page || 1,
          lastPage: response.data?.last_page || 1,
          perPage: response.data?.per_page || 15,
          total: response.data?.total || data.length,
        });
      }

      return data;
    } catch (err) {
      console.error("Error al cargar recepciones:", err);
      setError(err.message);
      setReceipts([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener recepción por ID
  const getReceipt = useCallback(async (id) => {
    try {
      const response = await fetchAPI(
        `/splendidfarms/inventario/compras/recepciones/${id}`,
        { headers: getContextHeaders() },
      );
      return response.data || response;
    } catch (err) {
      console.error("Error al cargar recepción:", err);
      throw err;
    }
  }, []);

  // Crear recepción
  const createReceipt = useCallback(async (receiptData) => {
    const response = await fetchAPI(
      "/splendidfarms/inventario/compras/recepciones",
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(receiptData),
      },
    );

    if (response.data) {
      setReceipts((prev) => [response.data, ...prev]);
    }

    return response.data;
  }, []);

  // Crear recepción desde orden de compra
  const createFromOrder = useCallback(async (orderId, receiptData = {}) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/from-order/${orderId}`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(receiptData),
      },
    );

    if (response.data) {
      setReceipts((prev) => [response.data, ...prev]);
    }

    return response.data;
  }, []);

  // Actualizar recepción
  const updateReceipt = useCallback(async (id, receiptData) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${id}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(receiptData),
      },
    );

    if (response.data) {
      setReceipts((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...response.data } : r)),
      );
    }

    return response.data;
  }, []);

  // Eliminar recepción
  const deleteReceipt = useCallback(async (id) => {
    await fetchAPI(`/splendidfarms/inventario/compras/recepciones/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });

    setReceipts((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // ==================== WORKFLOW ====================

  // Enviar a validación
  const submitReceipt = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${id}/submit`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (response.data) {
      setReceipts((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...response.data } : r)),
      );
    }

    return response.data;
  }, []);

  // Completar recepción (actualiza inventario)
  const completeReceipt = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${id}/complete`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (response.data) {
      setReceipts((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...response.data } : r)),
      );
    }

    return response.data;
  }, []);

  // Cancelar recepción
  const cancelReceipt = useCallback(async (id, reason) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${id}/cancel`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    setReceipts((prev) => prev.filter((r) => r.id !== id));
    return response.data;
  }, []);

  // ==================== DETALLES ====================

  // Agregar detalle
  const addDetail = useCallback(async (receiptId, detailData) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${receiptId}/details`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(detailData),
      },
    );
    return response.data;
  }, []);

  // Actualizar detalle
  const updateDetail = useCallback(async (receiptId, detailId, detailData) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${receiptId}/details/${detailId}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(detailData),
      },
    );
    return response.data;
  }, []);

  // Eliminar detalle
  const deleteDetail = useCallback(async (receiptId, detailId) => {
    await fetchAPI(
      `/splendidfarms/inventario/compras/recepciones/${receiptId}/details/${detailId}`,
      {
        method: "DELETE",
        headers: getContextHeaders(),
      },
    );
  }, []);

  // Auto-cargar al montar
  useEffect(() => {
    if (autoLoad) {
      loadReceipts(initialFilters);
    }
  }, [autoLoad]);

  return {
    // Estado
    receipts,
    loading,
    error,
    pagination,

    // Operaciones CRUD
    loadReceipts,
    getReceipt,
    createReceipt,
    createFromOrder,
    updateReceipt,
    deleteReceipt,

    // Workflow
    submitReceipt,
    completeReceipt,
    cancelReceipt,

    // Detalles
    addDetail,
    updateDetail,
    deleteDetail,

    // Helpers
    refresh: loadReceipts,
    clearError: () => setError(null),
  };
};

export default usePurchaseReceipts;

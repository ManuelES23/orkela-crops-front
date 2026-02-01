import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar órdenes de compra
 * Incluye CRUD completo, workflow de estados y tiempo real
 */
export const usePurchaseOrders = (autoLoad = true, initialFilters = {}) => {
  const [orders, setOrders] = useState([]);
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
    "X-Submodule-Slug": "ordenes-compra",
  });

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [PurchaseOrders] Evento en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setOrders((prev) => {
          if (prev.find((o) => o.id === data.id)) return prev;
          return [data, ...prev];
        });
        break;

      case "updated":
      case "approved":
      case "rejected":
      case "sent":
      case "confirmed":
      case "received":
        setOrders((prev) =>
          prev.map((o) => (o.id === data.id ? { ...o, ...data } : o)),
        );
        break;

      case "deleted":
      case "cancelled":
        setOrders((prev) => prev.filter((o) => o.id !== data.id));
        break;

      default:
        console.warn("Acción de orden desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo compras
  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "compras",
    },
    "purchase-order.updated",
    handleRealtimeEvent,
  );

  // Cargar órdenes de compra
  const loadOrders = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams({
        page: params.page || 1,
        per_page: params.perPage || 15,
        ...params,
      }).toString();

      const endpoint = `/splendidfarms/inventario/compras/ordenes?${queryString}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      console.log("📦 [PurchaseOrders] Response:", response);
      const data = response.data?.data || response.data || [];
      console.log("📦 [PurchaseOrders] Orders loaded:", data.length, data);
      setOrders(data);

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
      console.error("Error al cargar órdenes de compra:", err);
      setError(err.message);
      setOrders([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener orden por ID
  const getOrder = useCallback(async (id) => {
    try {
      const response = await fetchAPI(
        `/splendidfarms/inventario/compras/ordenes/${id}`,
        { headers: getContextHeaders() },
      );
      return response.data || response;
    } catch (err) {
      console.error("Error al cargar orden de compra:", err);
      throw err;
    }
  }, []);

  // Crear orden de compra
  const createOrder = useCallback(async (orderData) => {
    const response = await fetchAPI(
      "/splendidfarms/inventario/compras/ordenes",
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(orderData),
      },
    );

    if (response.data) {
      setOrders((prev) => [response.data, ...prev]);
    }

    return response.data;
  }, []);

  // Actualizar orden de compra
  const updateOrder = useCallback(async (id, orderData) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(orderData),
      },
    );

    if (response.data) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...response.data } : o)),
      );
    }

    return response.data;
  }, []);

  // Eliminar orden de compra
  const deleteOrder = useCallback(async (id) => {
    await fetchAPI(`/splendidfarms/inventario/compras/ordenes/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });

    setOrders((prev) => prev.filter((o) => o.id !== id));
  }, []);

  // ==================== WORKFLOW ====================

  // Enviar a aprobación
  const submitOrder = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/submit`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (response.data) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...response.data } : o)),
      );
    }

    return response.data;
  }, []);

  // Aprobar orden
  const approveOrder = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/approve`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (response.data) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...response.data } : o)),
      );
    }

    return response.data;
  }, []);

  // Rechazar orden
  const rejectOrder = useCallback(async (id, reason) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/reject`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    if (response.data) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...response.data } : o)),
      );
    }

    return response.data;
  }, []);

  // Enviar al proveedor
  const sendOrder = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/send`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (response.data) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...response.data } : o)),
      );
    }

    return response.data;
  }, []);

  // Confirmar recepción del proveedor
  const confirmOrder = useCallback(async (id, confirmedDate = null) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/confirm`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ confirmedDate }),
      },
    );

    if (response.data) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, ...response.data } : o)),
      );
    }

    return response.data;
  }, []);

  // Cancelar orden
  const cancelOrder = useCallback(async (id, reason) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/cancel`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    setOrders((prev) => prev.filter((o) => o.id !== id));
    return response.data;
  }, []);

  // Duplicar orden
  const duplicateOrder = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/duplicate`,
      {
        method: "POST",
        headers: getContextHeaders(),
      },
    );

    if (response.data) {
      setOrders((prev) => [response.data, ...prev]);
    }

    return response.data;
  }, []);

  // Obtener items pendientes de recibir
  const getPendingItems = useCallback(async (id) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${id}/pending-items`,
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  // ==================== DETALLES ====================

  // Agregar detalle
  const addDetail = useCallback(async (orderId, detailData) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${orderId}/details`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(detailData),
      },
    );
    return response.data;
  }, []);

  // Actualizar detalle
  const updateDetail = useCallback(async (orderId, detailId, detailData) => {
    const response = await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${orderId}/details/${detailId}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(detailData),
      },
    );
    return response.data;
  }, []);

  // Eliminar detalle
  const deleteDetail = useCallback(async (orderId, detailId) => {
    await fetchAPI(
      `/splendidfarms/inventario/compras/ordenes/${orderId}/details/${detailId}`,
      {
        method: "DELETE",
        headers: getContextHeaders(),
      },
    );
  }, []);

  // Auto-cargar al montar
  useEffect(() => {
    if (autoLoad) {
      loadOrders(initialFilters);
    }
  }, [autoLoad]);

  return {
    // Estado
    orders,
    loading,
    error,
    pagination,

    // Operaciones CRUD
    loadOrders,
    getOrder,
    createOrder,
    updateOrder,
    deleteOrder,

    // Workflow
    submitOrder,
    approveOrder,
    rejectOrder,
    sendOrder,
    confirmOrder,
    cancelOrder,
    duplicateOrder,
    getPendingItems,

    // Detalles
    addDetail,
    updateDetail,
    deleteDetail,

    // Helpers
    refresh: loadOrders,
    clearError: () => setError(null),
  };
};

export default usePurchaseOrders;

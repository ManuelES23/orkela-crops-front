import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../services/api";
import { useModuleChannel } from "../../sistema/useEcho";

/**
 * Hook para gestionar cuentas por pagar
 * Incluye CRUD completo, pagos y reportes
 */
export const useAccountsPayable = (autoLoad = true, initialFilters = {}) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });

  // Headers de contexto para logging del backend
  const getContextHeaders = () => ({
    "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
    "X-Application-Slug": "contabilidad",
    "X-Module-Slug": "cxp",
    "X-Submodule-Slug": "documentos",
  });

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [AccountsPayable] Evento en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setDocuments((prev) => {
          if (prev.find((d) => d.id === data.id)) return prev;
          return [data, ...prev];
        });
        break;

      case "updated":
      case "paid":
      case "partial_paid":
        setDocuments((prev) =>
          prev.map((d) => (d.id === data.id ? { ...d, ...data } : d)),
        );
        break;

      case "deleted":
      case "cancelled":
        setDocuments((prev) => prev.filter((d) => d.id !== data.id));
        break;

      default:
        console.warn("Acción de CxP desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo cxp
  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "contabilidad",
      module: "cxp",
    },
    "account-payable.updated",
    handleRealtimeEvent,
  );

  // Cargar documentos
  const loadDocuments = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams({
        page: params.page || 1,
        per_page: params.perPage || 15,
        ...params,
      }).toString();

      const endpoint = `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos?${queryString}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data?.data || response.data || [];
      setDocuments(data);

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
      console.error("Error al cargar cuentas por pagar:", err);
      setError(err.message);
      setDocuments([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener documento por ID
  const getDocument = useCallback(async (id) => {
    try {
      const response = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/${id}`,
        { headers: getContextHeaders() },
      );
      return response.data || response;
    } catch (err) {
      console.error("Error al cargar documento:", err);
      throw err;
    }
  }, []);

  // Crear documento manual
  const createDocument = useCallback(async (documentData) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(documentData),
      },
    );

    if (response.data) {
      setDocuments((prev) => [response.data, ...prev]);
    }

    return response.data;
  }, []);

  // Actualizar documento
  const updateDocument = useCallback(async (id, documentData) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/${id}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(documentData),
      },
    );

    if (response.data) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...response.data } : d)),
      );
    }

    return response.data;
  }, []);

  // Cancelar documento
  const cancelDocument = useCallback(async (id, reason) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/${id}/cancel`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    setDocuments((prev) => prev.filter((d) => d.id !== id));
    return response.data;
  }, []);

  // ==================== PAGOS ====================

  // Obtener pagos de un documento
  const getPayments = useCallback(async (documentId) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/${documentId}/payments`,
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  // Registrar pago
  const registerPayment = useCallback(async (documentId, paymentData) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/${documentId}/payments`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(paymentData),
      },
    );

    // Actualizar el documento en el estado con el nuevo balance
    if (response.data?.document) {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === documentId ? { ...d, ...response.data.document } : d,
        ),
      );
    }

    return response.data;
  }, []);

  // Cancelar pago
  const cancelPayment = useCallback(async (documentId, paymentId, reason) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/${documentId}/payments/${paymentId}/cancel`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    // Actualizar el documento
    if (response.data?.document) {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === documentId ? { ...d, ...response.data.document } : d,
        ),
      );
    }

    return response.data;
  }, []);

  // ==================== REPORTES ====================

  // Cargar resumen general
  const loadSummary = useCallback(async () => {
    try {
      const response = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/summary`,
        { headers: getContextHeaders() },
      );
      setSummary(response.data);
      return response.data;
    } catch (err) {
      console.error("Error al cargar resumen:", err);
      return null;
    }
  }, []);

  // Obtener documentos vencidos
  const getOverdue = useCallback(async () => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/overdue`,
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  // Obtener documentos por vencer
  const getDueSoon = useCallback(async (days = 7) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/due-soon?days=${days}`,
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  // Obtener aging report
  const getAgingReport = useCallback(async () => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/aging`,
      { headers: getContextHeaders() },
    );
    return response.data;
  }, []);

  // Obtener balance por proveedor
  const getBalanceBySupplier = useCallback(async () => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/contabilidad/cxp/documentos/balance-by-supplier`,
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  // Auto-cargar al montar
  useEffect(() => {
    if (autoLoad) {
      loadDocuments(initialFilters);
      loadSummary();
    }
  }, [autoLoad]);

  return {
    // Estado
    documents,
    loading,
    error,
    summary,
    pagination,

    // Operaciones CRUD
    loadDocuments,
    getDocument,
    createDocument,
    updateDocument,
    cancelDocument,

    // Pagos
    getPayments,
    registerPayment,
    cancelPayment,

    // Reportes
    loadSummary,
    getOverdue,
    getDueSoon,
    getAgingReport,
    getBalanceBySupplier,

    // Helpers
    refresh: loadDocuments,
    clearError: () => setError(null),
  };
};

export default useAccountsPayable;

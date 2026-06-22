import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../services/api";
import { useAuth } from "./useAuth";

/**
 * Hook para gestionar pendientes de aprobación del usuario autenticado
 */
export const usePendingApprovals = (options = {}) => {
  const { autoLoad = true, refreshInterval = 60000 } = options;

  const { isAuthenticated } = useAuth();
  const [summary, setSummary] = useState({
    totalPending: 0,
    processes: [],
    canApprove: false,
    approverInfo: null,
  });
  const [pendingItems, setPendingItems] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null); // { type, id }
  const mountedRef = useRef(true);
  const intervalRef = useRef(null);

  // Cargar resumen (ligero)
  const loadSummary = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      const response = await fetchAPI("/pending-approvals/summary", {
        method: "GET",
      });

      if (!mountedRef.current) return;

      if (response.success) {
        setSummary({
          totalPending:
            response.data?.totalPending ?? response.data?.total_pending ?? 0,
          processes: response.data?.processes || [],
          canApprove:
            response.data?.canApprove ?? response.data?.can_approve ?? false,
          approverInfo:
            response.data?.approverInfo ?? response.data?.approver_info ?? null,
        });
      }
    } catch (err) {
      console.error("Error loading pending approvals summary:", err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [isAuthenticated]);

  // Cargar detalles completos (pesado)
  const loadDetails = useCallback(
    async (processFilter = null) => {
      if (!isAuthenticated) return;

      setDetailsLoading(true);
      try {
        const url = processFilter
          ? `/pending-approvals?process=${processFilter}`
          : "/pending-approvals";

        const response = await fetchAPI(url, {
          method: "GET",
        });

        if (!mountedRef.current) return;

        if (response.success) {
          setPendingItems({
            totalPending:
              response.data?.totalPending ?? response.data?.total_pending ?? 0,
            processes: response.data?.processes || [],
          });
        }
      } catch (err) {
        console.error("Error loading pending approvals details:", err);
      } finally {
        if (mountedRef.current) setDetailsLoading(false);
      }
    },
    [isAuthenticated],
  );

  // Cargar historial de aprobaciones
  const loadHistory = useCallback(
    async (limit = 30) => {
      if (!isAuthenticated) return;

      setHistoryLoading(true);
      try {
        const response = await fetchAPI(
          `/pending-approvals/history?limit=${limit}`,
          { method: "GET" },
        );

        if (!mountedRef.current) return;

        if (response.success) {
          setHistory(response.data?.items || []);
        }
      } catch (err) {
        console.error("Error loading approval history:", err);
      } finally {
        if (mountedRef.current) setHistoryLoading(false);
      }
    },
    [isAuthenticated],
  );

  // Obtener detalle de un item
  const getItemDetail = useCallback(
    async (type, id) => {
      if (!isAuthenticated) return null;

      try {
        const response = await fetchAPI(`/pending-approvals/${type}/${id}`, {
          method: "GET",
        });

        if (response.success) {
          return response.data;
        }
        return null;
      } catch (err) {
        console.error("Error loading item detail:", err);
        return null;
      }
    },
    [isAuthenticated],
  );

  // Aprobar un item
  const approveItem = useCallback(
    async (type, id, payload = null) => {
      if (!isAuthenticated) return { success: false };

      setActionLoading({ type, id, action: "approve" });
      try {
        const response = await fetchAPI(
          `/pending-approvals/${type}/${id}/approve`,
          {
            method: "POST",
            ...(payload ? { body: JSON.stringify(payload) } : {}),
          },
        );

        if (response.success) {
          // Recargar datos
          await loadSummary();
          await loadDetails();
        }

        return response;
      } catch (err) {
        console.error("Error approving item:", err);
        return { success: false, message: err.message };
      } finally {
        if (mountedRef.current) setActionLoading(null);
      }
    },
    [isAuthenticated, loadSummary, loadDetails],
  );

  // Rechazar un item
  const rejectItem = useCallback(
    async (type, id, rejectionReason) => {
      if (!isAuthenticated) return { success: false };

      setActionLoading({ type, id, action: "reject" });
      try {
        const response = await fetchAPI(
          `/pending-approvals/${type}/${id}/reject`,
          {
            method: "POST",
            body: JSON.stringify({ rejectionReason }),
            headers: { "Content-Type": "application/json" },
          },
        );

        if (response.success) {
          await loadSummary();
          await loadDetails();
        }

        return response;
      } catch (err) {
        console.error("Error rejecting item:", err);
        return { success: false, message: err.message };
      } finally {
        if (mountedRef.current) setActionLoading(null);
      }
    },
    [isAuthenticated, loadSummary, loadDetails],
  );

  // Auto-load al montar
  useEffect(() => {
    mountedRef.current = true;

    if (autoLoad && isAuthenticated) {
      loadSummary();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [autoLoad, isAuthenticated, loadSummary]);

  // Auto-refresh periódico
  useEffect(() => {
    if (refreshInterval > 0 && isAuthenticated) {
      intervalRef.current = setInterval(loadSummary, refreshInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [refreshInterval, isAuthenticated, loadSummary]);

  return {
    summary,
    pendingItems,
    history,
    loading,
    detailsLoading,
    historyLoading,
    actionLoading,
    loadSummary,
    loadDetails,
    loadHistory,
    getItemDetail,
    approveItem,
    rejectItem,
    refresh: loadSummary,
  };
};

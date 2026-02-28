import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../services/api";
import { useAuth } from "./useAuth";
import { useUserNotifications } from "./useEcho";

/**
 * Hook para gestionar notificaciones del sistema
 *
 * Uso:
 *   const {
 *     notifications,
 *     unreadCount,
 *     loading,
 *     markAsRead,
 *     markAllAsRead,
 *     dismiss,
 *     dismissAllRead,
 *     refresh
 *   } = useNotifications();
 */
export const useNotifications = (options = {}) => {
  const { limit = 50, unreadOnly = false, autoRefresh = true } = options;

  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const mountedRef = useRef(true);

  // Callback estable para notificaciones en tiempo real
  const handleRealtimeNotification = useCallback((notification) => {
    console.log("📩 Nueva notificación recibida:", notification);

    if (!mountedRef.current) return;

    // Agregar la nueva notificación al inicio
    setNotifications((prev) => {
      // Evitar duplicados
      const exists = prev.some((n) => n.id === notification.id);
      if (exists) return prev;

      return [
        {
          ...notification,
          isRead: false,
          createdAt:
            notification.createdAt ||
            notification.created_at ||
            new Date().toISOString(),
        },
        ...prev,
      ];
    });

    // Incrementar contador de no leídas
    setUnreadCount((prev) => prev + 1);
  }, []);

  // Escuchar notificaciones en tiempo real
  useUserNotifications(handleRealtimeNotification);

  /**
   * Cargar notificaciones desde el servidor
   */
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (limit) params.append("limit", limit);
      if (unreadOnly) params.append("unread_only", "true");

      const response = await fetchAPI(`/notifications?${params}`);

      if (mountedRef.current) {
        if (response.success) {
          setNotifications(response.data?.notifications || []);
          setUnreadCount(response.data?.unreadCount || 0);
        }
        setInitialized(true);
      }
    } catch (err) {
      console.error("Error al cargar notificaciones:", err);
      if (mountedRef.current) {
        setError(err.message);
        setInitialized(true);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [isAuthenticated, limit, unreadOnly]);

  /**
   * Obtener solo el conteo de no leídas
   */
  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await fetchAPI("/notifications/count");

      if (mountedRef.current && response.success) {
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Error al obtener conteo de notificaciones:", err);
    }
  }, [isAuthenticated]);

  /**
   * Marcar una notificación como leída
   */
  const markAsRead = useCallback(
    async (notificationId) => {
      if (!isAuthenticated) return;

      try {
        const response = await fetchAPI(
          `/notifications/${notificationId}/read`,
          {
            method: "POST",
          },
        );

        if (response.success) {
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notificationId ? { ...n, isRead: true } : n,
            ),
          );
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }

        return response;
      } catch (err) {
        console.error("Error al marcar notificación como leída:", err);
        throw err;
      }
    },
    [isAuthenticated],
  );

  /**
   * Marcar todas las notificaciones como leídas
   */
  const markAllAsRead = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await fetchAPI("/notifications/read-all", {
        method: "POST",
      });

      if (response.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }

      return response;
    } catch (err) {
      console.error("Error al marcar todas como leídas:", err);
      throw err;
    }
  }, [isAuthenticated]);

  /**
   * Descartar una notificación
   */
  const dismiss = useCallback(
    async (notificationId) => {
      if (!isAuthenticated) return;

      try {
        const response = await fetchAPI(
          `/notifications/${notificationId}/dismiss`,
          {
            method: "POST",
          },
        );

        if (response.success) {
          const notification = notifications.find(
            (n) => n.id === notificationId,
          );
          setNotifications((prev) =>
            prev.filter((n) => n.id !== notificationId),
          );

          // Decrementar contador si no estaba leída
          const isRead = notification?.isRead || notification?.is_read;
          if (notification && !isRead) {
            setUnreadCount((prev) => Math.max(0, prev - 1));
          }
        }

        return response;
      } catch (err) {
        console.error("Error al descartar notificación:", err);
        throw err;
      }
    },
    [isAuthenticated, notifications],
  );

  /**
   * Descartar todas las notificaciones leídas
   */
  const dismissAllRead = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await fetchAPI("/notifications/dismiss-read", {
        method: "POST",
      });

      if (response.success) {
        setNotifications((prev) =>
          prev.filter((n) => !(n.isRead || n.is_read)),
        );
      }

      return response;
    } catch (err) {
      console.error("Error al descartar notificaciones leídas:", err);
      throw err;
    }
  }, [isAuthenticated]);

  /**
   * Refrescar notificaciones
   */
  const refresh = useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Cargar notificaciones al montar o cuando cambie la autenticación
  useEffect(() => {
    mountedRef.current = true;

    // Solo cargar si está autenticado y no se ha inicializado
    if (isAuthenticated && !initialized) {
      fetchNotifications();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [isAuthenticated, initialized, fetchNotifications]);

  // Auto-refresh periódico (cada 5 minutos)
  useEffect(() => {
    if (!autoRefresh || !isAuthenticated) return;

    const interval = setInterval(
      () => {
        fetchUnreadCount();
      },
      5 * 60 * 1000,
    );

    return () => clearInterval(interval);
  }, [autoRefresh, isAuthenticated, fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    initialized,
    markAsRead,
    markAllAsRead,
    dismiss,
    dismissAllRead,
    refresh,
  };
};

export default useNotifications;

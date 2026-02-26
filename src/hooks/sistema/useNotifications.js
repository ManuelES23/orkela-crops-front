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

  const { token, user } = useAuth();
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
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (limit) params.append("limit", limit);
      if (unreadOnly) params.append("unread_only", "true");

      const response = await fetchAPI(`/notifications?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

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
  }, [token, limit, unreadOnly]);

  /**
   * Obtener solo el conteo de no leídas
   */
  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetchAPI("/notifications/count", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (mountedRef.current && response.success) {
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Error al obtener conteo de notificaciones:", err);
    }
  }, [token]);

  /**
   * Marcar una notificación como leída
   */
  const markAsRead = useCallback(
    async (notificationId) => {
      if (!token) return;

      try {
        const response = await fetchAPI(
          `/notifications/${notificationId}/read`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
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
    [token],
  );

  /**
   * Marcar todas las notificaciones como leídas
   */
  const markAllAsRead = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetchAPI("/notifications/read-all", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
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
  }, [token]);

  /**
   * Descartar una notificación
   */
  const dismiss = useCallback(
    async (notificationId) => {
      if (!token) return;

      try {
        const response = await fetchAPI(
          `/notifications/${notificationId}/dismiss`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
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
    [token, notifications],
  );

  /**
   * Descartar todas las notificaciones leídas
   */
  const dismissAllRead = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetchAPI("/notifications/dismiss-read", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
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
  }, [token]);

  /**
   * Refrescar notificaciones
   */
  const refresh = useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Cargar notificaciones al montar o cuando cambie el token/user
  useEffect(() => {
    mountedRef.current = true;

    // Solo cargar si hay token y no se ha inicializado
    if (token && !initialized) {
      fetchNotifications();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [token, initialized, fetchNotifications]);

  // Auto-refresh periódico (cada 5 minutos)
  useEffect(() => {
    if (!autoRefresh || !token) return;

    const interval = setInterval(
      () => {
        fetchUnreadCount();
      },
      5 * 60 * 1000,
    );

    return () => clearInterval(interval);
  }, [autoRefresh, token, fetchUnreadCount]);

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

import { useEffect, useRef, useCallback, useState } from "react";
import {
  getEcho,
  disconnectEcho,
  reconnectEcho,
  subscribeToPrivateChannel,
  subscribeToPresenceChannel,
  leaveChannel,
  listenToUserNotifications,
  listenToModuleEvents,
} from "../../services/echo";
import { useAuth } from "../../contexts/AuthContext";

/**
 * Hook para manejar conexiones WebSocket con Laravel Echo
 */
export const useEcho = () => {
  const { user, isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      const echo = getEcho();
      if (echo) {
        setIsConnected(true);

        // Escuchar estado de conexión
        echo.connector.pusher.connection.bind("connected", () => {
          setIsConnected(true);
        });

        echo.connector.pusher.connection.bind("disconnected", () => {
          setIsConnected(false);
        });
      }
    } else {
      disconnectEcho();
      setIsConnected(false);
    }

    return () => {
      // No desconectar en cleanup para mantener la conexión entre re-renders
    };
  }, [isAuthenticated, user]);

  const reconnect = useCallback(() => {
    const echo = reconnectEcho();
    setIsConnected(!!echo);
    return echo;
  }, []);

  return {
    echo: getEcho(),
    isConnected,
    reconnect,
    disconnect: disconnectEcho,
  };
};

/**
 * Hook para escuchar notificaciones del usuario actual
 * @param {function} onNotification - Callback cuando llega una notificación
 */
export const useUserNotifications = (onNotification) => {
  const { user } = useAuth();
  const channelRef = useRef(null);
  const callbackRef = useRef(onNotification);

  // Mantener el callback actualizado sin triggear re-suscripción
  useEffect(() => {
    callbackRef.current = onNotification;
  }, [onNotification]);

  useEffect(() => {
    if (user?.id) {
      // Usar wrapper que llama al callback actual
      const handler = (data) => {
        if (callbackRef.current) {
          callbackRef.current(data);
        }
      };

      channelRef.current = listenToUserNotifications(user.id, handler);
    }

    return () => {
      if (channelRef.current && user?.id) {
        leaveChannel(`App.Models.User.${user.id}`);
        channelRef.current = null;
      }
    };
  }, [user?.id]);

  return channelRef.current;
};

/**
 * Hook para escuchar eventos de un módulo en tiempo real
 * @param {object} options - { enterprise, application, module }
 * @param {string} eventName - Nombre del evento a escuchar
 * @param {function} onEvent - Callback cuando llega el evento
 */
export const useModuleChannel = (options, eventName, onEvent) => {
  const { enterprise, application, module } = options || {};
  const channelRef = useRef(null);

  useEffect(() => {
    if (enterprise && application && module && eventName && onEvent) {
      channelRef.current = listenToModuleEvents(
        enterprise,
        application,
        module,
        eventName,
        onEvent,
      );
    }

    return () => {
      if (channelRef.current && enterprise && application && module) {
        leaveChannel(`module.${enterprise}.${application}.${module}`);
        channelRef.current = null;
      }
    };
  }, [enterprise, application, module, eventName, onEvent]);

  return channelRef.current;
};

/**
 * Hook para canal de presencia (ver usuarios conectados)
 * @param {string} channelName - Nombre del canal de presencia
 * @returns {object} { users, here, joining, leaving }
 */
export const usePresenceChannel = (channelName) => {
  const [users, setUsers] = useState([]);
  const channelRef = useRef(null);

  useEffect(() => {
    if (!channelName) return;

    const channel = subscribeToPresenceChannel(channelName);
    if (!channel) return;

    channelRef.current = channel;

    channel
      .here((currentUsers) => {
        setUsers(currentUsers);
      })
      .joining((user) => {
        setUsers((prev) => [...prev, user]);
      })
      .leaving((user) => {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
      });

    return () => {
      leaveChannel(channelName);
      channelRef.current = null;
      setUsers([]);
    };
  }, [channelName]);

  return { users, channel: channelRef.current };
};

/**
 * Hook genérico para suscribirse a un canal privado
 * @param {string} channelName - Nombre del canal
 * @param {object} events - Objeto con eventos { 'event.name': callback }
 */
export const usePrivateChannel = (channelName, events = {}) => {
  const channelRef = useRef(null);

  useEffect(() => {
    if (!channelName) return;

    const channel = subscribeToPrivateChannel(channelName);
    if (!channel) return;

    channelRef.current = channel;

    // Suscribirse a todos los eventos
    Object.entries(events).forEach(([eventName, callback]) => {
      channel.listen(`.${eventName}`, callback);
    });

    return () => {
      leaveChannel(channelName);
      channelRef.current = null;
    };
  }, [channelName, JSON.stringify(Object.keys(events))]);

  return channelRef.current;
};

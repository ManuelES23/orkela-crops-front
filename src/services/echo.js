import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { STORAGE_KEYS } from "../config/api.config";

// Hacer Pusher disponible globalmente para Laravel Echo
window.Pusher = Pusher;

// Configuración de Reverb
const REVERB_CONFIG = {
  key: import.meta.env.VITE_REVERB_APP_KEY,
  host: import.meta.env.VITE_REVERB_HOST || "localhost",
  port: import.meta.env.VITE_REVERB_PORT || 6001,
  scheme: import.meta.env.VITE_REVERB_SCHEME || "http",
};

// Instancia de Echo (singleton)
let echoInstance = null;
let currentToken = null;

/**
 * Obtener o crear la instancia de Laravel Echo
 * @returns {Echo|null}
 */
export const getEcho = () => {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  if (!token) {
    console.warn("Echo: No hay token de autenticación");
    // Desconectar si existía una conexión previa
    if (echoInstance) {
      disconnectEcho();
    }
    return null;
  }

  // Si el token cambió, reconectar
  if (echoInstance && currentToken !== token) {
    console.log("Echo: Token cambió, reconectando...");
    disconnectEcho();
  }

  if (echoInstance) {
    return echoInstance;
  }

  currentToken = token;

  try {
    echoInstance = new Echo({
      broadcaster: "reverb",
      key: REVERB_CONFIG.key,
      wsHost: REVERB_CONFIG.host,
      wsPort: REVERB_CONFIG.port,
      wssPort: REVERB_CONFIG.port,
      forceTLS: REVERB_CONFIG.scheme === "https",
      enabledTransports: ["ws", "wss"],
      authEndpoint: `${
        import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
      }/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      },
    });

    console.log("Echo: Conectado exitosamente");
  } catch (error) {
    console.error("Echo: Error al conectar", error);
    echoInstance = null;
    currentToken = null;
  }

  return echoInstance;
};

/**
 * Desconectar y limpiar Echo
 */
export const disconnectEcho = () => {
  if (echoInstance) {
    try {
      echoInstance.disconnect();
    } catch (e) {
      console.warn("Echo: Error al desconectar", e);
    }
    echoInstance = null;
    currentToken = null;
  }
};

/**
 * Reconectar Echo (útil después de login)
 */
export const reconnectEcho = () => {
  disconnectEcho();
  return getEcho();
};

/**
 * Suscribirse a un canal privado
 * @param {string} channelName - Nombre del canal (sin 'private-')
 * @returns {object} Canal
 */
export const subscribeToPrivateChannel = (channelName) => {
  const echo = getEcho();
  if (!echo) return null;
  return echo.private(channelName);
};

/**
 * Suscribirse a un canal de presencia
 * @param {string} channelName - Nombre del canal (sin 'presence-')
 * @returns {object} Canal
 */
export const subscribeToPresenceChannel = (channelName) => {
  const echo = getEcho();
  if (!echo) return null;
  return echo.join(channelName);
};

/**
 * Salir de un canal
 * @param {string} channelName - Nombre del canal
 */
export const leaveChannel = (channelName) => {
  const echo = getEcho();
  if (echo) {
    echo.leave(channelName);
  }
};

/**
 * Escuchar notificaciones del usuario actual
 * @param {number} userId - ID del usuario
 * @param {function} callback - Función a ejecutar cuando llegue una notificación
 * @returns {object} Canal
 */
export const listenToUserNotifications = (userId, callback) => {
  const channel = subscribeToPrivateChannel(`App.Models.User.${userId}`);
  if (channel) {
    channel.listen(".notification", callback);
  }
  return channel;
};

/**
 * Escuchar eventos de un módulo específico
 * @param {string} enterprise - Slug de la empresa
 * @param {string} application - Slug de la aplicación
 * @param {string} module - Slug del módulo
 * @param {string} eventName - Nombre del evento (ej: 'cultivo.updated')
 * @param {function} callback - Función a ejecutar
 * @returns {object} Canal
 */
export const listenToModuleEvents = (
  enterprise,
  application,
  module,
  eventName,
  callback,
) => {
  const channelName = `module.${enterprise}.${application}.${module}`;
  console.log(`🔌 Suscribiendo al canal: private-${channelName}`);

  const channel = subscribeToPrivateChannel(channelName);
  if (!channel) {
    console.warn(
      `⚠️ No se pudo suscribir al canal ${channelName} - Echo no disponible`,
    );
    return null;
  }

  channel
    .listen(`.${eventName}`, (event) => {
      console.log(`📨 Evento recibido en ${channelName}:`, event);
      callback(event);
    })
    .error((error) => {
      // Solo mostrar error si no es un error de autenticación esperado (ej: token expirado)
      if (error?.status !== 401) {
        console.error(`❌ Error en canal ${channelName}:`, error);
      } else {
        console.warn(
          `⚠️ Error de autenticación en canal ${channelName} - reconectando...`,
        );
        // Intentar reconectar
        reconnectEcho();
      }
    });

  return channel;
};

export default {
  getEcho,
  disconnectEcho,
  reconnectEcho,
  subscribeToPrivateChannel,
  subscribeToPresenceChannel,
  leaveChannel,
  listenToUserNotifications,
  listenToModuleEvents,
};

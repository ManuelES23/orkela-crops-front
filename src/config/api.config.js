// Configuración de la API
export const API_URL =
  (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, '');

// Claves de localStorage
export const STORAGE_KEYS = {
  AUTH_TOKEN: "sentinel_token",
  USER: "sentinel_user",
  CURRENT_ENTERPRISE: "sentinel_current_enterprise",
  CURRENT_APPLICATION: "sentinel_current_application",
};

// Configuración de timeout
export const API_TIMEOUT = 30000; // 30 segundos

// src/brand.config.js
// Punto único de branding — cualquier fork (ej. Orkela Crops) solo necesita
// pisar las variables VITE_* de su propio .env, nunca este archivo.
export const brand = {
  name: import.meta.env.VITE_APP_NAME || "SENTINEL 3.0",
  shortName: import.meta.env.VITE_APP_SHORT_NAME || "SENTINEL",
  tagline: import.meta.env.VITE_APP_TAGLINE || "Sistema de Gestión Empresarial",
  primaryColor: import.meta.env.VITE_BRAND_PRIMARY_COLOR || "#1d4ed8",
  logoUrl: import.meta.env.VITE_BRAND_LOGO_URL || "/img/logos/icono-logo.blanco.png",
};

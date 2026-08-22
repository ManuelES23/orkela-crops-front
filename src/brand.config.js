// src/brand.config.js
// Punto único de branding — cualquier fork (ej. Orkela Crops) solo necesita
// pisar las variables VITE_* de su propio .env, nunca este archivo.
export const brand = {
  name: import.meta.env.VITE_APP_NAME || "SENTINEL 3.0",
  shortName: import.meta.env.VITE_APP_SHORT_NAME || "SENTINEL",
  tagline: import.meta.env.VITE_APP_TAGLINE || "Sistema de Gestión Empresarial",
  primaryColor: import.meta.env.VITE_BRAND_PRIMARY_COLOR || "#1d4ed8",
  logoUrl: import.meta.env.VITE_BRAND_LOGO_URL || "/img/logos/Orkela-Crops-logo-isotipo.png",
  // Variante vertical del logo con texto en blanco, para paneles altos sobre
  // fondo oscuro/de color (hero del login). Si el fork no define una, se
  // reusa el logo normal — no es ideal pero sigue funcionando.
  logoLightUrl:
    import.meta.env.VITE_BRAND_LOGO_LIGHT_URL ||
    import.meta.env.VITE_BRAND_LOGO_URL ||
    "/img/logos/Orkela-Crops-vr-textbl.png",
  // Variante horizontal del logo con texto en blanco, para encabezados
  // angostos sobre fondo oscuro/de color (headers de sidebar).
  logoHorizontalUrl:
    import.meta.env.VITE_BRAND_LOGO_HORIZONTAL_URL ||
    import.meta.env.VITE_BRAND_LOGO_LIGHT_URL ||
    import.meta.env.VITE_BRAND_LOGO_URL ||
    "/img/logos/Orkela-Crops-hz-textbl.png",
  // Variante horizontal del logo con texto oscuro, para encabezados sobre
  // fondo claro/blanco sólido (ej. chip de marca sobre un fondo de color
  // variable por empresa — no se puede confiar en que el fondo sea oscuro).
  logoHorizontalDarkUrl:
    import.meta.env.VITE_BRAND_LOGO_HORIZONTAL_DARK_URL ||
    import.meta.env.VITE_BRAND_LOGO_URL ||
    "/img/logos/Orkela-Crops-hz-textng.png",
};

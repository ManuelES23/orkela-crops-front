/**
 * Degradado de fondo compartido por las pantallas "Mirador" (selección de
 * empresa y de aplicación) — el mismo color de `enterprise.color` se usa en
 * ambas, así el cambio de contexto entre las dos pantallas se siente como
 * continuidad espacial en vez de una navegación desconectada.
 */
export function stageGradient(color) {
  const c = color || "var(--color-brand)";
  return `linear-gradient(160deg, color-mix(in srgb, ${c} 88%, black), ${c} 58%, color-mix(in srgb, ${c} 72%, white 14%))`;
}

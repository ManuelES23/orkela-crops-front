/**
 * Estatus de un cliente: colores de badge y etiquetas legibles.
 * Mismo patrón que src/components/crm/prospectos/estatus.js, pero con el
 * dominio propio de Cliente (3 valores) — no se reutiliza el de
 * Prospectos porque son conjuntos de estatus distintos (ver spec
 * 2026-08-13-crm-clientes-y-modales-redesign-design.md).
 */
export const ESTATUS_COLORS = {
  activo:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  inactivo: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  suspendido:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
};

export const ESTATUS_LABELS = {
  activo: "Activo",
  inactivo: "Inactivo",
  suspendido: "Suspendido",
};

export default ESTATUS_LABELS;

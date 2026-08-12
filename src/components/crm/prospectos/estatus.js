/**
 * Estatus de un prospecto: colores de badge y etiquetas legibles.
 * Compartido entre ProspectoListaCompacta y ProspectoDetallePanel para no
 * duplicar el mapeo en dos archivos (antes vivía solo dentro de
 * ProspectosView.jsx).
 */
export const ESTATUS_COLORS = {
  nuevo: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  contactado:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  en_seguimiento:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  calificado:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  descartado: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

export const ESTATUS_LABELS = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  en_seguimiento: "En seguimiento",
  calificado: "Calificado",
  descartado: "Descartado",
};

export default ESTATUS_LABELS;

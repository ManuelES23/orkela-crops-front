/**
 * Utilidades para formateo de fechas
 */

/**
 * Formatea una fecha al formato legible en español
 * @param {string|Date} dateValue - Fecha a formatear
 * @param {Object} options - Opciones de formateo
 * @param {boolean} options.includeTime - Incluir hora
 * @param {boolean} options.shortMonth - Usar mes abreviado
 * @returns {string} Fecha formateada
 */
export const formatDate = (dateValue, options = {}) => {
  if (!dateValue) return "-";

  const { includeTime = false, shortMonth = false } = options;

  try {
    // Normalizar el valor de fecha
    let date;
    if (typeof dateValue === "string") {
      // Manejar formato "YYYY-MM-DD HH:mm:ss" (Laravel) o ISO
      date = new Date(dateValue.replace(" ", "T"));
    } else if (dateValue instanceof Date) {
      date = dateValue;
    } else {
      return "-";
    }

    if (isNaN(date.getTime())) return "-";

    const formatOptions = {
      day: "2-digit",
      month: shortMonth ? "short" : "long",
      year: "numeric",
      ...(includeTime && { hour: "2-digit", minute: "2-digit" }),
    };

    return date.toLocaleDateString("es-MX", formatOptions);
  } catch (e) {
    console.warn("Error formateando fecha:", dateValue, e);
    return "-";
  }
};

/**
 * Formatea fecha en formato corto DD/MM/YYYY
 * @param {string|Date} dateValue - Fecha a formatear
 * @returns {string} Fecha en formato DD/MM/YYYY
 */
export const formatDateShort = (dateValue) => {
  if (!dateValue) return "-";

  try {
    let date;
    if (typeof dateValue === "string") {
      date = new Date(dateValue.replace(" ", "T"));
    } else if (dateValue instanceof Date) {
      date = dateValue;
    } else {
      return "-";
    }

    if (isNaN(date.getTime())) return "-";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  } catch (e) {
    return "-";
  }
};

/**
 * Formatea fecha con hora
 * @param {string|Date} dateValue - Fecha a formatear
 * @returns {string} Fecha con hora formateada
 */
export const formatDateTime = (dateValue) => {
  return formatDate(dateValue, { includeTime: true });
};

/**
 * Convierte fecha a formato YYYY-MM-DD para inputs HTML
 * @param {string|Date} dateValue - Fecha a convertir
 * @returns {string} Fecha en formato YYYY-MM-DD
 */
export const formatDateForInput = (dateValue) => {
  if (!dateValue) return "";

  // Si ya es string en formato correcto (YYYY-MM-DD)
  if (typeof dateValue === "string" && dateValue.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateValue;
  }

  // Si es string con fecha y hora (ISO con T o con espacio)
  if (
    typeof dateValue === "string" &&
    (dateValue.includes("T") || dateValue.includes(" "))
  ) {
    return dateValue.split(/[T ]/)[0];
  }

  // Si es objeto Date o string parseable
  try {
    const date = new Date(dateValue);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0];
    }
  } catch (e) {
    console.warn("Error parseando fecha:", dateValue);
  }

  return "";
};

/**
 * Calcula la diferencia relativa de tiempo (hace X días/meses/años)
 * @param {string|Date} dateValue - Fecha a comparar
 * @returns {string} Texto relativo
 */
export const formatRelativeTime = (dateValue) => {
  if (!dateValue) return "-";

  try {
    let date;
    if (typeof dateValue === "string") {
      date = new Date(dateValue.replace(" ", "T"));
    } else {
      date = dateValue;
    }

    if (isNaN(date.getTime())) return "-";

    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Hoy";
    if (diffDays === 1) return "Ayer";
    if (diffDays < 7) return `Hace ${diffDays} días`;
    if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semana(s)`;
    if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)} mes(es)`;
    return `Hace ${Math.floor(diffDays / 365)} año(s)`;
  } catch (e) {
    return "-";
  }
};

/**
 * Índice central de hooks
 * Re-exporta todos los hooks organizados por categoría
 */

// Hooks del sistema (globales)
export * from "./sistema";

// Hooks de administración
export * from "./admin";

// Hooks de workspace
export * from "./workspace";

// Hooks de Grupo Espléndido (RH)
export * from "./grupoesplendido";

// Re-exportar useAlert desde el contexto para compatibilidad
export { useAlert } from "../contexts/AlertContext";

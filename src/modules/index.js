/**
 * Índice General de Módulos
 *
 * Este archivo centraliza las exportaciones de todos los módulos de la aplicación.
 * Organización: Empresa → Aplicación → Módulo → Submódulo
 *
 * Sistema Híbrido:
 * - Las vistas genéricas se generan automáticamente desde el backend
 * - Las implementaciones personalizadas se registran en ModuleLoader.jsx
 */

// Exportar todas las empresas
export * from "./splendidfarms";
export * from "./splendidbyporvenir";

// Lista de empresas disponibles (metadata)
export const ENTERPRISES = [
  {
    slug: "splendidfarms",
    name: "Splendid Farms",
    description: "Empresa agrícola y administrativa",
    color: "#10B981",
  },
  {
    slug: "splendidbyporvenir",
    name: "Splendid by Porvenir",
    description: "Empresa de exportación y ventas de fruta",
    color: "#3B82F6",
  },
];

/**
 * NOTA SOBRE CARGA DE MÓDULOS:
 *
 * Este archivo ya NO necesita funciones helper para cargar módulos.
 * El sistema híbrido en ModuleLoader.jsx se encarga de:
 *
 * 1. Consultar el backend para obtener módulos/submódulos
 * 2. Buscar implementaciones personalizadas en REGISTERED_MODULES
 * 3. Usar vistas genéricas automáticas si no hay implementación personalizada
 *
 * Para agregar una implementación personalizada:
 * - Crear carpeta: modules/{empresa}/{aplicacion}/{modulo}/
 * - Crear componente: {Modulo}View.jsx
 * - Registrar en: ModuleLoader.jsx → REGISTERED_MODULES
 */

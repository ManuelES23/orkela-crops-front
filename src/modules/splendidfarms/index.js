/**
 * Empresa: Splendid Farms
 *
 * Empresa agrícola especializada en cultivos
 */

// Aplicaciones disponibles
export * from "./agricultural";
export * from "./administration";
export * from "./accounting";

// Metadata de la empresa
export const enterpriseMetadata = {
  slug: "splendidfarms",
  name: "Splendid Farms",
  description: "Empresa agrícola especializada en cultivos",
  color: "#10B981",
  applications: [
    {
      slug: "agricultural",
      name: "Gestión Agrícola",
      icon: "🌱",
    },
    {
      slug: "administration",
      name: "Administración",
      icon: "📋",
    },
    {
      slug: "accounting",
      name: "Contabilidad",
      icon: "💰",
    },
  ],
};

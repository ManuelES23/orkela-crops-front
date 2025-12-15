/**
 * Empresa: Splendid by Porvenir
 *
 * Empresa de exportación y ventas de fruta
 */

// Aplicaciones disponibles
export * from "./sales";
export * from "./exports";
export * from "./purchases";

// Metadata de la empresa
export const enterpriseMetadata = {
  slug: "splendidbyporvenir",
  name: "Splendid by Porvenir",
  description: "Empresa de exportación y ventas de fruta",
  color: "#3B82F6",
  applications: [
    {
      slug: "sales",
      name: "Ventas",
      icon: "🛒",
    },
    {
      slug: "exports",
      name: "Exportaciones",
      icon: "🚢",
    },
    {
      slug: "purchases",
      name: "Compras",
      icon: "🍎",
    },
  ],
};

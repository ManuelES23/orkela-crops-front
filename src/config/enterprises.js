// Configuración de empresas y aplicaciones
export const ENTERPRISES = {
  SPLENDIDFARMS: {
    id: "splendidfarms",
    name: "Splendid Farms",
    description: "Empresa agrícola",
    color: "#10B981", // Verde
    applications: {
      AGRICULTURAL: {
        id: "agricultural",
        name: "Gestión Agrícola",
        description: "Manejo de cultivos, siembras y cosechas",
        icon: "🌱",
        path: "/splendidfarms/agricultural",
      },
      ADMINISTRATION: {
        id: "administration",
        name: "Administración",
        description: "Gestión administrativa general",
        icon: "📋",
        path: "/splendidfarms/administration",
      },
      ACCOUNTING: {
        id: "accounting",
        name: "Contabilidad",
        description: "Gestión contable y financiera",
        icon: "💰",
        path: "/splendidfarms/accounting",
      },
    },
  },
  SPLENDIDBYPORVENIR: {
    id: "splendidbyporvenir",
    name: "Splendid by Porvenir",
    description: "Empresa de exportación y ventas",
    color: "#3B82F6", // Azul
    applications: {
      SALES: {
        id: "sales",
        name: "Ventas",
        description: "Gestión de ventas y clientes",
        icon: "🛒",
        path: "/splendidbyporvenir/sales",
      },
      EXPORTS: {
        id: "exports",
        name: "Exportaciones",
        description: "Manejo de exportaciones",
        icon: "🚢",
        path: "/splendidbyporvenir/exports",
      },
      PURCHASES: {
        id: "purchases",
        name: "Compras",
        description: "Gestión de compras de fruta",
        icon: "🍎",
        path: "/splendidbyporvenir/purchases",
      },
    },
  },
};

// Funciones de utilidad
export const getEnterpriseById = (id) => {
  return Object.values(ENTERPRISES).find((enterprise) => enterprise.id === id);
};

export const getApplicationById = (enterpriseId, applicationId) => {
  const enterprise = getEnterpriseById(enterpriseId);
  return enterprise?.applications[applicationId.toUpperCase()];
};

export const getAllEnterprises = () => {
  return Object.values(ENTERPRISES);
};

export const getEnterpriseApplications = (enterpriseId) => {
  const enterprise = getEnterpriseById(enterpriseId);
  return enterprise ? Object.values(enterprise.applications) : [];
};

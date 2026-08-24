import { useWorkspace } from "../../contexts/WorkspaceContext";
import { getCurrentEnterpriseSlug } from "../../services/api";

/**
 * Hook utilitario que proporciona el contexto dinámico de inventario
 * según la empresa actual del workspace. Permite reutilizar los mismos
 * hooks de inventario para múltiples empresas.
 */
export const useInventoryContext = () => {
  const { enterprise } = useWorkspace();
  const slug = enterprise?.slug || getCurrentEnterpriseSlug();

  return {
    enterpriseSlug: slug,
    getBaseUrl: (moduleSlug, resourcePath) =>
      `/${slug}/inventario/${moduleSlug}/${resourcePath}`,
    getContextHeaders: (moduleSlug, submoduleSlug) => ({
      "X-Enterprise-Slug": slug,
      "X-Application-Slug": "inventario",
      "X-Module-Slug": moduleSlug,
      "X-Submodule-Slug": submoduleSlug,
    }),
    getChannelConfig: (moduleSlug) => ({
      enterprise: slug,
      application: "inventario",
      module: moduleSlug,
    }),
  };
};

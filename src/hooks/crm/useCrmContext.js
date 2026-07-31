import { useWorkspace } from "../../contexts/WorkspaceContext";

/**
 * useCrmContext
 * Contexto dinámico del CRM basado en la empresa activa del workspace.
 * Genera URLs base, headers de auditoría y config de canal en tiempo real.
 */
export const useCrmContext = () => {
  const { enterprise } = useWorkspace();
  const slug = enterprise?.slug || "grupoesplendido";

  return {
    enterpriseSlug: slug,
    enterpriseId: enterprise?.id,
    /**
     * Nota: Todas las rutas del CRM viven bajo /api/crm/*, no bajo /{empresa}/crm.
     * El backend filtra por empresa vía cabeceras (FiltraPorEmpresa trait).
     */
    getBaseUrl: (resourcePath) => `/crm/${resourcePath}`,
    getContextHeaders: (moduleSlug, submoduleSlug) => ({
      "X-Enterprise-Slug": slug,
      "X-Enterprise-Id": enterprise?.id,
      "X-Application-Slug": "crm",
      "X-Module-Slug": moduleSlug,
      "X-Submodule-Slug": submoduleSlug,
    }),
    getChannelConfig: (moduleSlug) => ({
      enterprise: slug,
      application: "crm",
      module: moduleSlug,
    }),
  };
};

export default useCrmContext;

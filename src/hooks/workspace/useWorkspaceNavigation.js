import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";

/**
 * Hook personalizado para sincronizar el workspace con las rutas URL
 * Gestiona la navegación jerárquica: /:enterprise/:application/:module?/:submodule?
 */
export const useWorkspaceNavigation = () => {
  const navigate = useNavigate();
  const { enterpriseSlug, applicationSlug, moduleSlug, submoduleSlug } =
    useParams();
  const {
    enterprise,
    application,
    workspace,
    setEnterprise,
    setApplication,
    setModule,
    setSubmodule,
    enterpriseHierarchy,
    userPermissions,
  } = useWorkspace();

  // Sincronizar URL → Workspace (cuando cambia la URL)
  useEffect(() => {
    if (!enterpriseHierarchy || !userPermissions) return;

    // Si hay enterprise slug en la URL pero no coincide con el workspace actual
    if (enterpriseSlug && enterprise?.slug !== enterpriseSlug) {
      const enterpriseFromUrl = userPermissions.enterprises?.find(
        (e) => e.slug === enterpriseSlug && e.is_active
      );
      if (enterpriseFromUrl) {
        setEnterprise(enterpriseFromUrl);
      }
    }

    // Si hay application slug en la URL
    if (
      applicationSlug &&
      enterpriseHierarchy &&
      application?.slug !== applicationSlug
    ) {
      const applicationFromUrl = enterpriseHierarchy.applications?.find(
        (a) => a.slug === applicationSlug
      );
      if (applicationFromUrl) {
        setApplication(applicationFromUrl);
      }
    }

    // Si hay module slug en la URL
    if (moduleSlug && application?.modules) {
      const moduleFromUrl = application.modules.find(
        (m) => m.slug === moduleSlug
      );
      if (moduleFromUrl && workspace.module?.slug !== moduleSlug) {
        setModule(moduleFromUrl);
      }
    } else if (!moduleSlug && workspace.module) {
      // Si no hay module en URL pero sí en workspace, limpiar
      setModule(null);
    }

    // Si hay submodule slug en la URL
    if (submoduleSlug && workspace.module?.submodules) {
      const submoduleFromUrl = workspace.module.submodules.find(
        (s) => s.slug === submoduleSlug
      );
      if (submoduleFromUrl && workspace.submodule?.slug !== submoduleSlug) {
        setSubmodule(submoduleFromUrl);
      }
    } else if (!submoduleSlug && workspace.submodule) {
      // Si no hay submodule en URL pero sí en workspace, limpiar
      setSubmodule(null);
    }
  }, [
    enterpriseSlug,
    applicationSlug,
    moduleSlug,
    submoduleSlug,
    enterpriseHierarchy,
    userPermissions,
  ]);

  // Función para navegar a una ruta del workspace
  const navigateToWorkspace = (options = {}) => {
    const {
      enterprise: targetEnterprise,
      application: targetApplication,
      module: targetModule,
      submodule: targetSubmodule,
    } = options;

    const ent = targetEnterprise || enterprise;
    const app = targetApplication || application;
    const mod = targetModule;
    const sub = targetSubmodule;

    if (!ent || !app) {
      console.warn("Enterprise and Application are required for navigation");
      return;
    }

    let path = `/${ent.slug}/${app.slug}`;

    if (mod) {
      path += `/${mod.slug}`;
      if (sub) {
        path += `/${sub.slug}`;
      }
    }

    console.log("Navigating to:", path);
    navigate(path);
  };

  return {
    navigateToWorkspace,
    currentPath: {
      enterpriseSlug,
      applicationSlug,
      moduleSlug,
      submoduleSlug,
    },
  };
};

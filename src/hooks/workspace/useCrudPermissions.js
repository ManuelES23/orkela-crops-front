import { useMemo, useCallback } from "react";
import { useWorkspace } from "../../contexts/WorkspaceContext";

const ACTION_ALIASES = {
  view: ["view", "read", "ver"],
  create: ["create", "crear"],
  edit: ["edit", "update", "editar"],
  delete: ["delete", "remove", "eliminar"],
};

const toNormalized = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

export const useCrudPermissions = (options = {}) => {
  const { submoduleId: explicitSubmoduleId, strict = false } = options;
  const { submodule, userPermissions, permissionsLoading } = useWorkspace();

  const targetSubmoduleId = explicitSubmoduleId || submodule?.id;

  const grantedSlugs = useMemo(() => {
    if (!targetSubmoduleId || !userPermissions?.submodulePermissions) {
      return new Set();
    }

    return new Set(
      userPermissions.submodulePermissions
        .filter(
          (permission) =>
            Number(permission.submoduleId) === Number(targetSubmoduleId) &&
            permission.isGranted,
        )
        .map((permission) => toNormalized(permission.permissionType?.slug)),
    );
  }, [targetSubmoduleId, userPermissions]);

  const isSubmoduleActive = useMemo(() => {
    if (!targetSubmoduleId || !userPermissions?.submodules) {
      return true;
    }

    const access = userPermissions.submodules.find(
      (item) => Number(item.id) === Number(targetSubmoduleId),
    );

    return !!access?.isActive;
  }, [targetSubmoduleId, userPermissions]);

  const hasPermission = useCallback(
    (slugOrList) => {
      if (!targetSubmoduleId) return true;
      if (permissionsLoading) return true;
      if (!isSubmoduleActive) return false;

      const candidates = Array.isArray(slugOrList) ? slugOrList : [slugOrList];
      const normalized = candidates.map(toNormalized).filter(Boolean);

      if (normalized.length === 0) return false;

      if (grantedSlugs.size === 0) {
        return !strict;
      }

      return normalized.some((slug) => grantedSlugs.has(slug));
    },
    [
      targetSubmoduleId,
      permissionsLoading,
      isSubmoduleActive,
      grantedSlugs,
      strict,
    ],
  );

  const canView = hasPermission(ACTION_ALIASES.view);
  const canCreate = hasPermission(ACTION_ALIASES.create);
  const canEdit = hasPermission(ACTION_ALIASES.edit);
  const canDelete = hasPermission(ACTION_ALIASES.delete);

  return {
    canView,
    canCreate,
    canEdit,
    canDelete,
    hasPermission,
  };
};

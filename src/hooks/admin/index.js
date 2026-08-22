/**
 * Hooks de Administración
 * Hooks para gestión de empresas, aplicaciones, módulos, usuarios y permisos
 */

export { useEnterprises, useEnterprise } from "./useEnterprises";
export {
  useApplications,
  useEnterpriseApplications,
  useApplication,
} from "./useApplications";
export { useModules } from "./useModules";
export { useSubmodules } from "./useSubmodules";
export { useUsers, useUser } from "./useUsers";
export { useUserPermissions } from "./useUserPermissions";
export { useHierarchicalPermissions } from "./useHierarchicalPermissions";
export { useSettings } from "./useSettings";
export { useAdminSchedules } from "./useAdminSchedules";
export { useApprovalProcesses } from "./useApprovalProcesses";
export { useEntityAccess } from "./useEntityAccess";

/**
 * Índice de modales especializados del sistema
 * Cada modal está diseñado para una funcionalidad específica
 */

// Modales de Usuarios
export { default as UserFormModal } from "./UserFormModal";
export { default as UserPermissionsModal } from "./UserPermissionsModal";
export { default as UserHierarchicalPermissionsModal } from "./UserHierarchicalPermissionsModal";

// Modales de Empresas
export { default as EnterpriseFormModal } from "./EnterpriseFormModal";

// Modales de Aplicaciones
export { default as ApplicationFormModal } from "./ApplicationFormModal";

// Modales de Módulos
export { default as ModuleFormModal } from "./ModuleFormModal";

// Modales de Submódulos
export { default as SubmoduleFormModal } from "./SubmoduleFormModal";

// Modal de confirmación
export { default as ConfirmModal } from "./ConfirmModal";

// Modal base (para casos generales)
export { default as BaseModal } from "../Modal";

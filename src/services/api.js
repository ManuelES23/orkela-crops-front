import { API_URL, STORAGE_KEYS } from "../config/api.config";
import { toSnakeCase, toCamelCase } from "../utils/caseConverter";

const WORKSPACE_STORAGE_KEY = "sentinel_workspace";

// Función para obtener el token del localStorage
const getAuthToken = () => {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

// Evita disparar el evento de sesión expirada más de una vez por caída de
// sesión (varias peticiones en vuelo pueden recibir 401 casi simultáneamente).
// Se reabre en cuanto se guarda un token nuevo (login o refresh).
let sessionExpiredNotified = false;

// Función para guardar el token en localStorage
export const setAuthToken = (token) => {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  sessionExpiredNotified = false;
};

// Función para eliminar el token
export const removeAuthToken = () => {
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_APPLICATION);
};

export const getCurrentEnterpriseSlug = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed === "string") return parsed;
      if (parsed?.slug) return parsed.slug;
    }

    const workspaceRaw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (workspaceRaw) {
      const workspace = JSON.parse(workspaceRaw);
      if (workspace?.enterprise?.slug) return workspace.enterprise.slug;
    }

    return "splendidfarms";
  } catch {
    return "splendidfarms";
  }
};

const getOrganizationBasePath = () =>
  `/${getCurrentEnterpriseSlug()}/administration/organizacion`;

const getOrganizationContextHeaders = (submoduleSlug = "organizacion") => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "organizacion",
  "X-Submodule-Slug": submoduleSlug,
});

// Función base para hacer peticiones (exportada para uso en hooks específicos)
export const fetchAPI = async (endpoint, options = {}) => {
  const token = getAuthToken();

  // Debug: verificar si hay token
  if (!token) {
    console.warn(`[API] No hay token para petición a: ${endpoint}`);
  }

  // Convertir el body a snake_case si existe y no es FormData
  let body = options.body;
  const isFormData = body instanceof FormData;

  if (body && typeof body === "string") {
    try {
      const parsedBody = JSON.parse(body);
      body = JSON.stringify(toSnakeCase(parsedBody));
    } catch {
      // Si no es JSON válido, dejar como está
    }
  }

  // Preparar headers
  const headers = {
    Accept: "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  // Solo agregar Content-Type si no es FormData (el navegador lo maneja automáticamente)
  if (
    !isFormData &&
    !Object.prototype.hasOwnProperty.call(options.headers || {}, "Content-Type")
  ) {
    headers["Content-Type"] = "application/json";
  }

  const config = {
    ...options,
    ...(body && { body }),
    headers,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    // Si el token es inválido o expiró
    if (response.status === 401) {
      const isLogoutCall = endpoint.includes("/auth/logout");

      // No loguear 401 en logout - es esperado si el token ya expiró
      if (!isLogoutCall) {
        console.warn(`[API] 401 en ${endpoint}:`, data.message);
      }

      // Sanctum solo devuelve 401 para "no autenticado" (nunca para "sin
      // permiso" — eso es 403), así que cualquier 401 real significa que el
      // token murió. Antes solo /auth/user disparaba la recuperación y el
      // resto (jerarquía, permisos, notificaciones, aprobaciones...) se
      // tragaba el error en silencio, dejando la UI con datos viejos o
      // incompletos sin avisar. Un solo evento global —con guarda para no
      // duplicarlo si varias peticiones fallan casi al mismo tiempo— deja
      // que AuthContext limpie su estado y redirija con aviso, sin importar
      // qué endpoint haya sido el primero en notar la sesión muerta.
      if (!isLogoutCall && !sessionExpiredNotified) {
        sessionExpiredNotified = true;
        removeAuthToken();
        sessionStorage.clear();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("sentinel:session-expired"));
        }
      }

      // Se marca con status=401 para que quien atrape este error (aquí abajo
      // y en cada hook que envuelve fetchAPI con su propio try/catch) pueda
      // reconocer "sesión muerta, ya se avisó" en vez de tratarlo como un
      // fallo de negocio nuevo que hay que investigar.
      const sessionError = new Error(
        data.message || "Sesión expirada. Inicia sesión nuevamente.",
      );
      sessionError.status = 401;
      throw sessionError;
    }

    if (!response.ok) {
      throw new Error(data.message || "Error en la petición");
    }

    // Convertir respuesta de snake_case a camelCase
    return toCamelCase(data);
  } catch (error) {
    // Un 401 ya se reportó arriba (console.warn + el aviso de sesión
    // expirada al usuario) — loguearlo de nuevo aquí como "Error en API"
    // solo duplica ruido en la consola sin aportar nada nuevo. Un fallo de
    // /auth/logout que NO sea por token expirado (network error, 500...)
    // sigue logueándose normal, como antes.
    if (error.status !== 401) {
      console.error("Error en API:", error);
    }
    if (error.message === "Failed to fetch") {
      throw new Error(
        "No se puede conectar con el servidor. Verifica que el backend esté corriendo.",
      );
    }
    throw error;
  }
};

// ============= AUTH =============
export const authAPI = {
  login: async (email, password) => {
    const data = await fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (data.token) {
      setAuthToken(data.token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
    }

    return data;
  },

  logout: async () => {
    try {
      await fetchAPI("/auth/logout", { method: "POST" });
    } finally {
      removeAuthToken();
    }
  },

  me: async () => {
    return fetchAPI("/auth/user");
  },
};

// ============= ENTERPRISES =============
export const enterprisesAPI = {
  getAll: async () => {
    return fetchAPI("/enterprises");
  },

  getById: async (id) => {
    return fetchAPI(`/enterprises/${id}`);
  },

  getLogoData: async (id) => {
    return fetchAPI(`/enterprises/${id}/logo-data`);
  },

  getBySlug: async (slug) => {
    return fetchAPI(`/enterprises/${slug}`);
  },

  getApplications: async (enterpriseId) => {
    return fetchAPI(`/enterprises/${enterpriseId}/applications`);
  },

  create: async (formData) => {
    return fetchAPI("/enterprises", {
      method: "POST",
      headers: {}, // Let browser set Content-Type for FormData
      body: formData,
    });
  },

  update: async (id, formData) => {
    return fetchAPI(`/enterprises/${id}`, {
      method: "POST", // Laravel uses POST with _method=PUT for file uploads
      headers: {}, // Let browser set Content-Type for FormData
      body: formData,
    });
  },

  delete: async (id) => {
    return fetchAPI(`/enterprises/${id}`, {
      method: "DELETE",
    });
  },

  provisionSuite: async (id) => {
    return fetchAPI(`/enterprises/${id}/provision-suite`, {
      method: "POST",
    });
  },
};

// ============= APPLICATIONS =============
export const applicationsAPI = {
  getAll: async () => {
    return fetchAPI("/applications?include=enterprise,modules");
  },

  getById: async (id) => {
    return fetchAPI(`/applications/${id}`);
  },

  getBySlug: async (enterpriseSlug, appSlug) => {
    return fetchAPI(`/enterprises/${enterpriseSlug}/applications/${appSlug}`);
  },

  create: async (applicationData) => {
    return fetchAPI("/applications", {
      method: "POST",
      body: JSON.stringify(applicationData),
    });
  },

  update: async (id, applicationData) => {
    return fetchAPI(`/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify(applicationData),
    });
  },

  delete: async (id) => {
    return fetchAPI(`/applications/${id}`, {
      method: "DELETE",
    });
  },

  getModules: async (applicationId) => {
    return fetchAPI(`/applications/${applicationId}/modules`);
  },
};

// ============= MODULES =============
export const modulesAPI = {
  getAll: async (applicationId = null) => {
    const params = new URLSearchParams();
    if (applicationId) {
      params.append("application_id", applicationId);
    }
    params.append("include", "application.enterprise,submodules");
    const query = params.toString() ? `?${params.toString()}` : "";
    return fetchAPI(`/modules${query}`);
  },

  getById: async (id) => {
    return fetchAPI(`/modules/${id}`);
  },

  create: async (moduleData) => {
    return fetchAPI("/modules", {
      method: "POST",
      body: JSON.stringify(moduleData),
    });
  },

  update: async (id, moduleData) => {
    return fetchAPI(`/modules/${id}`, {
      method: "PUT",
      body: JSON.stringify(moduleData),
    });
  },

  delete: async (id) => {
    return fetchAPI(`/modules/${id}`, {
      method: "DELETE",
    });
  },

  reorder: async (modules) => {
    return fetchAPI("/modules/reorder", {
      method: "POST",
      body: JSON.stringify({ modules }),
    });
  },

  getSubmodules: async (moduleId) => {
    return fetchAPI(`/modules/${moduleId}/submodules`);
  },
};

// ============= SUBMODULES =============
export const submodulesAPI = {
  getAll: async (moduleId = null, applicationId = null) => {
    const params = new URLSearchParams();
    if (moduleId) params.append("module_id", moduleId);
    if (applicationId) params.append("application_id", applicationId);
    params.append("include", "module.application.enterprise");
    const query = params.toString() ? `?${params.toString()}` : "";
    return fetchAPI(`/submodules${query}`);
  },

  getById: async (id) => {
    return fetchAPI(`/submodules/${id}`);
  },

  create: async (submoduleData) => {
    return fetchAPI("/submodules", {
      method: "POST",
      body: JSON.stringify(submoduleData),
    });
  },

  update: async (id, submoduleData) => {
    return fetchAPI(`/submodules/${id}`, {
      method: "PUT",
      body: JSON.stringify(submoduleData),
    });
  },

  delete: async (id) => {
    return fetchAPI(`/submodules/${id}`, {
      method: "DELETE",
    });
  },

  reorder: async (submodules) => {
    return fetchAPI("/submodules/reorder", {
      method: "POST",
      body: JSON.stringify({ submodules }),
    });
  },
};

// ============= USER PERMISSIONS =============
export const userPermissionsAPI = {
  getAll: async (userId) => {
    return fetchAPI(`/users/${userId}/permissions`);
  },

  getAvailable: async (userId) => {
    return fetchAPI(`/users/${userId}/permissions/available`);
  },

  assignBulk: async (userId, permissions) => {
    return fetchAPI(`/users/${userId}/permissions/bulk`, {
      method: "POST",
      body: JSON.stringify(permissions),
    });
  },

  assignModule: async (
    userId,
    moduleId,
    permissions,
    isActive = true,
    expiresAt = null,
  ) => {
    return fetchAPI(`/users/${userId}/permissions/module`, {
      method: "POST",
      body: JSON.stringify({
        module_id: moduleId,
        permissions,
        is_active: isActive,
        expires_at: expiresAt,
      }),
    });
  },

  assignSubmodule: async (
    userId,
    submoduleId,
    permissions,
    isActive = true,
    expiresAt = null,
  ) => {
    return fetchAPI(`/users/${userId}/permissions/submodule`, {
      method: "POST",
      body: JSON.stringify({
        submodule_id: submoduleId,
        permissions,
        is_active: isActive,
        expires_at: expiresAt,
      }),
    });
  },

  revokeModule: async (userId, moduleId) => {
    return fetchAPI(`/users/${userId}/permissions/module/${moduleId}`, {
      method: "DELETE",
    });
  },

  revokeSubmodule: async (userId, submoduleId) => {
    return fetchAPI(`/users/${userId}/permissions/submodule/${submoduleId}`, {
      method: "DELETE",
    });
  },
};

// ============= HIERARCHICAL PERMISSIONS =============
// Sistema de permisos: Usuario → Empresa → Aplicación → Módulo → Submódulo → Permisos
export const hierarchicalPermissionsAPI = {
  withRequestOptions: (body, requestOptions = {}) => ({
    ...(requestOptions || {}),
    body: JSON.stringify(body),
  }),

  // Obtener todos los permisos jerárquicos de un usuario
  getUserPermissions: async (userId) => {
    return fetchAPI(`/users/${userId}/hierarchical-permissions`);
  },

  // Obtener jerarquía completa de una empresa (aplicaciones → módulos → submódulos → tipos de permisos)
  getEnterpriseHierarchy: async (enterpriseId) => {
    return fetchAPI(`/enterprises/${enterpriseId}/hierarchy`);
  },

  // Asignar/revocar acceso a empresa
  assignEnterpriseAccess: async (
    userId,
    enterpriseId,
    isActive = true,
    expiresAt = null,
    requestOptions = {},
  ) => {
    return fetchAPI(
      `/users/${userId}/hierarchical-permissions/enterprise`,
      hierarchicalPermissionsAPI.withRequestOptions(
        {
          enterprise_id: enterpriseId,
          is_active: isActive,
          expires_at: expiresAt,
        },
        {
          method: "POST",
          ...requestOptions,
        },
      ),
    );
  },

  // Asignar/revocar acceso a aplicación
  assignApplicationAccess: async (
    userId,
    applicationId,
    isActive = true,
    expiresAt = null,
    requestOptions = {},
  ) => {
    return fetchAPI(
      `/users/${userId}/hierarchical-permissions/application`,
      hierarchicalPermissionsAPI.withRequestOptions(
        {
          application_id: applicationId,
          is_active: isActive,
          expires_at: expiresAt,
        },
        {
          method: "POST",
          ...requestOptions,
        },
      ),
    );
  },

  // Asignar/revocar acceso a módulo
  assignModuleAccess: async (
    userId,
    moduleId,
    isActive = true,
    expiresAt = null,
    requestOptions = {},
  ) => {
    return fetchAPI(
      `/users/${userId}/hierarchical-permissions/module`,
      hierarchicalPermissionsAPI.withRequestOptions(
        {
          module_id: moduleId,
          is_active: isActive,
          expires_at: expiresAt,
        },
        {
          method: "POST",
          ...requestOptions,
        },
      ),
    );
  },

  // Asignar/revocar acceso a submódulo
  assignSubmoduleAccess: async (
    userId,
    submoduleId,
    isActive = true,
    expiresAt = null,
    requestOptions = {},
  ) => {
    return fetchAPI(
      `/users/${userId}/hierarchical-permissions/submodule`,
      hierarchicalPermissionsAPI.withRequestOptions(
        {
          submodule_id: submoduleId,
          is_active: isActive,
          expires_at: expiresAt,
        },
        {
          method: "POST",
          ...requestOptions,
        },
      ),
    );
  },

  // Asignar permiso específico de submódulo
  assignSubmodulePermission: async (
    userId,
    submoduleId,
    permissionTypeId,
    isGranted = true,
    requestOptions = {},
  ) => {
    return fetchAPI(
      `/users/${userId}/hierarchical-permissions/submodule-permission`,
      hierarchicalPermissionsAPI.withRequestOptions(
        {
          submodule_id: submoduleId,
          permission_type_id: permissionTypeId,
          is_granted: isGranted,
        },
        {
          method: "POST",
          ...requestOptions,
        },
      ),
    );
  },

  // Asignación masiva de permisos
  bulkAssignPermissions: async (userId, permissions, requestOptions = {}) => {
    return fetchAPI(
      `/users/${userId}/hierarchical-permissions/bulk`,
      hierarchicalPermissionsAPI.withRequestOptions(permissions, {
        method: "POST",
        ...requestOptions,
      }),
    );
  },

  // Obtener tipos de permisos de un submódulo
  getSubmodulePermissionTypes: async (submoduleId) => {
    return fetchAPI(`/submodules/${submoduleId}/permission-types`);
  },

  // Agregar tipo de permiso a un submódulo
  addPermissionType: async (submoduleId, permissionData) => {
    return fetchAPI(`/submodules/${submoduleId}/permission-types`, {
      method: "POST",
      body: JSON.stringify(permissionData),
    });
  },

  // Eliminar tipo de permiso de un submódulo
  removePermissionType: async (submoduleId, permissionTypeId) => {
    return fetchAPI(
      `/submodules/${submoduleId}/permission-types/${permissionTypeId}`,
      {
        method: "DELETE",
      },
    );
  },

  // Crear permisos CRUD por defecto para un submódulo
  createDefaultPermissions: async (submoduleId) => {
    return fetchAPI(`/submodules/${submoduleId}/permission-types/defaults`, {
      method: "POST",
    });
  },

  // Crear permisos CRUD por defecto para TODOS los submódulos que no los tengan
  createDefaultPermissionsForAll: async () => {
    return fetchAPI(`/submodules/permission-types/bulk-defaults`, {
      method: "POST",
    });
  },
};

// ============= USERS =============
export const usersAPI = {
  getAll: async () => {
    return fetchAPI("/users");
  },

  getById: async (id) => {
    return fetchAPI(`/users/${id}`);
  },

  create: async (userData) => {
    return fetchAPI("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  update: async (id, userData) => {
    return fetchAPI(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    });
  },

  delete: async (id) => {
    return fetchAPI(`/users/${id}`, {
      method: "DELETE",
    });
  },

  updatePassword: async (id, passwords) => {
    return fetchAPI(`/users/${id}/password`, {
      method: "PUT",
      body: JSON.stringify(passwords),
    });
  },

  getAvailableEmployees: async (enterpriseId = null) => {
    const params = enterpriseId ? `?enterpriseId=${enterpriseId}` : "";
    return fetchAPI(`/users-employees-available${params}`);
  },
};

export const settingsAPI = {
  getAll: async () => {
    return fetchAPI("/admin/settings");
  },

  // `settings`: [{ key, value }, ...]
  update: async (settings) => {
    return fetchAPI("/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ settings }),
    });
  },
};

// ============================================================
// APIs específicas de Splendid Farms - Organización
// ============================================================

export const organizationAPI = {
  // Sucursales
  branches: {
    getAll: () =>
      fetchAPI(`${getOrganizationBasePath()}/sucursales`, {
        headers: getOrganizationContextHeaders("sucursales"),
      }),
    getById: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/sucursales/${id}`, {
        headers: getOrganizationContextHeaders("sucursales"),
      }),
    create: (data) =>
      fetchAPI(`${getOrganizationBasePath()}/sucursales`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: getOrganizationContextHeaders("sucursales"),
      }),
    update: (id, data) =>
      fetchAPI(`${getOrganizationBasePath()}/sucursales/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: getOrganizationContextHeaders("sucursales"),
      }),
    delete: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/sucursales/${id}`, {
        method: "DELETE",
        headers: getOrganizationContextHeaders("sucursales"),
      }),
  },

  // Tipos de Entidades
  entityTypes: {
    getAll: () =>
      fetchAPI(`${getOrganizationBasePath()}/tipos-entidades`, {
        headers: getOrganizationContextHeaders("tipos-entidades"),
      }),
    getById: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/tipos-entidades/${id}`, {
        headers: getOrganizationContextHeaders("tipos-entidades"),
      }),
    create: (data) =>
      fetchAPI(`${getOrganizationBasePath()}/tipos-entidades`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: getOrganizationContextHeaders("tipos-entidades"),
      }),
    update: (id, data) =>
      fetchAPI(`${getOrganizationBasePath()}/tipos-entidades/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: getOrganizationContextHeaders("tipos-entidades"),
      }),
    delete: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/tipos-entidades/${id}`, {
        method: "DELETE",
        headers: getOrganizationContextHeaders("tipos-entidades"),
      }),
  },

  // Entidades
  entities: {
    getAll: (filters = {}) => {
      const params = new URLSearchParams();
      if (filters.branchId) params.append("branch_id", filters.branchId);
      if (filters.entityTypeId)
        params.append("entity_type_id", filters.entityTypeId);
      if (filters.activeOnly) params.append("active_only", "true");

      const query = params.toString() ? `?${params.toString()}` : "";
      return fetchAPI(`${getOrganizationBasePath()}/entidades${query}`, {
        headers: getOrganizationContextHeaders("entidades"),
      });
    },
    getExternalOptions: (filters = {}) => {
      const params = new URLSearchParams();
      if (filters.entityTypeId) {
        params.append("entity_type_id", filters.entityTypeId);
      }
      const query = params.toString() ? `?${params.toString()}` : "";
      return fetchAPI(
        `${getOrganizationBasePath()}/entidades/disponibles-externas${query}`,
        {
          headers: getOrganizationContextHeaders("entidades"),
        },
      );
    },
    getById: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/entidades/${id}`, {
        headers: getOrganizationContextHeaders("entidades"),
      }),
    create: (data) =>
      fetchAPI(`${getOrganizationBasePath()}/entidades`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: getOrganizationContextHeaders("entidades"),
      }),
    update: (id, data) =>
      fetchAPI(`${getOrganizationBasePath()}/entidades/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: getOrganizationContextHeaders("entidades"),
      }),
    delete: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/entidades/${id}`, {
        method: "DELETE",
        headers: getOrganizationContextHeaders("entidades"),
      }),
    /** Vincular entidad de otra empresa sin crear copia */
    link: (entityId, accessLevel = "write") =>
      fetchAPI(`${getOrganizationBasePath()}/entidades/vincular`, {
        method: "POST",
        body: JSON.stringify({ entityId, accessLevel }),
        headers: getOrganizationContextHeaders("entidades"),
      }),
    /** Eliminar vínculo de entidad externa */
    unlink: (entityId) =>
      fetchAPI(
        `${getOrganizationBasePath()}/entidades/${entityId}/desvincular`,
        {
          method: "DELETE",
          headers: getOrganizationContextHeaders("entidades"),
        },
      ),
  },

  // Áreas (catálogo)
  areas: {
    getAll: (filters = {}) => {
      const params = new URLSearchParams();
      if (filters.activeOnly) params.append("active_only", "true");

      const query = params.toString() ? `?${params.toString()}` : "";
      return fetchAPI(`${getOrganizationBasePath()}/areas${query}`);
    },
    getById: (id) => fetchAPI(`${getOrganizationBasePath()}/areas/${id}`),
    create: (data) =>
      fetchAPI(`${getOrganizationBasePath()}/areas`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id, data) =>
      fetchAPI(`${getOrganizationBasePath()}/areas/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id) =>
      fetchAPI(`${getOrganizationBasePath()}/areas/${id}`, {
        method: "DELETE",
      }),
    // Asignación a entidades
    assignToEntity: (areaId, data) =>
      fetchAPI(`${getOrganizationBasePath()}/areas/${areaId}/assign`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    unassignFromEntity: (areaId, entityId) =>
      fetchAPI(
        `${getOrganizationBasePath()}/areas/${areaId}/unassign/${entityId}`,
        {
          method: "DELETE",
        },
      ),
    updateAssignment: (areaId, entityId, data) =>
      fetchAPI(
        `${getOrganizationBasePath()}/areas/${areaId}/assignment/${entityId}`,
        {
          method: "PUT",
          body: JSON.stringify(data),
        },
      ),
    getByEntity: (entityId) =>
      fetchAPI(`${getOrganizationBasePath()}/entidades/${entityId}/areas`),
  },
};

// API de Perfil del usuario
export const profileAPI = {
  // Obtener perfil completo
  get: () => fetchAPI("/profile"),

  // Actualizar perfil (con FormData para foto)
  update: (data) => {
    if (data instanceof FormData) {
      return fetchAPI("/profile", {
        method: "POST",
        body: data,
      });
    }
    return fetchAPI("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // Cambiar contraseña
  changePassword: (data) =>
    fetchAPI("/profile/password", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // Solicitar vacaciones
  requestVacation: (data) =>
    fetchAPI("/profile/vacation-request", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Cancelar solicitud de vacaciones
  cancelVacationRequest: (requestId) =>
    fetchAPI(`/profile/vacation-request/${requestId}`, {
      method: "DELETE",
    }),

  // Historial de vacaciones
  getVacationHistory: () => fetchAPI("/profile/vacation-history"),

  // Notificaciones
  getNotifications: () => fetchAPI("/profile/notifications"),
  markNotificationRead: (notificationId) =>
    fetchAPI(`/profile/notifications/${notificationId}/read`, {
      method: "POST",
    }),
  markAllNotificationsRead: () =>
    fetchAPI("/profile/notifications/read-all", {
      method: "POST",
    }),
};

// Exportar todo junto
export default {
  auth: authAPI,
  enterprises: enterprisesAPI,
  applications: applicationsAPI,
  modules: modulesAPI,
  submodules: submodulesAPI,
  users: usersAPI,
  userPermissions: userPermissionsAPI,
  hierarchicalPermissions: hierarchicalPermissionsAPI,
  organization: organizationAPI,
  profile: profileAPI,
};

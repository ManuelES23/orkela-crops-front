import { API_URL, STORAGE_KEYS } from "../config/api.config";
import { toSnakeCase } from "../utils/caseConverter";

// Función para obtener el token del localStorage
const getAuthToken = () => {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

// Función para guardar el token en localStorage
export const setAuthToken = (token) => {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
};

// Función para eliminar el token
export const removeAuthToken = () => {
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_APPLICATION);
};

// Función base para hacer peticiones
const fetchAPI = async (endpoint, options = {}) => {
  const token = getAuthToken();

  // Convertir el body a snake_case si existe
  let body = options.body;
  if (body && typeof body === "string") {
    try {
      const parsedBody = JSON.parse(body);
      body = JSON.stringify(toSnakeCase(parsedBody));
    } catch (e) {
      // Si no es JSON válido, dejar como está
    }
  }

  const config = {
    ...options,
    ...(body && { body }),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);

    // Si el token es inválido, limpiar y redirigir al login
    if (response.status === 401) {
      removeAuthToken();
      window.location.href = "/login";
      throw new Error("No autorizado");
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Error en la petición");
    }

    return data;
  } catch (error) {
    console.error("Error en API:", error);
    if (error.message === "Failed to fetch") {
      throw new Error(
        "No se puede conectar con el servidor. Verifica que el backend esté corriendo."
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

  getBySlug: async (slug) => {
    return fetchAPI(`/enterprises/${slug}`);
  },

  getApplications: async (enterpriseId) => {
    return fetchAPI(`/enterprises/${enterpriseId}/applications`);
  },
};

// ============= APPLICATIONS =============
export const applicationsAPI = {
  getAll: async () => {
    return fetchAPI("/applications");
  },

  getById: async (id) => {
    return fetchAPI(`/applications/${id}`);
  },

  getBySlug: async (enterpriseSlug, appSlug) => {
    return fetchAPI(`/enterprises/${enterpriseSlug}/applications/${appSlug}`);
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
};

// Exportar todo junto
export default {
  auth: authAPI,
  enterprises: enterprisesAPI,
  applications: applicationsAPI,
  users: usersAPI,
};

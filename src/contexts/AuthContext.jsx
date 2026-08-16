import React, { createContext, useContext, useReducer, useEffect } from "react";
import { authAPI, setAuthToken, removeAuthToken } from "../services/api";
import { STORAGE_KEYS } from "../config/api.config";
import { clearCrewPackage } from "../services/fieldChecksDB";

// Contexto de autenticación
const AuthContext = createContext();

// Estados iniciales
const initialState = {
  user: null,
  isAuthenticated: false,
  currentEnterprise: null,
  currentApplication: null,
  permissions: {
    enterprises: [],
    applications: {},
  },
  loading: true,
};

// Reducer para manejar el estado
function authReducer(state, action) {
  switch (action.type) {
    case "LOGIN":
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        permissions: action.payload.permissions,
        loading: false,
      };
    case "LOGOUT":
      return {
        ...initialState,
        loading: false,
      };
    case "SET_ENTERPRISE":
      return {
        ...state,
        currentEnterprise: action.payload.enterprise,
        currentApplication: null, // Reset application when changing enterprise
      };
    case "SET_APPLICATION":
      return {
        ...state,
        currentApplication: action.payload.application,
      };
    case "SET_LOADING":
      return {
        ...state,
        loading: action.payload,
      };
    default:
      return state;
  }
}

// Provider del contexto
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Cargar usuario desde localStorage o API
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (!token) {
          // No hay token, no está autenticado
          dispatch({ type: "SET_LOADING", payload: false });
          return;
        }

        // Configurar el token antes de hacer la petición
        setAuthToken(token);

        const response = await authAPI.me();
        dispatch({
          type: "LOGIN",
          payload: {
            user: response.user,
            permissions: response.permissions || {
              enterprises: [],
              applications: {},
            },
          },
        });
      } catch (error) {
        console.error("Error loading user:", error);
        // Si el token no es válido, limpiarlo
        removeAuthToken();
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    loadUser();
  }, []);

  // Funciones para el contexto
  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      const userData = {
        user: response.user,
        permissions: response.permissions || {
          enterprises: [],
          applications: {},
        },
      };

      // Guardar también en localStorage para persistencia
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

      dispatch({
        type: "LOGIN",
        payload: userData,
      });

      return response;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      // 401 es esperado si el token ya expiró, no es un error real
      if (
        !error.message?.includes("Unauthenticated") &&
        !error.message?.includes("401")
      ) {
        console.error("Logout error:", error);
      }
    } finally {
      removeAuthToken();
      // Limpiar sessionStorage para que la cortina de bienvenida se muestre de nuevo
      sessionStorage.clear();
      // Limpiar el padrón de cuadrilla y embeddings cacheados del checador de campo
      // (IndexedDB) — en un dispositivo compartido, no deben sobrevivir el logout ni
      // quedar disponibles para que un usuario distinto sincronice checks pendientes
      // mal atribuidos. No debe bloquear el logout si falla (best-effort).
      try {
        await clearCrewPackage();
      } catch (error) {
        console.error("Error clearing crew package on logout:", error);
      }
      dispatch({ type: "LOGOUT" });
    }
  };

  const setCurrentEnterprise = (enterprise) => {
    dispatch({
      type: "SET_ENTERPRISE",
      payload: { enterprise },
    });
  };

  const setCurrentApplication = (application) => {
    dispatch({
      type: "SET_APPLICATION",
      payload: { application },
    });
  };

  // Verificar si el usuario tiene acceso a una empresa (por ID o slug)
  const hasEnterpriseAccess = (enterpriseIdOrSlug) => {
    console.log("hasEnterpriseAccess called with:", enterpriseIdOrSlug);
    console.log(
      "Current permissions.enterprises:",
      state.permissions.enterprises,
    );
    const hasAccess =
      state.permissions.enterprises.includes(enterpriseIdOrSlug);
    console.log("Result:", hasAccess);
    return hasAccess;
  };

  // Verificar si el usuario tiene acceso a una aplicación de una empresa
  const hasApplicationAccess = (enterpriseSlug, applicationSlug) => {
    const enterpriseApps = state.permissions.applications[enterpriseSlug] || [];
    return enterpriseApps.includes(applicationSlug);
  };

  const value = {
    ...state,
    login,
    logout,
    setCurrentEnterprise,
    setCurrentApplication,
    hasEnterpriseAccess,
    hasApplicationAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

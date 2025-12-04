# Estructura del Proyecto SENTINEL 3.0

## 📁 Estructura de Directorios

```
src/
├── assets/          # Recursos estáticos (imágenes, iconos)
├── components/      # Componentes reutilizables
├── config/          # Configuración de la aplicación
│   └── api.config.js       # Configuración de API y constantes
├── contexts/        # Context API de React
│   └── AuthContext.jsx     # Contexto de autenticación
├── hooks/           # Custom hooks de React
│   ├── index.js            # Exportaciones centralizadas
│   ├── useAuth.js          # Hook para autenticación
│   ├── useEnterprises.js   # Hook para empresas
│   ├── useApplications.js  # Hook para aplicaciones
│   └── useLocalStorage.js  # Hook para localStorage
├── services/        # Servicios y llamadas a API
│   └── api.js              # Cliente API centralizado
├── utils/           # Funciones utilitarias
│   └── caseConverter.js    # Conversión camelCase ↔ snake_case
├── views/           # Vistas/páginas de la aplicación
│   └── auth/               # Vistas de autenticación
├── main.jsx         # Punto de entrada
└── router.jsx       # Configuración de rutas
```

## 🔧 Configuración

### Variables de Entorno

Crear archivo `.env.local` en la raíz del proyecto:

```env
VITE_API_URL=http://sentinelapi.localhost/api
```

## 🎯 Servicios API

### Estructura del API Client

El cliente API está organizado en módulos:

```javascript
import api from "./services/api";

// Autenticación
await api.auth.login(email, password);
await api.auth.logout();
await api.auth.me();

// Empresas
await api.enterprises.getAll();
await api.enterprises.getById(id);
await api.enterprises.getApplications(enterpriseId);

// Aplicaciones
await api.applications.getAll();
await api.applications.getById(id);

// Usuarios
await api.users.getAll();
await api.users.create(userData);
await api.users.update(id, userData);
await api.users.delete(id);
```

### Características del Cliente API

- ✅ Conversión automática de camelCase a snake_case
- ✅ Manejo automático de tokens de autenticación
- ✅ Redirección automática en caso de token inválido (401)
- ✅ Manejo centralizado de errores
- ✅ Headers configurados automáticamente

## 🪝 Custom Hooks

### useAuth

Hook para acceder al contexto de autenticación:

```javascript
import { useAuth } from "./hooks";

function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth();

  // ...
}
```

### useEnterprises

Hook para obtener lista de empresas:

```javascript
import { useEnterprises } from "./hooks";

function EnterpriseList() {
  const { enterprises, loading, error, refetch } = useEnterprises();

  // ...
}
```

### useEnterprise

Hook para obtener una empresa específica:

```javascript
import { useEnterprise } from "./hooks";

function EnterpriseDetail({ id }) {
  const { enterprise, loading, error } = useEnterprise(id);

  // ...
}
```

### useEnterpriseApplications

Hook para obtener aplicaciones de una empresa:

```javascript
import { useEnterpriseApplications } from "./hooks";

function ApplicationList({ enterpriseId }) {
  const { applications, loading, error } =
    useEnterpriseApplications(enterpriseId);

  // ...
}
```

### useLocalStorage

Hook para manejar localStorage con estado reactivo:

```javascript
import { useLocalStorage } from "./hooks";

function MyComponent() {
  const [value, setValue] = useLocalStorage("key", "defaultValue");

  // Funciona como useState pero sincronizado con localStorage
}
```

## 🔄 Conversión de Casos

El sistema convierte automáticamente entre camelCase (JavaScript) y snake_case (API):

```javascript
// Frontend (JavaScript)
const userData = {
  firstName: "Juan",
  lastName: "Pérez",
  emailAddress: "juan@example.com",
};

// Se convierte automáticamente a snake_case para la API
// {
//   first_name: "Juan",
//   last_name: "Pérez",
//   email_address: "juan@example.com"
// }
```

## 📦 Manejo de Estado

### AuthContext

Gestiona el estado global de autenticación:

- `user`: Usuario actual
- `isAuthenticated`: Estado de autenticación
- `currentEnterprise`: Empresa seleccionada
- `currentApplication`: Aplicación seleccionada
- `permissions`: Permisos del usuario
- `loading`: Estado de carga

### Funciones disponibles:

- `login(email, password)`: Iniciar sesión
- `logout()`: Cerrar sesión
- `setCurrentEnterprise(enterprise)`: Seleccionar empresa
- `setCurrentApplication(application)`: Seleccionar aplicación
- `hasEnterpriseAccess(enterpriseId)`: Verificar acceso a empresa
- `hasApplicationAccess(enterpriseId, applicationId)`: Verificar acceso a aplicación

## 🎨 Componentes con Hooks

### Ejemplo: Componente con useEnterprises

```javascript
import React from "react";
import { useAuth, useEnterprises } from "../../hooks";

function SelectEnterprise() {
  const { user, setCurrentEnterprise } = useAuth();
  const { enterprises, loading, error } = useEnterprises();

  if (loading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {enterprises.map((enterprise) => (
        <div
          key={enterprise.id}
          onClick={() => setCurrentEnterprise(enterprise)}
        >
          {enterprise.name}
        </div>
      ))}
    </div>
  );
}
```

## 🔐 Autenticación

### Flujo de Autenticación

1. Usuario ingresa credenciales
2. `authAPI.login()` envía petición al backend
3. Backend devuelve token y datos del usuario
4. Token se guarda en localStorage
5. Token se incluye automáticamente en todas las peticiones subsecuentes
6. Si token es inválido (401), se limpia automáticamente y redirige a login

### Storage Keys

```javascript
STORAGE_KEYS = {
  AUTH_TOKEN: "sentinel_token",
  USER: "sentinel_user",
  CURRENT_ENTERPRISE: "sentinel_current_enterprise",
  CURRENT_APPLICATION: "sentinel_current_application",
};
```

## 🚀 Mejoras Implementadas

1. **Separación de Responsabilidades**: Hooks, servicios y utilidades en archivos separados
2. **Reutilización**: Hooks personalizados para lógica común
3. **Type Safety**: Mejor estructura para futura migración a TypeScript
4. **Mantenibilidad**: Código más limpio y fácil de mantener
5. **Escalabilidad**: Fácil agregar nuevos endpoints y funcionalidades
6. **Performance**: Hooks optimizados con useEffect y dependencias correctas

## 📚 Agregar Nuevos Endpoints

### 1. Agregar al servicio API

```javascript
// services/api.js
export const nuevaEntidadAPI = {
  getAll: async () => {
    return fetchAPI("/nueva-entidad");
  },

  getById: async (id) => {
    return fetchAPI(`/nueva-entidad/${id}`);
  },

  create: async (data) => {
    return fetchAPI("/nueva-entidad", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Exportar en el objeto default
export default {
  // ... otros
  nuevaEntidad: nuevaEntidadAPI,
};
```

### 2. Crear hook personalizado

```javascript
// hooks/useNuevaEntidad.js
import { useState, useEffect } from "react";
import { nuevaEntidadAPI } from "../services/api";

export const useNuevaEntidad = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await nuevaEntidadAPI.getAll();
      setItems(response.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return { items, loading, error, refetch: fetchItems };
};
```

### 3. Usar en componente

```javascript
import { useNuevaEntidad } from "../../hooks/useNuevaEntidad";

function MiComponente() {
  const { items, loading, error } = useNuevaEntidad();

  // ...
}
```

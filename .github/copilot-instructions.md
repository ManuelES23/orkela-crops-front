# SENTINEL 3.0 Frontend - Copilot Instructions

## Arquitectura General

Sistema multi-tenant: **Empresa → Aplicación → Módulo → Submódulo** con permisos granulares por nivel.

| Capa     | Tecnología                                                     |
| -------- | -------------------------------------------------------------- |
| Frontend | React 19 + Vite 7 + TailwindCSS 4                              |
| Backend  | Laravel 12 + Sanctum (tokens)                                  |
| Rutas    | `/:enterpriseSlug/:applicationSlug/:moduleSlug/:submoduleSlug` |

## Patrones Críticos

### 1. Conversión Automática de Casos

El cliente API ([services/api.js](src/services/api.js)) convierte automáticamente camelCase ↔ snake_case:

```javascript
// Frontend envía camelCase, API recibe snake_case
{ firstName: "Juan" } → { first_name: "Juan" }
```

**No convertir manualmente** - `fetchAPI()` lo hace automáticamente excepto para `FormData`.

### 2. Sistema de Módulos Híbrido

Los módulos pueden ser **genéricos** o **personalizados**:

```javascript
// En ModuleLoader.jsx → REGISTERED_MODULES
'splendidfarms/administration/agricola/cultivos': lazy(() =>
  import('../../views/splendidfarms/administration/agricola/cultivos').then(
    (module) => ({ default: module.CultivoView })
  )
)
```

Si no existe en `REGISTERED_MODULES`, se renderiza vista genérica automática.

**Módulos registrados actualmente:**
- `splendidfarms/agricultural/agricola` (dashboard)
- `splendidfarms/administration/agricola/cultivos`
- `splendidfarms/administration/agricola/ciclos-agricolas`
- `splendidfarms/administration/agricola/temporadas`
- `splendidfarms/administration/agricola/variedades-cultivo`
- `splendidfarms/administration/agricola/tipos-variedades`
- `admin/logs`

### 3. Estructura de Módulos Personalizados

```
src/views/{empresa}/{aplicacion}/{modulo}/{submodulo}/
├── index.js              # export { default as EntidadView } from "./EntidadView"
└── EntidadView.jsx       # Componente principal

src/hooks/{empresa}/{aplicacion}/{modulo}/{submodulo}/
└── useEntidad.js         # Hook de datos con CRUD
```

**Ejemplo completo**: Ver [CultivoView.jsx](src/views/splendidfarms/administration/agricola/cultivos/CultivoView.jsx) y [useCultivos.js](src/hooks/splendidfarms/administration/agricola/cultivos/useCultivos.js)

## Frontend - Convenciones

### Imports de Hooks (siempre desde índice central)

```javascript
import { useAuth, useWorkspace, useAlert } from "../../hooks";
import { useConfirm } from "../../contexts/ConfirmContext";
```

### Contextos Disponibles

- `useAuth()` - Usuario, isAuthenticated, login/logout
- `useWorkspace()` - enterprise, application, module, submodule + permisos
- `useAlert()` - `.success()`, `.error()`, `.warning()`, `.info()`
- `useConfirm()` - `confirmDelete(nombre, callback)`

### Componentes del Sistema

Importar desde [components/sistema/index.js](src/components/sistema/index.js):

```javascript
import {
  ProtectedRoute,
  AdminProtectedRoute,
  EnterpriseProtectedRoute,
  Modal,
  ConfirmModal,
  DynamicIcon,
  LoadingScreen,
  Button,
  Card,
  Badge,
  SearchBar,
} from "../components/sistema";
```

### API Client por Dominio

```javascript
import {
  authAPI,
  enterprisesAPI,
  hierarchicalPermissionsAPI,
} from "../services/api";

// APIs disponibles: authAPI, enterprisesAPI, applicationsAPI,
// modulesAPI, submodulesAPI, usersAPI, hierarchicalPermissionsAPI
```

### Headers de Contexto para APIs Específicas

Los hooks de módulos específicos incluyen headers de contexto:

```javascript
const getHeaders = () => ({
  Authorization: `Bearer ${token}`,
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "administration",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "cultivos",
});
```

## Backend - Rutas API

| Prefijo                                     | Uso                       |
| ------------------------------------------- | ------------------------- |
| `/api/auth/*`                               | Login, logout, user       |
| `/api/admin/*`                              | Panel admin (logs, stats) |
| `/api/{empresa}/{app}/{modulo}/{submodulo}` | Rutas específicas         |

**Ejemplo**: `/api/splendidfarms/administration/agricola/cultivos`

### Jerarquía de Permisos

`User → UserEnterpriseAccess → UserApplicationAccess → UserModuleAccess → UserSubmoduleAccess → UserSubmodulePermission`

## Tiempo Real con Laravel Reverb

### Hooks de WebSocket

```javascript
import { useEcho, useModuleChannel, useUserNotifications } from "../hooks";

// Escuchar eventos de un módulo
useModuleChannel(
  { enterprise: "splendidfarms", application: "administration", module: "agricola" },
  "cultivo.updated",
  (event) => console.log("Evento:", event)
);

// Notificaciones del usuario
useUserNotifications((notification) => {
  alert.info(notification.title);
});
```

### Canales Disponibles

- `App.Models.User.{id}` - Notificaciones personales
- `module.{enterprise}.{app}.{module}` - Eventos de módulo
- `presence.enterprise.{id}` - Usuarios conectados

### Configuración

Variables de entorno en `.env`:
```
VITE_REVERB_APP_KEY=your-key
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

## Comandos de Desarrollo

```bash
# Frontend (sentinel-front/)
npm run dev          # Servidor desarrollo :5173
npm run build        # Build producción
npm run lint         # ESLint

# Backend (sentinel-back/)
composer dev         # Servidor + queue + logs + vite + reverb (concurrente)
composer test        # PHPUnit tests
php artisan migrate  # Migraciones
php artisan reverb:start --debug  # WebSocket server
```

## Flujo de Autenticación

1. `POST /api/auth/login` → Token Sanctum
2. Token en `localStorage.sentinel_token`
3. `Authorization: Bearer {token}` en cada petición
4. 401 → Redirect a `/login` automático

## Checklist para Nuevos Módulos

1. [ ] Registrar en `REGISTERED_MODULES` ([ModuleLoader.jsx](src/components/workspace/ModuleLoader.jsx))
2. [ ] Crear vista en `src/views/{empresa}/{app}/{modulo}/{submodulo}/`
3. [ ] Crear hook en `src/hooks/{empresa}/{app}/{modulo}/{submodulo}/`
4. [ ] Exportar desde `index.js` en cada carpeta
5. [ ] Agregar rutas API en `routes/api.php`
6. [ ] Agregar `useModuleChannel()` en hook si requiere tiempo real

## Notas Importantes

- **Iconos**: `lucide-react` + `DynamicIcon` para renderizado dinámico por nombre
- **Animaciones**: `framer-motion` para transiciones
- **Uploads**: Usar `FormData`, el cliente omite `Content-Type` automáticamente
- **Estado**: Context API sobre props drilling
- **Rutas**: `react-router-dom` v7, rutas en [router.jsx](src/router.jsx)
- **WebSockets**: Laravel Echo + Reverb para tiempo real
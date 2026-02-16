# SENTINEL 3.0 Frontend - Copilot Instructions

## Arquitectura

Sistema multi-tenant con jerarquía: **Empresa → Aplicación → Módulo → Submódulo**. React 19 + Vite 7 + TailwindCSS 4, conecta a backend Laravel 12 + Sanctum.

## Patrones Críticos

### 1. Conversión Automática camelCase ↔ snake_case

`fetchAPI()` en [services/api.js](src/services/api.js) convierte automáticamente. **NO convertir manualmente** excepto para `FormData`:

```javascript
// Frontend envía: { firstName: "Juan" }
// API recibe: { first_name: "Juan" }
```

### 2. Sistema de Módulos Híbrido

Registrar módulos personalizados en `REGISTERED_MODULES` de [ModuleLoader.jsx](src/components/workspace/ModuleLoader.jsx). Si no existe registro, se usa vista genérica automática:

```javascript
// Splendid Farms
'splendidfarms/administration/agricola/cultivos': lazy(() =>
  import('../../views/splendidfarms/administration/agricola/cultivos').then(
    (module) => ({ default: module.CultivoView })
  )
),

// Grupo Espléndido - RH
'grupoesplendido/administration/rh/empleados': lazy(() =>
  import('../../views/grupoesplendido/rh/empleados').then(
    (module) => ({ default: module.EmpleadosView })
  )
),
'grupoesplendido/administration/rh/departamentos': lazy(() =>
  import('../../views/grupoesplendido/rh/departamentos').then(
    (module) => ({ default: module.DepartamentosView })
  )
),
```

### 3. Estructura de Módulos Personalizados

```
src/views/{empresa}/{app}/{modulo}/{submodulo}/
├── index.js        # export { default as EntidadView } from "./EntidadView"
└── EntidadView.jsx

src/hooks/{empresa}/{app}/{modulo}/{submodulo}/
└── useEntidad.js   # Hook CRUD con tiempo real

src/components/{empresa}/{app}/{modulo}/{submodulo}/
└── EntidadFormModal.jsx
```

**Referencias**:

- Splendid Farms: `src/views/splendidfarms/administration/agricola/cultivos/`
- Grupo Espléndido RH: `src/views/grupoesplendido/rh/empleados/`

### 4. Headers de Contexto (Obligatorios para auditoría)

Los hooks específicos DEBEN incluir headers X- para logging en backend:

```javascript
const getHeaders = () => ({
  Authorization: `Bearer ${token}`,
  "X-Enterprise-Slug": "grupoesplendido",
  "X-Application-Slug": "administration",
  "X-Module-Slug": "rh",
  "X-Submodule-Slug": "empleados",
});
```

## Hooks Administrativos

### useAdminSchedules - Horarios Globales

```javascript
import { useAdminSchedules } from "../../hooks/admin";

const {
  schedules, // Todos los horarios globales
  loading,
  createSchedule, // Crear horario global
  updateSchedule,
  deleteSchedule,
  assignToEnterprise, // Asignar horario a empresa
  unassignFromEnterprise, // Desasignar de empresa
  getSchedulesByEnterprise, // Filtrar por empresa
} = useAdminSchedules();
```

## Imports y Componentes

```javascript
// Hooks globales - siempre desde índice central
import { useAuth, useWorkspace, useAlert } from "../../hooks";
import { useConfirm } from "../../contexts/ConfirmContext";

// Hooks admin
import { useAdminSchedules, useEnterprises } from "../../hooks/admin";

// Componentes del sistema
import {
  Modal,
  DynamicIcon,
  LoadingScreen,
  Button,
  Card,
  Badge,
} from "../components/sistema";

// APIs por dominio
import { authAPI, enterprisesAPI, applicationsAPI } from "../services/api";
```

**Contextos disponibles**: `useAuth()` (usuario, login/logout), `useWorkspace()` (empresa, app, permisos), `useAlert()` (.success/.error/.warning/.info), `useConfirm()` (confirmDelete)

## Tiempo Real (Laravel Reverb)

```javascript
import { useModuleChannel, useUserNotifications } from "../hooks";

// Escuchar eventos del módulo - NO actualizar estado local en CRUD, esperar broadcast
useModuleChannel(
  {
    enterprise: "splendidfarms",
    application: "administration",
    module: "agricola",
  },
  "cultivo.updated",
  (event) => {
    /* action: created|updated|deleted, data: {...} */
  },
);
```

**Patrón crítico**: En hooks CRUD, después de crear/actualizar/eliminar, NO actualizar estado local directamente. Esperar el evento broadcast para consistencia entre usuarios.

## Rutas API

| Prefijo                                   | Uso                                       |
| ----------------------------------------- | ----------------------------------------- |
| `/api/auth/*`                             | Login, logout, user                       |
| `/api/admin/*`                            | Panel admin (empresas, horarios globales) |
| `/api/admin/schedules`                    | CRUD horarios globales                    |
| `/api/admin/schedules/{id}/assign`        | Asignar horario a empresa                 |
| `/api/{empresa}/{app}/{modulo}/{recurso}` | Rutas de negocio                          |

**Ejemplos**:

- `/api/splendidfarms/administration/agricola/cultivos`
- `/api/grupoesplendido/administration/rh/empleados`
- `/api/grupoesplendido/administration/rh/departamentos`

## Comandos

```bash
npm run dev          # :5173
npm run build        # Producción
npm run lint         # ESLint
```

## Checklist Nuevos Módulos

1. Registrar en `REGISTERED_MODULES` ([ModuleLoader.jsx](src/components/workspace/ModuleLoader.jsx))
2. Crear vista en `src/views/{empresa}/{app}/{modulo}/{submodulo}/`
3. Crear hook CRUD en `src/hooks/{empresa}/{app}/{modulo}/{submodulo}/`
4. Exportar con named export desde `index.js`
5. Agregar `useModuleChannel()` si requiere tiempo real
6. Incluir headers X- en todas las peticiones

## Notas Técnicas

- **Iconos**: `lucide-react` + `DynamicIcon` para renderizado dinámico por nombre string
- **Animaciones**: `framer-motion` para transiciones
- **Uploads**: Usar `FormData` con `_method=PUT` para updates (Laravel convención)
- **Estado**: Context API, no Redux
- **Rutas**: react-router-dom v7, rutas dinámicas `/:enterpriseSlug/:applicationSlug/:moduleSlug`

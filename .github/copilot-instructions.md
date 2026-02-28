# SENTINEL 3.0 Frontend - Copilot Instructions

## Arquitectura

Sistema multi-tenant con jerarquía: **Empresa → Aplicación → Módulo → Submódulo**. React 19 + Vite 7 + TailwindCSS 4, conecta a backend Laravel 12 + Sanctum.

## Patrones Críticos

### 1. Conversión Automática camelCase ↔ snake_case

`fetchAPI()` en [services/api.js](../src/services/api.js) convierte automáticamente. **NO convertir manualmente** excepto para `FormData`:

```javascript
// Frontend envía: { firstName: "Juan" }
// API recibe: { first_name: "Juan" }
```

### 2. Sistema de Módulos Híbrido

Registrar módulos personalizados en `REGISTERED_MODULES` de [ModuleLoader.jsx](../src/components/workspace/ModuleLoader.jsx). Si no existe registro, se usa vista genérica automática:

```javascript
// Splendid Farms
'splendidfarms/administration/agricola/cultivos': lazy(() =>
  import('../../views/splendidfarms/administration/agricola/cultivos').then(
    (module) => ({ default: module.CultivoView })
  )
),

// Grupo Espléndido - RH
'grupoesplendido/rh/empleados': lazy(() =>
  import('../../views/grupoesplendido/rh/empleados').then(
    (module) => ({ default: module.EmpleadosView })
  )
),
'grupoesplendido/rh/vacaciones': lazy(() =>
  import('../../views/grupoesplendido/rh/vacaciones').then(
    (module) => ({ default: module.VacacionesView })
  )
),
```

### 3. Estructura de Módulos Personalizados

```
src/views/{empresa}/{modulo}/{submodulo}/
├── index.js           # export { default as EntidadView } from "./EntidadView"
└── EntidadView.jsx

src/hooks/{empresa}/{modulo}/{submodulo}/
└── useEntidad.js      # Hook CRUD con tiempo real

src/components/{empresa}/{modulo}/{submodulo}/
└── EntidadFormModal.jsx
```

### 4. Headers de Contexto (Obligatorios para auditoría)

Los hooks específicos DEBEN incluir headers X- para logging en backend:

```javascript
const getHeaders = () => ({
  Authorization: `Bearer ${token}`,
  "X-Enterprise-Slug": "grupoesplendido",
  "X-Application-Slug": "rh",
  "X-Module-Slug": "gestion",
  "X-Submodule-Slug": "vacaciones",
});
```

## Hooks del Sistema

### useNotifications - Notificaciones

```javascript
import { useNotifications } from "../../hooks/sistema";

const {
  notifications,        // Lista de notificaciones activas
  unreadCount,          // Contador de no leídas
  loading,
  markAsRead,           // (id) => void
  markAllAsRead,        // () => void
  dismiss,              // (id) => void
  dismissAllRead,       // () => void
  refresh,              // () => void
} = useNotifications();

// Las notificaciones se actualizan en tiempo real via WebSocket
```

### useProfile - Perfil de Usuario

```javascript
import { useProfile } from "../../hooks/sistema";

const {
  profile,              // Datos del perfil
  loading,
  updateProfile,        // (data) => Promise
  updatePhoto,          // (file) => Promise
  changePassword,       // (current, new, confirm) => Promise
} = useProfile();
```

### useProfileVacations - Vacaciones desde Perfil

```javascript
import { useProfileVacations } from "../../hooks/sistema";

const {
  vacationInfo,         // { balance, history, blockedDates }
  loading,
  requestVacation,      // (startDate, endDate, notes) => Promise
  cancelRequest,        // (id) => Promise
  refresh,              // () => void
} = useProfileVacations();

// vacationInfo.balance = { totalDays, usedDays, pendingDays, availableDays, yearsWorked }
// vacationInfo.blockedDates = ['2025-12-25', '2025-12-31', ...] // Días ya solicitados/aprobados
```

### usePendingApprovals - Pendientes por Aprobar

```javascript
import { usePendingApprovals } from "../../hooks/sistema";

const {
  summary,              // { totalPending, processes[], canApprove }
  pendingItems,         // Detalles cargados bajo demanda
  loading,
  detailsLoading,
  loadSummary,          // Recargar resumen
  loadDetails,          // (processCode?) => Cargar detalles
  refresh,              // Alias de loadSummary
} = usePendingApprovals();

// summary.processes[] = { processId, code, name, module, pendingCount, route }
// Se auto-refresca cada 60s
```

### useAdminSchedules - Horarios Globales

```javascript
import { useAdminSchedules } from "../../hooks/admin";

const {
  schedules,
  loading,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  assignToEnterprise,
  unassignFromEnterprise,
  getSchedulesByEnterprise,
} = useAdminSchedules();
```

## Contextos Disponibles

```javascript
// Autenticación
import { useAuth } from "../contexts/AuthContext";
const { user, token, login, logout, isAuthenticated } = useAuth();

// Workspace (empresa, app actual)
import { useWorkspace } from "../contexts/WorkspaceContext";
const { currentEnterprise, currentApplication, permissions } = useWorkspace();

// Alertas toast
import { useAlert } from "../contexts/AlertContext";
const alert = useAlert();
alert.success("Guardado correctamente");
alert.error("Error al guardar");
alert.warning("Advertencia");
alert.info("Información");

// Confirmaciones modales
import { useConfirm } from "../contexts/ConfirmContext";
const { confirmDelete, confirmAction } = useConfirm();
await confirmDelete("¿Eliminar este registro?");
await confirmAction({
  title: "Confirmar acción",
  message: "¿Estás seguro?",
  confirmText: "Sí, continuar",
  cancelText: "Cancelar"
});
```

## Componentes del Sistema

```javascript
import {
  Modal,              // Modal genérico
  DynamicIcon,        // Renderiza iconos por nombre
  LoadingScreen,      // Pantalla de carga
  Button,             // Botón estilizado
  Card,               // Tarjeta contenedora
  Badge,              // Etiqueta de estado
  NotificationsPanel, // Panel de notificaciones (topbar)
  PendingApprovalsButton, // Botón pendientes por aprobar (topbar)
} from "../components/sistema";
```

## Tiempo Real (Laravel Reverb)

### Hooks de Echo

```javascript
import { useModuleChannel, useUserNotifications, useVacationChannel } from "../hooks";

// Escuchar eventos del módulo
useModuleChannel(
  { enterprise: "splendidfarms", application: "administration", module: "agricola" },
  "cultivo.updated",
  (event) => { /* action: created|updated|deleted, data: {...} */ }
);

// Notificaciones personales del usuario (automático en NotificationsPanel)
useUserNotifications((notification) => {
  console.log("Nueva notificación:", notification);
});

// Cambios en vacaciones (para vista de RH)
useVacationChannel(
  "grupoesplendido",
  (event) => { /* action: created|approved|rejected|cancelled, data: {...} */ }
);
```

**Patrón crítico**: En hooks CRUD, después de crear/actualizar/eliminar, NO actualizar estado local directamente. Esperar el evento broadcast para consistencia entre usuarios.

## Rutas API

| Prefijo                                   | Uso                                       |
| ----------------------------------------- | ----------------------------------------- |
| `/api/auth/*`                             | Login, logout, user                       |
| `/api/profile/*`                          | Perfil, foto, password, vacaciones        |
| `/api/pending-approvals/*`                | Pendientes por aprobar del usuario        |
| `/api/notifications/*`                    | Sistema de notificaciones                 |
| `/api/admin/*`                            | Panel admin (empresas, horarios globales) |
| `/api/{empresa}/{modulo}/{recurso}`       | Rutas de negocio                          |

**Ejemplos**:

- `/api/profile` - GET/PUT perfil del usuario
- `/api/profile/vacation-request` - POST solicitar vacaciones
- `/api/pending-approvals/summary` - GET resumen de pendientes
- `/api/pending-approvals` - GET detalles de pendientes
- `/api/notifications` - GET lista de notificaciones
- `/api/notifications/count` - GET contador no leídas
- `/api/grupoesplendido/rh/empleados`
- `/api/grupoesplendido/rh/vacaciones`
- `/api/splendidfarms/administration/agricola/cultivos`

## Vistas Implementadas

### ProfileView - Perfil de Usuario

Ubicación: `src/views/sistema/ProfileView.jsx`

Tabs:
1. **Información Personal** - Ver/editar datos y foto
2. **Pendientes por Aprobar** - Procesos pendientes de autorización (solo si puede aprobar)
3. **Vacaciones** - Balance, solicitar, historial (solo si tiene empleado vinculado)
4. **Seguridad** - Cambiar contraseña

```javascript
// El usuario ve sus vacaciones solo si su `user.employee_id` existe
// Balance se calcula según LFT México (días acumulados por antigüedad)
```

### NotificationsPanel - Panel de Notificaciones

Ubicación: `src/components/sistema/NotificationsPanel.jsx`

- Dropdown en topbar con badge de contador
- Actualización en tiempo real
- Acciones: marcar leída, descartar, navegar a URL
- Tipos: info, success, warning, error

## Comandos

```bash
npm run dev          # Servidor Vite :5173
npm run build        # Producción
npm run lint         # ESLint
```

## Checklist Nuevos Módulos

1. Registrar en `REGISTERED_MODULES` ([ModuleLoader.jsx](../src/components/workspace/ModuleLoader.jsx))
2. Crear vista en `src/views/{empresa}/{modulo}/{submodulo}/`
3. Crear hook CRUD en `src/hooks/{empresa}/{modulo}/{submodulo}/`
4. Exportar con named export desde `index.js`
5. Agregar hook de canal si requiere tiempo real
6. Incluir headers X- en todas las peticiones
7. Usar `useConfirm()` en lugar de `window.confirm()`
8. Usar `useAlert()` para notificaciones toast

## Notas Técnicas

- **Iconos**: `lucide-react` + `DynamicIcon` para renderizado dinámico
- **Animaciones**: `framer-motion` para transiciones
- **Uploads**: Usar `FormData` con `_method=PUT` para updates (Laravel)
- **Estado**: Context API, no Redux
- **Rutas**: react-router-dom v7, rutas dinámicas
- **Confirmaciones**: Usar `useConfirm()` del ConfirmContext, NO `window.confirm()`
- **Alertas**: Usar `useAlert()` del AlertContext
- **Fechas**: Usar `date-fns` para formateo, cuidado con timezone

## Estructura de Directorios

```
src/
├── components/
│   ├── admin/                  # Componentes panel admin
│   ├── sistema/                # Componentes reutilizables
│   │   ├── Modal.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Badge.jsx
│   │   ├── DynamicIcon.jsx
│   │   ├── LoadingScreen.jsx
│   │   └── NotificationsPanel.jsx
│   └── workspace/              # Layout workspace
│       ├── ModuleLoader.jsx    # Carga dinámica de módulos
│       └── UserTopbar.jsx      # Topbar con notificaciones
├── contexts/
│   ├── AuthContext.jsx
│   ├── WorkspaceContext.jsx
│   ├── AlertContext.jsx
│   └── ConfirmContext.jsx
├── hooks/
│   ├── index.js                # Exporta todos los hooks
│   ├── admin/                  # useAdminSchedules, useEnterprises
│   ├── sistema/                # useNotifications, useProfile, useProfileVacations, usePendingApprovals
│   └── splendidfarms/          # Hooks por empresa
├── services/
│   ├── api.js                  # fetchAPI con conversión automática
│   └── echo.js                 # Configuración Laravel Echo
├── views/
│   ├── sistema/
│   │   └── ProfileView.jsx     # Perfil con tabs
│   ├── grupoesplendido/
│   │   └── rh/
│   │       ├── empleados/
│   │       ├── vacaciones/
│   │       └── ...
│   └── splendidfarms/
│       └── administration/
│           └── agricola/
└── layouts/
    ├── LayoutAdmin.jsx
    └── LayoutUser.jsx
```

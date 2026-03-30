# SENTINEL 3.0 Frontend - Copilot Instructions

## Arquitectura

Sistema multi-tenant con jerarquía: **Empresa → Aplicación → Módulo → Submódulo**. React 19 + Vite 7 + TailwindCSS 4, conecta a backend Laravel 12 + Sanctum.

### Estadísticas del Proyecto

| Recurso     | Cantidad |
| ----------- | -------- |
| Contextos   | 7        |
| Hooks       | 97+      |
| Vistas      | 60+      |
| Componentes | 30+      |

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
// Splendid Farms - Inventario
'splendidfarms/inventario/catalogos/articulos': lazy(() =>
  import('../../views/splendidfarms/inventory/catalogos/articulos').then(
    (module) => ({ default: module.ProductsView })
  )
),

// Splendid Farms - Empaque
'splendidfarms/operacion-agricola/empaque/recepciones': lazy(() =>
  import('../../views/splendidfarms/operacion-agricola/empaque/recepciones').then(
    (module) => ({ default: module.RecepcionesEmpaqueView })
  )
),

// Grupo Espléndido - RH
'grupoesplendido/rh/gestion/vacaciones': lazy(() =>
  import('../../views/grupoesplendido/rh').then(
    (module) => ({ default: module.VacacionesView })
  )
),
```

### 3. Estructura de Módulos Personalizados

```
src/views/{empresa}/{app}/{modulo}/{submodulo}/
├── index.js           # export { default as EntidadView } from "./EntidadView"
└── EntidadView.jsx

src/hooks/{empresa}/{app}/{modulo}/
└── useEntidad.js      # Hook CRUD con tiempo real

src/components/{empresa}/{app}/{modulo}/
└── EntidadFormModal.jsx
```

### 4. Headers de Contexto (Obligatorios para auditoría)

Los hooks específicos DEBEN incluir headers X- para logging en backend:

```javascript
const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "inventario",
  "X-Module-Slug": "catalogos",
  "X-Submodule-Slug": "articulos",
};
```

### 5. Productos con FormData (imagen + marca)

Los artículos usan `FormData` por upload de imagen. Conversión manual camelCase→snake_case:

```javascript
const data = new FormData();
Object.entries(formData).forEach(([key, value]) => {
  if (value !== "" && value !== null && value !== undefined) {
    const snakeKey = key.replace(
      /[A-Z]/g,
      (letter) => `_${letter.toLowerCase()}`,
    );
    data.append(
      snakeKey,
      typeof value === "boolean" ? (value ? "1" : "0") : value,
    );
  }
});
if (image) data.append("image", image);
```

### 6. Quick-Create en Selects de Catálogos

Patrón para agregar registros de catálogo sin salir del modal actual:

```javascript
// En ProductFormModal: select de marca + botón "+" para crear marca inline
const handleCreateBrand = async (brandData) => {
  const result = await createBrand(brandData);
  if (result?.data) {
    setFormData((prev) => ({ ...prev, brandId: result.data.id }));
  }
};
```

## Hooks del Sistema

### useNotifications - Notificaciones

```javascript
import { useNotifications } from "../../hooks/sistema";

const {
  notifications, // Lista de notificaciones activas
  unreadCount, // Contador de no leídas
  loading,
  markAsRead, // (id) => void
  markAllAsRead, // () => void
  dismiss, // (id) => void
  dismissAllRead, // () => void
  refresh, // () => void
} = useNotifications();
```

### useProfile - Perfil de Usuario

```javascript
import { useProfile } from "../../hooks/sistema";

const {
  profile, // Datos del perfil
  loading,
  updateProfile, // (data) => Promise
  updatePhoto, // (file) => Promise
  changePassword, // (current, new, confirm) => Promise
} = useProfile();
```

### useProfileVacations - Vacaciones desde Perfil

```javascript
import { useProfileVacations } from "../../hooks/sistema";

const {
  vacationInfo, // { balance, history, blockedDates }
  loading,
  requestVacation, // (startDate, endDate, notes) => Promise
  cancelRequest, // (id) => Promise
  refresh, // () => void
} = useProfileVacations();
```

### usePendingApprovals - Pendientes por Aprobar

```javascript
import { usePendingApprovals } from "../../hooks/sistema";

const {
  summary, // { totalPending, processes[], canApprove }
  pendingItems,
  loading,
  loadSummary,
  loadDetails, // (processCode?) => Cargar detalles
  refresh,
} = usePendingApprovals();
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

## Hooks de Inventario

### useBrands - Catálogo de Marcas

```javascript
import { useBrands } from "../hooks/splendidfarms/inventory/catalogos";

const {
  brands, // Lista de marcas
  loading,
  fetchBrands, // (params?) => Promise
  fetchBrandsList, // () => Promise (solo id, code, name para selects)
  createBrand, // (data) => Promise
  updateBrand, // (id, data) => Promise
  deleteBrand, // (id) => Promise
} = useBrands();
```

### useProducts - Artículos

```javascript
import { useProducts } from "../hooks/splendidfarms/inventory/catalogos";

const {
  products,
  pagination,
  loading,
  fetchProducts, // (params?) => Promise
  createProduct, // (formData) => Promise  ← FormData, no JSON
  updateProduct, // (id, formData) => Promise
  deleteProduct, // (id) => Promise
} = useProducts();
```

## Hooks de Empaque (Operación Agrícola)

```javascript
// 7 hooks correspondientes a las 7 fases del empaque
import {
  useRecepcionesEmpaque,
  useProcesoEmpaque,
  useProduccionEmpaque,
  useRezagaEmpaque,
  useEmbarquesEmpaque,
  useVentaRezagaEmpaque,
  useCalidadEmpaque,
} from "../hooks/splendidfarms/operacion-agricola/empaque";

// Todos filtran por entityId (planta empacadora)
// Todos incluyen contextHeaders con X-Enterprise-Slug, etc.
```

## Contextos Disponibles

```javascript
// Autenticación
import { useAuth } from "../contexts/AuthContext";
const { user, token, login, logout, isAuthenticated } = useAuth();

// Workspace (empresa, app actual)
import { useWorkspace } from "../contexts/WorkspaceContext";
const { currentEnterprise, currentApplication, permissions, submodule } =
  useWorkspace();

// Alertas toast
import { useAlert } from "../contexts/AlertContext";
const alert = useAlert();
alert.success("Guardado correctamente");
alert.error("Error al guardar");

// Confirmaciones modales
import { useConfirm } from "../contexts/ConfirmContext";
const { confirmDelete, confirmAction } = useConfirm();
await confirmDelete("¿Eliminar este registro?");

// Empaque activo (planta empacadora seleccionada)
import { useEmpaqueOA } from "../contexts/EmpaqueOAContext";
const { empaqueActivo, seleccionarEmpaque, limpiarEmpaque, tieneEmpaque } =
  useEmpaqueOA();
// Persiste en sessionStorage, requiere seleccionar planta antes de operar

// Temporada activa (operación agrícola)
import { useTemporadaOA } from "../contexts/TemporadaOAContext";
// Similar a EmpaqueOA, persiste en sessionStorage

// Tema (claro/oscuro)
import { useTheme } from "../contexts/ThemeContext";
```

## Componentes del Sistema

```javascript
import {
  Modal, // Modal genérico
  DynamicIcon, // Renderiza iconos por nombre (lucide-react)
  LoadingScreen, // Pantalla de carga
  Button, // Botón estilizado
  Card, // Tarjeta contenedora
  Badge, // Etiqueta de estado
  SearchBar, // Barra de búsqueda
  NotificationsPanel, // Panel de notificaciones (topbar)
  PendingApprovalsButton, // Botón pendientes por aprobar (topbar)
} from "../components/sistema";
```

## Tiempo Real (Laravel Reverb)

### Hooks de Echo

```javascript
import {
  useModuleChannel,
  useUserNotifications,
  useVacationChannel,
} from "../hooks";

// Escuchar eventos del módulo
useModuleChannel(
  {
    enterprise: "splendidfarms",
    application: "inventario",
    module: "catalogos",
  },
  "brand.updated",
  (event) => {
    /* action: created|updated|deleted, data: {...} */
  },
);

// Notificaciones personales del usuario (automático en NotificationsPanel)
useUserNotifications((notification) => {
  console.log("Nueva notificación:", notification);
});

// Cambios en vacaciones (para vista de RH)
useVacationChannel("grupoesplendido", (event) => {
  /* action: created|approved|rejected|cancelled, data: {...} */
});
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
| `/api/grupoesplendido/rh/*`               | Recursos humanos                          |
| `/api/splendidfarms/administration/*`     | Administración SF                         |
| `/api/splendidfarms/inventario/*`         | Inventario SF                             |
| `/api/splendidfarms/contabilidad/*`       | Contabilidad SF                           |
| `/api/splendidfarms/operacion-agricola/*` | Operación agrícola + cosecha + empaque    |
| `/api/checador/*`                         | Checador público (sin auth)               |

## Vistas Implementadas (60+)

### Sistema

- **ProfileView** - Perfil con tabs: info personal, pendientes, vacaciones, seguridad

### Splendid Farms - Administración

- Agricola: cultivos, ciclos-agrícolas, temporadas, variedades, tipos-variedad, productores, zonas-cultivo, lotes
- Organización: sucursales, tipos-entidades, entidades, áreas
- Catálogos: proveedores

### Splendid Farms - Inventario

- Catálogos: categorías (tree), artículos (con marca FK y quick-create), recetas (BOM), tipos-carga
- Operaciones: entradas, salidas, transferencias, ajustes, movimientos
- Compras: órdenes de compra (flujo estados), recepciones
- Reportes: stock, movimientos, valorizado

### Splendid Farms - Contabilidad

- CxP: cuentas por pagar

### Splendid Farms - Operación Agrícola

- Agrícola: productores, zonas-cultivo, lotes, etapas, plan-siembra, visitas-campo, aplicaciones, requisiciones, costeo
- Cosecha: salidas-campo, cierres-cosecha, ventas-cosecha, calidad
- **Empaque (7 fases)**: recepciones, proceso, producción, rezaga, embarques, venta-rezaga, calidad

### Grupo Espléndido - RH

- Catálogos: departamentos, puestos, horarios
- Empleados: lista
- Asistencia: registros, checador
- Gestión: vacaciones, incidencias, tipos-incidencia

## Comandos

```bash
npm run dev          # Servidor Vite :5173
npm run build        # Producción
npm run lint         # ESLint
```

## Notas Técnicas

- **TailwindCSS 4**: Usar `bg-linear-to-r` (NO `bg-gradient-to-r`)
- **Iconos**: `lucide-react` + `DynamicIcon` para renderizado dinámico
- **Animaciones**: `framer-motion` para transiciones
- **Uploads**: Usar `FormData` con `_method=PUT` para updates (Laravel)
- **Estado**: Context API, no Redux
- **Rutas**: react-router-dom v7, rutas dinámicas
- **Confirmaciones**: Usar `useConfirm()` del ConfirmContext, NO `window.confirm()`
- **Alertas**: Usar `useAlert()` del AlertContext
- **Fechas**: Usar `date-fns` para formateo, cuidado con timezone
- **Booleans en FormData**: Convertir a `"1"/"0"`, no `"true"/"false"` (Laravel los rechaza)

## Estructura de Directorios

```
src/
├── components/
│   ├── admin/                  # Componentes panel admin
│   ├── sistema/                # Componentes reutilizables globales
│   │   ├── Modal.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Badge.jsx
│   │   ├── SearchBar.jsx
│   │   ├── DynamicIcon.jsx
│   │   ├── LoadingScreen.jsx
│   │   ├── NotificationsPanel.jsx
│   │   └── PendingApprovalsButton.jsx
│   ├── splendidfarms/          # Componentes específicos SF
│   ├── splendidbyporvenir/     # Componentes SxP (placeholder)
│   └── workspace/              # Layout workspace
│       ├── ModuleLoader.jsx    # Carga dinámica de módulos (60+ registros)
│       └── UserTopbar.jsx      # Topbar con notificaciones
├── contexts/
│   ├── AuthContext.jsx
│   ├── WorkspaceContext.jsx
│   ├── AlertContext.jsx
│   ├── ConfirmContext.jsx
│   ├── EmpaqueOAContext.jsx    # Planta empacadora activa (sessionStorage)
│   ├── TemporadaOAContext.jsx  # Temporada activa (sessionStorage)
│   └── ThemeContext.jsx
├── hooks/
│   ├── index.js                # Re-exporta todos los hooks
│   ├── admin/                  # useAdminSchedules, useEnterprises, etc.
│   ├── sistema/                # useNotifications, useProfile, useEcho, etc.
│   ├── workspace/              # useWorkspaceNavigation
│   ├── grupoesplendido/rh/     # useEmployees, useVacations, etc.
│   └── splendidfarms/
│       ├── administration/
│       │   ├── agricola/       # useCultivos, useTemporadas, etc.
│       │   └── organizacion/   # useBranches, useEntities, etc.
│       ├── inventory/
│       │   ├── catalogos/      # useBrands, useProducts, useRecipes, etc.
│       │   ├── operaciones/    # useInventoryMovements
│       │   └── compras/        # usePurchaseOrders, usePurchaseReceipts
│       └── operacion-agricola/
│           ├── agricola/       # useVisitasCampo, useRequisiciones, etc.
│           ├── cosecha/        # useSalidasCampo, useCierresCosecha, etc.
│           └── empaque/        # 7 hooks de empaque
├── services/
│   ├── api.js                  # fetchAPI con conversión automática
│   └── echo.js                 # Configuración Laravel Echo
├── views/
│   ├── sistema/ProfileView.jsx
│   ├── admin/logs/
│   ├── grupoesplendido/rh/     # 9 vistas RH
│   └── splendidfarms/
│       ├── administration/     # 13 vistas
│       ├── inventory/          # 13 vistas
│       ├── accounting/         # 1 vista
│       └── operacion-agricola/ # 20 vistas (agrícola + cosecha + empaque)
└── layouts/
    ├── LayoutAdmin.jsx
    └── LayoutUser.jsx
```

## Checklist Nuevos Módulos

1. Registrar en `REGISTERED_MODULES` ([ModuleLoader.jsx](../src/components/workspace/ModuleLoader.jsx))
2. Crear vista en `src/views/{empresa}/{app}/{modulo}/{submodulo}/`
3. Crear hook CRUD en `src/hooks/{empresa}/{app}/{modulo}/`
4. Exportar con named export desde `index.js`
5. Agregar hook de canal si requiere tiempo real
6. Incluir headers X- en todas las peticiones
7. Usar `useConfirm()` en lugar de `window.confirm()`
8. Usar `useAlert()` para notificaciones toast
9. Booleans en FormData: usar `"1"/"0"`, no `"true"/"false"`

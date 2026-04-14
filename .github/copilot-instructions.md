# SENTINEL 3.0 Frontend - Copilot Instructions

## Regla Obligatoria: Verificación Post-Cambio

**Después de CADA cambio de código, SIEMPRE ejecutar verificación:**

```bash
# Verificar que el build compila sin errores
npm run build
```

- Si hay errores de build, **corregirlos inmediatamente** antes de responder al usuario.
- Si el build falla por imports rotos, variables no definidas, JSX inválido, etc., arreglar hasta que compile limpio.
- También usar `get_errors` del IDE para detectar errores de lint/tipo en los archivos modificados.
- NO dar por terminado un cambio sin haber validado que `npm run build` pasa exitosamente.

## Arquitectura

Sistema multi-tenant con jerarquía: **Empresa → Aplicación → Módulo → Submódulo**. React 19 + Vite 7 + TailwindCSS 4, conecta a backend Laravel 12 + Sanctum.

### Estadísticas del Proyecto

| Recurso     | Cantidad |
| ----------- | -------- |
| Contextos   | 7        |
| Hooks       | 107+     |
| Vistas      | 89+      |
| Componentes | 57+      |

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

// useProduccionEmpaque incluye Cuarto Frío:
const {
  producciones,
  loading,
  toggleCuartoFrio,      // (id) => toggle en_cuarto_frio individual
  toggleCuartoFrioMasivo, // (ids[], enCuartoFrio) => toggle masivo
  // ... CRUD habitual
} = useProduccionEmpaque(entityId);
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

## Vistas Implementadas (89+)

### Sistema

- **ProfileView** - Perfil con tabs: info personal, pendientes, vacaciones, seguridad

### Admin

- Dashboard, Enterprises, Applications, Modules, Submodules, Users, Permissions
- **EntityAccess** - Acceso cruzado de entidades entre empresas (compartir bodegas/plantas)
- ApprovalConfig, SubmodulePermissionTypes, Settings, Logs

### Splendid Farms - Administración

- Agrícola: cultivos, ciclos-agrícolas, temporadas, variedades, tipos-variedad, productores, zonas-cultivo, lotes, calibres
- Organización: sucursales, tipos-entidades, entidades, áreas
- Catálogos: proveedores, convenios-compra, liquidaciones, tablero-productores

### Splendid Farms - Inventario

- Catálogos: categorías (tree), artículos (con marca FK y quick-create), recetas (BOM), tipos-carga, tipos-movimiento
- Operaciones: entradas, salidas, transferencias (con entidades accesibles cross-enterprise), ajustes, movimientos
- Compras: órdenes de compra (flujo estados), recepciones
- Reportes: stock, movimientos, valorizado

### Splendid Farms - Contabilidad

- CxP: cuentas por pagar (pagos + aplicaciones)

### Splendid Farms - Operación Agrícola

- Agrícola: productores, zonas-cultivo, lotes, etapas, plan-siembra, visitas-campo, aplicaciones, requisiciones, costeo, diagnóstico IA
- Cosecha: salidas-campo, cierres-cosecha, ventas-cosecha, calidad
- **Empaque (7 fases)**: recepciones, proceso, producción (+ cuarto frío con toggle y tabla exportable), rezaga, embarques, venta-rezaga, calidad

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

## Skills Disponibles

| Skill | Archivo | Uso |
|-------|---------|-----|
| Frontend Design Quality | `.github/skills/frontend-design-quality/SKILL.md` | Patrones UI, accesibilidad, dark mode, animaciones |
| React View Workflow | `.github/skills/react-view-workflow/SKILL.md` | Crear vistas y hooks CRUD completos paso a paso |

## Estándares de Calidad Visual

### Reglas de Diseño (Obligatorias)

```jsx
// ✅ SIEMPRE dark mode en todos los elementos
// bg-white dark:bg-gray-800 | text-gray-900 dark:text-white
// border-gray-200 dark:border-gray-700

// ✅ SIEMPRE responsive mobile-first
// grid-cols-1 sm:grid-cols-2 lg:grid-cols-3

// ✅ SIEMPRE estados vacíos con ícono + CTA
// ✅ SIEMPRE loading states (LoadingScreen o skeleton)
// ✅ SIEMPRE hover/focus states en elementos interactivos
// ✅ SIEMPRE animaciones con framer-motion (no CSS transitions abruptas)

// ❌ NUNCA olvidar variantes dark: en componentes nuevos
// ❌ NUNCA usar window.confirm() → usar useConfirm()
// ❌ NUNCA usar alert() → usar useAlert()
// ❌ NUNCA usar emojis en UI → usar iconos lucide-react
```

### Paleta de Colores Estándar

```jsx
// Acciones principales:     blue-600 / hover:blue-700
// Éxito/Confirmar:          emerald-600 / hover:emerald-700
// Peligro/Eliminar:         red-600 / hover:red-700
// Advertencia:              amber-500 / hover:amber-600
// Fondos página:            bg-gray-50 dark:bg-gray-900
// Fondos tarjeta:           bg-white dark:bg-gray-800
// Bordes:                   border-gray-200 dark:border-gray-700
// Focus rings:              focus:ring-2 focus:ring-blue-500
```

### Componentes de Tabla Estándar

```jsx
// ✅ Headers: text-xs font-semibold uppercase tracking-wider
// ✅ Celdas: text-sm con hover:bg-gray-50 dark:hover:bg-gray-700/50
// ✅ Contenedor: overflow-x-auto rounded-xl border
// ✅ Acciones: iconos Edit + Trash2 con hover coloreado
```

### Formularios en Modales

```jsx
// ✅ Labels: text-sm font-medium text-gray-700 dark:text-gray-300
// ✅ Inputs: rounded-lg focus:ring-2 focus:ring-blue-500
// ✅ Grid: grid-cols-1 md:grid-cols-2 gap-4
// ✅ Footer: flex justify-end gap-3 pt-4 border-t
// ✅ Botón submit: disabled + texto "Guardando..." durante loading
```

### Reglas de Accesibilidad

```jsx
// ✅ SIEMPRE labels asociados a inputs (htmlFor + id)
// ✅ SIEMPRE aria-label en botones de solo ícono
// ✅ SIEMPRE title en botones de acción
// ✅ SIEMPRE focus:outline visible (focus:ring-2)
// ✅ SIEMPRE alt en imágenes
```

## Estándares de Código React

### Reglas de Hooks (Obligatorias)

```jsx
// ✅ SIEMPRE useCallback para funciones pasadas como props o en deps
// ✅ SIEMPRE headers X- en peticiones API
// ✅ SIEMPRE manejar errores en try/catch
// ✅ SIEMPRE limpiar estados al cerrar modales

// ❌ NUNCA actualizar estado local después de CRUD → esperar broadcast
// ❌ NUNCA hacer fetch sin loading state
// ❌ NUNCA console.log en producción (usar condicional)
```

### Reglas de Performance Frontend

```jsx
// ✅ SIEMPRE lazy loading para vistas (React.lazy + Suspense)
// ✅ SIEMPRE useMemo/useCallback para cálculos costosos
// ✅ SIEMPRE keys estables en listas (item.id, no index)
// ✅ SIEMPRE debounce en búsquedas (300-500ms)

// ❌ NUNCA re-renders innecesarios por estado en componente padre
// ❌ NUNCA importar la librería completa (import { Search } from 'lucide-react')
// ❌ NUNCA crear funciones inline en renders costosos
```

## Checklist de Code Review Frontend

### Diseño Visual
- [ ] ¿Dark mode completo en todos los elementos?
- [ ] ¿Responsive: mobile, tablet, desktop?
- [ ] ¿Empty state con ícono + CTA?
- [ ] ¿Loading state visible?
- [ ] ¿Hover/focus states en interactivos?
- [ ] ¿Colores consistentes con la paleta?

### Código
- [ ] ¿useCallback en funciones de deps?
- [ ] ¿Headers X- en peticiones?
- [ ] ¿useConfirm() en vez de window.confirm()?
- [ ] ¿useAlert() en vez de alert()?
- [ ] ¿Errores manejados con try/catch?
- [ ] ¿Keys estables en listas (no index)?

### Accesibilidad
- [ ] ¿Labels en formularios (htmlFor)?
- [ ] ¿aria-label en botones de ícono?
- [ ] ¿Focus visible (ring)?
- [ ] ¿Alt en imágenes?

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
        ├── ModuleLoader.jsx    # Carga dinámica de módulos (89+ registros)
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
│   ├── admin/                  # useAdminSchedules, useEnterprises, useEntityAccess, etc.
│   ├── sistema/                # useNotifications, useProfile, useEcho, etc.
│   ├── workspace/              # useWorkspaceNavigation
│   ├── grupoesplendido/rh/     # useEmployees, useVacations, etc.
│   └── splendidfarms/
│       ├── administration/
│       │   ├── agricola/       # useCultivos, useTemporadas, useCalibres, etc.
│       │   └── organizacion/   # useBranches, useEntities, etc.
│       ├── inventory/
│       │   ├── catalogos/      # useBrands, useProducts, useRecipes, etc.
│       │   ├── operaciones/    # useInventoryMovements (+ entidades accesibles)
│       │   └── compras/        # usePurchaseOrders, usePurchaseReceipts
│       └── operacion-agricola/
│           ├── agricola/       # useVisitasCampo, useRequisiciones, etc.
│           ├── cosecha/        # useSalidasCampo, useCierresCosecha, etc.
│           └── empaque/        # 7 hooks de empaque (+ toggleCuartoFrio)
├── services/
│   ├── api.js                  # fetchAPI con conversión automática
│   └── echo.js                 # Configuración Laravel Echo
├── views/
│   ├── sistema/ProfileView.jsx
│   ├── admin/                  # 11 vistas admin (+ EntityAccess, logs/)
│   ├── grupoesplendido/rh/     # 9 vistas RH
│   └── splendidfarms/
│       ├── administration/     # 21 vistas
│       ├── inventory/          # 20 vistas
│       ├── accounting/         # 1 vista
│       └── operacion-agricola/ # 24 vistas (agrícola + cosecha + empaque)
└── layouts/
    ├── LayoutAdmin.jsx
    └── LayoutUser.jsx
```

## Checklist Nuevos Módulos

1. [ ] Registrar en `REGISTERED_MODULES` ([ModuleLoader.jsx](../src/components/workspace/ModuleLoader.jsx))
2. [ ] Crear vista en `src/views/{empresa}/{app}/{modulo}/{submodulo}/`
3. [ ] Crear hook CRUD en `src/hooks/{empresa}/{app}/{modulo}/`
4. [ ] Exportar con named export desde `index.js`
5. [ ] Agregar hook de canal si requiere tiempo real
6. [ ] Incluir headers X- en todas las peticiones
7. [ ] Usar `useConfirm()` en lugar de `window.confirm()`
8. [ ] Usar `useAlert()` para notificaciones toast
9. [ ] Booleans en FormData: usar `"1"/"0"`, no `"true"/"false"`
10. [ ] Dark mode completo en todos los elementos
11. [ ] Empty state con ícono y CTA
12. [ ] Loading state con `<LoadingScreen />`
13. [ ] Responsive (mobile-first)
14. [ ] Animación de entrada con `motion.div`
15. [ ] Accesibilidad: labels, aria-labels, focus rings

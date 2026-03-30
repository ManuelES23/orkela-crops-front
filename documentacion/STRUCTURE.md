# SENTINEL 3.0 Frontend - Estructura del Proyecto

## Estructura de Directorios

```
src/
├── main.jsx                     # Punto de entrada React 19
├── router.jsx                   # Rutas react-router-dom v7
├── index.css                    # Estilos globales (TailwindCSS 4)
│
├── components/
│   ├── admin/                   # Panel de administración
│   ├── auth/                    # Login, registro
│   ├── sistema/                 # Componentes globales reutilizables
│   │   ├── common/              # Componentes base (inputs, etc.)
│   │   ├── layout/              # Layout general
│   │   ├── modals/              # Modales genéricos
│   │   ├── Modal.jsx            # Modal base
│   │   ├── Button.jsx           # Botón estilizado
│   │   ├── Card.jsx             # Tarjeta contenedora
│   │   ├── Badge.jsx            # Etiqueta de estado
│   │   ├── SearchBar.jsx        # Barra de búsqueda
│   │   ├── DynamicIcon.jsx      # Iconos dinámicos (lucide-react)
│   │   ├── LoadingScreen.jsx    # Pantalla de carga
│   │   ├── ImageUpload.jsx      # Upload de imágenes
│   │   ├── ErrorBoundary.jsx    # Manejo errores React
│   │   ├── ProtectedRoute.jsx   # Rutas protegidas
│   │   ├── ThemeToggle.jsx      # Toggle tema
│   │   ├── WebSocketIndicator.jsx # Estado WebSocket
│   │   ├── NotificationsPanel.jsx # Panel notificaciones (topbar)
│   │   └── PendingApprovalsButton.jsx # Pendientes por aprobar
│   ├── splendidfarms/           # Componentes Splendid Farms
│   ├── splendidbyporvenir/      # Componentes SxP (placeholder)
│   └── workspace/               # Layout y navegación workspace
│       ├── ModuleLoader.jsx     # Carga dinámica módulos (60+ registros)
│       └── UserTopbar.jsx       # Topbar con notificaciones
│
├── contexts/                    # 7 contextos (Context API, no Redux)
│   ├── AuthContext.jsx          # user, token, login, logout
│   ├── WorkspaceContext.jsx     # Empresa, app, módulo, permisos
│   ├── AlertContext.jsx         # Toast success/error/warning/info
│   ├── ConfirmContext.jsx       # confirmDelete, confirmAction
│   ├── EmpaqueOAContext.jsx     # Planta empacadora (sessionStorage)
│   ├── TemporadaOAContext.jsx   # Temporada activa (sessionStorage)
│   └── ThemeContext.jsx         # Tema claro/oscuro
│
├── hooks/                       # 97+ hooks organizados por empresa/app
│   ├── index.js                 # Re-exporta hooks globales
│   ├── admin/                   # 10 hooks: schedules, enterprises, users, permisos...
│   │   └── useAdminSchedules, useApplications, useApprovalProcesses,
│   │       useEnterprises, useHierarchicalPermissions, useModules,
│   │       useSubmodules, useUserPermissions, useUsers
│   ├── sistema/                 # 6 hooks: auth, echo, notifications, profile...
│   │   └── useAuth, useEcho, useLocalStorage, useNotifications,
│   │       usePendingApprovals, useProfile
│   ├── workspace/               # useWorkspaceNavigation
│   ├── grupoesplendido/rh/      # 10 hooks RH
│   │   └── useAttendance, useDepartments, useEmployees, useIncidents,
│   │       useIncidentTypes, usePositions, useTimeClock, useVacations,
│   │       useWorkSchedules
│   └── splendidfarms/
│       ├── administration/
│       │   ├── agricola/        # 7 hooks: cultivos, ciclos, temporadas...
│       │   └── organizacion/    # 4 hooks: branches, entities, areas...
│       ├── inventory/
│       │   ├── catalogos/       # 6 hooks: brands, products, categories,
│       │   │                    #   recipes, tiposCarga, unitsOfMeasure
│       │   ├── operaciones/     # 2 hooks: inventoryMovements, movementTypes
│       │   └── compras/         # 2 hooks: purchaseOrders, purchaseReceipts
│       └── operacion-agricola/
│           ├── agricola/        # 11 hooks: catalogos, costeo, diagnostico,
│           │                    #   etapas, plagas, lotes, productores...
│           ├── cosecha/         # 5 hooks: calidad, cierres, entidades, salidas, ventas
│           └── empaque/         # 7 hooks: recepciones, proceso, produccion,
│                                #   rezaga, embarques, ventaRezaga, calidad
│
├── services/
│   ├── api.js                   # fetchAPI (auto-conversión camelCase ↔ snake_case)
│   └── echo.js                  # Configuración Laravel Echo (Reverb WebSockets)
│
├── utils/
│   └── caseConverter.js         # Utilidades de conversión de caso
│
├── config/
│   ├── api.config.js            # Configuración API (URL base, etc.)
│   └── enterprises.js           # Configuración de empresas
│
├── modules/
│   ├── index.js                 # Índice de módulos
│   ├── splendidfarms/           # Módulos Splendid Farms
│   └── splendidbyporvenir/      # Módulos SxP
│
├── views/
│   ├── Dashboard.jsx            # Dashboard principal
│   ├── Home.jsx                 # Página de inicio
│   ├── Unauthorized.jsx         # Acceso denegado
│   ├── sistema/
│   │   └── ProfileView.jsx      # Perfil (tabs: info, pendientes, vacaciones, seguridad)
│   ├── admin/
│   │   └── logs/                # Vista de logs de actividad
│   ├── grupoesplendido/rh/      # 9 vistas RH
│   │   ├── AsistenciaView, ChecadorView, DepartamentosView
│   │   ├── EmpleadosView, HorariosView, IncidenciasView
│   │   ├── PuestosView, TiposIncidenciaView, VacacionesView
│   └── splendidfarms/
│       ├── administration/      # 13 vistas
│       │   ├── agricola/        # cultivos, ciclos, temporadas, variedades,
│       │   │                    # tipos-variedad, productores, zonas, lotes
│       │   ├── organizacion/    # sucursales, tipos-entidades, entidades, áreas
│       │   └── catalogos/       # proveedores
│       ├── inventory/           # 13 vistas
│       │   ├── catalogos/       # categorías (tree), artículos (marca+img), recetas
│       │   ├── operaciones/     # entradas, salidas, transferencias, ajustes, movimientos
│       │   ├── compras/         # órdenes de compra, recepciones
│       │   └── reportes/        # stock, movimientos, valorizado
│       ├── accounting/          # 1 vista
│       │   └── cuentasporpagar/ # CxP con pagos
│       └── operacion-agricola/  # 20 vistas
│           ├── agricola/        # productores, zonas, lotes, etapas, plan-siembra,
│           │                    # visitas-campo, aplicaciones, requisiciones, costeo
│           ├── cosecha/         # salidas-campo, cierres, ventas, calidad
│           └── empaque/         # recepciones, proceso, producción, rezaga,
│                                # embarques, venta-rezaga, calidad
│
└── layouts/
    ├── LayoutAdmin.jsx          # Layout panel admin
    └── LayoutUser.jsx           # Layout workspace usuario
```

## Flujo de Carga de Módulos

```
Usuario navega → WorkspaceContext detecta empresa/app/módulo/submódulo
  → ModuleLoader busca en REGISTERED_MODULES (60+ registros)
    → Si existe: renderiza vista custom (lazy-loaded con Suspense)
    → Si no existe: renderiza GenericSubmoduleView
```

## Convenciones de Nombre

| Tipo       | Patrón                                           | Ejemplo                |
| ---------- | ------------------------------------------------ | ---------------------- |
| Vista      | `{Entidad}View.jsx`                              | `ProductsView.jsx`     |
| Hook CRUD  | `use{Entidades}.js`                              | `useProducts.js`       |
| Contexto   | `{Nombre}Context.jsx`                            | `EmpaqueOAContext.jsx` |
| Componente | `{Entidad}FormModal.jsx`                         | `ProductFormModal.jsx` |
| Index      | `export { default as EntidadView } from "./..."` | Named export siempre   |

## Tecnologías

| Librería           | Uso                        |
| ------------------ | -------------------------- |
| React 19           | UI framework               |
| Vite 7             | Build tool                 |
| TailwindCSS 4      | Estilos (`bg-linear-to-r`) |
| react-router-dom 7 | Routing dinámico           |
| framer-motion      | Animaciones                |
| lucide-react       | Iconos + DynamicIcon       |
| date-fns           | Formateo de fechas         |
| Laravel Echo       | WebSockets (Reverb)        |

# SENTINEL 3.0 Frontend - Arquitectura

## Visión General

SENTINEL 3.0 es un ERP multi-tenant con jerarquía **Empresa → Aplicación → Módulo → Submódulo**. El frontend es una SPA en React 19 que consume una API Laravel 12 via Sanctum (Bearer tokens) y recibe eventos en tiempo real via Laravel Reverb (WebSockets).

## Capas de la Arquitectura

```
┌─────────────────────────────────────────────────┐
│  VISTAS (60+ views)                             │
│  Componentes de página organizados por empresa  │
├─────────────────────────────────────────────────┤
│  HOOKS (97+ hooks)                              │
│  Lógica CRUD, estado, tiempo real               │
├─────────────────────────────────────────────────┤
│  CONTEXTOS (7 contexts)                         │
│  Estado global: Auth, Workspace, Alerts, etc.   │
├─────────────────────────────────────────────────┤
│  SERVICIOS                                      │
│  fetchAPI (auto camelCase↔snake_case) + Echo    │
├─────────────────────────────────────────────────┤
│  API Laravel 12 + Sanctum + Reverb              │
└─────────────────────────────────────────────────┘
```

## Sistema Híbrido de Módulos

El `ModuleLoader.jsx` implementa un sistema híbrido con 60+ módulos registrados:

1. **Backend** envía la jerarquía de módulos/submódulos asignados al usuario
2. **WorkspaceContext** mantiene el estado de navegación actual
3. **ModuleLoader** busca la ruta en `REGISTERED_MODULES`
4. **Si existe registro** → renderiza vista custom (lazy-loaded con React.Suspense)
5. **Si no existe** → renderiza `GenericSubmoduleView` automática

### Registro de Módulos

```javascript
const REGISTERED_MODULES = {
  // Clave: "{empresa}/{app}/{modulo}/{submodulo}"
  "splendidfarms/inventario/catalogos/articulos": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/articulos").then(
      (module) => ({ default: module.ProductsView }),
    ),
  ),
  // ... 60+ registros más
};
```

## Contextos

| Contexto           | Alcance   | Persistencia    | Función                        |
| ------------------ | --------- | --------------- | ------------------------------ |
| AuthContext        | Global    | Token en memory | Autenticación Sanctum          |
| WorkspaceContext   | Workspace | —               | Empresa, app, módulo, permisos |
| AlertContext       | Global    | —               | Toast notifications            |
| ConfirmContext     | Global    | —               | Modales de confirmación        |
| EmpaqueOAContext   | Sesión    | sessionStorage  | Planta empacadora seleccionada |
| TemporadaOAContext | Sesión    | sessionStorage  | Temporada activa OA            |
| ThemeContext       | Global    | localStorage    | Tema claro/oscuro              |

## Patrón de Hooks CRUD

Cada entidad tiene un hook que encapsula:

```javascript
export const useEntidad = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Headers obligatorios para auditoría
  const contextHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "articulos",
  };

  // Suscripción a eventos en tiempo real
  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "catalogos",
    },
    "entity.updated",
    handleRealtimeEvent,
  );

  // CRUD: fetch, create, update, delete
  const fetchItems = useCallback(async (params) => {
    const data = await fetchAPI(endpoint, { headers: contextHeaders });
    setItems(data.data || []);
  }, []);

  return { items, loading, fetchItems, createItem, updateItem, deleteItem };
};
```

**Patrón crítico**: Después de crear/actualizar/eliminar, NO actualizar estado local directamente si hay broadcast. Esperar el evento WebSocket para consistencia entre usuarios.

## Conversión Automática de Casos

`fetchAPI()` en `services/api.js` convierte automáticamente:

- **Request**: camelCase → snake_case (excepto FormData)
- **Response**: snake_case → camelCase

```javascript
// Frontend envía: { brandId: 5, isActive: true }
// Backend recibe: { brand_id: 5, is_active: true }
```

**Excepción FormData**: Cuando se usa FormData (ej: upload de imágenes en artículos), la conversión se hace manualmente:

```javascript
const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
data.append(snakeKey, typeof value === "boolean" ? (value ? "1" : "0") : value);
```

## Tiempo Real (WebSockets)

Via Laravel Reverb + Echo:

| Canal                                | Eventos                                  |
| ------------------------------------ | ---------------------------------------- |
| `App.Models.User.{id}`               | Notificaciones personales                |
| `module.{enterprise}.{app}.{module}` | CRUD de módulo (created/updated/deleted) |
| `vacation.{slug}.updated`            | Cambios en vacaciones                    |
| `enterprise.{id}`                    | Eventos de empresa                       |
| `presence.enterprise.{id}`           | Usuarios conectados                      |

## Patrones Frontend Importantes

### Quick-Create en Selects

En formularios que refieren catálogos, se incluye un botón `+` para crear un registro inline sin cambiar de vista:

```javascript
// Ejemplo: Marca en modal de artículos
<select value={formData.brandId}>
  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
</select>
<button onClick={() => setShowBrandInput(true)}>+</button>
```

### Endpoint `list` para Dropdowns

Los catálogos exponen un endpoint `/list` que retorna solo (`id`, `code`, `name`) sin paginación para poblar selects ligeros.

### Imágenes con FormData

Los artículos usan `FormData` en lugar de JSON:

- `_method=PUT` para updates (Laravel)
- Booleans convertidos a `"1"/"0"` (no `"true"/"false"`)
- Imagen como `data.append("image", file)`

### Notas Técnicas

- **TailwindCSS 4**: Usar `bg-linear-to-r` (NO `bg-gradient-to-r`)
- **Confirmaciones**: `useConfirm()` del ConfirmContext, NUNCA `window.confirm()`
- **Alertas**: `useAlert()` del AlertContext
- **Fechas**: `date-fns` para formateo
- **Iconos**: `lucide-react` + `DynamicIcon` para renderizado dinámico por nombre
- **Animaciones**: `framer-motion`

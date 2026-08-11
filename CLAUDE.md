# SENTINEL 3.0 — Frontend (Claude Code Instructions)

> Este archivo se carga automáticamente al iniciar una sesión de Claude Code en este repo.
> Complementa (no reemplaza) las skills del proyecto en `.claude/skills/` — Claude debe
> invocarlas cuando apliquen: `react-view-workflow`, `frontend-design-quality`.

## Regla obligatoria: verificación post-cambio

**Después de CADA cambio de código, verificar antes de dar por terminado:**

```bash
npm run build   # Debe compilar sin errores
npm run lint    # Revisar errores nuevos (el proyecto ya tiene algunos falsos positivos conocidos, ver abajo)
```

No dar por terminado un cambio sin validar que `npm run build` pasa exitosamente.

## Arquitectura

Sistema multi-tenant con jerarquía: **Empresa → Aplicación → Módulo → Submódulo**. React 19 + Vite 7 + TailwindCSS 4, conecta a backend Laravel 12 + Sanctum.

## Patrones críticos

### 1. Conversión automática camelCase ↔ snake_case
`fetchAPI()` en `src/services/api.js` convierte automáticamente para bodies JSON. **NO convertir manualmente** — excepto para `FormData` (ver punto 5), que no pasa por esa conversión.
```javascript
// Frontend envía: { firstName: "Juan" } → API recibe: { first_name: "Juan" }
```

### 2. Sistema de módulos híbrido
Los submódulos con vista personalizada se registran en `REGISTERED_MODULES` de `src/components/workspace/ModuleLoader.jsx`, con clave `{empresa}/{app}/{modulo}/{submodulo}`. Si no hay registro, se usa una vista genérica automática.
```javascript
'splendidfarms/inventario/activos-fijos/activos': lazy(() =>
  import('../../views/splendidfarms/inventory/catalogos/activos-fijos').then(
    (module) => ({ default: module.FixedAssetsView })
  )
),
```

### 3. Estructura de módulos personalizados
```
src/views/{empresa}/{app}/{modulo}/{submodulo}/
├── index.js           # export { default as EntidadView } from "./EntidadView"
└── EntidadView.jsx

src/hooks/{empresa}/{app}/{modulo}/
└── useEntidad.js       # Hook CRUD con tiempo real

src/components/{empresa}/{app}/{modulo}/
└── EntidadFormModal.jsx
```

### 4. Headers de contexto (obligatorios para auditoría en backend)
```javascript
const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "inventario",
  "X-Module-Slug": "activos-fijos",
  "X-Submodule-Slug": "activos",
};
```

### 5. FormData para uploads (imagen) — conversión manual
```javascript
const data = new FormData();
Object.entries(formData).forEach(([key, value]) => {
  if (value !== "" && value !== null && value !== undefined) {
    const snakeKey = key.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);
    data.append(snakeKey, typeof value === "boolean" ? (value ? "1" : "0") : value);
  }
});
if (image) data.append("image", image);
// Para update: data.append("_method", "PUT") + método POST (Laravel)
```
⚠️ Al combinar un input de FormData con estilos de ancho (`w-full` en `fieldClass`) dentro de una fila flex (`flex-1`/`w-1/3`), usar la variante sin `w-full` — ver `fieldClassInline` en `FixedAssetsView.jsx` como referencia; es un bug real que ya se dio en este proyecto.

### 6. Quick-create en selects de catálogo (patrón establecido)
Botón "+" junto al select que abre un input inline para crear el registro sin salir del modal (ver Marca en `ProductFormModal`, o Tipo/Subtipo/Marca en `FixedAssetFormModal`).

### 7. Selects con buscador
Usar `SearchableSelect` (`components/sistema/common/SearchableSelect.jsx`, wrapper de `react-select` con dark mode vía `ThemeContext`) en vez de `<select>` nativo — es el estándar del proyecto para cualquier dropdown con más de unas pocas opciones.

## Contextos disponibles

```javascript
useAuth();          // user, token, login, logout, isAuthenticated
useWorkspace();     // currentEnterprise, currentApplication, permissions, submodule
useAlert();         // .success(msg) / .error(msg) — SIEMPRE usar, nunca alert()
useConfirm();       // confirmDelete(msg) / confirmAction(msg) — SIEMPRE usar, nunca window.confirm()
useEmpaqueOA();     // planta empacadora activa (sessionStorage)
useTemporadaOA();   // temporada activa (sessionStorage)
useTheme();         // { isDark, toggleTheme } — usar para estilos dinámicos (ej. react-select)
```

## Componentes del sistema (`src/components/sistema`)

```javascript
import {
  Modal, DynamicIcon, LoadingScreen, Button, Card, Badge, SearchBar,
  SearchableSelect, ImageUpload, NotificationsPanel, PendingApprovalsButton,
} from "../components/sistema";
```

## Tiempo real (Laravel Reverb)

```javascript
useModuleChannel({ enterprise, application, module }, 'evento.updated', (event) => {
  // event.action: created|updated|deleted, event.data: {...}
});
```
**Patrón crítico**: en hooks CRUD, tras crear/actualizar/eliminar, esperar el evento broadcast para actualizar estado — no mutar estado local directamente (aunque en la práctica varios hooks recientes sí hacen fallback local cuando `!data.broadcasted`, ver `useFixedAssets.js` como ejemplo del patrón híbrido actual).

## Rutas API (prefijos)

| Prefijo | Uso |
|---|---|
| `/api/auth/*`, `/api/profile/*`, `/api/notifications/*`, `/api/pending-approvals/*` | Globales |
| `/api/admin/*` | Panel admin |
| `/api/grupoesplendido/rh/*` | RH |
| `/api/splendidfarms/administration/*` | Administración SF |
| `/api/splendidfarms/inventario/*` | Inventario SF (incluye `activos-fijos/{activos,tipos-activo}`) |
| `/api/splendidfarms/contabilidad/*` | Contabilidad SF |
| `/api/splendidfarms/operacion-agricola/*` | Agrícola + cosecha + empaque |
| `/api/checador/*` | Checador público (sin auth) |

## Comandos

```bash
npm run dev       # Servidor Vite :5173
npm run build     # Producción
npm run lint      # ESLint
```

## Skills del proyecto (`.claude/skills/`)

| Skill | Cuándo se activa |
|---|---|
| `react-view-workflow` | Crear un submódulo nuevo (hook + vista + registro en ModuleLoader) |
| `frontend-design-quality` | Crear/tocar UI, code review visual, revisar accesibilidad/dark mode |

## Estándares obligatorios (resumen — detalle en `frontend-design-quality`)

- Dark mode completo (`dark:` en TODOS los colores), responsive mobile-first, empty states con ícono + CTA, loading states, animaciones con `framer-motion`.
- `useConfirm()` en vez de `window.confirm()`, `useAlert()` en vez de `alert()`, iconos `lucide-react` (nunca emojis).
- TailwindCSS 4: usar `bg-linear-to-r` (no `bg-gradient-to-r`, que es de Tailwind 3).
- Keys estables en listas (`item.id`, no índice), `useCallback` en funciones usadas como dependencia.

## ⚠️ Huecos conocidos del proyecto (pendientes de mejora)

- **ESLint incompleto**: falta `eslint-plugin-react` (solo están `react-hooks` y `react-refresh`), por lo que componentes usados solo como JSX (`<motion.div>`, `<Icon />` desestructurado de props) se marcan como `no-unused-vars` — falso positivo constante. Se puede arreglar agregando el plugin y la regla `react/jsx-uses-vars`.
- **Sin Prettier**: no hay `.prettierrc`, el formateo depende del editor de cada quien.

## Estructura de directorios (resumen)

```
src/
├── components/{admin,sistema,splendidfarms,workspace}/
├── contexts/           # Auth, Workspace, Alert, Confirm, EmpaqueOA, TemporadaOA, Theme
├── hooks/{empresa}/{app}/{modulo}/useNombreRecurso.js
├── services/api.js     # fetchAPI con conversión automática camelCase↔snake_case
├── services/echo.js    # Configuración Laravel Echo
├── views/{empresa}/{app}/{modulo}/{submodulo}/
└── layouts/{LayoutAdmin,LayoutUser}.jsx
```

## Checklist para un módulo nuevo

1. [ ] Registrar en `REGISTERED_MODULES` (`ModuleLoader.jsx`)
2. [ ] Vista en `src/views/{empresa}/{app}/{modulo}/{submodulo}/` + hook CRUD en `src/hooks/...`
3. [ ] Named export desde `index.js` en ambos
4. [ ] Headers `X-*` en todas las peticiones; canal de tiempo real si aplica
5. [ ] `useConfirm()` / `useAlert()`, nunca `window.confirm()`/`alert()`
6. [ ] Booleans en FormData como `"1"/"0"`, no `"true"/"false"`
7. [ ] Dark mode completo, responsive, empty/loading states, animación de entrada

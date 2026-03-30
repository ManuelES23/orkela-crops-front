# SENTINEL 3.0 - Guía Rápida de Desarrollo

## Requisitos

- **Node.js** 18+ con npm
- **PHP** 8.2+ con Composer
- **MySQL** 8.0
- **Backend** corriendo en localhost:8000

## Iniciar Desarrollo

```bash
# Backend (desde sentinel-back/)
composer dev              # Server + queue + logs + reverb

# Frontend (desde sentinel-front/)
npm install               # Instalar dependencias (solo primera vez)
npm run dev               # Servidor Vite :5173
```

## Crear un Nuevo Módulo (Checklist Completo)

### 1. Backend

```bash
# Migración
php artisan make:migration create_mi_entidad_table

# Modelo (con Loggable + SoftDeletes)
php artisan make:model MiEntidad
```

**Modelo** (`app/Models/MiEntidad.php`):

```php
use App\Traits\Loggable;

class MiEntidad extends Model
{
    use HasFactory, Loggable, SoftDeletes;

    protected $fillable = ['code', 'name', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];
}
```

**Controller** (`app/Http/Controllers/Api/SplendidFarms/.../MiEntidadController.php`):

- CRUD estándar con formato `['success' => true, 'data' => ...]`
- Auto-generación de código con `withTrashed()`
- Endpoint `list` si es catálogo para dropdowns

**Rutas** (`routes/api.php`):

```php
Route::get('mi-entidad/list', [MiEntidadController::class, 'list']);
Route::apiResource('mi-entidad', MiEntidadController::class)
    ->parameters(['mi-entidad' => 'miEntidad']);
```

### 2. Frontend

**Hook** (`src/hooks/splendidfarms/{app}/{modulo}/useMiEntidad.js`):

```javascript
export const useMiEntidad = () => {
  const contextHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "mi-app",
    "X-Module-Slug": "mi-modulo",
    "X-Submodule-Slug": "mi-entidad",
  };

  // CRUD con fetchAPI + contextHeaders
  // useModuleChannel para tiempo real
  return { items, loading, fetchItems, createItem, updateItem, deleteItem };
};
```

**Exportar** en `src/hooks/.../index.js`:

```javascript
export { useMiEntidad } from "./useMiEntidad";
```

**Vista** (`src/views/splendidfarms/{app}/{modulo}/mi-entidad/`):

```
mi-entidad/
├── index.js            # export { default as MiEntidadView } from "./MiEntidadView"
└── MiEntidadView.jsx   # Vista con tabla + modal CRUD
```

**Registrar** en `ModuleLoader.jsx`:

```javascript
"splendidfarms/{app}/{modulo}/mi-entidad": lazy(() =>
  import("../../views/splendidfarms/{app}/{modulo}/mi-entidad").then(
    (module) => ({ default: module.MiEntidadView })
  )
),
```

## Patrones Frecuentes

### FormData (con imagen)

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

### Quick-Create en Selects

```javascript
// Select + botón "+" para crear inline
<select value={formData.brandId}>
  <option value="">-- Sin selección --</option>
  {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
</select>
<button onClick={() => setShowInput(true)}>
  <Plus className="w-4 h-4" />
</button>
```

### Confirmaciones y Alertas

```javascript
// NUNCA usar window.confirm() ni window.alert()
const { confirmDelete } = useConfirm();
const alert = useAlert();

await confirmDelete("¿Eliminar este registro?");
alert.success("Guardado correctamente");
alert.error("Error al guardar");
```

## Comandos Útiles

```bash
# Frontend
npm run dev          # Desarrollo (:5173)
npm run build        # Producción
npm run lint         # ESLint

# Backend
composer dev         # Todo junto (server + queue + logs + reverb)
php artisan migrate  # Migraciones
php artisan tinker   # REPL
php artisan pail     # Logs en tiempo real

# Base de datos
php artisan migrate:fresh --seed  # Reset completo
```

## Notas Importantes

- **TailwindCSS 4**: `bg-linear-to-r` (NO `bg-gradient-to-r`)
- **Booleans en FormData**: `"1"/"0"` (NO `"true"/"false"`)
- **fetchAPI**: Convierte automáticamente camelCase↔snake_case (excepto FormData)
- **\_method=PUT**: Necesario en FormData para updates en Laravel
- **Fechas**: Usar `date-fns`, cuidado con timezone

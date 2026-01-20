# Guía de Uso - Arquitectura Modular Híbrida

## 📖 Resumen

Sentinel utiliza una **arquitectura modular híbrida** que combina:

1. **Datos dinámicos del backend**: Empresas, aplicaciones, módulos y submódulos se obtienen de la API
2. **Vistas genéricas automáticas**: Cada módulo/submódulo tiene una vista funcional sin necesidad de código
3. **Implementaciones personalizadas opcionales**: Puedes crear vistas personalizadas para módulos específicos

### Ventajas de este Enfoque:

- ✅ **Cero configuración**: Los módulos del backend funcionan automáticamente
- ✅ **Vistas genéricas**: Cada módulo/submódulo tiene una UI profesional por defecto
- ✅ **Personalización opcional**: Solo creas código cuando necesitas funcionalidad específica
- ✅ **Code Splitting**: Implementaciones personalizadas se cargan bajo demanda
- ✅ **Escalabilidad**: Agregar módulos en el backend los hace disponibles inmediatamente

## 🔄 Cómo Funciona

### 1. **Backend como Fuente de Verdad**

El backend ya tiene toda la estructura:

- ✅ Empresas (enterprises)
- ✅ Aplicaciones (applications)
- ✅ Módulos (modules)
- ✅ Submódulos (submodules)
- ✅ Permisos de usuarios

### 2. **Flujo de Renderizado**

```
Usuario selecciona módulo
        ↓
ModuleLoader recibe datos del backend
        ↓
¿Existe implementación personalizada?
    ├─ SÍ → Carga componente personalizado
    └─ NO → Muestra vista genérica
```

### 3. **Vistas Genéricas Automáticas**

**Vista de Módulo** (cuando no hay submódulo seleccionado):

- Muestra el nombre, descripción e icono del módulo
- Lista todos los submódulos como tarjetas interactivas
- Navegación automática a submódulos

**Vista de Submódulo**:

- Muestra el nombre, descripción e icono del submódulo
- Placeholder profesional listo para personalizar
- Información del submódulo (ID, slug, etc.)

## 🗂️ Estructura de Carpetas (Opcional)

La carpeta `modules/` es **opcional** y solo se usa para implementaciones personalizadas:

```
src/
├── modules/                           # 🎨 Implementaciones personalizadas (OPCIONAL)
│   ├── splendid-farms/
│   │   └── sentinel/
│   │       └── inventario/
│   │           └── productos/
│   │               └── ProductosView.jsx  # Vista personalizada
├── components/
│   └── ModuleLoader.jsx               # 🔌 Renderiza vistas genéricas o personalizadas
├── hooks/
│   └── useWorkspaceNavigation.js      # 🧭 Navegación jerárquica
└── views/
    └── workspace/
        └── Dashboard.jsx              # 📊 Usa ModuleLoader
```

## 🎯 Cuándo Crear Implementaciones Personalizadas

**NO necesitas crear código para:**

- ✅ Módulos simples que solo listan submódulos
- ✅ Submódulos que aún no tienen funcionalidad específica
- ✅ Prototipos y pruebas rápidas

**SÍ necesitas crear código personalizado para:**

- 📝 Formularios complejos
- 📊 Dashboards con gráficos
- 📋 Tablas con CRUD completo
- 🔍 Búsquedas y filtros avanzados
- 📦 Funcionalidades específicas del negocio

## 🛣️ Mapeo URL → Estructura

| Ruta URL                                        | Carpeta                                                 | Componente Cargado           |
| ----------------------------------------------- | ------------------------------------------------------- | ---------------------------- |
| `/splendid-farms/sentinel`                      | `modules/splendid-farms/sentinel/`                      | Dashboard (vista de módulos) |
| `/splendid-farms/sentinel/inventario`           | `modules/splendid-farms/sentinel/inventario/`           | `InventarioView.jsx`         |
| `/splendid-farms/sentinel/inventario/productos` | `modules/splendid-farms/sentinel/inventario/productos/` | `ProductosView.jsx`          |

## 🔧 Componentes Clave

### 1. ModuleLoader (`components/ModuleLoader.jsx`)

Componente inteligente que:

- ✅ Recibe datos del workspace (módulo/submódulo seleccionado)
- ✅ Verifica si existe implementación personalizada en `REGISTERED_MODULES`
- ✅ Si existe: Carga el componente personalizado con lazy loading
- ✅ Si no existe: Renderiza vista genérica automática

```javascript
// Registro de módulos personalizados
const REGISTERED_MODULES = {
  "splendid-farms/sentinel/inventario/productos": lazy(() =>
    import("../modules/splendid-farms/sentinel/inventario/productos")
  ),
};

// Uso automático en Dashboard
<ModuleLoader />;
```

### 2. Vistas Genéricas Incluidas

**GenericModuleView**:

- Muestra información del módulo
- Lista submódulos en grid de tarjetas
- Navegación automática al hacer clic

**GenericSubmoduleView**:

- Muestra información del submódulo
- Placeholder profesional
- Instrucciones para personalizar

### 3. useWorkspaceNavigation (`hooks/useWorkspaceNavigation.js`)

Hook para navegación jerárquica (sin cambios):

```javascript
const { navigateToWorkspace } = useWorkspaceNavigation();

// Navegar a un módulo
navigateToWorkspace({ module: selectedModule });

// Navegar a un submódulo
navigateToWorkspace({ module, submodule });
```

## 📝 Crear una Vista Personalizada

Solo necesitas hacer esto si quieres funcionalidad específica más allá de la vista genérica.

### Paso 1: Crear el Componente

```bash
# Crear carpeta (opcional, puedes ponerlo donde quieras)
mkdir -p src/modules/splendid-farms/sentinel/inventario/productos
```

```javascript
// src/modules/splendid-farms/sentinel/inventario/productos/ProductosView.jsx
import React from "react";

const ProductosView = () => {
  return (
    <div className='p-6'>
      <h1 className='text-2xl font-bold'>Gestión de Productos</h1>
      {/* Tu implementación aquí */}
      <table>...</table>
      <form>...</form>
    </div>
  );
};

export default ProductosView;
```

### Paso 2: Registrar el Módulo

```javascript
// src/components/ModuleLoader.jsx
const REGISTERED_MODULES = {
  // Agregar tu módulo personalizado
  "splendid-farms/sentinel/inventario/productos": lazy(() =>
    import(
      "../modules/splendid-farms/sentinel/inventario/productos/ProductosView"
    )
  ),
};
```

### Paso 3: ¡Listo!

El `ModuleLoader` automáticamente:

- ✅ Detecta que existe una implementación personalizada
- ✅ Carga el componente con lazy loading
- ✅ Muestra LoadingScreen mientras carga
- ✅ Renderiza tu vista personalizada

**No necesitas**:

- ❌ Crear archivos index.js
- ❌ Exportar metadata
- ❌ Configurar rutas
- ❌ Modificar el Dashboard

## 🎨 Ejemplo Completo

### Backend (Ya lo tienes)

```json
{
  "enterprise": { "slug": "splendid-farms", "name": "Splendid Farms" },
  "application": { "slug": "sentinel", "name": "Sentinel" },
  "modules": [
    {
      "slug": "inventario",
      "name": "Inventario",
      "icon": "Package",
      "submodules": [
        {
          "slug": "productos",
          "name": "Productos",
          "icon": "ShoppingBag"
        }
      ]
    }
  ]
}
```

### Frontend (Automático)

1. **Usuario selecciona "Inventario"** → Se muestra `GenericModuleView` con tarjeta de "Productos"
2. **Usuario hace clic en "Productos"** → Verifica si existe implementación personalizada
3. **Si existe** → Carga `ProductosView.jsx`
4. **Si no existe** → Muestra `GenericSubmoduleView`

## 🎯 Convenciones

### Nombres de Archivos

- **Carpetas**: kebab-case (`nuevo-modulo`, `gestion-usuarios`)
- **Componentes**: PascalCase (`NuevoModuloView.jsx`, `ProductList.jsx`)
- **Hooks**: camelCase con prefijo `use` (`useModuleData.js`)
- **Servicios**: camelCase con sufijo `API` (`productsAPI.js`)

### Exports

```javascript
// ✅ Correcto
export default NuevoModuloView;

// ✅ También correcto
export { default as NuevoModuloView } from "./views/NuevoModuloView";
```

### Metadata

Siempre exportar metadata del módulo/submódulo:

```javascript
export const moduleMetadata = {
  slug: "slug-kebab-case",
  name: "Nombre Legible",
  icon: "LucideIconName",
  description: "Descripción breve",
};
```

## 🔍 Debugging

### Ver qué módulo se está cargando

Abre la consola del navegador y busca:

```
Loading module: splendid-farms/sentinel/inventario
```

### Módulo no encontrado

Si ves "Módulo no encontrado", verifica:

1. ✅ La carpeta existe en la ruta correcta
2. ✅ El archivo `index.js` existe y exporta correctamente
3. ✅ Los slugs coinciden exactamente (sensible a mayúsculas)
4. ✅ Los permisos están configurados en el backend

### Error de importación

Si hay errores de importación:

1. ✅ Verifica que el componente esté exportado
2. ✅ Revisa la sintaxis de `export default`
3. ✅ Asegúrate de que no haya errores de sintaxis en el componente

## 📊 Performance

### Bundle Splitting

Cada módulo se carga en un chunk separado:

```
inventario.chunk.js       # Solo se carga al visitar /inventario
productos.chunk.js        # Solo se carga al visitar /productos
```

### Lazy Loading

Los módulos se cargan bajo demanda:

```javascript
// Dashboard.jsx ya implementa esto automáticamente
<Suspense fallback={<LoadingScreen />}>
  <ModuleComponent />
</Suspense>
```

## 🚀 Próximos Pasos

1. ✅ Migrar módulos existentes a la nueva estructura
2. ✅ Crear más módulos de ejemplo (Producción, Ventas, etc.)
3. ✅ Implementar preloading de módulos frecuentes
4. ✅ Agregar tests unitarios por módulo
5. ✅ Documentar APIs de cada módulo

## 📚 Referencias

- **Router**: `src/router.jsx` - Rutas dinámicas
- **ModuleLoader**: `src/components/ModuleLoader.jsx` - Cargador de módulos
- **useWorkspaceNavigation**: `src/hooks/useWorkspaceNavigation.js` - Hook de navegación
- **Ejemplo completo**: `src/modules/splendid-farms/sentinel/inventario/`

---

**¡La estructura está lista para escalar! 🎉**

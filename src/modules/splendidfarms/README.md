# Splendid Farms

Empresa agrícola especializada en cultivos.

## Aplicaciones Disponibles

### 1. Gestión Agrícola (`agricultural`)

**Slug:** `agricultural`  
**Icono:** 🌱  
**Ruta:** `/splendidfarms/agricultural`  
**Descripción:** Manejo de cultivos, siembras y cosechas

**Módulos sugeridos:**

- Cultivos
- Siembras
- Cosechas
- Riego
- Fertilización
- Control de Plagas

### 2. Administración (`administration`)

**Slug:** `administration`  
**Icono:** 📋  
**Ruta:** `/splendidfarms/administration`  
**Descripción:** Gestión administrativa general

**Módulos sugeridos:**

- Recursos Humanos
- Inventario
- Activos Fijos
- Documentación
- Reportes

### 3. Contabilidad (`accounting`)

**Slug:** `accounting`  
**Icono:** 💰  
**Ruta:** `/splendidfarms/accounting`  
**Descripción:** Gestión contable y financiera

**Módulos sugeridos:**

- Cuentas por Pagar
- Cuentas por Cobrar
- Libro Mayor
- Balance General
- Estado de Resultados
- Flujo de Caja

## Crear Módulos Personalizados

Para agregar un módulo personalizado a cualquier aplicación:

```bash
# Ejemplo: Agregar módulo de Inventario a Administración
cd src/modules/splendidfarms/administration
mkdir inventario
cd inventario
mkdir views components
```

Luego crear el componente y registrarlo en `ModuleLoader.jsx`:

```javascript
const REGISTERED_MODULES = {
  "splendidfarms/administration/inventario": lazy(() =>
    import("../modules/splendidfarms/administration/inventario/InventarioView")
  ),
};
```

## Notas

- Los módulos se crean dinámicamente desde el backend
- Solo necesitas crear implementaciones personalizadas para funcionalidades específicas
- Las vistas genéricas se generan automáticamente

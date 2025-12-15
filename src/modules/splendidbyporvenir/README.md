# Splendid by Porvenir

Empresa de exportación y ventas de fruta.

## Aplicaciones Disponibles

### 1. Ventas (`sales`)

**Slug:** `sales`  
**Icono:** 🛒  
**Ruta:** `/splendidbyporvenir/sales`  
**Descripción:** Gestión de ventas y clientes

**Módulos sugeridos:**

- Clientes
- Pedidos
- Cotizaciones
- Facturación
- Seguimiento de Ventas
- Análisis de Ventas

### 2. Exportaciones (`exports`)

**Slug:** `exports`  
**Icono:** 🚢  
**Ruta:** `/splendidbyporvenir/exports`  
**Descripción:** Manejo de exportaciones

**Módulos sugeridos:**

- Embarques
- Documentación Aduanal
- Contenedores
- Tracking
- Certificados
- Logística Internacional

### 3. Compras (`purchases`)

**Slug:** `purchases`  
**Icono:** 🍎  
**Ruta:** `/splendidbyporvenir/purchases`  
**Descripción:** Gestión de compras de fruta

**Módulos sugeridos:**

- Proveedores
- Órdenes de Compra
- Recepción de Mercancía
- Calidad de Fruta
- Pagos a Proveedores
- Análisis de Precios

## Crear Módulos Personalizados

Para agregar un módulo personalizado a cualquier aplicación:

```bash
# Ejemplo: Agregar módulo de Clientes a Ventas
cd src/modules/splendidbyporvenir/sales
mkdir clientes
cd clientes
mkdir views components
```

Luego crear el componente y registrarlo en `ModuleLoader.jsx`:

```javascript
const REGISTERED_MODULES = {
  "splendidbyporvenir/sales/clientes": lazy(() =>
    import("../modules/splendidbyporvenir/sales/clientes/ClientesView")
  ),
};
```

## Notas

- Los módulos se crean dinámicamente desde el backend
- Solo necesitas crear implementaciones personalizadas para funcionalidades específicas
- Las vistas genéricas se generan automáticamente

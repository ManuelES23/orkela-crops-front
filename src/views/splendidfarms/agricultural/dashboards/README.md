# Dashboards de Módulos

Este documento describe cómo crear y registrar dashboards personalizados para módulos.

## Estructura de Archivos

Los dashboards de módulos se organizan según la jerarquía:

```
views/
  {empresa}/
    {aplicacion}/
      dashboards/
        {Modulo}ModuleDashboard.jsx
        index.js
```

### Ejemplo: Módulo Agrícola

```
views/
  splendidfarms/
    agricultural/
      dashboards/
        AgriculturalModuleDashboard.jsx
        index.js
```

## Registro de Dashboards

Los dashboards personalizados se registran en `components/workspace/ModuleLoader.jsx`:

```javascript
const REGISTERED_MODULES = {
  // Formato: '{enterpriseSlug}/{applicationSlug}/{moduleSlug}'
  "splendidfarms/agricultural/agricola": lazy(() =>
    import(
      "../../views/splendidfarms/agricultural/dashboards/AgriculturalModuleDashboard"
    )
  ),
};
```

## Crear un Nuevo Dashboard de Módulo

### 1. Crear el componente del dashboard

```jsx
// views/{empresa}/{aplicacion}/dashboards/{Modulo}ModuleDashboard.jsx

import React, { useState, useEffect } from "react";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { useWorkspaceNavigation } from "../../../../hooks/workspace";
import { DynamicIcon } from "../../../../components/sistema";

const ModuloDashboard = () => {
  const { workspace, getFilteredSubmodulesForModule } = useWorkspace();
  const { navigateToWorkspace } = useWorkspaceNavigation();
  const [submodules, setSubmodules] = useState([]);

  // Cargar submódulos
  useEffect(() => {
    if (workspace.module) {
      const subs = getFilteredSubmodulesForModule(workspace.module);
      setSubmodules(subs);
    }
  }, [workspace.module]);

  // Navegar a submódulo
  const handleSelectSubmodule = (submodule) => {
    navigateToWorkspace({
      module: workspace.module,
      submodule: submodule,
    });
  };

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <h1>{workspace.module?.name}</h1>

      {/* Métricas */}
      {/* Accesos rápidos a submódulos */}
      {/* Gráficos */}
      {/* Actividad reciente */}
    </div>
  );
};

export default ModuloDashboard;
```

### 2. Exportar desde index.js

```javascript
// views/{empresa}/{aplicacion}/dashboards/index.js

export { default as ModuloDashboard } from "./ModuloDashboard";
```

### 3. Registrar en ModuleLoader

```javascript
// components/workspace/ModuleLoader.jsx

const REGISTERED_MODULES = {
  "{enterpriseSlug}/{applicationSlug}/{moduleSlug}": lazy(() =>
    import("../../views/{empresa}/{aplicacion}/dashboards/ModuloDashboard")
  ),
};
```

## Componentes Útiles

### Métricas

- Usa tarjetas con `motion.div` de framer-motion
- Iconos de lucide-react
- Colores: green, blue, purple, orange, etc.

### Accesos Rápidos a Submódulos

```jsx
<motion.button
  onClick={() => handleSelectSubmodule(submodule)}
  className='flex items-center gap-4 p-4 bg-gray-50 hover:bg-blue-50 rounded-xl'
>
  <DynamicIcon name={submodule.icon} />
  <div>
    <h3>{submodule.name}</h3>
    <p>{submodule.description}</p>
  </div>
</motion.button>
```

### Actividad Reciente

```jsx
<div className='space-y-4'>
  {activities.map((activity) => (
    <div key={activity.id} className='flex items-start gap-3'>
      <activity.icon className='w-4 h-4' />
      <div>
        <p>{activity.action}</p>
        <p className='text-xs text-gray-500'>{activity.time}</p>
      </div>
    </div>
  ))}
</div>
```

## Slugs de Módulos

Los slugs deben coincidir exactamente con los slugs en la base de datos.
Consulta el panel de administración para verificar los slugs correctos.

Ejemplos comunes:

- `agricola` (Gestión Agrícola)
- `inventario` (Inventario)
- `ventas` (Ventas)
- `compras` (Compras)

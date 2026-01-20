# 🚀 Guía Rápida - Nueva Estructura Jerárquica

## 📋 Resumen Ejecutivo

El proyecto ahora sigue una **estructura jerárquica modular** organizada por:

- **Sistema**: Código global y reutilizable
- **Workspace**: Navegación de empresas/aplicaciones/módulos
- **Admin**: Administración del sistema
- **Auth**: Autenticación
- **Empresas**: `splendidfarms`, `splendidbyporvenir`

---

## 🎯 Importaciones Simplificadas

### Componentes del Sistema

```javascript
// Componentes UI básicos
import { Button, Card, Badge, LoadingScreen } from "@/components/sistema";

// Iconos y utilidades
import { DynamicIcon, commonAppIcons, ImageUpload } from "@/components/sistema";

// Layouts
import { UserTopbar, UserSidebar } from "@/components/sistema";

// Modals globales
import { ConfirmModal } from "@/components/sistema";

// Rutas protegidas
import { ProtectedRoute, AdminProtectedRoute } from "@/components/sistema";
```

### Componentes Workspace

```javascript
import {
  EnterpriseCard,
  ApplicationCard,
  ModuleLoader,
  WelcomeScreen,
} from "@/components/workspace";
```

### Componentes Admin

```javascript
import {
  EnterpriseFormModal,
  ApplicationFormModal,
  ModuleFormModal,
  SubmoduleFormModal,
  UserPermissionsModal,
} from "@/components/admin";
```

### Hooks

```javascript
// Sistema (globales)
import { useAuth, useLocalStorage } from "@/hooks/sistema";

// Workspace
import { useWorkspaceNavigation } from "@/hooks/workspace";

// Admin
import {
  useEnterprises,
  useApplications,
  useModules,
  useSubmodules,
  useUsers,
  useHierarchicalPermissions,
} from "@/hooks/admin";
```

### Vistas

```javascript
// Workspace
import { Dashboard, EnterpriseSelector } from "@/views/workspace";

// Admin
import {
  AdminDashboard,
  Enterprises,
  Applications,
  Users,
} from "@/views/admin";

// Auth
import { Login, SelectEnterprise } from "@/views/auth";
```

---

## 📁 ¿Dónde Crear Nuevos Archivos?

### Componente UI Reutilizable

```
📂 components/sistema/common/
   └── MiComponente.jsx
```

Actualizar: `components/sistema/index.js`

### Vista de Workspace

```
📂 views/workspace/
   └── MiVista.jsx
```

Actualizar: `views/workspace/index.js`

### Hook Administrativo

```
📂 hooks/admin/
   └── useMiFuncionalidad.js
```

Actualizar: `hooks/admin/index.js`

### Módulo Específico de Empresa

```
📂 components/splendidfarms/agricultural/inventario/
   ├── components/
   │   └── ProductosTable.jsx
   ├── InventarioView.jsx
   └── index.js

📂 hooks/splendidfarms/agricultural/inventario/
   ├── useProductos.js
   └── index.js
```

---

## 🔧 Patrón de Implementación Rápida

### 1. Crear Componente

```javascript
// components/sistema/common/MiBoton.jsx
import React from "react";

const MiBoton = ({ children, ...props }) => {
  return <button {...props}>{children}</button>;
};

export default MiBoton;
```

### 2. Exportar en Index

```javascript
// components/sistema/index.js
export { default as MiBoton } from "./common/MiBoton";
```

### 3. Usar en Cualquier Parte

```javascript
import { MiBoton } from "@/components/sistema";

<MiBoton onClick={handleClick}>Click me</MiBoton>;
```

---

## 🌳 Árbol de Decisión

```
¿Dónde va mi código?
│
├─ ¿Es reutilizable en todo el proyecto?
│  └─ SÍ → components/sistema/
│
├─ ¿Es para navegación de empresas/apps/módulos?
│  └─ SÍ → components/workspace/
│
├─ ¿Es para administración del sistema?
│  └─ SÍ → components/admin/
│
├─ ¿Es específico de una empresa?
│  └─ SÍ → components/{empresa}/{aplicacion}/{modulo}/
│
└─ ¿Es autenticación?
   └─ SÍ → components/auth/
```

---

## 🎨 Ejemplos Comunes

### Crear Modal Admin

```javascript
// 1. Crear: components/admin/MiModal.jsx
import React from "react";
import { Modal } from "../sistema";

const MiModal = ({ isOpen, onClose, data }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {/* Contenido */}
    </Modal>
  );
};

export default MiModal;

// 2. Exportar en: components/admin/index.js
export { default as MiModal } from "./MiModal";

// 3. Usar en vista admin
import { MiModal } from "@/components/admin";
```

### Crear Hook Custom Admin

```javascript
// 1. Crear: hooks/admin/useMiDato.js
import { useState, useEffect } from "react";
import { api } from "@/services/api";

export const useMiDato = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.get("/mi-endpoint").then(setData);
  }, []);

  return { data };
};

// 2. Exportar en: hooks/admin/index.js
export { useMiDato } from "./useMiDato";

// 3. Usar en componente
import { useMiDato } from "@/hooks/admin";

const MiComponente = () => {
  const { data } = useMiDato();
  return <div>{/* ... */}</div>;
};
```

### Crear Vista Específica de Empresa

```javascript
// 1. Crear estructura
components/splendidfarms/agricultural/inventario/
├── ProductosTable.jsx
├── StockChart.jsx
└── index.js

views/splendidfarms/agricultural/inventario/
└── InventarioView.jsx

hooks/splendidfarms/agricultural/inventario/
├── useProductos.js
└── index.js

// 2. Implementar vista
// views/splendidfarms/agricultural/inventario/InventarioView.jsx
import React from 'react';
import { ProductosTable } from '@/components/splendidfarms/agricultural/inventario';
import { useProductos } from '@/hooks/splendidfarms/agricultural/inventario';

const InventarioView = () => {
  const { productos } = useProductos();

  return (
    <div>
      <h1>Inventario</h1>
      <ProductosTable productos={productos} />
    </div>
  );
};

export default InventarioView;

// 3. Registrar en ModuleLoader
// components/workspace/ModuleLoader.jsx
const REGISTERED_MODULES = {
  'splendidfarms/agricultural/inventario': lazy(() =>
    import('@/views/splendidfarms/agricultural/inventario/InventarioView')
  ),
};
```

---

## ✅ Checklist al Crear Código Nuevo

- [ ] ✅ Identificar categoría (sistema/workspace/admin/empresa)
- [ ] ✅ Crear archivo en carpeta correcta
- [ ] ✅ Actualizar index.js correspondiente (barrel export)
- [ ] ✅ Importar usando barrel export (`from '@/components/sistema'`)
- [ ] ✅ Verificar que no hay errores de compilación
- [ ] ✅ Si es específico de empresa, seguir jerarquía completa

---

## 🔍 Comandos Útiles

### Buscar dónde se usa un componente

```powershell
Get-ChildItem -Recurse -Include *.jsx,*.js | Select-String "MiComponente"
```

### Ver estructura de una carpeta

```powershell
tree /F components/sistema
```

### Compilar y verificar errores

```powershell
npm run build
```

---

## 📖 Documentación Completa

- **STRUCTURE.md**: Guía detallada de la estructura completa
- **RESTRUCTURE_SUMMARY.md**: Resumen de cambios realizados
- **MODULAR_ARCHITECTURE.md**: Sistema híbrido de módulos

---

## 🎓 Reglas de Oro

1. **Siempre usar barrel exports** (`from '@/components/sistema'`)
2. **Un lugar para cada cosa**: Código global en `sistema/`, específico en empresa
3. **Actualizar index.js**: Cada vez que creas un archivo exportable
4. **Seguir jerarquía**: Empresa → Aplicación → Módulo → Submódulo
5. **Reutilizar primero**: Antes de crear, buscar si existe en `sistema/`

---

**✨ Con esta estructura, el código es más limpio, organizado y escalable!**

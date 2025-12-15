# Estructura Jerárquica del Proyecto

Este proyecto sigue una **organización jerárquica modular** basada en el concepto: **Empresa → Aplicación → Módulo → Submódulo**.

## 🏗️ Filosofía de Organización

La estructura del proyecto refleja la jerarquía del negocio, facilitando:

- **Escalabilidad**: Fácil agregar nuevas empresas, aplicaciones o módulos
- **Mantenibilidad**: Código organizado y fácil de localizar
- **Reutilización**: Componentes globales separados de específicos
- **Claridad**: La estructura del código refleja la estructura del dominio

---

## 📁 Estructura de Directorios

```
src/
├── components/          # Componentes React organizados por ámbito
│   ├── sistema/         # 🌐 Componentes globales y reutilizables
│   │   ├── common/      # Componentes UI básicos (Button, Card, Badge, etc.)
│   │   ├── layout/      # Layouts globales (UserTopbar, UserSidebar)
│   │   ├── modals/      # Modals reutilizables (ConfirmModal)
│   │   ├── DynamicIcon.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── ImageUpload.jsx
│   │   ├── Modal.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── index.js     # Barrel export para fácil importación
│   │
│   ├── workspace/       # 🏢 Componentes del workspace
│   │   ├── ApplicationCard.jsx
│   │   ├── EnterpriseCard.jsx
│   │   ├── ModuleLoader.jsx
│   │   ├── SelectorHeader.jsx
│   │   ├── WelcomeScreen.jsx
│   │   └── index.js
│   │
│   ├── admin/           # ⚙️ Componentes de administración
│   │   ├── ApplicationFormModal.jsx
│   │   ├── EnterpriseFormModal.jsx
│   │   ├── ModuleFormModal.jsx
│   │   ├── SubmoduleFormModal.jsx
│   │   ├── UserPermissionsModal.jsx
│   │   └── index.js
│   │
│   ├── auth/            # 🔐 Componentes de autenticación
│   │   └── (futuras implementaciones)
│   │
│   ├── splendidfarms/   # 🌾 Componentes específicos de Splendid Farms
│   │   └── (implementaciones personalizadas por aplicación/módulo)
│   │
│   └── splendidbyporvenir/ # 🚢 Componentes específicos de Splendid by Porvenir
│       └── (implementaciones personalizadas por aplicación/módulo)
│
├── views/               # Vistas/Páginas organizadas por ámbito
│   ├── sistema/         # Vistas del sistema
│   ├── workspace/       # 🏢 Vistas del workspace
│   │   ├── Dashboard.jsx
│   │   ├── EnterpriseSelector.jsx
│   │   ├── ApplicationSelector.jsx
│   │   └── index.js
│   │
│   ├── admin/           # ⚙️ Vistas de administración
│   │   ├── Dashboard.jsx
│   │   ├── Enterprises.jsx
│   │   ├── Applications.jsx
│   │   ├── Modules.jsx
│   │   ├── Submodules.jsx
│   │   ├── Users.jsx
│   │   ├── Permissions.jsx
│   │   └── index.js
│   │
│   ├── auth/            # 🔐 Vistas de autenticación
│   │   ├── Login.jsx
│   │   ├── SelectEnterprise.jsx
│   │   ├── SelectApplication.jsx
│   │   └── index.js
│   │
│   ├── splendidfarms/   # Vistas específicas de Splendid Farms
│   └── splendidbyporvenir/ # Vistas específicas de Splendid by Porvenir
│
├── hooks/               # Custom hooks organizados por ámbito
│   ├── sistema/         # 🌐 Hooks globales
│   │   ├── useAuth.js
│   │   ├── useLocalStorage.js
│   │   └── index.js
│   │
│   ├── admin/           # ⚙️ Hooks de administración
│   │   ├── useEnterprises.js
│   │   ├── useApplications.js
│   │   ├── useModules.js
│   │   ├── useSubmodules.js
│   │   ├── useUsers.js
│   │   ├── useUserPermissions.js
│   │   ├── useHierarchicalPermissions.js
│   │   └── index.js
│   │
│   ├── workspace/       # 🏢 Hooks del workspace
│   │   ├── useWorkspaceNavigation.js
│   │   └── index.js
│   │
│   ├── auth/            # Hooks de autenticación
│   ├── splendidfarms/   # Hooks específicos de Splendid Farms
│   └── splendidbyporvenir/ # Hooks específicos de Splendid by Porvenir
│
├── modules/             # 📦 Módulos de negocio (implementaciones opcionales)
│   ├── splendidfarms/   # Módulos de Splendid Farms
│   │   ├── agricultural/
│   │   ├── administration/
│   │   ├── accounting/
│   │   └── index.js
│   │
│   ├── splendidbyporvenir/ # Módulos de Splendid by Porvenir
│   │   ├── sales/
│   │   ├── exports/
│   │   ├── purchases/
│   │   └── index.js
│   │
│   └── index.js         # Exporta todas las empresas
│
├── contexts/            # Context API (sin cambios, globales por naturaleza)
├── services/            # Servicios API (sin cambios, globales)
├── utils/               # Utilidades (sin cambios, globales)
├── config/              # Configuración (sin cambios, global)
├── assets/              # Assets estáticos (sin cambios)
└── layouts/             # Layouts principales (sin cambios)
```

---

## 🎯 Categorías de Organización

### 🌐 **Sistema** (Global)

Código **reutilizable en todo el proyecto**, independiente de empresas o aplicaciones:

- Componentes UI básicos (Button, Card, Modal)
- Layouts generales
- Hooks de utilidad
- Autenticación base
- Error boundaries

**Ejemplos de imports:**

```javascript
import { Button, Card, LoadingScreen, DynamicIcon } from "@/components/sistema";
import { useAuth, useLocalStorage } from "@/hooks/sistema";
```

### 🏢 **Workspace**

Componentes y lógica para la **navegación jerárquica** (empresas/aplicaciones/módulos):

- Selectores de empresa/aplicación
- Dashboard de usuario
- Navegación de módulos
- Breadcrumbs

**Ejemplos de imports:**

```javascript
import { EnterpriseCard, ModuleLoader } from "@/components/workspace";
import { useWorkspaceNavigation } from "@/hooks/workspace";
```

### ⚙️ **Admin**

Todo lo relacionado con **administración del sistema**:

- CRUD de empresas, aplicaciones, módulos
- Gestión de usuarios y permisos
- Configuración del sistema

**Ejemplos de imports:**

```javascript
import { EnterpriseFormModal, UserPermissionsModal } from "@/components/admin";
import { useEnterprises, useModules, useUsers } from "@/hooks/admin";
```

### 🔐 **Auth**

Componentes y hooks de **autenticación**:

- Login/Logout
- Registro
- Recuperación de contraseña
- Gestión de sesión

**Ejemplos de imports:**

```javascript
import { LoginForm } from "@/components/auth";
import { useAuthForm } from "@/hooks/auth";
```

### 🌾 **Empresas Específicas** (splendidfarms, splendidbyporvenir)

Implementaciones **personalizadas por empresa**:

- Componentes con lógica de negocio específica
- Vistas personalizadas de módulos
- Hooks con reglas de negocio particulares

**Estructura dentro de cada empresa:**

```
splendidfarms/
├── {aplicacion}/        # agricultural, administration, accounting
│   ├── {modulo}/
│   │   ├── components/
│   │   ├── views/
│   │   ├── hooks/
│   │   └── index.js
│   └── index.js
└── index.js
```

**Ejemplos de imports:**

```javascript
import { InventarioView } from "@/components/splendidfarms/agricultural/inventario";
import { useProductos } from "@/hooks/splendidfarms/agricultural/inventario";
```

---

## 📋 Reglas de Importación

### ✅ Buenas Prácticas

1. **Usar barrel exports (index.js)**

```javascript
// ✅ BIEN
import { Button, Card, LoadingScreen } from "@/components/sistema";

// ❌ MAL
import Button from "@/components/sistema/common/Button";
import Card from "@/components/sistema/common/Card";
```

2. **Imports agrupados por categoría**

```javascript
// ✅ BIEN - Agrupado por origen
import { Button, Modal } from "@/components/sistema";
import { EnterpriseCard } from "@/components/workspace";
import { useEnterprises } from "@/hooks/admin";

// ❌ MAL - Mezclado sin orden
import { Button } from "@/components/sistema";
import { useEnterprises } from "@/hooks/admin";
import { Modal } from "@/components/sistema";
```

3. **Componentes específicos en su carpeta de empresa**

```javascript
// ✅ BIEN - Implementación personalizada en carpeta de empresa
// splendidfarms/agricultural/inventario/ProductosView.jsx
import { useProductos } from "../../../hooks/splendidfarms/agricultural/inventario";

// ❌ MAL - Lógica específica en carpeta global
// components/workspace/ProductosView.jsx
```

---

## 🔄 Flujo de Desarrollo

### Agregar Nuevo Componente Global

1. Crear en `components/sistema/common/` (si es UI básico)
2. Exportar en `components/sistema/index.js`
3. Importar donde se necesite: `import { NuevoComponente } from '@/components/sistema'`

### Agregar Módulo Específico de Empresa

1. Crear estructura en `modules/{empresa}/{aplicacion}/{modulo}/`
2. Crear componentes en `components/{empresa}/{aplicacion}/{modulo}/`
3. Crear vistas en `views/{empresa}/{aplicacion}/{modulo}/`
4. Crear hooks en `hooks/{empresa}/{aplicacion}/{modulo}/`
5. Registrar en `ModuleLoader.jsx` si se necesita vista personalizada

**Ejemplo: Agregar módulo "Inventario" a Splendid Farms Agricultural**

```
src/
├── components/splendidfarms/agricultural/inventario/
│   ├── ProductosTable.jsx
│   ├── StockChart.jsx
│   └── index.js
│
├── views/splendidfarms/agricultural/inventario/
│   ├── InventarioView.jsx
│   └── index.js
│
├── hooks/splendidfarms/agricultural/inventario/
│   ├── useProductos.js
│   ├── useStock.js
│   └── index.js
│
└── modules/splendidfarms/agricultural/inventario/
    └── index.js  # Metadata
```

---

## 🎨 Sistema Híbrido de Vistas

El proyecto usa un **sistema híbrido** para renderizar módulos:

### Vista Genérica Automática

- El backend define empresas/aplicaciones/módulos/submódulos
- `ModuleLoader` consulta el backend y renderiza automáticamente
- `GenericModuleView`: Lista de submódulos como tarjetas
- `GenericSubmoduleView`: Vista placeholder con metadata

### Vista Personalizada (Opcional)

- Crear implementación en carpeta de empresa
- Registrar en `REGISTERED_MODULES` de `ModuleLoader.jsx`
- El sistema prioriza implementación personalizada sobre genérica

```javascript
// ModuleLoader.jsx
const REGISTERED_MODULES = {
  "splendidfarms/agricultural/inventario": lazy(() =>
    import("@/modules/splendidfarms/agricultural/inventario")
  ),
};
```

---

## 🧭 Navegación de Rutas

Las rutas siguen la jerarquía del negocio:

```
/:enterpriseSlug/:applicationSlug/:moduleSlug?/:submoduleSlug?

Ejemplos:
/splendidfarms/agricultural                    # Aplicación
/splendidfarms/agricultural/inventario         # Módulo
/splendidfarms/agricultural/inventario/productos  # Submódulo
```

**Hook de navegación:**

```javascript
import { useWorkspaceNavigation } from "@/hooks/workspace";

const { navigateToWorkspace } = useWorkspaceNavigation();

navigateToWorkspace({
  enterprise: "splendidfarms",
  application: "agricultural",
  module: "inventario",
  submodule: "productos",
});
```

---

## 📊 Beneficios de Esta Estructura

### ✅ **Escalabilidad**

- Agregar nuevas empresas sin afectar existentes
- Módulos independientes y aislados
- Fácil replicar estructura para nuevas funcionalidades

### ✅ **Mantenibilidad**

- Localización rápida de código
- Cambios aislados por empresa/aplicación
- Estructura clara y predecible

### ✅ **Reutilización**

- Componentes globales compartidos
- Lógica común en sistema/
- Personalizaciones solo donde se necesitan

### ✅ **Colaboración**

- Equipos pueden trabajar en empresas/aplicaciones separadas
- Menos conflictos de merge
- Convenciones claras para todos

---

## 🚀 Migración desde Estructura Anterior

Si tienes código de la estructura anterior:

1. **Identificar ámbito**: ¿Es global, workspace, admin o específico de empresa?
2. **Mover archivos** a la carpeta correspondiente
3. **Actualizar imports** usando barrel exports
4. **Crear index.js** en cada carpeta si no existe
5. **Verificar funcionalidad** con tests

---

## 📚 Convenciones de Nomenclatura

- **Archivos**: PascalCase para componentes (`UserCard.jsx`), camelCase para hooks/utils (`useAuth.js`)
- **Carpetas**: kebab-case (`splendid-farms`, `common-components`)
- **Exports**: Named exports en index.js, default export en archivos individuales
- **Constantes**: UPPER_SNAKE_CASE (`REGISTERED_MODULES`)

---

## 🤔 ¿Dónde va mi código?

| Tipo de Código         | Ubicación                                      |
| ---------------------- | ---------------------------------------------- |
| Botón reutilizable     | `components/sistema/common/`                   |
| Modal de confirmación  | `components/sistema/modals/`                   |
| Card de empresa        | `components/workspace/`                        |
| Form de crear usuario  | `components/admin/`                            |
| Vista de inventario SF | `views/splendidfarms/agricultural/inventario/` |
| Hook para productos    | `hooks/splendidfarms/agricultural/inventario/` |
| Utilidad de fechas     | `utils/` (global)                              |
| API service            | `services/` (global)                           |

---

## 📞 Contacto y Soporte

Si tienes dudas sobre dónde colocar nuevo código:

1. Pregunta: ¿Es reutilizable globalmente? → `sistema/`
2. Pregunta: ¿Es para navegación de workspace? → `workspace/`
3. Pregunta: ¿Es para administración? → `admin/`
4. Pregunta: ¿Es específico de una empresa? → `{empresa}/{aplicacion}/{modulo}/`

---

**Última actualización**: Diciembre 2025  
**Versión**: 3.0 - Estructura Jerárquica Modular

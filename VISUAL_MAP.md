# 🗺️ Mapa Visual de la Estructura

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SENTINEL 3.0 - FRONTEND                             │
│                      Estructura Jerárquica Modular                           │
└─────────────────────────────────────────────────────────────────────────────┘

src/
│
├─── 🌐 SISTEMA (Global & Reutilizable)
│    │
│    ├── components/sistema/
│    │   ├── common/              [Button, Card, Badge, LoadingScreen...]
│    │   ├── layout/              [UserTopbar, UserSidebar]
│    │   ├── modals/              [ConfirmModal]
│    │   ├── DynamicIcon.jsx
│    │   ├── ErrorBoundary.jsx
│    │   ├── Modal.jsx
│    │   ├── ProtectedRoute.jsx
│    │   └── index.js ⭐         [Barrel export]
│    │
│    ├── hooks/sistema/
│    │   ├── useAuth.js
│    │   ├── useLocalStorage.js
│    │   └── index.js ⭐
│    │
│    └── views/sistema/
│        └── (futuras vistas globales)
│
│
├─── 🏢 WORKSPACE (Navegación Empresas/Apps/Módulos)
│    │
│    ├── components/workspace/
│    │   ├── ApplicationCard.jsx
│    │   ├── EnterpriseCard.jsx
│    │   ├── ModuleLoader.jsx    [★ Sistema Híbrido]
│    │   ├── SelectorHeader.jsx
│    │   ├── WelcomeScreen.jsx
│    │   └── index.js ⭐
│    │
│    ├── hooks/workspace/
│    │   ├── useWorkspaceNavigation.js
│    │   └── index.js ⭐
│    │
│    └── views/workspace/
│        ├── Dashboard.jsx
│        ├── EnterpriseSelector.jsx
│        ├── ApplicationSelector.jsx
│        └── index.js ⭐
│
│
├─── ⚙️ ADMIN (Gestión del Sistema)
│    │
│    ├── components/admin/
│    │   ├── ApplicationFormModal.jsx
│    │   ├── EnterpriseFormModal.jsx
│    │   ├── ModuleFormModal.jsx
│    │   ├── SubmoduleFormModal.jsx
│    │   ├── UserPermissionsModal.jsx
│    │   ├── UserHierarchicalPermissionsModal.jsx
│    │   └── index.js ⭐
│    │
│    ├── hooks/admin/
│    │   ├── useEnterprises.js
│    │   ├── useApplications.js
│    │   ├── useModules.js
│    │   ├── useSubmodules.js
│    │   ├── useUsers.js
│    │   ├── useUserPermissions.js
│    │   ├── useHierarchicalPermissions.js
│    │   └── index.js ⭐
│    │
│    └── views/admin/
│        ├── Dashboard.jsx
│        ├── Enterprises.jsx
│        ├── Applications.jsx
│        ├── Modules.jsx
│        ├── Submodules.jsx
│        ├── Users.jsx
│        ├── Permissions.jsx
│        ├── PermissionsNew.jsx
│        ├── Settings.jsx
│        └── index.js ⭐
│
│
├─── 🔐 AUTH (Autenticación)
│    │
│    ├── components/auth/
│    │   └── (futuras implementaciones)
│    │
│    ├── hooks/auth/
│    │   └── (futuras implementaciones)
│    │
│    └── views/auth/
│        ├── Login.jsx
│        ├── SelectEnterprise.jsx
│        ├── SelectApplication.jsx
│        └── index.js ⭐
│
│
├─── 🌾 SPLENDID FARMS (Empresa Específica)
│    │
│    ├── components/splendidfarms/
│    │   ├── agricultural/
│    │   │   └── {módulos personalizados}/
│    │   ├── administration/
│    │   │   └── {módulos personalizados}/
│    │   └── accounting/
│    │       └── {módulos personalizados}/
│    │
│    ├── hooks/splendidfarms/
│    │   ├── agricultural/
│    │   ├── administration/
│    │   └── accounting/
│    │
│    ├── views/splendidfarms/
│    │   ├── agricultural/
│    │   ├── administration/
│    │   └── accounting/
│    │
│    └── modules/splendidfarms/
│        ├── agricultural/
│        │   └── index.js        [Metadata]
│        ├── administration/
│        │   └── index.js
│        ├── accounting/
│        │   └── index.js
│        └── index.js ⭐
│
│
├─── 🚢 SPLENDID BY PORVENIR (Empresa Específica)
│    │
│    ├── components/splendidbyporvenir/
│    │   ├── sales/
│    │   │   └── {módulos personalizados}/
│    │   ├── exports/
│    │   │   └── {módulos personalizados}/
│    │   └── purchases/
│    │       └── {módulos personalizados}/
│    │
│    ├── hooks/splendidbyporvenir/
│    │   ├── sales/
│    │   ├── exports/
│    │   └── purchases/
│    │
│    ├── views/splendidbyporvenir/
│    │   ├── sales/
│    │   ├── exports/
│    │   └── purchases/
│    │
│    └── modules/splendidbyporvenir/
│        ├── sales/
│        │   └── index.js
│        ├── exports/
│        │   └── index.js
│        ├── purchases/
│        │   └── index.js
│        └── index.js ⭐
│
│
└─── 🔧 OTROS (Sin cambios)
     │
     ├── contexts/              [AuthContext, WorkspaceContext, etc.]
     ├── services/              [API services]
     ├── utils/                 [Utilidades generales]
     ├── config/                [Configuración]
     ├── assets/                [Imágenes, fuentes, etc.]
     ├── layouts/               [Layouts principales]
     └── router.jsx             [Configuración de rutas]


┌─────────────────────────────────────────────────────────────────────────────┐
│                           FLUJO DE IMPORTS                                   │
└─────────────────────────────────────────────────────────────────────────────┘

1️⃣  COMPONENTES UI BÁSICOS
    └─> import { Button, Card } from '@/components/sistema'

2️⃣  COMPONENTES WORKSPACE
    └─> import { EnterpriseCard } from '@/components/workspace'

3️⃣  HOOKS ADMIN
    └─> import { useEnterprises, useModules } from '@/hooks/admin'

4️⃣  VISTAS
    └─> import { Dashboard } from '@/views/workspace'

5️⃣  COMPONENTES ESPECÍFICOS DE EMPRESA
    └─> import { InventarioView } from '@/components/splendidfarms/agricultural/inventario'


┌─────────────────────────────────────────────────────────────────────────────┐
│                          SISTEMA HÍBRIDO                                     │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────┐
                    │   ModuleLoader      │
                    │   (Orquestador)     │
                    └──────────┬──────────┘
                               │
                ┌──────────────┴──────────────┐
                │                             │
         ┌──────▼──────┐            ┌────────▼─────────┐
         │   Backend   │            │  REGISTERED_     │
         │   (Fuente   │            │  MODULES         │
         │   de Verdad)│            │  (Opcional)      │
         └──────┬──────┘            └────────┬─────────┘
                │                            │
                │                            │
    ┌───────────▼────────┐      ┌───────────▼──────────┐
    │ GenericModuleView  │      │ Custom Implementation│
    │ (Auto-generada)    │      │ (Personalizada)      │
    └────────────────────┘      └──────────────────────┘
         ↓                             ↓
    Muestra submódulos          Vista con lógica
    como tarjetas               de negocio específica


┌─────────────────────────────────────────────────────────────────────────────┐
│                      JERARQUÍA DE NAVEGACIÓN                                 │
└─────────────────────────────────────────────────────────────────────────────┘

    🏢 EMPRESA (Enterprise)
       │
       └──► 📱 APLICACIÓN (Application)
              │
              └──► 📦 MÓDULO (Module)
                     │
                     └──► 🔧 SUBMÓDULO (Submodule)

    Ejemplo de URL:
    /splendidfarms/agricultural/inventario/productos
     └─empresa─┘  └─aplicación┘ └─módulo─┘ └─submód─┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                     REGLAS DE ORO                                            │
└─────────────────────────────────────────────────────────────────────────────┘

    1️⃣  Un lugar para cada cosa, cada cosa en su lugar
    2️⃣  Usar barrel exports (index.js) SIEMPRE
    3️⃣  Global → sistema/, Específico → empresa/
    4️⃣  Seguir jerarquía: Empresa → App → Módulo → Submódulo
    5️⃣  Documentar en index.js de cada carpeta


┌─────────────────────────────────────────────────────────────────────────────┐
│                      ARCHIVOS CLAVE ⭐                                       │
└─────────────────────────────────────────────────────────────────────────────┘

    📄 STRUCTURE.md           - Guía completa de arquitectura
    📄 RESTRUCTURE_SUMMARY.md - Resumen de cambios realizados
    📄 QUICK_START.md         - Guía rápida de uso
    📄 VISUAL_MAP.md          - Este archivo (mapa visual)
    📄 MODULAR_ARCHITECTURE.md- Sistema híbrido de módulos

    ⭐ = Barrel export (index.js)


┌─────────────────────────────────────────────────────────────────────────────┐
│                         NEXT STEPS                                           │
└─────────────────────────────────────────────────────────────────────────────┘

    [ ] Crear ejemplo de módulo personalizado
    [ ] Implementar componentes auth/
    [ ] Migrar código legacy (si existe)
    [ ] Crear tests para nueva estructura
    [ ] Actualizar README.md principal


✨ Estructura jerárquica implementada exitosamente - Dic 2025 ✨
```

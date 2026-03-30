# SENTINEL 3.0 - Mapa Visual del Sistema

## Jerarquía Multi-Tenant

```
SENTINEL 3.0
├── Splendid Farms
│   ├── Administración
│   │   ├── Agrícola
│   │   │   ├── Cultivos
│   │   │   ├── Ciclos Agrícolas
│   │   │   ├── Temporadas (gestión temporal M2M)
│   │   │   ├── Variedades
│   │   │   ├── Tipos de Variedad
│   │   │   ├── Productores
│   │   │   ├── Zonas de Cultivo
│   │   │   └── Lotes
│   │   ├── Organización
│   │   │   ├── Sucursales
│   │   │   ├── Tipos de Entidad
│   │   │   ├── Entidades
│   │   │   └── Áreas
│   │   └── Catálogos
│   │       └── Proveedores
│   │
│   ├── Inventario
│   │   ├── Catálogos
│   │   │   ├── Categorías (tree jerárquico)
│   │   │   ├── Marcas (CRUD + list + quick-create)
│   │   │   ├── Artículos (imagen, marca FK, is_for_sale)
│   │   │   ├── Recetas / BOM
│   │   │   ├── Tipos de Carga
│   │   │   └── Unidades de Medida
│   │   ├── Operaciones
│   │   │   ├── Entradas
│   │   │   ├── Salidas
│   │   │   ├── Transferencias
│   │   │   └── Ajustes
│   │   ├── Compras
│   │   │   ├── Órdenes de Compra (flujo estados)
│   │   │   └── Recepciones
│   │   └── Reportes
│   │       ├── Stock
│   │       ├── Movimientos
│   │       └── Valorizado
│   │
│   ├── Contabilidad
│   │   └── CxP
│   │       └── Cuentas por Pagar
│   │
│   └── Operación Agrícola
│       ├── Agrícola
│       │   ├── Productores (simplificado)
│       │   ├── Zonas de Cultivo
│       │   ├── Lotes
│       │   ├── Etapas
│       │   ├── Plan de Siembra
│       │   ├── Visitas de Campo (fotos, plagas, recomendaciones)
│       │   ├── Aplicaciones
│       │   ├── Requisiciones
│       │   └── Costeo Agrícola
│       ├── Cosecha
│       │   ├── Salidas de Campo
│       │   ├── Cierres de Cosecha
│       │   ├── Ventas de Cosecha
│       │   └── Calidad
│       └── Empaque ⭐ (7 fases)
│           ├── 1. Recepciones
│           ├── 2. Proceso (piso)
│           ├── 3. Producción (cajas/pallets)
│           ├── 4. Rezaga (mermas)
│           ├── 5. Embarques (+ detalles)
│           ├── 6. Venta de Rezaga (+ detalles)
│           └── 7. Calidad
│
├── Grupo Espléndido
│   └── Recursos Humanos
│       ├── Catálogos
│       │   ├── Departamentos (jerárquico)
│       │   ├── Puestos
│       │   └── Horarios
│       ├── Empleados
│       │   └── Lista (QR, PIN, credencial)
│       ├── Asistencia
│       │   ├── Registros
│       │   └── Checador (público, sin auth)
│       └── Gestión
│           ├── Vacaciones (LFT México)
│           ├── Incidencias
│           └── Tipos de Incidencia
│
└── Splendid by Porvenir (placeholder)
```

## Flujo de Datos

```
Usuario → Login (Sanctum) → Token Bearer
  ↓
WorkspaceContext → Detecta empresa/app asignada
  ↓
ModuleLoader → REGISTERED_MODULES → Vista custom o genérica
  ↓
Vista → Hook CRUD (fetchAPI + contextHeaders)
  ↓
fetchAPI → Auto camelCase↔snake_case → API Laravel
  ↓
Backend → Loggable + Response JSON
  ↓
Broadcast → Reverb → Echo → Hook actualiza estado
```

## Flujo del Módulo Empaque

```
Seleccionar Planta → EmpaqueOAContext (sessionStorage)
  ↓
Recepciones → Proceso → Producción → Rezaga
  ↓                                      ↓
  └─────────── Embarques ←──────────────┘
                  ↓
            Venta Rezaga → Calidad
```

## Stack Tecnológico

```
┌──────────────────────────────────────────┐
│            Frontend                       │
│  React 19 · Vite 7 · TailwindCSS 4      │
│  framer-motion · lucide-react · date-fns │
│  Context API · react-router-dom v7       │
├──────────────────────────────────────────┤
│            Comunicación                   │
│  fetchAPI (REST) · Laravel Echo (WS)     │
│  Sanctum (Bearer) · Reverb (WebSocket)   │
├──────────────────────────────────────────┤
│            Backend                        │
│  Laravel 12 · PHP 8.2 · MySQL           │
│  Sanctum · Reverb · Pail                 │
│  48 Controllers · 87 Modelos · 13 Events │
└──────────────────────────────────────────┘
```

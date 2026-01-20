# Estructura de Módulos Jerárquica

Esta carpeta contiene la estructura jerárquica de módulos de la aplicación Sentinel, organizada por empresa → aplicación → módulo → submódulo.

## Estructura

```
modules/
├── [enterprise-slug]/          # Carpeta por empresa (ej: splendid-farms)
│   ├── [application-slug]/     # Carpeta por aplicación (ej: sentinel)
│   │   ├── components/         # Componentes compartidos de la aplicación
│   │   ├── hooks/              # Hooks compartidos de la aplicación
│   │   ├── services/           # Servicios/APIs específicos de la aplicación
│   │   ├── utils/              # Utilidades específicas de la aplicación
│   │   ├── [module-slug]/      # Carpeta por módulo (ej: inventario)
│   │   │   ├── components/     # Componentes del módulo
│   │   │   ├── views/          # Vistas principales del módulo
│   │   │   ├── hooks/          # Hooks del módulo
│   │   │   ├── services/       # Servicios del módulo
│   │   │   ├── [submodule-slug]/  # Carpeta por submódulo (ej: productos)
│   │   │   │   ├── components/    # Componentes del submódulo
│   │   │   │   ├── views/         # Vistas del submódulo
│   │   │   │   ├── hooks/         # Hooks del submódulo
│   │   │   │   ├── services/      # Servicios del submódulo
│   │   │   │   └── index.js       # Exportaciones del submódulo
│   │   │   └── index.js        # Exportaciones del módulo
│   │   └── index.js            # Exportaciones de la aplicación
│   └── index.js                # Exportaciones de la empresa
└── index.js                    # Exportaciones generales
```

## Convenciones

1. **Slugs en kebab-case**: Todas las carpetas usan slugs en formato kebab-case (splendid-farms, sentinel, inventario, etc.)

2. **index.js por nivel**: Cada nivel jerárquico tiene un `index.js` que exporta sus componentes y funcionalidades

3. **Lazy Loading**: Los módulos se cargan dinámicamente usando `React.lazy()` según la ruta actual

4. **Aislamiento**: Cada módulo/submódulo debe ser lo más independiente posible, con sus propios:

   - Componentes
   - Hooks
   - Servicios/APIs
   - Utilidades
   - Vistas

5. **Compartido**: Los elementos compartidos entre módulos de la misma aplicación van en el nivel de aplicación

## Ejemplo de Ruta → Estructura

| Ruta URL                                        | Estructura de Carpetas                                  |
| ----------------------------------------------- | ------------------------------------------------------- |
| `/splendid-farms/sentinel`                      | `modules/splendid-farms/sentinel/`                      |
| `/splendid-farms/sentinel/inventario`           | `modules/splendid-farms/sentinel/inventario/`           |
| `/splendid-farms/sentinel/inventario/productos` | `modules/splendid-farms/sentinel/inventario/productos/` |

## Carga Dinámica

El sistema utiliza el hook `useWorkspaceNavigation` para:

1. Leer los parámetros de la ruta (enterprise, application, module, submodule)
2. Importar dinámicamente el componente correspondiente
3. Renderizar el componente en el Dashboard

```javascript
// Ejemplo de carga dinámica
const ModuleComponent = React.lazy(() =>
  import(`./modules/${enterpriseSlug}/${applicationSlug}/${moduleSlug}`)
);
```

## Beneficios

- ✅ **Organización Clara**: La estructura de carpetas refleja exactamente la jerarquía de la aplicación
- ✅ **Escalabilidad**: Fácil agregar nuevas empresas, aplicaciones o módulos
- ✅ **Code Splitting**: Carga solo el código necesario para cada ruta
- ✅ **Aislamiento**: Cada módulo es independiente y fácil de mantener
- ✅ **Reutilización**: Componentes compartidos en el nivel apropiado
- ✅ **Performance**: Lazy loading reduce el bundle inicial

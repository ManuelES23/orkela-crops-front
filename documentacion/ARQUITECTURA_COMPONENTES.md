# Arquitectura de Componentes - SENTINEL 3.0

## 📁 Estructura de Componentes

```
src/components/
├── common/                    # Componentes reutilizables genéricos
│   ├── LoadingScreen.jsx     # Pantalla de carga con spinner
│   ├── SearchBar.jsx          # Barra de búsqueda con clear
│   ├── Card.jsx               # Card con animaciones
│   ├── Badge.jsx              # Badges con variantes (primary, success, warning, etc.)
│   ├── Button.jsx             # Botón con variantes y loading state
│   ├── IconContainer.jsx      # Contenedor de iconos con gradientes
│   └── index.js               # Barrel export
│
├── workspace/                 # Componentes específicos de workspace
│   ├── SelectorHeader.jsx    # Header para selectores (Enterprise/Application)
│   ├── EnterpriseCard.jsx    # Card para selección de empresa
│   ├── ApplicationCard.jsx   # Card para selección de aplicación
│   └── index.js               # Barrel export
│
└── layout/                    # Componentes de layout
    ├── UserSidebar.jsx        # Sidebar del dashboard de usuarios
    └── UserTopbar.jsx         # Topbar del dashboard de usuarios
```

## 🎨 Componentes Comunes

### LoadingScreen

**Props:**

- `message` (string): Mensaje de carga (default: "Cargando...")
- `className` (string): Clases adicionales

**Uso:**

```jsx
import { LoadingScreen } from "../../components/common";

<LoadingScreen message='Cargando datos...' />;
```

### SearchBar

**Props:**

- `value` (string): Valor actual
- `onChange` (function): Callback al cambiar
- `onClear` (function): Callback al limpiar
- `placeholder` (string): Texto placeholder
- `className` (string): Clases adicionales

**Uso:**

```jsx
import { SearchBar } from "../../components/common";

<SearchBar
  value={searchTerm}
  onChange={setSearchTerm}
  onClear={() => setSearchTerm("")}
  placeholder='Buscar...'
/>;
```

### Card

**Props:**

- `children` (node): Contenido del card
- `className` (string): Clases adicionales
- `hover` (boolean): Activar efecto hover (default: true)
- `onClick` (function): Callback al hacer click
- `delay` (number): Delay de animación (default: 0)

**Uso:**

```jsx
import { Card } from "../../components/common";

<Card onClick={handleClick} delay={0.1}>
  <h3>Título</h3>
  <p>Contenido</p>
</Card>;
```

### Badge

**Props:**

- `children` (node): Contenido del badge
- `variant` (string): Variante de color
  - `default`, `primary`, `success`, `warning`, `danger`, `purple`
- `size` (string): Tamaño (`sm`, `md`, `lg`)
- `className` (string): Clases adicionales

**Uso:**

```jsx
import { Badge } from '../../components/common';

<Badge variant="success" size="sm">Activo</Badge>
<Badge variant="primary">3 nuevas</Badge>
```

### Button

**Props:**

- `children` (node): Contenido del botón
- `variant` (string): Variante de estilo
  - `primary`, `secondary`, `outline`, `ghost`, `danger`, `success`
- `size` (string): Tamaño (`sm`, `md`, `lg`)
- `loading` (boolean): Estado de carga
- `disabled` (boolean): Estado deshabilitado
- `icon` (component): Componente de icono (Lucide)
- `iconPosition` (string): Posición del icono (`left`, `right`)
- `className` (string): Clases adicionales

**Uso:**

```jsx
import { Button } from "../../components/common";
import { Save } from "lucide-react";

<Button
  variant='primary'
  size='md'
  icon={Save}
  loading={isLoading}
  onClick={handleSave}
>
  Guardar
</Button>;
```

### IconContainer

**Props:**

- `icon` (component): Componente de icono (Lucide)
- `size` (string): Tamaño (`sm`, `md`, `lg`, `xl`)
- `gradient` (string): Color del gradiente
  - `blue`, `green`, `purple`, `orange`, `red`, `gray`
- `className` (string): Clases adicionales

**Uso:**

```jsx
import { IconContainer } from "../../components/common";
import { Building2 } from "lucide-react";

<IconContainer icon={Building2} size='lg' gradient='blue' />;
```

## 🏢 Componentes de Workspace

### SelectorHeader

**Props:**

- `title` (string): Título principal
- `subtitle` (string): Subtítulo descriptivo
- `user` (object): Objeto de usuario
- `onLogout` (function): Callback de logout
- `showLogout` (boolean): Mostrar botón de logout (default: true)

**Uso:**

```jsx
import { SelectorHeader } from "../../components/workspace";

<SelectorHeader
  title='Selecciona tu Empresa'
  subtitle='Tienes acceso a 5 empresas'
  user={user}
  onLogout={handleLogout}
/>;
```

### EnterpriseCard

**Props:**

- `enterprise` (object): Objeto de empresa con logo, icon, name, description, etc.
- `onSelect` (function): Callback al seleccionar
- `isSelected` (boolean): Estado de selección
- `index` (number): Índice para animación escalonada

**Uso:**

```jsx
import { EnterpriseCard } from "../../components/workspace";

<EnterpriseCard
  enterprise={enterprise}
  onSelect={handleSelectEnterprise}
  isSelected={selectedEnterprise?.id === enterprise.id}
  index={index}
/>;
```

### ApplicationCard

**Props:**

- `application` (object): Objeto de aplicación con icon, name, description, etc.
- `onSelect` (function): Callback al seleccionar
- `isSelected` (boolean): Estado de selección
- `index` (number): Índice para animación escalonada

**Uso:**

```jsx
import { ApplicationCard } from "../../components/workspace";

<ApplicationCard
  application={application}
  onSelect={handleSelectApplication}
  isSelected={selectedApplication?.id === application.id}
  index={index}
/>;
```

## 📐 Principios de Arquitectura

### 1. Separación de Responsabilidades

- **Componentes Presentacionales**: Solo UI, reciben props
- **Componentes Contenedores**: Lógica de negocio y estado
- **Servicios**: Llamadas a API
- **Contextos**: Estado global

### 2. Reutilización

- Componentes comunes extraídos y parametrizados
- Props bien definidas y documentadas
- Variantes para diferentes casos de uso

### 3. Composición

- Componentes pequeños que se combinan
- Barrel exports para imports limpios
- Props children para flexibilidad

### 4. Consistencia

- Naming conventions claras
- Estructura de props similar
- Clases de Tailwind reutilizables

## 🎯 Guías de Uso

### Importación de Componentes

```jsx
// ✅ Correcto - Barrel export
import { LoadingScreen, SearchBar, Badge } from "../../components/common";
import { SelectorHeader, EnterpriseCard } from "../../components/workspace";

// ❌ Evitar - Imports individuales
import LoadingScreen from "../../components/common/LoadingScreen";
import SearchBar from "../../components/common/SearchBar";
```

### Extensión de Componentes

```jsx
// ✅ Correcto - Pasar props adicionales
<Card className='custom-class' onClick={handleClick} hover={false}>
  <h3>Título</h3>
</Card>;

// ❌ Evitar - Duplicar componentes
const CustomCard = () => {
  return <div className='bg-white rounded-xl'>...</div>;
};
```

### Composición de Componentes

```jsx
// ✅ Correcto - Composición
<Card>
  <IconContainer icon={Building2} gradient='blue' />
  <h3>Título</h3>
  <Badge variant='success'>Activo</Badge>
</Card>;

// ❌ Evitar - Componente monolítico
const EnterpriseCardMonolithic = () => {
  return (
    <div>
      <div className='icon'>...</div>
      <h3>...</h3>
      <span className='badge'>...</span>
    </div>
  );
};
```

## 📊 Refactorizaciones Realizadas

### EnterpriseSelector.jsx

**Antes:** 341 líneas
**Después:** ~150 líneas (56% reducción)

**Cambios:**

- LoadingScreen reemplaza JSX de carga manual
- SelectorHeader reemplaza header personalizado
- EnterpriseCard reemplaza cards inline
- SearchBar reemplaza input personalizado

### ApplicationSelector.jsx

**Antes:** 306 líneas
**Después:** ~200 líneas (35% reducción)

**Cambios:**

- LoadingScreen para estado de carga
- ApplicationCard para cards de aplicación
- SearchBar para búsqueda
- Badge para indicadores de estado

### Dashboard.jsx

**Antes:** 763 líneas
**Después:** 335 líneas (56% reducción)

**Cambios:**

- UserSidebar (289 líneas) extraído
- UserTopbar (207 líneas) extraído
- Componentes específicos separados

## 🚀 Próximas Mejoras

### Componentes Pendientes

- [ ] EmptyState (para listas vacías)
- [ ] Dropdown (menús desplegables)
- [ ] Input (campos de formulario)
- [ ] Modal (diálogos)
- [ ] Table (tablas de datos)
- [ ] Pagination (paginación)
- [ ] Tabs (pestañas)
- [ ] Avatar (fotos de usuario)

### Optimizaciones

- [ ] Lazy loading de componentes
- [ ] Memoización de componentes pesados
- [ ] Hooks personalizados para lógica compartida
- [ ] Storybook para documentación visual

## 📝 Notas de Desarrollo

1. **Siempre** crear componentes reutilizables para elementos repetidos
2. **Documentar** props claramente con comentarios
3. **Testear** componentes en diferentes contextos
4. **Mantener** componentes pequeños (<300 líneas)
5. **Usar** TypeScript para mejor tipado (futuro)

---

**Última actualización:** 10 de diciembre de 2025
**Versión:** 3.0
**Mantenedor:** Equipo SENTINEL

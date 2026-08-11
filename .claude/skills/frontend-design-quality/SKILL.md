---
name: frontend-design-quality
description: Estándares de calidad visual, accesibilidad, dark mode y patrones de UI de SENTINEL 3.0 (React 19 + TailwindCSS 4 + Framer Motion) — paleta de colores, tablas, formularios, badges, animaciones. Usar al crear vistas/componentes nuevos, hacer code review de UI, o detectar inconsistencias visuales.
---

# Skill: Frontend Design Quality & UI Patterns

## Descripción
Estándares de calidad visual, accesibilidad, consistencia de diseño y patrones de UI para SENTINEL 3.0. React 19 + TailwindCSS 4 + Framer Motion.

## Cuándo Usar
- Al crear nuevas vistas o componentes
- Al hacer code review de UI/UX
- Al refactorizar vistas existentes
- Al detectar inconsistencias visuales
- Al agregar interacciones o animaciones

## Sistema de Diseño SENTINEL

### 1. Paleta de Colores Estándar
```jsx
// ✅ Colores primarios por contexto
// Acciones principales:     blue-600 / hover:blue-700
// Éxito/Confirmar:          emerald-600 / hover:emerald-700
// Peligro/Eliminar:         red-600 / hover:red-700
// Advertencia:              amber-500 / hover:amber-600
// Info/Neutral:             gray-600 / hover:gray-700

// ✅ Fondos
// Página:                   bg-gray-50 dark:bg-gray-900
// Tarjetas:                 bg-white dark:bg-gray-800
// Inputs:                   bg-white dark:bg-gray-700
// Hover filas tabla:        hover:bg-gray-50 dark:hover:bg-gray-700/50

// ✅ Bordes
// Estándar:                 border-gray-200 dark:border-gray-700
// Focus:                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
```

### 2. Tipografía y Espaciado
```jsx
// ✅ Títulos de página
<h1 className="text-2xl font-bold text-gray-800 dark:text-white">
  {submodule?.name || 'Título'}
</h1>

// ✅ Subtítulos de sección
<h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">

// ✅ Labels de formulario
<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">

// ✅ Texto secundario
<p className="text-sm text-gray-500 dark:text-gray-400">

// ✅ Espaciado estándar
// Entre secciones:  space-y-6 o gap-6
// Entre campos:     space-y-4 o gap-4
// Padding tarjetas: p-6
// Padding modales:  p-6
// Margin bottom:    mb-4 (títulos), mb-2 (labels)
```

### 3. Componentes de Tabla (Patrón Estándar)
```jsx
// ✅ Tabla responsive con estilo consistente
<div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
    <thead className="bg-gray-50 dark:bg-gray-800">
      <tr>
        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Columna
        </th>
      </tr>
    </thead>
    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
      {items.map(item => (
        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
            {item.name}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

// ✅ Empty state
{items.length === 0 && !loading && (
  <div className="text-center py-12">
    <DynamicIcon name="PackageOpen" className="mx-auto h-12 w-12 text-gray-400" />
    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
      No hay registros
    </h3>
    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
      Comienza creando un nuevo registro.
    </p>
    <Button onClick={() => setShowModal(true)} className="mt-4">
      <Plus className="w-4 h-4 mr-2" /> Crear Nuevo
    </Button>
  </div>
)}
```

### 4. Formularios (Patrón Modal)
```jsx
// ✅ Input estándar
<input
  type="text"
  value={formData.name}
  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
    bg-white dark:bg-gray-700 text-gray-900 dark:text-white
    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
    placeholder-gray-400 dark:placeholder-gray-500
    text-sm transition-colors"
  placeholder="Nombre del registro"
  required
/>

// ✅ Select estándar
<select
  value={formData.categoryId}
  onChange={e => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
    bg-white dark:bg-gray-700 text-gray-900 dark:text-white
    focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
>
  <option value="">Seleccionar...</option>
  {options.map(opt => (
    <option key={opt.id} value={opt.id}>{opt.name}</option>
  ))}
</select>

// ✅ Grid de campos (responsive)
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  {/* campos */}
</div>

// ✅ Toggle/Switch
<label className="flex items-center gap-2 cursor-pointer">
  <input
    type="checkbox"
    checked={formData.isActive}
    onChange={e => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
  />
  <span className="text-sm text-gray-700 dark:text-gray-300">Activo</span>
</label>
```

### 5. Toolbar de Página
```jsx
// ✅ Barra de acciones estándar
<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
  <div className="flex items-center gap-3">
    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
      <DynamicIcon name={submodule?.icon || 'List'} className="w-6 h-6 text-blue-600 dark:text-blue-400" />
    </div>
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
        {submodule?.name || 'Módulo'}
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {items.length} registros
      </p>
    </div>
  </div>
  <div className="flex items-center gap-2">
    <SearchBar value={search} onChange={setSearch} placeholder="Buscar..." />
    <Button onClick={() => setShowModal(true)}>
      <Plus className="w-4 h-4 mr-2" /> Nuevo
    </Button>
  </div>
</div>
```

### 6. Badges de Estado
```jsx
// ✅ Estados con colores semánticos
const STATUS_STYLES = {
  active:   'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400',
  pending:  'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}>
  {statusLabel}
</span>
```

### 7. Animaciones con Framer Motion
```jsx
// ✅ Entrada de página
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>

// ✅ Lista animada (staggered)
{items.map((item, index) => (
  <motion.tr
    key={item.id}
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.05 }}
  >
))}

// ✅ Hover en tarjetas
<motion.div
  whileHover={{ y: -2, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
  transition={{ duration: 0.2 }}
>

// ✅ AnimatePresence para entrada/salida
<AnimatePresence mode="wait">
  {isVisible && (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    />
  )}
</AnimatePresence>
```

### 8. Accesibilidad (a11y)
```jsx
// ✅ Labels asociados
<label htmlFor="name" className="...">Nombre</label>
<input id="name" name="name" aria-label="Nombre del registro" />

// ✅ Botones con aria-label
<button aria-label="Eliminar registro" title="Eliminar">
  <Trash2 className="w-4 h-4" />
</button>

// ✅ Roles y estados
<table role="grid" aria-label="Lista de productos">
<tr role="row" aria-selected={selected}>
<button aria-busy={loading} disabled={loading}>

// ✅ Focus visible
className="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"

// ✅ Skip navigation (en layouts)
<a href="#main-content" className="sr-only focus:not-sr-only">
  Saltar al contenido principal
</a>
```

### 9. Dark Mode Consistente
```jsx
// ✅ SIEMPRE agregar variantes dark: a cada color
// Fondo:     bg-white dark:bg-gray-800
// Texto:     text-gray-900 dark:text-white  |  text-gray-700 dark:text-gray-300
// Bordes:    border-gray-200 dark:border-gray-700
// Hover:     hover:bg-gray-100 dark:hover:bg-gray-700
// Input bg:  bg-white dark:bg-gray-700
// Sombras:   shadow-lg dark:shadow-gray-900/20

// ❌ NUNCA olvidar dark: en un componente nuevo
```

### 10. Responsive Design
```jsx
// ✅ Mobile-first
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

// ✅ Tabla scrollable en mobile
<div className="overflow-x-auto -mx-4 sm:mx-0">

// ✅ Stack en mobile, row en desktop
<div className="flex flex-col sm:flex-row gap-4">

// ✅ Ocultar elementos secundarios en mobile
<th className="hidden md:table-cell">Columna Secundaria</th>
```

## Checklist de Calidad Visual
- [ ] ¿Dark mode completo en todos los elementos?
- [ ] ¿Responsive: mobile, tablet, desktop?
- [ ] ¿Estados vacíos con ícono y CTA?
- [ ] ¿Loading states visibles? (skeleton o spinner)
- [ ] ¿Hover/focus states en elementos interactivos?
- [ ] ¿Animaciones suaves (no abruptas)?
- [ ] ¿Paleta de colores consistente con el sistema?
- [ ] ¿Espaciado uniforme (múltiplos de 4: 1, 2, 3, 4, 6, 8)?
- [ ] ¿Botones con disabled state durante loading?
- [ ] ¿Labels y aria-labels en formularios?
- [ ] ¿Textos truncados con ellipsis en tablas estrechas?
- [ ] ¿Iconos de lucide-react, no emojis ni texto para acciones?

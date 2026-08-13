# Rediseño UX/UI CRM · Clientes + modales de formulario — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rediseñar la vista de Clientes con el lenguaje visual del piloto de Prospectos (header+KPIs+lista/panel con tabs), extraer `CrmKpiStrip` como pieza compartida, y rediseñar (retroactivamente) `ProspectoFormModal` y `ClienteFormModal` con el color de marca y una organización visual acorde a su cantidad de campos.

**Architecture:** Mismo patrón de extracción que el piloto de Prospectos: piezas nuevas específicas de Clientes (`ClienteListaCompacta`, `ClienteDetallePanel`, `ClienteResumenContent`, `ClientesKpiHeader`, `useClienteKpis`, `estatus.js`) más una primera pieza realmente compartida (`CrmKpiStrip` en `src/components/crm/comun/`), generalizada a partir de `ProspectosKpiHeader` ahora que la franja de KPIs se usa por segunda vez. Los modales de formulario (`ProspectoFormModal`, `ClienteFormModal`) se rediseñan cada uno a su medida — sin cascarón compartido, por decisión explícita del usuario — usando tarjetas (colapsables donde aplica) en vez de un wizard.

**Tech Stack:** React 19, Vite 7, TailwindCSS v4 (`bg-linear-to-r`, tokens `crm-start`/`crm-end` ya definidos en `src/index.css`), Framer Motion, lucide-react. Sin test runner — verificación vía `npm run build` + `npx eslint` por archivo tocado/creado.

## Global Constraints

- Todas las clases de degradado usan `bg-linear-to-r`/`bg-linear-to-br` (TailwindCSS v4) — NUNCA `bg-gradient-to-r` (sintaxis de Tailwind v3).
- Color de marca del CRM: `from-crm-start to-crm-end` (tokens ya definidos en `src/index.css`, NO redefinir).
- Dark mode completo en cada clase de color nueva (`dark:` en todos los textos, fondos y bordes).
- `useAlert()` en vez de `alert()`, `useConfirm()`/`confirmDelete()` en vez de `window.confirm()` — nunca los nativos del navegador.
- Iconos siempre de `lucide-react`, nunca emojis.
- Keys estables en listas (`item.id`, nunca índice de array).
- `useCallback` en cualquier función pasada como dependencia de otro hook.
- Ningún KPI derivado client-side puede mostrarse sin la etiqueta "esta página" en su contenedor (evita repetir el hallazgo de la revisión final del piloto de Prospectos).
- No crear ningún cascarón (`shell`) de modal compartido entre `ProspectoFormModal` y `ClienteFormModal` — cada uno mantiene su propio archivo con su propia estructura JSX completa.
- No modificar `ContactoFormModal.jsx`, `ActividadFormModal.jsx` ni `AsignarVendedorModal.jsx` — están fuera de alcance de este plan (se evalúan spec por spec cuando se toque su vista dueña).
- No modificar el contrato de datos con el backend en ningún formulario (mismos campos, mismos endpoints, mismo payload) — este plan es 100% frontend/visual.
- Después de cada tarea: `npm run build` debe compilar sin errores y `npx eslint <archivos tocados>` no debe introducir errores nuevos (el proyecto ya tiene falsos positivos conocidos de `no-unused-vars` en JSX-only imports, documentados en `CLAUDE.md` — no son bloqueantes).
- Commits pequeños y frecuentes, uno por tarea completada.

---

## Contexto de archivos existentes (para el implementador)

Estos son los hooks/contextos que ya existen y se reutilizan sin cambios en este plan — no hace falta releerlos, sus firmas están documentadas aquí:

- `useClientes()` (`src/hooks/crm/clientes/useClientes.js`) expone: `{ clientes, pagination, loading, error, fetchClientes, fetchCliente, fetchResumen, createCliente, updateCliente, deleteCliente, asignarVendedor }`. `fetchResumen(id)` devuelve `{ metricas: { contactos, oportunidades, actividades, valor_pipeline }, oportunidades: [...], actividades: [...] }`. `asignarVendedor(id, vendedorId)` ya existe y funciona (endpoint `PATCH /crm/clientes/{id}/asignar-vendedor`).
- `useCrmCatalogos({ cargarVendedores, cargarRegiones, cargarZonas, cargarBodegas })` expone `{ vendedores, regiones, zonas, bodegas, loading, reload, zonasFiltradas, bodegasFiltradas }`.
- `useVendedorAsignado(onAsignado)` (`src/hooks/crm/useVendedorAsignado.js`) — se suscribe al canal `crm.{empresaId}`, evento `vendedor.asignado`, payload `{ entidad_type, entidad_id, vendedor_nombre, asignado_por, timestamp }`.
- `useAlert()` → `{ success(msg), error(msg) }`. `useConfirm()` → `{ confirmDelete(nombre), confirm({ title, message, confirmText, type }) }`.
- `ActividadTimelineList` (`src/components/crm/actividades/ActividadTimelineList.jsx`) — props `{ entidadTipo, entidadId, entidadNombre, activo = true }`, ya genérico, sin cambios necesarios.
- `ContactosList` (`src/components/crm/contactos/ContactosList.jsx`) — props `{ entidadTipo, entidadId, entidadNombre, activo = true }`, ya genérico, sin cambios necesarios.
- `AsignarVendedorModal` (`src/components/crm/prospectos/AsignarVendedorModal.jsx`) — props `{ isOpen, onClose, onSave, prospecto, vendedores, entidadLabel = "Prospecto" }`. El prop se llama `prospecto` mismo cuando se usa para un cliente (es genérico internamente, solo lee `.nombre`/`.vendedor_id`) — no se renombra en este plan, está fuera de alcance modificar este componente.
- Componentes de `src/components/sistema`: `Card`, `SearchBar`, `DynamicIcon`, `LoadingScreen` — sin cambios.
- Verificado por grep: `ClienteResumenModal` solo lo importan `ClientesView.jsx` y su propio `index.js` — seguro retirarlo por completo en la Tarea 8.

---

### Task 1: Generalizar `CrmKpiStrip` y refactorizar `ProspectosKpiHeader`

**Files:**
- Create: `src/components/crm/comun/CrmKpiStrip.jsx`
- Create: `src/components/crm/comun/index.js`
- Modify: `src/components/crm/prospectos/ProspectosKpiHeader.jsx` (reescritura completa como wrapper delgado)

**Interfaces:**
- Produces: `CrmKpiStrip({ tarjetas })` donde `tarjetas: [{ label: string, valor: string|number, icon: LucideIcon }]` — componente presentacional puro, franja colapsable con degradado de marca. Las tareas 4 y siguientes lo consumen.
- Consumes: nada nuevo — mismo patrón visual que `ProspectosKpiHeader` ya tenía.

- [ ] **Step 1: Crear `src/components/crm/comun/CrmKpiStrip.jsx`**

```jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

/**
 * CrmKpiStrip
 * Franja de indicadores colapsable, 100% presentacional — recibe las
 * tarjetas ya armadas (label, valor, icon) y solo se encarga del layout,
 * el degradado de marca y el colapso/expansión. Generalización de
 * ProspectosKpiHeader (piloto de Prospectos) para que la 2ª vista que
 * necesita esta franja (Clientes) no tenga que copiar el archivo.
 */
export const CrmKpiStrip = ({ tarjetas }) => {
  const [colapsado, setColapsado] = useState(false);

  return (
    <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden'>
      <button
        type='button'
        onClick={() => setColapsado((prev) => !prev)}
        className='w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
      >
        Resumen (esta página)
        {colapsado ? (
          <ChevronDown className='w-4 h-4' />
        ) : (
          <ChevronUp className='w-4 h-4' />
        )}
      </button>

      <AnimatePresence initial={false}>
        {!colapsado && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='overflow-hidden'
          >
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 pt-0'>
              {tarjetas.map(({ label, valor, icon: Icon }) => (
                <div
                  key={label}
                  className='rounded-lg border border-gray-200 dark:border-gray-700 p-3 flex items-center gap-3'
                >
                  <div className='p-2 rounded-lg bg-linear-to-br from-crm-start to-crm-end shrink-0'>
                    <Icon className='w-4 h-4 text-white' />
                  </div>
                  <div className='min-w-0'>
                    <p className='text-lg font-bold text-gray-900 dark:text-white leading-tight'>
                      {valor}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CrmKpiStrip;
```

- [ ] **Step 2: Crear `src/components/crm/comun/index.js`**

```js
export { CrmKpiStrip } from "./CrmKpiStrip";
```

- [ ] **Step 3: Reescribir `src/components/crm/prospectos/ProspectosKpiHeader.jsx` como wrapper delgado**

Reemplazar el contenido completo del archivo por:

```jsx
import { Users, Sparkles, TrendingUp, UserX } from "lucide-react";
import { CrmKpiStrip } from "../comun/CrmKpiStrip";

/**
 * ProspectosKpiHeader
 * Wrapper delgado sobre CrmKpiStrip (generalizado en el spec de Clientes,
 * 2026-08-13): arma las 4 tarjetas del pipeline de prospectos y delega el
 * layout/colapso a la pieza compartida. Sin cambio de comportamiento
 * visible respecto a la versión anterior.
 */
export const ProspectosKpiHeader = ({ kpis }) => {
  const tarjetas = [
    { label: "Activos", valor: kpis.activos, icon: Users },
    { label: "Nuevos / semana", valor: kpis.nuevosSemana, icon: Sparkles },
    {
      label: "% Conversión",
      valor: `${kpis.tasaConversion}%`,
      icon: TrendingUp,
    },
    { label: "Sin contactar", valor: kpis.sinContactar, icon: UserX },
  ];

  return <CrmKpiStrip tarjetas={tarjetas} />;
};

export default ProspectosKpiHeader;
```

- [ ] **Step 4: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/comun/CrmKpiStrip.jsx src/components/crm/comun/index.js src/components/crm/prospectos/ProspectosKpiHeader.jsx`
Expected: sin errores nuevos.

Verificación manual (Browser pane): abrir la vista de Prospectos, confirmar que la franja de KPIs se ve y colapsa exactamente igual que antes (mismo texto "Resumen (esta página)", mismas 4 tarjetas, mismo degradado).

- [ ] **Step 5: Commit**

```bash
git add src/components/crm/comun/CrmKpiStrip.jsx src/components/crm/comun/index.js src/components/crm/prospectos/ProspectosKpiHeader.jsx
git commit -m "refactor(crm): generalizar CrmKpiStrip y convertir ProspectosKpiHeader en wrapper"
```

---

### Task 2: `src/components/crm/clientes/estatus.js`

**Files:**
- Create: `src/components/crm/clientes/estatus.js`

**Interfaces:**
- Produces: `ESTATUS_COLORS: Record<'activo'|'inactivo'|'suspendido', string>` (clases Tailwind de badge), `ESTATUS_LABELS: Record<'activo'|'inactivo'|'suspendido', string>`. Consumido por las Tareas 5, 7 y 8.

- [ ] **Step 1: Crear el archivo**

```js
/**
 * Estatus de un cliente: colores de badge y etiquetas legibles.
 * Mismo patrón que src/components/crm/prospectos/estatus.js, pero con el
 * dominio propio de Cliente (3 valores) — no se reutiliza el de
 * Prospectos porque son conjuntos de estatus distintos (ver spec
 * 2026-08-13-crm-clientes-y-modales-redesign-design.md).
 */
export const ESTATUS_COLORS = {
  activo:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  inactivo: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  suspendido:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
};

export const ESTATUS_LABELS = {
  activo: "Activo",
  inactivo: "Inactivo",
  suspendido: "Suspendido",
};

export default ESTATUS_LABELS;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores (archivo aún sin consumidores, no debe romper nada).

Run: `npx eslint src/components/crm/clientes/estatus.js`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/clientes/estatus.js
git commit -m "feat(crm): extraer estatus.js de Cliente (3 valores)"
```

---

### Task 3: `src/hooks/crm/clientes/useClienteKpis.js`

**Files:**
- Create: `src/hooks/crm/clientes/useClienteKpis.js`

**Interfaces:**
- Produces: `useClienteKpis(clientes: Cliente[]) => { activos, nuevosMes, suspendidos, sinVendedor }`. Consumido por la Tarea 8.

- [ ] **Step 1: Crear el archivo**

```js
import { useMemo } from "react";

/**
 * isClienteNuevoEsteMes
 * Plain helper (not a hook) — compara el mes/año calendario de created_at
 * contra "ahora". Declarado fuera del hook para evitar la violación de
 * react-hooks/purity que dispararía llamar a `new Date()` dentro del
 * factory de useMemo (mismo patrón que useProspectoKpis.js).
 */
const isClienteNuevoEsteMes = (cliente) => {
  if (!cliente.created_at) return false;
  const creado = new Date(cliente.created_at);
  if (isNaN(creado.getTime())) return false;
  const ahora = new Date();
  return (
    creado.getFullYear() === ahora.getFullYear() &&
    creado.getMonth() === ahora.getMonth()
  );
};

/**
 * useClienteKpis
 * Deriva 4 indicadores de cabecera a partir de la lista de clientes ya
 * cargada por useClientes() — sin pegarle a ningún endpoint nuevo. Mismo
 * enfoque client-side que useProspectoKpis (los valores se muestran
 * etiquetados "esta página" en el componente que los consume).
 */
export const useClienteKpis = (clientes) => {
  return useMemo(() => {
    const activos = clientes.filter((c) => c.estatus === "activo").length;
    const nuevosMes = clientes.filter(isClienteNuevoEsteMes).length;
    const suspendidos = clientes.filter(
      (c) => c.estatus === "suspendido",
    ).length;
    const sinVendedor = clientes.filter((c) => !c.vendedor_id).length;

    return { activos, nuevosMes, suspendidos, sinVendedor };
  }, [clientes]);
};

export default useClienteKpis;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/hooks/crm/clientes/useClienteKpis.js`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/crm/clientes/useClienteKpis.js
git commit -m "feat(crm): agregar useClienteKpis"
```

---

### Task 4: `src/components/crm/clientes/ClientesKpiHeader.jsx`

**Files:**
- Create: `src/components/crm/clientes/ClientesKpiHeader.jsx`

**Interfaces:**
- Consumes: `CrmKpiStrip` (Task 1) — `import { CrmKpiStrip } from "../comun/CrmKpiStrip";`
- Produces: `ClientesKpiHeader({ kpis })` donde `kpis` es el objeto que devuelve `useClienteKpis` (Task 3). Consumido por la Tarea 8.

- [ ] **Step 1: Crear el archivo**

```jsx
import { UserCheck, Sparkles, PauseCircle, UserX } from "lucide-react";
import { CrmKpiStrip } from "../comun/CrmKpiStrip";

/**
 * ClientesKpiHeader
 * Wrapper delgado sobre CrmKpiStrip: arma las 4 tarjetas de la cartera de
 * clientes. Mismo patrón que ProspectosKpiHeader (Task 1).
 */
export const ClientesKpiHeader = ({ kpis }) => {
  const tarjetas = [
    { label: "Activos", valor: kpis.activos, icon: UserCheck },
    { label: "Nuevos este mes", valor: kpis.nuevosMes, icon: Sparkles },
    { label: "Suspendidos", valor: kpis.suspendidos, icon: PauseCircle },
    { label: "Sin vendedor", valor: kpis.sinVendedor, icon: UserX },
  ];

  return <CrmKpiStrip tarjetas={tarjetas} />;
};

export default ClientesKpiHeader;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/clientes/ClientesKpiHeader.jsx`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/clientes/ClientesKpiHeader.jsx
git commit -m "feat(crm): agregar ClientesKpiHeader"
```

---

### Task 5: `src/components/crm/clientes/ClienteListaCompacta.jsx`

**Files:**
- Create: `src/components/crm/clientes/ClienteListaCompacta.jsx`

**Interfaces:**
- Consumes: `ESTATUS_COLORS, ESTATUS_LABELS` de `./estatus` (Task 2).
- Produces: `ClienteListaCompacta({ clientes, selectedId, onSelect, loading, error, hasActiveFilters, onRetry, onCreate, pagination, onPageChange })`. Consumido por la Tarea 8.

- [ ] **Step 1: Crear el archivo**

```jsx
import { motion } from "framer-motion";
import { Users, AlertCircle, RefreshCw, Plus } from "lucide-react";

import { ESTATUS_COLORS, ESTATUS_LABELS } from "./estatus";

/**
 * ClienteListaCompacta
 * Columna izquierda del layout lista+panel: fila seleccionable por
 * cliente (sin acciones inline — esas viven en ClienteDetallePanel), con
 * su propia paginación. Mismo patrón que ProspectoListaCompacta.
 */
export const ClienteListaCompacta = ({
  clientes,
  selectedId,
  onSelect,
  loading,
  error = null,
  hasActiveFilters = false,
  onRetry,
  onCreate,
  pagination,
  onPageChange,
}) => {
  if (loading && clientes.length === 0) {
    return (
      <div className='divide-y divide-gray-100 dark:divide-gray-700/50'>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className='flex items-center gap-3 px-4 py-3 animate-pulse'
          >
            <div className='w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0' />
            <div className='flex-1 space-y-2'>
              <div className='h-3 w-3/4 bg-gray-200 dark:bg-gray-700 rounded' />
              <div className='h-2.5 w-1/2 bg-gray-200 dark:bg-gray-700 rounded' />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className='p-10 text-center'>
        <AlertCircle className='w-10 h-10 text-red-300 dark:text-red-700 mx-auto mb-3' />
        <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
          No se pudieron cargar los clientes
        </p>
        <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>{error}</p>
        {onRetry && (
          <button
            type='button'
            onClick={onRetry}
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium mx-auto'
          >
            <RefreshCw className='w-4 h-4' />
            Reintentar
          </button>
        )}
      </div>
    );
  }

  if (clientes.length === 0) {
    return (
      <div className='p-10 text-center'>
        <Users className='w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
        <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
          Sin clientes
        </p>
        <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>
          {hasActiveFilters
            ? "Ajusta los filtros para ver más resultados"
            : "Aún no hay clientes registrados"}
        </p>
        {!hasActiveFilters && onCreate && (
          <button
            type='button'
            onClick={onCreate}
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-crm-start to-crm-end text-white rounded-lg shadow-lg shadow-crm-start/20 transition-all hover:shadow-xl hover:shadow-crm-start/30 hover:-translate-y-0.5 text-sm font-medium mx-auto'
          >
            <Plus className='w-4 h-4' />
            Nuevo Cliente
          </button>
        )}
      </div>
    );
  }

  return (
    <div className='flex flex-col h-full'>
      <ul className='flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50'>
        {clientes.map((c) => {
          const seleccionado = String(c.id) === String(selectedId);
          return (
            <motion.li
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <button
                type='button'
                onClick={() => onSelect(c)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-l-4 ${
                  seleccionado
                    ? "bg-crm-start/5 dark:bg-crm-start/10 border-crm-start dark:border-crm-end"
                    : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/30"
                }`}
              >
                <div className='w-9 h-9 rounded-full bg-linear-to-br from-crm-start to-crm-end flex items-center justify-center text-white text-sm font-semibold shrink-0'>
                  {c.nombre?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                    {c.nombre}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                    {c.vendedor?.nombre || "Sin vendedor"}
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    ESTATUS_COLORS[c.estatus] ||
                    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {ESTATUS_LABELS[c.estatus] || c.estatus}
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      {pagination?.lastPage > 1 && (
        <div className='flex items-center justify-between px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 text-xs'>
          <span className='text-gray-500 dark:text-gray-400'>
            {pagination.currentPage} / {pagination.lastPage}
          </span>
          <div className='flex gap-2'>
            <button
              disabled={pagination.currentPage <= 1}
              onClick={() => onPageChange(pagination.currentPage - 1)}
              className='px-2.5 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md disabled:opacity-40'
            >
              Anterior
            </button>
            <button
              disabled={pagination.currentPage >= pagination.lastPage}
              onClick={() => onPageChange(pagination.currentPage + 1)}
              className='px-2.5 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md disabled:opacity-40'
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClienteListaCompacta;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/clientes/ClienteListaCompacta.jsx`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/clientes/ClienteListaCompacta.jsx
git commit -m "feat(crm): agregar ClienteListaCompacta"
```

---

### Task 6: `src/components/crm/clientes/ClienteResumenContent.jsx`

**Files:**
- Create: `src/components/crm/clientes/ClienteResumenContent.jsx`

**Interfaces:**
- Produces: `ClienteResumenContent({ cliente, fetchResumen, activo = true })` — contenido reutilizable del resumen ejecutivo (métricas + contacto + oportunidades/actividades recientes), sin chrome de modal. Consumido por la Tarea 7.
- No se toca `ClienteResumenModal.jsx` ni su export del barrel en esta tarea — sigue funcionando igual, se retira recién en la Tarea 8 cuando `ClientesView.jsx` deja de usarlo (evita romper el build entre tareas).

- [ ] **Step 1: Crear el archivo**

```jsx
import { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  MapPin,
  UserCheck,
  Activity,
  TrendingUp,
  Users2,
  DollarSign,
} from "lucide-react";

const formatCurrency = (value) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));

const formatDate = (value) => {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
};

/**
 * ClienteResumenContent
 * Cuerpo reutilizable del resumen ejecutivo de un cliente: métricas +
 * datos de contacto + oportunidades/actividades recientes. Sin chrome de
 * modal — contenido migrado de ClienteResumenModal (retirado en la Tarea
 * 8, ver spec 2026-08-13) a la tab "Resumen" de ClienteDetallePanel.
 *
 * `activo` controla cuándo se dispara el fetch: "esta tab está
 * seleccionada ahora mismo" — mismo patrón que ActividadTimelineList y
 * ContactosList del piloto de Prospectos.
 */
export const ClienteResumenContent = ({
  cliente,
  fetchResumen,
  activo = true,
}) => {
  const [loading, setLoading] = useState(false);
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    if (!activo || !cliente?.id) {
      return;
    }
    let cancelado = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchResumen(cliente.id);
        if (!cancelado) setResumen(data);
      } catch (err) {
        console.error("Error al cargar resumen:", err);
        if (!cancelado) setResumen(null);
      } finally {
        if (!cancelado) setLoading(false);
      }
    };
    load();
    return () => {
      cancelado = true;
    };
  }, [activo, cliente, fetchResumen]);

  const metricas = resumen?.metricas || {
    contactos: 0,
    oportunidades: 0,
    actividades: 0,
    valor_pipeline: 0,
  };

  if (loading) {
    return (
      <div className='flex justify-center py-16'>
        <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-crm-start' />
      </div>
    );
  }

  return (
    <div className='p-4 space-y-6'>
      {/* Métricas */}
      <div className='grid grid-cols-2 gap-3'>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            <Users2 className='w-3.5 h-3.5' />
            Contactos
          </div>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {metricas.contactos}
          </p>
        </div>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            <TrendingUp className='w-3.5 h-3.5' />
            Oportunidades
          </div>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {metricas.oportunidades}
          </p>
        </div>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            <Activity className='w-3.5 h-3.5' />
            Actividades
          </div>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {metricas.actividades}
          </p>
        </div>
        <div className='p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-linear-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-900/10'>
          <div className='flex items-center gap-2 text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-300'>
            <DollarSign className='w-3.5 h-3.5' />
            Pipeline
          </div>
          <p className='text-xl font-bold text-emerald-800 dark:text-emerald-200 mt-1'>
            {formatCurrency(metricas.valor_pipeline)}
          </p>
        </div>
      </div>

      {/* Contacto */}
      <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-4'>
        <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
          <UserCheck className='w-4 h-4 text-crm-start' />
          Datos de contacto
        </h3>
        <div className='grid grid-cols-1 gap-3 text-sm'>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
            <Mail className='w-4 h-4 text-gray-400' />
            {cliente?.email || (
              <span className='text-gray-400'>Sin email</span>
            )}
          </div>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
            <Phone className='w-4 h-4 text-gray-400' />
            {cliente?.telefono || (
              <span className='text-gray-400'>Sin teléfono</span>
            )}
          </div>
          <div className='flex items-center gap-2 text-gray-600 dark:text-gray-300'>
            <MapPin className='w-4 h-4 text-gray-400' />
            {cliente?.region?.nombre || (
              <span className='text-gray-400'>Sin región</span>
            )}
          </div>
        </div>
      </div>

      {/* Oportunidades recientes */}
      <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
            <TrendingUp className='w-4 h-4 text-crm-start' />
            Oportunidades recientes
          </h3>
        </div>
        {resumen?.oportunidades?.length ? (
          <table className='w-full text-sm'>
            <thead>
              <tr className='border-b border-gray-200 dark:border-gray-700 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                <th className='text-left py-2 px-4'>Fecha</th>
                <th className='text-left py-2 px-4'>Etapa</th>
                <th className='text-right py-2 px-4'>Valor</th>
              </tr>
            </thead>
            <tbody>
              {resumen.oportunidades.map((o) => (
                <tr
                  key={o.id}
                  className='border-b border-gray-100 dark:border-gray-700/40 last:border-0'
                >
                  <td className='py-2 px-4 text-gray-600 dark:text-gray-300'>
                    {formatDate(o.created_at)}
                  </td>
                  <td className='py-2 px-4'>
                    <span className='inline-flex px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'>
                      {o.etapa}
                    </span>
                  </td>
                  <td className='py-2 px-4 text-right font-medium text-gray-800 dark:text-white'>
                    {formatCurrency(o.valor_estimado)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className='py-8 text-center text-sm text-gray-400 dark:text-gray-500'>
            Sin oportunidades registradas
          </div>
        )}
      </div>

      {/* Actividades recientes */}
      <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
            <Activity className='w-4 h-4 text-crm-start' />
            Actividades recientes
          </h3>
        </div>
        {resumen?.actividades?.length ? (
          <ul className='divide-y divide-gray-100 dark:divide-gray-700/40'>
            {resumen.actividades.map((a) => (
              <li
                key={a.id}
                className='px-4 py-3 flex items-start justify-between gap-4 text-sm'
              >
                <div>
                  <span className='inline-flex px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 mr-2'>
                    {a.tipo}
                  </span>
                  <span className='text-gray-700 dark:text-gray-300'>
                    {a.descripcion || "Sin descripción"}
                  </span>
                </div>
                <span className='text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap'>
                  {formatDate(a.created_at)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className='py-8 text-center text-sm text-gray-400 dark:text-gray-500'>
            Sin actividades registradas
          </div>
        )}
      </div>
    </div>
  );
};

export default ClienteResumenContent;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/clientes/ClienteResumenContent.jsx`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/clientes/ClienteResumenContent.jsx
git commit -m "feat(crm): extraer ClienteResumenContent de ClienteResumenModal"
```

---

### Task 7: `src/components/crm/clientes/ClienteDetallePanel.jsx`

**Files:**
- Create: `src/components/crm/clientes/ClienteDetallePanel.jsx`

**Interfaces:**
- Consumes: `ActividadTimelineList` (`../actividades/ActividadTimelineList`), `ContactosList` (`../contactos/ContactosList`), `ClienteResumenContent` (Task 6), `ESTATUS_LABELS` de `./estatus` (Task 2).
- Produces: `ClienteDetallePanel({ cliente, vendedores = [], regiones = [], fetchResumen, onEdit, onAsignarVendedor, onDelete, onClose })`. `onClose` es opcional (solo lo pasa el slide-over mobile). Consumido por la Tarea 8.

Nota de diseño: a diferencia de `ProspectoDetallePanel`, aquí NO hay tab "Oportunidades" deshabilitada — para Cliente esa necesidad ya la cubre la tab "Resumen" con datos reales del backend (`fetchResumen`), y no hay acción "Convertir" en la cabecera (no aplica a un cliente que ya es cliente). El botón "Editar" de la cabecera es la única entrada a `ClienteFormModal` — no se duplica dentro de la tab "Info", igual que en `ProspectoDetallePanel`.

- [ ] **Step 1: Crear el archivo**

```jsx
import { useState } from "react";
import {
  Users,
  Mail,
  Phone,
  MapPin,
  UserCheck as VendedorIcon,
  Edit,
  Trash2,
  X,
  Activity,
  Users2,
  FileText,
} from "lucide-react";

import { ActividadTimelineList } from "../actividades/ActividadTimelineList";
import { ContactosList } from "../contactos/ContactosList";
import { ClienteResumenContent } from "./ClienteResumenContent";
import { ESTATUS_LABELS } from "./estatus";

const TABS = [
  { key: "info", label: "Info", icon: Users },
  { key: "resumen", label: "Resumen", icon: FileText },
  { key: "actividades", label: "Actividades", icon: Activity },
  { key: "contactos", label: "Contactos", icon: Users2 },
];

/**
 * ClienteDetallePanel
 * Ficha del cliente seleccionado, con tabs Info/Resumen/Actividades/Contactos.
 * `onClose` es opcional: solo lo pasa el wrapper de slide-over en mobile
 * (ClientesView), para mostrar el botón de regreso. En desktop el panel
 * vive inline en la columna derecha y no se le pasa `onClose`.
 */
export const ClienteDetallePanel = ({
  cliente,
  vendedores = [],
  regiones = [],
  fetchResumen,
  onEdit,
  onAsignarVendedor,
  onDelete,
  onClose,
}) => {
  const [tabActiva, setTabActiva] = useState("info");
  // Resetea la tab activa a "info" cuando cambia el cliente seleccionado.
  // Se ajusta durante el render (mismo patrón que ProspectoDetallePanel del
  // piloto) en vez de un useEffect.
  const [clienteIdActivo, setClienteIdActivo] = useState(cliente?.id);
  if (cliente?.id !== clienteIdActivo) {
    setClienteIdActivo(cliente?.id);
    setTabActiva("info");
  }

  if (!cliente) {
    return (
      <div className='h-full flex flex-col items-center justify-center text-center p-10'>
        <Users className='w-12 h-12 text-gray-300 dark:text-gray-600 mb-4' />
        <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
          Selecciona un cliente
        </h3>
        <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
          Elige un registro de la lista para ver su ficha completa
        </p>
      </div>
    );
  }

  const nombreVendedor = (id) =>
    vendedores.find((v) => String(v.id) === String(id))?.nombre ||
    "Sin asignar";
  const nombreRegion = (id) =>
    regiones.find((r) => String(r.id) === String(id))?.nombre || "—";

  return (
    <div className='flex flex-col h-full'>
      {/* Cabecera: nombre, estatus (gradiente) y acciones */}
      <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-lg font-bold text-gray-900 dark:text-white truncate'>
                {cliente.nombre}
              </h2>
              <span className='inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold text-white bg-linear-to-r from-crm-start to-crm-end'>
                {ESTATUS_LABELS[cliente.estatus] || cliente.estatus}
              </span>
            </div>
            {cliente.rfc && (
              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5'>
                {cliente.rfc}
              </p>
            )}
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400 shrink-0'
              aria-label='Cerrar'
            >
              <X className='w-5 h-5' />
            </button>
          )}
        </div>

        <div className='flex flex-wrap gap-2 mt-3'>
          <button
            onClick={() => onEdit(cliente)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors'
          >
            <Edit className='w-3.5 h-3.5' />
            Editar
          </button>
          <button
            onClick={() => onAsignarVendedor(cliente)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors'
          >
            <VendedorIcon className='w-3.5 h-3.5' />
            Asignar vendedor
          </button>
          <button
            onClick={() => onDelete(cliente)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors'
          >
            <Trash2 className='w-3.5 h-3.5' />
            Eliminar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className='flex items-center gap-4 px-4 border-b border-gray-200 dark:border-gray-700'>
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type='button'
            onClick={() => setTabActiva(key)}
            className={`flex items-center gap-1.5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tabActiva === key
                ? "text-crm-start dark:text-crm-end border-crm-start dark:border-crm-end"
                : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            <Icon className='w-3.5 h-3.5' />
            {label}
          </button>
        ))}
      </div>

      {/* Contenido de la tab */}
      <div className='flex-1 overflow-y-auto'>
        {tabActiva === "info" && (
          <dl className='p-4 space-y-4'>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Mail className='w-3.5 h-3.5' />
                Email
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.email ? (
                  <a
                    href={`mailto:${cliente.email}`}
                    className='hover:text-crm-start dark:hover:text-crm-end'
                  >
                    {cliente.email}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Phone className='w-3.5 h-3.5' />
                Teléfono
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.telefono || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <VendedorIcon className='w-3.5 h-3.5' />
                Vendedor
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.vendedor?.nombre ||
                  nombreVendedor(cliente.vendedor_id)}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <MapPin className='w-3.5 h-3.5' />
                Región
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.region?.nombre || nombreRegion(cliente.region_id)}
              </dd>
            </div>
          </dl>
        )}

        <div className={tabActiva === "resumen" ? "" : "hidden"}>
          <ClienteResumenContent
            cliente={cliente}
            fetchResumen={fetchResumen}
            activo={tabActiva === "resumen"}
          />
        </div>

        <div className={tabActiva === "actividades" ? "" : "hidden"}>
          <ActividadTimelineList
            entidadTipo='cliente'
            entidadId={cliente.id}
            entidadNombre={cliente.nombre}
            activo={tabActiva === "actividades"}
          />
        </div>

        <div className={tabActiva === "contactos" ? "" : "hidden"}>
          <ContactosList
            entidadTipo='cliente'
            entidadId={cliente.id}
            entidadNombre={cliente.nombre}
            activo={tabActiva === "contactos"}
          />
        </div>
      </div>
    </div>
  );
};

export default ClienteDetallePanel;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/clientes/ClienteDetallePanel.jsx`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/clientes/ClienteDetallePanel.jsx
git commit -m "feat(crm): agregar ClienteDetallePanel con tabs Info/Resumen/Actividades/Contactos"
```

---

### Task 8: Ensamblar `ClientesView.jsx`, retirar `ClienteResumenModal` y actualizar el barrel

**Files:**
- Modify: `src/views/crm/clientes/clientes/ClientesView.jsx` (reescritura completa)
- Modify: `src/components/crm/clientes/index.js` (reescritura completa)
- Delete: `src/components/crm/clientes/ClienteResumenModal.jsx`

**Interfaces:**
- Consumes: `useClientes()`, `useClienteKpis` (Task 3), `useCrmCatalogos`, `useVendedorAsignado`, `useAlert`, `useConfirm`, `useWorkspace`, `Card/SearchBar/DynamicIcon/LoadingScreen` de `components/sistema`, `ClienteFormModal` (sin cambios en esta tarea, se rediseña en la Tarea 10 — mismas props que hoy), `ClientesKpiHeader` (Task 4), `ClienteListaCompacta` (Task 5), `ClienteDetallePanel` (Task 7), `ESTATUS_LABELS` (Task 2), `AsignarVendedorModal` de `components/crm/prospectos` (sin cambios, prop `prospecto` genérico).
- Produces: `ClientesView` — punto de entrada de la vista, registrado ya en `ModuleLoader.jsx` (sin cambios ahí, mismo named export `ClientesView`).

- [ ] **Step 1: Verificar por grep que nada más importa `ClienteResumenModal`**

Run: `grep -rl "ClienteResumenModal" src/`
Expected: solo `src/views/crm/clientes/clientes/ClientesView.jsx`, `src/components/crm/clientes/ClienteResumenModal.jsx` y `src/components/crm/clientes/index.js`. Si aparece algún otro archivo, deténte y avisa antes de continuar — no lo retires a ciegas.

- [ ] **Step 2: Reescribir `src/components/crm/clientes/index.js`**

```js
export { ClienteFormModal } from "./ClienteFormModal";
export { ClienteResumenContent } from "./ClienteResumenContent";
export { ESTATUS_COLORS, ESTATUS_LABELS } from "./estatus";
export { ClientesKpiHeader } from "./ClientesKpiHeader";
export { ClienteListaCompacta } from "./ClienteListaCompacta";
export { ClienteDetallePanel } from "./ClienteDetallePanel";
```

- [ ] **Step 3: Eliminar `src/components/crm/clientes/ClienteResumenModal.jsx`**

Run: `rm src/components/crm/clientes/ClienteResumenModal.jsx`

- [ ] **Step 4: Reescribir `src/views/crm/clientes/clientes/ClientesView.jsx`**

```jsx
import { useState, useMemo, useCallback } from "react";
import { Plus, RefreshCw } from "lucide-react";

import { useClientes } from "../../../../hooks/crm/clientes/useClientes";
import { useClienteKpis } from "../../../../hooks/crm/clientes/useClienteKpis";
import { useCrmCatalogos } from "../../../../hooks/crm/useCrmCatalogos";
import { useVendedorAsignado } from "../../../../hooks/crm/useVendedorAsignado";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../components/sistema";
import {
  ClienteFormModal,
  ClientesKpiHeader,
  ClienteListaCompacta,
  ClienteDetallePanel,
  ESTATUS_LABELS,
} from "../../../../components/crm/clientes";
// AsignarVendedorModal es genérico (Prospecto/Cliente): su prop de entidad
// se sigue llamando `prospecto` internamente, no se renombra en este plan
// (está fuera de alcance modificar este componente compartido).
import { AsignarVendedorModal } from "../../../../components/crm/prospectos";

export function ClientesView() {
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    clientes,
    pagination,
    loading,
    error,
    fetchClientes,
    fetchResumen,
    createCliente,
    updateCliente,
    deleteCliente,
    asignarVendedor,
  } = useClientes();

  const kpis = useClienteKpis(clientes);

  // Refresco transversal cuando se (re)asigna un vendedor en el CRM.
  useVendedorAsignado(
    useCallback(
      (payload) => {
        if (payload?.entidad_type === "cliente") {
          fetchClientes();
        }
      },
      [fetchClientes],
    ),
  );

  const { vendedores, regiones } = useCrmCatalogos({
    cargarVendedores: true,
    cargarRegiones: true,
  });

  const [search, setSearch] = useState("");
  const [filtroEstatus, setFiltroEstatus] = useState("");
  const [filtroVendedor, setFiltroVendedor] = useState("");
  const [filtroRegion, setFiltroRegion] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // 'create' | 'edit'
  const [asignarOpen, setAsignarOpen] = useState(false);

  // ── Filtrado ─────────────────────────────────────────────
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return clientes.filter((c) => {
      if (
        term &&
        !(
          c.nombre?.toLowerCase().includes(term) ||
          c.email?.toLowerCase().includes(term) ||
          c.telefono?.toLowerCase().includes(term) ||
          c.rfc?.toLowerCase().includes(term)
        )
      ) {
        return false;
      }
      if (filtroEstatus && c.estatus !== filtroEstatus) return false;
      if (filtroVendedor && String(c.vendedor_id) !== String(filtroVendedor))
        return false;
      if (filtroRegion && String(c.region_id) !== String(filtroRegion))
        return false;
      return true;
    });
  }, [clientes, search, filtroEstatus, filtroVendedor, filtroRegion]);

  const selectedCliente = useMemo(
    () => clientes.find((c) => String(c.id) === String(selectedId)) || null,
    [clientes, selectedId],
  );

  // ── Handlers ─────────────────────────────────────────────
  const handleSelect = useCallback((c) => {
    setSelectedId(c.id);
    setMobilePanelOpen(true);
  }, []);

  const handleCreate = useCallback(() => {
    setModalMode("create");
    setModalOpen(true);
  }, []);

  const handleEditSelected = useCallback(() => {
    setModalMode("edit");
    setModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (cliente) => {
      const confirmed = await confirmDelete(cliente.nombre);
      if (!confirmed) return;
      try {
        await deleteCliente(cliente.id);
        alert.success("Cliente eliminado correctamente");
        if (String(cliente.id) === String(selectedId)) {
          setSelectedId(null);
          setMobilePanelOpen(false);
        }
      } catch (err) {
        alert.error(err.message || "Error al eliminar el cliente");
      }
    },
    [confirmDelete, deleteCliente, alert, selectedId],
  );

  const handleSave = useCallback(
    async (payload) => {
      if (modalMode === "edit" && !selectedCliente) {
        alert.error(
          "Este cliente ya no está disponible; cierra el formulario e inténtalo de nuevo.",
        );
        return;
      }
      try {
        if (modalMode === "edit") {
          await updateCliente(selectedCliente.id, payload);
          alert.success("Cliente actualizado correctamente");
        } else {
          await createCliente(payload);
          alert.success("Cliente creado correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar el cliente");
        throw err;
      }
    },
    [modalMode, selectedCliente, updateCliente, createCliente, alert],
  );

  const handleAsignarSave = useCallback(
    async (vendedorId) => {
      if (!selectedCliente) {
        alert.error(
          "Este cliente ya no está disponible; cierra el formulario e inténtalo de nuevo.",
        );
        return;
      }
      try {
        await asignarVendedor(selectedCliente.id, vendedorId);
        alert.success("Vendedor asignado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al asignar vendedor");
        throw err;
      }
    },
    [selectedCliente, asignarVendedor, alert],
  );

  if (loading && clientes.length === 0) {
    return <LoadingScreen message='Cargando clientes...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-4'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-crm-start to-crm-end rounded-xl shadow-lg shadow-crm-start/25'>
            <DynamicIcon
              name={submodule?.icon || "Users"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Clientes"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {pagination.total || clientes.length} clientes registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchClientes()}
            className='p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            title='Recargar'
            aria-label='Recargar'
          >
            <RefreshCw className='w-5 h-5' />
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-start to-crm-end text-white rounded-xl shadow-lg shadow-crm-start/20 transition-all hover:shadow-xl hover:shadow-crm-start/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Cliente
          </button>
        </div>
      </div>

      <ClientesKpiHeader kpis={kpis} />

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por nombre, email, teléfono o RFC...'
            />
          </div>
          <select
            value={filtroEstatus}
            onChange={(e) => setFiltroEstatus(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estatus</option>
            {Object.entries(ESTATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            value={filtroVendedor}
            onChange={(e) => setFiltroVendedor(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los vendedores</option>
            {vendedores.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nombre || v.name}
              </option>
            ))}
          </select>
          <select
            value={filtroRegion}
            onChange={(e) => setFiltroRegion(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todas las regiones</option>
            {regiones.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre || r.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Cuerpo: lista + panel (desktop, ≥lg) */}
      <Card className='p-0 overflow-hidden'>
        <div className='flex flex-col lg:flex-row lg:h-[calc(100vh-360px)] lg:min-h-[420px]'>
          <div className='lg:w-[38%] lg:border-r border-gray-200 dark:border-gray-700 lg:overflow-hidden'>
            <ClienteListaCompacta
              clientes={filtered}
              selectedId={selectedId}
              onSelect={handleSelect}
              loading={loading}
              error={error}
              hasActiveFilters={Boolean(
                search || filtroEstatus || filtroVendedor || filtroRegion,
              )}
              onRetry={() => fetchClientes()}
              onCreate={handleCreate}
              pagination={pagination}
              onPageChange={(page) => fetchClientes({ page })}
            />
          </div>
          <div className='hidden lg:block lg:flex-1 lg:overflow-hidden'>
            <ClienteDetallePanel
              cliente={selectedCliente}
              vendedores={vendedores}
              regiones={regiones}
              fetchResumen={fetchResumen}
              onEdit={handleEditSelected}
              onAsignarVendedor={() => setAsignarOpen(true)}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </Card>

      {/* Panel como slide-over de pantalla completa en mobile (<lg) */}
      {mobilePanelOpen && selectedCliente && (
        <div className='fixed inset-0 z-30 lg:hidden bg-white dark:bg-gray-800'>
          <ClienteDetallePanel
            cliente={selectedCliente}
            vendedores={vendedores}
            regiones={regiones}
            fetchResumen={fetchResumen}
            onEdit={handleEditSelected}
            onAsignarVendedor={() => setAsignarOpen(true)}
            onDelete={handleDelete}
            onClose={() => setMobilePanelOpen(false)}
          />
        </div>
      )}

      {/* Modales */}
      <ClienteFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        cliente={modalMode === "edit" ? selectedCliente : null}
        vendedores={vendedores}
        regiones={regiones}
      />

      <AsignarVendedorModal
        isOpen={asignarOpen}
        onClose={() => setAsignarOpen(false)}
        onSave={handleAsignarSave}
        prospecto={selectedCliente}
        vendedores={vendedores}
        entidadLabel='Cliente'
      />
    </div>
  );
}

export default ClientesView;
```

- [ ] **Step 5: Verificar**

Run: `npm run build`
Expected: compila sin errores (confirma que nada quedó importando `ClienteResumenModal`).

Run: `npx eslint src/views/crm/clientes/clientes/ClientesView.jsx src/components/crm/clientes/index.js`
Expected: sin errores nuevos.

Verificación manual (Browser pane, con el usuario autenticado — el login lo hace el usuario, no el controlador):
- Abrir Clientes: header con degradado de marca, franja de KPIs, lista+panel.
- Seleccionar un cliente: tabs Info/Resumen/Actividades/Contactos, cabecera con badge de estatus en degradado y botones Editar/Asignar vendedor/Eliminar.
- Tab Resumen: métricas + oportunidades/actividades recientes cargan correctamente.
- Botón "Asignar vendedor": abre el modal genérico, guarda, refresca.
- Redimensionar a mobile: slide-over de pantalla completa funciona igual que en Prospectos.
- Dark mode: revisar franja de KPIs, badges y tabs.

- [ ] **Step 6: Commit**

```bash
git add src/views/crm/clientes/clientes/ClientesView.jsx src/components/crm/clientes/index.js
git rm src/components/crm/clientes/ClienteResumenModal.jsx
git commit -m "feat(crm): ensamblar ClientesView con layout lista+panel y retirar ClienteResumenModal"
```

---

### Task 9: Rediseñar `ProspectoFormModal.jsx` (retroactivo — tarjetas)

**Files:**
- Modify: `src/components/crm/prospectos/ProspectoFormModal.jsx` (reescritura completa)

**Interfaces:**
- Sin cambios de props ni de contrato con el backend: `{ isOpen, onClose, onSave, prospecto, vendedores, regiones, zonasFiltradas, bodegasFiltradas }`. Mismos 16 campos, misma validación (`nombre` requerido, formato email, formato RFC), mismo payload enviado a `onSave`.
- Este modal se abre directamente desde `ProspectosView` (no anidado dentro de otro modal transformado) — no necesita el fix de `createPortal` que sí llevan `ActividadFormModal`/`ContactoFormModal`.

Decisión de layout (del spec): tarjetas, no wizard — con la mayoría de los campos opcionales y un caso de uso común de captura rápida, un wizard multi-paso añadiría fricción al caso más frecuente y complicaría la edición. 3 tarjetas: "Datos generales" y "Clasificación y territorio" siempre visibles; "Dirección y notas" colapsable (colapsada por default al crear, expandida automáticamente al editar si el prospecto ya tiene algún dato de dirección cargado).

- [ ] **Step 1: Reemplazar el contenido completo del archivo**

```jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Phone,
  Building2,
  FileText,
  MapPin,
  Loader2,
  StickyNote,
  Tag,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

/**
 * ProspectoFormModal
 * Modal de alta/edición de prospecto, reorganizado en tarjetas (no
 * wizard): con 16 campos y solo "nombre" obligatorio, un wizard
 * multi-paso añadiría fricción al caso de uso más común (captura rápida
 * de nombre+teléfono) y complicaría la edición. Ver spec
 * 2026-08-13-crm-clientes-y-modales-redesign-design.md.
 *
 * - Header y botón de submit con degradado de marca (crm-start → crm-end).
 * - Tarjetas "Datos generales" y "Clasificación y territorio": siempre
 *   visibles.
 * - Tarjeta "Dirección y notas": colapsable — colapsada por default al
 *   crear (la dirección casi nunca se conoce en el primer contacto),
 *   expandida automáticamente al editar si el prospecto ya tiene algún
 *   dato de dirección cargado.
 * - Mismos campos, mismas validaciones y mismo contrato con el backend
 *   que la versión anterior — solo cambia la organización visual.
 */
export const ProspectoFormModal = ({
  isOpen,
  onClose,
  onSave,
  prospecto,
  vendedores = [],
  regiones = [],
  zonasFiltradas = () => [],
  bodegasFiltradas = () => [],
}) => {
  const initial = {
    nombre: "",
    email: "",
    telefono: "",
    empresa: "",
    rfc: "",
    origen: "web",
    estatus: "nuevo",
    vendedor_id: "",
    region_id: "",
    zona_id: "",
    bodega_id: "",
    direccion: "",
    ciudad: "",
    estado: "",
    codigo_postal: "",
    notas: "",
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [direccionAbierta, setDireccionAbierta] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (prospecto) {
      setFormulario({
        nombre: prospecto.nombre || "",
        email: prospecto.email || "",
        telefono: prospecto.telefono || "",
        empresa: prospecto.empresa || "",
        rfc: prospecto.rfc || "",
        origen: prospecto.origen || "web",
        estatus: prospecto.estatus || "nuevo",
        vendedor_id: prospecto.vendedor_id || "",
        region_id: prospecto.region_id || "",
        zona_id: prospecto.zona_id || "",
        bodega_id: prospecto.bodega_id || "",
        direccion: prospecto.direccion || "",
        ciudad: prospecto.ciudad || "",
        estado: prospecto.estado || "",
        codigo_postal: prospecto.codigo_postal || "",
        notas: prospecto.notas || "",
      });
      setDireccionAbierta(
        Boolean(
          prospecto.direccion ||
            prospecto.ciudad ||
            prospecto.estado ||
            prospecto.codigo_postal,
        ),
      );
    } else {
      setFormulario(initial);
      setDireccionAbierta(false);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, prospecto]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "region_id") {
        next.zona_id = "";
        next.bodega_id = "";
      }
      if (name === "zona_id") {
        next.bodega_id = "";
      }
      if (name === "rfc") next.rfc = value.toUpperCase();
      return next;
    });
    if (errores[name]) {
      setErrores((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    if (!formulario.nombre?.trim()) {
      nuevosErrores.nombre = "El nombre es requerido";
    }
    if (
      formulario.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email)
    ) {
      nuevosErrores.email = "Email inválido";
    }
    if (
      formulario.rfc &&
      !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{0,3}$/i.test(formulario.rfc)
    ) {
      nuevosErrores.rfc = "RFC inválido";
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;
    setGuardando(true);
    try {
      const payload = Object.entries(formulario).reduce((acc, [k, v]) => {
        acc[k] = v === "" ? null : v;
        return acc;
      }, {});
      await onSave(payload);
      onClose();
    } catch (err) {
      console.error("[ProspectoFormModal] onSave error:", err);
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    setErrores({});
    onClose();
  };

  if (!isOpen) return null;

  const origenes = [
    { value: "web", label: "Sitio web" },
    { value: "referido", label: "Referido" },
    { value: "llamada", label: "Llamada" },
    { value: "correo", label: "Correo" },
    { value: "evento", label: "Evento" },
    { value: "otro", label: "Otro" },
  ];

  const estatusList = [
    { value: "nuevo", label: "Nuevo" },
    { value: "contactado", label: "Contactado" },
    { value: "en_seguimiento", label: "En seguimiento" },
    { value: "calificado", label: "Calificado" },
    { value: "descartado", label: "Descartado" },
  ];

  const errClass = (field) =>
    errores[field]
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600";

  const zonas = zonasFiltradas(formulario.region_id);
  const bodegas = bodegasFiltradas(formulario.zona_id);

  const tieneDatosDireccion = Boolean(
    formulario.direccion ||
      formulario.ciudad ||
      formulario.estado ||
      formulario.codigo_postal ||
      formulario.notas,
  );

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-start to-crm-end'>
            <h2 className='text-2xl font-bold text-white'>
              {prospecto ? "Editar Prospecto" : "Nuevo Prospecto"}
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors text-white/90 hover:text-white'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <div className='p-6 overflow-y-auto flex-1 space-y-5'>
            <form
              id='prospecto-form'
              onSubmit={handleSubmit}
              className='space-y-5'
            >
              {/* Tarjeta: Datos generales */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
                <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <User className='w-4 h-4 text-crm-start dark:text-crm-end' />
                  Datos generales
                </h3>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Nombre <span className='text-red-500'>*</span>
                  </label>
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                      <User className='w-5 h-5 text-gray-400' />
                    </div>
                    <input
                      name='nombre'
                      type='text'
                      autoFocus
                      value={formulario.nombre}
                      onChange={handleChange}
                      placeholder='Nombre completo'
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("nombre")}`}
                    />
                  </div>
                  {errores.nombre && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.nombre}
                    </p>
                  )}
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Email
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Mail className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='email'
                        type='email'
                        value={formulario.email}
                        onChange={handleChange}
                        placeholder='correo@empresa.com'
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("email")}`}
                      />
                    </div>
                    {errores.email && (
                      <p className='mt-1.5 text-sm text-red-500'>
                        {errores.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Teléfono
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Phone className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='telefono'
                        type='text'
                        value={formulario.telefono}
                        onChange={handleChange}
                        placeholder='Ej: 55 1234 5678'
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Empresa
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Building2 className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='empresa'
                        type='text'
                        value={formulario.empresa}
                        onChange={handleChange}
                        placeholder='Razón social'
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      RFC
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <FileText className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='rfc'
                        type='text'
                        maxLength={13}
                        value={formulario.rfc}
                        onChange={handleChange}
                        placeholder='XAXX010101000'
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white uppercase ${errClass("rfc")}`}
                      />
                    </div>
                    {errores.rfc && (
                      <p className='mt-1.5 text-sm text-red-500'>{errores.rfc}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Tarjeta: Clasificación y territorio */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
                <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Tag className='w-4 h-4 text-crm-start dark:text-crm-end' />
                  Clasificación y territorio
                </h3>

                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Origen
                    </label>
                    <select
                      name='origen'
                      value={formulario.origen}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      {origenes.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Estatus
                    </label>
                    <select
                      name='estatus'
                      value={formulario.estatus}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      {estatusList.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Vendedor
                    </label>
                    <select
                      name='vendedor_id'
                      value={formulario.vendedor_id ?? ""}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      <option value=''>— Sin asignar —</option>
                      {vendedores.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.nombre || v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <h4 className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2'>
                    <MapPin className='w-3.5 h-3.5' />
                    Territorio comercial
                  </h4>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <select
                      name='region_id'
                      value={formulario.region_id ?? ""}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      <option value=''>— Región —</option>
                      {regiones.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nombre || r.name}
                        </option>
                      ))}
                    </select>
                    <select
                      name='zona_id'
                      value={formulario.zona_id ?? ""}
                      onChange={handleChange}
                      disabled={!formulario.region_id}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      <option value=''>— Zona —</option>
                      {zonas.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.nombre || z.name}
                        </option>
                      ))}
                    </select>
                    <select
                      name='bodega_id'
                      value={formulario.bodega_id ?? ""}
                      onChange={handleChange}
                      disabled={!formulario.zona_id}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      <option value=''>— Bodega —</option>
                      {bodegas.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nombre || b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Tarjeta colapsable: Dirección y notas */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
                <button
                  type='button'
                  onClick={() => setDireccionAbierta((prev) => !prev)}
                  className='w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
                >
                  <span className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <MapPin className='w-4 h-4 text-crm-start dark:text-crm-end' />
                    Dirección y notas
                    {!direccionAbierta && tieneDatosDireccion && (
                      <span className='inline-flex w-2 h-2 rounded-full bg-crm-start' />
                    )}
                  </span>
                  {direccionAbierta ? (
                    <ChevronUp className='w-4 h-4 text-gray-400' />
                  ) : (
                    <ChevronDown className='w-4 h-4 text-gray-400' />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {direccionAbierta && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='px-5 pb-5 space-y-4'>
                        <input
                          name='direccion'
                          type='text'
                          value={formulario.direccion}
                          onChange={handleChange}
                          placeholder='Calle y número'
                          className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                        />
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                          <input
                            name='ciudad'
                            type='text'
                            value={formulario.ciudad}
                            onChange={handleChange}
                            placeholder='Ciudad'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
                          <input
                            name='estado'
                            type='text'
                            value={formulario.estado}
                            onChange={handleChange}
                            placeholder='Estado'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
                          <input
                            name='codigo_postal'
                            type='text'
                            maxLength={5}
                            value={formulario.codigo_postal}
                            onChange={handleChange}
                            placeholder='C.P.'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
                        </div>
                        <div>
                          <label className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                            <StickyNote className='w-4 h-4 text-gray-400' />
                            Notas
                          </label>
                          <textarea
                            name='notas'
                            rows={3}
                            value={formulario.notas}
                            onChange={handleChange}
                            placeholder='Observaciones internas...'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={handleClose}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              form='prospecto-form'
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-start to-crm-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-start/20 hover:shadow-xl hover:shadow-crm-start/30'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : prospecto ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProspectoFormModal;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/prospectos/ProspectoFormModal.jsx`
Expected: sin errores.

Verificación manual (Browser pane): abrir "Nuevo Prospecto" — tarjeta "Dirección y notas" debe verse colapsada. Editar un prospecto con dirección ya cargada — debe verse expandida automáticamente. Guardar en ambos casos y confirmar que el payload sigue llegando completo (mismos 16 campos).

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/prospectos/ProspectoFormModal.jsx
git commit -m "feat(crm): rediseñar ProspectoFormModal en tarjetas con color de marca"
```

---

### Task 10: Rediseñar `ClienteFormModal.jsx` (tarjeta única)

**Files:**
- Modify: `src/components/crm/clientes/ClienteFormModal.jsx` (reescritura completa)

**Interfaces:**
- Sin cambios de props ni de contrato con el backend: `{ isOpen, onClose, onSave, cliente, vendedores, regiones }`. Mismos 8 campos, misma validación, mismo payload.

Decisión de layout (del spec): una sola tarjeta, sin secciones — con 8 campos el formulario ya cabe en un solo vistazo; dividirlo sería ruido visual desproporcionado.

- [ ] **Step 1: Reemplazar el contenido completo del archivo**

```jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Phone,
  FileText,
  UserCheck,
  MapPin,
  StickyNote,
  Loader2,
} from "lucide-react";

/**
 * ClienteFormModal
 * Modal de alta/edición de cliente. Con solo 8 campos, una sola tarjeta
 * es suficiente — dividirlo en secciones sería ruido visual
 * desproporcionado al contenido (ver spec
 * 2026-08-13-crm-clientes-y-modales-redesign-design.md). Header y botón
 * de submit con degradado de marca (crm-start → crm-end); mismos campos
 * y validaciones que la versión anterior.
 */
export const ClienteFormModal = ({
  isOpen,
  onClose,
  onSave,
  cliente,
  vendedores = [],
  regiones = [],
}) => {
  const initial = {
    nombre: "",
    email: "",
    telefono: "",
    rfc: "",
    estatus: "activo",
    vendedor_id: "",
    region_id: "",
    notas: "",
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (cliente) {
      setFormulario({
        nombre: cliente.nombre || "",
        email: cliente.email || "",
        telefono: cliente.telefono || "",
        rfc: cliente.rfc || "",
        estatus: cliente.estatus || "activo",
        vendedor_id: cliente.vendedor_id || "",
        region_id: cliente.region_id || "",
        notas: cliente.notas || "",
      });
    } else {
      setFormulario(initial);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, cliente]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: name === "rfc" ? value.toUpperCase() : value,
    }));
    if (errores[name]) {
      setErrores((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    if (!formulario.nombre?.trim()) {
      nuevosErrores.nombre = "El nombre es requerido";
    }
    if (
      formulario.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email)
    ) {
      nuevosErrores.email = "Email inválido";
    }
    if (
      formulario.rfc &&
      !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{0,3}$/i.test(formulario.rfc)
    ) {
      nuevosErrores.rfc = "RFC inválido";
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;
    setGuardando(true);
    try {
      const payload = Object.entries(formulario).reduce((acc, [k, v]) => {
        acc[k] = v === "" ? null : v;
        return acc;
      }, {});
      await onSave(payload);
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    setErrores({});
    onClose();
  };

  if (!isOpen) return null;

  const estatusList = [
    { value: "activo", label: "Activo" },
    { value: "inactivo", label: "Inactivo" },
    { value: "suspendido", label: "Suspendido" },
  ];

  const errClass = (field) =>
    errores[field]
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600";

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-start to-crm-end'>
            <h2 className='text-2xl font-bold text-white'>
              {cliente ? "Editar Cliente" : "Nuevo Cliente"}
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors text-white/90 hover:text-white'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <div className='p-6 overflow-y-auto flex-1'>
            <form id='cliente-form' onSubmit={handleSubmit}>
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Nombre <span className='text-red-500'>*</span>
                  </label>
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                      <User className='w-5 h-5 text-gray-400' />
                    </div>
                    <input
                      name='nombre'
                      type='text'
                      autoFocus
                      value={formulario.nombre}
                      onChange={handleChange}
                      placeholder='Razón social o nombre completo'
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("nombre")}`}
                    />
                  </div>
                  {errores.nombre && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.nombre}
                    </p>
                  )}
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Email
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Mail className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='email'
                        type='email'
                        value={formulario.email}
                        onChange={handleChange}
                        placeholder='cliente@empresa.com'
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("email")}`}
                      />
                    </div>
                    {errores.email && (
                      <p className='mt-1.5 text-sm text-red-500'>
                        {errores.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Teléfono
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Phone className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='telefono'
                        type='text'
                        value={formulario.telefono}
                        onChange={handleChange}
                        placeholder='Ej: 55 1234 5678'
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      RFC
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <FileText className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='rfc'
                        type='text'
                        maxLength={13}
                        value={formulario.rfc}
                        onChange={handleChange}
                        placeholder='XAXX010101000'
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white uppercase ${errClass("rfc")}`}
                      />
                    </div>
                    {errores.rfc && (
                      <p className='mt-1.5 text-sm text-red-500'>{errores.rfc}</p>
                    )}
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Estatus
                    </label>
                    <select
                      name='estatus'
                      value={formulario.estatus}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      {estatusList.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Vendedor
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <UserCheck className='w-5 h-5 text-gray-400' />
                      </div>
                      <select
                        name='vendedor_id'
                        value={formulario.vendedor_id ?? ""}
                        onChange={handleChange}
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      >
                        <option value=''>— Sin asignar —</option>
                        {vendedores.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.nombre || v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Región
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <MapPin className='w-5 h-5 text-gray-400' />
                      </div>
                      <select
                        name='region_id'
                        value={formulario.region_id ?? ""}
                        onChange={handleChange}
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      >
                        <option value=''>— Ninguna —</option>
                        {regiones.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.nombre || r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    <StickyNote className='w-4 h-4 text-gray-400' />
                    Notas
                  </label>
                  <textarea
                    name='notas'
                    rows={3}
                    value={formulario.notas}
                    onChange={handleChange}
                    placeholder='Observaciones internas...'
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={handleClose}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              form='cliente-form'
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-start to-crm-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-start/20 hover:shadow-xl hover:shadow-crm-start/30'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : cliente ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ClienteFormModal;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/clientes/ClienteFormModal.jsx`
Expected: sin errores.

Verificación manual (Browser pane): abrir "Nuevo Cliente" y "Editar" un cliente existente — header y botón "Crear"/"Actualizar" con degradado de marca, mismos 8 campos, misma validación (probar nombre vacío, email inválido, RFC inválido).

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/clientes/ClienteFormModal.jsx
git commit -m "feat(crm): rediseñar ClienteFormModal en tarjeta única con color de marca"
```

---

## Self-Review

**1. Cobertura del spec:**
- §1 (layout Clientes, KPIs, tabs del panel, acciones de cabecera, cierre del hueco de "Asignar vendedor") → Tasks 3, 4, 7, 8.
- §2 (componentes y arquitectura de archivos, generalización de `CrmKpiStrip`, `estatus.js` propio de Cliente) → Tasks 1, 2, 4, 5, 6, 7, 8.
- §3 (rediseño de `ProspectoFormModal`, tarjetas colapsables) → Task 9.
- §4 (rediseño de `ClienteFormModal`, tarjeta única) → Task 10.
- §5 (manejo de errores/estados) → cubierto por reutilización directa de `useAlert`/`useConfirm` y de los estados de error+retry ya construidos en `ActividadTimelineList`/`ContactosList`; el estado vacío "Selecciona un cliente" del panel completo queda en `ClienteDetallePanel` (Task 7).
- §6 (verificación) → cada tarea incluye `npm run build` + `npx eslint` + pasos de verificación manual en el Browser pane.
- "Fuera de alcance" del spec (Empresas Externas, Actividades feed, Catálogos, indicador "originado de prospecto", cascarón de modal compartido, `ContactoFormModal`/`ActividadFormModal`/`AsignarVendedorModal`) → ninguna tarea de este plan los toca. Confirmado.

**2. Placeholder scan:** sin "TBD"/"TODO" ni pasos sin código real — cada Step de código trae el archivo completo verbatim.

**3. Consistencia de tipos/firmas:**
- `useClienteKpis(clientes) → { activos, nuevosMes, suspendidos, sinVendedor }` (Task 3) — mismas 4 claves consumidas en `ClientesKpiHeader` (Task 4).
- `ClienteListaCompacta({ clientes, selectedId, onSelect, loading, error, hasActiveFilters, onRetry, onCreate, pagination, onPageChange })` (Task 5) — coincide exactamente con la invocación en `ClientesView` (Task 8).
- `ClienteDetallePanel({ cliente, vendedores, regiones, fetchResumen, onEdit, onAsignarVendedor, onDelete, onClose })` (Task 7) — coincide con ambas invocaciones (desktop y slide-over mobile) en `ClientesView` (Task 8), incluyendo el paso de `fetchResumen`.
- `ClienteResumenContent({ cliente, fetchResumen, activo })` (Task 6) — coincide con su uso dentro de la tab "Resumen" de `ClienteDetallePanel` (Task 7).
- `ESTATUS_COLORS`/`ESTATUS_LABELS` de `clientes/estatus.js` (Task 2) — mismas claves (`activo`/`inactivo`/`suspendido`) consumidas en `ClienteListaCompacta` (Task 5), `ClienteDetallePanel` (Task 7) y el filtro de `ClientesView` (Task 8).
- `CrmKpiStrip({ tarjetas })` (Task 1) — misma forma de `tarjetas` (`{ label, valor, icon }`) usada tanto por `ProspectosKpiHeader` (Task 1) como por `ClientesKpiHeader` (Task 4).

Sin gaps ni inconsistencias encontradas.

---

## Execution Handoff

Plan completo y guardado en `docs/superpowers/plans/2026-08-13-crm-clientes-y-modales-redesign.md`. Dos opciones de ejecución:

**1. Subagent-Driven (recomendado)** — despliego un subagente fresco por tarea, con revisión entre tareas e iteración rápida.

**2. Ejecución en esta sesión** — ejecuto las tareas en bloque en esta misma conversación, con checkpoints para revisión.

¿Cuál prefieres?

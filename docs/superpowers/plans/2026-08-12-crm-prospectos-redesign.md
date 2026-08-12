# Rediseño UX/UI — CRM · Prospectos (piloto) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar la tabla genérica de `ProspectosView` por un layout lista+panel lateral con identidad visual propia del CRM (gradiente `#1A6BFF → #00D4FF`), validado con mockups y aprobado por el usuario.

**Architecture:** Se extrae el contenido de `ActividadesTimelineModal` y `ContactosModal` a componentes reutilizables sin chrome de modal (`ActividadTimelineList`, `ContactosList`), que pasan a alimentar tanto los modales existentes (sin cambio de comportamiento para Clientes, fuera de alcance) como las tabs del nuevo `ProspectoDetallePanel`. `ProspectosView` pasa de "tabla + 4 modales" a "header + KPIs + lista compacta + panel de detalle con tabs", con slide-over de pantalla completa en mobile.

**Tech Stack:** React 19, Tailwind CSS v4 (tokens `@theme`), Framer Motion, lucide-react. Sin test runner (confirmado en `package.json`) — verificación vía `npm run build` + `npx eslint` + revisión manual en el Browser pane.

**Spec:** [docs/superpowers/specs/2026-08-12-crm-prospectos-redesign-design.md](../specs/2026-08-12-crm-prospectos-redesign-design.md)

## Global Constraints

- Dark mode completo: cada color nuevo lleva su variante `dark:`.
- Usar `useAlert()` / `useConfirm()` — nunca `alert()` / `window.confirm()`.
- Tailwind v4: `bg-linear-to-r` (no `bg-gradient-to-r`).
- Iconos de `lucide-react` únicamente, nunca emojis.
- Keys estables (`item.id`) en toda lista.
- El acento de marca del CRM (`#1A6BFF → #00D4FF`, tokens `crm-start`/`crm-end`) se usa SOLO en: header de página, botón primario, tab activo, badge de estatus dentro del panel de detalle. El resto de la superficie se queda en la paleta neutra de Sentinel (`gray-50/900`, `gray-200/700`, etc.).
- Alcance: ÚNICAMENTE `ProspectosView` y las 2 extracciones compartidas (`ActividadTimelineList`, `ContactosList`). Ninguna otra vista del CRM se toca en este plan.
- Sin test runner configurado — cada tarea se verifica con `npm run build`, `npx eslint <archivos tocados>`, y (donde aplique) revisión manual en el navegador.

---

## Task 1: Tokens de marca del CRM + constantes de estatus compartidas

**Files:**
- Modify: `src/index.css`
- Create: `src/components/crm/prospectos/estatus.js`

**Interfaces:**
- Produces: tokens Tailwind `crm-start` / `crm-end` (usables como `bg-crm-start`, `text-crm-end`, `from-crm-start`, `to-crm-end`, `border-crm-start`, `shadow-crm-start/25`, etc. en cualquier archivo del proyecto). Produces: `ESTATUS_COLORS: Record<string,string>`, `ESTATUS_LABELS: Record<string,string>` desde `./estatus`.

- [ ] **Step 1: Agregar los tokens de color al `@theme` de Tailwind**

Abre `src/index.css` y agrega el bloque `@theme` justo después del `@import`:

```css
@import "tailwindcss";

/* Acento de marca del CRM Comercial — ver docs/superpowers/specs/2026-08-12-crm-prospectos-redesign-design.md */
@theme {
  --color-crm-start: #1a6bff;
  --color-crm-end: #00d4ff;
}

/* Dark mode via class selector */
@custom-variant dark (&:where(.dark, .dark *));
```

- [ ] **Step 2: Crear las constantes de estatus compartidas**

Crea `src/components/crm/prospectos/estatus.js`:

```js
/**
 * Estatus de un prospecto: colores de badge y etiquetas legibles.
 * Compartido entre ProspectoListaCompacta y ProspectoDetallePanel para no
 * duplicar el mapeo en dos archivos (antes vivía solo dentro de
 * ProspectosView.jsx).
 */
export const ESTATUS_COLORS = {
  nuevo: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  contactado:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  en_seguimiento:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  calificado:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  descartado: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

export const ESTATUS_LABELS = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  en_seguimiento: "En seguimiento",
  calificado: "Calificado",
  descartado: "Descartado",
};

export default ESTATUS_LABELS;
```

- [ ] **Step 3: Verificar**

Run: `npm run build`
Expected: compila sin errores (nada importa `estatus.js` todavía, pero el `@theme` nuevo no debe romper el build de CSS).

Run: `npx eslint src/components/crm/prospectos/estatus.js`
Expected: sin errores.

- [ ] **Step 4: Commit**

```bash
git add src/index.css src/components/crm/prospectos/estatus.js
git commit -m "feat(crm): tokens de marca crm-start/crm-end + constantes de estatus compartidas

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 2: Extraer `ActividadTimelineList` de `ActividadesTimelineModal`

**Files:**
- Create: `src/components/crm/actividades/ActividadTimelineList.jsx`
- Modify (reescritura completa): `src/components/crm/actividades/ActividadesTimelineModal.jsx`
- Modify: `src/components/crm/actividades/index.js`

**Interfaces:**
- Consumes: `useActividades({entidad_tipo, entidad_id})` de `src/hooks/crm/actividades/useActividades.js` (ya existente, expone `{ actividades, loading, error, fetchActividades, createActividad, updateActividad, deleteActividad }`). Consumes: `ActividadFormModal`, `TIPOS_ACTIVIDAD` de `./ActividadFormModal` (ya existente, sin cambios).
- Produces: `ActividadTimelineList({ entidadTipo: string, entidadId: number, entidadNombre?: string, activo?: boolean })` — componente con nombre exportado, sin chrome de modal. `activo` (default `true`) controla cuándo se dispara el fetch — lo usa tanto el modal (`activo={isOpen}`) como la tab del panel (`activo={tabActiva === 'actividades'}`) en la Task 7.

- [ ] **Step 1: Crear `ActividadTimelineList.jsx`**

```jsx
import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Activity,
  Edit,
  Trash2,
  Clock,
  UserCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useActividades } from "../../../hooks/crm/actividades/useActividades";
import { useCrmCatalogos } from "../../../hooks/crm/useCrmCatalogos";
import { useAlert } from "../../../contexts/AlertContext";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { ActividadFormModal, TIPOS_ACTIVIDAD } from "./ActividadFormModal";

const TIPO_MAP = TIPOS_ACTIVIDAD.reduce((acc, t) => {
  acc[t.value] = t;
  return acc;
}, {});

const COLOR_CLASSES = {
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
  emerald:
    "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
  indigo:
    "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300",
  amber: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
  purple:
    "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300",
  gray: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

const formatFecha = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// "hace 2 días", "hace 5 minutos", "justo ahora"... sin dependencias externas.
const UNIDADES_RELATIVAS = [
  { limite: 60, divisor: 1, singular: "segundo", plural: "segundos" },
  { limite: 3600, divisor: 60, singular: "minuto", plural: "minutos" },
  { limite: 86400, divisor: 3600, singular: "hora", plural: "horas" },
  { limite: 604800, divisor: 86400, singular: "día", plural: "días" },
  { limite: 2629800, divisor: 604800, singular: "semana", plural: "semanas" },
  { limite: 31557600, divisor: 2629800, singular: "mes", plural: "meses" },
  { limite: Infinity, divisor: 31557600, singular: "año", plural: "años" },
];

const formatFechaRelativa = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";

  const diffMs = Date.now() - d.getTime();
  const diffSegundos = Math.round(diffMs / 1000);

  if (diffSegundos < 10) return "justo ahora";
  if (diffSegundos < 0) return "en un momento";

  const unidad = UNIDADES_RELATIVAS.find((u) => diffSegundos < u.limite);
  const cantidad = Math.floor(diffSegundos / unidad.divisor);
  const etiqueta = cantidad === 1 ? unidad.singular : unidad.plural;
  return `hace ${cantidad} ${etiqueta}`;
};

const LONGITUD_TRUNCADA = 160;

const ActividadTimelineItem = ({ actividad: a, onEdit, onDelete }) => {
  const [expandido, setExpandido] = useState(false);

  const tipo = TIPO_MAP[a.tipo] || TIPO_MAP.nota;
  const Icon = tipo.icon;
  const colorCls = COLOR_CLASSES[tipo.color] || COLOR_CLASSES.gray;

  const descripcion = a.descripcion || "";
  const esLarga = descripcion.length > LONGITUD_TRUNCADA;
  const descripcionMostrada =
    esLarga && !expandido
      ? `${descripcion.slice(0, LONGITUD_TRUNCADA).trimEnd()}…`
      : descripcion;

  return (
    <motion.li
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className='mb-6 ml-6 last:mb-0'
    >
      <span
        className={`absolute -left-3.5 flex items-center justify-center w-7 h-7 rounded-full ring-4 ring-white dark:ring-gray-800 ${colorCls}`}
      >
        <Icon className='w-3.5 h-3.5' />
      </span>
      <div className='group rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex-1 min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${colorCls}`}
              >
                {tipo.label}
              </span>
              <time
                className='text-xs text-gray-500 dark:text-gray-400 cursor-default'
                title={formatFecha(a.fecha_actividad)}
              >
                {formatFechaRelativa(a.fecha_actividad)}
              </time>
            </div>
            <p className='text-sm text-gray-900 dark:text-white mt-2 whitespace-pre-wrap wrap-break-word'>
              {descripcionMostrada}
            </p>
            {esLarga && (
              <button
                type='button'
                onClick={() => setExpandido((prev) => !prev)}
                className='text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline mt-1'
              >
                {expandido ? "Ver menos" : "Ver más"}
              </button>
            )}
            {a.resultado && (
              <p className='text-sm text-gray-600 dark:text-gray-300 mt-1.5 pl-3 border-l-2 border-emerald-400'>
                {a.resultado}
              </p>
            )}
            <div className='flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-500 dark:text-gray-400'>
              {a.vendedor?.nombre && (
                <span className='flex items-center gap-1'>
                  <UserCheck className='w-3.5 h-3.5' />
                  {a.vendedor.nombre}
                </span>
              )}
              {a.duracion_minutos != null && (
                <span className='flex items-center gap-1'>
                  <Clock className='w-3.5 h-3.5' />
                  {a.duracion_minutos} min
                </span>
              )}
            </div>
          </div>
          <div className='flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity'>
            <button
              onClick={() => onEdit(a)}
              className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
              title='Editar'
            >
              <Edit className='w-4 h-4' />
            </button>
            <button
              onClick={() => onDelete(a)}
              className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
              title='Eliminar'
            >
              <Trash2 className='w-4 h-4' />
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  );
};

/**
 * ActividadTimelineList
 * Cuerpo reutilizable del timeline de actividades de una entidad
 * (prospecto | cliente | oportunidad | empresa_externa): franja de
 * "N actividades + Nueva actividad", estados de carga/vacío/error, y el
 * timeline en sí. Sin chrome de modal — lo usan tanto
 * ActividadesTimelineModal (dentro de un modal) como ProspectoDetallePanel
 * (dentro de una tab, Task 7).
 *
 * `activo` controla cuándo se dispara el fetch: en un modal es `isOpen`,
 * en una tab de panel es "esta tab está seleccionada ahora mismo" — así
 * el panel puede cargar cada tab bajo demanda en vez de las 3 de un jalón.
 */
export const ActividadTimelineList = ({
  entidadTipo,
  entidadId,
  entidadNombre,
  activo = true,
}) => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const { vendedores } = useCrmCatalogos({
    cargarVendedores: true,
    cargarRegiones: false,
  });

  const {
    actividades,
    loading,
    error,
    fetchActividades,
    createActividad,
    updateActividad,
    deleteActividad,
  } = useActividades({ entidad_tipo: entidadTipo, entidad_id: entidadId });

  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (activo && entidadTipo && entidadId) {
      fetchActividades({ entidad_tipo: entidadTipo, entidad_id: entidadId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, entidadTipo, entidadId]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((a) => {
    setSelected(a);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (a) => {
      const ok = await confirmDelete(
        `la actividad "${a.descripcion?.slice(0, 40)}..."`,
      );
      if (!ok) return;
      try {
        await deleteActividad(a.id);
        alert.success("Actividad eliminada correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar la actividad");
      }
    },
    [confirmDelete, deleteActividad, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateActividad(selected.id, payload);
          alert.success("Actividad actualizada correctamente");
        } else {
          await createActividad(payload);
          alert.success("Actividad registrada correctamente");
        }
        setFormOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar la actividad");
        throw err;
      }
    },
    [selected, updateActividad, createActividad, alert],
  );

  return (
    <>
      <div className='p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {actividades.length} actividad{actividades.length !== 1 && "es"}{" "}
          registrada{actividades.length !== 1 && "s"}
        </p>
        <button
          onClick={handleCreate}
          className='inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 text-sm font-medium'
        >
          <Plus className='w-4 h-4' />
          Nueva actividad
        </button>
      </div>

      {loading ? (
        <div className='flex justify-center py-16'>
          <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
        </div>
      ) : error ? (
        <div className='p-12 text-center'>
          <AlertCircle className='w-12 h-12 text-red-300 dark:text-red-700 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            No se pudieron cargar las actividades
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>{error}</p>
          <button
            onClick={() =>
              fetchActividades({ entidad_tipo: entidadTipo, entidad_id: entidadId })
            }
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium mx-auto'
          >
            <RefreshCw className='w-4 h-4' />
            Reintentar
          </button>
        </div>
      ) : actividades.length === 0 ? (
        <div className='p-12 text-center'>
          <Activity className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            Sin actividades registradas
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
            Registra llamadas, correos, visitas y notas de seguimiento
          </p>
        </div>
      ) : (
        <div className='p-6'>
          <ol className='relative border-l border-gray-200 dark:border-gray-700 ml-3'>
            {actividades.map((a) => (
              <ActividadTimelineItem
                key={a.id}
                actividad={a}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </ol>
        </div>
      )}

      <ActividadFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        actividad={selected}
        entidadTipo={entidadTipo}
        entidadId={entidadId}
        entidadNombre={entidadNombre}
        vendedores={vendedores}
      />
    </>
  );
};

export default ActividadTimelineList;
```

- [ ] **Step 2: Reescribir `ActividadesTimelineModal.jsx` como cascarón delgado**

Reemplaza todo el contenido de `src/components/crm/actividades/ActividadesTimelineModal.jsx` con:

```jsx
import { AnimatePresence, motion } from "framer-motion";
import { X, Activity } from "lucide-react";

import { ActividadTimelineList } from "./ActividadTimelineList";

/**
 * ActividadesTimelineModal
 * Modal con el timeline de actividades de una entidad — cascarón sobre
 * ActividadTimelineList, que trae toda la lógica real (fetch, CRUD, estados).
 */
export const ActividadesTimelineModal = ({
  isOpen,
  onClose,
  entidadTipo,
  entidadId,
  entidadNombre,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
            <div>
              <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
                <Activity className='w-6 h-6 text-blue-600' />
                Actividades
              </h2>
              {entidadNombre && (
                <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                  {entidadNombre}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          <div className='flex-1 overflow-y-auto'>
            <ActividadTimelineList
              entidadTipo={entidadTipo}
              entidadId={entidadId}
              entidadNombre={entidadNombre}
              activo={isOpen}
            />
          </div>

          <div className='flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={onClose}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ActividadesTimelineModal;
```

- [ ] **Step 3: Actualizar el barrel de exports**

Reemplaza `src/components/crm/actividades/index.js` con:

```js
export { ActividadFormModal, TIPOS_ACTIVIDAD } from "./ActividadFormModal";
export { ActividadTimelineList } from "./ActividadTimelineList";
export { ActividadesTimelineModal } from "./ActividadesTimelineModal";
```

- [ ] **Step 4: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/actividades/ActividadTimelineList.jsx src/components/crm/actividades/ActividadesTimelineModal.jsx src/components/crm/actividades/index.js`
Expected: sin errores.

Esta extracción no cambia comportamiento visible todavía (Clientes sigue usando el modal tal cual) — la verificación de esta tarea es que compile limpio; la verificación visual real ocurre en la Task 8 cuando el modal se vuelve a montar dentro del panel.

- [ ] **Step 5: Commit**

```bash
git add src/components/crm/actividades/
git commit -m "refactor(crm): extraer ActividadTimelineList de ActividadesTimelineModal

Separa la lógica del timeline (fetch, CRUD, estados de carga/vacío/error)
del chrome del modal, para poder reutilizarla dentro de una tab del panel
de detalle de Prospectos (Task 7) sin duplicar código. Agrega estado de
error con botón Reintentar, que antes no existía.

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 3: Extraer `ContactosList` de `ContactosModal`

**Files:**
- Create: `src/components/crm/contactos/ContactosList.jsx`
- Modify (reescritura completa): `src/components/crm/contactos/ContactosModal.jsx`
- Modify: `src/components/crm/contactos/index.js`

**Interfaces:**
- Consumes: `useContactos({entidad_tipo, entidad_id})` de `src/hooks/crm/contactos/useContactos.js` (ya existente, expone `{ contactos, loading, error, fetchContactos, createContacto, updateContacto, deleteContacto }`). Consumes: `ContactoFormModal` de `./ContactoFormModal` (ya existente, sin cambios).
- Produces: `ContactosList({ entidadTipo: string, entidadId: number, entidadNombre?: string, activo?: boolean })` — mismo patrón que `ActividadTimelineList` de la Task 2.

- [ ] **Step 1: Crear `ContactosList.jsx`**

```jsx
import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Users2,
  Mail,
  Phone,
  Star,
  Edit,
  Trash2,
  Briefcase,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useContactos } from "../../../hooks/crm/contactos/useContactos";
import { useAlert } from "../../../contexts/AlertContext";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { ContactoFormModal } from "./ContactoFormModal";

/**
 * ContactosList
 * Cuerpo reutilizable de la lista de contactos de una entidad
 * (prospecto | cliente | empresa_externa): franja de "N contactos + Nuevo
 * contacto", estados de carga/vacío/error, y la lista en sí. Sin chrome de
 * modal — lo usan tanto ContactosModal (dentro de un modal) como
 * ProspectoDetallePanel (dentro de una tab, Task 7).
 */
export const ContactosList = ({
  entidadTipo,
  entidadId,
  entidadNombre,
  activo = true,
}) => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const {
    contactos,
    loading,
    error,
    fetchContactos,
    createContacto,
    updateContacto,
    deleteContacto,
  } = useContactos({ entidad_tipo: entidadTipo, entidad_id: entidadId });

  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (activo && entidadTipo && entidadId) {
      fetchContactos({ entidad_tipo: entidadTipo, entidad_id: entidadId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, entidadTipo, entidadId]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((c) => {
    setSelected(c);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (c) => {
      const ok = await confirmDelete(c.nombre);
      if (!ok) return;
      try {
        await deleteContacto(c.id);
        alert.success("Contacto eliminado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar el contacto");
      }
    },
    [confirmDelete, deleteContacto, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateContacto(selected.id, payload);
          alert.success("Contacto actualizado correctamente");
        } else {
          await createContacto(payload);
          alert.success("Contacto creado correctamente");
        }
        setFormOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar el contacto");
        throw err;
      }
    },
    [selected, updateContacto, createContacto, alert],
  );

  return (
    <>
      <div className='p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {contactos.length} contacto{contactos.length !== 1 && "s"} registrado
          {contactos.length !== 1 && "s"}
        </p>
        <button
          onClick={handleCreate}
          className='inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 text-sm font-medium'
        >
          <Plus className='w-4 h-4' />
          Nuevo contacto
        </button>
      </div>

      {loading ? (
        <div className='flex justify-center py-16'>
          <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
        </div>
      ) : error ? (
        <div className='p-12 text-center'>
          <AlertCircle className='w-12 h-12 text-red-300 dark:text-red-700 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            No se pudieron cargar los contactos
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>{error}</p>
          <button
            onClick={() =>
              fetchContactos({ entidad_tipo: entidadTipo, entidad_id: entidadId })
            }
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium mx-auto'
          >
            <RefreshCw className='w-4 h-4' />
            Reintentar
          </button>
        </div>
      ) : contactos.length === 0 ? (
        <div className='p-12 text-center'>
          <Users2 className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            Sin contactos registrados
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
            Agrega al menos uno para gestionar la relación comercial
          </p>
        </div>
      ) : (
        <ul className='divide-y divide-gray-100 dark:divide-gray-700/50'>
          {contactos.map((c) => (
            <motion.li
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
            >
              <div className='flex items-start justify-between gap-4'>
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2'>
                    <p className='font-medium text-gray-900 dark:text-white'>
                      {c.nombre}
                    </p>
                    {c.es_principal && (
                      <span className='inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'>
                        <Star className='w-3 h-3' />
                        Principal
                      </span>
                    )}
                  </div>
                  {c.cargo && (
                    <p className='text-sm text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1.5'>
                      <Briefcase className='w-3.5 h-3.5 text-gray-400' />
                      {c.cargo}
                    </p>
                  )}
                  <div className='flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm'>
                    {c.email && (
                      <a
                        href={`mailto:${c.email}`}
                        className='flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline'
                      >
                        <Mail className='w-3.5 h-3.5' />
                        {c.email}
                      </a>
                    )}
                    {c.telefono && (
                      <span className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                        <Phone className='w-3.5 h-3.5' />
                        {c.telefono}
                      </span>
                    )}
                  </div>
                </div>
                <div className='flex gap-1 shrink-0'>
                  <button
                    onClick={() => handleEdit(c)}
                    className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                    title='Editar'
                  >
                    <Edit className='w-4 h-4' />
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                    title='Eliminar'
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <ContactoFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        contacto={selected}
        entidadTipo={entidadTipo}
        entidadId={entidadId}
        entidadNombre={entidadNombre}
      />
    </>
  );
};

export default ContactosList;
```

- [ ] **Step 2: Reescribir `ContactosModal.jsx` como cascarón delgado**

Reemplaza todo el contenido de `src/components/crm/contactos/ContactosModal.jsx` con:

```jsx
import { AnimatePresence, motion } from "framer-motion";
import { X, Users2 } from "lucide-react";

import { ContactosList } from "./ContactosList";

/**
 * ContactosModal
 * Modal con la lista de contactos de una entidad — cascarón sobre
 * ContactosList, que trae toda la lógica real (fetch, CRUD, estados).
 */
export const ContactosModal = ({
  isOpen,
  onClose,
  entidadTipo,
  entidadId,
  entidadNombre,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
            <div>
              <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
                <Users2 className='w-6 h-6 text-blue-600' />
                Contactos
              </h2>
              {entidadNombre && (
                <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                  {entidadNombre}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          <div className='flex-1 overflow-y-auto'>
            <ContactosList
              entidadTipo={entidadTipo}
              entidadId={entidadId}
              entidadNombre={entidadNombre}
              activo={isOpen}
            />
          </div>

          <div className='flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={onClose}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ContactosModal;
```

- [ ] **Step 3: Actualizar el barrel de exports**

Reemplaza `src/components/crm/contactos/index.js` con:

```js
export { ContactoFormModal } from "./ContactoFormModal";
export { ContactosList } from "./ContactosList";
export { ContactosModal } from "./ContactosModal";
```

- [ ] **Step 4: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/contactos/ContactosList.jsx src/components/crm/contactos/ContactosModal.jsx src/components/crm/contactos/index.js`
Expected: sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/components/crm/contactos/
git commit -m "refactor(crm): extraer ContactosList de ContactosModal

Mismo patrón que ActividadTimelineList (Task 2): separa la lógica de la
lista del chrome del modal para reutilizarla en una tab del panel de
detalle de Prospectos. Agrega estado de error con botón Reintentar.

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 4: Hook `useProspectoKpis`

**Files:**
- Create: `src/hooks/crm/prospectos/useProspectoKpis.js`

**Interfaces:**
- Consumes: array de prospectos tal como lo devuelve `useProspectos()` (cada uno con `estatus: string`, `created_at: string`).
- Produces: `useProspectoKpis(prospectos: Array): { activos: number, nuevosSemana: number, tasaConversion: number, sinContactar: number }` — usado por `ProspectosKpiHeader` (Task 5) y `ProspectosView` (Task 8).

- [ ] **Step 1: Crear el hook**

```js
import { useMemo } from "react";

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * useProspectoKpis
 * Deriva 4 indicadores de cabecera a partir de la lista de prospectos ya
 * cargada por useProspectos() — sin pegarle a ningún endpoint nuevo.
 *
 * No existe todavía un endpoint real de conversión histórica (llega con
 * GET /crm/dashboard/conversion-prospectos en la Entrega 5) — mientras
 * tanto, tasaConversion es una aproximación sobre el propio dataset:
 * % de prospectos cargados que están en estatus "calificado".
 */
export const useProspectoKpis = (prospectos) => {
  return useMemo(() => {
    const total = prospectos.length;
    const descartados = prospectos.filter(
      (p) => p.estatus === "descartado",
    ).length;
    const convertidos = prospectos.filter(
      (p) => p.estatus === "calificado",
    ).length;
    const activos = total - descartados;
    const nuevosSemana = prospectos.filter((p) => {
      if (!p.created_at) return false;
      const creado = new Date(p.created_at).getTime();
      return !isNaN(creado) && Date.now() - creado <= SIETE_DIAS_MS;
    }).length;
    const sinContactar = prospectos.filter((p) => p.estatus === "nuevo").length;
    const tasaConversion = total > 0 ? Math.round((convertidos / total) * 100) : 0;

    return { activos, nuevosSemana, tasaConversion, sinContactar };
  }, [prospectos]);
};

export default useProspectoKpis;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/hooks/crm/prospectos/useProspectoKpis.js`
Expected: sin errores.

Nada consume este hook todavía — la verificación funcional real (que los 4 números mostrados coincidan con un conteo manual sobre datos reales) ocurre en la Task 8, una vez montado en `ProspectosView`.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/crm/prospectos/useProspectoKpis.js
git commit -m "feat(crm): hook useProspectoKpis para la franja de KPIs de Prospectos

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 5: Componente `ProspectosKpiHeader`

**Files:**
- Create: `src/components/crm/prospectos/ProspectosKpiHeader.jsx`

**Interfaces:**
- Consumes: `{ activos, nuevosSemana, tasaConversion, sinContactar }` (forma exacta que produce `useProspectoKpis` de la Task 4).
- Produces: `ProspectosKpiHeader({ kpis })` — componente presentacional puro, colapsable.

- [ ] **Step 1: Crear el componente**

```jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Users,
  Sparkles,
  TrendingUp,
  UserX,
} from "lucide-react";

/**
 * ProspectosKpiHeader
 * Franja de 4 indicadores del pipeline de prospectos, colapsable.
 */
export const ProspectosKpiHeader = ({ kpis }) => {
  const [colapsado, setColapsado] = useState(false);

  const tarjetas = [
    { label: "Activos", valor: kpis.activos, icon: Users },
    { label: "Nuevos / semana", valor: kpis.nuevosSemana, icon: Sparkles },
    { label: "% Conversión", valor: `${kpis.tasaConversion}%`, icon: TrendingUp },
    { label: "Sin contactar", valor: kpis.sinContactar, icon: UserX },
  ];

  return (
    <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden'>
      <button
        type='button'
        onClick={() => setColapsado((prev) => !prev)}
        className='w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
      >
        Resumen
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

export default ProspectosKpiHeader;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores — si `crm-start`/`crm-end` no existieran como tokens (Task 1 no aplicada), el build igual pasa pero la clase no pintaría color; como Task 1 ya corrió antes, deben renderizar el degradado.

Run: `npx eslint src/components/crm/prospectos/ProspectosKpiHeader.jsx`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/prospectos/ProspectosKpiHeader.jsx
git commit -m "feat(crm): componente ProspectosKpiHeader (franja de KPIs colapsable)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 6: Componente `ProspectoListaCompacta`

**Files:**
- Create: `src/components/crm/prospectos/ProspectoListaCompacta.jsx`

**Interfaces:**
- Consumes: `ESTATUS_COLORS`, `ESTATUS_LABELS` de `./estatus` (Task 1).
- Produces: `ProspectoListaCompacta({ prospectos: Array, selectedId: number|null, onSelect: (prospecto) => void, loading: boolean, pagination: {currentPage, lastPage}, onPageChange: (page:number) => void })` — columna izquierda del layout, consumida por `ProspectosView` (Task 8).

- [ ] **Step 1: Crear el componente**

```jsx
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";

import { ESTATUS_COLORS, ESTATUS_LABELS } from "./estatus";

/**
 * ProspectoListaCompacta
 * Columna izquierda del layout lista+panel: fila seleccionable por
 * prospecto (sin acciones inline — esas viven en ProspectoDetallePanel),
 * con su propia paginación.
 */
export const ProspectoListaCompacta = ({
  prospectos,
  selectedId,
  onSelect,
  loading,
  pagination,
  onPageChange,
}) => {
  if (loading && prospectos.length === 0) {
    return (
      <div className='divide-y divide-gray-100 dark:divide-gray-700/50'>
        {[...Array(6)].map((_, i) => (
          <div key={i} className='flex items-center gap-3 px-4 py-3 animate-pulse'>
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

  if (prospectos.length === 0) {
    return (
      <div className='p-10 text-center'>
        <UserPlus className='w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
        <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
          Sin prospectos
        </p>
        <p className='text-xs text-gray-400 dark:text-gray-500 mt-1'>
          Ajusta los filtros o crea uno nuevo
        </p>
      </div>
    );
  }

  return (
    <div className='flex flex-col h-full'>
      <ul className='flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/50'>
        {prospectos.map((p) => {
          const seleccionado = String(p.id) === String(selectedId);
          return (
            <motion.li key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <button
                type='button'
                onClick={() => onSelect(p)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-l-4 ${
                  seleccionado
                    ? "bg-crm-start/5 dark:bg-crm-start/10 border-crm-start dark:border-crm-end"
                    : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/30"
                }`}
              >
                <div className='w-9 h-9 rounded-full bg-linear-to-br from-crm-start to-crm-end flex items-center justify-center text-white text-sm font-semibold shrink-0'>
                  {p.nombre?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                    {p.nombre}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                    {p.vendedor?.nombre || "Sin vendedor"}
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    ESTATUS_COLORS[p.estatus] ||
                    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {ESTATUS_LABELS[p.estatus] || p.estatus}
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

export default ProspectoListaCompacta;
```

- [ ] **Step 2: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/prospectos/ProspectoListaCompacta.jsx`
Expected: sin errores.

- [ ] **Step 3: Commit**

```bash
git add src/components/crm/prospectos/ProspectoListaCompacta.jsx
git commit -m "feat(crm): componente ProspectoListaCompacta (columna izquierda seleccionable)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 7: Componente `ProspectoDetallePanel`

**Files:**
- Create: `src/components/crm/prospectos/ProspectoDetallePanel.jsx`

**Interfaces:**
- Consumes: `ActividadTimelineList` de `../actividades/ActividadTimelineList` (Task 2). Consumes: `ContactosList` de `../contactos/ContactosList` (Task 3). Consumes: `ESTATUS_COLORS`, `ESTATUS_LABELS` de `./estatus` (Task 1).
- Produces: `ProspectoDetallePanel({ prospecto: Object|null, vendedores?: Array, regiones?: Array, onEdit: (p)=>void, onAsignarVendedor: (p)=>void, onConvertir: (p)=>void, onDelete: (p)=>void, onClose?: () => void })` — columna derecha del layout (o slide-over mobile), consumida por `ProspectosView` (Task 8). `onClose` es opcional: solo lo pasa la instancia mobile de la Task 8 para mostrar el botón de regreso; la instancia desktop no lo pasa.

- [ ] **Step 1: Crear el componente**

```jsx
import { useState, useEffect } from "react";
import {
  UserPlus,
  Mail,
  Phone,
  Building2,
  MapPin,
  UserCheck as VendedorIcon,
  Edit,
  ArrowRight,
  Trash2,
  X,
  Activity,
  Users2,
  Briefcase,
  Lock,
} from "lucide-react";

import { ActividadTimelineList } from "../actividades/ActividadTimelineList";
import { ContactosList } from "../contactos/ContactosList";
import { ESTATUS_LABELS } from "./estatus";

const TABS = [
  { key: "info", label: "Info", icon: UserPlus },
  { key: "actividades", label: "Actividades", icon: Activity },
  { key: "contactos", label: "Contactos", icon: Users2 },
  { key: "oportunidades", label: "Oportunidades", icon: Briefcase, disabled: true },
];

/**
 * ProspectoDetallePanel
 * Ficha del prospecto seleccionado, con tabs Info/Actividades/Contactos.
 * "Oportunidades" queda deshabilitado hasta la Entrega 4 (el módulo de
 * Oportunidades todavía no existe en el backend).
 *
 * `onClose` es opcional: solo lo pasa el wrapper de slide-over en mobile
 * (ProspectosView, Task 8), para mostrar el botón de regreso. En desktop
 * el panel vive inline en la columna derecha y no se le pasa `onClose`.
 */
export const ProspectoDetallePanel = ({
  prospecto,
  vendedores = [],
  regiones = [],
  onEdit,
  onAsignarVendedor,
  onConvertir,
  onDelete,
  onClose,
}) => {
  const [tabActiva, setTabActiva] = useState("info");

  useEffect(() => {
    setTabActiva("info");
  }, [prospecto?.id]);

  if (!prospecto) {
    return (
      <div className='h-full flex flex-col items-center justify-center text-center p-10'>
        <UserPlus className='w-12 h-12 text-gray-300 dark:text-gray-600 mb-4' />
        <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
          Selecciona un prospecto
        </h3>
        <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
          Elige un registro de la lista para ver su ficha completa
        </p>
      </div>
    );
  }

  const nombreVendedor = (id) =>
    vendedores.find((v) => String(v.id) === String(id))?.nombre || "Sin asignar";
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
                {prospecto.nombre}
              </h2>
              <span className='inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold text-white bg-linear-to-r from-crm-start to-crm-end'>
                {ESTATUS_LABELS[prospecto.estatus] || prospecto.estatus}
              </span>
            </div>
            {prospecto.rfc && (
              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5'>
                {prospecto.rfc}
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
            onClick={() => onEdit(prospecto)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors'
          >
            <Edit className='w-3.5 h-3.5' />
            Editar
          </button>
          <button
            onClick={() => onAsignarVendedor(prospecto)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors'
          >
            <VendedorIcon className='w-3.5 h-3.5' />
            Asignar vendedor
          </button>
          <button
            onClick={() => onConvertir(prospecto)}
            disabled={prospecto.estatus === "calificado"}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
          >
            <ArrowRight className='w-3.5 h-3.5' />
            Convertir a cliente
          </button>
          <button
            onClick={() => onDelete(prospecto)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors'
          >
            <Trash2 className='w-3.5 h-3.5' />
            Eliminar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className='flex items-center gap-4 px-4 border-b border-gray-200 dark:border-gray-700'>
        {TABS.map(({ key, label, icon: Icon, disabled }) => (
          <button
            key={key}
            type='button'
            disabled={disabled}
            title={disabled ? "Disponible en la Entrega 4" : undefined}
            onClick={() => !disabled && setTabActiva(key)}
            className={`flex items-center gap-1.5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              disabled
                ? "text-gray-300 dark:text-gray-600 cursor-not-allowed border-transparent"
                : tabActiva === key
                  ? "text-crm-start dark:text-crm-end border-crm-start dark:border-crm-end"
                  : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            {disabled ? (
              <Lock className='w-3.5 h-3.5' />
            ) : (
              <Icon className='w-3.5 h-3.5' />
            )}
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
                {prospecto.email ? (
                  <a
                    href={`mailto:${prospecto.email}`}
                    className='hover:text-crm-start dark:hover:text-crm-end'
                  >
                    {prospecto.email}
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
                {prospecto.telefono || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Building2 className='w-3.5 h-3.5' />
                Empresa
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.empresa || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <VendedorIcon className='w-3.5 h-3.5' />
                Vendedor
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.vendedor?.nombre || nombreVendedor(prospecto.vendedor_id)}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <MapPin className='w-3.5 h-3.5' />
                Región
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.region?.nombre || nombreRegion(prospecto.region_id)}
              </dd>
            </div>
          </dl>
        )}

        {tabActiva === "actividades" && (
          <ActividadTimelineList
            entidadTipo='prospecto'
            entidadId={prospecto.id}
            entidadNombre={prospecto.nombre}
            activo={tabActiva === "actividades"}
          />
        )}

        {tabActiva === "contactos" && (
          <ContactosList
            entidadTipo='prospecto'
            entidadId={prospecto.id}
            entidadNombre={prospecto.nombre}
            activo={tabActiva === "contactos"}
          />
        )}
      </div>
    </div>
  );
};

export default ProspectoDetallePanel;
```

- [ ] **Step 2: Actualizar el barrel de exports de `prospectos`**

Reemplaza `src/components/crm/prospectos/index.js` con:

```js
export { ProspectoFormModal } from "./ProspectoFormModal";
export { AsignarVendedorModal } from "./AsignarVendedorModal";
export { ESTATUS_COLORS, ESTATUS_LABELS } from "./estatus";
export { ProspectosKpiHeader } from "./ProspectosKpiHeader";
export { ProspectoListaCompacta } from "./ProspectoListaCompacta";
export { ProspectoDetallePanel } from "./ProspectoDetallePanel";
```

- [ ] **Step 3: Verificar**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/components/crm/prospectos/ProspectoDetallePanel.jsx src/components/crm/prospectos/index.js`
Expected: sin errores.

- [ ] **Step 4: Commit**

```bash
git add src/components/crm/prospectos/ProspectoDetallePanel.jsx src/components/crm/prospectos/index.js
git commit -m "feat(crm): componente ProspectoDetallePanel con tabs Info/Actividades/Contactos

Tab 'Oportunidades' visible pero deshabilitada (tooltip 'Disponible en la
Entrega 4') hasta que ese módulo exista en el backend.

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 8: Reescribir `ProspectosView` y verificación visual completa

**Files:**
- Modify (reescritura completa): `src/views/crm/prospectos/prospectos/ProspectosView.jsx`

**Interfaces:**
- Consumes: `useProspectos()` (sin cambios), `useProspectoKpis` (Task 4), `ProspectosKpiHeader` (Task 5), `ProspectoListaCompacta` (Task 6), `ProspectoDetallePanel` (Task 7), `ESTATUS_LABELS` (Task 1, re-exportado desde `components/crm/prospectos`).
- Produces: la vista completa registrada en `ModuleLoader.jsx` bajo las claves `*/crm/prospectos/prospectos` (sin cambios en el registro — mismo export default, mismo nombre `ProspectosView`).

- [ ] **Step 1: Reescribir la vista**

Reemplaza todo el contenido de `src/views/crm/prospectos/prospectos/ProspectosView.jsx` con:

```jsx
import { useState, useMemo, useCallback } from "react";
import { Plus, RefreshCw } from "lucide-react";

import { useProspectos } from "../../../../hooks/crm/prospectos/useProspectos";
import { useProspectoKpis } from "../../../../hooks/crm/prospectos/useProspectoKpis";
import { useCrmCatalogos } from "../../../../hooks/crm/useCrmCatalogos";
import { useVendedorAsignado } from "../../../../hooks/crm/useVendedorAsignado";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { Card, SearchBar, DynamicIcon, LoadingScreen } from "../../../../components/sistema";
import {
  ProspectoFormModal,
  AsignarVendedorModal,
  ProspectosKpiHeader,
  ProspectoListaCompacta,
  ProspectoDetallePanel,
  ESTATUS_LABELS,
} from "../../../../components/crm/prospectos";

export function ProspectosView() {
  const { submodule } = useWorkspace();
  const { confirmDelete, confirm } = useConfirm();
  const alert = useAlert();

  const {
    prospectos,
    pagination,
    loading,
    fetchProspectos,
    createProspecto,
    updateProspecto,
    deleteProspecto,
    convertirCliente,
    asignarVendedor,
  } = useProspectos();

  const kpis = useProspectoKpis(prospectos);

  // Refresco transversal cuando se (re)asigna un vendedor en el CRM.
  useVendedorAsignado(
    useCallback(
      (payload) => {
        if (payload?.entidad_type === "prospecto") {
          fetchProspectos();
        }
      },
      [fetchProspectos],
    ),
  );

  const { vendedores, regiones, zonasFiltradas, bodegasFiltradas } =
    useCrmCatalogos({
      cargarVendedores: true,
      cargarRegiones: true,
      cargarZonas: true,
      cargarBodegas: true,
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
    return prospectos.filter((p) => {
      if (
        term &&
        !(
          p.nombre?.toLowerCase().includes(term) ||
          p.email?.toLowerCase().includes(term) ||
          p.empresa?.toLowerCase().includes(term) ||
          p.telefono?.toLowerCase().includes(term) ||
          p.rfc?.toLowerCase().includes(term)
        )
      ) {
        return false;
      }
      if (filtroEstatus && p.estatus !== filtroEstatus) return false;
      if (filtroVendedor && String(p.vendedor_id) !== String(filtroVendedor))
        return false;
      if (filtroRegion && String(p.region_id) !== String(filtroRegion))
        return false;
      return true;
    });
  }, [prospectos, search, filtroEstatus, filtroVendedor, filtroRegion]);

  const selectedProspecto = useMemo(
    () => prospectos.find((p) => String(p.id) === String(selectedId)) || null,
    [prospectos, selectedId],
  );

  // ── Handlers ─────────────────────────────────────────────
  const handleSelect = useCallback((p) => {
    setSelectedId(p.id);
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
    async (prospecto) => {
      const confirmed = await confirmDelete(prospecto.nombre);
      if (!confirmed) return;
      try {
        await deleteProspecto(prospecto.id);
        alert.success("Prospecto eliminado correctamente");
        if (String(prospecto.id) === String(selectedId)) {
          setSelectedId(null);
          setMobilePanelOpen(false);
        }
      } catch (err) {
        alert.error(err.message || "Error al eliminar el prospecto");
      }
    },
    [confirmDelete, deleteProspecto, alert, selectedId],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (modalMode === "edit" && selectedProspecto) {
          await updateProspecto(selectedProspecto.id, payload);
          alert.success("Prospecto actualizado correctamente");
        } else {
          await createProspecto(payload);
          alert.success("Prospecto creado correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar el prospecto");
        throw err;
      }
    },
    [modalMode, selectedProspecto, updateProspecto, createProspecto, alert],
  );

  const handleConvertir = useCallback(
    async (prospecto) => {
      const ok = await confirm({
        title: "Convertir a cliente",
        message: `¿Convertir a "${prospecto.nombre}" en cliente? Se creará el registro en el catálogo de clientes.`,
        confirmText: "Convertir",
        type: "info",
      });
      if (!ok) return;
      try {
        await convertirCliente(prospecto.id);
        alert.success("Prospecto convertido a cliente");
        fetchProspectos();
      } catch (err) {
        alert.error(err.message || "Error al convertir");
      }
    },
    [confirm, convertirCliente, alert, fetchProspectos],
  );

  const handleAsignarSave = useCallback(
    async (vendedorId) => {
      try {
        await asignarVendedor(selectedProspecto.id, vendedorId);
        alert.success("Vendedor asignado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al asignar vendedor");
        throw err;
      }
    },
    [selectedProspecto, asignarVendedor, alert],
  );

  if (loading && prospectos.length === 0) {
    return <LoadingScreen message='Cargando prospectos...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-4'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-crm-start to-crm-end rounded-xl shadow-lg shadow-crm-start/25'>
            <DynamicIcon
              name={submodule?.icon || "UserPlus"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Prospectos"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {pagination.total || prospectos.length} prospectos registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchProspectos()}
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
            Nuevo Prospecto
          </button>
        </div>
      </div>

      <ProspectosKpiHeader kpis={kpis} />

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por nombre, email, empresa o RFC...'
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
            <ProspectoListaCompacta
              prospectos={filtered}
              selectedId={selectedId}
              onSelect={handleSelect}
              loading={loading}
              pagination={pagination}
              onPageChange={(page) => fetchProspectos({ page })}
            />
          </div>
          <div className='hidden lg:block lg:flex-1 lg:overflow-hidden'>
            <ProspectoDetallePanel
              prospecto={selectedProspecto}
              vendedores={vendedores}
              regiones={regiones}
              onEdit={handleEditSelected}
              onAsignarVendedor={() => setAsignarOpen(true)}
              onConvertir={handleConvertir}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </Card>

      {/* Panel como slide-over de pantalla completa en mobile (<lg) */}
      {mobilePanelOpen && selectedProspecto && (
        <div className='fixed inset-0 z-30 lg:hidden bg-white dark:bg-gray-800'>
          <ProspectoDetallePanel
            prospecto={selectedProspecto}
            vendedores={vendedores}
            regiones={regiones}
            onEdit={handleEditSelected}
            onAsignarVendedor={() => setAsignarOpen(true)}
            onConvertir={handleConvertir}
            onDelete={handleDelete}
            onClose={() => setMobilePanelOpen(false)}
          />
        </div>
      )}

      {/* Modales */}
      <ProspectoFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        prospecto={modalMode === "edit" ? selectedProspecto : null}
        vendedores={vendedores}
        regiones={regiones}
        zonasFiltradas={zonasFiltradas}
        bodegasFiltradas={bodegasFiltradas}
      />

      <AsignarVendedorModal
        isOpen={asignarOpen}
        onClose={() => setAsignarOpen(false)}
        onSave={handleAsignarSave}
        prospecto={selectedProspecto}
        vendedores={vendedores}
      />
    </div>
  );
}

export default ProspectosView;
```

- [ ] **Step 2: Verificar compilación**

Run: `npm run build`
Expected: compila sin errores.

Run: `npx eslint src/views/crm/prospectos/prospectos/ProspectosView.jsx`
Expected: sin errores.

- [ ] **Step 3: Levantar el dev server y abrir la vista en el Browser pane**

Si no existe ya una configuración de preview, crea/verifica `.claude/launch.json` en `sentinel-front` con una entrada que corra `npm run dev` (puerto de Vite, normalmente 5173). Usa `mcp__Claude_Browser__preview_start` con esa configuración, luego `mcp__Claude_Browser__navigate` hasta iniciar sesión y llegar a la pantalla de Prospectos de alguna empresa registrada en `ModuleLoader.jsx` (p. ej. Grupo Espléndido → CRM → Prospectos).

- [ ] **Step 4: Revisión visual en desktop, claro**

Con `mcp__Claude_Browser__resize_window` en preset `desktop`: confirma que se ve el header con degradado, la franja de KPIs con los 4 números, la lista a la izquierda y el panel a la derecha. Selecciona un prospecto de la lista y confirma que el panel muestra su ficha con las tabs Info/Actividades/Contactos/Oportunidades (esta última deshabilitada). Abre cada tab y confirma que carga datos reales sin recargar la página completa.

- [ ] **Step 5: Revisión visual en desktop, oscuro**

Activa el modo oscuro del sistema (toggle de tema en la UI de Sentinel) y repite la revisión del Step 4 — confirma que no hay texto ilegible ni fondos sin su variante `dark:`.

- [ ] **Step 6: Revisión visual en mobile**

Con `mcp__Claude_Browser__resize_window` en preset `mobile`: confirma que la lista ocupa todo el ancho, que no se ve el panel inline, y que al tocar un prospecto se abre el slide-over de pantalla completa con el botón de regreso (X) funcionando.

- [ ] **Step 7: Prueba funcional de una acción real**

Desde el panel: asigna un vendedor a un prospecto y confirma (a) el toast de éxito, (b) que el badge/vendedor mostrado se actualiza sin recargar, y (c) que aparece una nueva entrada "Vendedor asignado: ..." en la tab Actividades (nota automática del backend, Actividad 2.6).

- [ ] **Step 8: Commit**

```bash
git add src/views/crm/prospectos/prospectos/ProspectosView.jsx .claude/launch.json
git commit -m "feat(crm): rediseño de ProspectosView — layout lista+panel lateral

Reemplaza la tabla genérica por header con identidad de marca del CRM,
franja de KPIs, lista compacta seleccionable y panel de detalle con tabs
(Info/Actividades/Contactos/Oportunidades-deshabilitada). Slide-over de
pantalla completa en mobile. Piloto del nuevo lenguaje visual del CRM,
validado con mockups — ver docs/superpowers/specs/2026-08-12-crm-prospectos-redesign-design.md

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Self-Review (completado por el autor del plan)

1. **Cobertura del spec**: Layout lista+panel (Task 8) ✓, identidad visual gradiente (Task 1 + uso en Tasks 5/6/7/8) ✓, tabs Info/Actividades/Contactos/Oportunidades-deshabilitada (Task 7) ✓, franja de KPIs colapsable (Task 4+5) ✓, cálculo de KPIs sin endpoint nuevo (Task 4) ✓, extracción sin duplicar lógica (Tasks 2-3) ✓, responsive con slide-over mobile (Task 8) ✓, estados de error+retry por tab (Tasks 2-3) ✓, verificación sin test runner (todas las tareas) ✓. Sin huecos.
2. **Placeholders**: ninguno — cada step trae el archivo completo o el comando exacto a correr.
3. **Consistencia de tipos/props**: `ActividadTimelineList`/`ContactosList` usan la misma forma de props (`entidadTipo, entidadId, entidadNombre, activo`) en las 3 tareas que las tocan (2, 3, 7). `ProspectoDetallePanel` expone exactamente las 6 props (`prospecto, vendedores, regiones, onEdit, onAsignarVendedor, onConvertir, onDelete, onClose`) que `ProspectosView` (Task 8) le pasa, dos veces (desktop/mobile) con la única diferencia de `onClose`. `useProspectoKpis` devuelve `{activos, nuevosSemana, tasaConversion, sinContactar}` — exactamente las 4 claves que lee `ProspectosKpiHeader` (Task 5) y ningún nombre más.

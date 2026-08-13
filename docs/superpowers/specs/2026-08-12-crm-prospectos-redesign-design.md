# Rediseño UX/UI — CRM · Prospectos (piloto)

**Fecha:** 2026-08-12
**Estado:** Aprobado por el usuario, listo para plan de implementación.
**Alcance:** Únicamente la vista `ProspectosView` y los 2 componentes compartidos que se extraen de sus modales (`ActividadTimelineList`, `ContactosList`). El resto del CRM (Clientes, Empresas Externas, vista general de Actividades, Catálogos) queda explícitamente **fuera** — son specs futuros, una vez validado este patrón en producción.

## Contexto y motivación

Las 6 vistas del CRM (Prospectos, Clientes, Empresas Externas, Contactos, Actividades, Catálogos) reutilizan el mismo patrón genérico de "tabla + modal + badge" que el resto de Sentinel (RH, Inventario, Activos Fijos...). Funciona, pero no transmite que el CRM es un módulo comercial vivo — se siente igual que un catálogo de productos. El prompt maestro original del proyecto incluso proponía una paleta propia (`#1A6BFF` / `#00D4FF`) para el CRM que nunca se implementó.

Este documento define el nuevo lenguaje visual del CRM y lo aplica primero en Prospectos como piloto, antes de replicarlo al resto de las vistas.

## Decisiones validadas con mockups (visual companion)

Dos rondas de mockups en `sentinel-front/.superpowers/brainstorm/` (layout.html, visual-style.html):

1. **Layout — Opción C, "Lista + panel lateral"**, elegida sobre "Tabla evolucionada" (A) y "Grid de tarjetas" (B). Se prefirió porque además de verse menos genérica, cumple lo que el plan original pedía como "vista de detalle con tabs" sin depender de un modal.
2. **Identidad visual — "Gradiente vibrante"**, elegida sobre "Acento sutil". El degradado `#1A6BFF → #00D4FF` se usa con fuerza en el header, la tab activa, badges destacados y el botón primario.

## 1. Layout y estructura de página

Vista dividida en 3 franjas verticales:

1. **Header**: título "Prospectos" con fondo en gradiente, buscador, botón "+ Nuevo".
2. **Franja de KPIs**: 4 tarjetas compactas — *Activos*, *Nuevos/semana*, *% Conversión*, *Sin contactar* — colapsable.
3. **Cuerpo dividido** (`≥ lg`): lista compacta de prospectos a la izquierda (~40% del ancho) + panel de detalle a la derecha (~60%) con tabs:
   - **Info** (tab por defecto) — datos generales, solo lectura + botón "Editar".
   - **Actividades** — usa `ActividadTimelineList`.
   - **Contactos** — usa `ContactosList`.
   - **Oportunidades** — deshabilitado, tooltip "Disponible en la Entrega 4" (el módulo de Oportunidades todavía no existe en el backend).

## 2. Identidad visual

- Paleta propia del CRM: degradado `#1A6BFF → #00D4FF`, aplicado en: header de página, tab activo, badges de estatus destacados, botón primario ("+ Nuevo", "Guardar").
- El resto de la superficie (fondos, bordes, inputs, texto secundario) permanece dentro del sistema de Sentinel (`gray-50/900`, `gray-200/700`, etc. — ver `frontend-design-quality` skill) para no romper consistencia con el resto del ERP. El gradiente es la firma del módulo, no un rediseño total de la paleta neutra.
- Dark mode completo en ambas variantes, validado en el mockup (claro y oscuro lado a lado).
- Badges de estatus (`ESTATUS_COLORS` ya existente en `ProspectosView.jsx`) se mantienen con sus colores semánticos actuales (ámbar/púrpura/esmeralda/gris); solo el estatus "destacado" (ej. recién asignado o el que se está viendo en el panel) usa el degradado.

## 3. Componentes y arquitectura de archivos

Se extrae el contenido de los modales existentes a piezas reutilizables, para que el panel nuevo y los modales que se quedan como modales (usados desde `ClientesView`, fuera de alcance de este piloto) compartan el mismo código — nada de lógica duplicada.

```
src/components/crm/prospectos/
├── ProspectosKpiHeader.jsx        # NUEVO — franja de 4 KPIs
├── ProspectoListaCompacta.jsx     # NUEVO — columna izquierda (lista seleccionable)
├── ProspectoDetallePanel.jsx      # NUEVO — columna derecha, contenedor de tabs
├── ProspectoFormModal.jsx         # existente, sin cambios (alta y edición)
└── AsignarVendedorModal.jsx       # existente, sin cambios

src/components/crm/actividades/
├── ActividadTimelineList.jsx      # NUEVO — extraído de ActividadesTimelineModal (lista + CRUD)
└── ActividadesTimelineModal.jsx   # pasa a ser un wrapper de <ActividadTimelineList> dentro de un modal

src/components/crm/contactos/
├── ContactosList.jsx              # NUEVO — extraído de ContactosModal
└── ContactosModal.jsx             # pasa a ser un wrapper de <ContactosList> dentro de un modal

src/hooks/crm/prospectos/
└── useProspectoKpis.js            # NUEVO — calcula los 4 KPIs a partir de la lista ya cargada (sin endpoint nuevo)
```

`ProspectosView.jsx` pasa de "tabla + 4 modales sueltos" a: header + KPI strip + `ProspectoListaCompacta` + `ProspectoDetallePanel` (con las 4 tabs) + los 2 modales que se conservan (crear/editar, asignar vendedor).

### Cálculo de KPIs (sin backend nuevo)

`useProspectoKpis(prospectos)` deriva, sobre el dataset ya cargado por `useProspectos()`:
- **Activos**: `estatus !== 'descartado'`.
- **Nuevos/semana**: `created_at >= hoy - 7 días`.
- **% Conversión**: `convertidos / (convertidos + descartados + activos)` — aproximación client-side; no hay endpoint de conversión histórica real todavía (ver `GET /crm/dashboard/conversion-prospectos` de la Entrega 5, pendiente).
- **Sin contactar**: `estatus === 'nuevo'`.

## 4. Comportamiento e interacción

- **Selección**: clic en una fila de `ProspectoListaCompacta` fija `prospectoId` seleccionado en `ProspectosView`. El panel recibe ese id y carga cada tab **on-demand** (Actividades/Contactos se piden solo la primera vez que el usuario abre esa tab, no las 3 de golpe). Tab por defecto: Info.
- **Sin selección**: el panel muestra un estado vacío ("Selecciona un prospecto de la lista") con ícono, no un hueco en blanco.
- **Editar**: la tab Info es de solo lectura + botón "Editar" que abre `ProspectoFormModal` precargado. Al guardar, el panel se refresca solo vía el mismo evento Reverb (`ProspectoUpdated`) que ya consume la lista.
- **Tiempo real**: si otro usuario modifica el prospecto abierto, el panel se actualiza solo — reutiliza los canales existentes (`ProspectoUpdated`, `VendedorAsignado`), no se crea canal nuevo.
- **Eliminar el seleccionado**: limpia la selección y el panel vuelve al estado vacío.
- **Responsive**: por debajo de `lg` la vista dividida colapsa — la lista ocupa todo el ancho; tocar una fila abre el panel como slide-over de pantalla completa (mismo patrón `AnimatePresence` que ya usan los modales del proyecto) con botón de regreso. El panel nunca desaparece, cambia de columna a overlay.
- **Loading**: skeleton en la lista al cargar; spinner acotado dentro de la tab activa al cambiar de tab (no recarga de página completa).
- **Estados vacíos por tab**: "Sin actividades registradas" / "Sin contactos registrados" (ya existen en los componentes actuales), y en Oportunidades el mensaje "Disponible en la Entrega 4".

## 5. Manejo de errores

- Se mantiene `useAlert()` / `useConfirm()` en todas las mutaciones — nunca `alert()`/`window.confirm()`.
- Si falla la carga de una tab del panel, esa tab muestra un estado de error local con botón "Reintentar", sin tumbar el resto del panel.

## 6. Verificación

El frontend no tiene test runner configurado (sin Jest/Vitest/RTL en `package.json`). Verificación equivalente a la usada en el resto del proyecto:
- `npm run build` — debe compilar sin errores.
- `npx eslint` sobre cada archivo nuevo/tocado.
- Revisión manual en el Browser pane: desktop y mobile (`resize_window`), modo claro y oscuro, con datos reales del backend.

## Fuera de alcance (explícito)

- Clientes, Empresas Externas, vista general de Actividades, Catálogos — no se tocan en este spec.
- Tab "Oportunidades" con contenido real — depende de la Entrega 4 (módulo de Oportunidades), que todavía no existe en el backend.
- Endpoint de conversión histórica real (`GET /crm/dashboard/conversion-prospectos`) — Entrega 5, no construido aún; el KPI de conversión es una aproximación client-side mientras tanto.

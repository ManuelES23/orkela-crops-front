# Rediseño UX/UI — CRM · Clientes + modales de formulario (Prospectos y Clientes)

**Fecha:** 2026-08-13
**Estado:** Aprobado por el usuario, listo para plan de implementación.
**Precedente:** [2026-08-12-crm-prospectos-redesign-design.md](./2026-08-12-crm-prospectos-redesign-design.md) — este spec reutiliza sus decisiones ya validadas (paleta `crm-start`/`crm-end`, patrón lista+panel, extracción de componentes compartidos) y no las vuelve a discutir.

## Contexto y alcance

Segunda vista del CRM en adoptar el lenguaje visual del piloto de Prospectos. Además, al revisar el piloto se detectó un hueco: los modales de alta/edición (`ProspectoFormModal`, `ClienteFormModal`) se quedaron con el look genérico de Sentinel mientras el resto de la vista ya se rediseñó. Este spec cierra ese hueco para ambas entidades a la vez, ya que Clientes comparte el mismo problema.

**Decisión explícita sobre los modales de formulario:** no se extrae un cascarón (`shell`) genérico compartido entre modales — cada uno se diseña a la medida de su propia cantidad de campos y flujo de captura, priorizando la experiencia de captura real (instrucción directa del usuario). Solo se reutiliza el token de color de marca (`crm-start`/`crm-end`), no la estructura.

**Fuera de alcance (explícito):**
- Empresas Externas, Actividades (feed general), Catálogos — vistas futuras, specs propios.
- Indicador "cliente originado de prospecto" (`prospecto_id`) en el formulario o panel — no existe ninguna referencia a `prospecto_id` en el frontend actual de Clientes; agregarlo requeriría antes verificar si el backend lo expone en la respuesta de `GET /crm/clientes`. Se deja pendiente para una iteración futura, no bloquea este spec.
- Cascarón de modal compartido entre entidades — rechazado explícitamente, ver arriba.

## 1. Vista de Clientes — layout

Mismo patrón que Prospectos: header con degradado de marca + franja de KPIs colapsable + lista compacta (izquierda) + panel de detalle con tabs (derecha), slide-over de pantalla completa en mobile.

### KPIs (franja superior)

4 tarjetas, derivadas del dataset ya cargado (mismo enfoque client-side que Prospectos, etiquetadas "esta página" desde el día uno para no repetir el hallazgo de la revisión final anterior):
- **Activos** — `estatus === 'activo'`
- **Nuevos este mes** — `created_at` dentro del mes calendario actual
- **Suspendidos** — `estatus === 'suspendido'`
- **Sin vendedor** — `vendedor_id` nulo/vacío

### Panel de detalle — tabs

**Info** (tab por defecto) **| Resumen | Actividades | Contactos**

- **Info**: datos generales de solo lectura (nombre, rfc, email, teléfono, vendedor, región) + botón "Editar" que abre `ClienteFormModal`.
- **Resumen**: contenido migrado de `ClienteResumenModal` (que se retira por completo — verificado que ningún otro archivo lo importa fuera de `ClientesView`/su propio `index.js`): 4 métricas (contactos, oportunidades, actividades, pipeline en MXN), tabla de oportunidades recientes, lista de actividades recientes. Usa el `fetchResumen(id)` que ya expone `useClientes()`, sin cambios de backend.
- **Actividades**: reutiliza `ActividadTimelineList` (Task 2 del piloto), sin cambios — ya es genérico por `entidadTipo`.
- **Contactos**: reutiliza `ContactosList` (Task 3 del piloto), sin cambios.

No hay tab "Oportunidades deshabilitada" — ese concepto era específico de Prospectos (esperando la Entrega 4). Para Clientes, el tab Resumen ya cubre esa necesidad con datos reales.

### Acciones en la cabecera del panel

**Editar · Asignar vendedor · Eliminar**. Sin "Convertir" (no aplica a Clientes).

`asignarVendedor` ya existe en `useClientes()` pero la vista actual nunca la expone en UI — se cierra ese hueco reutilizando `AsignarVendedorModal` (componente genérico ya usado por Prospectos, sin cambios).

## 2. Componentes y arquitectura de archivos

Mismo patrón de extracción que el piloto: piezas nuevas específicas de Clientes, reutilización directa de lo que Prospectos ya generalizó.

```
src/components/crm/clientes/
├── ClientesKpiHeader.jsx          # NUEVO — usa el CrmKpiStrip compartido (ver abajo)
├── ClienteListaCompacta.jsx       # NUEVO — columna izquierda seleccionable
├── ClienteDetallePanel.jsx        # NUEVO — columna derecha, tabs Info/Resumen/Actividades/Contactos
├── ClienteResumenContent.jsx      # NUEVO — contenido de métricas extraído de ClienteResumenModal
├── estatus.js                     # NUEVO — ESTATUS_COLORS/ESTATUS_LABELS de Cliente (3 valores, propio — no confundir con el de Prospectos)
├── ClienteFormModal.jsx           # REDISEÑADO — una sola tarjeta, header con degradado de marca
├── ClienteResumenModal.jsx        # ELIMINADO — su contenido pasa a ClienteResumenContent.jsx + tab Resumen
└── index.js                       # actualizado: quita ClienteResumenModal, agrega los nuevos

src/components/crm/prospectos/
└── ProspectoFormModal.jsx         # REDISEÑADO — 3 tarjetas (2 fijas + 1 colapsable), header con degradado de marca

src/components/crm/comun/                    # NUEVO directorio — primera pieza realmente compartida entre 2+ vistas del CRM
└── CrmKpiStrip.jsx                # NUEVO — generalización de ProspectosKpiHeader (Task 5 del piloto)

src/hooks/crm/clientes/
└── useClienteKpis.js              # NUEVO — misma forma que useProspectoKpis, fórmulas propias de Cliente

src/views/crm/clientes/clientes/
└── ClientesView.jsx               # REESCRITO — mismo ensamblaje que ProspectosView
```

### Generalización de `ProspectosKpiHeader` → `CrmKpiStrip`

Con Clientes, la franja de KPIs se usa por segunda vez — punto justo para extraer la pieza genérica (evita que la 3ª vista tenga que copiar-pegar el archivo, como advirtió la revisión final del piloto). `CrmKpiStrip` recibe `{ tarjetas: [{ label, valor, icon }] }` y es 100% presentacional (igual que `ProspectosKpiHeader` hoy, solo que sin los 4 KPIs hardcodeados). `ProspectosKpiHeader` se refactoriza para ser un wrapper delgado sobre `CrmKpiStrip` (pasa sus 4 tarjetas ya armadas); `ClientesKpiHeader` hace lo mismo con las suyas. Ningún comportamiento visible cambia para Prospectos.

### `estatus.js` de Clientes — no reutiliza el de Prospectos

Cliente tiene 3 estatus (`activo/inactivo/suspendido`) vs. los 5 de Prospecto (`nuevo/contactado/en_seguimiento/calificado/descartado`) — son dominios distintos, cada uno con su propio archivo, igual que ya son hoy (`ESTATUS_META` en `ClientesView.jsx` se mueve a `clientes/estatus.js`, mismo patrón que Task 1 del piloto).

## 3. Rediseño de `ProspectoFormModal` (retroactivo)

**Motivación:** 16 campos (solo "nombre" obligatorio) en un scroll plano sin jerarquía visual real entre secciones — quedó pendiente del piloto original.

**Decisión de layout — tarjetas, no wizard:** con la mayoría de los campos opcionales y un caso de uso común de captura rápida (vendedor anota nombre+teléfono en una llamada y completa el resto después), un wizard multi-paso añadiría fricción exactamente al caso más frecuente, y complicaría la edición (obligaría a navegar pasos para corregir un solo campo). Tarjetas en una sola vista resuelven ambos casos sin fricción.

**Estructura:**
1. **Header**: degradado `crm-start → crm-end` (reemplaza el azul/índigo genérico actual), título dinámico ("Nuevo Prospecto" / "Editar: {nombre}").
2. **Tarjeta "Datos generales"** (siempre visible): nombre, email, teléfono, empresa, RFC.
3. **Tarjeta "Clasificación y territorio"** (siempre visible): origen, estatus, vendedor, cascada Región→Zona→Bodega.
4. **Tarjeta "Dirección y notas"** (colapsable):
   - Al crear: colapsada por default (la dirección casi nunca se conoce en el primer contacto).
   - Al editar: expandida automáticamente si el prospecto ya tiene algún dato de dirección (`direccion`, `ciudad`, `estado` o `codigo_postal` no vacíos); colapsada si no.
   - Contiene: dirección, ciudad, estado, código postal, notas.
5. **Footer**: botón primario con degradado `crm-start → crm-end` (reemplaza el azul/índigo genérico).

Mismos campos, mismas validaciones (`nombre` requerido, formato de email, formato de RFC) — reorganización visual y de color únicamente, cero cambios de datos o de contrato con el backend.

## 4. Rediseño de `ClienteFormModal`

**Motivación:** mismo problema visual que Prospectos (header/botón genéricos), pero con solo 8 campos.

**Decisión de layout — una sola tarjeta, sin secciones:** con 8 campos el formulario ya cabe en un solo vistazo; dividirlo en varias tarjetas sería ruido visual desproporcionado al contenido. Se mantiene como una tarjeta única, sin colapsables.

**Estructura:**
1. **Header**: degradado `crm-start → crm-end`, título dinámico.
2. **Tarjeta única**: nombre, email, teléfono, RFC, estatus, vendedor, región, notas — mismo orden y agrupación visual (grid responsive) que hoy, solo con el nuevo color de marca.
3. **Footer**: botón primario con degradado `crm-start → crm-end`.

Mismos campos, misma validación — solo color y tipografía de marca.

## 5. Manejo de errores y estados

Igual que el piloto: `useAlert()`/`useConfirm()` en toda mutación; tabs Actividades/Contactos reutilizan el error+retry ya construido en `ActividadTimelineList`/`ContactosList`; la tab Info/Resumen del panel usa el mismo patrón de "Selecciona un cliente" para el estado vacío del panel completo.

## 6. Verificación

Misma barra que el piloto: `npm run build` + `npx eslint` en cada archivo nuevo/tocado (sin test runner en el proyecto) + revisión manual en el Browser pane (desktop/mobile, claro/oscuro) — con la salvedad ya conocida de que el login real lo hace el usuario, no el controlador (regla de credenciales).

## Fuera de alcance (explícito)

- Empresas Externas, Actividades (feed), Catálogos — specs futuros.
- Indicador "originado de prospecto" — pendiente de verificación de backend, no bloquea este spec.
- Cascarón de modal compartido — rechazado explícitamente por el usuario; cada modal se diseña a su medida.
- Rediseño de `ContactoFormModal`, `ActividadFormModal`, `AsignarVendedorModal` — son componentes ya compartidos entre múltiples vistas (incluyendo vistas fuera de alcance como Empresas Externas); su rediseño se evalúa spec por spec cuando se toque cada vista que los usa, no de forma aislada aquí.

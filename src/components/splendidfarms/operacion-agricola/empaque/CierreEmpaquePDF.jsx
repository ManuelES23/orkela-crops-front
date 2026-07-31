import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";

// Montserrat desde jsDelivr (Fontsource) – TTF compatible con react-pdf
Font.register({
  family: "Montserrat",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-400-normal.ttf",
      fontWeight: "normal",
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-400-italic.ttf",
      fontWeight: "normal",
      fontStyle: "italic",
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-500-normal.ttf",
      fontWeight: 500,
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-600-normal.ttf",
      fontWeight: 600,
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-700-normal.ttf",
      fontWeight: "bold",
    },
  ],
});

// Paleta
const COLORS = {
  primary: "#4f46e5",
  primaryDark: "#3730a3",
  primarySoft: "#eef2ff",
  emerald: "#059669",
  emeraldSoft: "#d1fae5",
  blue: "#2563eb",
  blueSoft: "#dbeafe",
  amber: "#d97706",
  amberSoft: "#fef3c7",
  rose: "#e11d48",
  roseSoft: "#ffe4e6",
  purple: "#7c3aed",
  purpleSoft: "#ede9fe",
  text: "#111827",
  muted: "#6b7280",
  light: "#9ca3af",
  border: "#e5e7eb",
  zebra: "#f9fafb",
  white: "#ffffff",
};

const styles = StyleSheet.create({
  page: {
    padding: 0,
    paddingBottom: 52,
    fontSize: 9,
    fontFamily: "Montserrat",
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  // Encabezado de la primera página
  headerBand: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  logoBox: {
    width: 46,
    height: 46,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  logoFallback: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  logoImage: { width: 38, height: 38, objectFit: "contain" },
  headerTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.4,
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 9,
    marginTop: 2,
    fontWeight: 500,
  },
  headerRight: { alignItems: "flex-end" },
  headerLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  headerValue: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 600,
    marginTop: 1,
  },

  // Subtítulo bajo el header
  metaRow: {
    paddingHorizontal: 28,
    paddingVertical: 10,
    backgroundColor: COLORS.primarySoft,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  metaItem: { flex: 1 },
  metaLabel: {
    fontSize: 7.5,
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    fontWeight: 600,
  },
  metaValue: {
    fontSize: 10,
    color: COLORS.text,
    fontWeight: 600,
    marginTop: 1,
  },

  body: { paddingHorizontal: 28, paddingTop: 14, paddingBottom: 0 },

  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 6,
  },
  sectionBar: {
    width: 4,
    height: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    marginRight: 8,
  },
  sectionTitleText: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.text,
    letterSpacing: 0.3,
  },
  sectionSubtitle: {
    fontSize: 8,
    color: COLORS.muted,
    marginTop: 2,
    marginBottom: 6,
    fontWeight: 500,
  },
  sectionHeader: {
    marginBottom: 2,
  },

  // KPI cards
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  kpi: {
    width: "24%",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 8,
    backgroundColor: COLORS.white,
  },
  kpiLabel: {
    fontSize: 7,
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontWeight: 600,
  },
  kpiValue: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 3,
    color: COLORS.text,
  },
  kpiSub: { fontSize: 7.5, color: COLORS.light, marginTop: 1, fontWeight: 500 },

  // Tabla
  table: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
  },
  tHead: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
  },
  tHeadCell: {
    color: COLORS.white,
    fontSize: 8,
    fontWeight: "bold",
    paddingVertical: 6,
    paddingHorizontal: 6,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  tRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tRowAlt: { backgroundColor: COLORS.zebra },
  tCell: {
    fontSize: 8,
    paddingVertical: 5,
    paddingHorizontal: 6,
    color: COLORS.text,
  },
  tCellMuted: { color: COLORS.muted },
  tEmpty: {
    fontSize: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
    textAlign: "center",
    color: COLORS.light,
    fontStyle: "italic",
  },
  tTotals: {
    flexDirection: "row",
    backgroundColor: COLORS.primarySoft,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.primary,
  },
  tTotalsCell: {
    fontSize: 8,
    paddingVertical: 5,
    paddingHorizontal: 6,
    fontWeight: "bold",
    color: COLORS.primaryDark,
  },

  // Pequeñas filas de stats horizontales
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
    marginBottom: 4,
  },
  statBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 4,
    minWidth: "32%",
    backgroundColor: COLORS.zebra,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statLabel: { fontSize: 7.5, color: COLORS.muted, fontWeight: 500 },
  statValue: {
    fontSize: 10,
    color: COLORS.text,
    fontWeight: 600,
    marginLeft: "auto",
  },
  cfIndicatorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
    marginBottom: 6,
  },
  cfIndicatorCard: {
    width: "32%",
    borderWidth: 1,
    borderColor: COLORS.blueSoft,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.blue,
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 7,
    backgroundColor: "#f8fbff",
  },
  cfIndicatorTop: {
    fontSize: 7,
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    fontWeight: 600,
  },
  cfIndicatorMain: {
    fontSize: 9,
    color: COLORS.text,
    fontWeight: 700,
    marginTop: 2,
  },
  cfIndicatorMeta: {
    fontSize: 7.5,
    color: COLORS.muted,
    marginTop: 1,
  },
  cfIndicatorTotals: {
    fontSize: 8,
    color: COLORS.blue,
    fontWeight: 700,
    marginTop: 2,
  },

  // Footer
  footer: {
    position: "absolute",
    left: 28,
    right: 28,
    bottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: { fontSize: 7, color: COLORS.muted, fontWeight: 500 },
});

const fmtNum = (n, dec = 0) =>
  Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
const fmtKg = (n) => `${fmtNum(n, 1)} kg`;
const fmtMoney = (n) => `$${fmtNum(n, 2)}`;
const normalizeForMatch = (v) =>
  String(v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const Section = ({ title, subtitle, color = COLORS.primary, children }) => (
  <View minPresenceAhead={36}>
    <View style={styles.sectionHeader} wrap={false}>
      <View style={styles.sectionTitle}>
        <View style={[styles.sectionBar, { backgroundColor: color }]} />
        <Text style={styles.sectionTitleText}>{title}</Text>
      </View>
    </View>
    {children}
  </View>
);

const Kpi = ({ label, value, sub, color = COLORS.primary }) => (
  <View style={[styles.kpi, { borderLeftColor: color }]}>
    <Text style={styles.kpiLabel}>{label}</Text>
    <Text style={[styles.kpiValue, { color }]}>{value}</Text>
    {sub ? <Text style={styles.kpiSub}>{sub}</Text> : null}
  </View>
);

const Stat = ({ label, value }) => (
  <View style={styles.statBox}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const Table = ({
  columns,
  rows,
  totals,
  emptyMessage = "Sin registros en el rango",
}) => {
  const totalFlex = columns.reduce((s, c) => s + (c.flex || 1), 0);
  // Header (~22px) + al menos 1 fila (~18px) + fila total (~18px)
  const minPresenceAhead = 22 + Math.max(1, Math.min(rows.length, 2)) * 18;
  // keepTogether solo para tablas muy pequeñas (≤2 filas) para evitar saltos prematuros con espacios vacíos
  const keepTogether = rows.length > 0 && rows.length <= 2;

  const renderRow = (row, idx) => (
    <View
      key={idx}
      style={[styles.tRow, idx % 2 === 1 ? styles.tRowAlt : null]}
      wrap={false}
    >
      {columns.map((col, ci) => (
        <Text
          key={ci}
          style={[
            styles.tCell,
            {
              width: `${((col.flex || 1) / totalFlex) * 100}%`,
              textAlign: col.align || "left",
            },
            col.muted ? styles.tCellMuted : null,
          ]}
        >
          {col.render ? col.render(row) : (row[col.key] ?? "—")}
        </Text>
      ))}
    </View>
  );

  const headRow = (
    <View style={styles.tHead} wrap={false}>
      {columns.map((col, i) => (
        <Text
          key={i}
          style={[
            styles.tHeadCell,
            {
              width: `${((col.flex || 1) / totalFlex) * 100}%`,
              textAlign: col.align || "left",
            },
          ]}
        >
          {col.header}
        </Text>
      ))}
    </View>
  );

  return (
    <View
      style={styles.table}
      minPresenceAhead={minPresenceAhead}
      wrap={keepTogether ? false : true}
    >
      {rows.length === 0 ? (
        // Header + empty message bloqueados juntos
        <View wrap={false}>
          {headRow}
          <View style={styles.tRow}>
            <Text style={[styles.tEmpty, { width: "100%" }]}>
              {emptyMessage}
            </Text>
          </View>
        </View>
      ) : (
        <>
          {/* Header + primera fila siempre juntos */}
          <View wrap={false}>
            {headRow}
            {renderRow(rows[0], 0)}
          </View>
          {rows.slice(1).map((row, idx) => renderRow(row, idx + 1))}
        </>
      )}
      {totals && rows.length > 0 && (
        <View style={styles.tTotals} wrap={false}>
          {columns.map((col, ci) => (
            <Text
              key={ci}
              style={[
                styles.tTotalsCell,
                {
                  width: `${((col.flex || 1) / totalFlex) * 100}%`,
                  textAlign: ci === 0 ? "left" : col.align || "left",
                },
              ]}
            >
              {ci === 0 ? "TOTAL" : (totals[col.key] ?? "")}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
};

export const CierreEmpaquePDF = ({
  label,
  from,
  to,
  temporada,
  empaque,
  empresaLogoUrl,
  sentinelLogoUrl,
  generatedAt,
  reportTitle = "Cierre del Día · Empaque",
  metaProducerName = null,
  data,
}) => {
  const {
    showLavadoPipeline,
    asOfDate,
    recepciones,
    recepcionesRows,
    totalRecepKg,
    totalRecepKgEfectivo,
    totalRecepUds,
    pipelineRows,
    pipelineKg,
    pipelineCounts,
    pipelineStageInfo,
    pipelineReposoListo,
    totalLavadoKg,
    totalLavadoHistoricoKg,
    totalLavadoIngresadoKg,
    pendientesLavado,
    pendientesLavadoKg,
    pendientesLavadoCajas,
    pendientesLavadoTipoInfo,
    lavadoHistoricoRows,
    pisoRows,
    totalPisoPendienteFolios,
    totalPisoPendienteCajas,
    pisoCantidadResumen,
    totalPisoPendienteKg,
    totalProcesadoKg,
    totalProcesadoCajas,
    totalProdPallets,
    totalProdCajas,
    totalProdColas,
    totalProdCajasIndicador,
    totalProdKg,
    produccionRows,
    cuartoFrioRows,
    totalCuartoFrioCajas,
    totalCuartoFrioPallets,
    embarques,
    totalEmbPallets,
    totalEmbCajas,
    manifiestos,
    embarquesRows,
    totalRezagaKg,
    totalRezagaLavadoKg,
    totalRezagaProduccionKg,
    totalRezagaIndicadorKg,
    totalVentaRezagaKg,
    rezagaAlmacenPendienteKg,
    rezagaLavadoRows,
    rezagaProduccionRows,
    ventaRezagaRows,
    salidasRezagaDetalle,
    isCultivoElote: isCultivoEloteData,
    totalMuestreos,
    totalMuestras,
    promedioCalidad,
    calidadMuestras,
    salidasPendienteDescarga = [],
  } = data;

  const cultivoNombre =
    temporada?.cultivo?.nombre ||
    temporada?.cultivoNombre ||
    temporada?.cultivo_nombre ||
    temporada?.nombre ||
    label ||
    "";
  const isCultivoElote =
    typeof isCultivoEloteData === "boolean"
      ? isCultivoEloteData
      : normalizeForMatch(cultivoNombre).includes("elote");

  const fechaGen = generatedAt
    ? generatedAt.toLocaleString("es-MX", {
        dateStyle: "long",
        timeStyle: "short",
      })
    : "";

  const totalLavadoFoliosKg = lavadoHistoricoRows.reduce(
    (s, r) => s + (r.kg || 0),
    0,
  );

  const cuartoFrioResumenPresentacionPallet = Object.values(
    (cuartoFrioRows || []).reduce((acc, row) => {
      const pallets = Number(row?.pallets || 0);
      if (pallets <= 0) return acc;

      const presentacionPallet = row?.presentacionPallet || "—";
      const calibre = row?.calibre || "—";
      const variedad = row?.variedad || "—";
      const marca = row?.marca || "—";
      const key = `${presentacionPallet}__${calibre}__${variedad}__${marca}`;

      if (!acc[key]) {
        acc[key] = {
          presentacionPallet,
          calibre,
          variedad,
          marca,
          pallets: 0,
          cajas: 0,
        };
      }

      acc[key].pallets += pallets;
      acc[key].cajas += Number(row?.cajas || 0);

      return acc;
    }, {}),
  ).sort(
    (a, b) =>
      b.pallets - a.pallets ||
      b.cajas - a.cajas ||
      String(a.presentacionPallet).localeCompare(String(b.presentacionPallet)),
  );

  // % por proceso:
  // - Rezaga de lavado sobre kg lavados del dia.
  //   Si el empaque no maneja lavado/hidrotermico, usar kg procesados como base.
  // - Rezaga de produccion sobre kg procesados del dia.
  // % general sobre la suma de ambas bases.
  const baseRezagaLavadoKg = showLavadoPipeline
    ? totalLavadoFoliosKg
    : totalProcesadoKg;

  const rezagaLavadoPctDelLavado =
    baseRezagaLavadoKg > 0
      ? (totalRezagaLavadoKg / baseRezagaLavadoKg) * 100
      : 0;
  const rezagaProduccionPctDelProcesado =
    totalProcesadoKg > 0
      ? (totalRezagaProduccionKg / totalProcesadoKg) * 100
      : 0;

  const baseGeneralRezagaKg = totalLavadoFoliosKg + totalProcesadoKg;
  const rezagaGeneralPct =
    baseGeneralRezagaKg > 0
      ? (totalRezagaIndicadorKg / baseGeneralRezagaKg) * 100
      : 0;

  const rezagaPctResumen =
    baseGeneralRezagaKg > 0
      ? rezagaGeneralPct
      : rezagaProduccionPctDelProcesado;

  const totalRezagaLavadoRowsKg = (rezagaLavadoRows || []).reduce(
    (s, r) => s + (r.kg || 0),
    0,
  );
  const totalRezagaProduccionRowsKg = (rezagaProduccionRows || []).reduce(
    (s, r) => s + (r.kg || 0),
    0,
  );

  return (
    <Document>
      <Page size='A4' style={styles.page} wrap>
        {/* Encabezado */}
        <View style={styles.headerBand} fixed>
          <View style={styles.headerLeft}>
            <View style={styles.logoBox}>
              {empresaLogoUrl ? (
                <Image src={empresaLogoUrl} style={styles.logoImage} />
              ) : (
                <Text style={styles.logoFallback}>SF</Text>
              )}
            </View>
            <View>
              <Text style={styles.headerTitle}>{reportTitle}</Text>
              {label ? (
                <Text style={styles.headerSubtitle}>{label}</Text>
              ) : null}
            </View>
          </View>
          <View style={styles.headerRight}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.headerLabel}>Periodo</Text>
                <Text style={styles.headerValue}>
                  {from === to ? from : `${from} → ${to}`}
                </Text>
              </View>
              <View style={styles.logoBox}>
                {sentinelLogoUrl ? (
                  <Image src={sentinelLogoUrl} style={styles.logoImage} />
                ) : (
                  <Text style={styles.logoFallback}>S</Text>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Temporada</Text>
            <Text style={styles.metaValue}>{temporada?.nombre || "—"}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Planta empacadora</Text>
            <Text style={styles.metaValue}>{empaque?.name || "Todas"}</Text>
          </View>
          {metaProducerName ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Productor</Text>
              <Text style={styles.metaValue}>{metaProducerName}</Text>
            </View>
          ) : null}
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Generado</Text>
            <Text style={styles.metaValue}>{fechaGen}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* KPI's principales */}
          <Section title='Resumen General' color={COLORS.primary}>
            <View style={styles.kpiGrid}>
              <Kpi
                label='Recepciones'
                value={fmtNum(recepciones.length)}
                sub={`${fmtNum(totalRecepUds)} uds`}
                color={COLORS.primary}
              />
              <Kpi
                label='Peso recibido'
                value={fmtKg(totalRecepKgEfectivo)}
                color={COLORS.blue}
              />
              {showLavadoPipeline ? (
                <Kpi
                  label='Kilos metidos a lavar'
                  value={fmtKg(
                    totalLavadoIngresadoKg ?? totalLavadoHistoricoKg,
                  )}
                  color={COLORS.amber}
                />
              ) : null}
              <Kpi
                label='Procesado'
                value={fmtKg(totalProcesadoKg)}
                sub={`${fmtNum(totalProcesadoCajas)} cajas`}
                color={COLORS.emerald}
              />
              <Kpi
                label='Pallets producidos'
                value={fmtNum(totalProdPallets)}
                sub={`${fmtNum(totalProdCajasIndicador)} cajas · ${fmtKg(totalProdKg)}${totalProdColas > 0 ? ` (incluye ${fmtNum(totalProdColas)} colas)` : ""}`}
                color={COLORS.purple}
              />
              <Kpi
                label='Embarcado'
                value={`${fmtNum(totalEmbPallets)} pallets`}
                sub={`${fmtNum(embarques.length)} embarques · ${fmtNum(totalEmbCajas)} cajas`}
                color={COLORS.primary}
              />
              <Kpi
                label='Rezaga generada'
                value={fmtKg(totalRezagaIndicadorKg)}
                sub={`Lavado: ${fmtKg(totalRezagaLavadoKg)} · Producción: ${fmtKg(totalRezagaProduccionKg)}`}
                color={COLORS.rose}
              />
              <Kpi
                label='% Rezaga'
                value={
                  baseGeneralRezagaKg > 0 || totalProcesadoKg > 0
                    ? `${rezagaPctResumen.toFixed(1)}%`
                    : "—"
                }
                sub={`Lavado: ${rezagaLavadoPctDelLavado.toFixed(1)}% · Producción: ${rezagaProduccionPctDelProcesado.toFixed(1)}%`}
                color={COLORS.amber}
              />
              <Kpi
                label='Rezaga Acumulada en piso'
                value={fmtKg(rezagaAlmacenPendienteKg)}
                color={COLORS.blue}
              />
            </View>
          </Section>

          {/* Recepciones (agrupadas por productor + variedad + lote) */}
          <Section
            title='Recepciones'
            color={COLORS.primary}
            subtitle={`${recepciones.length} recepciones · ${fmtNum(totalRecepUds)} uds · ${fmtKg(totalRecepKg)}`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 1.0, key: "fecha" },
                { header: "Productor", flex: 1.8, key: "productor" },
                { header: "Variedad", flex: 1.2, key: "variedad" },
                { header: "Lote", flex: 1.2, key: "lote" },
                {
                  header: "Recep.",
                  flex: 0.7,
                  key: "recepciones",
                  align: "right",
                },
                { header: "Cant.", flex: 0.8, key: "cantidad", align: "right" },
                { header: "T. Carga", flex: 1.2, key: "tipoCarga" },
                {
                  header: "P. Básc.",
                  flex: 1,
                  key: "pesoBascula",
                  align: "right",
                },
                {
                  header: "P. Est.",
                  flex: 1,
                  key: "pesoRecibido",
                  align: "right",
                },
              ]}
              rows={recepcionesRows.slice(0, 80).map((r) => ({
                fecha: r.fecha || "—",
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                recepciones: fmtNum(r.recepciones),
                cantidad: fmtNum(r.cantidad),
                tipoCarga: r.tipoCarga,
                pesoBascula: r.pesoBascula > 0 ? fmtNum(r.pesoBascula, 1) : "—",
                pesoRecibido:
                  r.pesoBascula > 0
                    ? "—"
                    : r.pesoRecibido > 0
                      ? fmtNum(r.pesoRecibido, 1)
                      : "—",
              }))}
              totals={{
                recepciones: fmtNum(
                  recepcionesRows.reduce((s, r) => s + (r.recepciones || 0), 0),
                ),
                cantidad: fmtNum(
                  recepcionesRows.reduce((s, r) => s + (r.cantidad || 0), 0),
                ),
                pesoBascula: fmtNum(
                  recepcionesRows.reduce((s, r) => s + (r.pesoBascula || 0), 0),
                  1,
                ),
                pesoRecibido: fmtNum(
                  recepcionesRows.reduce(
                    (s, r) => s + (r.pesoBascula > 0 ? 0 : r.pesoRecibido || 0),
                    0,
                  ),
                  1,
                ),
              }}
            />
          </Section>

          {/* Salidas pendientes de descarga (en planta, sin recepción registrada) */}
          {salidasPendienteDescarga.length > 0 && (
            <Section
              title='Pendientes de Descarga'
              color={COLORS.amber}
              subtitle={`${salidasPendienteDescarga.length} salida(s) confirmadas en planta sin descargar · ${salidasPendienteDescarga.reduce((s, x) => s + (parseInt(x?.cantidad || 0) || 0), 0)} uds`}
            >
              <Table
                columns={[
                  { header: "Folio Salida", flex: 1.1, key: "folio" },
                  { header: "Fecha", flex: 0.9, key: "fecha" },
                  { header: "Productor", flex: 1.6, key: "productor" },
                  { header: "Variedad", flex: 1.0, key: "variedad" },
                  { header: "Lote", flex: 1.0, key: "lote" },
                  { header: "T. Carga", flex: 1.1, key: "tipoCarga" },
                  {
                    header: "Cant.",
                    flex: 0.7,
                    key: "cantidad",
                    align: "right",
                  },
                  { header: "Vehículo", flex: 1.0, key: "vehiculo" },
                ]}
                rows={salidasPendienteDescarga.map((s) => ({
                  folio: s?.folioSalida ?? s?.folio_salida ?? `#${s?.id}`,
                  fecha:
                    String(
                      s?.fecha ?? s?.fechaSalida ?? s?.createdAt ?? "",
                    ).split("T")[0] || "—",
                  productor: s?.productor
                    ? `${s.productor.nombre || ""} ${s.productor.apellido || ""}`.trim()
                    : "—",
                  variedad:
                    s?.etapa?.variedad?.nombre ||
                    s?.variedad?.nombre ||
                    s?.variedadNombre ||
                    "—",
                  lote:
                    s?.lote?.nombre ||
                    (s?.lote?.numeroLote ? `Lote ${s.lote.numeroLote}` : "—"),
                  tipoCarga: s?.tipoCarga?.nombre ?? "—",
                  cantidad: String(s?.cantidad ?? "—"),
                  vehiculo: s?.vehiculo ?? "—",
                }))}
              />
            </Section>
          )}

          {/* Pipeline de Fruta */}
          {showLavadoPipeline ? (
            <Section
              title='Pipeline de Fruta'
              color={COLORS.blue}
              subtitle={`Estado histórico al corte del ${asOfDate || to}`}
            >
              {/* Timeline horizontal: 4 etapas conectadas por flechas */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "stretch",
                  marginTop: 4,
                  marginBottom: 10,
                }}
                wrap={false}
              >
                {/* Etapa 1 — Pendiente de lavar */}
                <View
                  style={{
                    flex: 1,
                    borderRadius: 6,
                    borderWidth: 1.5,
                    borderColor: "#FCD34D",
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#D97706",
                      borderTopLeftRadius: 5,
                      borderTopRightRadius: 5,
                      paddingVertical: 5,
                      paddingHorizontal: 6,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 6,
                        fontWeight: "bold",
                        color: "#fff",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Pendiente de lavar
                    </Text>
                    <Text
                      style={{ fontSize: 5.5, color: "#FEF3C7", marginTop: 1 }}
                    >
                      En recepción
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: "#FFFBEB",
                      borderBottomLeftRadius: 5,
                      borderBottomRightRadius: 5,
                      paddingVertical: 8,
                      paddingHorizontal: 6,
                      alignItems: "center",
                      flexGrow: 1,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "bold",
                        color: "#92400E",
                      }}
                    >
                      {fmtKg(pendientesLavadoKg)}
                    </Text>
                    <Text
                      style={{
                        fontSize: 7,
                        color: "#B45309",
                        marginTop: 3,
                      }}
                    >
                      {fmtNum(pendientesLavado)} folios
                    </Text>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "bold",
                        color: "#B45309",
                        marginTop: 3,
                      }}
                    >
                      {`${fmtNum(pendientesLavadoCajas ?? 0)} cajas`}
                    </Text>
                    <Text
                      style={{
                        fontSize: 5.5,
                        color: "#92400E",
                        marginTop: 1,
                      }}
                    >
                      {pendientesLavadoTipoInfo || "Sin tipo"}
                    </Text>
                  </View>
                </View>

                {/* Flecha 1→2 */}
                <View
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                    width: 18,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={{
                        width: 8,
                        height: 1.5,
                        backgroundColor: "#CBD5E1",
                      }}
                    />
                    <View
                      style={{
                        width: 0,
                        height: 0,
                        borderTopWidth: 5,
                        borderTopColor: "transparent",
                        borderBottomWidth: 5,
                        borderBottomColor: "transparent",
                        borderLeftWidth: 7,
                        borderLeftColor: "#CBD5E1",
                      }}
                    />
                  </View>
                </View>

                {/* Etapa 2 — Lavado ✓ / Pendiente hidrotérmico */}
                <View
                  style={{
                    flex: 1,
                    borderRadius: 6,
                    borderWidth: 1.5,
                    borderColor: "#93C5FD",
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#2563EB",
                      borderTopLeftRadius: 5,
                      borderTopRightRadius: 5,
                      paddingVertical: 5,
                      paddingHorizontal: 6,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 6,
                        fontWeight: "bold",
                        color: "#fff",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Lavado ✓
                    </Text>
                    <Text
                      style={{ fontSize: 5.5, color: "#BFDBFE", marginTop: 1 }}
                    >
                      Pend. hidrotérmico
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: "#EFF6FF",
                      borderBottomLeftRadius: 5,
                      borderBottomRightRadius: 5,
                      paddingVertical: 8,
                      paddingHorizontal: 6,
                      alignItems: "center",
                      flexGrow: 1,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "bold",
                        color: "#1D4ED8",
                      }}
                    >
                      {fmtKg(pipelineKg?.lavado ?? 0)}
                    </Text>
                    <Text
                      style={{
                        fontSize: 7,
                        color: "#3B82F6",
                        marginTop: 3,
                      }}
                    >
                      {fmtNum(pipelineCounts?.lavado ?? 0)} folios
                    </Text>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "bold",
                        color: "#3B82F6",
                        marginTop: 3,
                      }}
                    >
                      {`${fmtNum(pipelineStageInfo?.lavado?.cajas ?? 0)} cajas`}
                    </Text>
                    <Text
                      style={{
                        fontSize: 5.5,
                        color: "#1E40AF",
                        marginTop: 1,
                      }}
                    >
                      {pipelineStageInfo?.lavado?.tipoCargaLabel || "Sin tipo"}
                    </Text>
                  </View>
                </View>

                {/* Flecha 2→3 */}
                <View
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                    width: 18,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={{
                        width: 8,
                        height: 1.5,
                        backgroundColor: "#CBD5E1",
                      }}
                    />
                    <View
                      style={{
                        width: 0,
                        height: 0,
                        borderTopWidth: 5,
                        borderTopColor: "transparent",
                        borderBottomWidth: 5,
                        borderBottomColor: "transparent",
                        borderLeftWidth: 7,
                        borderLeftColor: "#CBD5E1",
                      }}
                    />
                  </View>
                </View>

                {/* Etapa 3 — En reposo / Enfriando */}
                <View
                  style={{
                    flex: 1,
                    borderRadius: 6,
                    borderWidth: 1.5,
                    borderColor: "#5EEAD4",
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#0D9488",
                      borderTopLeftRadius: 5,
                      borderTopRightRadius: 5,
                      paddingVertical: 5,
                      paddingHorizontal: 6,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 6,
                        fontWeight: "bold",
                        color: "#fff",
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                      }}
                    >
                      Reposo / Listo
                    </Text>
                    <Text
                      style={{ fontSize: 5.5, color: "#CCFBF1", marginTop: 1 }}
                    >
                      Post hidrotérmico y listo a proceso
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: "#F0FDFA",
                      borderBottomLeftRadius: 5,
                      borderBottomRightRadius: 5,
                      paddingVertical: 8,
                      paddingHorizontal: 6,
                      alignItems: "center",
                      flexGrow: 1,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "bold",
                        color: "#0F766E",
                      }}
                    >
                      {fmtKg(pipelineReposoListo?.kg ?? 0)}
                    </Text>
                    <Text
                      style={{
                        fontSize: 7,
                        color: "#0D9488",
                        marginTop: 3,
                      }}
                    >
                      {fmtNum(pipelineReposoListo?.folios ?? 0)} folios
                    </Text>
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "bold",
                        color: "#0D9488",
                        marginTop: 3,
                      }}
                    >
                      {`${fmtNum(pipelineReposoListo?.cajas ?? 0)} cajas`}
                    </Text>
                    <Text
                      style={{
                        fontSize: 5.5,
                        color: "#0F766E",
                        marginTop: 1,
                      }}
                    >
                      {pipelineReposoListo?.tipoCargaLabel || "Sin tipo"}
                    </Text>
                  </View>
                </View>
              </View>
              {/* Detalle por folio agrupado por etapa */}
              <Table
                columns={[
                  { header: "Fecha", flex: 1.0, key: "fecha" },
                  { header: "Etapa", flex: 1, key: "etapa" },
                  { header: "T. Carga", flex: 1, key: "tipoCarga" },
                  { header: "Productor", flex: 1.2, key: "productor" },
                  { header: "Variedad", flex: 0.9, key: "variedad" },
                  { header: "Lote", flex: 0.9, key: "lote" },
                  { header: "Lote Emp.", flex: 1.0, key: "loteEmpaque" },
                  { header: "Fol.", flex: 0.6, key: "folios", align: "right" },
                  {
                    header: "Cant.",
                    flex: 0.8,
                    key: "cantidad",
                    align: "right",
                  },
                  { header: "Kilos", flex: 0.8, key: "kg", align: "right" },
                ]}
                rows={pipelineRows.slice(0, 120).map((r) => ({
                  fecha: r.fecha || "—",
                  etapa: r.etapa,
                  tipoCarga: r.tipoCarga,
                  productor: r.productor,
                  variedad: r.variedad,
                  lote: r.lote,
                  loteEmpaque: r.loteEmpaque,
                  folios: fmtNum(r.folios),
                  cantidad: fmtNum(r.cantidad),
                  kg: fmtKg(r.kg),
                }))}
                totals={{
                  folios: fmtNum(
                    pipelineRows.reduce((s, r) => s + (r.folios || 0), 0),
                  ),
                  cantidad: fmtNum(
                    pipelineRows.reduce((s, r) => s + (r.cantidad || 0), 0),
                  ),
                  kg: fmtKg(pipelineRows.reduce((s, r) => s + (r.kg || 0), 0)),
                }}
                emptyMessage='Sin fruta en pipeline al cierre'
              />
            </Section>
          ) : null}

          {showLavadoPipeline ? (
            <Section title='Lavado del Día (Histórico)' color={COLORS.blue}>
              <Table
                columns={[
                  { header: "Fecha", flex: 0.9, key: "fecha" },
                  { header: "T. Carga", flex: 1.1, key: "tipoCarga" },
                  { header: "Productor", flex: 1.4, key: "productor" },
                  { header: "Variedad", flex: 0.9, key: "variedad" },
                  { header: "Lote", flex: 0.9, key: "lote" },
                  { header: "Lote Emp.", flex: 1.0, key: "loteEmpaque" },
                  { header: "Fol.", flex: 0.6, key: "folios", align: "right" },
                  {
                    header: "Cajas",
                    flex: 0.7,
                    key: "cantidad",
                    align: "right",
                  },
                  { header: "Kilos", flex: 0.8, key: "kg", align: "right" },
                ]}
                rows={lavadoHistoricoRows.slice(0, 120).map((r) => ({
                  fecha: r.fecha,
                  tipoCarga: r.tipoCarga,
                  productor: r.productor,
                  variedad: r.variedad,
                  lote: r.lote,
                  loteEmpaque: r.loteEmpaque,
                  folios: fmtNum(r.folios),
                  cantidad: fmtNum(r.cantidad),
                  kg: fmtKg(r.kg),
                }))}
                totals={{
                  folios: fmtNum(
                    lavadoHistoricoRows.reduce(
                      (s, r) => s + (r.folios || 0),
                      0,
                    ),
                  ),
                  cantidad: fmtNum(
                    lavadoHistoricoRows.reduce(
                      (s, r) => s + (r.cantidad || 0),
                      0,
                    ),
                  ),
                  kg: fmtKg(
                    lavadoHistoricoRows.reduce((s, r) => s + (r.kg || 0), 0),
                  ),
                }}
                emptyMessage='Sin movimientos a lavado en el periodo'
              />
            </Section>
          ) : null}

          <Section
            title='Piso'
            color={COLORS.amber}
            subtitle={`${fmtNum(totalPisoPendienteFolios)} folios · ${pisoCantidadResumen || `${fmtNum(totalPisoPendienteCajas)} cajas`} pendientes · ${fmtKg(totalPisoPendienteKg)}`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Variedad", flex: 0.9, key: "variedad" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "Lote Emp.", flex: 1.0, key: "loteEmpaque" },
                { header: "T. Carga", flex: 1.1, key: "tipoCarga" },
                {
                  header: "Cantidad",
                  flex: 0.8,
                  key: "cantidad",
                  align: "right",
                },
                {
                  header: "Kilos",
                  flex: 0.8,
                  key: "kg",
                  align: "right",
                },
              ]}
              rows={pisoRows
                .slice(0, 120)
                .map((r) => ({
                  fecha: r.fecha || "—",
                  productor: r.productor,
                  variedad: r.variedad,
                  lote: r.lote,
                  loteEmpaque: r.loteEmpaque,
                  tipoCarga: r.tipoCarga,
                  cantidad: fmtNum(r.cantidad),
                  kg: fmtKg(r.kg),
                }))
                .concat(
                  salidasPendienteDescarga.map((s) => ({
                    fecha:
                      String(
                        s?.fecha ?? s?.fechaSalida ?? s?.createdAt ?? "",
                      ).split("T")[0] || "—",
                    productor: s?.productor
                      ? `${s.productor.nombre || ""} ${s.productor.apellido || ""}`.trim()
                      : "—",
                    variedad:
                      s?.etapa?.variedad?.nombre ||
                      s?.variedad?.nombre ||
                      s?.variedadNombre ||
                      "—",
                    lote:
                      s?.lote?.nombre ||
                      (s?.lote?.numeroLote ? `Lote ${s.lote.numeroLote}` : "—"),
                    loteEmpaque: "—",
                    tipoCarga: `${s?.tipoCarga?.nombre ?? "—"} [Pend.Desc.]`,
                    cantidad: String(s?.cantidad ?? "—"),
                    kg: "—",
                  })),
                )}
              totals={{
                folios: fmtNum(totalPisoPendienteFolios),
                cantidad: fmtNum(totalPisoPendienteCajas),
                kg: fmtKg(totalPisoPendienteKg),
              }}
              emptyMessage='Sin pendientes en piso para el siguiente día'
            />
          </Section>

          {/* Producción agrupada */}
          <Section title='Producción' color={COLORS.emerald}>
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                {
                  header: "Presentación (caja)",
                  flex: 1.3,
                  key: "presentacion",
                },
                {
                  header: "Presentación (pallet)",
                  flex: 1.3,
                  key: "presentacionPallet",
                },
                { header: "Marca", flex: 1.0, key: "marca" },
                { header: "Calibre", flex: 0.6, key: "calibre" },
                { header: "Variedad", flex: 1.0, key: "variedad" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "Lote Emp.", flex: 1.0, key: "loteEmpaque" },
                {
                  header: "Pallets",
                  flex: 0.6,
                  key: "pallets",
                  align: "right",
                },
                { header: "Cajas", flex: 0.7, key: "cajas", align: "right" },
                { header: "Colas", flex: 0.6, key: "colas", align: "right" },
              ]}
              rows={produccionRows.slice(0, 100).map((p) => ({
                fecha: p.fecha || "—",
                presentacion: p.presentacion,
                presentacionPallet: p.presentacionPallet || "—",
                marca: p.marca,
                calibre: p.calibre,
                variedad: p.variedad,
                productor: p.productor,
                lote: p.lote,
                loteEmpaque: p.loteEmpaque,
                pallets: p.pallets > 0 ? fmtNum(p.pallets) : "—",
                cajas: fmtNum(p.cajas),
                colas: p.colas > 0 ? fmtNum(p.colas) : "—",
              }))}
              totals={{
                pallets: fmtNum(
                  produccionRows.reduce((s, r) => s + (r.pallets || 0), 0),
                ),
                cajas: fmtNum(
                  produccionRows.reduce((s, r) => s + (r.cajas || 0), 0),
                ),
                colas: fmtNum(
                  produccionRows.reduce((s, r) => s + (r.colas || 0), 0),
                ),
              }}
              emptyMessage='Sin producción en el rango'
            />
          </Section>

          {/* Cuarto Frío agrupado (mismo que producción, filtrado) */}
          <Section title='Cuarto Frío' color={COLORS.blue}>
            {cuartoFrioResumenPresentacionPallet.length === 0 ? (
              <Text style={styles.tEmpty}>
                Sin resumen de pallets en cuarto frío
              </Text>
            ) : (
              <View style={styles.cfIndicatorGrid}>
                {cuartoFrioResumenPresentacionPallet
                  .slice(0, 30)
                  .map((r, idx) => (
                    <View
                      key={`${r.presentacionPallet}__${r.calibre}__${r.variedad}__${r.marca}__${idx}`}
                      style={styles.cfIndicatorCard}
                    >
                      <Text style={styles.cfIndicatorTop}>
                        Presentación pallet
                      </Text>
                      <Text style={styles.cfIndicatorMain}>
                        {r.presentacionPallet || "—"}
                      </Text>
                      <Text style={styles.cfIndicatorMeta}>
                        Calibre: {r.calibre || "—"}
                      </Text>
                      <Text style={styles.cfIndicatorMeta}>
                        Variedad: {r.variedad || "—"}
                      </Text>
                      <Text style={styles.cfIndicatorMeta}>
                        Marca: {r.marca || "—"}
                      </Text>
                      <Text style={styles.cfIndicatorTotals}>
                        {fmtNum(r.pallets)} pallets · {fmtNum(r.cajas)} cajas
                      </Text>
                    </View>
                  ))}
              </View>
            )}

            <Text style={styles.sectionSubtitle}>Detalle cuarto frío</Text>

            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                {
                  header: "Presentación (caja)",
                  flex: 1.3,
                  key: "presentacion",
                },
                {
                  header: "Presentación (pallet)",
                  flex: 1.3,
                  key: "presentacionPallet",
                },
                { header: "Marca", flex: 1.0, key: "marca" },
                { header: "Calibre", flex: 0.6, key: "calibre" },
                { header: "Variedad", flex: 1.0, key: "variedad" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "Lote Emp.", flex: 1.0, key: "loteEmpaque" },
                {
                  header: "Pallets",
                  flex: 0.6,
                  key: "pallets",
                  align: "right",
                },
                { header: "Cajas", flex: 0.7, key: "cajas", align: "right" },
                { header: "Colas", flex: 0.6, key: "colas", align: "right" },
              ]}
              rows={cuartoFrioRows.slice(0, 100).map((p) => ({
                fecha: p.fecha || "—",
                presentacion: p.presentacion,
                presentacionPallet: p.presentacionPallet || "—",
                marca: p.marca,
                calibre: p.calibre,
                variedad: p.variedad,
                productor: p.productor,
                lote: p.lote,
                loteEmpaque: p.loteEmpaque,
                pallets: p.pallets > 0 ? fmtNum(p.pallets) : "—",
                cajas: fmtNum(p.cajas),
                colas: p.colas > 0 ? fmtNum(p.colas) : "—",
              }))}
              totals={{
                pallets: fmtNum(
                  cuartoFrioRows.reduce((s, r) => s + (r.pallets || 0), 0),
                ),
                cajas: fmtNum(
                  cuartoFrioRows.reduce((s, r) => s + (r.cajas || 0), 0),
                ),
                colas: fmtNum(
                  cuartoFrioRows.reduce((s, r) => s + (r.colas || 0), 0),
                ),
              }}
              emptyMessage='Sin pallets en cuarto frío'
            />
          </Section>

          {/* Embarques agrupados */}
          <Section title='Embarques y Manifiestos' color={COLORS.blue}>
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Manifiesto", flex: 1.2, key: "manifiesto" },
                {
                  header: "Presentación (caja)",
                  flex: 1.3,
                  key: "presentacion",
                },
                {
                  header: "Presentación (pallet)",
                  flex: 1.3,
                  key: "presentacionPallet",
                },
                { header: "Marca", flex: 1.1, key: "marca" },
                { header: "Calibre", flex: 0.7, key: "calibre" },
                { header: "Variedad", flex: 1.1, key: "variedad" },
                {
                  header: "Pallets",
                  flex: 0.8,
                  key: "pallets",
                  align: "right",
                },
                { header: "Cajas", flex: 0.8, key: "cajas", align: "right" },
              ]}
              rows={embarquesRows.slice(0, 100).map((e) => ({
                fecha: e.fecha || "—",
                manifiesto: e.manifiesto,
                presentacion: e.presentacion,
                presentacionPallet: e.presentacionPallet || "—",
                marca: e.marca,
                calibre: e.calibre,
                variedad: e.variedad,
                pallets: fmtNum(e.pallets),
                cajas: fmtNum(e.cajas),
              }))}
              totals={{
                pallets: fmtNum(
                  embarquesRows.reduce((s, r) => s + (r.pallets || 0), 0),
                ),
                cajas: fmtNum(
                  embarquesRows.reduce((s, r) => s + (r.cajas || 0), 0),
                ),
              }}
              emptyMessage='Sin embarques en el rango'
            />
          </Section>

          {/* Calidad (solo para cultivo Elote) */}
          {isCultivoElote ? (
            <Section
              title='Calidad'
              color={COLORS.purple}
              subtitle={`${fmtNum(totalMuestreos || 0)} muestreos · ${fmtNum(totalMuestras || 0)} muestras`}
            >
              <View style={styles.statsRow}>
                <Stat label='Muestreos' value={fmtNum(totalMuestreos || 0)} />
                <Stat
                  label='Muestras evaluadas'
                  value={fmtNum(totalMuestras || 0)}
                />
                <Stat
                  label='Promedio % cumple'
                  value={
                    promedioCalidad === null || promedioCalidad === undefined
                      ? "—"
                      : `${Number(promedioCalidad).toFixed(1)}%`
                  }
                />
              </View>

              <Table
                columns={[
                  { header: "Fecha", flex: 0.9, key: "fecha" },
                  { header: "Folio", flex: 1.0, key: "folio" },
                  { header: "Productor", flex: 1.4, key: "productor" },
                  { header: "Variedad", flex: 1.0, key: "variedad" },
                  { header: "Lote", flex: 1.0, key: "lote" },
                  {
                    header: "Muestra",
                    flex: 0.8,
                    key: "muestra",
                    align: "right",
                  },
                  {
                    header: "Cumple",
                    flex: 0.8,
                    key: "cumple",
                    align: "right",
                  },
                  {
                    header: "No cumple",
                    flex: 0.9,
                    key: "noCumple",
                    align: "right",
                  },
                  {
                    header: "% cumple",
                    flex: 0.9,
                    key: "porcentaje",
                    align: "right",
                  },
                ]}
                rows={(calidadMuestras || []).slice(0, 140).map((m) => ({
                  fecha: m.fecha || "—",
                  folio: m.folio || "—",
                  productor: m.productor || "—",
                  variedad: m.variedad || "—",
                  lote: m.lote || "—",
                  muestra: fmtNum(m.muestra || 0),
                  cumple: fmtNum(m.cumple || 0),
                  noCumple:
                    m.noCumplePct === null || m.noCumplePct === undefined
                      ? "—"
                      : `${Number(m.noCumplePct).toFixed(1)}%`,
                  porcentaje:
                    m.porcentaje === null || m.porcentaje === undefined
                      ? "—"
                      : `${Number(m.porcentaje).toFixed(1)}%`,
                }))}
                totals={{
                  muestra: fmtNum(
                    (calidadMuestras || []).reduce(
                      (s, r) => s + (Number(r.muestra) || 0),
                      0,
                    ),
                  ),
                  cumple: fmtNum(
                    (calidadMuestras || []).reduce(
                      (s, r) => s + (Number(r.cumple) || 0),
                      0,
                    ),
                  ),
                  noCumple: fmtNum(
                    (() => {
                      const muestras = calidadMuestras || [];
                      const totalMuestra = muestras.reduce(
                        (s, r) => s + (Number(r.muestra) || 0),
                        0,
                      );
                      const totalNoCumple = muestras.reduce(
                        (s, r) => s + (Number(r.noCumple) || 0),
                        0,
                      );
                      return totalMuestra > 0
                        ? (totalNoCumple / totalMuestra) * 100
                        : 0;
                    })(),
                    1,
                  ),
                }}
                emptyMessage='Sin muestras de calidad en el rango'
              />
            </Section>
          ) : null}

          {/* Rezaga de lavado */}
          <Section title='Rezaga de lavado' color={COLORS.rose}>
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Productor", flex: 1.6, key: "productor" },
                { header: "Variedad", flex: 1.1, key: "variedad" },
                { header: "Lote", flex: 1, key: "lote" },
                { header: "Lote Emp.", flex: 1.1, key: "loteEmpaque" },
                { header: "Subtipo", flex: 1, key: "subtipo" },
                { header: "T. Carga", flex: 1.2, key: "tipoCarga" },
                { header: "Kilos", flex: 1, key: "kg", align: "right" },
                {
                  header: "% Lavado",
                  flex: 0.8,
                  key: "pct",
                  align: "right",
                },
              ]}
              rows={(rezagaLavadoRows || []).slice(0, 80).map((r) => ({
                fecha: r.fecha || "—",
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                loteEmpaque: r.loteEmpaque,
                subtipo: r.subtipo,
                tipoCarga: r.tipoCarga,
                kg: fmtKg(r.kg),
                pct:
                  baseRezagaLavadoKg > 0
                    ? `${((r.kg / baseRezagaLavadoKg) * 100).toFixed(1)}%`
                    : "—",
              }))}
              totals={{
                kg: fmtKg(totalRezagaLavadoRowsKg),
                pct:
                  baseRezagaLavadoKg > 0
                    ? `${((totalRezagaLavadoRowsKg / baseRezagaLavadoKg) * 100).toFixed(1)}%`
                    : "—",
              }}
              emptyMessage='Sin rezaga de lavado en el rango'
            />
          </Section>

          {/* Rezaga de producción */}
          <Section title='Rezaga de producción' color={COLORS.rose}>
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Productor", flex: 1.6, key: "productor" },
                { header: "Variedad", flex: 1.1, key: "variedad" },
                { header: "Lote", flex: 1, key: "lote" },
                { header: "Lote Emp.", flex: 1.1, key: "loteEmpaque" },
                { header: "Subtipo", flex: 1, key: "subtipo" },
                { header: "T. Carga", flex: 1.2, key: "tipoCarga" },
                { header: "Kilos", flex: 1, key: "kg", align: "right" },
                {
                  header: "% Producción",
                  flex: 0.8,
                  key: "pct",
                  align: "right",
                },
              ]}
              rows={(rezagaProduccionRows || []).slice(0, 80).map((r) => ({
                fecha: r.fecha || "—",
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                loteEmpaque: r.loteEmpaque,
                subtipo: r.subtipo,
                tipoCarga: r.tipoCarga,
                kg: fmtKg(r.kg),
                pct:
                  totalProcesadoKg > 0
                    ? `${((r.kg / totalProcesadoKg) * 100).toFixed(1)}%`
                    : "—",
              }))}
              totals={{
                kg: fmtKg(totalRezagaProduccionRowsKg),
                pct:
                  totalProcesadoKg > 0
                    ? `${((totalRezagaProduccionRowsKg / totalProcesadoKg) * 100).toFixed(1)}%`
                    : "—",
              }}
              emptyMessage='Sin rezaga de producción en el rango'
            />
          </Section>

          {/* Salida de rezaga: detalle por folio con origen */}
          <Section
            title='Salida de Rezaga'
            color={COLORS.amber}
            subtitle={`${salidasRezagaDetalle?.length ?? 0} registro(s) · Total: ${fmtKg(totalVentaRezagaKg)}`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Folio", flex: 1.0, key: "folio" },
                { header: "Tipo salida", flex: 1.1, key: "tipoSalida" },
                { header: "Productor", flex: 1.7, key: "productor" },
                { header: "Variedad", flex: 1.3, key: "variedad" },
                { header: "Lote", flex: 1.1, key: "lote" },
                { header: "Lote Emp.", flex: 1.2, key: "loteEmpaque" },
                {
                  header: "Kg salida",
                  flex: 0.9,
                  key: "kg",
                  align: "right",
                },
              ]}
              rows={(salidasRezagaDetalle || []).slice(0, 100).map((v) => ({
                fecha: v.fecha || "—",
                folio: v.folio,
                tipoSalida: v.tipoSalida,
                productor: v.productor,
                variedad: v.variedad,
                lote: v.lote,
                loteEmpaque: v.loteEmpaque,
                kg: fmtKg(v.kg),
              }))}
              totals={{
                kg: fmtKg(totalVentaRezagaKg),
              }}
              emptyMessage='Sin salidas de rezaga en el rango'
            />
          </Section>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            SENTINEL 3.0 · Reporte generado automáticamente
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
};

export default CierreEmpaquePDF;

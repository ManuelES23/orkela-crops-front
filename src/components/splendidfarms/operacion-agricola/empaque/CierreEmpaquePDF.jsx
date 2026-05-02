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

const Section = ({ title, subtitle, color = COLORS.primary, children }) => (
  <View minPresenceAhead={36}>
    <View style={styles.sectionHeader} wrap={false}>
      <View style={styles.sectionTitle}>
        <View style={[styles.sectionBar, { backgroundColor: color }]} />
        <Text style={styles.sectionTitleText}>{title}</Text>
      </View>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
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
  data,
}) => {
  const {
    recepciones,
    recepcionesRows,
    totalRecepKg,
    totalRecepKgEfectivo,
    totalRecepUds,
    pipelineRows,
    pipelineKg,
    pipelineCounts,
    totalLavadoKg,
    totalLavadoHistoricoKg,
    pendientesLavado,
    pendientesLavadoKg,
    lavadoHistoricoRows,
    pisoRows,
    totalPisoPendienteFolios,
    totalPisoPendienteCajas,
    totalPisoPendienteKg,
    totalProdPallets,
    totalProdCajas,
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
    rezagaRows,
    ventaRezagaRows,
    totalMuestreos,
    totalMuestras,
    promedioCalidad,
    calidadMuestras,
  } = data;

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

  const rezagaLavadoPctDelTotalRezaga =
    totalRezagaIndicadorKg > 0
      ? (totalRezagaLavadoKg / totalRezagaIndicadorKg) * 100
      : 0;
  const rezagaProduccionPctDelTotalRezaga =
    totalRezagaIndicadorKg > 0
      ? (totalRezagaProduccionKg / totalRezagaIndicadorKg) * 100
      : 0;

  const rezagaLavadoPctDelLavado =
    totalLavadoFoliosKg > 0
      ? (totalRezagaLavadoKg / totalLavadoFoliosKg) * 100
      : 0;
  const rezagaProduccionPctDelLavado =
    totalLavadoFoliosKg > 0
      ? (totalRezagaProduccionKg / totalLavadoFoliosKg) * 100
      : 0;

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
              <Text style={styles.headerTitle}>Cierre del Día · Empaque</Text>
              <Text style={styles.headerSubtitle}>{label}</Text>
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
              <Kpi
                label='Total lavado'
                value={fmtKg(totalLavadoHistoricoKg)}
                color={COLORS.amber}
              />
              <Kpi
                label='Procesado'
                value={fmtKg(totalProdKg)}
                sub={`${fmtNum(totalProdCajas)} cajas`}
                color={COLORS.emerald}
              />
              <Kpi
                label='Pallets producidos'
                value={fmtNum(totalProdPallets)}
                sub={`${fmtNum(totalProdCajas)} cajas · ${fmtKg(totalProdKg)}`}
                color={COLORS.purple}
              />
              <Kpi
                label='Embarcado'
                value={`${fmtNum(totalEmbPallets)} pallets`}
                sub={`${fmtNum(embarques.length)} embarques · ${manifiestos.length} manifiestos`}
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
                  totalLavadoFoliosKg > 0
                    ? `${((totalRezagaIndicadorKg / totalLavadoFoliosKg) * 100).toFixed(1)}%`
                    : "—"
                }
                sub={`Lavado: ${rezagaLavadoPctDelLavado.toFixed(1)}% · Producción: ${rezagaProduccionPctDelLavado.toFixed(1)}%`}
                color={COLORS.amber}
              />
              <Kpi
                label='Rezaga en almacén'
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
                { header: "Tipo de carga", flex: 1.2, key: "tipoCarga" },
                {
                  header: "Peso Báscula",
                  flex: 1,
                  key: "pesoBascula",
                  align: "right",
                },
                {
                  header: "Peso Estimado",
                  flex: 1,
                  key: "pesoRecibido",
                  align: "right",
                },
              ]}
              rows={recepcionesRows.slice(0, 80).map((r) => ({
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

          {/* Pipeline de Fruta */}
          <Section
            title='Pipeline de Fruta'
            color={COLORS.blue}
            subtitle='Estado actual en tiempo real — independiente de la fecha del reporte'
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
                    En reposo
                  </Text>
                  <Text
                    style={{ fontSize: 5.5, color: "#CCFBF1", marginTop: 1 }}
                  >
                    Post hidrotérmico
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
                    {fmtKg(pipelineKg?.enfriando ?? 0)}
                  </Text>
                  <Text
                    style={{
                      fontSize: 7,
                      color: "#0D9488",
                      marginTop: 3,
                    }}
                  >
                    {fmtNum(pipelineCounts?.enfriando ?? 0)} folios
                  </Text>
                </View>
              </View>

              {/* Flecha 3→4 */}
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

              {/* Etapa 4 — Listo producción */}
              <View
                style={{
                  flex: 1,
                  borderRadius: 6,
                  borderWidth: 1.5,
                  borderColor: "#6EE7B7",
                }}
              >
                <View
                  style={{
                    backgroundColor: "#059669",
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
                    Listo producción
                  </Text>
                  <Text
                    style={{ fontSize: 5.5, color: "#D1FAE5", marginTop: 1 }}
                  >
                    Listo para empacar
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: "#ECFDF5",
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
                      color: "#065F46",
                    }}
                  >
                    {fmtKg(pipelineKg?.listo_produccion ?? 0)}
                  </Text>
                  <Text
                    style={{
                      fontSize: 7,
                      color: "#059669",
                      marginTop: 3,
                    }}
                  >
                    {fmtNum(pipelineCounts?.listo_produccion ?? 0)} folios
                  </Text>
                </View>
              </View>
            </View>
            {/* Detalle por folio agrupado por etapa */}
            <Table
              columns={[
                { header: "Etapa", flex: 1, key: "etapa" },
                { header: "Tipo de carga", flex: 1, key: "tipoCarga" },
                { header: "Productor", flex: 1.2, key: "productor" },
                { header: "Variedad", flex: 0.9, key: "variedad" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "Folios", flex: 0.6, key: "folios", align: "right" },
                {
                  header: "Cantidad",
                  flex: 0.8,
                  key: "cantidad",
                  align: "right",
                },
                { header: "Kilos", flex: 0.8, key: "kg", align: "right" },
              ]}
              rows={pipelineRows.slice(0, 120).map((r) => ({
                etapa: r.etapa,
                tipoCarga: r.tipoCarga,
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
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

          <Section
            title='Lavado del Día (Histórico)'
            color={COLORS.blue}
            subtitle='Recepciones movidas a lavado en el periodo'
          >
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Tipo de carga", flex: 1.1, key: "tipoCarga" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Variedad", flex: 0.9, key: "variedad" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "Folios", flex: 0.6, key: "folios", align: "right" },
                { header: "Cajas", flex: 0.7, key: "cantidad", align: "right" },
                { header: "Kilos", flex: 0.8, key: "kg", align: "right" },
              ]}
              rows={lavadoHistoricoRows.slice(0, 120).map((r) => ({
                fecha: r.fecha,
                tipoCarga: r.tipoCarga,
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                folios: fmtNum(r.folios),
                cantidad: fmtNum(r.cantidad),
                kg: fmtKg(r.kg),
              }))}
              totals={{
                folios: fmtNum(
                  lavadoHistoricoRows.reduce((s, r) => s + (r.folios || 0), 0),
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

          <Section
            title='Piso'
            color={COLORS.amber}
            subtitle={`${fmtNum(totalPisoPendienteFolios)} folios · ${fmtNum(totalPisoPendienteCajas)} cajas pendientes · ${fmtKg(totalPisoPendienteKg)}`}
          >
            <Table
              columns={[
                { header: "Origen", flex: 1.1, key: "etapa" },
                { header: "Tipo de carga", flex: 1.1, key: "tipoCarga" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Variedad", flex: 0.9, key: "variedad" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "Folios", flex: 0.6, key: "folios", align: "right" },
                {
                  header: "Cajas",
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
              rows={pisoRows.slice(0, 120).map((r) => ({
                etapa: r.etapa,
                tipoCarga: r.tipoCarga,
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                folios: fmtNum(r.folios),
                cantidad: fmtNum(r.cantidad),
                kg: fmtKg(r.kg),
              }))}
              totals={{
                folios: fmtNum(totalPisoPendienteFolios),
                cantidad: fmtNum(totalPisoPendienteCajas),
                kg: fmtKg(totalPisoPendienteKg),
              }}
              emptyMessage='Sin pendientes en piso para el siguiente día'
            />
          </Section>

          {/* Producción agrupada */}
          <Section
            title='Producción'
            color={COLORS.emerald}
            subtitle={`${fmtNum(totalProdPallets)} pallets completos · ${fmtNum(totalProdCajas)} cajas · ${fmtNum(produccionRows.reduce((s, r) => s + (r.colas || 0), 0))} colas · ${fmtKg(totalProdKg)}`}
          >
            <Table
              columns={[
                {
                  header: "Presentación (caja)",
                  flex: 1.5,
                  key: "presentacion",
                },
                { header: "Marca", flex: 1.0, key: "marca" },
                { header: "Calibre", flex: 0.6, key: "calibre" },
                { header: "Variedad", flex: 1.0, key: "variedad" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Lote", flex: 0.9, key: "lote" },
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
                presentacion: p.presentacion,
                marca: p.marca,
                calibre: p.calibre,
                variedad: p.variedad,
                productor: p.productor,
                lote: p.lote,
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
          <Section
            title='Cuarto Frío'
            color={COLORS.blue}
            subtitle={`${fmtNum(totalCuartoFrioPallets)} pallets completos · ${fmtNum(totalCuartoFrioCajas)} cajas en cuarto frío · ${fmtNum(cuartoFrioRows.reduce((s, r) => s + (r.colas || 0), 0))} colas`}
          >
            <Table
              columns={[
                {
                  header: "Presentación (caja)",
                  flex: 1.5,
                  key: "presentacion",
                },
                { header: "Marca", flex: 1.0, key: "marca" },
                { header: "Calibre", flex: 0.6, key: "calibre" },
                { header: "Variedad", flex: 1.0, key: "variedad" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Lote", flex: 0.9, key: "lote" },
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
                presentacion: p.presentacion,
                marca: p.marca,
                calibre: p.calibre,
                variedad: p.variedad,
                productor: p.productor,
                lote: p.lote,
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
          <Section
            title='Embarques y Manifiestos'
            color={COLORS.blue}
            subtitle={`${embarques.length} embarques · ${fmtNum(totalEmbPallets)} pallets · ${fmtNum(totalEmbCajas)} cajas · ${manifiestos.length} manifiestos`}
          >
            <Table
              columns={[
                { header: "Manifiesto", flex: 1.2, key: "manifiesto" },
                {
                  header: "Presentación (caja)",
                  flex: 1.6,
                  key: "presentacion",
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
                manifiesto: e.manifiesto,
                presentacion: e.presentacion,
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

          {/* Rezaga agrupada (sin folio, sin importes) */}
          <Section
            title='Rezaga generada'
            color={COLORS.rose}
            subtitle={`Total generada: ${fmtKg(totalRezagaKg)} · En almacén: ${fmtKg(rezagaAlmacenPendienteKg)}`}
          >
            <Table
              columns={[
                { header: "Productor", flex: 1.6, key: "productor" },
                { header: "Variedad", flex: 1.1, key: "variedad" },
                { header: "Lote", flex: 1, key: "lote" },
                { header: "Subtipo", flex: 1, key: "subtipo" },
                { header: "Tipo de carga", flex: 1.2, key: "tipoCarga" },
                { header: "Kilos", flex: 1, key: "kg", align: "right" },
                { header: "% Lavado", flex: 0.8, key: "pct", align: "right" },
              ]}
              rows={rezagaRows.slice(0, 80).map((r) => ({
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                subtipo: r.subtipo,
                tipoCarga: r.tipoCarga,
                kg: fmtKg(r.kg),
                pct:
                  totalLavadoFoliosKg > 0
                    ? `${((r.kg / totalLavadoFoliosKg) * 100).toFixed(1)}%`
                    : "—",
              }))}
              totals={{
                kg: fmtKg(rezagaRows.reduce((s, r) => s + (r.kg || 0), 0)),
                pct:
                  totalLavadoFoliosKg > 0
                    ? `${((rezagaRows.reduce((s, r) => s + (r.kg || 0), 0) / totalLavadoFoliosKg) * 100).toFixed(1)}%`
                    : "—",
              }}
              emptyMessage='Sin rezaga en el rango'
            />
          </Section>

          {/* Venta de rezaga: solo cantidad por productor + variedad */}
          <Section
            title='Venta de Rezaga'
            color={COLORS.amber}
            subtitle={`Total vendido: ${fmtKg(totalVentaRezagaKg)} (cantidad por productor y variedad)`}
          >
            <Table
              columns={[
                { header: "Productor", flex: 1.8, key: "productor" },
                { header: "Variedad", flex: 1.5, key: "variedad" },
                { header: "Tipo de carga", flex: 1.2, key: "tipoCarga" },
                {
                  header: "Kilos vendidos",
                  flex: 1.2,
                  key: "kg",
                  align: "right",
                },
              ]}
              rows={ventaRezagaRows.slice(0, 80).map((v) => ({
                tipoCarga: v.tipoCarga,
                productor: v.productor,
                variedad: v.variedad,
                kg: fmtKg(v.kg),
              }))}
              totals={{
                kg: fmtKg(ventaRezagaRows.reduce((s, v) => s + (v.kg || 0), 0)),
              }}
              emptyMessage='Sin ventas de rezaga en el rango'
            />
          </Section>

          {/* Calidad por muestras (en piezas) */}
          {totalMuestreos > 0 && (
            <View style={styles.kpiGrid}>
              <Kpi
                label='% Cumple calidad'
                value={
                  promedioCalidad !== null
                    ? `${promedioCalidad.toFixed(1)}%`
                    : "—"
                }
                sub={`${totalMuestreos} muestreos · ${totalMuestras} muestras`}
                color={COLORS.purple}
              />
            </View>
          )}
          <Section
            title='Calidad · Muestras (piezas)'
            color={COLORS.purple}
            subtitle={`${totalMuestreos} muestreos · ${totalMuestras} muestras · % Cumple promedio: ${promedioCalidad !== null ? promedioCalidad.toFixed(1) + "%" : "—"}`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 1, key: "fecha" },
                { header: "Folio", flex: 1.2, key: "folio" },
                { header: "Productor", flex: 1.6, key: "productor" },
                { header: "Variedad", flex: 1.1, key: "variedad" },
                { header: "Lote", flex: 0.9, key: "lote" },
                { header: "#", flex: 0.5, key: "muestra", align: "right" },
                { header: "Conteo", flex: 0.8, key: "conteo", align: "right" },
                { header: "Cumple", flex: 0.8, key: "cumple", align: "right" },
                {
                  header: "No cumple",
                  flex: 0.9,
                  key: "noCumple",
                  align: "right",
                },
                {
                  header: "% Cumple",
                  flex: 0.9,
                  key: "porcentaje",
                  align: "right",
                },
              ]}
              rows={calidadMuestras.slice(0, 100).map((m) => ({
                ...m,
                conteo: fmtNum(m.conteo),
                cumple: fmtNum(m.cumple),
                noCumple: fmtNum(m.noCumple),
                porcentaje:
                  m.porcentaje !== null ? `${m.porcentaje.toFixed(1)}%` : "—",
              }))}
              totals={{
                conteo: fmtNum(
                  calidadMuestras.reduce((s, m) => s + (m.conteo || 0), 0),
                ),
                cumple: fmtNum(
                  calidadMuestras.reduce((s, m) => s + (m.cumple || 0), 0),
                ),
                noCumple: fmtNum(
                  calidadMuestras.reduce((s, m) => s + (m.noCumple || 0), 0),
                ),
                porcentaje:
                  promedioCalidad !== null
                    ? `${promedioCalidad.toFixed(1)}%`
                    : "—",
              }}
              emptyMessage='Sin muestras en el rango'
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

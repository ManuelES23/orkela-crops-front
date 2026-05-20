import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";

Font.register({
  family: "Montserrat",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-400-normal.ttf",
      fontWeight: "normal",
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

const COLORS = {
  primary: "#4f46e5",
  primaryDark: "#3730a3",
  primarySoft: "#eef2ff",
  text: "#111827",
  muted: "#6b7280",
  light: "#9ca3af",
  border: "#e5e7eb",
  zebra: "#f9fafb",
  white: "#ffffff",
  green: "#059669",
  red: "#dc2626",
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
  body: { paddingHorizontal: 28, paddingTop: 14 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 8,
    color: COLORS.muted,
    marginBottom: 8,
  },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 },
  kpi: {
    width: "24%",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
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
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 3,
    color: COLORS.primaryDark,
  },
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

export const KardexEmpaquePDF = ({
  label,
  from,
  to,
  temporada,
  empaque,
  producer,
  rows,
  empresaLogoUrl,
  sentinelLogoUrl,
  generatedAt,
}) => {
  const fechaGen = generatedAt
    ? generatedAt.toLocaleString("es-MX", {
        dateStyle: "long",
        timeStyle: "short",
      })
    : "";

  const totalEntradas = rows
    .filter((r) => r.transactionType === "increase")
    .reduce((s, r) => s + Number(r.quantity || 0), 0);
  const totalSalidas = rows
    .filter((r) => r.transactionType === "decrease")
    .reduce((s, r) => s + Number(r.quantity || 0), 0);
  const saldoFinal = rows.length > 0 ? Number(rows[rows.length - 1].balanceQuantity || 0) : 0;
  const valorFinal = rows.length > 0 ? Number(rows[rows.length - 1].balanceValue || 0) : 0;

  const totalFlex = 10;
  const columns = [
    { header: "Fecha", flex: 1.4, align: "left" },
    { header: "Articulo", flex: 2.2, align: "left" },
    { header: "Tipo", flex: 1.3, align: "left" },
    { header: "Referencia", flex: 1.8, align: "left" },
    { header: "Entrada", flex: 1.1, align: "right" },
    { header: "Salida", flex: 1.1, align: "right" },
    { header: "Saldo", flex: 1.1, align: "right" },
  ];

  return (
    <Document>
      <Page size='A4' style={styles.page} wrap>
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
              <Text style={styles.headerTitle}>Kardex · Empaque</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.headerLabel}>Periodo</Text>
            <Text style={styles.headerValue}>{from === to ? from : `${from} → ${to}`}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Temporada</Text>
            <Text style={styles.metaValue}>{temporada?.nombre || "—"}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Planta</Text>
            <Text style={styles.metaValue}>{empaque?.name || "Todas"}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Productor</Text>
            <Text style={styles.metaValue}>
              {producer
                ? `${producer.nombre || ""} ${producer.apellido || ""}`.trim()
                : "—"}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionTitle}>{label || "Kardex por Productor"}</Text>
          <Text style={styles.sectionSubtitle}>
            Reporte con el mismo formato del cierre diario. Cada registro incluye fecha.
          </Text>

          <View style={styles.kpiGrid}>
            <View style={styles.kpi}>
              <Text style={styles.kpiLabel}>Movimientos</Text>
              <Text style={styles.kpiValue}>{fmtNum(rows.length)}</Text>
            </View>
            <View style={[styles.kpi, { borderLeftColor: COLORS.green }]}>
              <Text style={styles.kpiLabel}>Entradas</Text>
              <Text style={[styles.kpiValue, { color: COLORS.green }]}>{fmtNum(totalEntradas, 2)}</Text>
            </View>
            <View style={[styles.kpi, { borderLeftColor: COLORS.red }]}>
              <Text style={styles.kpiLabel}>Salidas</Text>
              <Text style={[styles.kpiValue, { color: COLORS.red }]}>{fmtNum(totalSalidas, 2)}</Text>
            </View>
            <View style={styles.kpi}>
              <Text style={styles.kpiLabel}>Saldo final</Text>
              <Text style={styles.kpiValue}>{fmtNum(saldoFinal, 2)}</Text>
            </View>
          </View>

          <View style={styles.table}>
            <View style={styles.tHead} wrap={false}>
              {columns.map((col, i) => (
                <Text
                  key={i}
                  style={[
                    styles.tHeadCell,
                    {
                      width: `${(col.flex / totalFlex) * 100}%`,
                      textAlign: col.align,
                    },
                  ]}
                >
                  {col.header}
                </Text>
              ))}
            </View>

            {rows.length === 0 ? (
              <View style={styles.tRow}>
                <Text style={[styles.tCell, { width: "100%", textAlign: "center", color: COLORS.light }]}>Sin movimientos en el periodo</Text>
              </View>
            ) : (
              rows.map((row, idx) => (
                <View
                  key={row.id || idx}
                  style={[styles.tRow, idx % 2 === 1 ? styles.tRowAlt : null]}
                  wrap={false}
                >
                  <Text style={[styles.tCell, { width: `${(1.4 / totalFlex) * 100}%` }]}>
                    {row.movementDate || "-"}
                  </Text>
                  <Text style={[styles.tCell, { width: `${(2.2 / totalFlex) * 100}%` }]}>
                    {row.product?.name || "-"}
                  </Text>
                  <Text style={[styles.tCell, { width: `${(1.3 / totalFlex) * 100}%` }]}>
                    {row.transactionType || "-"}
                  </Text>
                  <Text style={[styles.tCell, { width: `${(1.8 / totalFlex) * 100}%` }]}>
                    {row.documentNumber || "-"}
                  </Text>
                  <Text style={[styles.tCell, { width: `${(1.1 / totalFlex) * 100}%`, textAlign: "right", color: COLORS.green }]}>
                    {row.transactionType === "increase" ? fmtNum(row.quantity, 2) : ""}
                  </Text>
                  <Text style={[styles.tCell, { width: `${(1.1 / totalFlex) * 100}%`, textAlign: "right", color: COLORS.red }]}>
                    {row.transactionType === "decrease" ? fmtNum(row.quantity, 2) : ""}
                  </Text>
                  <Text style={[styles.tCell, { width: `${(1.1 / totalFlex) * 100}%`, textAlign: "right" }]}>
                    {fmtNum(row.balanceQuantity, 2)}
                  </Text>
                </View>
              ))
            )}
          </View>

          <View style={{ marginTop: 8 }}>
            <Text style={{ fontSize: 9, color: COLORS.primaryDark, fontWeight: 600 }}>
              Valor final: ${fmtNum(valorFinal, 2)}
            </Text>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <View>
            <Text style={styles.footerText}>Sistema Sentinel · Reporte de Empaque</Text>
            <Text style={styles.footerText}>Generado: {fechaGen}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.footerText}>Pagina</Text>
            <Text
              style={styles.footerText}
              render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
              fixed
            />
          </View>
          {sentinelLogoUrl ? (
            <Image
              src={sentinelLogoUrl}
              style={{ width: 24, height: 24, objectFit: "contain", alignSelf: "center" }}
            />
          ) : null}
        </View>
      </Page>
    </Document>
  );
};

export default KardexEmpaquePDF;

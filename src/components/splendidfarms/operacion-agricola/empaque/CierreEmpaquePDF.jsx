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

  body: { paddingHorizontal: 28, paddingTop: 14, paddingBottom: 38 },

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
    bottom: 14,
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
  <View wrap={false}>
    <View style={styles.sectionTitle}>
      <View style={[styles.sectionBar, { backgroundColor: color }]} />
      <Text style={styles.sectionTitleText}>{title}</Text>
    </View>
    {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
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
  emptyMessage = "Sin registros en el rango",
}) => {
  const totalFlex = columns.reduce((s, c) => s + (c.flex || 1), 0);
  return (
    <View style={styles.table}>
      <View style={styles.tHead}>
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
      {rows.length === 0 ? (
        <View style={styles.tRow}>
          <Text style={[styles.tEmpty, { width: "100%" }]}>{emptyMessage}</Text>
        </View>
      ) : (
        rows.map((row, idx) => (
          <View
            key={idx}
            style={[styles.tRow, idx % 2 === 1 ? styles.tRowAlt : null]}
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
        ))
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
  generatedAt,
  data,
}) => {
  const {
    recepciones,
    recepcionesRows,
    totalRecepKg,
    totalRecepUds,
    procesoStatus,
    pipelineCounts,
    pipelineKg,
    pipelineRows,
    totalLavadoKg,
    listoProduccionKg,
    pendientesLavado,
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
    totalRezagaKg,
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

  return (
    <Document>
      <Page size='A4' style={styles.page}>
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
            <Text style={styles.headerLabel}>Periodo</Text>
            <Text style={styles.headerValue}>
              {from === to ? from : `${from} → ${to}`}
            </Text>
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
                value={fmtKg(totalRecepKg)}
                color={COLORS.blue}
              />
              <Kpi
                label='Total lavado'
                value={fmtKg(totalLavadoKg)}
                sub={`Listo prod.: ${fmtKg(listoProduccionKg)}`}
                color={COLORS.amber}
              />
              <Kpi
                label='Procesado'
                value={fmtKg(totalProdKg)}
                sub={`${fmtNum(totalProdCajas)} cajas · ${fmtNum(totalProdPallets)} pallets`}
                color={COLORS.emerald}
              />
              <Kpi
                label='Embarcado'
                value={`${fmtNum(totalEmbPallets)} pallets`}
                sub={`${fmtNum(embarques.length)} embarques · ${manifiestos.length} manifiestos`}
                color={COLORS.blue}
              />
              <Kpi
                label='Rezaga generada'
                value={fmtKg(totalRezagaKg)}
                sub={`Vendida: ${fmtKg(totalVentaRezagaKg)}`}
                color={COLORS.rose}
              />
              <Kpi
                label='Rezaga en almacén'
                value={fmtKg(rezagaAlmacenPendienteKg)}
                color={COLORS.amber}
              />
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
          </Section>

          {/* Recepciones */}
          <Section
            title='Recepciones'
            color={COLORS.primary}
            subtitle={`${recepciones.length} recepciones · ${fmtNum(totalRecepUds)} uds · ${fmtKg(totalRecepKg)}`}
          >
            <Table
              columns={[
                { header: "Folio", flex: 1.3, key: "folio" },
                { header: "Fecha", flex: 1, key: "fecha" },
                { header: "Productor", flex: 1.8, key: "productor" },
                { header: "Variedad", flex: 1.2, key: "variedad" },
                { header: "Lote", flex: 1, key: "lote" },
                { header: "Cant.", flex: 0.7, key: "cantidad", align: "right" },
                {
                  header: "Báscula",
                  flex: 1,
                  key: "pesoBascula",
                  align: "right",
                },
                {
                  header: "Recibido",
                  flex: 1,
                  key: "pesoRecibido",
                  align: "right",
                },
                { header: "Estado", flex: 1, key: "estado" },
              ]}
              rows={recepcionesRows.slice(0, 60).map((r) => ({
                folio: r.folio,
                fecha: r.fecha,
                productor: r.productor,
                variedad: r.variedad,
                lote: r.lote,
                cantidad: fmtNum(r.cantidad),
                pesoBascula: r.pesoBascula > 0 ? fmtNum(r.pesoBascula, 1) : "—",
                pesoRecibido:
                  r.pesoRecibido > 0 ? fmtNum(r.pesoRecibido, 1) : "—",
                estado: r.estado,
              }))}
            />
          </Section>

          {/* Estado de Fruta y Lavado (en kilos) */}
          <Section
            title='Estado de Fruta y Lavado'
            color={COLORS.blue}
            subtitle='Distribución del pipeline en kilos'
          >
            <View style={styles.statsRow}>
              <Stat
                label='Total lavado (pipeline)'
                value={fmtKg(totalLavadoKg)}
              />
              <Stat
                label='Listo para producción'
                value={fmtKg(listoProduccionKg)}
              />
              <Stat label='Procesado' value={fmtKg(totalProdKg)} />
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Table
                  columns={[
                    { header: "Etapa pipeline", flex: 2, key: "etapa" },
                    {
                      header: "Folios",
                      flex: 0.8,
                      key: "folios",
                      align: "right",
                    },
                    { header: "Kilos", flex: 1.2, key: "kg", align: "right" },
                  ]}
                  rows={[
                    {
                      etapa: "Lavando",
                      folios: fmtNum(pipelineCounts.lavando),
                      kg: fmtKg(pipelineKg.lavando),
                    },
                    {
                      etapa: "Lavado",
                      folios: fmtNum(pipelineCounts.lavado),
                      kg: fmtKg(pipelineKg.lavado),
                    },
                    {
                      etapa: "Hidrotérmico",
                      folios: fmtNum(pipelineCounts.hidrotermico),
                      kg: fmtKg(pipelineKg.hidrotermico),
                    },
                    {
                      etapa: "Enfriando",
                      folios: fmtNum(pipelineCounts.enfriando),
                      kg: fmtKg(pipelineKg.enfriando),
                    },
                    {
                      etapa: "Listo Producción",
                      folios: fmtNum(pipelineCounts.listoProduccion),
                      kg: fmtKg(pipelineKg.listoProduccion),
                    },
                    {
                      etapa: "Pendientes lavado",
                      folios: fmtNum(pendientesLavado),
                      kg: "—",
                    },
                  ]}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Table
                  columns={[
                    { header: "Etapa proceso", flex: 2, key: "etapa" },
                    {
                      header: "Folios",
                      flex: 1,
                      key: "folios",
                      align: "right",
                    },
                  ]}
                  rows={Object.entries(procesoStatus).map(
                    ([etapa, folios]) => ({
                      etapa: etapa.replace(/_/g, " "),
                      folios: fmtNum(folios),
                    }),
                  )}
                />
              </View>
            </View>
          </Section>

          {/* Detalle pipeline por folio */}
          {pipelineRows.length > 0 && (
            <Section
              title='Pipeline · Detalle por folio'
              color={COLORS.blue}
              subtitle='Productor · Variedad · Lote'
            >
              <Table
                columns={[
                  { header: "Folio", flex: 1.3, key: "folio" },
                  { header: "Etapa", flex: 1.2, key: "etapa" },
                  { header: "Productor", flex: 1.8, key: "productor" },
                  { header: "Variedad", flex: 1.2, key: "variedad" },
                  { header: "Lote", flex: 1, key: "lote" },
                  { header: "Kilos", flex: 1, key: "kg", align: "right" },
                ]}
                rows={pipelineRows.slice(0, 80).map((p) => ({
                  ...p,
                  kg: fmtKg(p.kg),
                }))}
              />
            </Section>
          )}

          {/* Producción detalle */}
          <Section
            title='Producción'
            color={COLORS.emerald}
            subtitle={`${fmtNum(totalProdPallets)} pallets · ${fmtNum(totalProdCajas)} cajas · ${fmtKg(totalProdKg)} (incluye colas)`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Folio", flex: 1.1, key: "folio" },
                {
                  header: "Presentación (caja)",
                  flex: 1.6,
                  key: "presentacion",
                },
                { header: "Marca", flex: 1, key: "marca" },
                { header: "Calibre", flex: 0.7, key: "calibre" },
                { header: "Variedad", flex: 1, key: "variedad" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Lote", flex: 0.8, key: "lote" },
                { header: "Tipo", flex: 0.7, key: "tipo" },
                { header: "Cajas", flex: 0.7, key: "cajas", align: "right" },
              ]}
              rows={produccionRows.slice(0, 80).map((p) => ({
                ...p,
                cajas: fmtNum(p.cajas),
              }))}
              emptyMessage='Sin producción en el rango'
            />
          </Section>

          {/* Cuarto Frío */}
          <Section
            title='Cuarto Frío'
            color={COLORS.blue}
            subtitle={`${fmtNum(totalCuartoFrioPallets)} pallets · ${fmtNum(totalCuartoFrioCajas)} cajas en cuarto frío`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 0.9, key: "fecha" },
                { header: "Folio", flex: 1.1, key: "folio" },
                {
                  header: "Presentación (caja)",
                  flex: 1.6,
                  key: "presentacion",
                },
                { header: "Marca", flex: 1, key: "marca" },
                { header: "Calibre", flex: 0.7, key: "calibre" },
                { header: "Variedad", flex: 1, key: "variedad" },
                { header: "Productor", flex: 1.4, key: "productor" },
                { header: "Lote", flex: 0.8, key: "lote" },
                { header: "Tipo", flex: 0.7, key: "tipo" },
                { header: "Cajas", flex: 0.7, key: "cajas", align: "right" },
              ]}
              rows={cuartoFrioRows.slice(0, 80).map((p) => ({
                ...p,
                cajas: fmtNum(p.cajas),
              }))}
              emptyMessage='Sin pallets en cuarto frío'
            />
          </Section>

          {/* Embarques y manifiestos */}
          <Section
            title='Embarques y Manifiestos'
            color={COLORS.blue}
            subtitle={`${embarques.length} embarques · ${fmtNum(totalEmbPallets)} pallets · ${fmtNum(totalEmbCajas)} cajas · ${manifiestos.length} manifiestos`}
          >
            <Table
              columns={[
                { header: "Folio", flex: 1.4, key: "folio" },
                { header: "Manifiesto", flex: 1.6, key: "manifiesto" },
                { header: "Fecha", flex: 1.2, key: "fecha" },
                { header: "Pallets", flex: 1, key: "pallets", align: "right" },
                { header: "Cajas", flex: 1, key: "cajas", align: "right" },
              ]}
              rows={manifiestos.slice(0, 60).map((e) => ({
                folio: e.folioEmbarque || "—",
                manifiesto: e.manifiesto || "—",
                fecha: (e.fechaEmbarque || e.fecha || "").split("T")[0] || "—",
                pallets: fmtNum(parseInt(e.totalPallets || 0, 10)),
                cajas: fmtNum(parseInt(e.totalCajas || 0, 10)),
              }))}
              emptyMessage='Sin manifiestos en el rango'
            />
          </Section>

          {/* Rezaga generada (sin importes) */}
          <Section
            title='Rezaga generada'
            color={COLORS.rose}
            subtitle={`Total generada: ${fmtKg(totalRezagaKg)} · En almacén: ${fmtKg(rezagaAlmacenPendienteKg)}`}
          >
            <Table
              columns={[
                { header: "Fecha", flex: 1, key: "fecha" },
                { header: "Folio", flex: 1.2, key: "folio" },
                { header: "Productor", flex: 1.8, key: "productor" },
                { header: "Variedad", flex: 1.2, key: "variedad" },
                { header: "Lote", flex: 1, key: "lote" },
                { header: "Subtipo", flex: 1, key: "subtipo" },
                { header: "Kilos", flex: 1, key: "kg", align: "right" },
              ]}
              rows={rezagaRows.slice(0, 80).map((r) => ({
                ...r,
                kg: fmtKg(r.kg),
              }))}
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
                { header: "Productor", flex: 2, key: "productor" },
                { header: "Variedad", flex: 1.5, key: "variedad" },
                {
                  header: "Kilos vendidos",
                  flex: 1.2,
                  key: "kg",
                  align: "right",
                },
              ]}
              rows={ventaRezagaRows.slice(0, 80).map((v) => ({
                ...v,
                kg: fmtKg(v.kg),
              }))}
              emptyMessage='Sin ventas de rezaga en el rango'
            />
          </Section>

          {/* Calidad por muestras (en piezas) */}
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

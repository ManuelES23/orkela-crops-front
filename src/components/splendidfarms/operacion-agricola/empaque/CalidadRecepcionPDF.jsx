import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const C = {
  primary: "#5b7c99",
  primarySoft: "#eef4f8",
  primaryDark: "#3f5f79",
  emerald: "#4d8b74",
  emeraldSoft: "#edf7f2",
  red: "#c56b6b",
  redSoft: "#fdf0f0",
  grayDark: "#111827",
  gray700: "#374151",
  gray500: "#6b7280",
  gray300: "#d1d5db",
  gray200: "#e5e7eb",
  gray100: "#f3f4f6",
  gray50: "#f9fafb",
  line: "#dde6ee",
  white: "#ffffff",
};

const s = StyleSheet.create({
  page: {
    padding: 26,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.grayDark,
    backgroundColor: C.gray50,
  },

  /* ── Top band ── */
  topBand: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    backgroundColor: C.primarySoft,
    border: `1 solid ${C.line}`,
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
  },
  companyName: {
    fontSize: 10,
    color: C.primaryDark,
    fontWeight: "bold",
    letterSpacing: 0.8,
  },
  reportTitle: {
    fontSize: 13,
    color: C.grayDark,
    fontWeight: "bold",
    letterSpacing: 0.6,
  },

  /* ── Meta ── */
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  metaItem: {
    marginRight: 10,
    marginBottom: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: C.white,
    border: `1 solid ${C.line}`,
    borderRadius: 6,
    minWidth: 108,
  },
  metaLabel: {
    fontSize: 6,
    color: C.gray500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: 9,
    color: C.grayDark,
    fontWeight: "bold",
  },
  promedioBox: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: C.white,
    border: `1 solid ${C.line}`,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  promedioLabel: {
    fontSize: 7,
    color: C.gray500,
    letterSpacing: 0.8,
  },
  promedioValue: {
    fontSize: 17,
    color: C.emerald,
    fontWeight: "bold",
  },

  /* ── Table ── */
  table: {
    borderTop: `1 solid ${C.line}`,
    borderLeft: `1 solid ${C.line}`,
    backgroundColor: C.white,
    borderRadius: 6,
  },
  row: {
    flexDirection: "row",
    borderBottom: `1 solid ${C.line}`,
    minHeight: 20,
  },
  headCell: {
    backgroundColor: C.gray50,
    borderRight: `1 solid ${C.line}`,
    padding: 4,
    fontSize: 6.5,
    fontWeight: "bold",
    color: C.gray700,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    textAlign: "center",
    justifyContent: "center",
  },
  cell: {
    borderRight: `1 solid ${C.line}`,
    padding: 4,
    fontSize: 7,
    color: C.grayDark,
    textAlign: "center",
    justifyContent: "center",
  },
  cellLeft: {
    textAlign: "left",
  },
  cellCumple: {
    backgroundColor: C.emeraldSoft,
    color: C.emerald,
    fontWeight: "bold",
  },
  cellNoCumple: {
    backgroundColor: C.redSoft,
    color: C.red,
    fontWeight: "bold",
  },

  /* ── Legend ── */
  legendBox: {
    marginTop: 10,
    padding: 8,
    border: `1 solid ${C.line}`,
    backgroundColor: C.white,
    borderRadius: 8,
  },
  legendTitle: {
    fontSize: 7,
    fontWeight: "bold",
    color: C.grayDark,
    marginBottom: 3,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  legendGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    marginBottom: 2,
  },
  legendAbbr: {
    fontSize: 7,
    fontWeight: "bold",
    color: C.primaryDark,
    marginRight: 4,
  },
  legendName: {
    fontSize: 7,
    color: C.gray700,
  },

  footer: {
    position: "absolute",
    bottom: 16,
    left: 24,
    right: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 6,
    color: C.gray500,
    borderTop: `0.5 solid ${C.line}`,
    paddingTop: 4,
  },
});

const fmt = (n, d = 2) => {
  if (n === null || n === undefined || n === "") return "-";
  const v = Number(n);
  return Number.isFinite(v) ? v.toFixed(d) : String(n);
};

const CalidadRecepcionPDF = ({ calidad }) => {
  if (!calidad) return null;

  const muestras = calidad.muestras || [];

  // Extraer catálogo de plagas único en el documento
  const plagaMap = new Map();
  muestras.forEach((m) =>
    (m.plagas || []).forEach((p) => {
      if (p.plaga) plagaMap.set(p.plaga.id, p.plaga);
    }),
  );
  const plagas = Array.from(plagaMap.values());

  // Total cols: folio + productor + lote + variedad + hora + tipoCarga + muestra + plagas.length + cumple + noCumple
  const colCount = 7 + plagas.length + 2;
  const colWidth = `${100 / colCount}%`;

  const promedio = calidad.porcentajeCumple
    ? Number(calidad.porcentajeCumple).toFixed(2)
    : "0.00";

  return (
    <Document>
      <Page size='A4' orientation='landscape' style={s.page}>
        <View style={s.topBand}>
          <View>
            <Text style={s.companyName}>SPLENDID FARMS</Text>
            <Text style={s.reportTitle}>Reporte de Calidad · Recepciones</Text>
          </View>
          <Text style={[s.metaLabel, { color: C.primaryDark, fontSize: 7 }]}>
            Calidad Empaque
          </Text>
        </View>

        <View style={s.metaRow}>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Folio</Text>
            <Text style={s.metaValue}>{calidad.folioEvaluacion || "-"}</Text>
          </View>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Empaque</Text>
            <Text style={s.metaValue}>{calidad.entity?.name || "-"}</Text>
          </View>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Fecha</Text>
            <Text style={s.metaValue}>
              {calidad.fechaEvaluacion
                ? String(calidad.fechaEvaluacion).substring(0, 10)
                : "-"}
            </Text>
          </View>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Responsable</Text>
            <Text style={s.metaValue}>{calidad.responsable || "-"}</Text>
          </View>
        </View>

        <View style={s.promedioBox}>
          <Text style={s.promedioLabel}>PROMEDIO GENERAL CUMPLIMIENTO</Text>
          <Text style={s.promedioValue}>{promedio}%</Text>
        </View>

        <View style={s.table}>
          {/* Header */}
          <View style={s.row}>
            <Text style={[s.headCell, { width: colWidth }]}>FOLIO RCPN</Text>
            <Text style={[s.headCell, { width: colWidth }]}>PRODUCTOR</Text>
            <Text style={[s.headCell, { width: colWidth }]}>LOTE</Text>
            <Text style={[s.headCell, { width: colWidth }]}>VARIEDAD</Text>
            <Text style={[s.headCell, { width: colWidth }]}>HORA</Text>
            <Text style={[s.headCell, { width: colWidth }]}>TIPO CARGA</Text>
            <Text style={[s.headCell, { width: colWidth }]}>MUESTRA</Text>
            {plagas.map((p) => (
              <Text
                key={p.id}
                style={[s.headCell, { width: colWidth, color: C.primaryDark }]}
              >
                {p.abreviatura || (p.nombre || "").substring(0, 4)}
              </Text>
            ))}
            <Text style={[s.headCell, { width: colWidth, color: C.emerald }]}>
              CUMPLE
            </Text>
            <Text style={[s.headCell, { width: colWidth, color: C.red }]}>
              % NO CUMPLE
            </Text>
          </View>

          {/* Rows */}
          {muestras.map((m) => {
            const r = m.recepcion || {};
            const productor = r.productor
              ? `${r.productor.nombre} ${r.productor.apellido || ""}`.trim()
              : "-";
            const variedad =
              m.variedad_nombre ||
              m.variedadNombre ||
              m.variedad_nombre ||
              m.variedad?.nombre ||
              r.variedad_nombre ||
              r.variedad?.nombre ||
              r.variedadNombre ||
              r.variedad_nombre ||
              r.etapa?.variedad?.nombre ||
              r.salidaCampo?.variedad?.nombre ||
              "-";
            const plagaById = new Map(
              (m.plagas || []).map((pp) => [pp.plagaId || pp.plaga?.id, pp]),
            );
            const noCumplePct =
              m.porcentaje_no_cumple !== null &&
              m.porcentaje_no_cumple !== undefined
                ? Number(m.porcentaje_no_cumple)
                : m.porcentajeCumple !== null &&
                    m.porcentajeCumple !== undefined
                  ? Math.max(0, 100 - Number(m.porcentajeCumple))
                  : Number(m.muestra) > 0
                    ? (Number(m.noCumple || 0) / Number(m.muestra)) * 100
                    : 0;

            return (
              <View key={m.id} style={s.row} wrap={false}>
                <Text style={[s.cell, { width: colWidth }]}>
                  {r.folioRecepcion || "-"}
                </Text>
                <Text style={[s.cell, s.cellLeft, { width: colWidth }]}>
                  {productor}
                </Text>
                <Text style={[s.cell, { width: colWidth }]}>
                  {r.lote?.nombre || "-"}
                </Text>
                <Text style={[s.cell, { width: colWidth }]}>{variedad}</Text>
                <Text style={[s.cell, { width: colWidth }]}>
                  {m.hora
                    ? String(m.hora).substring(11, 16) ||
                      String(m.hora).substring(0, 5)
                    : r.horaRecepcion
                      ? String(r.horaRecepcion).substring(11, 16)
                      : "-"}
                </Text>
                <Text style={[s.cell, { width: colWidth }]}>
                  {r.tipoCarga?.nombre || "-"}
                </Text>
                <Text style={[s.cell, { width: colWidth }]}>{m.muestra}</Text>
                {plagas.map((p) => (
                  <Text key={p.id} style={[s.cell, { width: colWidth }]}>
                    {plagaById.get(p.id)
                      ? fmt(plagaById.get(p.id).cantidad, 0)
                      : "0"}
                  </Text>
                ))}
                <Text style={[s.cell, s.cellCumple, { width: colWidth }]}>
                  {fmt(m.porcentajeCumple)}%
                </Text>
                <Text style={[s.cell, s.cellNoCumple, { width: colWidth }]}>
                  {fmt(noCumplePct)}%
                </Text>
              </View>
            );
          })}
        </View>

        {plagas.length > 0 && (
          <View style={s.legendBox}>
            <Text style={s.legendTitle}>Abreviaturas de plagas</Text>
            <View style={s.legendGrid}>
              {plagas.map((p) => (
                <View key={p.id} style={s.legendItem}>
                  <Text style={s.legendAbbr}>
                    {p.abreviatura || (p.nombre || "").substring(0, 4)}:
                  </Text>
                  <Text style={s.legendName}>{p.nombre}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={s.footer} fixed>
          <Text>SENTINEL 3.0 · Módulo Calidad · Empaque</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
};

export default CalidadRecepcionPDF;

import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const C = {
  primary: "#5b7c99",
  primarySoft: "#eef4f8",
  primaryDark: "#3f5f79",
  emerald: "#4d8b74",
  emeraldSoft: "#edf7f2",
  amber: "#b78849",
  amberSoft: "#fbf3e8",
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

  statsRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    border: `1 solid ${C.line}`,
    backgroundColor: C.white,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 6,
    color: C.gray500,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  statValue: {
    fontSize: 12,
    color: C.grayDark,
    fontWeight: "bold",
    marginTop: 2,
  },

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
  metaValue: { fontSize: 9, color: C.grayDark, fontWeight: "bold" },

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
  cellLeft: { textAlign: "left" },
  califBueno: {
    backgroundColor: C.emeraldSoft,
    color: C.emerald,
    fontWeight: "bold",
  },
  califRegular: {
    backgroundColor: C.amberSoft,
    color: C.amber,
    fontWeight: "bold",
  },
  califMalo: {
    backgroundColor: C.redSoft,
    color: C.red,
    fontWeight: "bold",
  },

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
  legendGrid: { flexDirection: "row", flexWrap: "wrap" },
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
  legendName: { fontSize: 7, color: C.gray700 },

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

const getCalifStyle = (pct) => {
  if (pct === null || pct === undefined) return s.cell;
  const v = Number(pct);
  if (v >= 95) return [s.cell, s.califBueno];
  if (v >= 80) return [s.cell, s.califRegular];
  return [s.cell, s.califMalo];
};

const CalidadEmpacadoresPDF = ({ calidad }) => {
  if (!calidad) return null;

  const muestras = calidad.muestras || [];

  const plagaMap = new Map();
  muestras.forEach((m) =>
    (m.plagas || []).forEach((p) => {
      if (p.plaga) plagaMap.set(p.plaga.id, p.plaga);
    }),
  );
  const plagas = Array.from(plagaMap.values());

  // Columns: empacador + muestra + conteo + plagas + calificación
  const colCount = 3 + plagas.length + 1;
  const colWidth = `${100 / colCount}%`;

  const totalMuestras = calidad.tamanoMuestraTotal || 0;
  const piezasPorCaja = calidad.piezasPorCaja || 0;
  const cumple = calidad.cumpleTotal || 0;
  const promedio = calidad.porcentajeCumple
    ? Number(calidad.porcentajeCumple).toFixed(2)
    : "0.00";

  return (
    <Document>
      <Page size='A4' orientation='landscape' style={s.page}>
        <View style={s.topBand}>
          <View>
            <Text style={s.companyName}>SPLENDID FARMS</Text>
            <Text style={s.reportTitle}>Reporte de Calidad · Empacadores</Text>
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

        <View style={s.statsRow}>
          <View style={s.statBox}>
            <Text style={s.statLabel}>No. de Muestra</Text>
            <Text style={s.statValue}>{muestras.length}</Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Total Piezas x Caja</Text>
            <Text style={s.statValue}>{piezasPorCaja}</Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Cumple</Text>
            <Text style={[s.statValue, { color: C.emerald }]}>
              {fmt(cumple, 0)}
            </Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>% Cumplimiento</Text>
            <Text style={[s.statValue, { color: C.primaryDark }]}>
              {promedio}%
            </Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statLabel}>Tamaño Muestra</Text>
            <Text style={s.statValue}>{totalMuestras}</Text>
          </View>
        </View>

        <View style={s.table}>
          <View style={s.row}>
            <Text style={[s.headCell, { width: colWidth }]}>EMPACADOR</Text>
            <Text style={[s.headCell, { width: colWidth }]}>MUESTRA</Text>
            <Text style={[s.headCell, { width: colWidth }]}>CONTEO</Text>
            {plagas.map((p) => (
              <Text
                key={p.id}
                style={[s.headCell, { width: colWidth, color: C.primaryDark }]}
              >
                {p.abreviatura || (p.nombre || "").substring(0, 4)}
              </Text>
            ))}
            <Text style={[s.headCell, { width: colWidth }]}>CALIFICACION</Text>
          </View>

          {muestras.map((m) => {
            const plagaById = new Map(
              (m.plagas || []).map((pp) => [pp.plagaId || pp.plaga?.id, pp]),
            );
            const nombre = m.empleado
              ? `${m.empleado.nombre} ${m.empleado.apellido || ""}`.trim()
              : m.empacadorNombre || "-";

            return (
              <View key={m.id} style={s.row} wrap={false}>
                <Text style={[s.cell, s.cellLeft, { width: colWidth }]}>
                  {nombre}
                </Text>
                <Text style={[s.cell, { width: colWidth }]}>{m.muestra}</Text>
                <Text style={[s.cell, { width: colWidth }]}>
                  {fmt(m.conteo, 1)}
                </Text>
                {plagas.map((p) => (
                  <Text key={p.id} style={[s.cell, { width: colWidth }]}>
                    {plagaById.get(p.id)
                      ? fmt(plagaById.get(p.id).cantidad, 0)
                      : "0"}
                  </Text>
                ))}
                <Text
                  style={[
                    ...(Array.isArray(getCalifStyle(m.porcentajeCumple))
                      ? getCalifStyle(m.porcentajeCumple)
                      : [getCalifStyle(m.porcentajeCumple)]),
                    { width: colWidth },
                  ]}
                >
                  {fmt(m.porcentajeCumple)}% {m.calificacion || ""}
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

export default CalidadEmpacadoresPDF;

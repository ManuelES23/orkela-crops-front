import React from "react";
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
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-500-normal.ttf",
      fontWeight: 500,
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
  emerald: "#059669",
  amber: "#d97706",
  rose: "#e11d48",
  text: "#111827",
  muted: "#6b7280",
  border: "#e5e7eb",
  zebra: "#f9fafb",
  white: "#ffffff",
};

const styles = StyleSheet.create({
  page: {
    padding: 0,
    paddingBottom: 40,
    fontSize: 8,
    fontFamily: "Montserrat",
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  headerBand: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoBox: {
    width: 34,
    height: 34,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
  },
  logoImage: {
    width: 28,
    height: 28,
    objectFit: "contain",
  },
  logoFallback: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 0.4,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 0.3,
  },
  headerSub: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 8,
    marginTop: 2,
  },
  metaRow: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    backgroundColor: COLORS.primarySoft,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  metaCol: { width: "24%" },
  metaLabel: {
    fontSize: 7,
    color: COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  metaValue: {
    fontSize: 9,
    color: COLORS.text,
    fontWeight: 600,
    marginTop: 1,
  },
  body: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 6,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 10,
  },
  kpi: {
    width: "24%",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 6,
    backgroundColor: COLORS.white,
  },
  kpiLabel: {
    fontSize: 7,
    color: COLORS.muted,
    textTransform: "uppercase",
  },
  kpiValue: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: "bold",
  },
  table: {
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
    fontSize: 7,
    fontWeight: "bold",
    paddingVertical: 5,
    paddingHorizontal: 4,
    textTransform: "uppercase",
  },
  tRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tRowAlt: { backgroundColor: COLORS.zebra },
  tCell: {
    fontSize: 7.5,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  tCellRight: { textAlign: "right" },
  totalsRow: {
    flexDirection: "row",
    borderTopWidth: 1.5,
    borderTopColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  totalsCell: {
    fontSize: 7.5,
    paddingVertical: 5,
    paddingHorizontal: 4,
    fontWeight: "bold",
    color: COLORS.primaryDark,
  },
  abonosKpiRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
    marginBottom: 8,
  },
  abonosKpi: {
    width: "32%",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 6,
    backgroundColor: COLORS.white,
  },
  abonosTable: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
});

const colW = {
  convenio: "10%",
  folio: "10%",
  fecha: "7%",
  tipo: "11%",
  lote: "8%",
  variedad: "9%",
  cant: "5%",
  bascula: "7%",
  rezagaKg: "7%",
  rezagaPct: "6%",
  aceptada: "6%",
  precio: "6%",
  subtotal: "6%",
  descuento: "6%",
  neto: "6%",
};

const formatMoney = (value) => {
  const num = parseFloat(value);
  if (Number.isNaN(num)) return "$0.00";
  return (
    "$" +
    num.toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

const formatNum = (value, decimals = 2) => {
  const num = parseFloat(value);
  if (Number.isNaN(num)) return "0";
  return num.toLocaleString("es-MX", { maximumFractionDigits: decimals });
};

const toNum = (value) => {
  const num = parseFloat(value);
  return Number.isFinite(num) ? num : 0;
};

const calcDescuento = (row) => {
  const backend = toNum(row?.descuento_rezaga);
  if (backend > 0) return backend;

  const subtotal = toNum(row?.subtotal);
  const real = toNum(row?.porcentaje_rezaga_lavado ?? row?.porcentaje_rezaga);
  const aceptada = toNum(row?.convenio_porcentaje_rezaga);
  const excedente = Math.max(0, real - aceptada);
  return subtotal > 0 && excedente > 0 ? (subtotal * excedente) / 100 : 0;
};

const calcNeto = (row) => {
  const backend = toNum(row?.subtotal_neto);
  if (backend > 0) return backend;
  return toNum(row?.subtotal) - calcDescuento(row);
};

const pickNum = (obj, snakeKey, camelKey) =>
  toNum(obj?.[snakeKey] ?? obj?.[camelKey]);

export const EstadoCuentaPDF = ({
  productor,
  rows = [],
  totales = {},
  abonosResumen = {},
  abonosMovimientos = [],
  temporadaNombre,
  fechaInicio,
  fechaFin,
  empresaLogoUrl,
  sentinelLogoUrl,
}) => {
  const hoy = new Date().toLocaleString("es-MX");

  return (
    <Document>
      <Page size='A4' orientation='landscape' style={styles.page}>
        <View style={styles.headerBand}>
          <View style={styles.headerLeft}>
            <View style={styles.logoBox}>
              {empresaLogoUrl ? (
                <Image src={empresaLogoUrl} style={styles.logoImage} />
              ) : (
                <Text style={styles.logoFallback}>SF</Text>
              )}
            </View>
            <View>
              <Text style={styles.headerTitle}>
                Estado de Cuenta - Productor
              </Text>
              <Text style={styles.headerSub}>Tablero de Productores</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Text style={[styles.headerSub, { textAlign: "right" }]}>
              Generado: {hoy}
            </Text>
            <View style={styles.logoBox}>
              {sentinelLogoUrl ? (
                <Image src={sentinelLogoUrl} style={styles.logoImage} />
              ) : (
                <Text style={styles.logoFallback}>S</Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Productor</Text>
            <Text style={styles.metaValue}>
              {productor?.nombre || ""} {productor?.apellido || ""}
            </Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Temporada</Text>
            <Text style={styles.metaValue}>{temporadaNombre || "-"}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Fecha Inicio</Text>
            <Text style={styles.metaValue}>{fechaInicio || "-"}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>Fecha Fin</Text>
            <Text style={styles.metaValue}>{fechaFin || "-"}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Resumen</Text>
          <View style={styles.kpiRow}>
            <View style={[styles.kpi, { borderLeftColor: COLORS.primary }]}>
              <Text style={styles.kpiLabel}>Total Salidas</Text>
              <Text style={styles.kpiValue}>
                {totales?.total_salidas ?? rows.length}
              </Text>
            </View>
            <View style={[styles.kpi, { borderLeftColor: COLORS.emerald }]}>
              <Text style={styles.kpiLabel}>Total Kilos</Text>
              <Text style={styles.kpiValue}>
                {formatNum(totales?.total_kilos)} kg
              </Text>
            </View>
            <View style={[styles.kpi, { borderLeftColor: COLORS.amber }]}>
              <Text style={styles.kpiLabel}>Total Rezaga</Text>
              <Text style={styles.kpiValue}>
                {formatNum(totales?.total_rezaga_kg)} kg
              </Text>
            </View>
            <View style={[styles.kpi, { borderLeftColor: COLORS.rose }]}>
              <Text style={styles.kpiLabel}>Monto Neto</Text>
              <Text style={styles.kpiValue}>
                {formatMoney(totales?.monto_neto)}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Detalle de Estado de Cuenta</Text>
          <View style={styles.table}>
            <View style={styles.tHead}>
              <Text style={[styles.tHeadCell, { width: colW.convenio }]}>
                Convenio
              </Text>
              <Text style={[styles.tHeadCell, { width: colW.folio }]}>
                Folio
              </Text>
              <Text style={[styles.tHeadCell, { width: colW.fecha }]}>
                Fecha
              </Text>
              <Text style={[styles.tHeadCell, { width: colW.tipo }]}>
                Tipo Carga
              </Text>
              <Text style={[styles.tHeadCell, { width: colW.lote }]}>Lote</Text>
              <Text style={[styles.tHeadCell, { width: colW.variedad }]}>
                Variedad
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.cant, textAlign: "right" },
                ]}
              >
                Cant
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.bascula, textAlign: "right" },
                ]}
              >
                Bascula
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.rezagaKg, textAlign: "right" },
                ]}
              >
                Rezaga (kg)
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.rezagaPct, textAlign: "right" },
                ]}
              >
                % Rezaga
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.aceptada, textAlign: "right" },
                ]}
              >
                % Aceptada
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.precio, textAlign: "right" },
                ]}
              >
                Precio
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.subtotal, textAlign: "right" },
                ]}
              >
                Subtotal
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.descuento, textAlign: "right" },
                ]}
              >
                Desc
              </Text>
              <Text
                style={[
                  styles.tHeadCell,
                  { width: colW.neto, textAlign: "right" },
                ]}
              >
                Neto
              </Text>
            </View>

            {rows.length === 0 ? (
              <View style={styles.tRow}>
                <Text
                  style={[
                    styles.tCell,
                    { width: "100%", textAlign: "center", color: COLORS.muted },
                  ]}
                >
                  Sin registros
                </Text>
              </View>
            ) : (
              rows.map((row, idx) => {
                const descuento = calcDescuento(row);
                const neto = calcNeto(row);
                const isAlt = idx % 2 === 1;

                return (
                  <View
                    key={`${row?.id || "row"}-${idx}`}
                    style={[styles.tRow, isAlt ? styles.tRowAlt : null]}
                  >
                    <Text style={[styles.tCell, { width: colW.convenio }]}>
                      {row?.convenio_folio || "Sin convenio"}
                    </Text>
                    <Text style={[styles.tCell, { width: colW.folio }]}>
                      {row?.folio || "-"}
                    </Text>
                    <Text style={[styles.tCell, { width: colW.fecha }]}>
                      {row?.fecha || "-"}
                    </Text>
                    <Text style={[styles.tCell, { width: colW.tipo }]}>
                      {row?.tipo_carga || "-"}
                    </Text>
                    <Text style={[styles.tCell, { width: colW.lote }]}>
                      {row?.lote || "-"}
                    </Text>
                    <Text style={[styles.tCell, { width: colW.variedad }]}>
                      {row?.variedad || "-"}
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.cant },
                      ]}
                    >
                      {formatNum(row?.cantidad, 0)}
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.bascula },
                      ]}
                    >
                      {formatNum(row?.peso_bascula_kg ?? row?.recibido_kg)} kg
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.rezagaKg },
                      ]}
                    >
                      {formatNum(row?.rezaga_lavado_kg)} kg
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.rezagaPct },
                      ]}
                    >
                      {formatNum(row?.porcentaje_rezaga)}%
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.aceptada },
                      ]}
                    >
                      {formatNum(row?.convenio_porcentaje_rezaga)}%
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.precio },
                      ]}
                    >
                      {formatMoney(row?.precio_unitario)}
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.subtotal },
                      ]}
                    >
                      {formatMoney(row?.subtotal)}
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.descuento },
                      ]}
                    >
                      {formatMoney(descuento)}
                    </Text>
                    <Text
                      style={[
                        styles.tCell,
                        styles.tCellRight,
                        { width: colW.neto },
                      ]}
                    >
                      {formatMoney(neto)}
                    </Text>
                  </View>
                );
              })
            )}

            <View style={styles.totalsRow}>
              <Text style={[styles.totalsCell, { width: "55%" }]}>Totales</Text>
              <Text
                style={[
                  styles.totalsCell,
                  { width: colW.cant, textAlign: "right" },
                ]}
              >
                {formatNum(totales?.total_cantidad, 0)}
              </Text>
              <Text
                style={[
                  styles.totalsCell,
                  { width: colW.bascula, textAlign: "right" },
                ]}
              >
                {formatNum(totales?.total_kilos)} kg
              </Text>
              <Text
                style={[
                  styles.totalsCell,
                  { width: colW.rezagaKg, textAlign: "right" },
                ]}
              >
                {formatNum(totales?.total_rezaga_kg)} kg
              </Text>
              <Text
                style={[styles.totalsCell, { width: colW.rezagaPct }]}
              ></Text>
              <Text
                style={[styles.totalsCell, { width: colW.aceptada }]}
              ></Text>
              <Text style={[styles.totalsCell, { width: colW.precio }]}></Text>
              <Text
                style={[
                  styles.totalsCell,
                  { width: colW.subtotal, textAlign: "right" },
                ]}
              >
                {formatMoney(totales?.monto_bruto)}
              </Text>
              <Text
                style={[
                  styles.totalsCell,
                  { width: colW.descuento, textAlign: "right" },
                ]}
              >
                {formatMoney(totales?.descuento_rezaga)}
              </Text>
              <Text
                style={[
                  styles.totalsCell,
                  {
                    width: colW.neto,
                    textAlign: "right",
                    color: COLORS.emerald,
                  },
                ]}
              >
                {formatMoney(totales?.monto_neto)}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Abonos Registrados</Text>
          <View style={styles.abonosKpiRow}>
            <View
              style={[styles.abonosKpi, { borderLeftColor: COLORS.emerald }]}
            >
              <Text style={styles.kpiLabel}>Total Abonado</Text>
              <Text style={styles.kpiValue}>
                {formatMoney(
                  pickNum(abonosResumen, "total_abonos", "totalAbonos"),
                )}
              </Text>
            </View>
            <View style={[styles.abonosKpi, { borderLeftColor: COLORS.amber }]}>
              <Text style={styles.kpiLabel}>Saldo a Pagar</Text>
              <Text style={styles.kpiValue}>
                {formatMoney(
                  pickNum(abonosResumen, "saldo_a_pagar", "saldoAPagar"),
                )}
              </Text>
            </View>
            <View
              style={[styles.abonosKpi, { borderLeftColor: COLORS.primary }]}
            >
              <Text style={styles.kpiLabel}>Saldo a Favor</Text>
              <Text style={styles.kpiValue}>
                {formatMoney(
                  pickNum(abonosResumen, "saldo_a_favor", "saldoAFavor"),
                )}
              </Text>
            </View>
          </View>

          <View style={styles.abonosTable}>
            <View style={styles.tHead}>
              <Text style={[styles.tHeadCell, { width: "16%" }]}>Folio</Text>
              <Text style={[styles.tHeadCell, { width: "14%" }]}>Fecha</Text>
              <Text style={[styles.tHeadCell, { width: "45%" }]}>Concepto</Text>
              <Text
                style={[styles.tHeadCell, { width: "25%", textAlign: "right" }]}
              >
                Monto Abonado
              </Text>
            </View>

            {abonosMovimientos.length === 0 ? (
              <View style={styles.tRow}>
                <Text
                  style={[
                    styles.tCell,
                    { width: "100%", textAlign: "center", color: COLORS.muted },
                  ]}
                >
                  Sin abonos registrados
                </Text>
              </View>
            ) : (
              abonosMovimientos.map((mov, idx) => (
                <View
                  key={`${mov?.id || "abono"}-${idx}`}
                  style={[styles.tRow, idx % 2 === 1 ? styles.tRowAlt : null]}
                >
                  <Text style={[styles.tCell, { width: "16%" }]}>
                    {mov?.folio || "-"}
                  </Text>
                  <Text style={[styles.tCell, { width: "14%" }]}>
                    {mov?.fecha || "-"}
                  </Text>
                  <Text style={[styles.tCell, { width: "45%" }]}>
                    {mov?.concepto || "Abono"}
                  </Text>
                  <Text
                    style={[
                      styles.tCell,
                      styles.tCellRight,
                      { width: "25%", color: COLORS.emerald },
                    ]}
                  >
                    {formatMoney(mov?.abono)}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default EstadoCuentaPDF;

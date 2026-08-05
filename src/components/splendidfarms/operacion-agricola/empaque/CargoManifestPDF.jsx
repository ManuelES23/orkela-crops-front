import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";

/* ── Color palette (matches system: blue-600/indigo-600 gradient, emerald accents) ── */
const C = {
  primary: "#2563eb",
  primaryDark: "#1e40af",
  indigo: "#4f46e5",
  emerald: "#059669",
  emeraldLight: "#d1fae5",
  grayDark: "#111827",
  gray700: "#374151",
  gray600: "#4b5563",
  gray500: "#6b7280",
  gray400: "#9ca3af",
  gray300: "#d1d5db",
  gray200: "#e5e7eb",
  gray100: "#f3f4f6",
  gray50: "#f9fafb",
  white: "#ffffff",
  blueBg: "#eff6ff",
};

const s = StyleSheet.create({
  page: {
    padding: 0,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.grayDark,
    backgroundColor: C.white,
  },

  /* ── Top Header Band ── */
  headerBand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: C.primary,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 4,
  },
  logoPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoPlaceholderText: {
    color: C.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  companyName: {
    fontSize: 11,
    fontWeight: "bold",
    color: C.white,
    letterSpacing: 0.5,
  },
  companySubText: {
    fontSize: 6.5,
    color: "rgba(255,255,255,0.75)",
    marginTop: 1,
  },
  headerCenter: {
    alignItems: "center",
  },
  manifestTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: C.white,
    letterSpacing: 3,
  },
  manifestSub: {
    fontSize: 6,
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 2,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sentinelLogo: {
    width: 28,
    height: 28,
  },
  sentinelText: {
    fontSize: 10,
    fontWeight: "bold",
    color: C.white,
    letterSpacing: 2,
  },

  /* ── Body Content ── */
  body: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },

  /* ── MIC / Factura / Date Row ── */
  topInfoRow: {
    flexDirection: "row",
    marginBottom: 8,
    gap: 0,
  },
  topInfoCell: {
    flex: 1,
    borderBottom: `1.5 solid ${C.primary}`,
    paddingBottom: 4,
    paddingHorizontal: 4,
  },
  topInfoLabel: {
    fontSize: 5.5,
    color: C.gray500,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 1,
  },
  topInfoValue: {
    fontSize: 11,
    fontWeight: "bold",
    color: C.primaryDark,
  },

  /* ── Section ── */
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 0,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 3,
  },
  sectionHeaderPrimary: {
    backgroundColor: C.primary,
  },
  sectionHeaderEmerald: {
    backgroundColor: C.emerald,
  },
  sectionDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.5)",
    marginRight: 6,
  },
  sectionTitle: {
    fontSize: 7,
    fontWeight: "bold",
    color: C.white,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  /* ── Info Grid ── */
  infoGrid: {
    border: `0.75 solid ${C.gray200}`,
    borderTop: 0,
  },
  infoRow: {
    flexDirection: "row",
    borderBottom: `0.5 solid ${C.gray200}`,
  },
  infoRowLast: {
    flexDirection: "row",
  },
  infoCell: {
    padding: "3 6",
    borderRight: `0.5 solid ${C.gray200}`,
  },
  infoCellLast: {
    padding: "3 6",
  },
  infoLabel: {
    fontSize: 5.5,
    color: C.gray500,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 1,
  },
  infoValue: {
    fontSize: 8,
    fontWeight: "bold",
    color: C.grayDark,
  },

  /* ── Description Bar ── */
  descRow: {
    flexDirection: "row",
    border: `0.75 solid ${C.gray200}`,
    borderTop: 0,
    marginBottom: 8,
  },
  descCell: {
    flex: 1,
    padding: "4 6",
    textAlign: "center",
    borderRight: `0.5 solid ${C.gray200}`,
  },
  descCellLast: {
    flex: 1,
    padding: "4 6",
    textAlign: "center",
  },

  /* ── Cargo Table ── */
  tableHeader: {
    flexDirection: "row",
    backgroundColor: C.gray100,
    borderTop: `1 solid ${C.gray300}`,
    borderBottom: `1 solid ${C.gray300}`,
  },
  th: {
    padding: "3 2",
    fontSize: 5.5,
    fontWeight: "bold",
    color: C.gray600,
    textTransform: "uppercase",
    textAlign: "center",
    letterSpacing: 0.3,
    borderRight: `0.5 solid ${C.gray200}`,
  },
  thLast: {
    borderRight: 0,
  },
  tr: {
    flexDirection: "row",
    borderBottom: `0.5 solid ${C.gray100}`,
  },
  trAlt: {
    flexDirection: "row",
    borderBottom: `0.5 solid ${C.gray100}`,
    backgroundColor: C.gray50,
  },
  td: {
    padding: "2 2",
    fontSize: 6.5,
    color: C.gray700,
    textAlign: "center",
    borderRight: `0.5 solid ${C.gray100}`,
  },
  tdLast: {
    borderRight: 0,
  },
  tdLeft: {
    textAlign: "left",
  },
  tdRight: {
    textAlign: "right",
  },

  /* Subtotal row */
  trSub: {
    flexDirection: "row",
    backgroundColor: C.blueBg,
    borderBottom: `0.75 solid ${C.gray300}`,
    borderTop: `0.75 solid ${C.gray300}`,
  },
  tdSub: {
    padding: "2 2",
    fontSize: 6.5,
    fontWeight: "bold",
    color: C.primaryDark,
    textAlign: "center",
    borderRight: `0.5 solid ${C.gray200}`,
  },

  /* Grand total */
  trGrand: {
    flexDirection: "row",
    backgroundColor: C.primary,
    borderBottom: `1.5 solid ${C.primaryDark}`,
  },
  tdGrand: {
    padding: "3 2",
    fontSize: 7.5,
    fontWeight: "bold",
    color: C.white,
    textAlign: "center",
    borderRight: `0.5 solid rgba(255,255,255,0.15)`,
  },

  /* ── Summary Section ── */
  summaryContainer: {
    marginTop: 10,
  },
  summaryTitle: {
    fontSize: 9,
    fontWeight: "bold",
    color: C.primaryDark,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    textAlign: "center",
    marginBottom: 6,
    paddingBottom: 3,
    borderBottom: `1 solid ${C.gray200}`,
  },
  summaryGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 6,
  },
  summaryCol: {
    flex: 1,
  },
  sumHeader: {
    flexDirection: "row",
    backgroundColor: C.primary,
    borderRadius: 2,
    marginBottom: 0,
  },
  sumTh: {
    padding: "2 4",
    fontSize: 5.5,
    fontWeight: "bold",
    color: C.white,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  sumThR: {
    textAlign: "right",
  },
  sumTd: {
    padding: "2 4",
    fontSize: 7,
    color: C.gray700,
    borderBottom: `0.5 solid ${C.gray100}`,
  },
  sumTdR: {
    textAlign: "right",
    fontWeight: "bold",
    color: C.grayDark,
  },
  sumFoot: {
    flexDirection: "row",
    backgroundColor: C.blueBg,
    borderTop: `1 solid ${C.primary}`,
    borderRadius: 2,
  },
  sumFootText: {
    padding: "2 4",
    fontSize: 7,
    fontWeight: "bold",
    color: C.primaryDark,
  },

  /* ── Footer ── */
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 6,
    backgroundColor: C.gray50,
    borderTop: `0.75 solid ${C.gray200}`,
  },
  footerLeft: {
    fontSize: 5.5,
    color: C.gray400,
  },
  footerRight: {
    fontSize: 5.5,
    color: C.gray400,
    fontWeight: "bold",
  },
});

/* ── Column widths ── */
const W = {
  pos: "4%",
  pallet: "10%",
  pkgs: "6%",
  item: "9%",
  lote: "7%",
  brand: "10%",
  label: "11%",
  pres: "10%",
  size: "8%",
  prodDate: "8%",
  shipDate: "8%",
  weight: "9%",
};

const fmt = (n, d = 0) => {
  if (n == null || isNaN(n)) return "—";
  return Number(n).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
};

const fmtDate = (value) => {
  if (!value) return "—";
  const source = String(value);
  const date = new Date(source.includes("T") ? source : `${source}T00:00:00`);
  if (Number.isNaN(date.getTime())) return source;
  return date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getProducerName = (proceso, fallback = "—") => {
  const p = proceso?.productor;
  if (p) {
    return `${p.nombre || ""} ${p.apellido || ""}`.trim() || fallback;
  }
  return fallback;
};

const getPackingLot = (proceso) =>
  proceso?.lote?.nombre ||
  proceso?.lote?.numeroLote ||
  proceso?.lote?.numero_lote ||
  null;

const getFinishedLot = (det) =>
  det?.loteProductoTerminado || det?.lote_producto_terminado || null;

const getFinishedLotFromRecepcion = (proceso) =>
  proceso?.recepcion?.loteProductoTerminado ||
  proceso?.recepcion?.lote_producto_terminado ||
  null;

const groupByPosicion = (detalles) => {
  const groups = {};
  (detalles || []).forEach((det, idx) => {
    const pos = det.posicionCarga ?? det.posicion_carga ?? idx + 1;
    if (!groups[pos]) groups[pos] = [];
    // If pallet is cola with multiple sub-entries, expand them
    const prodDetalles = det.produccion?.detalles;
    if (prodDetalles && prodDetalles.length > 1) {
      prodDetalles.forEach((sub, si) => {
        const subProceso = sub.proceso;
        const subProductor = getProducerName(subProceso, det.productor || "—");
        const subLoteEmpaque = getPackingLot(subProceso) || det.lote || "—";
        const subLoteTerminado =
          getFinishedLotFromRecepcion(subProceso) || getFinishedLot(det) || "—";
        const subVariedad =
          subProceso?.etapa?.variedad?.nombre || det.variedad || "—";
        groups[pos].push({
          ...det,
          cajas: sub.totalCajas ?? sub.total_cajas ?? det.cajas,
          pesoKg: sub.pesoNetoKg ?? sub.peso_neto_kg ?? det.pesoKg,
          calibre: sub.calibre || det.calibre,
          marca: sub.marca || det.marca,
          presentacion: sub.presentacion || det.presentacion,
          etiqueta: sub.etiqueta || det.etiqueta,
          variedad: subVariedad,
          productor: subProductor,
          lote: subLoteEmpaque,
          loteProductoTerminado: subLoteTerminado,
          fechaProduccion:
            sub.fechaProduccion ??
            sub.fecha_produccion ??
            det.fechaProduccion ??
            det.fecha_produccion ??
            det.produccion?.fechaProduccion ??
            det.produccion?.fecha_produccion,
          numeroPallet: si === 0 ? det.numeroPallet : "",
          _subEntry: true,
          _subIndex: si,
          _subTotal: prodDetalles.length,
        });
      });
    } else {
      groups[pos].push({
        ...det,
        productor: det.productor || "—",
        lote: det.lote || "—",
        loteProductoTerminado:
          getFinishedLot(det) ||
          getFinishedLotFromRecepcion(
            det?.produccion?.detalles?.[0]?.proceso,
          ) ||
          "—",
        fechaProduccion:
          det.fechaProduccion ||
          det.fecha_produccion ||
          det.produccion?.fechaProduccion ||
          det.produccion?.fecha_produccion,
      });
    }
  });
  return Object.entries(groups).sort(([a], [b]) => Number(a) - Number(b));
};

const buildSummary = (detalles) => {
  // Expand cola pallets for accurate summary
  const expanded = [];
  (detalles || []).forEach((det) => {
    const prodDetalles = det.produccion?.detalles;
    if (prodDetalles && prodDetalles.length > 1) {
      prodDetalles.forEach((sub) => {
        const subProceso = sub.proceso;
        const subLoteEmpaque = getPackingLot(subProceso) || det.lote || "—";
        expanded.push({
          ...det,
          cajas: sub.totalCajas ?? sub.total_cajas ?? det.cajas,
          calibre: sub.calibre || det.calibre,
          productor: getProducerName(subProceso, det.productor || "—"),
          lote: subLoteEmpaque,
          loteProductoTerminado:
            getFinishedLotFromRecepcion(subProceso) ||
            getFinishedLot(det) ||
            "—",
        });
      });
    } else {
      expanded.push({
        ...det,
        productor: det.productor || "—",
        lote: det.lote || "—",
        loteProductoTerminado:
          getFinishedLot(det) ||
          getFinishedLotFromRecepcion(
            det?.produccion?.detalles?.[0]?.proceso,
          ) ||
          "—",
      });
    }
  });
  const byKey = (key) => {
    const map = {};
    expanded.forEach((d) => {
      const k = d[key] || "—";
      if (!map[k]) map[k] = 0;
      map[k] += Number(d.cajas) || 0;
    });
    return Object.entries(map).map(([nombre, cajas]) => ({ nombre, cajas }));
  };
  return {
    variedad: byKey("variedad"),
    calibre: byKey("calibre"),
    productor: byKey("productor"),
    lote: byKey("loteProductoTerminado"),
  };
};

/* ────────────────────────────────────── */
/*       MAIN COMPONENT                  */
/* ────────────────────────────────────── */

const CargoManifestPDF = ({ embarque, empresaLogoUrl, sentinelLogoUrl }) => {
  if (!embarque) return null;

  const det = embarque.detalles || [];
  const groups = groupByPosicion(det);
  const summary = buildSummary(det);
  const companyInitial = (embarque.empresaRazonSocial || "S")[0];

  let grandPkgs = 0;
  let grandWeight = 0;

  return (
    <Document>
      <Page size='LETTER' style={s.page}>
        {/* ═══════ HEADER BAND ═══════ */}
        <View style={s.headerBand}>
          <View style={s.headerLeft}>
            {empresaLogoUrl ? (
              <Image src={empresaLogoUrl} style={s.logo} />
            ) : (
              <View style={s.logoPlaceholder}>
                <Text style={s.logoPlaceholderText}>{companyInitial}</Text>
              </View>
            )}
            <View>
              <Text style={s.companyName}>
                {(embarque.empresaRazonSocial || "EMPRESA").toUpperCase()}
              </Text>
              <Text style={s.companySubText}>
                RFC: {embarque.empresaRfc || "—"}
              </Text>
            </View>
          </View>

          <View style={s.headerCenter}>
            <Text style={s.manifestTitle}>CARGO MANIFEST</Text>
            <Text style={s.manifestSub}>SHIPPING DOCUMENT</Text>
          </View>

          <View style={s.headerRight}>
            {sentinelLogoUrl ? (
              <Image src={sentinelLogoUrl} style={s.sentinelLogo} />
            ) : null}
            <Text style={s.sentinelText}>SENTINEL</Text>
          </View>
        </View>

        {/* ═══════ BODY ═══════ */}
        <View style={s.body}>
          {/* ── MIC / FACTURA / DATE / HOUR ── */}
          <View style={s.topInfoRow}>
            <View style={s.topInfoCell}>
              <Text style={s.topInfoLabel}>MIC / Manifiesto</Text>
              <Text style={s.topInfoValue}>
                {embarque.manifiesto || embarque.folioEmbarque || "—"}
              </Text>
            </View>
            <View style={s.topInfoCell}>
              <Text style={s.topInfoLabel}>Factura / Invoice</Text>
              <Text style={s.topInfoValue}>{embarque.factura || "—"}</Text>
            </View>
            <View style={s.topInfoCell}>
              <Text style={s.topInfoLabel}>Date of Loading</Text>
              <Text style={s.topInfoValue}>
                {embarque.fechaEmbarque || "—"}
              </Text>
            </View>
            <View style={s.topInfoCell}>
              <Text style={s.topInfoLabel}>Hour of Loading</Text>
              <Text style={s.topInfoValue}>
                {embarque.createdAt?.slice(11, 19) || "—"}
              </Text>
            </View>
          </View>

          {/* ── SHIPPER ── */}
          <View style={[s.sectionHeader, s.sectionHeaderEmerald]}>
            <View style={s.sectionDot} />
            <Text style={s.sectionTitle}>Shipper / Embarcador</Text>
          </View>
          <View style={s.infoGrid}>
            <View style={s.infoRow}>
              <View style={[s.infoCell, { width: "40%" }]}>
                <Text style={s.infoLabel}>Name / Razón Social</Text>
                <Text style={s.infoValue}>
                  {embarque.empresaRazonSocial || "—"}
                </Text>
              </View>
              <View style={[s.infoCell, { width: "35%" }]}>
                <Text style={s.infoLabel}>Address / Dirección</Text>
                <Text style={s.infoValue}>
                  {embarque.empresaDireccion || "—"}
                </Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>Tax ID / RFC</Text>
                <Text style={s.infoValue}>{embarque.empresaRfc || "—"}</Text>
              </View>
            </View>
            <View style={s.infoRowLast}>
              <View style={[s.infoCell, { width: "40%" }]}>
                <Text style={s.infoLabel}>City / Ciudad</Text>
                <Text style={s.infoValue}>{embarque.empresaCiudad || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "35%" }]}>
                <Text style={s.infoLabel}>Country / País</Text>
                <Text style={s.infoValue}>{embarque.empresaPais || "—"}</Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>Customs Broker MX</Text>
                <Text style={s.infoValue}>
                  {embarque.empresaAgenteAduanaMx || "—"}
                </Text>
              </View>
            </View>
          </View>

          {/* ── CONSIGNEE ── */}
          <View style={[s.sectionHeader, s.sectionHeaderPrimary]}>
            <View style={s.sectionDot} />
            <Text style={s.sectionTitle}>Consignee / Consignatario</Text>
          </View>
          <View style={s.infoGrid}>
            <View style={s.infoRow}>
              <View style={[s.infoCell, { width: "40%" }]}>
                <Text style={s.infoLabel}>Name / Nombre</Text>
                <Text style={s.infoValue}>
                  {embarque.consigneNombre || "—"}
                </Text>
              </View>
              <View style={[s.infoCell, { width: "35%" }]}>
                <Text style={s.infoLabel}>Address / Dirección</Text>
                <Text style={s.infoValue}>
                  {embarque.consigneDireccion || "—"}
                </Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>Tax ID / RFC</Text>
                <Text style={s.infoValue}>{embarque.consigneRfc || "—"}</Text>
              </View>
            </View>
            <View style={s.infoRowLast}>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>City / Ciudad</Text>
                <Text style={s.infoValue}>
                  {embarque.consigneCiudad || "—"}
                </Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Country / País</Text>
                <Text style={s.infoValue}>{embarque.consignePais || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Customs Broker EUA</Text>
                <Text style={s.infoValue}>
                  {embarque.consigneAgenteAduanaEua || "—"}
                </Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>Storage / Bodega</Text>
                <Text style={s.infoValue}>
                  {embarque.consigneBodega || "—"}
                </Text>
              </View>
            </View>
          </View>

          {/* ── TRANSPORTER ── */}
          <View style={[s.sectionHeader, s.sectionHeaderPrimary]}>
            <View style={s.sectionDot} />
            <Text style={s.sectionTitle}>Transporter / Transportista</Text>
          </View>
          <View style={s.infoGrid}>
            <View style={s.infoRow}>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Carrier / Línea</Text>
                <Text style={s.infoValue}>{embarque.transportista || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Driver / Chofer</Text>
                <Text style={s.infoValue}>{embarque.chofer || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Container / No. Caja</Text>
                <Text style={s.infoValue}>
                  {embarque.numeroContenedor || "—"}
                </Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>SCAC</Text>
                <Text style={s.infoValue}>{embarque.scac || "—"}</Text>
              </View>
            </View>
            <View style={s.infoRow}>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Container Brand</Text>
                <Text style={s.infoValue}>{embarque.marcaCaja || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Container Plate</Text>
                <Text style={s.infoValue}>{embarque.placaCaja || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Vehicle Brand</Text>
                <Text style={s.infoValue}>{embarque.marcaTracto || "—"}</Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>Vehicle Plate</Text>
                <Text style={s.infoValue}>{embarque.placaTracto || "—"}</Text>
              </View>
            </View>
            <View style={s.infoRowLast}>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Seal / Sello</Text>
                <Text style={s.infoValue}>{embarque.sello || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Border / Destino</Text>
                <Text style={s.infoValue}>{embarque.destino || "—"}</Text>
              </View>
              <View style={[s.infoCell, { width: "25%" }]}>
                <Text style={s.infoLabel}>Temperature</Text>
                <Text style={s.infoValue}>
                  {embarque.temperatura ? `${embarque.temperatura}°F` : "—"}
                </Text>
              </View>
              <View style={[s.infoCellLast, { width: "25%" }]}>
                <Text style={s.infoLabel}>Capacity / Volumen</Text>
                <Text style={s.infoValue}>
                  {embarque.capacidadVolumen || "—"}
                </Text>
              </View>
            </View>
          </View>

          {/* ── DESCRIPTION OF MERCHANDISE ── */}
          <View style={[s.sectionHeader, s.sectionHeaderEmerald]}>
            <View style={s.sectionDot} />
            <Text style={s.sectionTitle}>
              Description of Merchandise / Descripción de Mercancía
            </Text>
          </View>
          <View style={s.descRow}>
            <View style={s.descCell}>
              <Text style={s.topInfoLabel}>Total Pallets</Text>
              <Text style={[s.infoValue, { fontSize: 10 }]}>
                {embarque.totalPallets ?? 0}
              </Text>
            </View>
            <View style={s.descCell}>
              <Text style={s.topInfoLabel}>Packages / Cajas</Text>
              <Text style={[s.infoValue, { fontSize: 10 }]}>
                {fmt(embarque.totalCajas)}
              </Text>
            </View>
            <View style={s.descCell}>
              <Text style={s.topInfoLabel}>Weight / KG</Text>
              <Text style={[s.infoValue, { fontSize: 10 }]}>
                {fmt(embarque.pesoTotalKg)}
              </Text>
            </View>
            <View style={s.descCellLast}>
              <Text style={s.topInfoLabel}>Código Rastreabilidad</Text>
              <Text style={[s.infoValue, { fontSize: 10 }]}>
                {embarque.codigoRastreo || "—"}
              </Text>
            </View>
          </View>

          {/* ── CARGO TABLE ── */}
          <View style={s.tableHeader}>
            <Text style={[s.th, { width: W.pos }]}>POS.</Text>
            <Text style={[s.th, { width: W.pallet }]}>PALLETS</Text>
            <Text style={[s.th, { width: W.pkgs }]}>PKGS</Text>
            <Text style={[s.th, { width: W.item }]}>ITEM</Text>
            <Text style={[s.th, { width: W.lote }]}>LOTE</Text>
            <Text style={[s.th, { width: W.brand }]}>BRAND</Text>
            <Text style={[s.th, { width: W.label }]}>LABEL</Text>
            <Text style={[s.th, { width: W.pres }]}>PRESENTATION</Text>
            <Text style={[s.th, { width: W.size }]}>SIZE</Text>
            <Text style={[s.th, { width: W.prodDate }]}>PROD DATE</Text>
            <Text style={[s.th, { width: W.shipDate }]}>SHIP DATE</Text>
            <Text style={[s.th, s.thLast, { width: W.weight }]}>GROSS WT</Text>
          </View>

          {groups.map(([pos, items]) => {
            let posPkgs = 0;
            let posWeight = 0;
            items.forEach((d) => {
              posPkgs += Number(d.cajas) || 0;
              posWeight += Number(d.pesoKg) || 0;
            });
            grandPkgs += posPkgs;
            grandWeight += posWeight;

            return (
              <View key={pos}>
                {items.map((d, i) => (
                  <View
                    style={i % 2 === 0 ? s.tr : s.trAlt}
                    key={`${pos}-${i}`}
                  >
                    <Text style={[s.td, { width: W.pos }]}>{pos}</Text>
                    <Text style={[s.td, s.tdLeft, { width: W.pallet }]}>
                      {d.numeroPallet || d.folioProduccin || "—"}
                    </Text>
                    <Text style={[s.td, s.tdRight, { width: W.pkgs }]}>
                      {d.cajas ?? 0}
                    </Text>
                    <Text style={[s.td, s.tdLeft, { width: W.item }]}>
                      {d.variedad || "—"}
                    </Text>
                    <Text style={[s.td, { width: W.lote }]}>
                      {d.loteProductoTerminado || "—"}
                    </Text>
                    <Text style={[s.td, s.tdLeft, { width: W.brand }]}>
                      {d.marca || "—"}
                    </Text>
                    <Text style={[s.td, s.tdLeft, { width: W.label }]}>
                      {d.etiqueta || "—"}
                    </Text>
                    <Text style={[s.td, { width: W.pres }]}>
                      {d.presentacion || d.tipoEmpaque || "—"}
                    </Text>
                    <Text style={[s.td, { width: W.size }]}>
                      {d.calibre ? `CAL ${d.calibre}` : "—"}
                    </Text>
                    <Text style={[s.td, { width: W.prodDate }]}>
                      {fmtDate(d.fechaProduccion || d.fecha_produccion)}
                    </Text>
                    <Text style={[s.td, { width: W.shipDate }]}>
                      {fmtDate(
                        embarque.fechaEmbarque || embarque.fecha_embarque,
                      )}
                    </Text>
                    <Text
                      style={[s.td, s.tdLast, s.tdRight, { width: W.weight }]}
                    >
                      {fmt(d.pesoKg, 2)}
                    </Text>
                  </View>
                ))}
                {/* Position subtotal */}
                <View style={s.trSub}>
                  <Text style={[s.tdSub, { width: W.pos }]}> </Text>
                  <Text
                    style={[s.tdSub, { width: W.pallet, textAlign: "left" }]}
                  >
                    SUBTOTAL POS. {pos}
                  </Text>
                  <Text
                    style={[s.tdSub, { width: W.pkgs, textAlign: "right" }]}
                  >
                    {posPkgs}
                  </Text>
                  <Text style={[s.tdSub, { width: W.item }]}> </Text>
                  <Text style={[s.tdSub, { width: W.lote }]}> </Text>
                  <Text style={[s.tdSub, { width: W.brand }]}> </Text>
                  <Text style={[s.tdSub, { width: W.label }]}> </Text>
                  <Text style={[s.tdSub, { width: W.pres }]}> </Text>
                  <Text style={[s.tdSub, { width: W.size }]}> </Text>
                  <Text style={[s.tdSub, { width: W.prodDate }]}> </Text>
                  <Text style={[s.tdSub, { width: W.shipDate }]}> </Text>
                  <Text
                    style={[s.tdSub, { width: W.weight, textAlign: "right" }]}
                  >
                    {fmt(posWeight, 2)}
                  </Text>
                </View>
              </View>
            );
          })}

          {/* Grand total */}
          <View style={s.trGrand}>
            <Text style={[s.tdGrand, { width: W.pos }]}> </Text>
            <Text style={[s.tdGrand, { width: W.pallet, textAlign: "left" }]}>
              GRAND TOTAL
            </Text>
            <Text style={[s.tdGrand, { width: W.pkgs, textAlign: "right" }]}>
              {fmt(grandPkgs)}
            </Text>
            <Text style={[s.tdGrand, { width: W.item }]}> </Text>
            <Text style={[s.tdGrand, { width: W.lote }]}> </Text>
            <Text style={[s.tdGrand, { width: W.brand }]}> </Text>
            <Text style={[s.tdGrand, { width: W.label }]}> </Text>
            <Text style={[s.tdGrand, { width: W.pres }]}> </Text>
            <Text style={[s.tdGrand, { width: W.size }]}> </Text>
            <Text style={[s.tdGrand, { width: W.prodDate }]}> </Text>
            <Text style={[s.tdGrand, { width: W.shipDate }]}> </Text>
            <Text style={[s.tdGrand, { width: W.weight, textAlign: "right" }]}>
              {fmt(grandWeight, 2)}
            </Text>
          </View>

          {/* ── RESUMEN ── */}
          {det.length > 0 && (
            <View style={s.summaryContainer}>
              <Text style={s.summaryTitle}>Summary / Resumen</Text>

              <View style={s.summaryGrid}>
                {/* By Variedad */}
                <View style={s.summaryCol}>
                  <View style={s.sumHeader}>
                    <Text style={[s.sumTh, { width: "60%" }]}>VARIEDAD</Text>
                    <Text style={[s.sumTh, s.sumThR, { width: "40%" }]}>
                      CAJAS
                    </Text>
                  </View>
                  {summary.variedad.map((r, i) => (
                    <View key={i} style={{ flexDirection: "row" }}>
                      <Text style={[s.sumTd, { width: "60%" }]}>
                        {r.nombre}
                      </Text>
                      <Text style={[s.sumTd, s.sumTdR, { width: "40%" }]}>
                        {fmt(r.cajas)}
                      </Text>
                    </View>
                  ))}
                  <View style={s.sumFoot}>
                    <Text style={[s.sumFootText, { width: "60%" }]}>TOTAL</Text>
                    <Text
                      style={[
                        s.sumFootText,
                        { width: "40%", textAlign: "right" },
                      ]}
                    >
                      {fmt(summary.variedad.reduce((a, b) => a + b.cajas, 0))}
                    </Text>
                  </View>
                </View>

                {/* By Calibre */}
                <View style={s.summaryCol}>
                  <View style={s.sumHeader}>
                    <Text style={[s.sumTh, { width: "60%" }]}>CALIBRE</Text>
                    <Text style={[s.sumTh, s.sumThR, { width: "40%" }]}>
                      CAJAS
                    </Text>
                  </View>
                  {summary.calibre.map((r, i) => (
                    <View key={i} style={{ flexDirection: "row" }}>
                      <Text style={[s.sumTd, { width: "60%" }]}>
                        {r.nombre}
                      </Text>
                      <Text style={[s.sumTd, s.sumTdR, { width: "40%" }]}>
                        {fmt(r.cajas)}
                      </Text>
                    </View>
                  ))}
                  <View style={s.sumFoot}>
                    <Text style={[s.sumFootText, { width: "60%" }]}>TOTAL</Text>
                    <Text
                      style={[
                        s.sumFootText,
                        { width: "40%", textAlign: "right" },
                      ]}
                    >
                      {fmt(summary.calibre.reduce((a, b) => a + b.cajas, 0))}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={s.summaryGrid}>
                {/* By Productor */}
                <View style={s.summaryCol}>
                  <View style={s.sumHeader}>
                    <Text style={[s.sumTh, { width: "60%" }]}>PRODUCTOR</Text>
                    <Text style={[s.sumTh, s.sumThR, { width: "40%" }]}>
                      CAJAS
                    </Text>
                  </View>
                  {summary.productor.map((r, i) => (
                    <View key={i} style={{ flexDirection: "row" }}>
                      <Text style={[s.sumTd, { width: "60%" }]}>
                        {r.nombre}
                      </Text>
                      <Text style={[s.sumTd, s.sumTdR, { width: "40%" }]}>
                        {fmt(r.cajas)}
                      </Text>
                    </View>
                  ))}
                  <View style={s.sumFoot}>
                    <Text style={[s.sumFootText, { width: "60%" }]}>TOTAL</Text>
                    <Text
                      style={[
                        s.sumFootText,
                        { width: "40%", textAlign: "right" },
                      ]}
                    >
                      {fmt(summary.productor.reduce((a, b) => a + b.cajas, 0))}
                    </Text>
                  </View>
                </View>

                {/* By Lote */}
                <View style={s.summaryCol}>
                  <View style={s.sumHeader}>
                    <Text style={[s.sumTh, { width: "60%" }]}>LOTE</Text>
                    <Text style={[s.sumTh, s.sumThR, { width: "40%" }]}>
                      CAJAS
                    </Text>
                  </View>
                  {summary.lote.map((r, i) => (
                    <View key={i} style={{ flexDirection: "row" }}>
                      <Text style={[s.sumTd, { width: "60%" }]}>
                        {r.nombre}
                      </Text>
                      <Text style={[s.sumTd, s.sumTdR, { width: "40%" }]}>
                        {fmt(r.cajas)}
                      </Text>
                    </View>
                  ))}
                  <View style={s.sumFoot}>
                    <Text style={[s.sumFootText, { width: "60%" }]}>TOTAL</Text>
                    <Text
                      style={[
                        s.sumFootText,
                        { width: "40%", textAlign: "right" },
                      ]}
                    >
                      {fmt(summary.lote.reduce((a, b) => a + b.cajas, 0))}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* ═══════ FOOTER ═══════ */}
        <View style={s.footer} fixed>
          <Text style={s.footerLeft}>
            {embarque.empresaRazonSocial || "—"} •{" "}
            {embarque.fechaEmbarque || "—"}
          </Text>
          <Text style={s.footerRight}>
            SENTINEL 3.0 • {embarque.manifiesto || embarque.folioEmbarque || ""}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default CargoManifestPDF;

import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  Font,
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
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-600-normal.ttf",
      fontWeight: 600,
    },
    {
      src: "https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-700-normal.ttf",
      fontWeight: "bold",
    },
  ],
});

const C = {
  primary: "#4f46e5",
  primaryDark: "#3730a3",
  primarySoft: "#eef2ff",
  blue: "#2563eb",
  blueSoft: "#dbeafe",
  emerald: "#059669",
  emeraldSoft: "#d1fae5",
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

const s = StyleSheet.create({
  page: {
    padding: 0,
    paddingTop: 20,
    paddingBottom: 30,
    fontFamily: "Montserrat",
    fontSize: 8,
    color: C.text,
    backgroundColor: C.white,
  },
  headerBand: {
    backgroundColor: C.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    marginTop: -20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  logo: {
    width: 38,
    height: 38,
    objectFit: "contain",
  },
  logoPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 6,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  logoPlaceholderText: {
    color: C.primary,
    fontSize: 14,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  companyName: {
    fontSize: 16,
    fontWeight: "bold",
    color: C.white,
    letterSpacing: 0.4,
  },
  companySubText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 9,
    marginTop: 2,
    fontWeight: 500,
  },
  headerRight: {
    minWidth: 180,
    alignItems: "flex-start",
  },
  headerLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  headerValue: {
    color: C.white,
    fontSize: 19,
    fontWeight: 600,
    marginTop: 1,
  },
  metaRow: {
    paddingHorizontal: 28,
    paddingVertical: 3,
    backgroundColor: C.primarySoft,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  metaItem: { flex: 1 },
  metaLabel: {
    fontSize: 5.7,
    color: C.muted,
    textTransform: "uppercase",
    letterSpacing: 0.1,
    fontWeight: 600,
  },
  metaValue: {
    fontSize: 7.2,
    color: C.text,
    fontWeight: 600,
    marginTop: 0,
  },
  body: {
    paddingHorizontal: 28,
    paddingTop: 0,
  },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    marginBottom: 1,
  },
  sectionBar: {
    width: 2,
    height: 8,
    backgroundColor: C.primary,
    borderRadius: 1,
    marginRight: 3,
  },
  sectionTitleText: {
    fontSize: 7.8,
    fontWeight: "bold",
    color: C.text,
    letterSpacing: 0,
  },
  sectionSubtitle: {
    fontSize: 5.4,
    color: C.muted,
    marginTop: 0,
    marginBottom: 2,
    fontWeight: 500,
  },
  infoGrid: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: "row",
    borderBottom: `1 solid ${C.border}`,
  },
  infoRowLast: {
    flexDirection: "row",
  },
  infoCell: {
    padding: "1.5 2.5",
    borderRight: `1 solid ${C.border}`,
  },
  infoCellLast: {
    padding: "1.5 2.5",
  },
  infoLabel: {
    fontSize: 3.8,
    color: C.muted,
    textTransform: "uppercase",
    letterSpacing: 0.1,
    marginBottom: 0,
    fontWeight: 600,
  },
  infoValue: {
    fontSize: 4.8,
    fontWeight: 600,
    color: C.text,
  },
  tableWrap: {
    marginTop: 0,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: C.primary,
  },
  th: {
    padding: "4 2.6",
    fontSize: 5.9,
    fontWeight: "bold",
    color: C.white,
    textTransform: "uppercase",
    textAlign: "center",
    letterSpacing: 0.2,
    borderRight: `0.5 solid rgba(255,255,255,0.15)`,
  },
  thLast: {
    borderRight: 0,
  },
  tr: {
    flexDirection: "row",
    borderTop: `1 solid ${C.border}`,
  },
  trAlt: {
    flexDirection: "row",
    borderTop: `1 solid ${C.border}`,
    backgroundColor: C.zebra,
  },
  td: {
    padding: "3.8 2.6",
    fontSize: 5.8,
    color: C.text,
    textAlign: "center",
    borderRight: `0.5 solid ${C.border}`,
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
    backgroundColor: C.primarySoft,
    borderTop: `1 solid ${C.primary}`,
  },
  tdSub: {
    padding: "3.8 2.6",
    fontSize: 5.9,
    fontWeight: "bold",
    color: C.primaryDark,
    textAlign: "center",
    borderRight: `0.5 solid ${C.border}`,
  },
  trGrand: {
    flexDirection: "row",
    backgroundColor: C.primary,
    borderBottom: `1.5 solid ${C.primaryDark}`,
  },
  tdGrand: {
    padding: "4.2 2.6",
    fontSize: 6.1,
    fontWeight: "bold",
    color: C.white,
    textAlign: "center",
    borderRight: `0.5 solid rgba(255,255,255,0.15)`,
  },
  summaryContainer: {
    marginTop: 10,
  },
  summaryTableWrap: {
    marginTop: 2,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  summaryHeader: {
    flexDirection: "row",
    backgroundColor: C.primary,
  },
  summaryTh: {
    padding: "4 2.6",
    fontSize: 5.7,
    fontWeight: "bold",
    color: C.white,
    textTransform: "uppercase",
    textAlign: "center",
    letterSpacing: 0.2,
    borderRight: `0.5 solid rgba(255,255,255,0.15)`,
  },
  summaryThLast: {
    borderRight: 0,
  },
  summaryRow: {
    flexDirection: "row",
    borderTop: `1 solid ${C.border}`,
  },
  summaryRowAlt: {
    flexDirection: "row",
    borderTop: `1 solid ${C.border}`,
    backgroundColor: C.zebra,
  },
  summaryTd: {
    padding: "3.8 2.6",
    fontSize: 5.7,
    color: C.text,
    textAlign: "center",
    borderRight: `0.5 solid ${C.border}`,
  },
  summaryTdLast: {
    borderRight: 0,
  },
  summaryTotalRow: {
    flexDirection: "row",
    backgroundColor: C.primarySoft,
    borderTop: `1 solid ${C.primary}`,
  },
  summaryTotalText: {
    padding: "4 2.6",
    fontSize: 5.9,
    fontWeight: "bold",
    color: C.primaryDark,
    textAlign: "center",
    borderRight: `0.5 solid ${C.border}`,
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
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: 0,
  },
  sumTh: {
    padding: "5 6",
    fontSize: 6,
    fontWeight: "bold",
    color: C.white,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  sumThR: {
    textAlign: "right",
  },
  sumTd: {
    padding: "5 6",
    fontSize: 7,
    color: C.text,
    borderBottom: `1 solid ${C.border}`,
  },
  sumTdR: {
    textAlign: "right",
    fontWeight: "bold",
    color: C.text,
  },
  sumFoot: {
    flexDirection: "row",
    backgroundColor: C.primarySoft,
    borderTop: `1 solid ${C.primary}`,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  sumFootText: {
    padding: "5 6",
    fontSize: 7,
    fontWeight: "bold",
    color: C.primaryDark,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 3,
    backgroundColor: C.zebra,
    borderTop: `1 solid ${C.border}`,
  },
  footerLeft: {
    fontSize: 6,
    color: C.light,
  },
  footerRight: {
    fontSize: 6,
    color: C.light,
    fontWeight: "bold",
  },
});

/* ── Column widths ── */
const W = {
  pos: "4%",
  pallet: "9%",
  pkgs: "5%",
  item: "7%",
  lote: "7%",
  brand: "8%",
  label: "9%",
  pres: "7%",
  presPallet: "9%",
  organic: "6%",
  size: "6%",
  prodDate: "7%",
  shipDate: "7%",
  weight: "9%",
};

const SW = {
  origen: "12%",
  variedad: "20%",
  calibre: "12%",
  presPallet: "26%",
  lote: "20%",
  cajas: "10%",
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

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const getOrigenByProductor = (productor) => {
  const normalized = normalizeText(productor);
  return normalized.includes("daniella") ? "AGD" : "SFA";
};

const getRecipeEtiquetaByCalibre = (recipe, calibre) => {
  if (!recipe?.recipeCalibres || !calibre) return "";

  const calibreKey = normalizeText(calibre);
  const matchedRecipeCalibre = recipe.recipeCalibres.find((recipeCalibre) => {
    const calibreNombre = recipeCalibre?.calibre?.nombre || "";
    const calibreValor = recipeCalibre?.calibre?.valor || "";
    return (
      normalizeText(calibreNombre) === calibreKey ||
      normalizeText(calibreValor) === calibreKey
    );
  });

  const plu =
    matchedRecipeCalibre?.plus?.find((item) => !item?.isOrganic) ||
    matchedRecipeCalibre?.plus?.[0];

  return plu?.product?.brand?.name || plu?.product?.brand?.code || "";
};

const isOrganicByRecipeAndCalibre = (recipe, calibre) => {
  if (!recipe?.recipeCalibres || !calibre) return null;

  const calibreKey = normalizeText(calibre);
  const matchedRecipeCalibre = recipe.recipeCalibres.find((recipeCalibre) => {
    const calibreNombre = recipeCalibre?.calibre?.nombre || "";
    const calibreValor = recipeCalibre?.calibre?.valor || "";
    return (
      normalizeText(calibreNombre) === calibreKey ||
      normalizeText(calibreValor) === calibreKey
    );
  });

  if (!matchedRecipeCalibre?.plus?.length) return null;

  const organicPlu = matchedRecipeCalibre.plus.find(
    (item) => item?.isOrganic === true,
  );

  if (organicPlu) return true;

  const conventionalPlu = matchedRecipeCalibre.plus.find(
    (item) => item?.isOrganic === false,
  );

  if (conventionalPlu) return false;

  return null;
};

const getOrganicLabel = (item, fallbackItem = null) => {
  const directClasificacion =
    item?.clasificacion ||
    item?.classification ||
    item?.tipoClasificacion ||
    item?.produccion?.clasificacion ||
    item?.produccion?.classification ||
    item?.proceso?.clasificacion ||
    item?.proceso?.recepcion?.clasificacion ||
    item?.recepcion?.clasificacion;
  const fallbackClasificacion =
    fallbackItem?.clasificacion ||
    fallbackItem?.classification ||
    fallbackItem?.tipoClasificacion ||
    fallbackItem?.produccion?.clasificacion ||
    fallbackItem?.produccion?.classification ||
    fallbackItem?.proceso?.clasificacion ||
    fallbackItem?.proceso?.recepcion?.clasificacion ||
    fallbackItem?.recepcion?.clasificacion;
  const clasificacion = normalizeText(
    directClasificacion || fallbackClasificacion,
  );

  if (clasificacion === "organico" || clasificacion === "organic") return "SI";
  if (clasificacion === "convencional" || clasificacion === "conventional")
    return "NO";

  if (typeof item?.isOrganico === "boolean")
    return item.isOrganico ? "SI" : "NO";
  if (typeof item?.is_organic === "boolean")
    return item.is_organic ? "SI" : "NO";
  if (typeof item?.isOrganic === "boolean") return item.isOrganic ? "SI" : "NO";
  if (typeof item?.produccion?.isOrganico === "boolean")
    return item.produccion.isOrganico ? "SI" : "NO";
  if (typeof item?.produccion?.is_organic === "boolean")
    return item.produccion.is_organic ? "SI" : "NO";
  if (typeof item?.produccion?.isOrganic === "boolean")
    return item.produccion.isOrganic ? "SI" : "NO";

  if (typeof fallbackItem?.isOrganico === "boolean")
    return fallbackItem.isOrganico ? "SI" : "NO";
  if (typeof fallbackItem?.is_organic === "boolean")
    return fallbackItem.is_organic ? "SI" : "NO";
  if (typeof fallbackItem?.isOrganic === "boolean")
    return fallbackItem.isOrganic ? "SI" : "NO";
  if (typeof fallbackItem?.produccion?.isOrganico === "boolean")
    return fallbackItem.produccion.isOrganico ? "SI" : "NO";
  if (typeof fallbackItem?.produccion?.is_organic === "boolean")
    return fallbackItem.produccion.is_organic ? "SI" : "NO";
  if (typeof fallbackItem?.produccion?.isOrganic === "boolean")
    return fallbackItem.produccion.isOrganic ? "SI" : "NO";

  const organicByRecipe =
    isOrganicByRecipeAndCalibre(item?.recipe, item?.calibre) ??
    isOrganicByRecipeAndCalibre(
      fallbackItem?.recipe,
      item?.calibre || fallbackItem?.calibre,
    ) ??
    isOrganicByRecipeAndCalibre(
      fallbackItem?.produccion?.recipe,
      item?.calibre || fallbackItem?.calibre,
    );

  if (organicByRecipe === true) return "SI";
  if (organicByRecipe === false) return "NO";

  return "NO";
};

const getRecipeName = (recipe, fallback = "—") =>
  String(recipe?.name || recipe?.nombre || recipe?.code || "").trim() ||
  fallback;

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

// Mantiene la misma prioridad usada en Embarques para Lote Empaque.
const getLoteEmpaqueLikeProduccion = (item) =>
  item?.loteProductoTerminado ||
  item?.lote_producto_terminado ||
  item?.recepcion?.loteProductoTerminado ||
  item?.recepcion?.lote_producto_terminado ||
  "";

const getLoteEmpaqueForDetalle = (det, firstProdDetalle = null) =>
  det?.loteEmpaque ||
  det?.lote_empaque ||
  getLoteEmpaqueLikeProduccion(det?.produccion?.proceso) ||
  getLoteEmpaqueLikeProduccion(det?.proceso) ||
  getLoteEmpaqueLikeProduccion(firstProdDetalle?.proceso) ||
  getPackingLot(det?.produccion?.proceso) ||
  getPackingLot(det?.proceso) ||
  getPackingLot(firstProdDetalle?.proceso) ||
  det?.lote ||
  null;

const getFinishedLot = (det) =>
  det?.loteProductoTerminado || det?.lote_producto_terminado || null;

const getFinishedLotLikeProduccion = (item, fallback = null) =>
  item?.loteProductoTerminado ||
  item?.lote_producto_terminado ||
  item?.produccion?.loteProductoTerminado ||
  item?.produccion?.lote_producto_terminado ||
  fallback?.produccion?.loteProductoTerminado ||
  fallback?.produccion?.lote_producto_terminado ||
  fallback?.loteProductoTerminado ||
  fallback?.lote_producto_terminado ||
  item?.proceso?.loteProductoTerminado ||
  item?.proceso?.lote_producto_terminado ||
  item?.proceso?.recepcion?.loteProductoTerminado ||
  item?.proceso?.recepcion?.lote_producto_terminado ||
  null;

const getVariedadLikeProduccion = (item, fallback = null) =>
  item?.variedad?.nombre ||
  item?.proceso?.etapa?.variedad?.nombre ||
  item?.proceso?.recepcion?.variedad?.nombre ||
  item?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
  item?.produccion?.variedad?.nombre ||
  item?.produccion?.proceso?.etapa?.variedad?.nombre ||
  item?.produccion?.proceso?.recepcion?.variedad?.nombre ||
  item?.produccion?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
  item?.produccion?.detalles?.[0]?.proceso?.etapa?.variedad?.nombre ||
  item?.produccion?.detalles?.[0]?.proceso?.recepcion?.variedad?.nombre ||
  item?.produccion?.detalles?.[0]?.proceso?.recepcion?.salidaCampo?.variedad
    ?.nombre ||
  fallback;

const getPresentationPalletLikeProduccion = (item) => {
  const firstRecipe = Array.isArray(item?.produccion?.detalles)
    ? item.produccion.detalles
        .map((detalle) => detalle?.recipe?.name || detalle?.recipe?.code || "")
        .find(Boolean)
    : "";

  return (
    firstRecipe ||
    item?.produccion?.recipe?.name ||
    item?.produccion?.recipe?.code ||
    item?.recipe?.name ||
    item?.recipe?.code ||
    ""
  );
};

const groupByPosicion = (detalles) => {
  const groups = {};
  // Pre-calcular el máximo posición asignada para el fallback
  const maxAssigned = (detalles || []).reduce((max, det) => {
    const p = det.posicionCarga ?? det.posicion_carga ?? 0;
    return Math.max(max, Number(p) || 0);
  }, 0);
  let fallbackCounter = maxAssigned;
  (detalles || []).forEach((det) => {
    const assigned = det.posicionCarga ?? det.posicion_carga;
    const pos = assigned != null ? assigned : ++fallbackCounter;
    if (!groups[pos]) groups[pos] = [];
    const prodDetalles = Array.isArray(det?.produccion?.detalles)
      ? det.produccion.detalles
      : [];

    if (prodDetalles.length > 0) {
      prodDetalles.forEach((sub, si) => {
        const subProceso = sub?.proceso;
        const subLoteEmpaque =
          getLoteEmpaqueLikeProduccion(subProceso) ||
          getPackingLot(subProceso) ||
          sub?.loteEmpaque ||
          sub?.lote_empaque ||
          sub?.lote ||
          getLoteEmpaqueForDetalle(det, sub) ||
          "—";
        const subLoteTerminado = getFinishedLotLikeProduccion(sub, det) || "—";
        const subVariedad = getVariedadLikeProduccion(sub, det.variedad) || "—";
        const subEtiqueta =
          getRecipeEtiquetaByCalibre(sub?.recipe, sub?.calibre) ||
          getRecipeEtiquetaByCalibre(
            det?.produccion?.recipe,
            sub?.calibre || det?.calibre,
          ) ||
          sub?.etiqueta ||
          sub?.label ||
          sub?.etiqueta_nombre ||
          det?.etiqueta ||
          det?.produccion?.etiqueta ||
          sub?.marca ||
          det?.marca ||
          "—";

        groups[pos].push({
          ...det,
          cajas: sub?.totalCajas ?? sub?.total_cajas ?? 0,
          pesoKg: sub?.pesoNetoKg ?? sub?.peso_neto_kg ?? 0,
          calibre: sub?.calibre || det?.calibre,
          marca: sub?.marca || det?.marca,
          presentacion: sub?.presentacion || det?.presentacion,
          presentationPallet:
            getRecipeName(sub?.recipe) ||
            getRecipeName(det?.produccion?.recipe),
          organico: getOrganicLabel(sub, det),
          etiqueta: subEtiqueta,
          variedad: subVariedad,
          productor: getProducerName(subProceso, det?.productor || "—"),
          lote: subLoteEmpaque,
          loteEmpaque: subLoteEmpaque,
          loteProductoTerminado: subLoteTerminado,
          fechaProduccion:
            sub?.fechaProduccion ??
            sub?.fecha_produccion ??
            det?.fechaProduccion ??
            det?.fecha_produccion ??
            det?.produccion?.fechaProduccion ??
            det?.produccion?.fecha_produccion,
          numeroPallet: si === 0 ? det?.numeroPallet : "",
          _subEntry: true,
          _subIndex: si,
          _subTotal: prodDetalles.length,
        });
      });

      return;
    }

    const firstProdDetalle = null;
    const loteEmpaque = getLoteEmpaqueForDetalle(det, firstProdDetalle) || "—";
    const variedadPadre = getVariedadLikeProduccion(det, det.variedad) || "—";
    const etiquetaPadre =
      String(
        det?.etiqueta ||
          det?.produccion?.etiqueta ||
          getRecipeEtiquetaByCalibre(det?.produccion?.recipe, det?.calibre) ||
          det?.produccion?.recipe?.outputProduct?.brand?.name ||
          det?.marca ||
          "",
      ).trim() || "—";

    groups[pos].push({
      ...det,
      cajas: det?.cajas ?? det?.totalCajas ?? det?.total_cajas ?? 0,
      pesoKg: det?.pesoKg ?? det?.pesoNetoKg ?? det?.peso_neto_kg ?? 0,
      productor: det.productor || "—",
      lote: loteEmpaque,
      loteEmpaque,
      variedad: variedadPadre,
      presentationPallet: getPresentationPalletLikeProduccion(det),
      organico: getOrganicLabel(det, det?.produccion),
      etiqueta: etiquetaPadre,
      loteProductoTerminado:
        getFinishedLotLikeProduccion(det) || getFinishedLot(det) || "—",
      fechaProduccion:
        det.fechaProduccion ||
        det.fecha_produccion ||
        det.produccion?.fechaProduccion ||
        det.produccion?.fecha_produccion,
    });
  });
  return Object.entries(groups).sort(([a], [b]) => Number(a) - Number(b));
};

const buildSummary = (detalles) => {
  const expanded = [];

  (detalles || []).forEach((det) => {
    const prodDetalles = Array.isArray(det?.produccion?.detalles)
      ? det.produccion.detalles
      : [];

    if (prodDetalles.length > 0) {
      prodDetalles.forEach((sub) => {
        const subProceso = sub?.proceso;
        const subLoteEmpaque =
          getLoteEmpaqueLikeProduccion(subProceso) ||
          getPackingLot(subProceso) ||
          sub?.loteEmpaque ||
          sub?.lote_empaque ||
          sub?.lote ||
          getLoteEmpaqueForDetalle(det, sub) ||
          "—";
        const subVariedad = getVariedadLikeProduccion(sub, det.variedad) || "—";

        expanded.push({
          ...det,
          cajas: sub?.totalCajas ?? sub?.total_cajas ?? 0,
          calibre: sub?.calibre || det?.calibre,
          productor: getProducerName(subProceso, det?.productor || "—"),
          lote: subLoteEmpaque,
          loteEmpaque: subLoteEmpaque,
          variedad: subVariedad,
          presentationPallet:
            getRecipeName(sub?.recipe) ||
            getRecipeName(det?.produccion?.recipe),
          loteProductoTerminado: getFinishedLotLikeProduccion(sub, det) || "—",
        });
      });

      return;
    }

    const loteEmpaque = getLoteEmpaqueForDetalle(det, null) || "—";
    const variedadPadre = getVariedadLikeProduccion(det, det.variedad) || "—";
    expanded.push({
      ...det,
      cajas: det?.cajas ?? det?.totalCajas ?? det?.total_cajas ?? 0,
      productor: det.productor || "—",
      lote: loteEmpaque,
      loteEmpaque,
      variedad: variedadPadre,
      presentationPallet: getPresentationPalletLikeProduccion(det),
      loteProductoTerminado:
        getFinishedLotLikeProduccion(det) || getFinishedLot(det) || "—",
    });
  });

  const map = new Map();
  expanded.forEach((d) => {
    const row = {
      origen: getOrigenByProductor(d?.productor),
      variedad: String(d?.variedad || "—") || "—",
      calibre: String(d?.calibre || "—") || "—",
      presentationPallet: String(d?.presentationPallet || "—") || "—",
      lote: String(d?.loteProductoTerminado || "—") || "—",
      cajas: Number(d?.cajas) || 0,
    };

    const key = [
      row.origen,
      row.variedad,
      row.calibre,
      row.presentationPallet,
      row.lote,
    ]
      .map((v) => normalizeText(v))
      .join("__");

    if (!map.has(key)) {
      map.set(key, {
        ...row,
        cajas: 0,
      });
    }

    const current = map.get(key);
    current.cajas += row.cajas;
  });

  const compactRows = Array.from(map.values()).sort(
    (a, b) =>
      String(a.origen).localeCompare(String(b.origen), "es", {
        sensitivity: "base",
      }) ||
      String(a.variedad).localeCompare(String(b.variedad), "es", {
        sensitivity: "base",
      }) ||
      String(a.calibre).localeCompare(String(b.calibre), "es", {
        sensitivity: "base",
      }),
  );

  return {
    compactRows,
    totalCajas: compactRows.reduce(
      (sum, row) => sum + (Number(row.cajas) || 0),
      0,
    ),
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
  const fechaCarga = fmtDate(embarque.fechaEmbarque || embarque.fecha_embarque);
  const horaCarga = embarque.createdAt?.slice(11, 19) || "—";

  let grandPkgs = 0;
  let grandWeight = 0;

  return (
    <Document>
      <Page size='LETTER' style={s.page}>
        <View style={s.headerBand}>
          <View style={s.headerLeft}>
            {empresaLogoUrl ? (
              <View style={s.logoPlaceholder}>
                <Image src={empresaLogoUrl} style={s.logo} />
              </View>
            ) : (
              <View style={s.logoPlaceholder}>
                <Text style={s.logoPlaceholderText}>{companyInitial}</Text>
              </View>
            )}
            <View>
              <Text style={s.companyName}>Cargo Manifest</Text>
              <Text style={s.companySubText}>
                {embarque.empresaRazonSocial || "EMPRESA"}
              </Text>
            </View>
          </View>

          <View style={s.headerRight}>
            <Text style={s.headerLabel}>Manifiesto</Text>
            <Text style={s.headerValue}>
              {embarque.manifiesto || embarque.folioEmbarque || "—"}
            </Text>
          </View>
        </View>

        <View style={s.metaRow}>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Fecha de carga</Text>
            <Text style={s.metaValue}>{fechaCarga}</Text>
          </View>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Hora de carga</Text>
            <Text style={s.metaValue}>{horaCarga}</Text>
          </View>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Destino</Text>
            <Text style={s.metaValue}>{embarque.destino || "—"}</Text>
          </View>
          <View style={s.metaItem}>
            <Text style={s.metaLabel}>Factura</Text>
            <Text style={s.metaValue}>{embarque.factura || "—"}</Text>
          </View>
        </View>

        <View style={s.body}>
          <View style={s.sectionTitle}>
            <View style={[s.sectionBar, { backgroundColor: C.emerald }]} />
            <Text style={s.sectionTitleText}>Shipper / Embarcador</Text>
          </View>
          <Text style={s.sectionSubtitle}>
            Datos fiscales y de origen del embarque.
          </Text>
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

          <View style={s.sectionTitle}>
            <View style={s.sectionBar} />
            <Text style={s.sectionTitleText}>Consignee / Consignatario</Text>
          </View>
          <Text style={s.sectionSubtitle}>
            Destino comercial y datos del receptor.
          </Text>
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

          <View style={s.sectionTitle}>
            <View style={[s.sectionBar, { backgroundColor: C.blue }]} />
            <Text style={s.sectionTitleText}>Transporter / Transportista</Text>
          </View>
          <Text style={s.sectionSubtitle}>
            Unidad, sellos y condiciones del traslado.
          </Text>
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

          <View style={s.sectionTitle}>
            <View style={[s.sectionBar, { backgroundColor: C.purple }]} />
            <Text style={s.sectionTitleText}>
              Description of Merchandise / Descripción de Mercancía
            </Text>
          </View>
          <Text style={s.sectionSubtitle}>
            Detalle de pallets, lotes y pesos incluidos en la carga.
          </Text>

          <View style={s.tableWrap}>
            <View style={s.tableHeader}>
              <Text style={[s.th, { width: W.pos }]}>POS.</Text>
              <Text style={[s.th, { width: W.pallet }]}>PALLETS</Text>
              <Text style={[s.th, { width: W.pkgs }]}>PKGS</Text>
              <Text style={[s.th, { width: W.item }]}>ITEM</Text>
              <Text style={[s.th, { width: W.lote }]}>LOTE PT</Text>
              <Text style={[s.th, { width: W.brand }]}>BRAND</Text>
              <Text style={[s.th, { width: W.label }]}>LABEL</Text>
              <Text style={[s.th, { width: W.pres }]}>PRESENTATION</Text>
              <Text style={[s.th, { width: W.presPallet }]}>
                PRESENTATION PALLET
              </Text>
              <Text style={[s.th, { width: W.organic }]}>ORGANICO</Text>
              <Text style={[s.th, { width: W.size }]}>SIZE</Text>
              <Text style={[s.th, { width: W.prodDate }]}>PROD DATE</Text>
              <Text style={[s.th, { width: W.shipDate }]}>SHIP DATE</Text>
              <Text style={[s.th, s.thLast, { width: W.weight }]}>
                GROSS WT
              </Text>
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
                <View key={pos} wrap={false}>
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
                        {d.marca || "—"}
                      </Text>
                      <Text style={[s.td, { width: W.pres }]}>
                        {d.presentacion || d.tipoEmpaque || "—"}
                      </Text>
                      <Text style={[s.td, s.tdLeft, { width: W.presPallet }]}>
                        {d.presentationPallet || "—"}
                      </Text>
                      <Text style={[s.td, { width: W.organic }]}>
                        {d.organico || "NO"}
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
                    <Text style={[s.tdSub, { width: W.presPallet }]}> </Text>
                    <Text style={[s.tdSub, { width: W.organic }]}> </Text>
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

            <View style={s.trGrand} wrap={false}>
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
              <Text style={[s.tdGrand, { width: W.presPallet }]}> </Text>
              <Text style={[s.tdGrand, { width: W.organic }]}> </Text>
              <Text style={[s.tdGrand, { width: W.size }]}> </Text>
              <Text style={[s.tdGrand, { width: W.prodDate }]}> </Text>
              <Text style={[s.tdGrand, { width: W.shipDate }]}> </Text>
              <Text
                style={[s.tdGrand, { width: W.weight, textAlign: "right" }]}
              >
                {fmt(grandWeight, 2)}
              </Text>
            </View>
          </View>

          {det.length > 0 && (
            <View style={s.summaryContainer} wrap={false}>
              <View style={s.sectionTitle}>
                <View style={[s.sectionBar, { backgroundColor: C.rose }]} />
                <Text style={s.sectionTitleText}>Summary / Resumen</Text>
              </View>
              <Text style={s.sectionSubtitle}>
                Concentrado compacto por origen, variedad, calibre, presentation
                pallet y lote.
              </Text>

              <View style={s.summaryTableWrap}>
                <View style={s.summaryHeader}>
                  <Text style={[s.summaryTh, { width: SW.origen }]}>
                    AGD/SFA
                  </Text>
                  <Text style={[s.summaryTh, { width: SW.variedad }]}>
                    VARIEDAD
                  </Text>
                  <Text style={[s.summaryTh, { width: SW.calibre }]}>
                    CALIBRE
                  </Text>
                  <Text style={[s.summaryTh, { width: SW.presPallet }]}>
                    PRESENTATION PALLET
                  </Text>
                  <Text style={[s.summaryTh, { width: SW.lote }]}>LOTE PT</Text>
                  <Text
                    style={[s.summaryTh, s.summaryThLast, { width: SW.cajas }]}
                  >
                    CAJAS
                  </Text>
                </View>

                {summary.compactRows.map((row, index) => (
                  <View
                    key={`${row.origen}-${row.variedad}-${row.calibre}-${row.presentationPallet}-${row.lote}-${index}`}
                    style={index % 2 === 0 ? s.summaryRow : s.summaryRowAlt}
                  >
                    <Text style={[s.summaryTd, { width: SW.origen }]}>
                      {row.origen}
                    </Text>
                    <Text style={[s.summaryTd, { width: SW.variedad }]}>
                      {row.variedad}
                    </Text>
                    <Text style={[s.summaryTd, { width: SW.calibre }]}>
                      {row.calibre}
                    </Text>
                    <Text style={[s.summaryTd, { width: SW.presPallet }]}>
                      {row.presentationPallet}
                    </Text>
                    <Text style={[s.summaryTd, { width: SW.lote }]}>
                      {row.lote}
                    </Text>
                    <Text
                      style={[
                        s.summaryTd,
                        s.summaryTdLast,
                        { width: SW.cajas },
                      ]}
                    >
                      {fmt(row.cajas)}
                    </Text>
                  </View>
                ))}

                <View style={s.summaryTotalRow}>
                  <Text style={[s.summaryTotalText, { width: "90%" }]}>
                    TOTAL GENERAL
                  </Text>
                  <Text
                    style={[
                      s.summaryTotalText,
                      { width: SW.cajas, borderRight: 0 },
                    ]}
                  >
                    {fmt(summary.totalCajas)}
                  </Text>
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

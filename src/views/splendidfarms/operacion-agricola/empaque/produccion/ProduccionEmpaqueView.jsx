import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Package,
  Search,
  X,
  Calendar,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  Ruler,
  Weight,
  QrCode,
  AlertTriangle,
  Printer,
  Snowflake,
  BoxSelect,
  Download,
  FileSpreadsheet,
  ToggleLeft,
  ToggleRight,
  ListPlus,
  Undo2,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useProduccionEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
  Modal,
} from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const statusConfig = {
  empacado: {
    label: "Empacado",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  en_almacen: {
    label: "En Almacén",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  embarcado: {
    label: "Embarcado",
    bg: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  },
};

const getTodayLocalISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const toIsoDay = (value) => {
  if (!value) return "";
  const raw = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  const normalized = raw.includes("T") ? raw : raw.replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return raw.split("T")[0];
  }

  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Mexico_City",
  }).format(date);
};

// La fecha base del pallet no debe moverse al completar cola en otro día.
// Las aportaciones posteriores se muestran como registros separados por fecha.
const getProduccionEffectiveDate = (p) => {
  const baseDate = toIsoDay(
    (p?.isCola ? p?.createdAt : null) ||
      p?.fechaProduccion ||
      p?.fecha ||
      p?.createdAt,
  );
  if (baseDate) return baseDate;

  const firstDetailDate = (Array.isArray(p?.detalles) ? p.detalles : [])
    .map((d) => toIsoDay(d?.fechaProduccion || d?.createdAt))
    .find(Boolean);

  return firstDetailDate || "";
};

// Calcular rango de fechas: inicio y fin de producción
const getProduccionDateRange = (p) => {
  const baseDate = toIsoDay(p?.fechaProduccion || p?.fecha || p?.createdAt);
  const detailDates = (Array.isArray(p?.detalles) ? p.detalles : [])
    .map((d) => toIsoDay(d?.fechaProduccion || d?.createdAt))
    .filter(Boolean);

  if (detailDates.length === 0)
    return { startDate: baseDate, endDate: baseDate };

  const sortedDates = [...detailDates].sort((a, b) => a.localeCompare(b));
  return {
    startDate: sortedDates[0] || baseDate,
    endDate: sortedDates[sortedDates.length - 1] || baseDate,
  };
};

const getProcesoVariedad = (p) =>
  p?.etapa?.variedad?.nombre ||
  p?.recepcion?.variedad?.nombre ||
  p?.recepcion?.salidaCampo?.variedad?.nombre ||
  "";

const getProduccionVariedad = (p) =>
  p?.variedad?.nombre ||
  p?.proceso?.etapa?.variedad?.nombre ||
  p?.proceso?.recepcion?.variedad?.nombre ||
  p?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
  p?.detalles
    ?.map(
      (d) =>
        d?.proceso?.etapa?.variedad?.nombre ||
        d?.proceso?.recepcion?.variedad?.nombre ||
        d?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
        "",
    )
    .find(Boolean) ||
  "";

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

const getRecipePluEntryByCalibre = (recipe, calibre) => {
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

  return (
    matchedRecipeCalibre?.plus?.find((item) => !item?.isOrganic) ||
    matchedRecipeCalibre?.plus?.[0] ||
    null
  );
};

const getPluValueFromEntry = (entry) =>
  entry?.product?.name || entry?.name || "";

const getMarcaValueFromEntry = (entry) =>
  entry?.product?.brand?.name || entry?.product?.brand?.code || "";

const isGenericMarcaValue = (value) => {
  const normalized = normalizeText(value);

  return (
    !normalized ||
    normalized === "generico" ||
    normalized === "gen" ||
    normalized === "sin marca"
  );
};

const getUniqueRecipeMarca = (recipe) => {
  if (!Array.isArray(recipe?.recipeCalibres)) return "";

  const marcas = recipe.recipeCalibres
    .flatMap((recipeCalibre) => recipeCalibre?.plus || [])
    .map((entry) => getMarcaValueFromEntry(entry))
    .filter(Boolean);

  const unicas = Array.from(new Set(marcas));
  return unicas.length === 1 ? unicas[0] : "";
};

const getRecipePluByCalibre = (recipe, calibre) => {
  return getPluValueFromEntry(getRecipePluEntryByCalibre(recipe, calibre));
};

const getProduccionMarca = (p) =>
  (!isGenericMarcaValue(p?.marca) ? p?.marca : "") ||
  getMarcaValueFromEntry(getRecipePluEntryByCalibre(p?.recipe, p?.calibre)) ||
  getUniqueRecipeMarca(p?.recipe) ||
  p?.marca ||
  p?.detalles
    ?.map(
      (d) =>
        (!isGenericMarcaValue(d?.marca) ? d?.marca : "") ||
        getMarcaValueFromEntry(
          getRecipePluEntryByCalibre(d?.recipe, d?.calibre),
        ) ||
        getMarcaValueFromEntry(
          getRecipePluEntryByCalibre(p?.recipe, d?.calibre),
        ) ||
        getUniqueRecipeMarca(d?.recipe) ||
        d?.marca ||
        d?.recipe?.marca ||
        "",
    )
    .find(Boolean) ||
  getMarcaValueFromEntry(
    getRecipePluEntryByCalibre(p?.recipe, p?.detalles?.[0]?.calibre),
  ) ||
  "";

// Variante para tablas/resúmenes: no infiere marca desde detalles del pallet padre.
const getProduccionMarcaSinDetalles = (p) =>
  (!isGenericMarcaValue(p?.marca) ? p?.marca : "") ||
  getMarcaValueFromEntry(getRecipePluEntryByCalibre(p?.recipe, p?.calibre)) ||
  getUniqueRecipeMarca(p?.recipe) ||
  p?.recipe?.marca ||
  p?.marca ||
  "";

const getProduccionEtiqueta = (p) =>
  getRecipeEtiquetaByCalibre(p?.recipe, p?.calibre) ||
  (Array.isArray(p?.detalles)
    ? p.detalles
        .map((d) => getRecipeEtiquetaByCalibre(d?.recipe, d?.calibre))
        .find(Boolean)
    : "") ||
  "";

const getProduccionReceta = (p) =>
  (Array.isArray(p?.detalles)
    ? p.detalles
        .map((d) => d?.recipe?.name || d?.recipe?.code || "")
        .find(Boolean)
    : "") ||
  p?.recipe?.name ||
  p?.recipe?.code ||
  "";

const getProduccionPlu = (p) =>
  getRecipePluByCalibre(p?.recipe, p?.calibre) ||
  (Array.isArray(p?.detalles)
    ? p.detalles
        .map(
          (d) =>
            getRecipePluByCalibre(d?.recipe, d?.calibre) ||
            getRecipePluByCalibre(p?.recipe, d?.calibre) ||
            "",
        )
        .find(Boolean)
    : "") ||
  "";

const getProduccionLoteProductoTerminado = (p) => {
  const directLotePT =
    p?.loteProductoTerminado || p?.lote_producto_terminado || "";
  if (directLotePT) return directLotePT;

  const recepcionLotePT =
    p?.proceso?.recepcion?.loteProductoTerminado ||
    p?.proceso?.recepcion?.lote_producto_terminado ||
    p?.recepcion?.loteProductoTerminado ||
    p?.recepcion?.lote_producto_terminado ||
    "";
  if (recepcionLotePT) return recepcionLotePT;

  const structure = extractMixtureStructure(p?.observaciones);
  const sourceLotePT = Array.isArray(structure?.source_colas)
    ? structure.source_colas
        .map(
          (cola) =>
            cola?.lote_producto_terminado || cola?.loteProductoTerminado || "",
        )
        .map((value) => String(value).trim())
        .find(Boolean)
    : "";

  if (sourceLotePT) return sourceLotePT;

  return "";
};

const getProcesoVariedadId = (p) =>
  p?.etapa?.variedad?.id ||
  p?.recepcion?.variedad?.id ||
  p?.recepcion?.salidaCampo?.variedad?.id ||
  null;

const getProduccionVariedadId = (p) =>
  p?.variedad?.id ||
  p?.variedadId ||
  p?.proceso?.etapa?.variedad?.id ||
  p?.proceso?.recepcion?.variedad?.id ||
  p?.proceso?.recepcion?.salidaCampo?.variedad?.id ||
  p?.detalles?.[0]?.proceso?.etapa?.variedad?.id ||
  p?.detalles?.[0]?.proceso?.recepcion?.variedad?.id ||
  null;

const getRecipeVariedadId = (r) => r?.variedadId || r?.variedad?.id || null;

const getRecipeVariedadNombre = (r) =>
  r?.variedad?.nombre || r?.variedadNombre || "";

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

/**
 * Calcula el peso báscula proporcional de un registro virtual.
 * Cuando un pallet tiene múltiples registros (_isVirtualBase / _isVirtualDetail),
 * el peso báscula almacenado corresponde al pallet completo.
 * Esta función distribuye ese peso proporcionalmente según las cajas de cada registro:
 *   peso_registro = (pesoBasculaTotal / totalCajasPallet) * cajasDelRegistro
 * Para pallets con un único registro devuelve el peso tal cual.
 * Devuelve null si no hay peso báscula capturado.
 */
const getPesoBasculaProportional = (p) => {
  const totalKg = parseFloat(p.pesoBasculaKg);
  if (!totalKg || totalKg <= 0) return null;

  if (p._isVirtualBase || p._isVirtualDetail) {
    const totalCajasPallet = parseInt(p._palletTotalCajas, 10);
    const thisCajas = parseInt(p.totalCajas, 10);
    if (!totalCajasPallet || !thisCajas) return null;
    return (totalKg / totalCajasPallet) * thisCajas;
  }

  return totalKg;
};

const getPesoVisibleProduccion = (p, usePalletTotal = false) => {
  const pesoBascula = usePalletTotal
    ? parseFloat(p?._palletPesoBasculaKg ?? p?.pesoBasculaKg)
    : getPesoBasculaProportional(p);

  if (Number.isFinite(pesoBascula) && pesoBascula > 0) {
    return pesoBascula;
  }

  const pesoEstimado = parseFloat(
    usePalletTotal ? (p?._palletPesoNetoKg ?? p?.pesoNetoKg) : p?.pesoNetoKg,
  );

  return Number.isFinite(pesoEstimado) ? pesoEstimado : 0;
};

const resolveCajaGroupTargetFromRecipe = (recipe) => {
  const items = recipe?.items;
  if (!Array.isArray(items)) return 0;

  const cajaItem = items.find(
    (item) => normalizeText(item?.groupKey) === "caja",
  );

  const qty = parseInt(cajaItem?.quantity, 10) || 0;
  return qty > 0 ? qty : 0;
};

const resolveColaTargetBoxes = (p) => {
  const recipeCajaTarget = resolveCajaGroupTargetFromRecipe(p?.recipe);
  if (recipeCajaTarget > 0) return recipeCajaTarget;

  const detailCajaTarget =
    p?.detalles
      ?.map((d) => resolveCajaGroupTargetFromRecipe(d?.recipe))
      ?.find((n) => n > 0) || 0;
  if (detailCajaTarget > 0) return detailCajaTarget;

  const recipeTarget = parseInt(p?.recipe?.outputQuantity, 10) || 0;
  if (recipeTarget > 1) return recipeTarget;

  const detailTarget =
    p?.detalles
      ?.map((d) => parseInt(d?.recipe?.outputQuantity, 10) || 0)
      ?.find((n) => n > 1) || 0;
  if (detailTarget > 1) return detailTarget;

  // Solo usar valor directo como último recurso (legacy), nunca inferir desde nombre.
  const direct = parseInt(p?.cajasObjetivo, 10) || 0;
  return direct > 1 ? direct : 0;
};

const formatProcesoLabel = (p) => {
  const productor = p.productor
    ? `${p.productor.nombre} ${p.productor.apellido || ""}`.trim()
    : "";
  const lote = p.lote?.nombre || "";
  const variedad = getProcesoVariedad(p);
  const parts = [p.folioProceso, productor, lote, variedad].filter(Boolean);
  return parts.join(" · ");
};

// Funciones para extraer información de pallets mixtos
const getUniqueProcesosInfo = (detalles) => {
  if (!Array.isArray(detalles) || detalles.length === 0) return {};

  const productores = new Set();
  const calibres = new Set();
  const marcas = new Set();
  const etiquetas = new Set();
  const pluses = new Set();
  const lotesProductoTerminado = new Set();
  const lotes = new Set();
  const lotesEmpaque = new Set();
  const folios = new Set();

  detalles.forEach((detalle) => {
    // Productor
    if (
      detalle?.proceso?.productor?.nombre ||
      detalle?.proceso?.productor?.apellido
    ) {
      const nombre =
        `${detalle.proceso.productor.nombre || ""} ${detalle.proceso.productor.apellido || ""}`.trim();
      if (nombre) productores.add(nombre);
    }

    // Calibre - buscar en múltiples ubicaciones
    const calibreVal = detalle?.calibre;
    if (calibreVal) {
      calibres.add(String(calibreVal));
    }

    // Marca - buscar en múltiples ubicaciones
    const marcaVal =
      getProduccionMarca(detalle) || detalle?.marca || detalle?.recipe?.marca;
    if (marcaVal) {
      marcas.add(String(marcaVal));
    }

    // Etiqueta - para pallets mixtos, consolidar etiquetas de cada entrada
    const etiquetaVal =
      detalle?.etiqueta || detalle?.label || detalle?.etiqueta_nombre;
    if (etiquetaVal) {
      etiquetas.add(String(etiquetaVal));
    } else if (detalle?.recipe?.outputProduct?.brand?.name) {
      etiquetas.add(String(detalle.recipe.outputProduct.brand.name));
    }

    const loteProductoTerminadoVal =
      detalle?.loteProductoTerminado || detalle?.lote_producto_terminado || "";
    if (loteProductoTerminadoVal) {
      lotesProductoTerminado.add(String(loteProductoTerminadoVal));
    }

    const pluVal =
      detalle?.plu ||
      detalle?.plu_code ||
      detalle?.recipe?.recipeCalibres
        ?.map((recipeCalibre) => {
          const matchedPlu =
            recipeCalibre?.plus?.find((item) => !item?.isOrganic) ||
            recipeCalibre?.plus?.[0];
          return getPluValueFromEntry(matchedPlu);
        })
        .find(Boolean) ||
      "";
    if (pluVal) {
      pluses.add(String(pluVal));
    }

    // Lote - buscar en múltiples ubicaciones
    const loteVal =
      detalle?.proceso?.lote?.nombre ||
      detalle?.proceso?.lote?.numeroLote ||
      detalle?.lote;
    if (loteVal) {
      lotes.add(String(loteVal));
    }

    const loteEmpaqueVal =
      detalle?.proceso?.recepcion?.loteProductoTerminado ||
      detalle?.proceso?.recepcion?.lote_producto_terminado ||
      detalle?.recepcion?.loteProductoTerminado ||
      detalle?.recepcion?.lote_producto_terminado ||
      detalle?.loteProductoTerminado ||
      detalle?.lote_producto_terminado;
    if (loteEmpaqueVal) {
      lotesEmpaque.add(String(loteEmpaqueVal));
    }

    // Folio de recepción (acceso cruzado a recepción)
    if (detalle?.proceso?.recepcion?.id) {
      // Usar el id de recepción como identificador único del folio
      folios.add(detalle.proceso.recepcion.id);
    }
  });

  return {
    productores: Array.from(productores),
    calibres: Array.from(calibres),
    marcas: Array.from(marcas),
    etiquetas: Array.from(etiquetas),
    plus: Array.from(pluses),
    lotesProductoTerminado: Array.from(lotesProductoTerminado),
    lotes: Array.from(lotes),
    lotesEmpaque: Array.from(lotesEmpaque),
    folios: Array.from(folios),
  };
};

const formatMixtoInfo = (info, field) => {
  if (!info || !info[field] || info[field].length === 0) return "—";
  if (info[field].length === 1) return info[field][0];
  return `${info[field].length} ${field}`;
};

const extractMixtureStructure = (observaciones) => {
  if (!observaciones || typeof observaciones !== "string") return null;
  if (!observaciones.includes('"type":"mixture"')) return null;

  const start = observaciones.indexOf("{");
  const end = observaciones.lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  try {
    const parsed = JSON.parse(observaciones.slice(start, end + 1));
    if (parsed?.type !== "mixture") return null;
    return parsed;
  } catch {
    return null;
  }
};

const extractMixSourceColaIdFromObservaciones = (observaciones) => {
  if (!observaciones || typeof observaciones !== "string") return null;
  const match = observaciones.match(/MIXSRC:(\d+)/);
  if (!match) return null;
  const id = parseInt(match[1], 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const extractLegacyMixSourceNumeroPallets = (observaciones) => {
  if (!observaciones || typeof observaciones !== "string") return [];
  const marker = "mixteo de colas:";
  const lower = observaciones.toLowerCase();
  const idx = lower.indexOf(marker);
  if (idx < 0) return [];

  const raw = observaciones.slice(idx + marker.length).trim();
  if (!raw) return [];

  return raw
    .split(",")
    .map((item) => normalizePalletName(item))
    .filter(Boolean);
};

const formatCalibreBreakdown = (observaciones) => {
  const structure = extractMixtureStructure(observaciones);
  const breakdown = Array.isArray(structure?.calibre_breakdown)
    ? structure.calibre_breakdown
    : [];

  if (breakdown.length === 0) return "";

  return breakdown
    .map((item) => {
      const calibre = item?.calibre || "SIN_CALIBRE";
      const cajas = Number(item?.cajas || 0);
      return `${calibre}: ${cajas.toLocaleString("es-MX")}`;
    })
    .join(", ");
};

const normalizePalletName = (value) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim();

const getPalletUniqueKey = (pallet) => {
  const numero = normalizePalletName(pallet?.numeroPallet);
  if (numero) return numero;
  return `id:${String(pallet?.id || "sin-id")}`;
};

const countUniquePallets = (items, predicate = () => true) => {
  const keys = new Set();
  (items || []).forEach((item) => {
    if (!predicate(item)) return;
    keys.add(getPalletUniqueKey(item));
  });
  return keys.size;
};

const ProduccionFormModal = ({
  isOpen,
  onClose,
  produccion,
  onSave,
  onCompletarCola,
  completarColaPallet,
  procesosEnProceso,
  recetasEmpaque = [],
  fetchRecipeDetail,
  fetchNextPalletNumber,
  fetchNextColaNumber,
  fetchColaPallets,
  empaqueActivo,
}) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    procesoId: "",
    entityId: "",
    recipeId: "",
    fechaProduccion: getTodayLocalISO(),
    turno: "",
    lineaEmpaque: "",
    numeroPallet: "",
    palletQrId: "",
    totalCajas: "",
    loteProductoTerminado: "",
    pesoNetoKg: "",
    tipoEmpaque: "",
    marca: "",
    presentacion: "",
    etiqueta: "",
    calibre: "",
    categoria: "",
    isOrganico: false,
    status: "empacado",
    isCola: false,
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);
  const [recipeDetail, setRecipeDetail] = useState(null);
  const [loadingRecipe, setLoadingRecipe] = useState(false);
  const [colaPallets, setColaPallets] = useState([]);
  const [palletPrefix, setPalletPrefix] = useState("");
  const [palletNumber, setPalletNumber] = useState("");
  const [continuandoCola, setContinuandoCola] = useState(false);
  const [continuandoColaPallet, setContinuandoColaPallet] = useState(null);
  const [selectedGroups, setSelectedGroups] = useState({});
  const [marcarCompleto, setMarcarCompleto] = useState(false);
  const [originalTechnicalObservaciones, setOriginalTechnicalObservaciones] =
    useState(null);
  const [originalLoteProductoTerminado, setOriginalLoteProductoTerminado] =
    useState("");

  const isEditing = !!produccion;
  const isCompletandoCola = !!completarColaPallet;
  const hideObservacionesField = isEditing && !!originalTechnicalObservaciones;

  const steps = [
    { label: "Proceso", icon: Package, description: "Seleccionar folio" },
    { label: "Receta", icon: BookOpen, description: "Elegir receta" },
    { label: "Tipo Caja", icon: BoxSelect, description: "Elegir alternativas" },
    { label: "Calibre", icon: Ruler, description: "Seleccionar calibre" },
    { label: "Detalles", icon: Check, description: "Completar datos" },
  ];

  const minStep = isEditing ? 1 : 0;

  useEffect(() => {
    if (produccion) {
      const incomingObservaciones = produccion.observaciones || "";
      const hasTechnicalMixtureObservaciones = !!extractMixtureStructure(
        incomingObservaciones,
      );
      const resolvedLoteProductoTerminado =
        produccion.loteProductoTerminado ||
        produccion.lote_producto_terminado ||
        getProduccionLoteProductoTerminado(produccion) ||
        "";

      const resolvedRecipeId =
        produccion.recipeId ||
        produccion.recipe?.id ||
        produccion.detalles?.[0]?.recipeId ||
        produccion.detalles?.[0]?.recipe?.id ||
        "";

      setFormData({
        procesoId: produccion.procesoId || "",
        entityId: produccion.entityId || "",
        recipeId: resolvedRecipeId,
        fechaProduccion: produccion.fechaProduccion
          ? String(produccion.fechaProduccion).split("T")[0]
          : "",
        turno: produccion.turno || "",
        lineaEmpaque: produccion.lineaEmpaque || "",
        numeroPallet: produccion.numeroPallet || "",
        palletQrId: produccion.palletQrId || "",
        totalCajas: produccion.totalCajas || "",
        loteProductoTerminado: resolvedLoteProductoTerminado,
        pesoNetoKg: produccion.pesoNetoKg || "",
        tipoEmpaque: produccion.tipoEmpaque || "",
        marca: produccion.marca || "",
        presentacion: produccion.presentacion || "",
        etiqueta: produccion.etiqueta || "",
        calibre: produccion.calibre || "",
        categoria: produccion.categoria || "",
        isOrganico:
          String(produccion.clasificacion || "").toLowerCase() === "organico",
        status: produccion.status || "empacado",
        isCola: produccion.isCola ?? false,
        observaciones: hasTechnicalMixtureObservaciones
          ? ""
          : incomingObservaciones,
      });
      setOriginalTechnicalObservaciones(
        hasTechnicalMixtureObservaciones ? incomingObservaciones : null,
      );
      setOriginalLoteProductoTerminado(resolvedLoteProductoTerminado);
      // Parse existing pallet number into prefix + number
      const pallet = produccion.numeroPallet || "";
      const dashIdx = pallet.lastIndexOf("-");
      if (dashIdx > 0) {
        setPalletPrefix(pallet.substring(0, dashIdx));
        setPalletNumber(pallet.substring(dashIdx + 1));
      } else {
        setPalletPrefix(empaqueActivo?.abbreviation || "PLT");
        setPalletNumber(pallet);
      }
      setStep(1);
      setContinuandoCola(false);
      if (resolvedRecipeId) {
        loadRecipeDetail(resolvedRecipeId);
      }
    } else {
      setFormData({
        procesoId: "",
        entityId: "",
        recipeId: "",
        fechaProduccion: getTodayLocalISO(),
        turno: "",
        lineaEmpaque: "",
        numeroPallet: "",
        palletQrId: "",
        totalCajas: "",
        loteProductoTerminado: "",
        pesoNetoKg: "",
        tipoEmpaque: "",
        marca: "",
        presentacion: "",
        etiqueta: "",
        calibre: "",
        categoria: "",
        isOrganico: false,
        status: "empacado",
        isCola: false,
        observaciones: "",
      });
      setStep(0);
      setRecipeDetail(null);
      setPalletPrefix(empaqueActivo?.abbreviation || "PLT");
      setPalletNumber("");
      setContinuandoCola(false);
      setMarcarCompleto(false);
      setColaPallets([]);
      setSelectedGroups({});
      setOriginalTechnicalObservaciones(null);
      setOriginalLoteProductoTerminado("");
    }
  }, [produccion]);

  const loadRecipeDetail = async (recipeId) => {
    if (!recipeId || !fetchRecipeDetail) return;
    setLoadingRecipe(true);
    try {
      const detail = await fetchRecipeDetail(recipeId);
      setRecipeDetail(detail);
    } finally {
      setLoadingRecipe(false);
    }
  };

  // Auto-load pallet data when reaching step 4 (Detalles)
  useEffect(() => {
    if (step === 4 && !isEditing && empaqueActivo?.id) {
      if (formData.isCola) {
        setPalletPrefix("COLA");
        if (fetchNextColaNumber && !continuandoCola) {
          fetchNextColaNumber(empaqueActivo.id).then((res) => {
            if (res?.nextNumber) setPalletNumber(res.nextNumber);
          });
        }
      } else {
        const prefix = empaqueActivo.abbreviation || "PLT";
        setPalletPrefix(prefix);
        if (fetchNextPalletNumber && !continuandoCola) {
          fetchNextPalletNumber(empaqueActivo.id).then((res) => {
            if (res?.nextNumber) setPalletNumber(res.nextNumber);
          });
        }
      }
      // Load cola pallets
      if (fetchColaPallets) {
        fetchColaPallets().then((res) => {
          setColaPallets(res || []);
        });
      }
    }
  }, [step, isEditing, empaqueActivo]);

  const handleContinuarCola = (colaPallet) => {
    setContinuandoCola(true);
    setContinuandoColaPallet(colaPallet);
    const pallet = colaPallet.numeroPallet || "";
    const dashIdx = pallet.lastIndexOf("-");
    if (dashIdx > 0) {
      setPalletPrefix(pallet.substring(0, dashIdx));
      setPalletNumber(pallet.substring(dashIdx + 1));
    }
    setFormData((prev) => ({
      ...prev,
      numeroPallet: pallet,
      palletQrId: colaPallet.palletQrId || "",
      isCola: false,
    }));
  };

  const generateLotePT = (proceso) => {
    if (!proceso) return "";
    const productorId = String(proceso.productor?.id || 0).padStart(2, "0");
    const zonaId = String(
      proceso.lote?.zonaCultivo?.id || proceso.lote?.zonaCultivoId || 0,
    ).padStart(2, "0");
    const loteId = String(proceso.lote?.id || 0).padStart(2, "0");
    const etapaId = String(proceso.etapa?.id || 0).slice(-1);
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const diff = now - startOfYear;
    const julianDay = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(
      3,
      "0",
    );
    return `${productorId}${zonaId}${loteId}${etapaId}${julianDay}`;
  };

  const handleProcesoChange = (procesoId) => {
    const proceso = procesosEnProceso.find(
      (p) => String(p.id) === String(procesoId),
    );
    // Al editar, solo cambiar procesoId e entityId; preservar receta, caja, marca, calibre, etc.
    // Al crear, resetear todos esos campos para empezar desde cero
    const updates = {
      procesoId,
      entityId: proceso?.entityId || "",
    };
    if (!isEditing) {
      updates.recipeId = "";
      updates.tipoEmpaque = "";
      updates.marca = "";
      updates.presentacion = "";
      updates.etiqueta = "";
      updates.calibre = "";
      updates.loteProductoTerminado = generateLotePT(proceso);
      setRecipeDetail(null);
      setSelectedGroups({});
    }
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleRecipeSelect = async (recipeId) => {
    const recipe = recetasFiltradas.find(
      (r) => String(r.id) === String(recipeId),
    );
    setFormData((prev) => ({
      ...prev,
      recipeId,
      tipoEmpaque: recipe?.name || prev.tipoEmpaque,
      marca: "",
      presentacion: "",
      etiqueta: "",
      calibre: "",
    }));
    if (recipeId) {
      await loadRecipeDetail(recipeId);
    } else {
      setRecipeDetail(null);
    }
  };

  // Marca/presentación deben venir del grupo de receta "caja" seleccionado.
  useEffect(() => {
    if (!recipeDetail?.items || Object.keys(selectedGroups).length === 0)
      return;
    const cajaSelection = Object.entries(selectedGroups).find(
      ([groupKey]) => normalizeText(groupKey) === "caja",
    );

    if (!cajaSelection) return;

    const [, itemId] = cajaSelection;
    const item = recipeDetail.items.find(
      (i) => String(i.id) === String(itemId),
    );
    if (!item?.product) return;

    setFormData((prev) => ({
      ...prev,
      marca: item.product.brand?.name || item.product.brand?.code || prev.marca,
      presentacion: item.product.name || prev.presentacion,
    }));
  }, [selectedGroups, recipeDetail]);

  const handleCalibreSelect = (calibreNombre) => {
    // Etiqueta debe salir de la marca del PLU asignado al calibre seleccionado.
    const etiqueta = getRecipeEtiquetaByCalibre(recipeDetail, calibreNombre);
    setFormData((prev) => ({ ...prev, calibre: calibreNombre, etiqueta }));
  };

  // Mantener etiqueta sincronizada con el PLU del calibre actual (incluye modo edición).
  useEffect(() => {
    if (!recipeDetail || !formData.calibre) return;

    const etiquetaFromPlu = getRecipeEtiquetaByCalibre(
      recipeDetail,
      formData.calibre,
    );

    if (!etiquetaFromPlu) return;
    if (String(formData.etiqueta || "") === String(etiquetaFromPlu)) return;

    setFormData((prev) => ({
      ...prev,
      etiqueta: etiquetaFromPlu,
    }));
  }, [recipeDetail, formData.calibre, formData.etiqueta]);

  const recipeCalibresList = useMemo(() => {
    if (!recipeDetail?.recipeCalibres) return [];
    return recipeDetail.recipeCalibres.map((rc) => ({
      id: rc.calibreId || rc.calibre?.id,
      nombre: rc.calibre?.nombre || "",
      valor: rc.calibre?.valor || "",
    }));
  }, [recipeDetail]);

  const recipeGroups = useMemo(() => {
    if (!recipeDetail?.items) return {};
    const groups = {};
    recipeDetail.items.forEach((item) => {
      if (item.groupKey) {
        if (!groups[item.groupKey]) groups[item.groupKey] = [];
        groups[item.groupKey].push(item);
      }
    });
    return groups;
  }, [recipeDetail]);

  const hasGroups = Object.keys(recipeGroups).length > 0;
  const hasAllGroupSelections = useMemo(() => {
    if (!hasGroups) return true;
    return Object.keys(recipeGroups).every((groupKey) =>
      Boolean(selectedGroups[groupKey]),
    );
  }, [hasGroups, recipeGroups, selectedGroups]);

  const selectedProceso = useMemo(
    () =>
      procesosEnProceso.find(
        (p) => String(p.id) === String(formData.procesoId),
      ) || null,
    [procesosEnProceso, formData.procesoId],
  );

  const recetasFiltradas = useMemo(() => {
    const filterByVariedad = (variedadId, variedadNombre) =>
      recetasEmpaque.filter((recipe) => {
        const recipeVariedadId = getRecipeVariedadId(recipe);
        const recipeVariedadNombre = normalizeText(
          getRecipeVariedadNombre(recipe),
        );

        if (variedadId && recipeVariedadId) {
          return String(variedadId) === String(recipeVariedadId);
        }
        if (variedadNombre && recipeVariedadNombre) {
          return variedadNombre === recipeVariedadNombre;
        }
        return false;
      });

    // Caso 1: hay proceso seleccionado (alta de nuevo pallet)
    if (selectedProceso) {
      const procesoVariedadId = getProcesoVariedadId(selectedProceso);
      const procesoVariedadNombre = normalizeText(
        getProcesoVariedad(selectedProceso),
      );
      return filterByVariedad(procesoVariedadId, procesoVariedadNombre);
    }

    // Caso 2: modo edición → filtrar por la variedad del pallet
    if (isEditing && produccion) {
      const palletVariedadId = getProduccionVariedadId(produccion);
      const palletVariedadNombre = normalizeText(
        getProduccionVariedad(produccion),
      );
      if (palletVariedadId || palletVariedadNombre) {
        const filtered = filterByVariedad(
          palletVariedadId,
          palletVariedadNombre,
        );

        // Si por alguna inconsistencia no cae la receta actual en el filtro,
        // la agregamos para evitar perder la selección al editar.
        if (formData.recipeId) {
          const selectedRecipe = recetasEmpaque.find(
            (recipe) => String(recipe.id) === String(formData.recipeId),
          );
          const alreadyIncluded = filtered.some(
            (recipe) => String(recipe.id) === String(formData.recipeId),
          );
          if (selectedRecipe && !alreadyIncluded) {
            return [selectedRecipe, ...filtered];
          }
        }

        return filtered;
      }
    }

    if (isEditing && formData.recipeId) {
      const selectedRecipe = recetasEmpaque.find(
        (recipe) => String(recipe.id) === String(formData.recipeId),
      );
      if (selectedRecipe) return [selectedRecipe];
    }

    return recetasEmpaque;
  }, [
    recetasEmpaque,
    selectedProceso,
    isEditing,
    produccion,
    formData.recipeId,
  ]);

  useEffect(() => {
    if (!formData.recipeId) return;
    const recipeExists = recetasFiltradas.some(
      (r) => String(r.id) === String(formData.recipeId),
    );
    if (recipeExists) return;

    setRecipeDetail(null);
    setSelectedGroups({});
    setFormData((prev) => ({
      ...prev,
      recipeId: "",
      tipoEmpaque: "",
      marca: "",
      presentacion: "",
      etiqueta: "",
      calibre: "",
      pesoNetoKg: "",
    }));
  }, [recetasFiltradas, formData.recipeId]);

  // Auto-select default alternatives when recipe loads
  useEffect(() => {
    if (recipeDetail?.items) {
      const defaults = {};
      recipeDetail.items.forEach((item) => {
        if (item.groupKey && item.isDefault) {
          defaults[item.groupKey] = item.id;
        }
      });
      setSelectedGroups(defaults);
    }
  }, [recipeDetail]);

  const pesoPieza = recipeDetail?.pesoPieza
    ? parseFloat(recipeDetail.pesoPieza)
    : 0;

  const activeColaPallet = isCompletandoCola
    ? completarColaPallet
    : continuandoCola
      ? continuandoColaPallet
      : null;

  const colaTargetBoxes = useMemo(() => {
    if (!activeColaPallet) return 0;

    const targetFromPallet = resolveColaTargetBoxes(activeColaPallet);
    if (targetFromPallet > 0) return targetFromPallet;

    const targetFromCurrentRecipe =
      resolveCajaGroupTargetFromRecipe(recipeDetail) ||
      (recipeDetail?.outputQuantity
        ? parseInt(recipeDetail.outputQuantity, 10)
        : 0);

    return targetFromCurrentRecipe > 0 ? targetFromCurrentRecipe : 0;
  }, [activeColaPallet, recipeDetail]);

  const colaCurrentBoxes = parseInt(activeColaPallet?.totalCajas, 10) || 0;
  const colaRemainingBoxes =
    colaTargetBoxes > 0 ? Math.max(colaTargetBoxes - colaCurrentBoxes, 0) : 0;
  const requestedBoxes = parseInt(formData.totalCajas, 10) || 0;
  const exceedsColaLimit =
    (isCompletandoCola || continuandoCola) &&
    colaTargetBoxes > 0 &&
    requestedBoxes > colaRemainingBoxes;

  const pesoEstimado =
    pesoPieza > 0 && formData.totalCajas
      ? (pesoPieza * parseInt(formData.totalCajas || 0)).toFixed(2)
      : null;

  // Mantener el peso neto sincronizado con el cálculo automático al cambiar cajas.
  useEffect(() => {
    setFormData((prev) => {
      if (pesoEstimado) {
        if (String(prev.pesoNetoKg || "") === String(pesoEstimado)) return prev;
        return { ...prev, pesoNetoKg: pesoEstimado };
      }

      if (!prev.totalCajas && prev.pesoNetoKg) {
        return { ...prev, pesoNetoKg: "" };
      }

      return prev;
    });
  }, [pesoEstimado]);

  const canGoNext = () => {
    switch (step) {
      case 0:
        return !!formData.procesoId;
      case 1:
        return !!formData.recipeId && !loadingRecipe && !!recipeDetail;
      case 2:
        return hasAllGroupSelections;
      case 3:
        return recipeCalibresList.length === 0 || !!formData.calibre;
      case 4:
        if (exceedsColaLimit) {
          return false;
        }

        if (isCompletandoCola || continuandoCola) {
          return !!formData.totalCajas && !!formData.fechaProduccion;
        }
        return (
          !!formData.totalCajas && !!formData.fechaProduccion && !!palletNumber
        );
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < 4 && canGoNext()) {
      if (step === 1 && loadingRecipe) {
        return;
      }

      if (step === 1 && !hasGroups && recipeCalibresList.length === 0) {
        setStep(4);
      } else if (step === 1 && !hasGroups) {
        setStep(3);
      } else if (step === 2 && recipeCalibresList.length === 0) {
        setStep(4);
      } else {
        setStep(step + 1);
      }
    }
  };

  const handleBack = () => {
    if (step > minStep) {
      if (step === 4 && recipeCalibresList.length === 0 && !hasGroups) {
        setStep(1);
      } else if (step === 4 && recipeCalibresList.length === 0) {
        setStep(2);
      } else if (step === 3 && !hasGroups && !isEditing) {
        setStep(1);
      } else {
        setStep(step - 1);
      }
    }
  };

  const handleSubmit = async () => {
    if (exceedsColaLimit) {
      return;
    }

    const withEditFallbacks = (payload) => {
      let nextPayload = payload;

      if (
        isEditing &&
        originalTechnicalObservaciones &&
        !String(nextPayload?.observaciones || "").trim()
      ) {
        nextPayload = {
          ...nextPayload,
          observaciones: originalTechnicalObservaciones,
        };
      }

      if (
        isEditing &&
        originalLoteProductoTerminado &&
        !String(nextPayload?.loteProductoTerminado || "").trim()
      ) {
        nextPayload = {
          ...nextPayload,
          loteProductoTerminado: originalLoteProductoTerminado,
        };
      }

      return nextPayload;
    };

    setSaving(true);
    try {
      if (isCompletandoCola) {
        // Completar cola: enviar datos del wizard al endpoint completarCola
        const submitData = withEditFallbacks({
          ...formData,
          clasificacion: formData.isOrganico ? "organico" : "convencional",
          marcarCompleto,
        });
        delete submitData.isOrganico;
        if (!submitData.pesoNetoKg && pesoEstimado) {
          submitData.pesoNetoKg = pesoEstimado;
        }
        await onCompletarCola(completarColaPallet.id, submitData);
      } else if (continuandoCola && continuandoColaPallet) {
        // Continuar cola existente: agregar entrada al pallet cola
        const submitData = withEditFallbacks({
          ...formData,
          clasificacion: formData.isOrganico ? "organico" : "convencional",
          marcarCompleto,
        });
        delete submitData.isOrganico;
        if (!submitData.pesoNetoKg && pesoEstimado) {
          submitData.pesoNetoKg = pesoEstimado;
        }
        await onCompletarCola(continuandoColaPallet.id, submitData);
      } else {
        const composedPallet = `${palletPrefix}-${palletNumber.padStart(4, "0")}`;
        const submitData = withEditFallbacks({
          ...formData,
          clasificacion: formData.isOrganico ? "organico" : "convencional",
          numeroPallet: composedPallet,
        });
        delete submitData.isOrganico;
        if (!submitData.pesoNetoKg && pesoEstimado) {
          submitData.pesoNetoKg = pesoEstimado;
        }
        await onSave(submitData);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors";

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {isCompletandoCola
              ? `Completar Cola ${completarColaPallet.numeroPallet}`
              : isEditing
                ? "Editar Producción"
                : "Nueva Producción"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Stepper indicator */}
        <div className='px-6 pt-4 pb-2'>
          <div className='flex items-center justify-between'>
            {(isEditing ? steps.slice(1) : steps).map((s, i) => {
              const idx = isEditing ? i + 1 : i;
              const Icon = s.icon;
              const isActive = idx === step;
              const isCompleted = idx < step;
              const isSkipped =
                (idx === 2 && !hasGroups) ||
                (idx === 3 && recipeCalibresList.length === 0);
              return (
                <div
                  key={idx}
                  className='flex items-center flex-1 last:flex-none'
                >
                  <div className='flex flex-col items-center'>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isActive
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                          : isCompleted
                            ? "bg-green-500 text-white"
                            : isSkipped
                              ? "bg-gray-200 dark:bg-gray-600 text-gray-400"
                              : "bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className='w-5 h-5' />
                      ) : (
                        <Icon className='w-5 h-5' />
                      )}
                    </div>
                    <span
                      className={`text-xs mt-1 font-medium ${
                        isActive
                          ? "text-blue-600 dark:text-blue-400"
                          : isCompleted
                            ? "text-green-600 dark:text-green-400"
                            : "text-gray-400"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < (isEditing ? steps.slice(1) : steps).length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 -mt-4 ${
                        idx < step
                          ? "bg-green-400"
                          : "bg-gray-200 dark:bg-gray-600"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className='p-6 overflow-y-auto flex-1'>
          {/* Cola banner (visible en todos los pasos) */}
          {isCompletandoCola &&
            completarColaPallet &&
            (() => {
              const getDetalleVariedad = (d) =>
                d?.proceso?.recepcion?.variedad?.nombre ||
                d?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
                "";
              return (
                <div className='mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 space-y-2'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-300'>
                      <ListPlus className='w-4 h-4' />
                      <span>Completando cola</span>
                      <span className='font-mono font-bold'>
                        {completarColaPallet.numeroPallet}
                      </span>
                      {completarColaPallet.isMixto && (
                        <span className='px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-xs font-medium'>
                          Mixto
                        </span>
                      )}
                    </div>
                    <div className='text-sm font-bold text-gray-900 dark:text-white'>
                      {parseInt(completarColaPallet.totalCajas) || 0} cajas
                    </div>
                  </div>
                  {completarColaPallet.detalles &&
                    completarColaPallet.detalles.length > 0 && (
                      <div className='space-y-1.5 pt-1'>
                        <p className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                          Entradas registradas
                        </p>
                        {completarColaPallet.detalles.map((d, i) => {
                          const variedad = getDetalleVariedad(d);
                          const folio = d.proceso?.folioProceso || "";
                          const fecha = d.fechaProduccion
                            ? String(d.fechaProduccion).split("T")[0]
                            : d.createdAt
                              ? String(d.createdAt).split("T")[0]
                              : "";
                          const tipoEmpaque =
                            d.tipoEmpaque ||
                            completarColaPallet.tipoEmpaque ||
                            "";
                          const calibre =
                            d.calibre || completarColaPallet.calibre || "";
                          const etiqueta = d.etiqueta || "";
                          const recipeData =
                            d.recipe || completarColaPallet.recipe || null;
                          const marca =
                            recipeData?.outputProduct?.brand?.name || "";
                          return (
                            <div
                              key={d.id || i}
                              className='p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 text-xs space-y-0.5'
                            >
                              <div className='flex items-center justify-between'>
                                <div className='flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-200'>
                                  <span className='text-amber-600 dark:text-amber-400'>
                                    #{d.numeroEntrada}
                                  </span>
                                  {folio && (
                                    <span className='font-mono text-blue-600 dark:text-blue-400'>
                                      {folio}
                                    </span>
                                  )}
                                  {variedad && (
                                    <span className='text-green-600 dark:text-green-400'>
                                      · {variedad}
                                    </span>
                                  )}
                                </div>
                                <span className='font-bold text-gray-900 dark:text-white'>
                                  {d.totalCajas} cajas
                                </span>
                              </div>
                              <div className='flex flex-wrap gap-x-3 gap-y-0.5 text-gray-500 dark:text-gray-400'>
                                {tipoEmpaque && (
                                  <span>
                                    <span className='font-medium text-teal-600 dark:text-teal-400'>
                                      Caja:
                                    </span>{" "}
                                    {tipoEmpaque}
                                    {etiqueta ? ` — ${etiqueta}` : ""}
                                  </span>
                                )}
                                {marca && (
                                  <span>
                                    <span className='font-medium text-indigo-600 dark:text-indigo-400'>
                                      Marca:
                                    </span>{" "}
                                    {marca}
                                  </span>
                                )}
                                {calibre && (
                                  <span>
                                    <span className='font-medium text-purple-600 dark:text-purple-400'>
                                      Calibre:
                                    </span>{" "}
                                    {calibre}
                                  </span>
                                )}
                                {fecha && (
                                  <span>
                                    <span className='font-medium'>
                                      Fecha de creación:
                                    </span>{" "}
                                    {fecha}
                                  </span>
                                )}
                                {recipeData && (
                                  <span>
                                    <span className='font-medium text-amber-600 dark:text-amber-400'>
                                      Receta:
                                    </span>{" "}
                                    {recipeData.name || recipeData.code}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                </div>
              );
            })()}

          <AnimatePresence mode='wait'>
            {/* Step 0: Proceso */}
            {step === 0 && !isEditing && (
              <motion.div
                key='step0'
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className='space-y-4'
              >
                <div className='text-center mb-4'>
                  <Package className='w-12 h-12 mx-auto text-blue-500 mb-2' />
                  <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>
                    Selecciona el proceso en curso
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Elige el folio del proceso que está en piso
                  </p>
                </div>
                <div className='space-y-2'>
                  {procesosEnProceso.length === 0 ? (
                    <div className='text-center py-8 text-gray-400'>
                      No hay procesos en curso
                    </div>
                  ) : (
                    procesosEnProceso.map((p) => (
                      <button
                        key={p.id}
                        type='button'
                        onClick={() => {
                          handleProcesoChange(String(p.id));
                          handleNext();
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          String(formData.procesoId) === String(p.id)
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                            : "border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700"
                        }`}
                      >
                        <span className='font-mono text-sm font-bold text-blue-600 dark:text-blue-400'>
                          {p.folioProceso}
                        </span>
                        <span className='text-sm text-gray-600 dark:text-gray-300 ml-2'>
                          {p.productor
                            ? `${p.productor.nombre} ${p.productor.apellido || ""}`.trim()
                            : ""}
                          {p.lote ? ` · ${p.lote.nombre}` : ""}
                          {getProcesoVariedad(p)
                            ? ` · ${getProcesoVariedad(p)}`
                            : ""}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 1: Receta */}
            {step === 1 && (
              <motion.div
                key='step1'
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className='space-y-4'
              >
                <div className='text-center mb-4'>
                  <BookOpen className='w-12 h-12 mx-auto text-amber-500 mb-2' />
                  <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>
                    Selecciona la receta de empaque
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    La receta define tipo empaque, peso por caja y calibres
                    disponibles
                  </p>
                </div>
                {(selectedProceso || (isEditing && produccion)) && (
                  <div className='p-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-xs text-amber-800 dark:text-amber-300'>
                    Mostrando recetas para la variedad:{" "}
                    <b>
                      {selectedProceso
                        ? getProcesoVariedad(selectedProceso)
                        : getProduccionVariedad(produccion) || "Sin variedad"}
                    </b>
                  </div>
                )}
                {loadingRecipe && (
                  <div className='text-center py-4 text-sm text-gray-400'>
                    Cargando detalle de receta...
                  </div>
                )}
                <div className='space-y-2'>
                  {recetasFiltradas.length === 0 ? (
                    <div className='text-center py-6 text-sm text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg'>
                      No hay recetas activas para la variedad del folio
                      seleccionado.
                    </div>
                  ) : (
                    recetasFiltradas.map((r) => (
                      <button
                        key={r.id}
                        type='button'
                        onClick={() => handleRecipeSelect(String(r.id))}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          String(formData.recipeId) === String(r.id)
                            ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                            : "border-gray-200 dark:border-gray-600 hover:border-amber-300 dark:hover:border-amber-700"
                        }`}
                      >
                        <div className='flex items-center justify-between'>
                          <div>
                            <span className='font-mono text-sm font-bold text-amber-600 dark:text-amber-400'>
                              {r.code}
                            </span>
                            <span className='text-sm text-gray-700 dark:text-gray-300 ml-2'>
                              {r.name}
                            </span>
                            {r.variedad && (
                              <span className='text-xs text-gray-400 ml-2'>
                                · {r.variedad.nombre}
                              </span>
                            )}
                          </div>
                          {r.pesoPieza > 0 && (
                            <span className='text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1'>
                              <Weight className='w-3 h-3' />
                              {parseFloat(r.pesoPieza).toLocaleString(
                                "es-MX",
                              )}{" "}
                              kg/caja
                            </span>
                          )}
                        </div>
                        {r.outputQuantity && (
                          <p className='text-xs text-gray-400 mt-1'>
                            {r.outputQuantity}{" "}
                            {r.outputUnit?.abbreviation || "pzs"}
                          </p>
                        )}
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 2: Tipo Caja (alternativas de receta) */}
            {step === 2 && (
              <motion.div
                key='step2'
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className='space-y-4'
              >
                <div className='text-center mb-4'>
                  <BoxSelect className='w-12 h-12 mx-auto text-teal-500 mb-2' />
                  <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>
                    Selecciona el tipo de caja
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Mismo tipo de caja, diferente marca
                  </p>
                </div>
                {Object.entries(recipeGroups).map(([groupKey, items]) => (
                  <div key={groupKey} className='space-y-2'>
                    <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide'>
                      {groupKey}
                    </h4>
                    <div className='grid grid-cols-1 gap-2'>
                      {items.map((item) => {
                        const isSelected = selectedGroups[groupKey] === item.id;
                        const brandName = item.product?.brand?.name;
                        return (
                          <button
                            key={item.id}
                            type='button'
                            onClick={() =>
                              setSelectedGroups((prev) => ({
                                ...prev,
                                [groupKey]: item.id,
                              }))
                            }
                            className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                              isSelected
                                ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                                : "border-gray-200 dark:border-gray-600 hover:border-teal-300 dark:hover:border-teal-700"
                            }`}
                          >
                            <div className='flex items-center justify-between'>
                              <div className='flex items-center gap-3'>
                                {isSelected && (
                                  <Check className='w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0' />
                                )}
                                <div>
                                  {brandName && (
                                    <span className='block text-base font-bold text-gray-900 dark:text-white'>
                                      {brandName}
                                    </span>
                                  )}
                                  <span className='text-sm text-gray-600 dark:text-gray-300'>
                                    {item.product?.name || "—"}
                                  </span>
                                  {item.product?.code && (
                                    <span className='text-xs text-gray-400 ml-2 font-mono'>
                                      {item.product.code}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {item.isDefault && (
                                <span className='text-xs bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 px-2 py-0.5 rounded-full shrink-0'>
                                  Predeterminado
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Step 3: Calibre */}
            {step === 3 && (
              <motion.div
                key='step3'
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className='space-y-4'
              >
                <div className='text-center mb-4'>
                  <Ruler className='w-12 h-12 mx-auto text-purple-500 mb-2' />
                  <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>
                    Selecciona el calibre
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Calibres configurados en la receta seleccionada
                  </p>
                </div>
                {recipeCalibresList.length === 0 ? (
                  <div className='text-center py-8 text-gray-400'>
                    <p>Esta receta no tiene calibres configurados</p>
                    <button
                      type='button'
                      onClick={() => setStep(4)}
                      className='mt-4 text-blue-600 hover:underline text-sm'
                    >
                      Continuar sin calibre
                    </button>
                  </div>
                ) : (
                  <div className='grid grid-cols-2 gap-3'>
                    {recipeCalibresList.map((c) => (
                      <button
                        key={c.id}
                        type='button'
                        onClick={() => {
                          handleCalibreSelect(c.valor || c.nombre);
                          setStep(4);
                        }}
                        className={`text-center px-4 py-4 rounded-lg border-2 transition-all ${
                          formData.calibre === (c.valor || c.nombre)
                            ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                            : "border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-700"
                        }`}
                      >
                        <span className='text-lg font-bold text-gray-800 dark:text-white'>
                          {c.valor || c.nombre}
                        </span>
                        {c.nombre && c.valor && c.nombre !== c.valor && (
                          <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                            {c.nombre}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 4: Detalles */}
            {step === 4 && (
              <motion.div
                key='step4'
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className='space-y-4'
              >
                {/* Cola progress info */}
                {isCompletandoCola &&
                  completarColaPallet &&
                  (() => {
                    const cajasAct =
                      parseInt(completarColaPallet.totalCajas) || 0;
                    const cajasObjPallet =
                      parseInt(completarColaPallet.cajasObjetivo) || 0;
                    const cajasObjReceta =
                      resolveCajaGroupTargetFromRecipe(recipeDetail) ||
                      resolveCajaGroupTargetFromRecipe(
                        completarColaPallet.recipe,
                      ) ||
                      (recipeDetail?.outputQuantity
                        ? parseInt(recipeDetail.outputQuantity, 10)
                        : 0);
                    const cajasObj =
                      cajasObjPallet > 1
                        ? cajasObjPallet
                        : cajasObjReceta || cajasObjPallet;
                    const prog =
                      cajasObj > 0
                        ? Math.min((cajasAct / cajasObj) * 100, 100)
                        : 0;
                    return (
                      <div className='p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 space-y-2'>
                        <div className='flex items-center justify-between text-sm'>
                          <span className='font-medium text-amber-700 dark:text-amber-300'>
                            Progreso del pallet
                          </span>
                          <span className='font-bold text-gray-900 dark:text-white'>
                            {cajasAct}
                            {cajasObj > 0 && ` / ${cajasObj}`} cajas
                          </span>
                        </div>
                        {cajasObj > 0 && (
                          <div className='w-full h-2.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden'>
                            <div
                              className='h-full rounded-full bg-amber-500 transition-all'
                              style={{ width: `${prog}%` }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                {/* Selector de folio de recepción (solo al editar) */}
                {isEditing && procesosEnProceso.length > 0 && (
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Folio de recepción / proceso
                    </label>
                    <select
                      value={formData.procesoId || ""}
                      onChange={(e) => handleProcesoChange(e.target.value)}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 text-sm'
                    >
                      {procesosEnProceso.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                          {p.folioProceso}
                          {p.productor
                            ? ` · ${p.productor.nombre} ${p.productor.apellido || ""}`.trimEnd()
                            : ""}
                          {getProcesoVariedad(p)
                            ? ` · ${getProcesoVariedad(p)}`
                            : ""}
                        </option>
                      ))}
                    </select>
                    {formData.procesoId &&
                      (() => {
                        const proc = procesosEnProceso.find(
                          (p) => String(p.id) === String(formData.procesoId),
                        );
                        if (!proc) return null;
                        return (
                          <p className='mt-1 text-xs text-blue-600 dark:text-blue-400'>
                            Proceso seleccionado:{" "}
                            <span className='font-mono font-semibold'>
                              {proc.folioProceso}
                            </span>
                            {getProcesoVariedad(proc) && (
                              <span className='ml-1 text-green-600 dark:text-green-400'>
                                · {getProcesoVariedad(proc)}
                              </span>
                            )}
                          </p>
                        );
                      })()}
                  </div>
                )}

                {/* Resumen de selecciones */}
                {!isEditing && (formData.procesoId || formData.recipeId) && (
                  <div className='p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm space-y-1'>
                    {formData.procesoId &&
                      (() => {
                        const proc = procesosEnProceso.find(
                          (p) => String(p.id) === String(formData.procesoId),
                        );
                        const varNombre = getProcesoVariedad(proc);
                        return (
                          <p className='text-blue-700 dark:text-blue-300'>
                            <span className='font-medium'>Proceso:</span>{" "}
                            {proc?.folioProceso || formData.procesoId}
                            {varNombre && (
                              <span className='ml-2 text-green-700 dark:text-green-300'>
                                · {varNombre}
                              </span>
                            )}
                          </p>
                        );
                      })()}
                    {formData.recipeId && (
                      <p className='text-amber-700 dark:text-amber-300'>
                        <span className='font-medium'>Receta:</span>{" "}
                        {recetasEmpaque.find(
                          (r) => String(r.id) === String(formData.recipeId),
                        )?.name || ""}
                        {pesoPieza > 0 && ` · ${pesoPieza} kg/caja`}
                      </p>
                    )}
                    {hasGroups && Object.entries(selectedGroups).length > 0 && (
                      <p className='text-teal-700 dark:text-teal-300'>
                        <span className='font-medium'>Caja:</span>{" "}
                        {Object.entries(selectedGroups)
                          .map(([gk, itemId]) => {
                            const item = recipeGroups[gk]?.find(
                              (i) => i.id === itemId,
                            );
                            const brand = item?.product?.brand?.name;
                            const name = item?.product?.name || "";
                            return brand ? `${brand} — ${name}` : name;
                          })
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}
                    {formData.calibre && (
                      <p className='text-purple-700 dark:text-purple-300'>
                        <span className='font-medium'>Calibre:</span>{" "}
                        {formData.calibre}
                      </p>
                    )}
                  </div>
                )}

                {/* Cola pallets disponibles */}
                {!isEditing &&
                  !isCompletandoCola &&
                  colaPallets.length > 0 &&
                  !continuandoCola && (
                    <div className='p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'>
                      <div className='flex items-center gap-2 mb-2'>
                        <AlertTriangle className='w-4 h-4 text-amber-600 dark:text-amber-400' />
                        <span className='text-sm font-medium text-amber-700 dark:text-amber-300'>
                          Pallets cola disponibles para continuar
                        </span>
                      </div>
                      <div className='space-y-1'>
                        {colaPallets.map((cp) => (
                          <button
                            key={cp.id}
                            type='button'
                            onClick={() => handleContinuarCola(cp)}
                            className='w-full text-left px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors text-sm'
                          >
                            <span className='font-mono font-bold text-amber-700 dark:text-amber-300'>
                              {cp.numeroPallet}
                            </span>
                            <span className='text-gray-600 dark:text-gray-400 ml-2'>
                              {cp.totalCajas} cajas ·{" "}
                              {cp.fechaProduccion
                                ? String(cp.fechaProduccion).split("T")[0]
                                : ""}
                            </span>
                            <span className='text-xs text-amber-600 dark:text-amber-400 ml-2'>
                              (continuar)
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {continuandoCola && !isCompletandoCola && (
                  <div className='p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex items-center justify-between'>
                    <div className='flex items-center gap-2 text-sm text-green-700 dark:text-green-300'>
                      <Check className='w-4 h-4' />
                      <span>
                        Continuando pallet{" "}
                        <span className='font-mono font-bold'>
                          {palletPrefix}-{palletNumber}
                        </span>
                      </span>
                    </div>
                    <button
                      type='button'
                      onClick={() => {
                        setContinuandoCola(false);
                        setContinuandoColaPallet(null);
                        setFormData((prev) => ({
                          ...prev,
                          palletQrId: "",
                          isCola: false,
                        }));
                        if (fetchNextPalletNumber && empaqueActivo?.id) {
                          fetchNextPalletNumber(empaqueActivo.id).then(
                            (res) => {
                              if (res?.nextNumber)
                                setPalletNumber(res.nextNumber);
                            },
                          );
                        }
                      }}
                      className='text-xs text-red-600 hover:underline'
                    >
                      Cancelar
                    </button>
                  </div>
                )}

                {/* Fecha */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Fecha de producción <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='date'
                    value={formData.fechaProduccion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fechaProduccion: e.target.value,
                      })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                {/* Número de Pallet */}
                {!isCompletandoCola && (
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      No. Pallet <span className='text-red-500'>*</span>
                    </label>
                    <div className='flex items-center gap-2'>
                      <span className='px-3 py-2.5 bg-gray-100 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-lg text-sm font-mono font-bold text-gray-700 dark:text-gray-200'>
                        {palletPrefix}-
                      </span>
                      <input
                        type='text'
                        value={palletNumber}
                        onChange={(e) => {
                          const val = e.target.value
                            .replace(/[^0-9]/g, "")
                            .slice(0, 4);
                          setPalletNumber(val);
                        }}
                        placeholder='0001'
                        maxLength={4}
                        className={`${inputClass} font-mono text-center w-28`}
                        disabled={continuandoCola}
                      />
                      <div className='flex items-center gap-1.5 text-xs text-gray-400'>
                        <QrCode className='w-4 h-4' />
                        <span>
                          {palletPrefix}-{palletNumber.padStart(4, "0")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Total Cajas */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Total Cajas <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='number'
                    step='1'
                    min='1'
                    max={
                      (isCompletandoCola || continuandoCola) &&
                      colaTargetBoxes > 0
                        ? colaRemainingBoxes
                        : undefined
                    }
                    value={formData.totalCajas}
                    onChange={(e) =>
                      setFormData({ ...formData, totalCajas: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                  {(isCompletandoCola || continuandoCola) &&
                    colaTargetBoxes > 0 && (
                      <p className='mt-1 text-xs text-amber-600 dark:text-amber-400'>
                        Máximo permitido para esta entrada: {colaRemainingBoxes}{" "}
                        cajas (objetivo {colaTargetBoxes}, acumulado{" "}
                        {colaCurrentBoxes}).
                      </p>
                    )}
                  {exceedsColaLimit && (
                    <p className='mt-1 text-xs text-red-600 dark:text-red-400'>
                      No puedes agregar {requestedBoxes} cajas. Solo faltan{" "}
                      {colaRemainingBoxes} por completar.
                    </p>
                  )}
                  {pesoEstimado && (
                    <p className='mt-1 text-xs text-green-600 dark:text-green-400 flex items-center gap-1'>
                      <Weight className='w-3 h-3' />
                      Peso estimado:{" "}
                      {parseFloat(pesoEstimado).toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      kg ({pesoPieza} kg × {formData.totalCajas} cajas)
                    </p>
                  )}
                </div>

                {/* Peso Neto Calculado */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Peso Neto (kg)
                  </label>
                  <input
                    type='number'
                    step='0.01'
                    value={formData.pesoNetoKg || ""}
                    className={`${inputClass} bg-gray-100 dark:bg-gray-600`}
                    readOnly
                    aria-label='Peso neto calculado'
                    placeholder='Se calcula automáticamente al capturar cajas'
                  />
                  <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                    Este valor se actualiza automáticamente cuando cambias el
                    total de cajas.
                  </p>
                </div>

                {/* Lote de Producto Terminado */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Lote de Producto Terminado
                  </label>
                  <input
                    type='text'
                    value={formData.loteProductoTerminado || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        loteProductoTerminado: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder='Ej: 0104080066'
                    maxLength={100}
                  />
                  <p className='mt-1 text-xs text-gray-400 dark:text-gray-500'>
                    Formato sugerido: Productor + Zona + Lote + Etapa + Día
                    Juliano
                  </p>
                </div>

                {/* Cola toggle */}
                <div className='flex items-center gap-3 p-3 rounded-lg border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20'>
                  <label className='relative inline-flex items-center cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={formData.isOrganico}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isOrganico: e.target.checked,
                        })
                      }
                      className='sr-only peer'
                    />
                    <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                  <div>
                    <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                      Orgánico
                    </p>
                    <p className='text-xs text-gray-400'>
                      Marcado: orgánico. Sin marcar: convencional.
                    </p>
                  </div>
                </div>

                {!continuandoCola && !isCompletandoCola && (
                  <div className='flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50'>
                    <label className='relative inline-flex items-center cursor-pointer'>
                      <input
                        type='checkbox'
                        checked={formData.isCola}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData({ ...formData, isCola: checked });
                          if (empaqueActivo?.id) {
                            if (checked) {
                              setPalletPrefix("COLA");
                              if (fetchNextColaNumber) {
                                fetchNextColaNumber(empaqueActivo.id).then(
                                  (res) => {
                                    if (res?.nextNumber)
                                      setPalletNumber(res.nextNumber);
                                  },
                                );
                              }
                            } else {
                              setPalletPrefix(
                                empaqueActivo.abbreviation || "PLT",
                              );
                              if (fetchNextPalletNumber) {
                                fetchNextPalletNumber(empaqueActivo.id).then(
                                  (res) => {
                                    if (res?.nextNumber)
                                      setPalletNumber(res.nextNumber);
                                  },
                                );
                              }
                            }
                          }
                        }}
                        className='sr-only peer'
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-amber-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                    <div>
                      <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        Pallet de cola
                      </p>
                      <p className='text-xs text-gray-400'>
                        Pallet incompleto que se puede continuar al día
                        siguiente
                      </p>
                    </div>
                  </div>
                )}

                {/* Marcar completo toggle (completar cola o continuar cola) */}
                {(isCompletandoCola || continuandoCola) && (
                  <div className='flex items-center gap-3 p-3 rounded-lg border border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20'>
                    <label className='relative inline-flex items-center cursor-pointer'>
                      <input
                        type='checkbox'
                        checked={marcarCompleto}
                        onChange={(e) => setMarcarCompleto(e.target.checked)}
                        className='sr-only peer'
                      />
                      <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                    <div>
                      <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        Marcar pallet como completo
                      </p>
                      <p className='text-xs text-gray-400'>
                        El pallet dejará de ser cola y ya no podrá recibir más
                        entradas
                      </p>
                    </div>
                  </div>
                )}

                {/* Observaciones */}
                {!hideObservacionesField && (
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Observaciones
                    </label>
                    <textarea
                      value={formData.observaciones}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          observaciones: e.target.value,
                        })
                      }
                      rows={3}
                      className={inputClass}
                    />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-between gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <div>
            {step > minStep && (
              <button
                type='button'
                onClick={handleBack}
                className='flex items-center gap-1 px-4 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors font-medium'
              >
                <ChevronLeft className='w-4 h-4' /> Atrás
              </button>
            )}
          </div>
          <div className='flex items-center gap-3'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            {step < 4 ? (
              <button
                type='button'
                onClick={handleNext}
                disabled={!canGoNext()}
                className='flex items-center gap-1 px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
              >
                Siguiente <ChevronRight className='w-4 h-4' />
              </button>
            ) : (
              <button
                type='button'
                onClick={handleSubmit}
                disabled={saving || !canGoNext()}
                className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
              >
                {saving
                  ? "Guardando..."
                  : isCompletandoCola || continuandoCola
                    ? "Agregar a Cola"
                    : isEditing
                      ? "Actualizar"
                      : "Registrar"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// 4x3in / 4x2in pallet QR label
const PalletQRPrintModal = ({ pallet, onClose }) => {
  const printRef = useRef(null);
  const [labelFormat, setLabelFormat] = useState("4x3");

  const detalles = Array.isArray(pallet?.detalles) ? pallet.detalles : [];

  const compactFromDetalles = (values = []) => {
    const unique = Array.from(
      new Set(values.map((v) => String(v || "").trim()).filter(Boolean)),
    );
    if (unique.length === 0) return "";
    if (unique.length === 1) return unique[0];
    return `${unique[0]} +${unique.length - 1}`;
  };

  const listFromDetalles = (values = []) => {
    const unique = Array.from(
      new Set(values.map((v) => String(v || "").trim()).filter(Boolean)),
    );
    return unique.join(", ");
  };

  const variedadFromDetalles = compactFromDetalles(
    detalles.map((d) => getProduccionVariedad(d) || ""),
  );
  const pluFromDetalles = compactFromDetalles(
    detalles.map((d) => getProduccionPlu(d) || ""),
  );
  const folioFromDetalles = listFromDetalles(
    detalles.map((d) => d?.proceso?.folioProceso || ""),
  );
  const lotePTFromDetalles = listFromDetalles(
    detalles.map((d) => getProduccionLoteProductoTerminado(d) || ""),
  );
  const calibreFromDetalles = compactFromDetalles(
    detalles.map((d) => d?.calibre || ""),
  );
  const tipoEmpaqueFromDetalles = compactFromDetalles(
    detalles.map(
      (d) => d?.tipoEmpaque || d?.tipo_empaque || d?.presentacion || "",
    ),
  );
  const categoriaFromDetalles = compactFromDetalles(
    detalles.map((d) => d?.categoria || ""),
  );
  const fechaFromDetalles = compactFromDetalles(
    detalles.map(
      (d) =>
        String(
          d?.fechaProduccion || d?.fecha_produccion || d?.createdAt || "",
        ).split("T")[0],
    ),
  );

  const variedad =
    variedadFromDetalles ||
    pallet.variedad?.nombre ||
    pallet.proceso?.etapa?.variedad?.nombre ||
    pallet.proceso?.recepcion?.variedad?.nombre ||
    pallet.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
    "";
  const marca = getProduccionMarcaSinDetalles(pallet) || "";
  const plu = pluFromDetalles || getProduccionPlu(pallet);
  const folio =
    folioFromDetalles ||
    pallet.proceso?.folioProceso ||
    pallet.folioProduccion ||
    "";
  const lotePT =
    lotePTFromDetalles || getProduccionLoteProductoTerminado(pallet) || "";
  const calibre = calibreFromDetalles || pallet.calibre || "";
  const tipoEmpaque =
    tipoEmpaqueFromDetalles || pallet.tipoEmpaque || pallet.tipo_empaque || "";
  const categoria = categoriaFromDetalles || pallet.categoria || "";
  const clasificacionRaw = String(pallet.clasificacion || "").toLowerCase();
  const clasificacion =
    clasificacionRaw === "organico"
      ? "ORGÁNICO"
      : clasificacionRaw === "convencional"
        ? "CONVENCIONAL"
        : "";
  const pesoNeto = Number(pallet.pesoNetoKg || pallet.peso_neto_kg || 0);
  const fechaProduccion = (
    fechaFromDetalles ||
    String(pallet.fechaProduccion || pallet.fecha_produccion || "")
      .split("T")[0]
      .trim()
  ).trim();
  const folioCajasMap = detalles.reduce((acc, d, idx) => {
    const folioKey = String(
      d?.proceso?.folioProceso || d?.folioProduccion || `REG-${idx + 1}`,
    ).trim();
    if (!folioKey) return acc;
    const cajas =
      parseInt(d?.totalCajas ?? d?.total_cajas ?? d?.cajas ?? 0, 10) || 0;
    acc.set(folioKey, (acc.get(folioKey) || 0) + cajas);
    return acc;
  }, new Map());
  const folioCajasDetalle = Array.from(folioCajasMap.entries()).map(
    ([folioItem, cajasItem]) => ({
      folio: folioItem,
      cajas: cajasItem,
    }),
  );
  const qrValue = pallet.palletQrId || pallet.numeroPallet || String(pallet.id);
  const isCompactLabel = labelFormat === "4x2";
  const qrSize = isCompactLabel ? 150 : 220;

  const infoItems = [
    folio ? { key: "folio", label: "Folio", value: folio } : null,
    fechaProduccion
      ? { key: "fecha", label: "Fecha", value: fechaProduccion }
      : null,
    variedad ? { key: "variedad", label: "Variedad", value: variedad } : null,
    calibre ? { key: "calibre", label: "Calibre", value: calibre } : null,
    tipoEmpaque
      ? { key: "tipoEmpaque", label: "Tipo Empaque", value: tipoEmpaque }
      : null,
    marca ? { key: "marca", label: "Marca", value: marca } : null,
    lotePT ? { key: "lotePT", label: "Lote PT", value: lotePT } : null,
    categoria
      ? { key: "categoria", label: "Categoría", value: categoria }
      : null,
  ].filter(Boolean);

  const compactInfoItems = infoItems.filter(
    (item) => !["folio", "calibre", "categoria"].includes(item.key),
  );

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;
    const printWindow = window.open("", "_blank", "width=1200,height=900");
    if (!printWindow) return;

    const esc = (value) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    const infoSource = isCompactLabel ? compactInfoItems : infoItems;

    const infoHtml = infoSource
      .map((item) => {
        if (isCompactLabel) {
          return `<div class="row compact"><span class="k-inline">${esc(item.label)}:</span><span class="v-inline">${esc(item.value)}</span></div>`;
        }

        return `<div class="row"><span class="k">${esc(item.label)}</span><span class="v">${esc(item.value)}</span></div>`;
      })
      .join("");

    const detailCompactText = folioCajasDetalle
      .map(
        (item) => `${item.folio}: ${item.cajas.toLocaleString("es-MX")} cajas`,
      )
      .join(" | ");

    const detailHtml =
      folioCajasDetalle.length > 0
        ? `<div class="mix ${isCompactLabel ? "compact-detail" : ""}">
      <span class="mixk">Detalle por folio</span>
      ${
        isCompactLabel
          ? `<div class="mixv compact-line">${esc(detailCompactText)}</div>`
          : folioCajasDetalle
              .map(
                (item) =>
                  `<div class="mixv">${esc(item.folio)}: ${esc(item.cajas.toLocaleString("es-MX"))} cajas</div>`,
              )
              .join("")
      }
    </div>`
        : "";

    const pageHeight = isCompactLabel ? "2in" : "3in";
    const bodyWidth = isCompactLabel ? "3.86in" : "3.76in";
    const bodyHeight = isCompactLabel ? "1.86in" : "2.76in";
    const title = `Etiqueta Pallet ${labelFormat}`;

    printWindow.document.write(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${esc(title)} - ${esc(pallet.numeroPallet)}</title>
<style>
  @page { size: 4in ${pageHeight}; margin: 0.06in; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${bodyWidth}; height: ${bodyHeight}; font-family: Arial, Helvetica, sans-serif; color: #111; overflow: hidden; }
  .label { width: 100%; height: 100%; border: 2px solid #111; border-radius: 8px; padding: 0.08in; display: grid; grid-template-columns: 1fr 1.18in; gap: 0.08in; page-break-inside: avoid; break-inside: avoid; }
  .label.compact-layout { padding: 0.05in; grid-template-columns: 1fr 0.95in; gap: 0.05in; border-width: 1.5px; }
  .left { display: flex; flex-direction: column; min-width: 0; }
  .right { display: flex; align-items: center; justify-content: center; border: 1.5px solid #111; border-radius: 8px; padding: 0.04in; }
  .right svg { width: 1.02in !important; height: 1.02in !important; }
  .compact-layout .right { padding: 0.02in; border-width: 1px; }
  .compact-layout .right svg { width: 0.86in !important; height: 0.86in !important; }
  .title { font-size: 13pt; font-weight: 900; letter-spacing: 0.02em; line-height: 1; }
  .compact-layout .title { font-size: 11pt; }
  .calibre-pill { border: 1.5px solid #0f172a; border-radius: 999px; padding: 0.02in 0.06in; font-size: 9pt; font-weight: 900; line-height: 1; }
  .compact-layout .calibre-pill { font-size: 11pt; padding: 0.015in 0.05in; }
  .badge-row { margin-top: 0.04in; display: flex; gap: 0.05in; align-items: center; }
  .badge { border: 1.5px solid #111; border-radius: 999px; padding: 0.03in 0.07in; font-size: 9pt; font-weight: 800; line-height: 1; }
  .badge-soft { border: 1px solid #555; border-radius: 999px; padding: 0.03in 0.07in; font-size: 8pt; font-weight: 700; line-height: 1; }
  .compact-layout .badge-row { margin-top: 0.03in; gap: 0.04in; }
  .compact-layout .badge { font-size: 7pt; padding: 0.02in 0.05in; }
  .compact-layout .badge-soft { font-size: 6.5pt; padding: 0.02in 0.05in; }
  .grid { margin-top: 0.06in; display: grid; grid-template-columns: 1fr 1fr; gap: 0.04in 0.08in; }
  .compact-layout .grid { margin-top: 0.03in; grid-template-columns: 1fr; gap: 0.02in; }
  .row { min-width: 0; }
  .row.compact { display: flex; gap: 0.03in; align-items: baseline; }
  .mix { margin-top: 0.05in; border-top: 1px dashed #333; padding-top: 0.04in; }
  .mixk { display:block; font-size: 7pt; font-weight: 700; color: #444; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 0.02in; }
  .mixv { font-size: 8pt; font-weight: 700; line-height: 1.1; overflow-wrap: anywhere; }
  .compact-layout .mix { margin-top: 0.035in; padding-top: 0.03in; }
  .compact-layout .mixk { font-size: 6pt; margin-bottom: 0.015in; }
  .compact-layout .mixv { font-size: 6pt; line-height: 1.02; }
  .compact-layout .mix.compact-detail { margin-top: 0.025in; padding-top: 0.02in; }
  .compact-layout .mixv.compact-line { font-size: 5.8pt; line-height: 1.02; overflow-wrap: anywhere; }
  .k { display: block; font-size: 7pt; font-weight: 700; color: #444; text-transform: uppercase; letter-spacing: 0.03em; }
  .v { display: block; font-size: 9pt; font-weight: 700; line-height: 1.05; overflow-wrap: anywhere; }
  .k-inline { flex: 0 0 auto; font-size: 6pt; font-weight: 800; color: #444; text-transform: uppercase; letter-spacing: 0.03em; }
  .v-inline { flex: 1 1 auto; min-width: 0; font-size: 6.9pt; font-weight: 700; line-height: 1.03; overflow-wrap: anywhere; }
  .compact-layout .k { font-size: 5.8pt; }
  .compact-layout .v { font-size: 6.9pt; line-height: 1.03; }
  .footer { margin-top: auto; display: flex; justify-content: space-between; align-items: end; border-top: 1px dashed #333; padding-top: 0.05in; }
  .big { font-size: 18pt; font-weight: 900; line-height: 1; }
  .small { font-size: 8pt; font-weight: 700; }
  .compact-layout .footer { margin-top: 0.03in; padding-top: 0.02in; }
  .compact-layout .big { font-size: 12pt; }
  .compact-layout .small { font-size: 6.5pt; }
  .compact-layout .big.weight { font-size: 10pt; }
</style></head><body>
<div class="label ${isCompactLabel ? "compact-layout" : "standard-layout"}">
  <div class="left">
    <div class="title">${esc(pallet.numeroPallet || "—")}</div>
    ${calibre ? `<div style="margin-top:0.02in"><span class="calibre-pill">CAL ${esc(calibre)}</span></div>` : ""}
    <div class="badge-row">
      ${clasificacion ? `<span class="badge">${esc(clasificacion)}</span>` : ""}
      ${plu ? `<span class="badge-soft">PLU ${esc(plu)}</span>` : ""}
    </div>

    <div class="grid">${infoHtml}</div>

    ${detailHtml}

    <div class="footer">
      <div>
        <div class="small">CAJAS</div>
        <div class="big">${esc(pallet.totalCajas || 0)}</div>
      </div>
      ${pesoNeto > 0 ? `<div style="text-align:right"><div class="small">PESO NETO</div><div class="big weight">${esc(pesoNeto.toFixed(2))} kg</div></div>` : ""}
    </div>
  </div>

  <div class="right">
    ${printContent.querySelector(".qr-container").innerHTML}
  </div>
</div>
</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden'
      >
        <div className='flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700'>
          <h3 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <QrCode className='w-5 h-5 text-cyan-600' />
            Etiqueta Pallet {labelFormat}
          </h3>
          <button
            onClick={onClose}
            className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Preview */}
        <div className='p-6' ref={printRef}>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
            <div>
              <p className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
                Formato de etiqueta
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                Elige 4x3 o 4x2 antes de imprimir.
              </p>
            </div>
            <div className='inline-flex rounded-xl border border-gray-200 bg-gray-100 p-1 dark:border-gray-700 dark:bg-gray-900'>
              {[
                { id: "4x3", label: "4 x 3" },
                { id: "4x2", label: "4 x 2" },
              ].map((option) => {
                const active = labelFormat === option.id;

                return (
                  <button
                    key={option.id}
                    type='button'
                    onClick={() => setLabelFormat(option.id)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-cyan-600 text-white shadow-sm"
                        : "text-gray-600 hover:bg-white dark:text-gray-300 dark:hover:bg-gray-800"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-6 rounded-xl border-gray-900 dark:border-gray-100 ${
              isCompactLabel
                ? "lg:grid-cols-[1fr_220px] border p-3"
                : "lg:grid-cols-[1fr_280px] border-2 p-4"
            }`}
          >
            <div className='min-w-0'>
              <p
                className={`font-black font-mono tracking-wide text-gray-900 dark:text-white ${
                  isCompactLabel ? "text-2xl" : "text-3xl"
                }`}
              >
                {pallet.numeroPallet || "—"}
              </p>
              {calibre && (
                <div className='mt-1'>
                  <span className='inline-flex items-center rounded-full border border-slate-800 px-3 py-1 text-base font-black text-slate-900 dark:border-slate-200 dark:text-white'>
                    CAL {calibre}
                  </span>
                </div>
              )}
              <div
                className={`flex flex-wrap gap-2 ${isCompactLabel ? "mt-1.5" : "mt-2"}`}
              >
                {clasificacion && (
                  <span
                    className={`rounded-full border border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold ${
                      isCompactLabel
                        ? "px-2 py-0.5 text-[11px]"
                        : "px-3 py-1 text-xs"
                    }`}
                  >
                    {clasificacion}
                  </span>
                )}
                {plu && (
                  <span
                    className={`rounded-full border border-gray-500 text-gray-700 dark:text-gray-200 font-bold ${
                      isCompactLabel
                        ? "px-2 py-0.5 text-[11px]"
                        : "px-3 py-1 text-xs"
                    }`}
                  >
                    PLU {plu}
                  </span>
                )}
              </div>

              <div
                className={`grid text-sm ${
                  isCompactLabel
                    ? "grid-cols-1 mt-2 gap-x-2 gap-y-1"
                    : "grid-cols-2 mt-4 gap-x-4 gap-y-2"
                }`}
              >
                {(isCompactLabel ? compactInfoItems : infoItems).map((item) => (
                  <div key={item.key}>
                    <p
                      className={`uppercase tracking-wide text-gray-500 dark:text-gray-400 ${
                        isCompactLabel ? "text-[10px]" : "text-[11px]"
                      }`}
                    >
                      {item.label}
                    </p>
                    <p
                      className={`font-semibold text-gray-900 dark:text-white wrap-break-word ${
                        isCompactLabel
                          ? "text-xs leading-tight"
                          : "leading-tight"
                      }`}
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {folioCajasDetalle.length > 0 && (
                <div
                  className={`border-t border-dashed border-gray-300 dark:border-gray-600 ${
                    isCompactLabel ? "mt-2 pt-1.5" : "mt-3 pt-2"
                  }`}
                >
                  <p
                    className={`uppercase tracking-wide text-gray-500 dark:text-gray-400 ${
                      isCompactLabel ? "text-[10px]" : "text-[11px]"
                    }`}
                  >
                    Detalle por folio
                  </p>
                  {isCompactLabel ? (
                    <p className='mt-0.5 text-[11px] leading-tight font-semibold text-gray-900 dark:text-white wrap-break-word'>
                      {folioCajasDetalle
                        .map(
                          (item) =>
                            `${item.folio}: ${item.cajas.toLocaleString("es-MX")} cajas`,
                        )
                        .join(" | ")}
                    </p>
                  ) : (
                    <div className='mt-1 space-y-0.5'>
                      {folioCajasDetalle.map((item) => (
                        <p
                          key={`${item.folio}-${item.cajas}`}
                          className='text-sm font-semibold text-gray-900 dark:text-white wrap-break-word leading-tight'
                        >
                          {item.folio}: {item.cajas.toLocaleString("es-MX")}{" "}
                          cajas
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div
                className={`border-t border-dashed border-gray-300 dark:border-gray-600 flex items-end justify-between ${
                  isCompactLabel ? "mt-3 pt-2" : "mt-4 pt-3"
                }`}
              >
                <div>
                  <p
                    className={`uppercase tracking-wide text-gray-500 dark:text-gray-400 ${
                      isCompactLabel ? "text-[10px]" : "text-[11px]"
                    }`}
                  >
                    Cajas
                  </p>
                  <p
                    className={`font-black text-gray-900 dark:text-white leading-none ${
                      isCompactLabel ? "text-3xl" : "text-4xl"
                    }`}
                  >
                    {pallet.totalCajas || 0}
                  </p>
                </div>
                {pesoNeto > 0 && (
                  <div className='text-right'>
                    <p
                      className={`uppercase tracking-wide text-gray-500 dark:text-gray-400 ${
                        isCompactLabel ? "text-[10px]" : "text-[11px]"
                      }`}
                    >
                      Peso Neto
                    </p>
                    <p
                      className={`font-black text-gray-900 dark:text-white leading-none ${
                        isCompactLabel ? "text-lg" : "text-2xl"
                      }`}
                    >
                      {pesoNeto.toFixed(2)} kg
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div
              className={`flex items-center justify-center border border-gray-800 dark:border-gray-300 rounded-lg ${
                isCompactLabel ? "p-2" : "p-3"
              }`}
            >
              <div className='qr-container'>
                <QRCodeSVG
                  value={qrValue}
                  size={qrSize}
                  level='M'
                  includeMargin={false}
                />
              </div>
            </div>
          </div>
        </div>

        <div className='flex gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            className='flex-1 px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
          >
            Cerrar
          </button>
          <button
            onClick={handlePrint}
            className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors font-medium'
          >
            <Printer className='w-4 h-4' />
            Imprimir
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const PesoBasculaModal = ({
  isOpen,
  pallet,
  mode,
  value,
  onChange,
  onClose,
  onConfirm,
  loading,
}) => {
  if (!isOpen) return null;

  const isUpdateMode = mode === "actualizar";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isUpdateMode ? "Actualizar Peso Bascula" : "Ingresar a Cuarto Frio"
      }
      size='sm'
    >
      <div className='space-y-4'>
        <p className='text-sm text-gray-600 dark:text-gray-300'>
          {isUpdateMode
            ? "Captura o corrige el peso bascula del pallet"
            : "Captura el peso bascula para el pallet"}
          <span className='font-semibold text-gray-900 dark:text-white'>
            {` ${pallet?.numeroPallet || ""}`}
          </span>
          .
        </p>

        <div>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
            Peso bascula (kg) <span className='text-red-500'>*</span>
          </label>
          <input
            type='number'
            min='0.01'
            step='0.01'
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-cyan-500'
            placeholder='Ej: 985.40'
            autoFocus
          />
        </div>

        <div className='flex justify-end gap-3 pt-2'>
          <button
            onClick={onClose}
            className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors'
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className='px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors disabled:opacity-60'
            disabled={loading}
          >
            {loading ? "Guardando..." : isUpdateMode ? "Guardar" : "Ingresar"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export function ProduccionEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    producciones,
    procesosEnProceso,
    recetasEmpaque,
    loading,
    fetchRecipeDetail,
    fetchNextPalletNumber,
    fetchNextColaNumber,
    fetchColaPallets,
    createProduccion,
    updateProduccion,
    updateProduccionDetalle,
    deleteProduccionDetalle,
    deleteProduccion,
    toggleCuartoFrio,
    toggleCuartoFrioMasivo,
    actualizarPesoBascula,
    completarCola,
    mixtearColas,
    revertirMixteo,
    revertirMixteoCola,
  } = useProduccionEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
    temporadaActiva?.cultivo?.id,
  );
  const { submodule } = useWorkspace();
  const { confirmDelete, confirmWarning } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [cfSearch, setCfSearch] = useState("");
  const [produccionFilters, setProduccionFilters] = useState({
    productor: "",
    lote: "",
    variedad: "",
    presentacion: "",
    fechaDesde: "",
    fechaHasta: "",
  });
  const [modalKey, setModalKey] = useState(0);
  const [activeTab, setActiveTab] = useState("produccion");
  const [selectedPallets, setSelectedPallets] = useState([]);
  const [cfFilter, setCfFilter] = useState("all"); // all | in | out
  const [completarColaPallet, setCompletarColaPallet] = useState(null);
  const [colaFilter, setColaFilter] = useState("all"); // all | pallets | colas
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [expandedCFRows, setExpandedCFRows] = useState(new Set());
  const [collapsedDays, setCollapsedDays] = useState({});
  const [expandedPalletDetails, setExpandedPalletDetails] = useState({});
  const [pesoBasculaModalPallet, setPesoBasculaModalPallet] = useState(null);
  const [pesoBasculaModalMode, setPesoBasculaModalMode] = useState("ingresar");
  const [pesoBasculaInput, setPesoBasculaInput] = useState("");
  const [guardandoBascula, setGuardandoBascula] = useState(false);
  const [mixtearModalOpen, setMixtearModalOpen] = useState(false);
  const [mixtearDraft, setMixtearDraft] = useState([]);
  const [mixteandoColas, setMixteandoColas] = useState(false);
  const [mixtearError, setMixtearError] = useState("");
  const [mixtearNumeroPallet, setMixtearNumeroPallet] = useState("");
  const [mixtearNumeroPalletSugerido, setMixtearNumeroPalletSugerido] =
    useState("");
  const [revertirMixteoModalOpen, setRevertirMixteoModalOpen] = useState(false);
  const [revertirMixteoPallet, setRevertirMixteoPallet] = useState(null);
  const [revirtiendoMixteoCola, setRevirtiendoMixteoCola] = useState(false);

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  const togglePalletDetails = (palletId) => {
    setExpandedPalletDetails((prev) => ({
      ...prev,
      [palletId]: !prev[palletId],
    }));
  };

  const handleCreate = () => {
    setSelected(null);
    setCompletarColaPallet(null);
    setModalKey((k) => k + 1);
    setModalOpen(true);
  };
  const handleEdit = (p) => {
    if (String(p?.status || "").toLowerCase() === "embarcado") {
      alert.error("No se puede editar un pallet que ya está embarcado");
      return;
    }
    setSelected(p);
    setCompletarColaPallet(null);
    setModalOpen(true);
  };
  const handleDelete = (p) => {
    const folio = p.proceso?.folioProceso || p.folioProduccion;
    const label = p._isVirtualDetail
      ? `registro de cola en producción ${folio}`
      : `Producción ${folio}`;
    confirmDelete(label, async () => {
      if (p._isVirtualDetail) {
        if (!p._detalleId) {
          alert.error(
            "No se pudo identificar el registro específico a eliminar",
          );
          return;
        }

        await deleteProduccionDetalle(p.id, p._detalleId);
        alert.success("Registro de cola eliminado");
        return;
      }

      await deleteProduccion(p.id);
      alert.success("Producción eliminada");
    });
  };
  const handleSave = async (data) => {
    if (selected) {
      if (String(selected?.status || "").toLowerCase() === "embarcado") {
        alert.error("No se puede editar un pallet que ya está embarcado");
        return;
      }

      // Si es un registro virtual detail, actualizar el detalle específico
      if (selected._isVirtualDetail && selected._detalleId) {
        await updateProduccionDetalle(selected.id, selected._detalleId, data);

        const parentUpdates = {};
        if (data.numeroPallet && data.numeroPallet !== selected.numeroPallet) {
          parentUpdates.numeroPallet = data.numeroPallet;
        }
        if (
          Object.prototype.hasOwnProperty.call(data, "loteProductoTerminado") &&
          data.loteProductoTerminado !== selected.loteProductoTerminado
        ) {
          parentUpdates.loteProductoTerminado = data.loteProductoTerminado;
        }

        if (Object.keys(parentUpdates).length > 0) {
          await updateProduccion(selected.id, parentUpdates);
        }
      } else {
        await updateProduccion(selected.id, data);
      }
      alert.success("Producción actualizada");
    } else {
      await createProduccion(data);
      alert.success("Producción registrada");
    }
    setModalOpen(false);
  };

  const handleCompletarCola = async (id, formData) => {
    try {
      await completarCola(id, formData);
      alert.success("Entrada agregada a la cola");
      setModalOpen(false);
      setCompletarColaPallet(null);
    } catch (err) {
      alert.error(err.message || "Error al completar cola");
      throw err;
    }
  };

  const handleOpenCompletarCola = (p) => {
    setSelected(null);
    setCompletarColaPallet(p);
    setModalKey((k) => k + 1);
    setModalOpen(true);
  };

  const toggleRowExpand = (id) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleCFRowExpand = (id) => {
    setExpandedCFRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const normalizeOptionValue = useCallback(
    (value) => normalizeText(value || ""),
    [],
  );

  const getRowProductor = useCallback((row) => {
    if (row?.proceso?.productor) {
      return `${row.proceso.productor.nombre || ""} ${row.proceso.productor.apellido || ""}`.trim();
    }
    return "";
  }, []);

  const getRowLoteEmpaque = useCallback((row) => {
    return (
      row?.proceso?.recepcion?.loteProductoTerminado ||
      row?.proceso?.recepcion?.lote_producto_terminado ||
      row?.recepcion?.loteProductoTerminado ||
      row?.recepcion?.lote_producto_terminado ||
      ""
    );
  }, []);

  const getRowVariedad = useCallback((row) => {
    return getProduccionVariedad(row) || "";
  }, []);

  const getRowPresentacion = useCallback((row) => {
    return row?.presentacion || row?.tipoEmpaque || row?.marca || "";
  }, []);

  const hasActiveProduccionFilters = useMemo(
    () =>
      Boolean(search) ||
      Boolean(produccionFilters.productor) ||
      Boolean(produccionFilters.lote) ||
      Boolean(produccionFilters.variedad) ||
      Boolean(produccionFilters.presentacion) ||
      Boolean(produccionFilters.fechaDesde) ||
      Boolean(produccionFilters.fechaHasta),
    [search, produccionFilters],
  );

  const clearProduccionFilters = useCallback(() => {
    setSearch("");
    setProduccionFilters({
      productor: "",
      lote: "",
      variedad: "",
      presentacion: "",
      fechaDesde: "",
      fechaHasta: "",
    });
  }, []);

  const searchFilteredProducciones = producciones;

  const produccionRowsBase = useMemo(() => {
    const rows = [];

    const pushRow = (dateKey, row) => {
      rows.push({ dateKey: dateKey || "sin-fecha", row });
    };

    searchFilteredProducciones.forEach((p) => {
      const detalles = Array.isArray(p.detalles) ? p.detalles : [];
      const baseDate = getProduccionEffectiveDate(p) || "sin-fecha";

      if (detalles.length > 0) {
        const totalCajasPallet = parseInt(p.totalCajas, 10) || 0;
        const totalPesoPallet = parseFloat(p.pesoNetoKg) || 0;
        const totalCajasDetalles = detalles.reduce(
          (acc, d) => acc + (parseInt(d.totalCajas, 10) || 0),
          0,
        );
        const totalPesoDetalles = detalles.reduce(
          (acc, d) => acc + (parseFloat(d.pesoNetoKg) || 0),
          0,
        );

        const baseCajas = Math.max(totalCajasPallet - totalCajasDetalles, 0);
        const basePeso = Math.max(totalPesoPallet - totalPesoDetalles, 0);
        const hasBaseRegistro = baseCajas > 0 || basePeso > 0;
        const totalRegistros = detalles.length + (hasBaseRegistro ? 1 : 0);

        if (hasBaseRegistro) {
          pushRow(baseDate, {
            ...p,
            _virtualKey: `${p.id}_base`,
            _isVirtualBase: true,
            _palletTotalCajas: totalCajasPallet,
            _palletPesoNetoKg: totalPesoPallet,
            _hasMultipleRegistros: totalRegistros > 1,
            _totalEntradas: totalRegistros,
            variedad:
              p.variedad ||
              p.proceso?.etapa?.variedad ||
              p.proceso?.recepcion?.variedad ||
              p.proceso?.recepcion?.salidaCampo?.variedad ||
              null,
            etiqueta:
              p.etiqueta ||
              p.recipe?.outputProduct?.brand?.name ||
              p.marca ||
              "",
            recipeId: p.recipeId || p.recipe?.id || "",
            totalCajas: baseCajas,
            pesoNetoKg: basePeso,
          });
        }

        detalles.forEach((d, idx) => {
          const dateKey =
            toIsoDay(d.fechaProduccion || d.createdAt) || baseDate;
          const loteProductoTerminadoDetalle =
            d.loteProductoTerminado ||
            d.lote_producto_terminado ||
            p.loteProductoTerminado ||
            p.lote_producto_terminado ||
            d.proceso?.recepcion?.loteProductoTerminado ||
            d.proceso?.recepcion?.lote_producto_terminado ||
            p.proceso?.recepcion?.loteProductoTerminado ||
            p.proceso?.recepcion?.lote_producto_terminado ||
            "";

          pushRow(dateKey, {
            ...p,
            _virtualKey: `${p.id}_${idx}`,
            _isVirtualDetail: true,
            _palletTotalCajas: totalCajasPallet,
            _palletPesoNetoKg: totalPesoPallet,
            _detalleId: d.id,
            _hasMultipleRegistros: totalRegistros > 1,
            _totalEntradas: totalRegistros,
            tipoEmpaque: d.tipoEmpaque || d.tipo_empaque || p.tipoEmpaque || "",
            marca: d.marca || p.marca || "",
            presentacion: d.presentacion || p.presentacion || "",
            variedad:
              d.proceso?.etapa?.variedad ||
              d.proceso?.recepcion?.variedad ||
              d.proceso?.recepcion?.salidaCampo?.variedad ||
              p.variedad ||
              null,
            etiqueta:
              getProduccionEtiqueta(d) || getProduccionEtiqueta(p) || "",
            calibre: d.calibre || p.calibre || "",
            loteProductoTerminado: loteProductoTerminadoDetalle,
            totalCajas: d.totalCajas,
            pesoNetoKg: d.pesoNetoKg,
            proceso: d.proceso || p.proceso,
            procesoId:
              d.procesoId || d.proceso_id || p.procesoId || p.proceso?.id || "",
            recipe: d.recipe || p.recipe,
            recipeId:
              d.recipeId ||
              d.recipe_id ||
              d.recipe?.id ||
              p.recipeId ||
              p.recipe?.id ||
              "",
          });
        });
      } else {
        pushRow(baseDate, p);
      }
    });

    return rows;
  }, [searchFilteredProducciones]);

  const produccionFilterOptions = useMemo(() => {
    const productores = new Set();
    const lotes = new Set();
    const variedades = new Set();
    const presentaciones = new Set();

    produccionRowsBase.forEach(({ row }) => {
      const productor = getRowProductor(row);
      const lote = getRowLoteEmpaque(row);
      const variedad = getRowVariedad(row);
      const presentacion = getRowPresentacion(row);

      if (String(productor).trim()) productores.add(String(productor).trim());
      if (String(lote).trim()) lotes.add(String(lote).trim());
      if (String(variedad).trim()) variedades.add(String(variedad).trim());
      if (String(presentacion).trim())
        presentaciones.add(String(presentacion).trim());
    });

    const sortText = (a, b) =>
      String(a).localeCompare(String(b), "es", { sensitivity: "base" });

    return {
      productores: Array.from(productores).sort(sortText),
      lotes: Array.from(lotes).sort(sortText),
      variedades: Array.from(variedades).sort(sortText),
      presentaciones: Array.from(presentaciones).sort(sortText),
    };
  }, [
    produccionRowsBase,
    getRowProductor,
    getRowLoteEmpaque,
    getRowVariedad,
    getRowPresentacion,
  ]);

  const produccionRowsFiltered = useMemo(() => {
    return produccionRowsBase.filter(({ dateKey, row }) => {
      const term = normalizeText(search);
      const productor = getRowProductor(row);
      const lote = getRowLoteEmpaque(row);
      const variedad = getRowVariedad(row);
      const presentacion = getRowPresentacion(row);
      const folio = row?.proceso?.folioProceso || row?.folioProduccion || "";
      const pallet = row?.numeroPallet || "";
      const etiqueta = row?.etiqueta || "";
      const receta = getProduccionReceta(row) || "";
      const calibre = row?.calibre || "";
      const marca = getProduccionMarcaSinDetalles(row) || row?.marca || "";
      const plu = getProduccionPlu(row) || "";
      const loteProductoTerminado =
        getProduccionLoteProductoTerminado(row) || "";

      if (
        term &&
        ![
          folio,
          productor,
          pallet,
          presentacion,
          etiqueta,
          receta,
          calibre,
          marca,
          plu,
          loteProductoTerminado,
          lote,
          variedad,
        ].some((value) => normalizeText(value).includes(term))
      ) {
        return false;
      }

      if (
        produccionFilters.productor &&
        normalizeOptionValue(productor) !==
          normalizeOptionValue(produccionFilters.productor)
      ) {
        return false;
      }

      if (
        produccionFilters.lote &&
        normalizeOptionValue(lote) !==
          normalizeOptionValue(produccionFilters.lote)
      ) {
        return false;
      }

      if (
        produccionFilters.variedad &&
        normalizeOptionValue(variedad) !==
          normalizeOptionValue(produccionFilters.variedad)
      ) {
        return false;
      }

      if (
        produccionFilters.presentacion &&
        normalizeOptionValue(presentacion) !==
          normalizeOptionValue(produccionFilters.presentacion)
      ) {
        return false;
      }

      if (
        produccionFilters.fechaDesde &&
        (!dateKey ||
          dateKey === "sin-fecha" ||
          dateKey < produccionFilters.fechaDesde)
      ) {
        return false;
      }

      if (
        produccionFilters.fechaHasta &&
        (!dateKey ||
          dateKey === "sin-fecha" ||
          dateKey > produccionFilters.fechaHasta)
      ) {
        return false;
      }

      return true;
    });
  }, [
    produccionRowsBase,
    produccionFilters,
    getRowProductor,
    getRowLoteEmpaque,
    getRowVariedad,
    getRowPresentacion,
    normalizeOptionValue,
  ]);

  // Contar pallets únicos por ID (excluir colas, contar cada pallet solo una vez aunque tenga múltiples detalles)
  const palletsPrincipales = useMemo(() => {
    return countUniquePallets(
      produccionRowsFiltered.map(({ row }) => row),
      (p) => !p.isCola,
    );
  }, [produccionRowsFiltered]);

  const totalColas = useMemo(() => {
    return countUniquePallets(
      produccionRowsFiltered.map(({ row }) => row),
      (p) => p.isCola,
    );
  }, [produccionRowsFiltered]);

  const totalCajas = useMemo(() => {
    if (hasActiveProduccionFilters) {
      return produccionRowsFiltered.reduce(
        (a, { row }) => a + (parseInt(row.totalCajas, 10) || 0),
        0,
      );
    }

    const palletTotals = new Map();
    produccionRowsFiltered.forEach(({ row }) => {
      const key = row?.id ?? row?._virtualKey;
      if (!key || palletTotals.has(key)) return;
      const canonical = parseInt(
        row?._palletTotalCajas ?? row?.totalCajas ?? 0,
        10,
      );
      palletTotals.set(key, Number.isFinite(canonical) ? canonical : 0);
    });

    return Array.from(palletTotals.values()).reduce((a, v) => a + v, 0);
  }, [produccionRowsFiltered, hasActiveProduccionFilters]);

  const totalPeso = useMemo(() => {
    if (hasActiveProduccionFilters) {
      return produccionRowsFiltered.reduce(
        (a, { row }) => a + getPesoVisibleProduccion(row),
        0,
      );
    }

    const palletTotals = new Map();
    produccionRowsFiltered.forEach(({ row }) => {
      const key = row?.id ?? row?._virtualKey;
      if (!key || palletTotals.has(key)) return;
      const canonical = getPesoVisibleProduccion(row, true);
      palletTotals.set(key, Number.isFinite(canonical) ? canonical : 0);
    });

    return Array.from(palletTotals.values()).reduce((a, v) => a + v, 0);
  }, [produccionRowsFiltered, hasActiveProduccionFilters]);

  const groupedByDay = useMemo(() => {
    const groups = {};

    produccionRowsFiltered.forEach(({ dateKey, row }) => {
      (groups[dateKey || "sin-fecha"] ||= []).push(row);
    });

    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [produccionRowsFiltered]);

  const formatDiaGrupo = (key) => {
    if (key === "sin-fecha") return "Sin fecha";
    const [y, m, d] = key.split("-");
    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ];
    const meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    const date = new Date(+y, +m - 1, +d);
    return `${dias[date.getDay()]} ${+d} ${meses[+m - 1]} ${y}`;
  };

  // Cuarto Frío: pallets no embarcados (empacado o en_almacen)
  const cuartoFrio = useMemo(() => {
    return producciones.filter((p) => p.status !== "embarcado");
  }, [producciones]);

  const isEnCuartoFrio = useCallback((value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value === 1;
    const normalized = String(value || "")
      .trim()
      .toLowerCase();
    return (
      normalized === "1" ||
      normalized === "true" ||
      normalized === "si" ||
      normalized === "sí"
    );
  }, []);

  const cuartoFrioFiltered = cuartoFrio.filter((p) => {
    const inColdRoom = isEnCuartoFrio(p.enCuartoFrio ?? p.en_cuarto_frio);

    // Filtro por estado cuarto frío
    if (cfFilter === "in" && !inColdRoom) return false;
    if (cfFilter === "out" && inColdRoom) return false;

    // Filtro por tipo (pallet/cola)
    if (colaFilter === "pallets" && p.isCola) return false;
    if (colaFilter === "colas" && !p.isCola) return false;

    const term = String(cfSearch || "")
      .trim()
      .toLowerCase();
    if (!term) return true;
    const folio = p.proceso?.folioProceso || p.folioProduccion || "";
    const productor = p.proceso?.productor
      ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`
      : "";
    const variedad = getProduccionVariedad(p) || "";
    const receta = getProduccionReceta(p) || "";
    const calibre =
      p.calibre || p.detalles?.find((d) => d?.calibre)?.calibre || "";
    const presentacion = p.presentacion || p.tipoEmpaque || "";
    const marca = getProduccionMarcaSinDetalles(p) || p.marca || "";
    return (
      folio.toLowerCase().includes(term) ||
      productor.toLowerCase().includes(term) ||
      String(p.numeroPallet || "")
        .toLowerCase()
        .includes(term) ||
      variedad.toLowerCase().includes(term) ||
      receta.toLowerCase().includes(term) ||
      calibre.toLowerCase().includes(term) ||
      presentacion.toLowerCase().includes(term) ||
      marca.toLowerCase().includes(term)
    );
  });

  const cuartoFrioCompletosPorPresentacionPallet = useMemo(() => {
    const grouped = new Map();

    cuartoFrioFiltered.forEach((p) => {
      if (p.isCola) return;
      const inColdRoom = isEnCuartoFrio(p.enCuartoFrio ?? p.en_cuarto_frio);
      if (!inColdRoom) return;

      const calibre =
        String(
          p.calibre || p.detalles?.find((d) => d?.calibre)?.calibre || "—",
        ).trim() || "—";
      const presentacionPallet =
        String(getProduccionReceta(p) || "—").trim() || "—";
      const variedad = String(getProduccionVariedad(p) || "—").trim() || "—";
      const marca =
        String(getProduccionMarcaSinDetalles(p) || p.marca || "—").trim() ||
        "—";
      const cajas = parseInt(p.totalCajas, 10) || 0;
      const key = `${calibre}__${presentacionPallet}__${variedad}__${marca}`;
      const current = grouped.get(key) || {
        calibre,
        presentacionPallet,
        variedad,
        marca,
        pallets: 0,
        cajas: 0,
      };
      current.pallets += 1;
      current.cajas += cajas;
      grouped.set(key, current);
    });

    return Array.from(grouped.values()).sort(
      (a, b) =>
        b.pallets - a.pallets ||
        b.cajas - a.cajas ||
        a.calibre.localeCompare(b.calibre) ||
        a.presentacionPallet.localeCompare(b.presentacionPallet) ||
        a.variedad.localeCompare(b.variedad) ||
        a.marca.localeCompare(b.marca),
    );
  }, [cuartoFrioFiltered, isEnCuartoFrio]);

  const cuartoFrioCajas = cuartoFrio.reduce(
    (a, p) => a + (parseInt(p.totalCajas) || 0),
    0,
  );

  const cuartoFrioPallets = useMemo(
    () => countUniquePallets(cuartoFrio, (p) => !p.isCola),
    [cuartoFrio],
  );
  const cuartoFrioEnFrio = useMemo(
    () =>
      countUniquePallets(cuartoFrio, (p) =>
        isEnCuartoFrio(p.enCuartoFrio ?? p.en_cuarto_frio),
      ),
    [cuartoFrio, isEnCuartoFrio],
  );
  const cuartoFrioFuera = useMemo(
    () =>
      countUniquePallets(
        cuartoFrio,
        (p) => !isEnCuartoFrio(p.enCuartoFrio ?? p.en_cuarto_frio),
      ),
    [cuartoFrio, isEnCuartoFrio],
  );
  const cuartoFrioColas = useMemo(
    () => countUniquePallets(cuartoFrio, (p) => p.isCola),
    [cuartoFrio],
  );

  const handleToggleCF = async (pallet) => {
    if (!pallet.enCuartoFrio) {
      setPesoBasculaModalMode("ingresar");
      setPesoBasculaModalPallet(pallet);
      setPesoBasculaInput(
        pallet.pesoBasculaKg ? String(pallet.pesoBasculaKg) : "",
      );
      return;
    }

    try {
      const res = await toggleCuartoFrio(pallet.id);
      alert.success(res.message || "Estado actualizado");
    } catch (err) {
      alert.error(err.message || "Error al cambiar estado");
    }
  };

  const sourceColasRevertibles = useMemo(() => {
    if (!revertirMixteoPallet) return [];

    const structure = extractMixtureStructure(
      revertirMixteoPallet.observaciones,
    );
    if (
      Array.isArray(structure?.source_colas) &&
      structure.source_colas.length
    ) {
      return structure.source_colas
        .map((cola) => ({
          id: parseInt(cola?.id, 10),
          numeroPallet: cola?.numero_pallet || `COLA-${cola?.id || "?"}`,
          cajas: parseInt(cola?.cajas, 10) || 0,
          pesoNetoKg: parseFloat(cola?.peso_neto_kg) || 0,
        }))
        .filter((cola) => Number.isInteger(cola.id) && cola.id > 0);
    }

    const fallback = new Map();
    (revertirMixteoPallet.detalles || []).forEach((detalle) => {
      const sourceId = extractMixSourceColaIdFromObservaciones(
        detalle?.observaciones,
      );
      if (!sourceId) return;
      const prev = fallback.get(sourceId) || {
        id: sourceId,
        numeroPallet: `COLA-${String(sourceId).padStart(4, "0")}`,
        cajas: 0,
        pesoNetoKg: 0,
      };
      prev.cajas +=
        parseInt(detalle?.totalCajas || detalle?.total_cajas || 0, 10) || 0;
      prev.pesoNetoKg +=
        parseFloat(detalle?.pesoNetoKg || detalle?.peso_neto_kg || 0) || 0;
      fallback.set(sourceId, prev);
    });

    const fallbackList = Array.from(fallback.values());
    if (fallbackList.length > 0) return fallbackList;

    const byProceso = new Map();
    (revertirMixteoPallet.detalles || []).forEach((detalle) => {
      const procesoId = parseInt(
        detalle?.procesoId || detalle?.proceso_id || detalle?.proceso?.id || 0,
        10,
      );
      if (!procesoId) return;
      const prev = byProceso.get(procesoId) || {
        id: null,
        procesoId,
        numeroPallet: `Proceso ${detalle?.proceso?.folioProceso || procesoId}`,
        cajas: 0,
        pesoNetoKg: 0,
      };
      prev.cajas +=
        parseInt(detalle?.totalCajas || detalle?.total_cajas || 0, 10) || 0;
      prev.pesoNetoKg +=
        parseFloat(detalle?.pesoNetoKg || detalle?.peso_neto_kg || 0) || 0;
      byProceso.set(procesoId, prev);
    });

    const byProcesoList = Array.from(byProceso.values());
    if (byProcesoList.length > 0) return byProcesoList;

    const legacyNumeros = extractLegacyMixSourceNumeroPallets(
      revertirMixteoPallet.observaciones,
    );

    return legacyNumeros.map((numeroPallet) => ({
      id: null,
      numeroPallet,
      cajas: 0,
      pesoNetoKg: 0,
    }));
  }, [revertirMixteoPallet]);

  const handleOpenRevertirMixteo = (pallet) => {
    setRevertirMixteoPallet(pallet);
    setRevertirMixteoModalOpen(true);
  };

  const handleRevertirMixteo = (pallet) => {
    confirmWarning(
      "Deshacer mixteo",
      `¿Revertir el pallet mixto "${pallet.numeroPallet}" y reconstruir sus colas origen?`,
      async () => {
        try {
          const res = await revertirMixteo(pallet.id);
          alert.success(res.message || "Mixteo revertido exitosamente");
          setRevertirMixteoModalOpen(false);
          setRevertirMixteoPallet(null);
        } catch (err) {
          alert.error(err.message || "Error al revertir mixteo");
        }
      },
    );
  };

  const handleRevertirMixteoCola = (sourceCola) => {
    if (!revertirMixteoPallet?.id) return;

    confirmWarning(
      "Quitar cola del mixteo",
      `¿Regresar la cola "${sourceCola.numeroPallet}" como cola independiente y quitarla del pallet mixto?`,
      async () => {
        try {
          setRevirtiendoMixteoCola(true);
          const res = await revertirMixteoCola(revertirMixteoPallet.id, {
            sourceColaId: sourceCola.id || undefined,
            sourceColaNumeroPallet: sourceCola.numeroPallet || undefined,
            sourceProcesoId: sourceCola.procesoId || undefined,
          });
          alert.success(res.message || "Cola separada del mixteo");
          setRevertirMixteoModalOpen(false);
          setRevertirMixteoPallet(null);
        } catch (err) {
          alert.error(err.message || "Error al separar cola del mixteo");
        } finally {
          setRevirtiendoMixteoCola(false);
        }
      },
    );
  };

  const handleOpenPesoBascula = (pallet) => {
    setPesoBasculaModalMode("actualizar");
    setPesoBasculaModalPallet(pallet);
    setPesoBasculaInput(
      pallet.pesoBasculaKg ? String(pallet.pesoBasculaKg) : "",
    );
  };

  const handleConfirmIngresoCuartoFrio = async () => {
    const peso = parseFloat(pesoBasculaInput);

    if (!peso || peso <= 0) {
      alert.warning("Captura un peso bascula valido mayor a 0");
      return;
    }

    if (!pesoBasculaModalPallet?.id) {
      return;
    }

    try {
      setGuardandoBascula(true);
      const res = pesoBasculaModalPallet.enCuartoFrio
        ? await actualizarPesoBascula(pesoBasculaModalPallet.id, peso)
        : await toggleCuartoFrio(pesoBasculaModalPallet.id, {
            pesoBasculaKg: peso,
          });

      alert.success(
        res.message ||
          (pesoBasculaModalPallet.enCuartoFrio
            ? "Peso bascula actualizado"
            : "Pallet ingresado a cuarto frio"),
      );
      setPesoBasculaModalPallet(null);
      setPesoBasculaModalMode("ingresar");
      setPesoBasculaInput("");
    } catch (err) {
      alert.error(err.message || "Error al guardar peso bascula");
    } finally {
      setGuardandoBascula(false);
    }
  };

  const handleBulkToggle = async (enCuartoFrio) => {
    if (selectedPallets.length === 0) {
      alert.warning("Selecciona al menos un pallet");
      return;
    }

    if (enCuartoFrio) {
      alert.warning(
        "Para ingresar a cuarto frio se requiere capturar peso bascula por pallet. Usa el ingreso individual.",
      );
      return;
    }

    try {
      const res = await toggleCuartoFrioMasivo(selectedPallets, enCuartoFrio);
      alert.success(res.message || "Pallets actualizados");
      setSelectedPallets([]);
    } catch (err) {
      alert.error(err.message || "Error al actualizar pallets");
    }
  };

  const handleMixtearColas = async () => {
    if (selectedPallets.length < 2) {
      alert.warning("Selecciona al menos 2 colas para mixtear");
      return;
    }

    const seleccionados = cuartoFrio.filter((p) =>
      selectedPallets.includes(p.id),
    );

    if (seleccionados.length < 2) {
      alert.warning(
        "No se encontraron suficientes colas válidas en la selección",
      );
      return;
    }

    const noColas = seleccionados.filter((p) => !p.isCola);
    if (noColas.length > 0) {
      alert.warning("Solo puedes mixtear registros que sean cola");
      return;
    }

    let numeroPalletSugerido = "";
    if (fetchNextPalletNumber && empaqueActivo?.id) {
      const nextData = await fetchNextPalletNumber(empaqueActivo.id);
      numeroPalletSugerido = nextData?.fullPallet || "";
    }

    setMixtearDraft(
      seleccionados.map((p) => ({
        id: p.id,
        numeroPallet: p.numeroPallet,
        disponible: parseInt(p.totalCajas) || 0,
        limiteReceta: parseInt(p.cajasObjetivo) || parseInt(p.totalCajas) || 0,
        cajasTomar: parseInt(p.totalCajas) || 0,
        enCuartoFrio: !!p.enCuartoFrio,
        recipeId: p.recipe?.id || null,
        recipeItems: p.recipe?.items || [],
      })),
    );
    setMixtearNumeroPalletSugerido(numeroPalletSugerido);
    setMixtearNumeroPallet(numeroPalletSugerido);
    setMixtearError("");
    setMixtearModalOpen(true);
  };

  const handleChangeMixtearCajas = (id, value) => {
    setMixtearError("");

    if (value === "") {
      setMixtearDraft((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                cajasTomar: "",
              }
            : item,
        ),
      );
      return;
    }

    const parsed = Number.parseInt(value, 10);
    setMixtearDraft((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              cajasTomar: Number.isFinite(parsed) ? parsed : "",
            }
          : item,
      ),
    );
  };

  const handleConfirmMixtear = async () => {
    if (mixtearDraft.length < 2) {
      setMixtearError("Selecciona al menos 2 colas para mixtear");
      return;
    }

    const mixItems = mixtearDraft.map((item) => ({
      ...item,
      cajasTomarNumero: Number.parseInt(String(item.cajasTomar), 10),
    }));

    const invalidos = mixItems.filter(
      (item) =>
        !Number.isInteger(item.cajasTomarNumero) ||
        item.cajasTomarNumero <= 0 ||
        item.cajasTomarNumero > Math.min(item.disponible, item.limiteReceta),
    );

    if (invalidos.length > 0) {
      setMixtearError(
        "Verifica las cajas a tomar: deben ser mayores a 0 y no exceder el límite de receta/disponible por cola",
      );
      return;
    }

    const totalCajasTomar = mixItems.reduce(
      (acc, item) => acc + item.cajasTomarNumero,
      0,
    );

    // Verificar si todas las colas comparten la misma receta
    const recetasUnicas = mixtearDraft
      .map((item) => item.recipeId)
      .filter(Boolean);
    const compartenReceta =
      recetasUnicas.length > 1
        ? recetasUnicas.every((r) => r === recetasUnicas[0])
        : recetasUnicas.length === 1;

    let limitePalletMixto = 0;

    if (compartenReceta && recetasUnicas.length > 0) {
      // Todas comparten la MISMA receta: buscar el límite de "Caja"
      const primerItem = mixtearDraft[0];

      if (primerItem.recipeItems && Array.isArray(primerItem.recipeItems)) {
        // Buscar por group_key O groupKey (camelCase)
        const cajaItem = primerItem.recipeItems.find(
          (item) => item.group_key === "Caja" || item.groupKey === "Caja",
        );

        if (cajaItem) {
          limitePalletMixto = parseInt(cajaItem.quantity) || 0;
        }
      }
    }

    if (limitePalletMixto === 0) {
      // Fallback: usar el mínimo individual
      const limitesTotales = mixItems
        .map((item) => Math.min(item.disponible, item.limiteReceta))
        .filter((limit) => Number.isFinite(limit) && limit > 0);
      limitePalletMixto =
        limitesTotales.length > 0 ? Math.min(...limitesTotales) : 0;
    }

    if (limitePalletMixto > 0 && totalCajasTomar > limitePalletMixto) {
      setMixtearError(
        `El pallet mixto excede el límite permitido (${limitePalletMixto} cajas)`,
      );
      return;
    }

    try {
      setMixteandoColas(true);
      setMixtearError("");
      const numeroPalletNormalizado = normalizePalletName(mixtearNumeroPallet);

      const res = await mixtearColas(
        mixItems.map((item) => ({
          colaId: item.id,
          cajas: item.cajasTomarNumero,
        })),
        numeroPalletNormalizado || null,
      );
      setSelectedPallets([]);
      setExpandedCFRows(new Set());
      setMixtearModalOpen(false);
      setMixtearDraft([]);
      setMixtearNumeroPallet("");
      setMixtearNumeroPalletSugerido("");
      alert.success(
        res.message ||
          `Pallet mixto creado con ${totalCajasTomar.toLocaleString()} cajas`,
      );
    } catch (err) {
      setMixtearError(err.message || "Error al mixtear colas");
    } finally {
      setMixteandoColas(false);
    }
  };

  const togglePalletSelection = (id) => {
    setSelectedPallets((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAllPallets = () => {
    if (selectedPallets.length === cuartoFrioFiltered.length) {
      setSelectedPallets([]);
    } else {
      setSelectedPallets(cuartoFrioFiltered.map((p) => p.id));
    }
  };

  // --- Export helpers ---
  const buildCFRows = () =>
    cuartoFrioFiltered.flatMap((p) => {
      const detalles = Array.isArray(p.detalles) ? p.detalles : [];
      const baseDate = getProduccionEffectiveDate(p) || "sin-fecha";

      if (detalles.length === 0) {
        return [{ dateKey: baseDate, row: p }];
      }

      const totalCajasPallet = parseInt(p.totalCajas, 10) || 0;
      const totalPesoPallet = parseFloat(p.pesoNetoKg) || 0;
      const totalCajasDetalles = detalles.reduce(
        (acc, d) => acc + (parseInt(d.totalCajas, 10) || 0),
        0,
      );
      const totalPesoDetalles = detalles.reduce(
        (acc, d) => acc + (parseFloat(d.pesoNetoKg) || 0),
        0,
      );
      const baseCajas = Math.max(totalCajasPallet - totalCajasDetalles, 0);
      const basePeso = Math.max(totalPesoPallet - totalPesoDetalles, 0);
      const hasBaseRegistro = baseCajas > 0 || basePeso > 0;

      const rows = [];
      if (hasBaseRegistro) {
        rows.push({
          dateKey: baseDate,
          row: {
            ...p,
            _isVirtualBase: true,
            recipeId: p.recipeId || p.recipe?.id || "",
            totalCajas: baseCajas,
            pesoNetoKg: basePeso,
          },
        });
      }

      detalles.forEach((d, idx) => {
        rows.push({
          dateKey: toIsoDay(d.fechaProduccion || d.createdAt) || baseDate,
          row: {
            ...p,
            _virtualKey: `${p.id}_${idx}`,
            _isVirtualDetail: true,
            _detalleId: d.id,
            numeroEntrada: d.numeroEntrada || d.numero_entrada || "",
            tipoEmpaque: d.tipoEmpaque || d.tipo_empaque || p.tipoEmpaque || "",
            marca: d.marca || p.marca || "",
            presentacion: d.presentacion || p.presentacion || "",
            variedad:
              d.proceso?.etapa?.variedad ||
              d.proceso?.recepcion?.variedad ||
              d.proceso?.recepcion?.salidaCampo?.variedad ||
              p.variedad ||
              null,
            etiqueta:
              getProduccionEtiqueta(d) || getProduccionEtiqueta(p) || "",
            calibre: d.calibre || p.calibre || "",
            loteProductoTerminado:
              d.loteProductoTerminado ||
              d.lote_producto_terminado ||
              p.loteProductoTerminado ||
              p.lote_producto_terminado ||
              d.proceso?.recepcion?.loteProductoTerminado ||
              d.proceso?.recepcion?.lote_producto_terminado ||
              p.proceso?.recepcion?.loteProductoTerminado ||
              p.proceso?.recepcion?.lote_producto_terminado ||
              "",
            totalCajas: d.totalCajas,
            pesoNetoKg: d.pesoNetoKg,
            proceso: d.proceso || p.proceso,
            procesoId:
              d.procesoId || d.proceso_id || p.procesoId || p.proceso?.id || "",
            recipe: d.recipe || p.recipe,
            recipeId:
              d.recipeId ||
              d.recipe_id ||
              d.recipe?.id ||
              p.recipeId ||
              p.recipe?.id ||
              "",
          },
        });
      });

      return rows;
    });

  const exportCSV = () => {
    const rows = buildCFRows().map(({ dateKey, row: p }) => {
      const folio = p.proceso?.folioProceso || p.folioProduccion || "";
      const productor = p.proceso?.productor
        ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`.trim()
        : "";
      const calibre =
        p.calibre || p.detalles?.find((d) => d?.calibre)?.calibre || "";
      const marca = p.marca || "";
      const loteEmpaque =
        p.proceso?.recepcion?.loteProductoTerminado ||
        p.proceso?.recepcion?.lote_producto_terminado ||
        p.recepcion?.loteProductoTerminado ||
        p.recepcion?.lote_producto_terminado ||
        "";

      return {
        Fecha: dateKey === "sin-fecha" ? "" : dateKey,
        Folio: folio,
        Productor: productor,
        Variedad: getProduccionVariedad(p) || "",
        Pallet: p.numeroPallet || "",
        Presentacion: p.presentacion || p.tipoEmpaque || marca || "",
        Receta: getProduccionReceta(p) || "",
        Calibre: calibre,
        Etiqueta: getProduccionEtiqueta(p) || "",
        PLU: getProduccionPlu(p) || "",
        Marca: marca,
        "Lote PT": getProduccionLoteProductoTerminado(p) || "",
        "Lote Empaque": loteEmpaque,
        Cajas: Number(p.totalCajas || 0),
        "Peso Neto (kg)": Number(p.pesoNetoKg || 0),
        "Bascula (kg)": Number(p.pesoBasculaKg || 0),
        Cola: p.isCola ? "Si" : "No",
        Entrada: p._isVirtualDetail
          ? p.numeroEntrada || p._detalleId || ""
          : "",
      };
    });

    const ok = exportRowsToExcel({
      rows,
      fileName: `cuarto_frio_${getTodayLocalISO()}.xlsx`,
      sheetName: "CuartoFrio",
      emptyMessage: "No hay pallets en cuarto frio para exportar",
      alert,
    });

    if (ok) alert.success("Cuarto Frio exportado a Excel");
  };

  const exportProduccionExcel = () => {
    const rows = groupedByDay.flatMap(([dateKey, items]) =>
      items.map((p) => {
        const folio = p.proceso?.folioProceso || p.folioProduccion || "";
        const productor = p.proceso?.productor
          ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`.trim()
          : "";
        const calibre =
          p.calibre || p.detalles?.find((d) => d?.calibre)?.calibre || "";
        const marca = p.marca || "";
        const loteEmpaque =
          p.proceso?.recepcion?.loteProductoTerminado ||
          p.proceso?.recepcion?.lote_producto_terminado ||
          p.recepcion?.loteProductoTerminado ||
          p.recepcion?.lote_producto_terminado ||
          "";

        return {
          Fecha: dateKey === "sin-fecha" ? "" : dateKey,
          Folio: folio,
          Productor: productor,
          Variedad: getProduccionVariedad(p) || "",
          Pallet: p.numeroPallet || "",
          Presentacion: p.presentacion || p.tipoEmpaque || marca || "",
          Receta: getProduccionReceta(p) || "",
          Calibre: calibre,
          Etiqueta: getProduccionEtiqueta(p) || "",
          PLU: getProduccionPlu(p) || "",
          Marca: marca,
          "Lote PT": getProduccionLoteProductoTerminado(p) || "",
          "Lote Empaque": loteEmpaque,
          Cajas: Number(p.totalCajas || 0),
          "Peso Neto (kg)": Number(p.pesoNetoKg || 0),
          "Bascula (kg)": (() => {
            const pb = getPesoBasculaProportional(p);
            return pb != null ? Math.round(pb * 100) / 100 : 0;
          })(),
          Cola: p.isCola ? "Si" : "No",
          Entrada: p._isVirtualDetail
            ? p.numeroEntrada || p._detalleId || ""
            : "",
        };
      }),
    );

    const ok = exportRowsToExcel({
      rows,
      fileName: `produccion_empaque_${getTodayLocalISO()}.xlsx`,
      sheetName: "Produccion",
      emptyMessage: "No hay produccion para exportar",
      alert,
    });

    if (ok) alert.success("Produccion exportada a Excel");
  };

  const exportPDF = () => {
    const rows = buildCFRows();
    const headers = [
      "Pallet",
      "Folio",
      "Variedad",
      "Lote",
      "Empaque",
      "Lote PT",
      "Calibre",
      "Cajas",
      "Peso",
      "Bascula",
      "Fecha",
      "Estado",
      "C.Frío",
    ];
    const printWindow = window.open("", "_blank");
    const totalCJ = rows.reduce((a, r) => a + r.cajas, 0);
    const totalPE = rows.reduce((a, r) => a + r.peso, 0);
    const totalPB = rows.reduce((a, r) => a + r.pesoBascula, 0);
    printWindow.document
      .write(`<!DOCTYPE html><html><head><title>Cuarto Frío</title>
      <style>
        body{font-family:Arial,sans-serif;margin:20px;font-size:11px}
        h2{text-align:center;margin-bottom:4px}
        .meta{text-align:center;color:#666;margin-bottom:12px;font-size:10px}
        table{width:100%;border-collapse:collapse}
        th,td{border:1px solid #ccc;padding:4px 6px;text-align:left}
        th{background:#f3f4f6;font-weight:600}
        td.num{text-align:right}
        tfoot td{font-weight:700;background:#f9fafb}
        .si{color:#059669} .no{color:#dc2626}
        @media print{@page{size:landscape;margin:10mm}}
      </style></head><body>
      <h2>Reporte Cuarto Frío</h2>
      <div class="meta">${new Date().toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })} · ${rows.length} pallets</div>
      <table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>
      ${rows
        .map(
          (r) => `<tr>
        <td>${r.pallet}</td><td>${r.folio}</td><td>${r.variedad}</td><td>${r.lote}</td>
        <td>${r.tipoEmpaque}</td><td>${r.loteProductoTerminado}</td><td>${r.calibre}</td><td class="num">${r.cajas}</td>
        <td class="num">${r.peso.toFixed(1)}</td><td class="num">${r.pesoBascula.toFixed(1)}</td><td>${r.fecha}</td><td>${r.estado}</td>
        <td class="${r.enCuartoFrio === "Sí" ? "si" : "no"}">${r.enCuartoFrio}</td>
      </tr>`,
        )
        .join("")}
      </tbody><tfoot><tr>
        <td colspan="7" style="text-align:right">Totales</td>
        <td class="num">${totalCJ.toLocaleString()}</td>
        <td class="num">${totalPE.toFixed(1)}</td>
        <td class="num">${totalPB.toFixed(1)}</td>
        <td colspan="3"></td>
      </tr></tfoot></table></body></html>`);
    printWindow.document.close();
    printWindow.print();
  };

  const [printingPallet, setPrintingPallet] = useState(null);

  if (!temporadaActiva)
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada
          </p>
        </Card>
      </div>
    );
  if (loading && producciones.length === 0)
    return <LoadingScreen message='Cargando producción...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Package"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Producción"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {palletsPrincipales} pallets · {totalColas} colas ·{" "}
              {totalCajas.toLocaleString()} cajas ·{" "}
              {totalPeso.toLocaleString("es-MX", { minimumFractionDigits: 0 })}{" "}
              kg
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={
              activeTab === "produccion" ? exportProduccionExcel : exportCSV
            }
            disabled={
              activeTab === "produccion"
                ? groupedByDay.length === 0
                : cuartoFrioFiltered.length === 0
            }
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <FileSpreadsheet className='w-4 h-4' /> Exportar Excel
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' /> Nueva Producción
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className='flex gap-1 bg-gray-100 dark:bg-gray-700/50 p-1 rounded-xl'>
        <button
          onClick={() => setActiveTab("produccion")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
            activeTab === "produccion"
              ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <Package className='w-4 h-4' />
          Producción
        </button>
        <button
          onClick={() => setActiveTab("cuartofrio")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
            activeTab === "cuartofrio"
              ? "bg-white dark:bg-gray-800 text-cyan-600 dark:text-cyan-400 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          <Snowflake className='w-4 h-4' />
          Cuarto Frío
          {cuartoFrio.length > 0 && (
            <span className='ml-1 px-1.5 py-0.5 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 rounded-full text-xs font-bold'>
              {cuartoFrio.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === "produccion" ? (
        <Card className='p-4 border border-gray-200 dark:border-gray-700'>
          <div className='flex items-center justify-between gap-3 mb-3'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
              Filtros
            </h3>
            {hasActiveProduccionFilters && (
              <button
                type='button'
                onClick={clearProduccionFilters}
                className='inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
              >
                <X className='w-3.5 h-3.5' /> Limpiar
              </button>
            )}
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'>
            <div className='sm:col-span-2 lg:col-span-3 xl:col-span-4'>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Búsqueda general
              </label>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <input
                  type='text'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Buscar por folio, productor, pallet, tipo empaque...'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Productor
              </label>
              <select
                value={produccionFilters.productor}
                onChange={(e) =>
                  setProduccionFilters((prev) => ({
                    ...prev,
                    productor: e.target.value,
                  }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todos los productores</option>
                {produccionFilterOptions.productores.map((productor) => (
                  <option key={productor} value={productor}>
                    {productor}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Lote
              </label>
              <select
                value={produccionFilters.lote}
                onChange={(e) =>
                  setProduccionFilters((prev) => ({
                    ...prev,
                    lote: e.target.value,
                  }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todos los lotes</option>
                {produccionFilterOptions.lotes.map((lote) => (
                  <option key={lote} value={lote}>
                    {lote}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Variedad
              </label>
              <select
                value={produccionFilters.variedad}
                onChange={(e) =>
                  setProduccionFilters((prev) => ({
                    ...prev,
                    variedad: e.target.value,
                  }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todas las variedades</option>
                {produccionFilterOptions.variedades.map((variedad) => (
                  <option key={variedad} value={variedad}>
                    {variedad}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Presentación
              </label>
              <select
                value={produccionFilters.presentacion}
                onChange={(e) =>
                  setProduccionFilters((prev) => ({
                    ...prev,
                    presentacion: e.target.value,
                  }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todas las presentaciones</option>
                {produccionFilterOptions.presentaciones.map((presentacion) => (
                  <option key={presentacion} value={presentacion}>
                    {presentacion}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Fecha inicio
              </label>
              <div className='relative'>
                <Calendar className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
                <input
                  type='date'
                  value={produccionFilters.fechaDesde}
                  onChange={(e) =>
                    setProduccionFilters((prev) => ({
                      ...prev,
                      fechaDesde: e.target.value,
                    }))
                  }
                  className='w-full pl-9 pr-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
                />
              </div>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Fecha fin
              </label>
              <div className='relative'>
                <Calendar className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
                <input
                  type='date'
                  value={produccionFilters.fechaHasta}
                  onChange={(e) =>
                    setProduccionFilters((prev) => ({
                      ...prev,
                      fechaHasta: e.target.value,
                    }))
                  }
                  className='w-full pl-9 pr-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
                />
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className='p-4'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
            <input
              type='text'
              value={cfSearch}
              onChange={(e) => setCfSearch(e.target.value)}
              placeholder='Buscar por folio, productor, pallet, receta, calibre, presentación o marca...'
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
            />
          </div>
        </Card>
      )}

      {activeTab === "produccion" && (
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
          <Card className='p-4 text-center'>
            <p className='text-2xl font-bold text-cyan-600 dark:text-cyan-400'>
              {palletsPrincipales.toLocaleString("es-MX")}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              Pallets totales
            </p>
          </Card>

          <Card className='p-4 text-center'>
            <p className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              {totalCajas.toLocaleString("es-MX")}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              Total cajas
            </p>
          </Card>

          <Card className='p-4 text-center'>
            <p className='text-2xl font-bold text-indigo-600 dark:text-indigo-400'>
              {totalPeso.toLocaleString("es-MX", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              })}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              Peso total (kg)
            </p>
          </Card>
        </div>
      )}

      {/* Tab: Producción */}
      {activeTab === "produccion" && (
        <>
          {groupedByDay.length === 0 ? (
            <Card className='p-12 text-center'>
              <Package className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
              <p className='text-gray-500 dark:text-gray-400'>
                {hasActiveProduccionFilters
                  ? "Sin resultados"
                  : "No hay producción registrada"}
              </p>
            </Card>
          ) : (
            <div className='space-y-3'>
              {groupedByDay.map(([dateKey, items]) => {
                const isCollapsed = collapsedDays[dateKey];
                const dayCajas = items.reduce(
                  (a, p) => a + (parseInt(p.totalCajas) || 0),
                  0,
                );
                const dayPeso = items.reduce(
                  (a, p) => a + getPesoVisibleProduccion(p),
                  0,
                );
                const dayPallets = countUniquePallets(items, (p) => !p.isCola);
                const dayColas = countUniquePallets(items, (p) => p.isCola);
                return (
                  <Card key={dateKey} className='overflow-hidden'>
                    <button
                      onClick={() => toggleDay(dateKey)}
                      className='w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'
                    >
                      <div className='flex items-center gap-3'>
                        {isCollapsed ? (
                          <ChevronRight className='w-4 h-4 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-4 h-4 text-gray-400' />
                        )}
                        <span className='font-semibold text-gray-800 dark:text-white text-sm'>
                          {formatDiaGrupo(dateKey)}
                        </span>
                        <span className='text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full'>
                          {dayPallets} pallet{dayPallets !== 1 ? "s" : ""}
                        </span>
                        <span className='text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full'>
                          {dayColas} cola{dayColas !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className='flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400'>
                        <span>{dayCajas.toLocaleString()} cajas</span>
                        <span className='font-semibold text-blue-600 dark:text-blue-400'>
                          {dayPeso.toLocaleString("es-MX", {
                            minimumFractionDigits: 0,
                          })}{" "}
                          kg
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {!isCollapsed && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className='overflow-hidden'
                        >
                          <div className='overflow-x-auto'>
                            <table className='w-full text-sm'>
                              <thead className='bg-gray-50/50 dark:bg-gray-700/30'>
                                <tr>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Folio
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Productor
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Variedad
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Pallet
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Presentación
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Receta
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Calibre
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Etiqueta
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    PLU
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Marca
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Lote de Producto Terminado
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Lote Empaque
                                  </th>
                                  <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Cajas
                                  </th>
                                  <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Peso (kg)
                                  </th>
                                  <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Bascula (kg)
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    ¿Embarcado?
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Acciones
                                  </th>
                                </tr>
                              </thead>
                              <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                {items.map((p) => {
                                  // Para pallets mixtos, extraer info agregada de detalles.
                                  // Los pallets isCola tienen proceso_id propio; se muestran con su info directa.
                                  // Las filas virtuales de detalle (_isVirtualDetail) ya llevan su propio proceso.
                                  const isMixto =
                                    p.isMixto &&
                                    !p.isCola &&
                                    !p._isVirtualDetail;
                                  const mixtoInfo = isMixto
                                    ? getUniqueProcesosInfo(p.detalles || [])
                                    : null;

                                  const folio = isMixto
                                    ? p.folioProduccion || "—"
                                    : p.proceso?.folioProceso ||
                                      p.folioProduccion;

                                  const productor = isMixto
                                    ? formatMixtoInfo(mixtoInfo, "productores")
                                    : p.proceso?.productor
                                      ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`.trim()
                                      : "—";

                                  const calibre =
                                    p.calibre ||
                                    p.detalles?.find((d) => d?.calibre)
                                      ?.calibre ||
                                    "—";

                                  const marca = isMixto
                                    ? formatMixtoInfo(mixtoInfo, "marcas")
                                    : getProduccionMarcaSinDetalles(p) || "—";

                                  const etiqueta = isMixto
                                    ? formatMixtoInfo(mixtoInfo, "etiquetas")
                                    : getProduccionEtiqueta(p) || "—";

                                  const plu = isMixto
                                    ? formatMixtoInfo(mixtoInfo, "plus")
                                    : getProduccionPlu(p) || "—";

                                  const loteProductoTerminado = isMixto
                                    ? getProduccionLoteProductoTerminado(p) ||
                                      "—"
                                    : getProduccionLoteProductoTerminado(p) ||
                                      "—";

                                  const loteEmpaque = isMixto
                                    ? formatMixtoInfo(mixtoInfo, "lotesEmpaque")
                                    : p.proceso?.recepcion
                                        ?.loteProductoTerminado ||
                                      p.proceso?.recepcion
                                        ?.lote_producto_terminado ||
                                      p.recepcion?.loteProductoTerminado ||
                                      p.recepcion?.lote_producto_terminado ||
                                      "—";

                                  const hasDetalles =
                                    !p._isVirtualDetail &&
                                    (p._hasMultipleRegistros ||
                                      (p.detalles && p.detalles.length > 1));
                                  const isExpanded = expandedRows.has(p.id);
                                  const isEmbarcado =
                                    String(p?.status || "").toLowerCase() ===
                                    "embarcado";
                                  return (
                                    <React.Fragment key={p._virtualKey || p.id}>
                                      <tr
                                        className={`hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${hasDetalles ? "cursor-pointer" : ""}`}
                                        onClick={
                                          hasDetalles
                                            ? () => toggleRowExpand(p.id)
                                            : undefined
                                        }
                                      >
                                        <td className='px-3 py-2.5 font-mono text-xs font-medium text-blue-600 dark:text-blue-400'>
                                          <div className='flex items-center gap-1'>
                                            {hasDetalles && (
                                              <ChevronDown
                                                className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                                              />
                                            )}
                                            {folio}
                                          </div>
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {productor}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {getProduccionVariedad(p) || "—"}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          <div className='flex items-center gap-1.5'>
                                            <span>{p.numeroPallet || "—"}</span>
                                            {p.isCola &&
                                              !p._isVirtualDetail && (
                                                <span className='inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'>
                                                  <AlertTriangle className='w-3 h-3' />
                                                  Cola
                                                </span>
                                              )}
                                            {p.isMixto && (
                                              <span className='inline-flex items-center px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-xs font-medium'>
                                                Mixto
                                              </span>
                                            )}
                                            {hasDetalles && (
                                              <span className='inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium'>
                                                {p._totalEntradas ||
                                                  p.detalles.length}{" "}
                                                registros
                                              </span>
                                            )}
                                            {p._isVirtualDetail && (
                                              <span className='inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium'>
                                                {p._totalEntradas} registros
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {p.presentacion ||
                                            p.tipoEmpaque ||
                                            marca}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {getProduccionReceta(p) || "—"}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {calibre}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {etiqueta}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {plu}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {marca || "—"}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {loteProductoTerminado}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {loteEmpaque}
                                        </td>
                                        <td className='px-3 py-2.5 text-right font-medium text-gray-900 dark:text-white'>
                                          {p._isVirtualDetail
                                            ? p.totalCajas
                                            : (() => {
                                                const cajasObjetivo = p.isCola
                                                  ? resolveColaTargetBoxes(p)
                                                  : parseInt(
                                                      p.cajasObjetivo,
                                                      10,
                                                    ) || 0;
                                                return (
                                                  <>
                                                    {p.totalCajas}
                                                    {cajasObjetivo > 0 && (
                                                      <span className='text-xs text-gray-400 ml-1'>
                                                        / {cajasObjetivo}
                                                      </span>
                                                    )}
                                                  </>
                                                );
                                              })()}
                                        </td>
                                        <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                                          {parseFloat(
                                            p.pesoNetoKg || 0,
                                          ).toLocaleString("es-MX", {
                                            minimumFractionDigits: 1,
                                          })}
                                        </td>
                                        <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                                          {(() => {
                                            const pb =
                                              getPesoBasculaProportional(p);
                                            return pb != null
                                              ? pb.toLocaleString("es-MX", {
                                                  minimumFractionDigits: 1,
                                                })
                                              : "—";
                                          })()}
                                        </td>
                                        <td className='px-3 py-2.5 text-center'>
                                          <span
                                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                              isEmbarcado
                                                ? "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                                            }`}
                                          >
                                            {isEmbarcado ? "Sí" : "No"}
                                          </span>
                                        </td>
                                        <td className='px-3 py-2.5'>
                                          <div className='flex items-center justify-center gap-1'>
                                            {p.isCola && (
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleOpenCompletarCola(p);
                                                }}
                                                className='p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-lg text-amber-600 dark:text-amber-400'
                                                title='Completar cola'
                                              >
                                                <ListPlus className='w-4 h-4' />
                                              </button>
                                            )}
                                            {p.isMixto &&
                                              !p._isVirtualDetail && (
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenRevertirMixteo(p);
                                                  }}
                                                  className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400'
                                                  title='Deshacer mixteo'
                                                >
                                                  <Undo2 className='w-4 h-4' />
                                                </button>
                                              )}
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleEdit(p);
                                              }}
                                              disabled={isEmbarcado}
                                              className={`p-1.5 rounded-lg ${
                                                {
                                                  true: "opacity-40 cursor-not-allowed text-gray-400",
                                                  false:
                                                    "hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600",
                                                }[isEmbarcado]
                                              }`}
                                              title={
                                                isEmbarcado
                                                  ? "No editable: pallet embarcado"
                                                  : "Editar"
                                              }
                                            >
                                              <Edit className='w-4 h-4' />
                                            </button>
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(p);
                                              }}
                                              className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                                              title='Eliminar'
                                            >
                                              <Trash2 className='w-4 h-4' />
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                      {hasDetalles && isExpanded && (
                                        <tr>
                                          <td
                                            colSpan={17}
                                            className='px-8 py-2 bg-blue-50/50 dark:bg-blue-900/10'
                                          >
                                            <div className='space-y-1'>
                                              <p className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1'>
                                                Detalle de entradas
                                              </p>
                                              <div className='grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-x-4 gap-y-1 text-xs'>
                                                <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                                  #
                                                </span>
                                                <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                                  Proceso
                                                </span>
                                                <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                                  Productor / Lote
                                                </span>
                                                <span className='font-semibold text-gray-500 dark:text-gray-400 text-right'>
                                                  Cajas
                                                </span>
                                                <span className='font-semibold text-gray-500 dark:text-gray-400 text-right'>
                                                  Peso (kg)
                                                </span>
                                                <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                                  Fecha
                                                </span>
                                                {p.detalles.map((d) => (
                                                  <React.Fragment key={d.id}>
                                                    <span className='text-gray-600 dark:text-gray-400'>
                                                      {d.numeroEntrada}
                                                    </span>
                                                    <span className='font-mono text-blue-600 dark:text-blue-400'>
                                                      {d.proceso
                                                        ?.folioProceso || "—"}
                                                    </span>
                                                    <span className='text-gray-700 dark:text-gray-300'>
                                                      {d.proceso?.productor
                                                        ? `${d.proceso.productor.nombre} ${d.proceso.productor.apellido || ""}`.trim()
                                                        : "—"}
                                                      {d.proceso?.lote
                                                        ?.nombre &&
                                                        ` · ${d.proceso.lote.nombre}`}
                                                    </span>
                                                    <span className='text-right font-medium text-gray-900 dark:text-white'>
                                                      {d.totalCajas}
                                                    </span>
                                                    <span className='text-right text-gray-700 dark:text-gray-300'>
                                                      {parseFloat(
                                                        d.pesoNetoKg || 0,
                                                      ).toLocaleString(
                                                        "es-MX",
                                                        {
                                                          minimumFractionDigits: 1,
                                                        },
                                                      )}
                                                    </span>
                                                    <span className='text-gray-600 dark:text-gray-400'>
                                                      {d.fechaProduccion
                                                        ? String(
                                                            d.fechaProduccion,
                                                          ).split("T")[0]
                                                        : d.createdAt
                                                          ? String(
                                                              d.createdAt,
                                                            ).split("T")[0]
                                                          : "—"}
                                                    </span>
                                                  </React.Fragment>
                                                ))}
                                              </div>
                                            </div>
                                          </td>
                                        </tr>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tab: Cuarto Frío */}
      {activeTab === "cuartofrio" && (
        <>
          {/* Summary cards */}
          <div className='grid grid-cols-2 md:grid-cols-5 gap-4'>
            <Card className='p-4 text-center'>
              <p className='text-2xl font-bold text-cyan-600 dark:text-cyan-400'>
                {cuartoFrioPallets}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Pallets totales
              </p>
            </Card>
            <Card className='p-4 text-center'>
              <p className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
                {cuartoFrioCajas.toLocaleString()}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Total cajas
              </p>
            </Card>
            <Card className='p-4 text-center'>
              <p className='text-2xl font-bold text-green-600 dark:text-green-400'>
                {cuartoFrioEnFrio}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                En cuarto frío
              </p>
            </Card>
            <Card className='p-4 text-center'>
              <p className='text-2xl font-bold text-amber-600 dark:text-amber-400'>
                {cuartoFrioFuera}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Fuera de cuarto frío
              </p>
            </Card>
            <Card className='p-4 text-center'>
              <p className='text-2xl font-bold text-orange-600 dark:text-orange-400'>
                {cuartoFrioColas}
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Colas pendientes
              </p>
            </Card>
          </div>

          <Card className='p-4'>
            <div className='flex items-center justify-between gap-2 mb-3'>
              <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
                Resumen por presentación pallet
              </h3>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                {cuartoFrioCompletosPorPresentacionPallet.reduce(
                  (acc, item) => acc + item.pallets,
                  0,
                )}{" "}
                pallets en cuarto frío
              </span>
            </div>

            {cuartoFrioCompletosPorPresentacionPallet.length === 0 ? (
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                No hay pallets en cuarto frío con los filtros actuales.
              </p>
            ) : (
              <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2'>
                {cuartoFrioCompletosPorPresentacionPallet.map((item) => (
                  <div
                    key={`${item.calibre}__${item.presentacionPallet}__${item.variedad}__${item.marca}`}
                    className='rounded-lg border border-cyan-200 dark:border-cyan-800 bg-cyan-50/70 dark:bg-cyan-900/20 px-3 py-2'
                  >
                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                      Calibre:{" "}
                      <span className='font-semibold'>{item.calibre}</span>
                    </p>
                    <p
                      className='text-sm font-medium text-gray-900 dark:text-white truncate'
                      title={item.presentacionPallet}
                    >
                      {item.presentacionPallet}
                    </p>
                    <p className='text-xs text-gray-600 dark:text-gray-300 truncate'>
                      Variedad: {item.variedad}
                    </p>
                    <p className='text-xs text-gray-600 dark:text-gray-300 truncate'>
                      Marca: {item.marca}
                    </p>
                    <p className='text-xs text-cyan-700 dark:text-cyan-300 font-semibold mt-0.5'>
                      {item.pallets.toLocaleString("es-MX")} pallets ·{" "}
                      {item.cajas.toLocaleString("es-MX")} cajas
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Toolbar */}
          <Card className='p-3'>
            <div className='flex flex-wrap items-center gap-3'>
              {/* Filtro cuarto frío */}
              <select
                value={cfFilter}
                onChange={(e) => setCfFilter(e.target.value)}
                className='px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm'
              >
                <option value='all'>Todos</option>
                <option value='in'>En cuarto frío</option>
                <option value='out'>Fuera de cuarto frío</option>
              </select>

              {/* Filtro colas */}
              <select
                value={colaFilter}
                onChange={(e) => setColaFilter(e.target.value)}
                className='px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm'
              >
                <option value='all'>Pallets + Colas</option>
                <option value='pallets'>Solo pallets</option>
                <option value='colas'>Solo colas</option>
              </select>

              {/* Acciones masivas */}
              <div className='flex items-center gap-2 ml-auto'>
                {selectedPallets.length > 0 && (
                  <span className='text-sm text-gray-500 dark:text-gray-400'>
                    {selectedPallets.length} seleccionado(s)
                  </span>
                )}
                <button
                  onClick={handleMixtearColas}
                  disabled={selectedPallets.length < 2}
                  className='flex items-center gap-1 px-3 py-1.5 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                  title='Unificar colas en un pallet mixto'
                >
                  <ListPlus className='w-3.5 h-3.5' /> Mixtear colas
                </button>
                <button
                  onClick={() => handleBulkToggle(true)}
                  disabled={selectedPallets.length === 0}
                  className='flex items-center gap-1 px-3 py-1.5 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-200 dark:hover:bg-cyan-900/50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  <Snowflake className='w-3.5 h-3.5' /> Ingresar
                </button>
                <button
                  onClick={() => handleBulkToggle(false)}
                  disabled={selectedPallets.length === 0}
                  className='flex items-center gap-1 px-3 py-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  <ToggleRight className='w-3.5 h-3.5' /> Retirar
                </button>
              </div>

              {/* Export */}
              <div
                className={`flex items-center gap-2 ${selectedPallets.length === 0 ? "ml-auto" : ""}`}
              >
                <button
                  onClick={exportCSV}
                  disabled={cuartoFrioFiltered.length === 0}
                  className='flex items-center gap-1 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50'
                  title='Exportar a CSV/Excel'
                >
                  <FileSpreadsheet className='w-3.5 h-3.5' /> Excel
                </button>
                <button
                  onClick={exportPDF}
                  disabled={cuartoFrioFiltered.length === 0}
                  className='flex items-center gap-1 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50'
                  title='Exportar a PDF'
                >
                  <Download className='w-3.5 h-3.5' /> PDF
                </button>
              </div>
            </div>
          </Card>

          {cuartoFrioFiltered.length === 0 ? (
            <Card className='p-12 text-center'>
              <Snowflake className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
              <p className='text-gray-500 dark:text-gray-400'>
                {cfSearch
                  ? "Sin resultados en cuarto frío"
                  : "No hay pallets en cuarto frío"}
              </p>
            </Card>
          ) : (
            <Card className='overflow-hidden'>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                      <th className='px-3 py-3 w-10'>
                        <input
                          type='checkbox'
                          checked={
                            selectedPallets.length ===
                              cuartoFrioFiltered.length &&
                            cuartoFrioFiltered.length > 0
                          }
                          onChange={toggleAllPallets}
                          className='rounded border-gray-300 text-cyan-600 focus:ring-cyan-500'
                        />
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Pallet
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Folio
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Productor
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Variedad
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Empaque
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Receta
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Lote de Producto Terminado
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Lote Empaque
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Calibre
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                        Cajas
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                        Peso (kg)
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                        Bascula (kg)
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300'>
                        Fecha
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300 text-center'>
                        C. Frío
                      </th>
                      <th className='px-3 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                    {cuartoFrioFiltered.map((p) => {
                      const sc =
                        statusConfig[p.status] || statusConfig.empacado;

                      // Para pallets mixtos, extraer info agregada de detalles.
                      // Los pallets isCola tienen proceso_id propio; se muestran con su info directa.
                      // Las filas virtuales de detalle (_isVirtualDetail) ya llevan su propio proceso.
                      const isMixto =
                        p.isMixto && !p.isCola && !p._isVirtualDetail;
                      const mixtoInfo = isMixto
                        ? getUniqueProcesosInfo(p.detalles || [])
                        : null;

                      const folio = isMixto
                        ? p.folioProduccion || "—"
                        : p.proceso?.folioProceso || p.folioProduccion || "";

                      const productor = isMixto
                        ? formatMixtoInfo(mixtoInfo, "productores")
                        : p.proceso?.productor
                          ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`.trim()
                          : "";

                      const variedad = getProduccionVariedad(p);

                      const lote = isMixto
                        ? formatMixtoInfo(mixtoInfo, "lotes")
                        : p.proceso?.lote?.nombre ||
                          p.proceso?.lote?.numeroLote ||
                          "";

                      const calibre =
                        p.calibre ||
                        p.detalles?.find((d) => d?.calibre)?.calibre ||
                        "—";

                      const marca = isMixto
                        ? formatMixtoInfo(mixtoInfo, "marcas")
                        : p.marca || p.tipoEmpaque || "—";

                      const loteProductoTerminado = isMixto
                        ? getProduccionLoteProductoTerminado(p) || "—"
                        : getProduccionLoteProductoTerminado(p) || "—";

                      const loteEmpaque = isMixto
                        ? formatMixtoInfo(mixtoInfo, "lotesEmpaque")
                        : p.proceso?.recepcion?.loteProductoTerminado ||
                          p.proceso?.recepcion?.lote_producto_terminado ||
                          p.recepcion?.loteProductoTerminado ||
                          p.recepcion?.lote_producto_terminado ||
                          "—";

                      const hasCFDetalles =
                        Array.isArray(p.detalles) && p.detalles.length > 1;
                      const isCFExpanded = expandedCFRows.has(p.id);
                      return (
                        <React.Fragment key={p.id}>
                          <tr
                            key={p.id}
                            className={`hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${hasCFDetalles ? "cursor-pointer" : ""}`}
                            onClick={
                              hasCFDetalles
                                ? () => toggleCFRowExpand(p.id)
                                : undefined
                            }
                          >
                            <td className='px-3 py-2.5'>
                              <input
                                type='checkbox'
                                checked={selectedPallets.includes(p.id)}
                                onChange={() => togglePalletSelection(p.id)}
                                className='rounded border-gray-300 text-cyan-600 focus:ring-cyan-500'
                              />
                            </td>
                            <td className='px-3 py-2.5'>
                              <div className='flex items-center gap-1.5'>
                                <span className='font-mono font-bold text-cyan-700 dark:text-cyan-400'>
                                  {p.numeroPallet || "—"}
                                </span>
                                {p.isCola && (
                                  <span className='inline-flex items-center gap-0.5 px-1 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-[10px] font-medium'>
                                    <AlertTriangle className='w-2.5 h-2.5' />{" "}
                                    Cola
                                  </span>
                                )}
                                {p.isMixto && (
                                  <span className='inline-flex items-center px-1 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-[10px] font-medium'>
                                    Mixto
                                  </span>
                                )}
                                {hasCFDetalles && (
                                  <span className='inline-flex items-center gap-0.5 px-1 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-[10px] font-medium'>
                                    <ChevronDown
                                      className={`w-2.5 h-2.5 transition-transform ${isCFExpanded ? "rotate-180" : ""}`}
                                    />
                                    {p.detalles.length} registros
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className='px-3 py-2.5 font-mono text-xs text-blue-600 dark:text-blue-400'>
                              {folio}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {productor || "—"}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {variedad || "—"}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {marca || "—"}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {getProduccionReceta(p) || "—"}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {loteProductoTerminado}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {loteEmpaque}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {calibre || "—"}
                            </td>
                            <td className='px-3 py-2.5 text-right font-medium text-gray-900 dark:text-white'>
                              {p.totalCajas}
                            </td>
                            <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                              {parseFloat(p.pesoNetoKg || 0).toLocaleString(
                                "es-MX",
                                { minimumFractionDigits: 1 },
                              )}
                            </td>
                            <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                              {p.pesoBasculaKg
                                ? parseFloat(p.pesoBasculaKg).toLocaleString(
                                    "es-MX",
                                    { minimumFractionDigits: 1 },
                                  )
                                : "—"}
                            </td>
                            <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                              {getProduccionEffectiveDate(p) || "—"}
                            </td>
                            <td className='px-3 py-2.5 text-center'>
                              <button
                                onClick={() => handleToggleCF(p)}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                                  p.enCuartoFrio
                                    ? "bg-cyan-100 text-cyan-700 hover:bg-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-300 dark:hover:bg-cyan-900/50"
                                    : "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600"
                                }`}
                                title={
                                  p.enCuartoFrio
                                    ? "Retirar de cuarto frío"
                                    : "Ingresar a cuarto frío"
                                }
                              >
                                {p.enCuartoFrio ? (
                                  <>
                                    <Snowflake className='w-3.5 h-3.5' /> Sí
                                  </>
                                ) : (
                                  <>
                                    <ToggleLeft className='w-3.5 h-3.5' /> No
                                  </>
                                )}
                              </button>
                            </td>
                            <td className='px-3 py-2.5 text-right'>
                              <div className='flex items-center justify-end gap-1'>
                                {p.isCola && (
                                  <button
                                    onClick={() => handleOpenCompletarCola(p)}
                                    className='p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-lg text-amber-600 dark:text-amber-400'
                                    title='Completar cola'
                                  >
                                    <ListPlus className='w-4 h-4' />
                                  </button>
                                )}
                                {p.enCuartoFrio && (
                                  <button
                                    onClick={() => handleOpenPesoBascula(p)}
                                    className='p-1.5 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400'
                                    title={
                                      p.pesoBasculaKg
                                        ? "Editar peso bascula"
                                        : "Agregar peso bascula"
                                    }
                                  >
                                    <Weight className='w-4 h-4' />
                                  </button>
                                )}
                                {p.isMixto && (
                                  <button
                                    onClick={() => handleOpenRevertirMixteo(p)}
                                    className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400'
                                    title='Deshacer mixteo y reconstruir colas origen'
                                  >
                                    <Undo2 className='w-4 h-4' />
                                  </button>
                                )}
                                <button
                                  onClick={() => setPrintingPallet(p)}
                                  className='p-1.5 hover:bg-cyan-100 dark:hover:bg-cyan-900/30 rounded-lg text-cyan-600 dark:text-cyan-400'
                                  title='Imprimir QR'
                                >
                                  <Printer className='w-4 h-4' />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {hasCFDetalles && isCFExpanded && (
                            <tr>
                              <td
                                colSpan={16}
                                className='px-8 py-3 bg-cyan-50/50 dark:bg-cyan-900/10 border-b border-cyan-100 dark:border-cyan-800'
                              >
                                <div className='space-y-2'>
                                  <p className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                                    Registros del pallet
                                  </p>
                                  <div className='grid grid-cols-[auto_1fr_1fr_auto_1fr_1fr_auto] gap-x-6 gap-y-1 text-xs'>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                      Fecha
                                    </span>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                      Productor
                                    </span>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                      Variedad
                                    </span>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                      Calibre
                                    </span>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                      Presentación
                                    </span>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400'>
                                      Marca
                                    </span>
                                    <span className='font-semibold text-gray-500 dark:text-gray-400 text-right'>
                                      Cajas
                                    </span>
                                    {p.detalles.map((d, idx) => {
                                      const dFecha = d.fechaProduccion
                                        ? String(d.fechaProduccion).split(
                                            "T",
                                          )[0]
                                        : d.createdAt
                                          ? String(d.createdAt).split("T")[0]
                                          : "—";
                                      const dProductor = d.proceso?.productor
                                        ? `${d.proceso.productor.nombre} ${d.proceso.productor.apellido || ""}`.trim()
                                        : productor || "—";
                                      const dVariedad =
                                        getProduccionVariedad(d) ||
                                        getProduccionVariedad(p) ||
                                        "—";
                                      const dCajasRaw =
                                        d.totalCajas ??
                                        d.total_cajas ??
                                        d.cajas ??
                                        d.cantidadCajas ??
                                        d.cantidad_cajas;
                                      const dCajas =
                                        dCajasRaw !== undefined &&
                                        dCajasRaw !== null
                                          ? Number(dCajasRaw).toLocaleString(
                                              "es-MX",
                                            )
                                          : "—";
                                      const dPresentacion =
                                        d.tipoEmpaque ||
                                        d.presentacion ||
                                        p.tipoEmpaque ||
                                        "—";
                                      const dMarca =
                                        getProduccionMarcaSinDetalles(p) || "—";
                                      const dCalibre =
                                        d.calibre || p.calibre || "—";
                                      return (
                                        <React.Fragment key={d.id ?? idx}>
                                          <span className='text-gray-600 dark:text-gray-400'>
                                            {dFecha}
                                          </span>
                                          <span className='text-gray-700 dark:text-gray-300'>
                                            {dProductor}
                                          </span>
                                          <span className='text-gray-700 dark:text-gray-300'>
                                            {dVariedad}
                                          </span>
                                          <span className='text-gray-700 dark:text-gray-300'>
                                            {dCalibre}
                                          </span>
                                          <span className='text-gray-700 dark:text-gray-300'>
                                            {dPresentacion}
                                          </span>
                                          <span className='text-gray-700 dark:text-gray-300'>
                                            {dMarca}
                                          </span>
                                          <span className='text-right font-medium text-gray-900 dark:text-white'>
                                            {dCajas}
                                          </span>
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className='bg-gray-50 dark:bg-gray-700/50 font-medium'>
                      <td
                        colSpan={9}
                        className='px-3 py-2.5 text-right text-gray-600 dark:text-gray-300'
                      >
                        Totales ({cuartoFrioFiltered.length} pallets)
                      </td>
                      <td className='px-3 py-2.5 text-right text-gray-900 dark:text-white'>
                        {cuartoFrioFiltered
                          .reduce(
                            (a, p) => a + (parseInt(p.totalCajas) || 0),
                            0,
                          )
                          .toLocaleString()}
                      </td>
                      <td className='px-3 py-2.5 text-right text-gray-900 dark:text-white'>
                        {cuartoFrioFiltered
                          .reduce(
                            (a, p) => a + (parseFloat(p.pesoNetoKg) || 0),
                            0,
                          )
                          .toLocaleString("es-MX", {
                            minimumFractionDigits: 1,
                          })}
                      </td>
                      <td className='px-3 py-2.5 text-right text-gray-900 dark:text-white'>
                        {cuartoFrioFiltered
                          .reduce(
                            (a, p) => a + (parseFloat(p.pesoBasculaKg) || 0),
                            0,
                          )
                          .toLocaleString("es-MX", {
                            minimumFractionDigits: 1,
                          })}
                      </td>
                      <td colSpan={3}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      {/* QR Print Modal (58mm thermal) */}
      {printingPallet && (
        <PalletQRPrintModal
          pallet={printingPallet}
          onClose={() => setPrintingPallet(null)}
        />
      )}

      <PesoBasculaModal
        isOpen={!!pesoBasculaModalPallet}
        pallet={pesoBasculaModalPallet}
        mode={pesoBasculaModalMode}
        value={pesoBasculaInput}
        onChange={setPesoBasculaInput}
        loading={guardandoBascula}
        onClose={() => {
          if (guardandoBascula) return;
          setPesoBasculaModalPallet(null);
          setPesoBasculaModalMode("ingresar");
          setPesoBasculaInput("");
        }}
        onConfirm={handleConfirmIngresoCuartoFrio}
      />

      <Modal
        isOpen={revertirMixteoModalOpen}
        onClose={() => {
          if (revirtiendoMixteoCola) return;
          setRevertirMixteoModalOpen(false);
          setRevertirMixteoPallet(null);
        }}
        title='Deshacer mixteo'
      >
        <div className='space-y-4'>
          <p className='text-sm text-gray-600 dark:text-gray-300'>
            Selecciona una cola para quitarla del pallet mixto y restaurarla
            como cola independiente. Después podrás eliminarla si ya no se
            necesita.
          </p>

          <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 px-3 py-2'>
            <p className='text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400'>
              Pallet mixto
            </p>
            <p className='text-sm font-semibold text-gray-900 dark:text-white'>
              {revertirMixteoPallet?.numeroPallet || "—"}
            </p>
          </div>

          {sourceColasRevertibles.length === 0 ? (
            <p className='text-sm text-amber-700 dark:text-amber-300'>
              No se pudieron identificar colas origen para este pallet mixto.
            </p>
          ) : (
            <div className='max-h-72 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg divide-y divide-gray-100 dark:divide-gray-700'>
              {sourceColasRevertibles.map((cola) => (
                <div
                  key={cola.id}
                  className='px-3 py-2 flex items-center justify-between gap-3'
                >
                  <div>
                    <p className='text-sm font-medium text-gray-900 dark:text-white'>
                      {cola.numeroPallet}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                      {cola.cajas > 0
                        ? `${cola.cajas.toLocaleString()} cajas · ${cola.pesoNetoKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg`
                        : "Origen detectado por historial legacy"}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRevertirMixteoCola(cola)}
                    disabled={revirtiendoMixteoCola}
                    className='px-3 py-1.5 text-xs rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/50 disabled:opacity-60'
                  >
                    Quitar del mixteo
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className='flex items-center justify-between gap-3 pt-2'>
            <button
              onClick={() => {
                if (revirtiendoMixteoCola) return;
                setRevertirMixteoModalOpen(false);
                setRevertirMixteoPallet(null);
              }}
              className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors'
              disabled={revirtiendoMixteoCola}
            >
              Cerrar
            </button>
            <button
              onClick={() => handleRevertirMixteo(revertirMixteoPallet)}
              className='px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-60'
              disabled={revirtiendoMixteoCola || !revertirMixteoPallet}
            >
              Deshacer mixteo completo
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={mixtearModalOpen}
        onClose={() => {
          if (mixteandoColas) return;
          setMixtearModalOpen(false);
          setMixtearDraft([]);
          setMixtearError("");
          setMixtearNumeroPallet("");
          setMixtearNumeroPalletSugerido("");
        }}
        title='Mixtear colas (parcial)'
      >
        <div className='space-y-4'>
          <p className='text-sm text-gray-600 dark:text-gray-300'>
            Indica cuántas cajas tomar de cada cola. El remanente se conserva
            como cola.
          </p>

          {mixtearError && (
            <div className='rounded-lg border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-700 dark:text-red-300'>
              {mixtearError}
            </div>
          )}

          <div className='grid grid-cols-1 gap-2'>
            <label className='text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400'>
              Número de pallet mixto
            </label>
            <div className='flex items-center gap-2'>
              <input
                type='text'
                value={mixtearNumeroPallet}
                onChange={(e) => setMixtearNumeroPallet(e.target.value)}
                onBlur={(e) =>
                  setMixtearNumeroPallet(normalizePalletName(e.target.value))
                }
                placeholder={mixtearNumeroPalletSugerido || "Ej. PAL-0101"}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-violet-500'
              />
              {mixtearNumeroPalletSugerido && (
                <button
                  type='button'
                  onClick={() =>
                    setMixtearNumeroPallet(mixtearNumeroPalletSugerido)
                  }
                  className='px-3 py-2 text-xs rounded-lg bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/50 whitespace-nowrap'
                >
                  Usar sugerido
                </button>
              )}
            </div>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Puedes editarlo manualmente. Si lo dejas vacío, el sistema asigna
              el siguiente consecutivo.
            </p>
          </div>

          <div className='max-h-72 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg'>
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-700/50'>
                <tr>
                  <th className='px-3 py-2 text-left text-gray-600 dark:text-gray-300'>
                    Cola
                  </th>
                  <th className='px-3 py-2 text-right text-gray-600 dark:text-gray-300'>
                    Disponible
                  </th>
                  <th className='px-3 py-2 text-right text-gray-600 dark:text-gray-300'>
                    Limite receta
                  </th>
                  <th className='px-3 py-2 text-right text-gray-600 dark:text-gray-300'>
                    Cajas a tomar
                  </th>
                </tr>
              </thead>
              <tbody>
                {mixtearDraft.map((item) => (
                  <tr
                    key={item.id}
                    className='border-t border-gray-100 dark:border-gray-700'
                  >
                    <td className='px-3 py-2 text-gray-800 dark:text-white'>
                      <div className='font-medium'>{item.numeroPallet}</div>
                      <div className='text-xs text-gray-500 dark:text-gray-400'>
                        {item.enCuartoFrio
                          ? "En cuarto frío"
                          : "Fuera de cuarto frío"}
                      </div>
                    </td>
                    <td className='px-3 py-2 text-right text-gray-700 dark:text-gray-300'>
                      {item.disponible.toLocaleString()}
                    </td>
                    <td className='px-3 py-2 text-right text-gray-700 dark:text-gray-300'>
                      {Math.min(
                        item.disponible,
                        item.limiteReceta,
                      ).toLocaleString()}
                    </td>
                    <td className='px-3 py-2'>
                      <input
                        type='number'
                        min={1}
                        max={Math.min(item.disponible, item.limiteReceta)}
                        value={item.cajasTomar}
                        onFocus={(e) => {
                          e.target.select();
                        }}
                        onChange={(e) =>
                          handleChangeMixtearCajas(item.id, e.target.value)
                        }
                        className='w-28 ml-auto block px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-right focus:ring-2 focus:ring-violet-500'
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className='flex items-center justify-between text-sm'>
            <span className='text-gray-600 dark:text-gray-300'>
              Total a mixtear
            </span>
            <span className='font-semibold text-gray-900 dark:text-white'>
              {mixtearDraft
                .reduce(
                  (acc, item) =>
                    acc +
                    (Number.isFinite(
                      Number.parseInt(String(item.cajasTomar), 10),
                    )
                      ? Number.parseInt(String(item.cajasTomar), 10)
                      : 0),
                  0,
                )
                .toLocaleString()}{" "}
              cajas
            </span>
          </div>

          <div className='flex items-center justify-between text-xs text-gray-500 dark:text-gray-400'>
            <span>Límite del pallet mixto</span>
            <span>
              {(() => {
                // Verificar si todas las colas comparten la misma receta
                const recetasUnicas = mixtearDraft
                  .map((item) => item.recipeId)
                  .filter(Boolean);
                const compartenReceta =
                  recetasUnicas.length > 1
                    ? recetasUnicas.every((r) => r === recetasUnicas[0])
                    : recetasUnicas.length === 1;

                let limitePalletMixto = 0;

                if (compartenReceta && recetasUnicas.length > 0) {
                  const primerItem = mixtearDraft[0];
                  if (
                    primerItem.recipeItems &&
                    Array.isArray(primerItem.recipeItems)
                  ) {
                    const cajaItem = primerItem.recipeItems.find(
                      (item) =>
                        item.group_key === "Caja" || item.groupKey === "Caja",
                    );
                    if (cajaItem) {
                      limitePalletMixto = parseInt(cajaItem.quantity) || 0;
                    }
                  }
                }

                if (limitePalletMixto === 0) {
                  const limits = mixtearDraft
                    .map((item) => Math.min(item.disponible, item.limiteReceta))
                    .filter((limit) => Number.isFinite(limit) && limit > 0);
                  limitePalletMixto =
                    limits.length > 0 ? Math.min(...limits) : 0;
                }

                return limitePalletMixto > 0
                  ? `${limitePalletMixto.toLocaleString()} cajas`
                  : "Sin límite";
              })()}
            </span>
          </div>

          <div className='flex justify-end gap-3 pt-2'>
            <button
              onClick={() => {
                if (mixteandoColas) return;
                setMixtearModalOpen(false);
                setMixtearDraft([]);
                setMixtearError("");
                setMixtearNumeroPallet("");
                setMixtearNumeroPalletSugerido("");
              }}
              className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors'
              disabled={mixteandoColas}
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirmMixtear}
              className='px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors disabled:opacity-60'
              disabled={mixteandoColas || mixtearDraft.length < 2}
            >
              {mixteandoColas ? "Mixteando..." : "Crear pallet mixto"}
            </button>
          </div>
        </div>
      </Modal>

      <ProduccionFormModal
        key={modalKey}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setCompletarColaPallet(null);
        }}
        produccion={selected}
        onSave={handleSave}
        onCompletarCola={handleCompletarCola}
        completarColaPallet={completarColaPallet}
        procesosEnProceso={procesosEnProceso}
        recetasEmpaque={recetasEmpaque}
        fetchRecipeDetail={fetchRecipeDetail}
        fetchNextPalletNumber={fetchNextPalletNumber}
        fetchNextColaNumber={fetchNextColaNumber}
        fetchColaPallets={fetchColaPallets}
        empaqueActivo={empaqueActivo}
      />
    </div>
  );
}

export default ProduccionEmpaqueView;

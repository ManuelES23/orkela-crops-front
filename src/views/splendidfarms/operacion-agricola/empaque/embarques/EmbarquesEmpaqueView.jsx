import {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  Fragment,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Truck,
  Search,
  X,
  Calendar,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  FileText,
  FileDown,
  Printer,
  Package,
  Check,
  Building2,
  Users,
  MapPin,
  Thermometer,
  Hash,
  QrCode,
  ScanLine,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeftRight,
  Camera,
  Keyboard,
} from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import {
  useEmbarquesEmpaque,
  useConsignatarios,
  usePreEmbarques,
} from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { enterprisesAPI, fetchAPI } from "../../../../../services/api";
import { pdf } from "@react-pdf/renderer";
import CargoManifestPDF from "../../../../../components/splendidfarms/operacion-agricola/empaque/CargoManifestPDF";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const statusConfig = {
  programado: {
    label: "Programado",
    bg: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  cargando: {
    label: "Cargando",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  en_transito: {
    label: "En Transito",
    bg: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
  },
  entregado: {
    label: "Entregado",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  cancelado: {
    label: "Cancelado",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const getTodayLocalISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const tipoVentaConfig = {
  exportacion: {
    label: "Exportacion",
    bg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
  },
  nacional: {
    label: "Nacional",
    bg: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  },
};

const getVariedad = (p) =>
  p.variedad?.nombre ||
  p.proceso?.etapa?.variedad?.nombre ||
  p.proceso?.recepcion?.variedad?.nombre ||
  p.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
  "";
const getProductor = (p) => {
  const prod = p.proceso?.productor;
  return prod ? `${prod.nombre} ${prod.apellido}`.trim() : "";
};
const getLote = (p) => {
  const l = p.proceso?.lote;
  return l?.nombre || l?.numeroLote || "";
};

const getFoliosRecepcionDetalle = (detalle) => {
  const folios = [
    detalle?.produccion?.proceso?.recepcion?.folioRecepcion,
    detalle?.produccion?.proceso?.recepcion?.folio_recepcion,
  ];

  const subDetalles = Array.isArray(detalle?.produccion?.detalles)
    ? detalle.produccion.detalles
    : [];

  subDetalles.forEach((subDetalle) => {
    folios.push(
      subDetalle?.proceso?.recepcion?.folioRecepcion,
      subDetalle?.proceso?.recepcion?.folio_recepcion,
    );
  });

  return [
    ...new Set(folios.map((v) => String(v || "").trim()).filter(Boolean)),
  ];
};

const filterDetallesBySearch = (detalles, searchTerm) => {
  const term = normalizeText(searchTerm);
  if (!term) return detalles;

  return (Array.isArray(detalles) ? detalles : [])
    .map((detalle) => {
      const subDetallesBase = Array.isArray(detalle?._filteredSubDetalles)
        ? detalle._filteredSubDetalles
        : Array.isArray(detalle?.produccion?.detalles)
          ? detalle.produccion.detalles
          : [];

      const matchDetalle = getFoliosRecepcionDetalle(detalle).some((folio) =>
        normalizeText(folio).includes(term),
      );

      if (subDetallesBase.length === 0) {
        return matchDetalle ? detalle : null;
      }

      const subDetallesFiltrados = subDetallesBase.filter((subDetalle) => {
        const folioSub =
          subDetalle?.proceso?.recepcion?.folioRecepcion ||
          subDetalle?.proceso?.recepcion?.folio_recepcion ||
          "";
        return normalizeText(folioSub).includes(term);
      });

      if (subDetallesFiltrados.length > 0) {
        return {
          ...detalle,
          _filteredSubDetalles: subDetallesFiltrados,
        };
      }

      return matchDetalle ? { ...detalle, _filteredSubDetalles: [] } : null;
    })
    .filter(Boolean);
};

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const getDetalleTotalCajas = (detalle) =>
  parseInt(
    detalle?.cajas ??
      detalle?.totalCajas ??
      detalle?.total_cajas ??
      detalle?.produccion?.totalCajas ??
      detalle?.produccion?.total_cajas ??
      0,
    10,
  ) || 0;

const getDetallePesoBasculaTotal = (detalle) =>
  parseFloat(
    detalle?.pesoBasculaKg ??
      detalle?.peso_bascula_kg ??
      detalle?.produccion?.pesoBasculaKg ??
      detalle?.produccion?.peso_bascula_kg ??
      0,
  ) || 0;

const getDetallePesoBasculaVisible = (detalle, cajasVisibles = null) => {
  const pesoBasculaTotal = getDetallePesoBasculaTotal(detalle);
  if (pesoBasculaTotal <= 0) return 0;

  const totalCajasPallet = getDetalleTotalCajas(detalle);
  const cajasDetalle =
    cajasVisibles == null ? totalCajasPallet : parseInt(cajasVisibles, 10) || 0;

  if (totalCajasPallet <= 0 || cajasDetalle <= 0) {
    return pesoBasculaTotal;
  }

  return (pesoBasculaTotal / totalCajasPallet) * cajasDetalle;
};

const getDetallePesoVisible = (detalle, cajasVisibles = null) => {
  const pesoBascula = getDetallePesoBasculaVisible(detalle, cajasVisibles);
  if (pesoBascula > 0) return pesoBascula;

  const pesoEstimado = parseFloat(
    detalle?.pesoKg ??
      detalle?.peso_kg ??
      detalle?.produccion?.pesoNetoKg ??
      detalle?.produccion?.peso_neto_kg ??
      0,
  );

  return Number.isFinite(pesoEstimado) ? pesoEstimado : 0;
};

const getEmbarquePesoVisible = (embarque, useFilteredDetails = false) => {
  if (useFilteredDetails) {
    const detallesFiltrados = Array.isArray(embarque?.detallesFiltrados)
      ? embarque.detallesFiltrados
      : [];

    return detallesFiltrados.reduce((sum, detalle) => {
      const subDetallesFiltrados = Array.isArray(detalle?._filteredSubDetalles)
        ? detalle._filteredSubDetalles
        : [];

      const cajasVisibles =
        subDetallesFiltrados.length > 0
          ? subDetallesFiltrados.reduce(
              (subSum, subDetalle) =>
                subSum +
                (parseInt(
                  subDetalle?.totalCajas ?? subDetalle?.total_cajas ?? 0,
                  10,
                ) || 0),
              0,
            )
          : parseInt(detalle?.cajas ?? detalle?.totalCajas ?? 0, 10) || 0;

      return sum + getDetallePesoVisible(detalle, cajasVisibles);
    }, 0);
  }

  const pesoBascula = parseFloat(embarque?.pesoBasculaTotalKg || 0);
  if (Number.isFinite(pesoBascula) && pesoBascula > 0) return pesoBascula;

  const pesoEstimado = parseFloat(
    embarque?.pesoTotalKg ?? embarque?.peso_total_kg ?? 0,
  );
  return Number.isFinite(pesoEstimado) ? pesoEstimado : 0;
};

const getPesoVisibleEmbarque = (item) => {
  const pesoBascula = parseFloat(
    item?.pesoBasculaKg ?? item?.peso_bascula_kg ?? 0,
  );

  if (Number.isFinite(pesoBascula) && pesoBascula > 0) {
    return pesoBascula;
  }

  const pesoEstimado = parseFloat(item?.pesoNetoKg ?? item?.peso_neto_kg ?? 0);
  return Number.isFinite(pesoEstimado) ? pesoEstimado : 0;
};

const toDataUrl = async (src) => {
  if (!src) return null;
  if (String(src).startsWith("data:")) return src;

  const resolvedSrc = /^https?:\/\//i.test(src)
    ? src
    : `${window.location.origin}${String(src).startsWith("/") ? "" : "/"}${src}`;

  const response = await fetch(resolvedSrc);
  const blob = await response.blob();

  return await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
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

// Mantener la misma regla de Produccion para Lote Empaque.
const getLoteEmpaqueLikeProduccion = (item) =>
  item?.loteProductoTerminado ||
  item?.lote_producto_terminado ||
  item?.recepcion?.loteProductoTerminado ||
  item?.recepcion?.lote_producto_terminado ||
  "";

const extractMixtureStructure = (observaciones) => {
  if (!observaciones || typeof observaciones !== "string") return null;
  if (!observaciones.includes('"type":"mixture"')) return null;

  const start = observaciones.indexOf("{");
  const end = observaciones.lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  try {
    const parsed = JSON.parse(observaciones.slice(start, end + 1));
    return parsed?.type === "mixture" ? parsed : null;
  } catch {
    return null;
  }
};

const extractMixSourceColaId = (observaciones) => {
  if (!observaciones || typeof observaciones !== "string") return null;
  const match = observaciones.match(/MIXSRC:(\d+)/);
  if (!match) return null;
  const id = parseInt(match[1], 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const formatDateMx = (value) => {
  if (!value) return "-";
  const source = String(value);
  const date = new Date(source.includes("T") ? source : `${source}T00:00:00`);
  if (Number.isNaN(date.getTime())) return source;
  return date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const resolveSubProductionDateRaw = (sub) =>
  sub?.fechaProduccion ||
  sub?.fecha_produccion ||
  sub?.proceso?.fechaProceso ||
  sub?.proceso?.fecha_proceso ||
  sub?.proceso?.fechaEntrada ||
  sub?.proceso?.fecha_entrada ||
  null;

const resolvePalletProductionDateRaw = (detalle, prodDetalles = []) => {
  const rawDetailDates = Array.isArray(prodDetalles)
    ? prodDetalles
        .map((sub) => resolveSubProductionDateRaw(sub))
        .filter(Boolean)
    : [];

  // En pallets mixtos/multi-entrada priorizamos la fecha de cada entrada.
  if (rawDetailDates.length > 0) {
    return rawDetailDates[0];
  }

  return (
    detalle?.fechaProduccion ||
    detalle?.fecha_produccion ||
    detalle?.produccion?.fechaProduccion ||
    detalle?.produccion?.fecha_produccion ||
    detalle?.produccion?.proceso?.fechaProceso ||
    detalle?.produccion?.proceso?.fecha_proceso ||
    detalle?.produccion?.proceso?.fechaEntrada ||
    detalle?.produccion?.proceso?.fecha_entrada ||
    null
  );
};

const buildPalletDetailRows = (p) => {
  const rowsFromDetalle = Array.isArray(p?.detalles)
    ? p.detalles
        .map((d) => {
          const prod = d?.proceso?.productor;
          const folioRecepcion =
            d?.proceso?.recepcion?.folioRecepcion ||
            d?.proceso?.recepcion?.folio_recepcion ||
            p?.proceso?.recepcion?.folioRecepcion ||
            p?.proceso?.recepcion?.folio_recepcion ||
            "-";
          return {
            numeroEntrada: d?.numeroEntrada || d?.numero_entrada || 0,
            folioRecepcion,
            productor: prod
              ? `${prod.nombre || ""} ${prod.apellido || ""}`.trim()
              : "-",
            lote:
              d?.proceso?.lote?.nombre ||
              d?.proceso?.lote?.numeroLote ||
              d?.proceso?.lote?.numero_lote ||
              "-",
            calibre:
              d?.calibre ||
              d?.proceso?.calibre ||
              d?.produccion?.calibre ||
              p?.calibre ||
              "-",
            fechaProduccion:
              formatDateMx(resolveSubProductionDateRaw(d)) || "-",
            totalCajas: Number(d?.totalCajas || d?.total_cajas || 0),
            pesoNetoKg: Number(
              parseFloat(d?.pesoNetoKg || d?.peso_neto_kg || 0),
            ),
          };
        })
        .filter(
          (row) =>
            row.productor !== "-" ||
            row.fechaProduccion !== "-" ||
            row.totalCajas > 0 ||
            row.pesoNetoKg > 0,
        )
    : [];

  if (rowsFromDetalle.length > 0) return rowsFromDetalle;

  return [
    {
      numeroEntrada: 1,
      folioRecepcion:
        p?.proceso?.recepcion?.folioRecepcion ||
        p?.proceso?.recepcion?.folio_recepcion ||
        "-",
      productor: getProductor(p) || "-",
      lote: getLote(p) || "-",
      calibre: p?.calibre || p?.proceso?.calibre || "-",
      fechaProduccion:
        formatDateMx(
          p?.fechaProduccion ||
            p?.fecha_produccion ||
            p?.proceso?.fechaProceso ||
            p?.proceso?.fecha_proceso ||
            p?.proceso?.fechaEntrada ||
            p?.proceso?.fecha_entrada ||
            null,
        ) || "-",
      totalCajas: Number(p?.totalCajas || p?.total_cajas || 0),
      pesoNetoKg: Number(parseFloat(p?.pesoNetoKg || p?.peso_neto_kg || 0)),
    },
  ];
};
/* ======= CROQUIS DEL CAMION (HORIZONTAL) ======= */
const TruckCroquis = ({
  espacios,
  posiciones,
  pallets,
  onClickSpace,
  onRemovePallet,
  swapSourcePalletId,
  onSwapSelection,
}) => {
  const cols = Math.ceil(espacios / 2);
  // Numbering goes column by column: top row = 1,3,5... bottom row = 2,4,6...
  const rows = [
    Array.from({ length: cols }, (_, i) => i * 2 + 1).filter(
      (p) => p <= espacios,
    ),
    Array.from({ length: cols }, (_, i) => i * 2 + 2).filter(
      (p) => p <= espacios,
    ),
  ];

  const posToPallet = useMemo(() => {
    const m = new Map();
    posiciones.forEach((pos, palletId) => {
      const pallet = pallets.find((p) => p.id === palletId);
      if (pallet) m.set(pos, pallet);
    });
    return m;
  }, [posiciones, pallets]);

  const assigned = posiciones.size;
  const pct = espacios > 0 ? Math.round((assigned / espacios) * 100) : 0;

  return (
    <div className='flex flex-col gap-5'>
      {/* Header + Legend */}
      <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <div className='p-2.5 bg-linear-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/25'>
            <Truck className='w-5 h-5 text-white' />
          </div>
          <div>
            <h4 className='text-base font-bold text-gray-800 dark:text-white'>
              Croquis de Carga
            </h4>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {swapSourcePalletId
                ? "Toca otro pallet para intercambiar posiciones"
                : `${assigned} de ${espacios} posiciones asignadas · Toca un pallet para intercambiar o una posición vacía para asignar`}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-4'>
          {swapSourcePalletId && (
            <div className='flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700'>
              <ArrowLeftRight className='w-4 h-4 text-amber-600 dark:text-amber-400' />
              <span className='text-xs font-semibold text-amber-700 dark:text-amber-300'>
                Modo intercambio
              </span>
            </div>
          )}
          <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400'>
            <div className='w-5 h-5 border-2 border-dashed border-gray-300 dark:border-gray-500 rounded-md' />
            <span>Disponible</span>
          </div>
          <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400'>
            <div className='w-5 h-5 bg-blue-100 dark:bg-blue-900/40 border-2 border-blue-400 dark:border-blue-500 rounded-md' />
            <span>Asignado</span>
          </div>
          {swapSourcePalletId && (
            <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400'>
              <div className='w-5 h-5 bg-amber-100 dark:bg-amber-900/40 border-2 border-amber-500 dark:border-amber-400 rounded-md' />
              <span>Origen</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className='flex items-center justify-between text-sm mb-2'>
          <span className='text-gray-600 dark:text-gray-400 font-medium'>
            Capacidad del trailer
          </span>
          <span
            className={`font-bold text-base ${pct >= 80 ? "text-green-600 dark:text-green-400" : pct >= 50 ? "text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400"}`}
          >
            {pct}%
          </span>
        </div>
        <div className='h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden'>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={`h-full rounded-full ${pct >= 80 ? "bg-linear-to-r from-green-400 to-emerald-500" : pct >= 50 ? "bg-linear-to-r from-blue-400 to-indigo-500" : "bg-linear-to-r from-gray-300 to-gray-400 dark:from-gray-500 dark:to-gray-400"}`}
          />
        </div>
      </div>

      {/* Horizontal Truck */}
      <div className='flex items-stretch gap-0 w-full overflow-x-auto pb-3'>
        {/* Cab */}
        <div className='shrink-0 flex items-center'>
          <div className='w-20 bg-linear-to-r from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700 rounded-l-3xl border-2 border-r-0 border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center self-stretch gap-1'>
            <Truck className='w-7 h-7 text-gray-500 dark:text-gray-400' />
            <span className='text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider'>
              Cab
            </span>
          </div>
        </div>

        {/* Trailer body */}
        <div className='flex-1 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800/80 shadow-inner overflow-hidden'>
          <div className='overflow-x-auto'>
            <div className='min-w-fit'>
              {rows.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className={`flex ${rowIdx === 0 ? "border-b-2 border-gray-300 dark:border-gray-600" : ""}`}
                >
                  {row.map((pos) => {
                    const pallet = posToPallet.get(pos);
                    return (
                      <motion.div
                        key={pos}
                        whileHover={!pallet ? { scale: 1.02 } : {}}
                        whileTap={!pallet ? { scale: 0.97 } : {}}
                        onClick={() => {
                          if (!pallet) {
                            onClickSpace?.(pos);
                          } else if (onSwapSelection) {
                            onSwapSelection(pallet.id);
                          }
                        }}
                        className={`group relative flex flex-col items-center justify-center min-w-[130px] w-[130px] h-[110px] border-r border-gray-200 dark:border-gray-700 last:border-r-0 transition-all duration-200 cursor-pointer ${
                          pallet
                            ? swapSourcePalletId === pallet.id
                              ? "bg-linear-to-br from-amber-50 to-amber-50 dark:from-amber-900/40 dark:to-amber-900/30 ring-inset ring-2 ring-amber-500 dark:ring-amber-400"
                              : "bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/20 ring-inset ring-1 ring-blue-200 dark:ring-blue-800 hover:ring-2 hover:ring-emerald-400"
                            : "hover:bg-blue-50/60 dark:hover:bg-blue-900/20"
                        }`}
                        title={
                          pallet
                            ? `Pallet ${pallet.numeroPallet} — ${getVariedad(pallet)}${swapSourcePalletId === pallet.id ? " (origen del intercambio)" : ""}`
                            : `Clic para asignar posicion ${pos}`
                        }
                      >
                        {/* Position number */}
                        <span
                          className={`absolute top-1.5 left-2 font-mono font-bold ${pallet ? "text-xs text-blue-400 dark:text-blue-500" : "text-xs text-gray-300 dark:text-gray-600"}`}
                        >
                          {pos}
                        </span>
                        {pallet ? (
                          <>
                            <div className='w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-800/50 flex items-center justify-center mb-1.5'>
                              <Package className='w-5 h-5 text-blue-600 dark:text-blue-400' />
                            </div>
                            <span className='font-mono font-bold text-blue-800 dark:text-blue-200 text-sm leading-none'>
                              {pallet.numeroPallet}
                            </span>
                            <span className='text-[11px] text-gray-500 dark:text-gray-400 truncate max-w-[115px] text-center leading-tight mt-1'>
                              {getVariedad(pallet)}
                            </span>
                            <span className='text-[10px] text-gray-400 dark:text-gray-500 mt-0.5'>
                              {pallet.totalCajas} cajas
                            </span>
                            <button
                              type='button'
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemovePallet(pallet.id);
                              }}
                              className='absolute top-1 right-1 p-1 text-red-400 hover:text-white hover:bg-red-500 rounded-lg transition-all opacity-0 group-hover:opacity-100 shadow-sm'
                              title='Quitar pallet'
                            >
                              <X className='w-3.5 h-3.5' />
                            </button>
                          </>
                        ) : (
                          <div className='flex flex-col items-center opacity-25 group-hover:opacity-80 transition-all duration-200'>
                            <div className='w-10 h-10 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center mb-1 group-hover:border-blue-400 dark:group-hover:border-blue-500 transition-colors'>
                              <Plus className='w-5 h-5 text-gray-400 dark:text-gray-500 group-hover:text-blue-500 transition-colors' />
                            </div>
                            <span className='text-xs text-gray-400 dark:text-gray-500 font-medium'>
                              Vacio
                            </span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Doors */}
        <div className='shrink-0 flex flex-col items-center justify-center gap-2'>
          <div className='w-5 flex-1 max-h-20 bg-linear-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-500 rounded-r-xl border-2 border-l-0 border-gray-400 dark:border-gray-500' />
          <div className='w-5 flex-1 max-h-20 bg-linear-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-500 rounded-r-xl border-2 border-l-0 border-gray-400 dark:border-gray-500' />
        </div>
      </div>

      {/* Labels */}
      <div className='flex justify-between text-xs text-gray-400 dark:text-gray-500 font-semibold tracking-widest uppercase px-20'>
        <span>Cabina</span>
        <span>Puertas</span>
      </div>
    </div>
  );
};
/* ======= PALLET PICKER MODAL ======= */
const PalletPickerModal = ({
  isOpen,
  position,
  pallets,
  assignedIds,
  onSelect,
  onClose,
}) => {
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (isOpen) setSearch("");
  }, [isOpen]);

  if (!isOpen) return null;

  const available = pallets.filter((p) => !assignedIds.has(p.id));
  const filtered = available.filter((p) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      (p.numeroPallet || "").toLowerCase().includes(s) ||
      getVariedad(p).toLowerCase().includes(s) ||
      getProductor(p).toLowerCase().includes(s) ||
      String(p.totalCajas || "").includes(s)
    );
  });

  return (
    <div className='fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden'
      >
        {/* Header */}
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-750'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-xl'>
                <span className='text-lg font-bold text-blue-700 dark:text-blue-300'>
                  {position}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
                  Asignar Pallet — Posicion {position}
                </h3>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  {available.length} pallets disponibles en cuarto frio
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
              title='Cerrar'
            >
              <X className='w-5 h-5 text-gray-500' />
            </button>
          </div>
          {/* Search */}
          <div className='relative mt-3'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Buscar por pallet, variedad, productor...'
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              autoFocus
            />
          </div>
        </div>

        {/* Pallet list */}
        <div className='flex-1 overflow-y-auto min-h-0'>
          {filtered.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 text-gray-400'>
              <Package className='w-10 h-10 mb-2 opacity-40' />
              <p className='text-sm font-medium'>
                {search ? "Sin resultados" : "No hay pallets disponibles"}
              </p>
              {search && (
                <p className='text-xs mt-1'>Intenta con otra busqueda</p>
              )}
            </div>
          ) : (
            <div className='divide-y divide-gray-100 dark:divide-gray-700'>
              {filtered.map((p) => (
                <button
                  key={p.id}
                  type='button'
                  onClick={() => onSelect(p.id)}
                  className='w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group'
                >
                  <div className='shrink-0 w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 transition-colors'>
                    <Package className='w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono font-bold text-sm text-gray-800 dark:text-gray-200'>
                        {p.numeroPallet}
                      </span>
                      {p.isCola && (
                        <span className='text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded-full font-medium'>
                          Cola
                        </span>
                      )}
                    </div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                      {getVariedad(p)}
                      {getProductor(p) ? ` · ${getProductor(p)}` : ""}
                      {getLote(p) ? ` · ${getLote(p)}` : ""}
                    </p>
                  </div>
                  <div className='shrink-0 text-right'>
                    <p className='text-sm font-semibold text-gray-700 dark:text-gray-300'>
                      {p.totalCajas}{" "}
                      <span className='text-xs font-normal text-gray-400'>
                        cajas
                      </span>
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                      {(parseFloat(p.pesoNetoKg) || 0).toFixed(1)} kg
                    </p>
                  </div>
                  <ChevronRight className='w-4 h-4 text-gray-300 group-hover:text-blue-400 transition-colors shrink-0' />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className='px-5 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            className='w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium text-sm'
          >
            Cancelar
          </button>
        </div>
      </motion.div>
    </div>
  );
};
/* ======= PRE-EMBARQUE SCANNER MODAL ======= */
const preEmbarqueStatusConfig = {
  abierto: {
    label: "Abierto",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  completado: {
    label: "Completado",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  cancelado: {
    label: "Cancelado",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const PreEmbarqueScannerModal = ({
  isOpen,
  preEmbarqueId,
  onClose,
  hookRef,
  onCreated,
  alert,
  confirmAction,
}) => {
  const [qrInput, setQrInput] = useState("");
  const [preEmbarque, setPreEmbarque] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [scanLog, setScanLog] = useState([]);
  const [scanningQr, setScanningQr] = useState(false);
  const [cameraMode, setCameraMode] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [lastScanResult, setLastScanResult] = useState(null);
  const lastScanTimerRef = useRef(null);
  const inputRef = useRef(null);
  const scannerRef = useRef(null);
  const scanningRef = useRef(false);
  const cameraScanRef = useRef(null);

  // Setup phase state (when no preEmbarqueId)
  const [setupForm, setSetupForm] = useState({
    espaciosCaja: 22,
    observaciones: "",
  });
  const [creating, setCreating] = useState(false);
  const [activeId, setActiveId] = useState(preEmbarqueId);
  const [expandedPalletId, setExpandedPalletId] = useState(null);
  const [swapSourcePalletId, setSwapSourcePalletId] = useState(null);

  const isSetupPhase = !activeId;

  const loadData = useCallback(async () => {
    const idToLoad = activeId;
    if (!idToLoad) return;
    setLoadingData(true);
    try {
      const data = await hookRef.current.fetchPreEmbarque(idToLoad);
      setPreEmbarque(data);
    } catch (err) {
      alert?.error?.("Error al cargar pre-embarque: " + (err.message || ""));
    } finally {
      setLoadingData(false);
    }
  }, [activeId, hookRef, alert]);

  useEffect(() => {
    if (isOpen) {
      setActiveId(preEmbarqueId);
      setScanLog([]);
      setSetupForm({ espaciosCaja: 22, observaciones: "" });
      setCreating(false);
      setExpandedPalletId(null);
      setSwapSourcePalletId(null);
    }
    if (!isOpen) {
      setPreEmbarque(null);
      setQrInput("");
      setActiveId(null);
      setCameraMode(false);
      setCameraReady(false);
      setExpandedPalletId(null);
      setSwapSourcePalletId(null);
    }
  }, [isOpen, preEmbarqueId]);

  useEffect(() => {
    if (isOpen && activeId) {
      loadData();
    }
  }, [isOpen, activeId, loadData]);

  useEffect(() => {
    if (isOpen && !loadingData && !isSetupPhase) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, loadingData, isSetupPhase]);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const result = await hookRef.current.createPreEmbarque(setupForm);
      if (result?.data?.id) {
        setActiveId(result.data.id);
        alert?.success?.("Pre-embarque creado — Listo para escanear");
        onCreated?.();
      } else {
        alert?.error?.("No se pudo crear el pre-embarque");
      }
    } catch (err) {
      alert?.error?.(err.message || "Error al crear pre-embarque");
    } finally {
      setCreating(false);
    }
  };

  const { posiciones, pallets } = useMemo(() => {
    if (!preEmbarque?.detalles) return { posiciones: new Map(), pallets: [] };
    const pos = new Map();
    const pals = [];
    preEmbarque.detalles.forEach((d) => {
      const prod = d.produccion;
      if (prod) {
        const prodId = prod.id || d.produccionId;
        pos.set(prodId, d.posicionCarga);
        pals.push(prod);
      }
    });
    return { posiciones: pos, pallets: pals };
  }, [preEmbarque]);

  const handleScan = async (e) => {
    e.preventDefault();
    // Read directly from DOM for fast PDA/QR scanners that type faster than React state
    const code = (inputRef.current?.value || qrInput || "").trim();
    if (!code || !activeId) return;
    setQrInput("");
    if (inputRef.current) inputRef.current.value = "";
    setScanningQr(true);

    try {
      const result = await hookRef.current.scanPallet(activeId, code);
      const palletName =
        result.data?.pallet?.numeroPallet ||
        result.data?.pallet?.numero_pallet ||
        "";
      const msg = result.message || `Pallet ${palletName} escaneado`;
      setScanLog((prev) => [
        {
          time: new Date(),
          success: true,
          message: msg,
          pallet: palletName,
          position: result.data?.posicion,
        },
        ...prev,
      ]);
      flashScanResult(true, msg, palletName);
      await loadData();
    } catch (err) {
      const msg = err.message || "Error al escanear";
      setScanLog((prev) => [
        {
          time: new Date(),
          success: false,
          message: msg,
          qr: code,
        },
        ...prev,
      ]);
      flashScanResult(false, msg, null);
    } finally {
      setScanningQr(false);
    }

    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleRemove = async (produccionId) => {
    if (!activeId) return;
    try {
      await hookRef.current.removePallet(activeId, produccionId);
      setExpandedPalletId((prev) => (prev === produccionId ? null : prev));
      await loadData();
      setScanLog((prev) => [
        {
          time: new Date(),
          success: true,
          message: "Pallet removido del pre-embarque",
        },
        ...prev,
      ]);
    } catch (err) {
      alert?.error?.(err.message || "Error al remover pallet");
    }
  };

  const handleSwapSelection = async (produccionId) => {
    if (!activeId) return;

    if (!swapSourcePalletId) {
      setSwapSourcePalletId(produccionId);
      const pallet = pallets.find((p) => p.id === produccionId);
      alert?.success?.(
        `Selecciona otro pallet para intercambiar la posición de ${pallet?.numeroPallet || "el pallet"}`,
      );
      return;
    }

    if (swapSourcePalletId === produccionId) {
      setSwapSourcePalletId(null);
      alert?.success?.("Selección de intercambio cancelada");
      return;
    }

    const source = pallets.find((p) => p.id === swapSourcePalletId);
    const target = pallets.find((p) => p.id === produccionId);
    const confirmed = confirmAction
      ? await confirmAction({
          title: "Intercambiar posiciones",
          message: `¿Intercambiar la posición de ${source?.numeroPallet || "un pallet"} con ${target?.numeroPallet || "otro pallet"}?`,
          confirmText: "Sí, intercambiar",
          cancelText: "Cancelar",
        })
      : true;

    if (!confirmed) return;

    try {
      await hookRef.current.swapPalletPositions(
        activeId,
        swapSourcePalletId,
        produccionId,
      );
      setSwapSourcePalletId(null);
      await loadData();
      alert?.success?.("Posiciones de pallets intercambiadas");
    } catch (err) {
      alert?.error?.(err.message || "Error al intercambiar posiciones");
    }
  };

  // Helper to flash scan result on screen
  const flashScanResult = useCallback((success, message, pallet) => {
    if (lastScanTimerRef.current) clearTimeout(lastScanTimerRef.current);
    setLastScanResult({ success, message, pallet, time: new Date() });
    lastScanTimerRef.current = setTimeout(() => setLastScanResult(null), 4000);
  }, []);

  // ─── Camera QR Scanner ───
  const handleCameraScan = useCallback(
    async (decodedText) => {
      const code = decodedText?.trim();
      if (!code || !activeId || scanningRef.current) return;
      scanningRef.current = true;
      setScanningQr(true);
      try {
        const result = await hookRef.current.scanPallet(activeId, code);
        const palletName =
          result.data?.pallet?.numeroPallet ||
          result.data?.pallet?.numero_pallet ||
          "";
        const msg = result.message || `Pallet ${palletName} escaneado`;
        setScanLog((prev) => [
          {
            time: new Date(),
            success: true,
            message: msg,
            pallet: palletName,
            position: result.data?.posicion,
          },
          ...prev,
        ]);
        flashScanResult(true, msg, palletName);
        await loadData();
      } catch (err) {
        const msg = err.message || "Error al escanear";
        setScanLog((prev) => [
          {
            time: new Date(),
            success: false,
            message: msg,
            qr: code,
          },
          ...prev,
        ]);
        flashScanResult(false, msg, null);
      } finally {
        scanningRef.current = false;
        setScanningQr(false);
      }
    },
    [activeId, hookRef, loadData, flashScanResult],
  );

  // Keep ref updated so camera callback always calls latest version
  cameraScanRef.current = handleCameraScan;

  const startCamera = useCallback(async () => {
    if (scannerRef.current) return;
    const containerId = "qr-camera-reader";
    try {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
        (decodedText) => {
          cameraScanRef.current?.(decodedText);
        },
        () => {},
      );
      setCameraReady(true);
    } catch (err) {
      alert?.error?.(
        "No se pudo acceder a la cámara: " + (err?.message || err),
      );
      setCameraMode(false);
      scannerRef.current = null;
    }
  }, [alert]);

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (_) {}
      scannerRef.current = null;
    }
    setCameraReady(false);
  }, []);

  useEffect(() => {
    if (cameraMode && activeId) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
      if (lastScanTimerRef.current) clearTimeout(lastScanTimerRef.current);
    };
  }, [cameraMode, activeId]);

  const toggleCameraMode = () => {
    setCameraMode((prev) => !prev);
  };

  if (!isOpen) return null;

  const totalEscaneados = preEmbarque?.detalles?.length || 0;
  const totalEspacios = preEmbarque?.espaciosCaja || 22;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full h-[97vh] max-w-[98vw] flex flex-col overflow-hidden'
      >
        {/* Header */}
        <div className='p-5 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-purple-50/80 to-indigo-50/50 dark:from-gray-800 dark:to-gray-750'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg'>
                <QrCode className='w-6 h-6 text-purple-600 dark:text-purple-400' />
              </div>
              <div>
                <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
                  Escaner Pre-Embarque
                </h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  {isSetupPhase
                    ? "Configura el pre-embarque antes de escanear"
                    : `${preEmbarque?.folioPreEmbarque || "Cargando..."} · ${totalEscaneados} de ${totalEspacios} posiciones`}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
            >
              <X className='w-5 h-5' />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className='flex-1 overflow-y-auto p-6 min-h-0 space-y-5'>
          {/* SETUP PHASE - configure before creating */}
          {isSetupPhase ? (
            <motion.div
              key='setup'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='max-w-lg mx-auto space-y-6 py-8'
            >
              <div className='text-center mb-6'>
                <div className='w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4'>
                  <QrCode className='w-8 h-8 text-purple-600 dark:text-purple-400' />
                </div>
                <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
                  Configurar Pre-Embarque
                </h3>
                <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                  Define los espacios del trailer antes de empezar a escanear
                </p>
              </div>

              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Espacios en Caja (trailer)
                  </label>
                  <input
                    type='number'
                    min='1'
                    max='50'
                    value={setupForm.espaciosCaja}
                    onChange={(e) =>
                      setSetupForm((f) => ({
                        ...f,
                        espaciosCaja: parseInt(e.target.value) || 22,
                      }))
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-purple-500 transition-colors'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Observaciones (opcional)
                  </label>
                  <textarea
                    value={setupForm.observaciones}
                    onChange={(e) =>
                      setSetupForm((f) => ({
                        ...f,
                        observaciones: e.target.value,
                      }))
                    }
                    rows={3}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-purple-500 transition-colors resize-none'
                    placeholder='Notas sobre este pre-embarque...'
                  />
                </div>
              </div>

              <div className='flex gap-3 pt-2'>
                <button
                  onClick={onClose}
                  className='flex-1 px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreate}
                  disabled={creating}
                  className='flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-purple-600/20'
                >
                  {creating ? (
                    "Creando..."
                  ) : (
                    <>
                      <ScanLine className='w-4 h-4' /> Crear y Escanear
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ) : loadingData && !preEmbarque ? (
            <div className='flex items-center justify-center py-16'>
              <div className='text-center'>
                <div className='animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-3' />
                <span className='text-gray-400'>Cargando pre-embarque...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Info Banner */}
              {scanLog.length === 0 && (
                <div className='max-w-2xl mx-auto bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/40 rounded-xl p-4'>
                  <div className='flex items-start gap-3'>
                    <QrCode className='w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0' />
                    <div className='text-sm text-purple-800 dark:text-purple-300'>
                      <p className='font-medium mb-1'>
                        Escaneando pallets de Producción / Cuarto Frío
                      </p>
                      <p className='text-purple-600 dark:text-purple-400'>
                        Usa la lectora/PDA, la cámara del celular, o escribe el
                        código manualmente. Cada pallet escaneado se asigna
                        automáticamente a la siguiente posición.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Mode Toggle: PDA / Camera */}
              <div className='max-w-2xl mx-auto flex items-center justify-center gap-2'>
                <button
                  type='button'
                  onClick={() => {
                    setCameraMode(false);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    !cameraMode
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  <Keyboard className='w-4 h-4' /> PDA / Manual
                </button>
                <button
                  type='button'
                  onClick={toggleCameraMode}
                  disabled={totalEscaneados >= totalEspacios}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${
                    cameraMode
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  <Camera className='w-4 h-4' /> Cámara Celular
                </button>
              </div>

              {/* Camera Scanner */}
              {cameraMode && (
                <div className='max-w-md mx-auto space-y-2'>
                  <div className='relative rounded-xl overflow-hidden border-2 border-purple-400 dark:border-purple-600 bg-black'>
                    <div
                      id='qr-camera-reader'
                      className='w-full'
                      style={{ maxHeight: "280px" }}
                    />
                    {!cameraReady && (
                      <div className='absolute inset-0 flex items-center justify-center bg-gray-900/80'>
                        <div className='text-center'>
                          <div className='animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-3' />
                          <span className='text-white text-sm'>
                            Iniciando cámara...
                          </span>
                        </div>
                      </div>
                    )}
                    {scanningQr && (
                      <div className='absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse flex items-center gap-1.5'>
                        <div className='w-2 h-2 bg-white rounded-full' />{" "}
                        Procesando...
                      </div>
                    )}
                  </div>
                  {/* Scan result feedback banner */}
                  <AnimatePresence>
                    {lastScanResult && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${
                          lastScanResult.success
                            ? "bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200 border border-green-300 dark:border-green-700"
                            : "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 border border-red-300 dark:border-red-700"
                        }`}
                      >
                        {lastScanResult.success ? (
                          <CheckCircle2 className='w-5 h-5 shrink-0' />
                        ) : (
                          <XCircle className='w-5 h-5 shrink-0' />
                        )}
                        <span className='flex-1'>{lastScanResult.message}</span>
                        <button
                          type='button'
                          onClick={() => setLastScanResult(null)}
                          className='p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10'
                        >
                          <X className='w-3.5 h-3.5' />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {/* Compact last scans visible under camera */}
                  {scanLog.length > 0 && (
                    <div className='max-h-24 overflow-y-auto space-y-0.5'>
                      {scanLog.slice(0, 3).map((log, i) => (
                        <div
                          key={i}
                          className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs ${
                            log.success
                              ? "text-green-700 dark:text-green-300"
                              : "text-red-700 dark:text-red-300"
                          }`}
                        >
                          {log.success ? (
                            <CheckCircle2 className='w-3 h-3 shrink-0' />
                          ) : (
                            <XCircle className='w-3 h-3 shrink-0' />
                          )}
                          <span className='truncate'>{log.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className='text-xs text-center text-gray-500 dark:text-gray-400'>
                    Apunta la cámara al código QR del pallet
                  </p>
                </div>
              )}

              {/* PDA / Manual Input */}
              {!cameraMode && (
                <form onSubmit={handleScan} className='max-w-2xl mx-auto'>
                  <div className='flex gap-3'>
                    <div className='flex-1 relative'>
                      <ScanLine
                        className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${scanningQr ? "text-amber-500 animate-pulse" : "text-purple-400"}`}
                      />
                      <input
                        ref={inputRef}
                        value={qrInput}
                        onChange={(e) => setQrInput(e.target.value)}
                        inputMode='none'
                        autoComplete='off'
                        autoCorrect='off'
                        autoCapitalize='off'
                        spellCheck={false}
                        placeholder='Esperando lectura PDA...'
                        className={`w-full pl-11 pr-4 py-3 border-2 ${scanningQr ? "border-amber-400 dark:border-amber-500" : "border-purple-300 dark:border-purple-600"} dark:bg-gray-700 dark:text-white rounded-xl text-base font-mono focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors`}
                        autoFocus
                        disabled={
                          scanningQr ||
                          totalEscaneados >= totalEspacios ||
                          preEmbarque?.status !== "abierto"
                        }
                      />
                      {scanningQr && (
                        <div className='absolute right-3 top-1/2 -translate-y-1/2'>
                          <div className='w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                        </div>
                      )}
                    </div>
                    <button
                      type='submit'
                      disabled={scanningQr || totalEscaneados >= totalEspacios}
                      className='px-6 py-3 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl transition-all font-medium disabled:opacity-50 shadow-lg shadow-purple-600/20 flex items-center gap-2'
                    >
                      <QrCode className='w-5 h-5' />{" "}
                      {scanningQr ? "Escaneando..." : "Escanear"}
                    </button>
                  </div>
                  {totalEscaneados >= totalEspacios && (
                    <p className='text-sm text-amber-600 dark:text-amber-400 mt-2 text-center font-medium'>
                      Pre-embarque lleno — No hay mas posiciones disponibles
                    </p>
                  )}
                </form>
              )}

              {/* Progress Bar */}
              <div className='max-w-2xl mx-auto'>
                <div className='flex items-center justify-between mb-1.5'>
                  <span className='text-xs font-semibold text-gray-600 dark:text-gray-400'>
                    {totalEscaneados} / {totalEspacios} posiciones
                  </span>
                  <span className='text-xs font-medium text-purple-600 dark:text-purple-400'>
                    {Math.round((totalEscaneados / totalEspacios) * 100)}%
                  </span>
                </div>
                <div className='w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden'>
                  <div
                    className='h-full bg-linear-to-r from-purple-500 to-purple-600 rounded-full transition-all duration-500'
                    style={{
                      width: `${Math.min((totalEscaneados / totalEspacios) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Scan Log */}
              {scanLog.length > 0 && (
                <div className='max-w-2xl mx-auto'>
                  <h4 className='text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2'>
                    Historial de escaneo
                  </h4>
                  <div className='max-h-32 overflow-y-auto space-y-1'>
                    {scanLog.map((log, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${
                          log.success
                            ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                            : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300"
                        }`}
                      >
                        {log.success ? (
                          <CheckCircle2 className='w-4 h-4 shrink-0' />
                        ) : (
                          <XCircle className='w-4 h-4 shrink-0' />
                        )}
                        <span className='text-xs font-mono text-gray-400 dark:text-gray-500'>
                          {log.time.toLocaleTimeString()}
                        </span>
                        <span className='flex-1 truncate'>{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Truck Croquis */}
              <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-5'>
                <TruckCroquis
                  espacios={totalEspacios}
                  posiciones={posiciones}
                  pallets={pallets}
                  onClickSpace={null}
                  onRemovePallet={handleRemove}
                  swapSourcePalletId={swapSourcePalletId}
                  onSwapSelection={handleSwapSelection}
                />
              </div>

              {/* Scanned pallets summary */}
              {posiciones.size > 0 && (
                <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'>
                  <div className='px-4 py-2.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 flex items-center justify-between'>
                    <h4 className='text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2'>
                      <Package className='w-3.5 h-3.5' />
                      Pallets Escaneados (desde Producción)
                    </h4>
                    <span className='text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full font-medium'>
                      {posiciones.size}
                    </span>
                  </div>
                  <div className='max-h-48 overflow-y-auto'>
                    <table className='w-full text-xs'>
                      <thead className='bg-gray-50 dark:bg-gray-700/40 sticky top-0'>
                        <tr>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                            Pos
                          </th>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                            Pallet
                          </th>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400 hidden sm:table-cell'>
                            Variedad
                          </th>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400 hidden md:table-cell'>
                            Mixto
                          </th>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400 hidden lg:table-cell'>
                            Productores
                          </th>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400 hidden xl:table-cell'>
                            Folio recepcion
                          </th>
                          <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400 hidden xl:table-cell'>
                            Fechas produccion
                          </th>
                          <th className='px-3 py-1.5 text-right font-semibold text-gray-500 dark:text-gray-400'>
                            Cajas
                          </th>
                          <th className='px-3 py-1.5 text-center font-semibold text-gray-500 dark:text-gray-400 w-20'>
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                        {[...posiciones.entries()]
                          .sort((a, b) => a[1] - b[1])
                          .map(([prodId, pos]) => {
                            const p = pallets.find((x) => x.id === prodId);
                            if (!p) return null;
                            const detailRows = buildPalletDetailRows(p);
                            const productoresUnicos = [
                              ...new Set(
                                detailRows
                                  .map((row) => row.productor)
                                  .filter((value) => value && value !== "-"),
                              ),
                            ];
                            const fechasUnicas = [
                              ...new Set(
                                detailRows
                                  .map((row) => row.fechaProduccion)
                                  .filter((value) => value && value !== "-"),
                              ),
                            ];
                            const calibresUnicos = [
                              ...new Set(
                                detailRows
                                  .map((row) => row.calibre)
                                  .filter((value) => value && value !== "-"),
                              ),
                            ];
                            const foliosRecepcionUnicos = [
                              ...new Set(
                                detailRows
                                  .map((row) => row.folioRecepcion)
                                  .filter((value) => value && value !== "-"),
                              ),
                            ];
                            const esMixto =
                              Boolean(p.isMixto) ||
                              detailRows.length > 1 ||
                              productoresUnicos.length > 1 ||
                              fechasUnicas.length > 1;
                            const isExpanded = expandedPalletId === prodId;
                            return (
                              <Fragment key={prodId}>
                                <tr className='hover:bg-gray-50 dark:hover:bg-gray-700/30'>
                                  <td className='px-3 py-1.5'>
                                    <span className='font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-800/40 px-1.5 py-0.5 rounded text-[10px]'>
                                      P{pos}
                                    </span>
                                  </td>
                                  <td className='px-3 py-1.5 font-mono font-semibold text-gray-700 dark:text-gray-300'>
                                    {p.numeroPallet}
                                  </td>
                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400 hidden sm:table-cell'>
                                    {getVariedad(p) || "—"}
                                  </td>
                                  <td className='px-3 py-1.5 hidden md:table-cell'>
                                    <span
                                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                        esMixto
                                          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                      }`}
                                    >
                                      {esMixto ? "Mixto" : "Unico"}
                                    </span>
                                  </td>
                                  <td
                                    className='px-3 py-1.5 text-gray-600 dark:text-gray-400 hidden lg:table-cell max-w-[220px] truncate'
                                    title={
                                      productoresUnicos.length > 0
                                        ? productoresUnicos.join(", ")
                                        : "-"
                                    }
                                  >
                                    {productoresUnicos.length > 0
                                      ? productoresUnicos.length === 1
                                        ? productoresUnicos[0]
                                        : `${productoresUnicos.length} productores`
                                      : "-"}
                                  </td>
                                  <td
                                    className='px-3 py-1.5 text-gray-600 dark:text-gray-400 hidden xl:table-cell max-w-[220px] truncate'
                                    title={
                                      foliosRecepcionUnicos.length > 0
                                        ? foliosRecepcionUnicos.join(", ")
                                        : "-"
                                    }
                                  >
                                    {foliosRecepcionUnicos.length > 0
                                      ? foliosRecepcionUnicos.length === 1
                                        ? foliosRecepcionUnicos[0]
                                        : `${foliosRecepcionUnicos.length} folios`
                                      : "-"}
                                  </td>
                                  <td
                                    className='px-3 py-1.5 text-gray-600 dark:text-gray-400 hidden xl:table-cell max-w-[180px] truncate'
                                    title={
                                      fechasUnicas.length > 0
                                        ? fechasUnicas.join(", ")
                                        : "-"
                                    }
                                  >
                                    {fechasUnicas.length > 0
                                      ? fechasUnicas.length === 1
                                        ? fechasUnicas[0]
                                        : `${fechasUnicas.length} fechas`
                                      : "-"}
                                  </td>
                                  <td
                                    className='px-3 py-1.5 text-gray-600 dark:text-gray-400 hidden xl:table-cell max-w-40 truncate'
                                    title={
                                      calibresUnicos.length > 0
                                        ? calibresUnicos.join(", ")
                                        : "-"
                                    }
                                  >
                                    {calibresUnicos.length > 0
                                      ? calibresUnicos.length === 1
                                        ? calibresUnicos[0]
                                        : `${calibresUnicos.length} calibres`
                                      : "-"}
                                  </td>
                                  <td className='px-3 py-1.5 text-right font-medium text-gray-700 dark:text-gray-300'>
                                    {p.totalCajas || "—"}
                                  </td>
                                  <td className='px-3 py-1.5'>
                                    <div className='flex items-center justify-center gap-1'>
                                      <button
                                        type='button'
                                        onClick={() =>
                                          setExpandedPalletId((prev) =>
                                            prev === prodId ? null : prodId,
                                          )
                                        }
                                        className='p-0.5 text-blue-500 hover:text-blue-700 rounded transition-colors'
                                        title='Ver detalle del pallet'
                                        aria-label='Ver detalle del pallet'
                                      >
                                        {isExpanded ? (
                                          <ChevronUp className='w-3.5 h-3.5' />
                                        ) : (
                                          <ChevronDown className='w-3.5 h-3.5' />
                                        )}
                                      </button>
                                      <button
                                        type='button'
                                        onClick={() => handleRemove(prodId)}
                                        className='p-0.5 text-red-400 hover:text-red-600 rounded transition-colors'
                                        title='Quitar pallet'
                                        aria-label='Quitar pallet'
                                      >
                                        <X className='w-3.5 h-3.5' />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                                {isExpanded && (
                                  <tr className='bg-gray-50/70 dark:bg-gray-700/20'>
                                    <td colSpan={10} className='px-3 py-2.5'>
                                      <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'>
                                        <div className='px-3 py-2 border-b border-gray-100 dark:border-gray-700 text-[11px] font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide'>
                                          Detalle del pallet {p.numeroPallet}
                                        </div>
                                        <div className='overflow-x-auto'>
                                          <table className='w-full text-[11px]'>
                                            <thead className='bg-gray-50 dark:bg-gray-700/50'>
                                              <tr>
                                                <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                                                  Entrada
                                                </th>
                                                <button
                                                  type='button'
                                                  onClick={() =>
                                                    handleSwapSelection(prodId)
                                                  }
                                                  className={`p-0.5 rounded transition-colors ${swapSourcePalletId === prodId ? "text-amber-600 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/30" : "text-emerald-500 hover:text-emerald-700"}`}
                                                  title={
                                                    swapSourcePalletId ===
                                                    prodId
                                                      ? "Cancelar intercambio"
                                                      : "Intercambiar posición"
                                                  }
                                                  aria-label={
                                                    swapSourcePalletId ===
                                                    prodId
                                                      ? "Cancelar intercambio"
                                                      : "Intercambiar posición"
                                                  }
                                                >
                                                  <ArrowLeftRight className='w-3.5 h-3.5' />
                                                </button>
                                                <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                                                  Folio recepcion
                                                </th>
                                                <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                                                  Productor
                                                </th>
                                                <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                                                  Lote
                                                </th>
                                                <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                                                  Calibre
                                                </th>
                                                <th className='px-3 py-1.5 text-left font-semibold text-gray-500 dark:text-gray-400'>
                                                  Fecha produccion
                                                </th>
                                                <th className='px-3 py-1.5 text-right font-semibold text-gray-500 dark:text-gray-400'>
                                                  Cajas
                                                </th>
                                                <th className='px-3 py-1.5 text-right font-semibold text-gray-500 dark:text-gray-400'>
                                                  Kg netos
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                              {detailRows.map((row, idx) => (
                                                <tr
                                                  key={`${prodId}-det-${idx}`}
                                                >
                                                  <td className='px-3 py-1.5 text-gray-700 dark:text-gray-300'>
                                                    {row.numeroEntrada ||
                                                      idx + 1}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-gray-700 dark:text-gray-300 font-mono'>
                                                    {row.folioRecepcion || "-"}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-gray-700 dark:text-gray-300'>
                                                    {row.productor || "-"}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400'>
                                                    {row.lote || "-"}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400'>
                                                    {row.calibre || "-"}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-gray-600 dark:text-gray-400'>
                                                    {row.fechaProduccion || "-"}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                                                    {Number(
                                                      row.totalCajas || 0,
                                                    ).toLocaleString("es-MX")}
                                                  </td>
                                                  <td className='px-3 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                                                    {Number(
                                                      row.pesoNetoKg || 0,
                                                    ).toLocaleString("es-MX", {
                                                      minimumFractionDigits: 2,
                                                      maximumFractionDigits: 2,
                                                    })}
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </table>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </Fragment>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer - only when scanning */}
        {!isSetupPhase && (
          <div className='flex items-center justify-between p-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/50'>
            <div className='text-sm text-gray-500 dark:text-gray-400'>
              <span className='font-medium'>{totalEscaneados}</span> pallets
              escaneados
            </div>
            <button
              onClick={onClose}
              className='px-6 py-2.5 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-medium shadow-lg shadow-purple-600/20'
            >
              Cerrar
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
/* ======= QUICK CONSIGNE MODAL ======= */
const QuickConsigneModal = ({ isOpen, onClose, onSave }) => {
  const [form, setForm] = useState({
    nombre: "",
    rfcTaxId: "",
    direccion: "",
    ciudad: "",
    pais: "",
    agenteAduana: "",
    bodega: "",
  });
  const [saving, setSaving] = useState(false);
  if (!isOpen) return null;
  const handleSave = async () => {
    if (!form.nombre) return;
    setSaving(true);
    try {
      await onSave(form);
      setForm({
        nombre: "",
        rfcTaxId: "",
        direccion: "",
        ciudad: "",
        pais: "",
        agenteAduana: "",
        bodega: "",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };
  const cls =
    "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors";
  const lbl = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden'
      >
        <div className='p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700'>
          <div className='flex items-center justify-between'>
            <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
              Nuevo Consignatario
            </h3>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg'
            >
              <X className='w-5 h-5' />
            </button>
          </div>
        </div>
        <div className='p-6 space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='col-span-2'>
              <label className={lbl}>Nombre *</label>
              <input
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className={cls}
              />
            </div>
            <div>
              <label className={lbl}>RFC / TAX ID</label>
              <input
                value={form.rfcTaxId}
                onChange={(e) => setForm({ ...form, rfcTaxId: e.target.value })}
                className={cls}
              />
            </div>
            <div>
              <label className={lbl}>Ciudad</label>
              <input
                value={form.ciudad}
                onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                className={cls}
              />
            </div>
            <div className='col-span-2'>
              <label className={lbl}>Direccion</label>
              <input
                value={form.direccion}
                onChange={(e) =>
                  setForm({ ...form, direccion: e.target.value })
                }
                className={cls}
              />
            </div>
            <div>
              <label className={lbl}>Pais</label>
              <input
                value={form.pais}
                onChange={(e) => setForm({ ...form, pais: e.target.value })}
                className={cls}
              />
            </div>
            <div>
              <label className={lbl}>Agente de Aduana</label>
              <input
                value={form.agenteAduana}
                onChange={(e) =>
                  setForm({ ...form, agenteAduana: e.target.value })
                }
                className={cls}
              />
            </div>
            <div>
              <label className={lbl}>Bodega</label>
              <input
                value={form.bodega}
                onChange={(e) => setForm({ ...form, bodega: e.target.value })}
                className={cls}
              />
            </div>
          </div>
        </div>
        <div className='flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.nombre}
            className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
          >
            {saving ? "Guardando..." : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
/* ======= EMBARQUE FORM MODAL ======= */
const STEPS_CON = [
  { key: "general", label: "Datos Generales", icon: "FileText" },
  { key: "consigne", label: "Consignatario", icon: "Users" },
  { key: "transporte", label: "Transporte", icon: "Truck" },
  { key: "carga", label: "Carga", icon: "Package" },
];

const INITIAL_FORM = {
  generaManifiesto: false,
  tipoVenta: "exportacion",
  fechaEmbarque: getTodayLocalISO(),
  manifiesto: "",
  factura: "",
  status: "programado",
  observaciones: "",
  empresaRazonSocial: "",
  empresaRfc: "",
  empresaDireccion: "",
  empresaCiudad: "",
  empresaPais: "",
  empresaAgenteAduanaMx: "",
  consignatarioId: "",
  consigneNombre: "",
  consigneRfc: "",
  consigneDireccion: "",
  consigneCiudad: "",
  consignePais: "",
  consigneAgenteAduanaEua: "",
  consigneBodega: "",
  cliente: "",
  destino: "",
  transportista: "",
  vehiculo: "",
  chofer: "",
  rfcChofer: "",
  numeroContenedor: "",
  marcaCaja: "",
  placaCaja: "",
  placaTracto: "",
  marcaTracto: "",
  scac: "",
  sello: "",
  temperatura: "",
  capacidadVolumen: "",
  codigoRastreo: "",
  espaciosCaja: 22,
};

const EmbarqueFormModal = ({
  isOpen,
  onClose,
  onSave,
  pallets = [],
  loadingPallets,
  onLoadPallets,
  consignatarios = [],
  onLoadConsignatarios,
  onCreateConsignatario,
  initialPreEmbarqueData = null,
}) => {
  const [modo, setModo] = useState(null); // null = elegir, "sin" | "con"
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [posiciones, setPosiciones] = useState(new Map());
  const [saving, setSaving] = useState(false);
  const [showConsigneModal, setShowConsigneModal] = useState(false);
  const [pickerPos, setPickerPos] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setModo(null);
    setStep(0);
    setFormData({ ...INITIAL_FORM });
    setSelectedIds(new Set());
    setPosiciones(new Map());
    onLoadPallets?.();
    onLoadConsignatarios?.();

    // Pre-load data from pre-embarque if available
    if (initialPreEmbarqueData) {
      const {
        pallets: prePallets,
        espaciosCaja,
        observaciones,
      } = initialPreEmbarqueData;
      if (prePallets?.length) {
        const ids = new Set(prePallets.map((p) => p.id));
        setSelectedIds(ids);
        const posMap = new Map();
        prePallets.forEach((p) => {
          if (p.posicionCarga != null) posMap.set(p.id, p.posicionCarga);
        });
        setPosiciones(posMap);
      }
      if (espaciosCaja) {
        setFormData((prev) => ({
          ...prev,
          espaciosCaja,
          observaciones: observaciones || prev.observaciones,
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPreEmbarqueData]);

  const handleField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleSelectModo = async (m) => {
    setModo(m);
    if (m === "con") {
      try {
        const res = await fetchAPI("/enterprises/splendidfarms/profile");
        if (res?.data) {
          const d = res.data;
          setFormData((prev) => ({
            ...prev,
            empresaRazonSocial: d.razonSocial || "",
            empresaRfc: d.rfc || "",
            empresaDireccion: d.direccion || "",
            empresaCiudad: d.ciudad || "",
            empresaPais: d.pais || "",
            empresaAgenteAduanaMx: d.agenteAduanaMx || "",
          }));
        }
      } catch {
        // silently fail - user can fill manually
      }
    }
  };

  const handleSelectConsigne = (id) => {
    const c = consignatarios.find((x) => String(x.id) === String(id));
    if (c) {
      setFormData((prev) => ({
        ...prev,
        consignatarioId: c.id,
        consigneNombre: c.nombre || "",
        consigneRfc: c.rfcTaxId || "",
        consigneDireccion: c.direccion || "",
        consigneCiudad: c.ciudad || "",
        consignePais: c.pais || "",
        consigneAgenteAduanaEua: c.agenteAduana || "",
        consigneBodega: c.bodega || "",
      }));
    }
  };

  const togglePallet = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setPosiciones((p) => {
          const n = new Map(p);
          n.delete(id);
          return n;
        });
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === pallets.length) {
      setSelectedIds(new Set());
      setPosiciones(new Map());
    } else {
      setSelectedIds(new Set(pallets.map((p) => p.id)));
      // Restaurar posiciones del pre-embarque al re-seleccionar todo
      if (initialPreEmbarqueData?.pallets?.length) {
        const posMap = new Map();
        initialPreEmbarqueData.pallets.forEach((p) => {
          if (p.posicionCarga != null) posMap.set(p.id, p.posicionCarga);
        });
        setPosiciones(posMap);
      }
    }
  };

  const assignPalletToPos = (pos) => {
    // Check if position is already taken
    const positionTaken = [...posiciones.values()].includes(pos);
    if (positionTaken) return;
    const unassigned = [...selectedIds].filter((id) => !posiciones.has(id));
    if (unassigned.length === 0) return;
    setPosiciones((prev) => new Map(prev).set(unassigned[0], pos));
  };

  const removePalletFromPos = (palletId) => {
    setPosiciones((prev) => {
      const n = new Map(prev);
      n.delete(palletId);
      return n;
    });
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.delete(palletId);
      return n;
    });
  };

  const summary = useMemo(() => {
    const sel = pallets.filter((p) => selectedIds.has(p.id));
    return {
      count: sel.length,
      cajas: sel.reduce((s, p) => s + (Number(p.totalCajas) || 0), 0),
      peso: sel.reduce((s, p) => s + getPesoVisibleEmbarque(p), 0),
      pesoBascula: sel.reduce(
        (s, p) => s + (parseFloat(p.pesoBasculaKg) || 0),
        0,
      ),
    };
  }, [pallets, selectedIds]);

  const handleSubmit = async () => {
    if (selectedIds.size === 0) return;
    setSaving(true);
    try {
      // Construir mapa de posiciones definitivo:
      // 1. Base: posiciones del pre-embarque (fuente más confiable, directa de la prop)
      // 2. Override: cambios del usuario en el croquis (estado posiciones)
      // Esto garantiza que las posiciones se envíen aunque el estado de React
      // haya tenido problemas de timing durante la inicialización.
      const definitivePosiciones = new Map();

      // Paso 1 - posiciones originales del pre-embarque
      if (initialPreEmbarqueData?.pallets?.length) {
        initialPreEmbarqueData.pallets.forEach((p) => {
          if (p.posicionCarga != null) {
            definitivePosiciones.set(p.id, p.posicionCarga);
          }
        });
      }

      // Paso 2 - overrides manuales del usuario (croquis)
      // Map.forEach(value, key) — valor=posición, clave=palletId
      posiciones.forEach((pos, palletId) => {
        if (pos != null) definitivePosiciones.set(palletId, pos);
      });

      const palletsArr = [...selectedIds].map((id) => ({
        id,
        posicionCarga: definitivePosiciones.get(id) ?? null,
      }));
      await onSave({
        ...formData,
        generaManifiesto: modo === "con",
        pallets: palletsArr,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const canNext = () => {
    if (modo === "sin") return selectedIds.size > 0;
    if (step === 0) return formData.tipoVenta && formData.fechaEmbarque;
    if (step === 1) return true;
    if (step === 2) return true;
    if (step === 3) return selectedIds.size > 0;
    return true;
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors";
  const labelClass =
    "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
  const totalSteps = modo === "con" ? STEPS_CON.length : 1;
  return (
    <>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col overflow-hidden ${
            modo
              ? "w-full h-[97vh] max-w-[98vw]"
              : "w-full max-w-4xl max-h-[90vh]"
          }`}
        >
          {/* HEADER */}
          <div className='p-5 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-blue-50/80 to-indigo-50/50 dark:from-gray-800 dark:to-gray-750'>
            <div className='flex items-center justify-between mb-1'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg'>
                  <Truck className='w-6 h-6 text-blue-600 dark:text-blue-400' />
                </div>
                <div>
                  <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
                    Nuevo Embarque
                  </h2>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    {modo === "con"
                      ? "Con Manifiesto"
                      : modo === "sin"
                        ? "Sin Manifiesto"
                        : "Seleccionar modo"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
              >
                <X className='w-5 h-5' />
              </button>
            </div>

            {/* STEPPER - only for "con" mode */}
            {modo === "con" && (
              <div className='flex items-center justify-center mt-4 px-8'>
                {STEPS_CON.map((s, i) => (
                  <Fragment key={s.key}>
                    <div className='flex flex-col items-center'>
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                          i < step
                            ? "bg-green-500 text-white"
                            : i === step
                              ? "bg-blue-600 text-white ring-4 ring-blue-200 dark:ring-blue-800"
                              : "bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                        }`}
                      >
                        {i < step ? <Check className='w-5 h-5' /> : i + 1}
                      </div>
                      <span
                        className={`text-xs mt-1 font-medium ${i <= step ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}`}
                      >
                        {s.label}
                      </span>
                    </div>
                    {i < STEPS_CON.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-2 -mt-3 ${i < step ? "bg-green-500" : "bg-gray-200 dark:bg-gray-600"}`}
                      />
                    )}
                  </Fragment>
                ))}
              </div>
            )}
          </div>
          {/* BODY */}
          <div className='flex-1 overflow-y-auto p-6 min-h-0'>
            <AnimatePresence mode='wait'>
              {/* MODE SELECTION */}
              {!modo && (
                <motion.div
                  key='modo'
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className='space-y-4'
                >
                  <p className='text-center text-gray-600 dark:text-gray-300 font-medium'>
                    ¿Como deseas registrar este embarque?
                  </p>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto'>
                    {[
                      {
                        key: "sin",
                        title: "Sin Manifiesto",
                        desc: "Solo seleccionar pallets para embarcar",
                        icon: Package,
                      },
                      {
                        key: "con",
                        title: "Con Manifiesto",
                        desc: "Incluir datos de empresa, consignatario, transporte y croquis",
                        icon: FileText,
                      },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => handleSelectModo(opt.key)}
                        className='border-2 rounded-lg px-6 py-5 text-left hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group'
                      >
                        <opt.icon className='w-8 h-8 text-blue-500 mb-2 group-hover:scale-110 transition-transform' />
                        <h4 className='font-bold text-gray-800 dark:text-white'>
                          {opt.title}
                        </h4>
                        <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                          {opt.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* SIN MANIFIESTO */}
              {modo === "sin" && (
                <motion.div
                  key='sin'
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className='flex flex-col h-full space-y-4'
                >
                  <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                    <div>
                      <label className={labelClass}>Manifiesto</label>
                      <input
                        value={formData.manifiesto}
                        onChange={(e) =>
                          handleField("manifiesto", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Opcional'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tipo de Venta *</label>
                      <div className='flex gap-2'>
                        {["exportacion", "nacional"].map((tv) => (
                          <button
                            key={tv}
                            type='button'
                            onClick={() => handleField("tipoVenta", tv)}
                            className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${formData.tipoVenta === tv ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300" : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400"}`}
                          >
                            {tv === "exportacion" ? "Exportacion" : "Nacional"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Fecha *</label>
                      <input
                        type='date'
                        value={formData.fechaEmbarque}
                        onChange={(e) =>
                          handleField("fechaEmbarque", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Pallets selection */}
                  <div className='flex flex-col flex-1 min-h-0'>
                    <div className='flex items-center justify-between mb-3'>
                      <h4 className='font-semibold text-gray-800 dark:text-white flex items-center gap-2'>
                        <Package className='w-5 h-5 text-blue-500' />{" "}
                        Seleccionar Pallets
                      </h4>
                      <div className='flex items-center gap-3 text-sm text-gray-500'>
                        <span>{summary.count} seleccionados</span>
                        <span>{summary.cajas} cajas</span>
                        <span>{summary.peso.toFixed(1)} kg total</span>
                        <span>{summary.pesoBascula.toFixed(1)} kg bascula</span>
                      </div>
                    </div>
                    {loadingPallets ? (
                      <div className='text-center py-8 text-gray-400'>
                        Cargando pallets...
                      </div>
                    ) : pallets.length === 0 ? (
                      <div className='text-center py-8 text-gray-400'>
                        No hay pallets disponibles en cuarto frio
                      </div>
                    ) : (
                      <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex-1 min-h-0 overflow-y-auto'>
                        <table className='w-full text-sm'>
                          <thead className='bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 sticky top-0'>
                            <tr>
                              <th className='p-3 w-10'>
                                <input
                                  type='checkbox'
                                  checked={
                                    pallets.length > 0 &&
                                    selectedIds.size === pallets.length
                                  }
                                  onChange={toggleAll}
                                  className='rounded border-gray-300'
                                />
                              </th>
                              <th className='p-3 text-left'>Pallet</th>
                              <th className='p-3 text-left'>Variedad</th>
                              <th className='p-3 text-left'>Productor</th>
                              <th className='p-3 text-right'>Cajas</th>
                              <th className='p-3 text-right'>Peso</th>
                              <th className='p-3 text-right'>Bascula</th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {pallets.map((p) => (
                              <tr
                                key={p.id}
                                onClick={() => togglePallet(p.id)}
                                className={`cursor-pointer transition-colors ${selectedIds.has(p.id) ? "bg-blue-50 dark:bg-blue-900/20" : "hover:bg-gray-50 dark:hover:bg-gray-700/50"}`}
                              >
                                <td className='p-3'>
                                  <input
                                    type='checkbox'
                                    checked={selectedIds.has(p.id)}
                                    onChange={() => {}}
                                    className='rounded border-gray-300'
                                  />
                                </td>
                                <td className='p-3 font-medium'>
                                  {p.numeroPallet}
                                </td>
                                <td className='p-3'>{getVariedad(p)}</td>
                                <td className='p-3'>{getProductor(p)}</td>
                                <td className='p-3 text-right'>
                                  {p.totalCajas}
                                </td>
                                <td className='p-3 text-right'>
                                  {(parseFloat(p.pesoNetoKg) || 0).toFixed(1)}{" "}
                                  kg
                                </td>
                                <td className='p-3 text-right'>
                                  {(parseFloat(p.pesoBasculaKg) || 0).toFixed(
                                    1,
                                  )}{" "}
                                  kg
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              {/* CON MANIFIESTO - STEP 0: DATOS GENERALES */}
              {modo === "con" && step === 0 && (
                <motion.div
                  key='con-0'
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.2 }}
                  className='space-y-5'
                >
                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div>
                      <label className={labelClass}>Tipo de Venta *</label>
                      <div className='flex gap-2'>
                        {["exportacion", "nacional"].map((tv) => (
                          <button
                            key={tv}
                            type='button'
                            onClick={() => handleField("tipoVenta", tv)}
                            className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${formData.tipoVenta === tv ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300" : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400"}`}
                          >
                            {tv === "exportacion" ? "Exportacion" : "Nacional"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Fecha Embarque *</label>
                      <input
                        type='date'
                        value={formData.fechaEmbarque}
                        onChange={(e) =>
                          handleField("fechaEmbarque", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Manifiesto</label>
                      <input
                        value={formData.manifiesto}
                        onChange={(e) =>
                          handleField("manifiesto", e.target.value)
                        }
                        className={inputClass}
                        placeholder='No. Manifiesto'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Factura</label>
                      <input
                        value={formData.factura}
                        onChange={(e) => handleField("factura", e.target.value)}
                        className={inputClass}
                        placeholder='No. Factura'
                      />
                    </div>
                  </div>

                  <div className='border-t dark:border-gray-700 pt-4'>
                    <h4 className='font-semibold text-gray-800 dark:text-white flex items-center gap-2 mb-3'>
                      <Building2 className='w-5 h-5 text-blue-500' /> Datos de
                      la Empresa
                    </h4>
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                      <div className='sm:col-span-2'>
                        <label className={labelClass}>Razon Social</label>
                        <input
                          value={formData.empresaRazonSocial}
                          onChange={(e) =>
                            handleField("empresaRazonSocial", e.target.value)
                          }
                          className={inputClass}
                          placeholder='Razon social de la empresa'
                        />
                      </div>
                      <div>
                        <label className={labelClass}>RFC</label>
                        <input
                          value={formData.empresaRfc}
                          onChange={(e) =>
                            handleField("empresaRfc", e.target.value)
                          }
                          className={inputClass}
                          placeholder='RFC de la empresa'
                        />
                      </div>
                      <div className='sm:col-span-2'>
                        <label className={labelClass}>Direccion</label>
                        <input
                          value={formData.empresaDireccion}
                          onChange={(e) =>
                            handleField("empresaDireccion", e.target.value)
                          }
                          className={inputClass}
                          placeholder='Direccion fiscal'
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Ciudad</label>
                        <input
                          value={formData.empresaCiudad}
                          onChange={(e) =>
                            handleField("empresaCiudad", e.target.value)
                          }
                          className={inputClass}
                          placeholder='Ciudad'
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Pais</label>
                        <input
                          value={formData.empresaPais}
                          onChange={(e) =>
                            handleField("empresaPais", e.target.value)
                          }
                          className={inputClass}
                          placeholder='Ej. Mexico'
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Agente de Aduana MX
                        </label>
                        <input
                          value={formData.empresaAgenteAduanaMx}
                          onChange={(e) =>
                            handleField("empresaAgenteAduanaMx", e.target.value)
                          }
                          className={inputClass}
                          placeholder='Nombre del agente'
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* CON MANIFIESTO - STEP 1: CONSIGNATARIO */}
              {modo === "con" && step === 1 && (
                <motion.div
                  key='con-1'
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.2 }}
                  className='space-y-5'
                >
                  <div className='flex items-center gap-3'>
                    <div className='flex-1'>
                      <label className={labelClass}>
                        Seleccionar Consignatario
                      </label>
                      <select
                        value={formData.consignatarioId}
                        onChange={(e) => handleSelectConsigne(e.target.value)}
                        className={inputClass}
                      >
                        <option value=''>-- Seleccionar --</option>
                        {consignatarios.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type='button'
                      onClick={() => setShowConsigneModal(true)}
                      className='mt-6 p-2.5 bg-blue-100 dark:bg-blue-900/40 hover:bg-blue-200 dark:hover:bg-blue-800/40 text-blue-700 dark:text-blue-300 rounded-lg transition-colors'
                      title='Nuevo Consignatario'
                    >
                      <Plus className='w-5 h-5' />
                    </button>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div className='sm:col-span-2'>
                      <label className={labelClass}>Nombre</label>
                      <input
                        value={formData.consigneNombre}
                        onChange={(e) =>
                          handleField("consigneNombre", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Nombre del consignatario'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>RFC / TAX ID</label>
                      <input
                        value={formData.consigneRfc}
                        onChange={(e) =>
                          handleField("consigneRfc", e.target.value)
                        }
                        className={inputClass}
                        placeholder='RFC o TAX ID'
                      />
                    </div>
                    <div className='sm:col-span-2'>
                      <label className={labelClass}>Direccion</label>
                      <input
                        value={formData.consigneDireccion}
                        onChange={(e) =>
                          handleField("consigneDireccion", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Direccion del consignatario'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Ciudad</label>
                      <input
                        value={formData.consigneCiudad}
                        onChange={(e) =>
                          handleField("consigneCiudad", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Ciudad'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Pais</label>
                      <input
                        value={formData.consignePais}
                        onChange={(e) =>
                          handleField("consignePais", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Ej. Estados Unidos'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Agente de Aduana EUA</label>
                      <input
                        value={formData.consigneAgenteAduanaEua}
                        onChange={(e) =>
                          handleField("consigneAgenteAduanaEua", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Nombre del agente'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Bodega</label>
                      <input
                        value={formData.consigneBodega}
                        onChange={(e) =>
                          handleField("consigneBodega", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Bodega destino'
                      />
                    </div>
                  </div>
                </motion.div>
              )}
              {/* CON MANIFIESTO - STEP 2: TRANSPORTE */}
              {modo === "con" && step === 2 && (
                <motion.div
                  key='con-2'
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.2 }}
                  className='space-y-5'
                >
                  <h4 className='font-semibold text-gray-800 dark:text-white flex items-center gap-2'>
                    <Truck className='w-5 h-5 text-blue-500' /> Datos de
                    Transporte
                  </h4>
                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div>
                      <label className={labelClass}>Transportista</label>
                      <input
                        value={formData.transportista}
                        onChange={(e) =>
                          handleField("transportista", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Nombre de la linea de transporte'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Vehiculo</label>
                      <input
                        value={formData.vehiculo}
                        onChange={(e) =>
                          handleField("vehiculo", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Tipo o descripcion del vehiculo'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Chofer</label>
                      <input
                        value={formData.chofer}
                        onChange={(e) => handleField("chofer", e.target.value)}
                        className={inputClass}
                        placeholder='Nombre del chofer'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>RFC Chofer</label>
                      <input
                        value={formData.rfcChofer}
                        onChange={(e) =>
                          handleField("rfcChofer", e.target.value)
                        }
                        className={inputClass}
                        placeholder='RFC del chofer'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>No. Contenedor</label>
                      <input
                        value={formData.numeroContenedor}
                        onChange={(e) =>
                          handleField("numeroContenedor", e.target.value)
                        }
                        className={inputClass}
                        placeholder='No. de contenedor'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>SCAC</label>
                      <input
                        value={formData.scac}
                        onChange={(e) => handleField("scac", e.target.value)}
                        className={inputClass}
                        placeholder='Codigo SCAC'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Marca Caja</label>
                      <input
                        value={formData.marcaCaja}
                        onChange={(e) =>
                          handleField("marcaCaja", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Marca de la caja'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Placa Caja</label>
                      <input
                        value={formData.placaCaja}
                        onChange={(e) =>
                          handleField("placaCaja", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Placa de la caja'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Marca Tracto</label>
                      <input
                        value={formData.marcaTracto}
                        onChange={(e) =>
                          handleField("marcaTracto", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Marca del tractocamion'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Placa Tracto</label>
                      <input
                        value={formData.placaTracto}
                        onChange={(e) =>
                          handleField("placaTracto", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Placa del tractocamion'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Sello</label>
                      <input
                        value={formData.sello}
                        onChange={(e) => handleField("sello", e.target.value)}
                        className={inputClass}
                        placeholder='No. de sello'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Temperatura (°F)</label>
                      <input
                        type='number'
                        value={formData.temperatura}
                        onChange={(e) =>
                          handleField("temperatura", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Ej. 34'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Capacidad / Volumen</label>
                      <input
                        value={formData.capacidadVolumen}
                        onChange={(e) =>
                          handleField("capacidadVolumen", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Capacidad del vehiculo'
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* CON MANIFIESTO - STEP 3: CARGA + CROQUIS */}
              {modo === "con" && step === 3 && (
                <motion.div
                  key='con-3'
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.2 }}
                  className='flex flex-col space-y-4'
                >
                  <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                    <div>
                      <label className={labelClass}>Codigo de Rastreo</label>
                      <input
                        value={formData.codigoRastreo}
                        onChange={(e) =>
                          handleField("codigoRastreo", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Codigo o numero de rastreo'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Espacios en Caja</label>
                      <input
                        type='number'
                        min='1'
                        max='50'
                        value={formData.espaciosCaja}
                        onChange={(e) =>
                          handleField(
                            "espaciosCaja",
                            parseInt(e.target.value) || 22,
                          )
                        }
                        className={inputClass}
                        placeholder='22'
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Observaciones</label>
                      <input
                        value={formData.observaciones}
                        onChange={(e) =>
                          handleField("observaciones", e.target.value)
                        }
                        className={inputClass}
                        placeholder='Notas adicionales'
                      />
                    </div>
                  </div>

                  {/* Summary Stats */}
                  <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
                    <div className='flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl px-4 py-3 border border-blue-100 dark:border-blue-800/30'>
                      <div className='p-2 bg-blue-100 dark:bg-blue-800/40 rounded-lg'>
                        <Package className='w-4 h-4 text-blue-600 dark:text-blue-400' />
                      </div>
                      <div>
                        <p className='text-[11px] text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wider'>
                          Pallets
                        </p>
                        <p className='text-lg font-bold text-blue-700 dark:text-blue-300'>
                          {summary.count}
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl px-4 py-3 border border-emerald-100 dark:border-emerald-800/30'>
                      <div className='p-2 bg-emerald-100 dark:bg-emerald-800/40 rounded-lg'>
                        <Hash className='w-4 h-4 text-emerald-600 dark:text-emerald-400' />
                      </div>
                      <div>
                        <p className='text-[11px] text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wider'>
                          Cajas
                        </p>
                        <p className='text-lg font-bold text-emerald-700 dark:text-emerald-300'>
                          {summary.cajas}
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl px-4 py-3 border border-amber-100 dark:border-amber-800/30'>
                      <div className='p-2 bg-amber-100 dark:bg-amber-800/40 rounded-lg'>
                        <Truck className='w-4 h-4 text-amber-600 dark:text-amber-400' />
                      </div>
                      <div>
                        <p className='text-[11px] text-amber-600 dark:text-amber-400 font-medium uppercase tracking-wider'>
                          Peso
                        </p>
                        <p className='text-lg font-bold text-amber-700 dark:text-amber-300'>
                          {summary.peso.toFixed(1)}{" "}
                          <span className='text-xs font-normal'>kg</span>
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl px-4 py-3 border border-indigo-100 dark:border-indigo-800/30'>
                      <div className='p-2 bg-indigo-100 dark:bg-indigo-800/40 rounded-lg'>
                        <MapPin className='w-4 h-4 text-indigo-600 dark:text-indigo-400' />
                      </div>
                      <div>
                        <p className='text-[11px] text-indigo-600 dark:text-indigo-400 font-medium uppercase tracking-wider'>
                          Posiciones
                        </p>
                        <p className='text-lg font-bold text-indigo-700 dark:text-indigo-300'>
                          {posiciones.size}
                          <span className='text-sm font-normal text-gray-400'>
                            /{formData.espaciosCaja}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Full-width Truck Croquis */}
                  <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-5'>
                    {loadingPallets ? (
                      <div className='flex items-center justify-center py-12'>
                        <div className='text-center'>
                          <div className='animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2' />
                          <span className='text-sm text-gray-400'>
                            Cargando pallets...
                          </span>
                        </div>
                      </div>
                    ) : (
                      <TruckCroquis
                        espacios={formData.espaciosCaja}
                        posiciones={posiciones}
                        pallets={pallets}
                        onClickSpace={(pos) => setPickerPos(pos)}
                        onRemovePallet={removePalletFromPos}
                      />
                    )}
                  </div>

                  {/* Pallets Asignados - compact summary */}
                  {posiciones.size > 0 && (
                    <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'>
                      <div className='px-4 py-2.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 flex items-center justify-between'>
                        <h4 className='text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider'>
                          Pallets Asignados
                        </h4>
                        <span className='text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium'>
                          {posiciones.size}
                        </span>
                      </div>
                      <div className='max-h-32 overflow-y-auto'>
                        <div className='flex flex-wrap gap-2 p-3'>
                          {[...posiciones.entries()]
                            .sort((a, b) => a[1] - b[1])
                            .map(([palletId, pos]) => {
                              const p = pallets.find((x) => x.id === palletId);
                              if (!p) return null;
                              return (
                                <div
                                  key={palletId}
                                  className='flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg px-3 py-1.5 text-xs'
                                >
                                  <span className='font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-800/40 px-1.5 py-0.5 rounded'>
                                    P{pos}
                                  </span>
                                  <span className='font-mono font-semibold text-gray-700 dark:text-gray-300'>
                                    {p.numeroPallet}
                                  </span>
                                  <span className='text-gray-500 dark:text-gray-400 hidden sm:inline'>
                                    {getVariedad(p)}
                                  </span>
                                  <button
                                    type='button'
                                    onClick={() =>
                                      removePalletFromPos(palletId)
                                    }
                                    className='ml-1 p-0.5 text-red-400 hover:text-red-600 rounded transition-colors'
                                    title='Quitar'
                                  >
                                    <X className='w-3 h-3' />
                                  </button>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pallet Picker Modal */}
                  <AnimatePresence>
                    {pickerPos !== null && (
                      <PalletPickerModal
                        isOpen={pickerPos !== null}
                        position={pickerPos}
                        pallets={pallets}
                        assignedIds={new Set(posiciones.keys())}
                        onSelect={(palletId) => {
                          setPosiciones((prev) =>
                            new Map(prev).set(palletId, pickerPos),
                          );
                          setSelectedIds((prev) => new Set(prev).add(palletId));
                          setPickerPos(null);
                        }}
                        onClose={() => setPickerPos(null)}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* FOOTER */}
          {modo && (
            <div className='flex items-center justify-between p-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/50'>
              <div>
                {((modo === "con" && step > 0) || modo === "sin") && (
                  <button
                    onClick={() =>
                      modo === "con" && step > 0
                        ? setStep(step - 1)
                        : setModo(null)
                    }
                    className='flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
                  >
                    <ChevronLeft className='w-4 h-4' /> Atras
                  </button>
                )}
                {modo === "con" && step === 0 && (
                  <button
                    onClick={() => setModo(null)}
                    className='flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
                  >
                    <ChevronLeft className='w-4 h-4' /> Atras
                  </button>
                )}
              </div>
              <div className='flex items-center gap-3'>
                <button
                  onClick={onClose}
                  className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
                >
                  Cancelar
                </button>
                {modo === "con" && step < STEPS_CON.length - 1 ? (
                  <button
                    onClick={() => setStep(step + 1)}
                    disabled={!canNext()}
                    className='flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
                  >
                    Siguiente <ChevronRight className='w-4 h-4' />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={saving || selectedIds.size === 0}
                    className='flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
                  >
                    {saving ? (
                      "Guardando..."
                    ) : (
                      <>
                        <Check className='w-4 h-4' /> Registrar Embarque
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
      <QuickConsigneModal
        isOpen={showConsigneModal}
        onClose={() => setShowConsigneModal(false)}
        onSave={async (d) => {
          await onCreateConsignatario?.(d);
          onLoadConsignatarios?.();
        }}
      />
    </>
  );
};
/* ======= MAIN VIEW ======= */
const EmbarquesEmpaqueView = () => {
  const { empaqueActivo } = useEmpaqueOA();
  const { temporadaActiva } = useTemporadaOA();
  const { enterprise } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete, confirmAction } = useConfirm();

  const entityId = empaqueActivo?.id;
  const temporadaId = temporadaActiva?.id;

  const {
    embarques,
    palletsDisponibles,
    loading,
    loadingPallets,
    fetchPalletsDisponibles,
    createEmbarque,
    deleteEmbarque,
  } = useEmbarquesEmpaque(temporadaId, entityId);
  const {
    consignatarios,
    fetchList: fetchConsignatarios,
    createConsignatario,
  } = useConsignatarios();

  const preEmbarquesHook = usePreEmbarques(temporadaId, entityId);
  const {
    preEmbarques,
    loading: loadingPre,
    fetchPreEmbarques,
    createPreEmbarque,
    deletePreEmbarque,
  } = preEmbarquesHook;

  // Keep a ref to hook for scanner modal
  const hookRef = useRef(preEmbarquesHook);
  hookRef.current = preEmbarquesHook;

  const [showModal, setShowModal] = useState(false);
  const [preEmbarqueData, setPreEmbarqueData] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    productor: "",
    lote: "",
    variedad: "",
    presentacion: "",
    fechaDesde: "",
    fechaHasta: "",
  });
  const [expandedId, setExpandedId] = useState(null);

  // Pre-embarque state
  const [activeTab, setActiveTab] = useState("embarques");
  const [showScanner, setShowScanner] = useState(false);
  const [scannerPreEmbarqueId, setScannerPreEmbarqueId] = useState(null);
  const [collapsedDays, setCollapsedDays] = useState({});
  const [manifiestoPreview, setManifiestoPreview] = useState(null);

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    return () => {
      if (manifiestoPreview?.url) URL.revokeObjectURL(manifiestoPreview.url);
    };
  }, [manifiestoPreview?.url]);

  useEffect(() => {
    if (activeTab === "preembarques" && entityId && temporadaId) {
      fetchPreEmbarques();
    }
  }, [activeTab, entityId, temporadaId, fetchPreEmbarques]);

  const getEmbarqueFiltersData = useCallback((embarque) => {
    const detalles = Array.isArray(embarque?.detalles) ? embarque.detalles : [];

    const productores = [];
    const lotes = [];
    const variedades = [];
    const presentaciones = [];

    detalles.forEach((detalle) => {
      const subDetalles = Array.isArray(detalle?.produccion?.detalles)
        ? detalle.produccion.detalles
        : [];

      const productor =
        detalle?.productor ||
        (detalle?.produccion?.proceso?.productor
          ? `${detalle.produccion.proceso.productor.nombre || ""} ${detalle.produccion.proceso.productor.apellido || ""}`.trim()
          : "");

      const lote =
        detalle?.loteEmpaque ||
        detalle?.lote_empaque ||
        detalle?.lote ||
        getLoteEmpaqueLikeProduccion(detalle?.proceso) ||
        getLoteEmpaqueLikeProduccion(detalle?.produccion?.proceso) ||
        detalle?.produccion?.proceso?.lote?.nombre ||
        detalle?.produccion?.proceso?.lote?.numeroLote ||
        detalle?.produccion?.proceso?.lote?.numero_lote ||
        "";

      const variedad =
        detalle?.variedad ||
        detalle?.produccion?.proceso?.recepcion?.variedad?.nombre ||
        detalle?.produccion?.proceso?.recepcion?.salidaCampo?.variedad
          ?.nombre ||
        "";

      const presentacion =
        detalle?.presentacion ||
        detalle?.tipoEmpaque ||
        detalle?.tipo_empaque ||
        detalle?.produccion?.presentacion ||
        "";

      if (String(productor).trim()) productores.push(String(productor).trim());
      if (String(lote).trim()) lotes.push(String(lote).trim());
      if (String(variedad).trim()) variedades.push(String(variedad).trim());
      if (String(presentacion).trim())
        presentaciones.push(String(presentacion).trim());

      subDetalles.forEach((subDetalle) => {
        const subProductor = subDetalle?.proceso?.productor
          ? `${subDetalle.proceso.productor.nombre || ""} ${subDetalle.proceso.productor.apellido || ""}`.trim()
          : "";

        const subLote =
          getLoteEmpaqueLikeProduccion(subDetalle?.proceso) ||
          subDetalle?.proceso?.lote?.nombre ||
          subDetalle?.proceso?.lote?.numeroLote ||
          subDetalle?.proceso?.lote?.numero_lote ||
          subDetalle?.lote ||
          "";

        const subPresentacion =
          subDetalle?.presentacion ||
          detalle?.presentacion ||
          detalle?.tipoEmpaque ||
          "";

        if (String(subProductor).trim())
          productores.push(String(subProductor).trim());
        if (String(subLote).trim()) lotes.push(String(subLote).trim());
        if (String(subPresentacion).trim())
          presentaciones.push(String(subPresentacion).trim());
      });
    });

    return {
      productores,
      lotes,
      variedades,
      presentaciones,
    };
  }, []);

  const filterOptions = useMemo(() => {
    const productores = new Set();
    const lotes = new Set();
    const variedades = new Set();
    const presentaciones = new Set();

    embarques.forEach((embarque) => {
      const data = getEmbarqueFiltersData(embarque);
      data.productores.forEach((item) => productores.add(item));
      data.lotes.forEach((item) => lotes.add(item));
      data.variedades.forEach((item) => variedades.add(item));
      data.presentaciones.forEach((item) => presentaciones.add(item));
    });

    const sortText = (a, b) =>
      String(a).localeCompare(String(b), "es", { sensitivity: "base" });

    return {
      productores: Array.from(productores).sort(sortText),
      lotes: Array.from(lotes).sort(sortText),
      variedades: Array.from(variedades).sort(sortText),
      presentaciones: Array.from(presentaciones).sort(sortText),
    };
  }, [embarques, getEmbarqueFiltersData]);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(search) ||
      Boolean(filters.productor) ||
      Boolean(filters.lote) ||
      Boolean(filters.variedad) ||
      Boolean(filters.presentacion) ||
      Boolean(filters.fechaDesde) ||
      Boolean(filters.fechaHasta),
    [search, filters],
  );

  const hasDetailFilters = useMemo(
    () =>
      Boolean(filters.productor) ||
      Boolean(filters.lote) ||
      Boolean(filters.variedad) ||
      Boolean(filters.presentacion),
    [filters],
  );

  const matchDetalleFilters = useCallback(
    (detalle) => {
      const subDetalles = Array.isArray(detalle?.produccion?.detalles)
        ? detalle.produccion.detalles
        : [];

      const productores = [
        detalle?.productor,
        detalle?.proceso?.productor
          ? `${detalle.proceso.productor.nombre || ""} ${detalle.proceso.productor.apellido || ""}`.trim()
          : "",
        detalle?.produccion?.proceso?.productor
          ? `${detalle.produccion.proceso.productor.nombre || ""} ${detalle.produccion.proceso.productor.apellido || ""}`.trim()
          : "",
        ...subDetalles.map((sub) =>
          sub?.proceso?.productor
            ? `${sub.proceso.productor.nombre || ""} ${sub.proceso.productor.apellido || ""}`.trim()
            : "",
        ),
      ].map((item) => String(item || "").trim());

      const lotes = [
        detalle?.loteEmpaque,
        detalle?.lote_empaque,
        detalle?.lote,
        getLoteEmpaqueLikeProduccion(detalle?.proceso),
        getLoteEmpaqueLikeProduccion(detalle?.produccion?.proceso),
        detalle?.produccion?.proceso?.lote?.nombre,
        detalle?.produccion?.proceso?.lote?.numeroLote,
        detalle?.produccion?.proceso?.lote?.numero_lote,
        ...subDetalles.flatMap((sub) => [
          getLoteEmpaqueLikeProduccion(sub?.proceso),
          sub?.proceso?.lote?.nombre,
          sub?.proceso?.lote?.numeroLote,
          sub?.proceso?.lote?.numero_lote,
          sub?.lote,
        ]),
      ].map((item) => String(item || "").trim());

      const variedades = [
        detalle?.variedad,
        detalle?.produccion?.proceso?.recepcion?.variedad?.nombre,
        detalle?.produccion?.proceso?.recepcion?.salidaCampo?.variedad?.nombre,
      ].map((item) => String(item || "").trim());

      const presentaciones = [
        detalle?.presentacion,
        detalle?.tipoEmpaque,
        detalle?.tipo_empaque,
        detalle?.produccion?.presentacion,
        ...subDetalles.map(
          (sub) => sub?.presentacion || detalle?.presentacion || "",
        ),
      ].map((item) => String(item || "").trim());

      if (filters.productor) {
        const match = productores.some(
          (value) => normalizeText(value) === normalizeText(filters.productor),
        );
        if (!match) return false;
      }

      if (filters.lote) {
        const match = lotes.some(
          (value) => normalizeText(value) === normalizeText(filters.lote),
        );
        if (!match) return false;
      }

      if (filters.variedad) {
        const match = variedades.some(
          (value) => normalizeText(value) === normalizeText(filters.variedad),
        );
        if (!match) return false;
      }

      if (filters.presentacion) {
        const match = presentaciones.some(
          (value) =>
            normalizeText(value) === normalizeText(filters.presentacion),
        );
        if (!match) return false;
      }

      return true;
    },
    [filters],
  );

  const matchSubDetalleFilters = useCallback(
    (detalle, subDetalle) => {
      const productorSub = subDetalle?.proceso?.productor
        ? `${subDetalle.proceso.productor.nombre || ""} ${subDetalle.proceso.productor.apellido || ""}`.trim()
        : "";

      const loteSub =
        getLoteEmpaqueLikeProduccion(subDetalle?.proceso) ||
        subDetalle?.proceso?.lote?.nombre ||
        subDetalle?.proceso?.lote?.numeroLote ||
        subDetalle?.proceso?.lote?.numero_lote ||
        subDetalle?.lote ||
        "";

      const variedadSub =
        subDetalle?.proceso?.recepcion?.variedad?.nombre ||
        subDetalle?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
        detalle?.variedad ||
        "";

      const presentacionSub =
        subDetalle?.presentacion ||
        detalle?.presentacion ||
        detalle?.tipoEmpaque ||
        "";

      if (filters.productor) {
        if (normalizeText(productorSub) !== normalizeText(filters.productor)) {
          return false;
        }
      }

      if (filters.lote) {
        if (normalizeText(loteSub) !== normalizeText(filters.lote)) {
          return false;
        }
      }

      if (filters.variedad) {
        if (normalizeText(variedadSub) !== normalizeText(filters.variedad)) {
          return false;
        }
      }

      if (filters.presentacion) {
        if (
          normalizeText(presentacionSub) !== normalizeText(filters.presentacion)
        ) {
          return false;
        }
      }

      return true;
    },
    [filters],
  );

  const getDetallesFiltrados = useCallback(
    (embarque) => {
      const detalles = Array.isArray(embarque?.detalles)
        ? embarque.detalles
        : [];
      if (!hasDetailFilters) return detalles;

      return detalles
        .map((detalle) => {
          const subDetalles = Array.isArray(detalle?.produccion?.detalles)
            ? detalle.produccion.detalles
            : [];

          if (subDetalles.length === 0) {
            return matchDetalleFilters(detalle) ? detalle : null;
          }

          const subDetallesFiltrados = subDetalles.filter((subDetalle) =>
            matchSubDetalleFilters(detalle, subDetalle),
          );

          if (subDetallesFiltrados.length > 0) {
            return {
              ...detalle,
              _filteredSubDetalles: subDetallesFiltrados,
            };
          }

          if (filters.productor) {
            return null;
          }

          return matchDetalleFilters(detalle) ? detalle : null;
        })
        .filter(Boolean);
    },
    [
      hasDetailFilters,
      matchDetalleFilters,
      matchSubDetalleFilters,
      filters.productor,
    ],
  );

  const clearFilters = useCallback(() => {
    setSearch("");
    setFilters({
      productor: "",
      lote: "",
      variedad: "",
      presentacion: "",
      fechaDesde: "",
      fechaHasta: "",
    });
  }, []);

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();

    return embarques
      .map((embarque) => {
        const detallesBase = getDetallesFiltrados(embarque);
        const detallesFiltrados = s
          ? filterDetallesBySearch(detallesBase, s)
          : detallesBase;
        const totalPalletsApi = parseInt(embarque.totalPallets, 10) || 0;
        const totalCajasApi = parseInt(embarque.totalCajas, 10) || 0;

        const totalPalletsFiltrados = detallesFiltrados.length;
        const totalCajasFiltradas = detallesFiltrados.reduce((sum, detalle) => {
          const subDetallesFiltrados = Array.isArray(
            detalle?._filteredSubDetalles,
          )
            ? detalle._filteredSubDetalles
            : [];

          if (subDetallesFiltrados.length > 0) {
            return (
              sum +
              subDetallesFiltrados.reduce(
                (subSum, subDetalle) =>
                  subSum +
                  (parseInt(
                    subDetalle?.totalCajas ?? subDetalle?.total_cajas ?? 0,
                    10,
                  ) || 0),
                0,
              )
            );
          }

          return (
            sum +
            (parseInt(detalle?.cajas ?? detalle?.totalCajas ?? 0, 10) || 0)
          );
        }, 0);
        const pesoBasculaTotalKgFiltrado = detallesFiltrados.reduce(
          (sum, detalle) => {
            const subDetallesFiltrados = Array.isArray(
              detalle?._filteredSubDetalles,
            )
              ? detalle._filteredSubDetalles
              : [];

            const cajasVisibles =
              subDetallesFiltrados.length > 0
                ? subDetallesFiltrados.reduce(
                    (subSum, subDetalle) =>
                      subSum +
                      (parseInt(
                        subDetalle?.totalCajas ?? subDetalle?.total_cajas ?? 0,
                        10,
                      ) || 0),
                    0,
                  )
                : parseInt(detalle?.cajas ?? detalle?.totalCajas ?? 0, 10) || 0;

            return sum + getDetallePesoBasculaVisible(detalle, cajasVisibles);
          },
          0,
        );

        return {
          ...embarque,
          totalPalletsApi,
          totalCajasApi,
          detallesFiltrados,
          totalPalletsFiltrados,
          totalCajasFiltradas,
          pesoBasculaTotalKgFiltrado,
        };
      })
      .filter((embarque) => {
        if (s) {
          const matchHeaderSearch =
            (embarque.folioEmbarque || "").toLowerCase().includes(s) ||
            (embarque.manifiesto || "").toLowerCase().includes(s) ||
            (embarque.cliente || "").toLowerCase().includes(s) ||
            (embarque.destino || "").toLowerCase().includes(s) ||
            (embarque.consigneNombre || "").toLowerCase().includes(s);

          const matchDetailSearch =
            Array.isArray(embarque.detallesFiltrados) &&
            embarque.detallesFiltrados.length > 0;

          const matchSearch = matchHeaderSearch || matchDetailSearch;

          if (!matchSearch) return false;
        }

        if (hasDetailFilters) {
          if (embarque.detallesFiltrados.length === 0) return false;
        }

        const fechaEmbarque =
          embarque.fechaEmbarque || embarque.fecha_embarque
            ? String(embarque.fechaEmbarque || embarque.fecha_embarque).split(
                "T",
              )[0]
            : "";

        if (
          filters.fechaDesde &&
          (!fechaEmbarque || fechaEmbarque < filters.fechaDesde)
        ) {
          return false;
        }

        if (
          filters.fechaHasta &&
          (!fechaEmbarque || fechaEmbarque > filters.fechaHasta)
        ) {
          return false;
        }

        return true;
      });
  }, [embarques, search, filters, hasDetailFilters, getDetallesFiltrados]);

  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((e) => {
      const key = e.fechaEmbarque
        ? String(e.fechaEmbarque).split("T")[0]
        : "sin-fecha";
      (groups[key] ||= []).push(e);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const resumenGeneral = useMemo(() => {
    const totalPallets = filtered.reduce(
      (sum, embarque) =>
        sum +
        (hasDetailFilters
          ? embarque.totalPalletsFiltrados
          : embarque.totalPalletsApi),
      0,
    );

    const totalCajas = filtered.reduce(
      (sum, embarque) =>
        sum +
        (hasDetailFilters
          ? embarque.totalCajasFiltradas
          : embarque.totalCajasApi),
      0,
    );

    const manifiestosUnicos = new Set(
      filtered
        .map((embarque) => String(embarque.manifiesto || "").trim())
        .filter((manifiesto) => manifiesto !== ""),
    );

    return {
      totalPallets,
      totalCajas,
      totalManifiestos: manifiestosUnicos.size,
    };
  }, [filtered, hasDetailFilters]);

  const handleExportExcel = useCallback(() => {
    if (activeTab === "preembarques") {
      const rows = preEmbarques.map((p) => ({
        Folio: p.folioPreEmbarque || "",
        Fecha: p.fecha || p.createdAt || "",
        Cliente: p.cliente || "",
        Destino: p.destino || "",
        Manifiesto: p.manifiesto || "",
        Estado: p.status || "",
        Pallets: Number(p.detalles?.length || 0),
      }));

      const ok = exportRowsToExcel({
        rows,
        fileName: `preembarques_${getTodayLocalISO()}.xlsx`,
        sheetName: "PreEmbarques",
        emptyMessage: "No hay pre-embarques para exportar",
        alert,
      });
      if (ok) alert.success("Pre-embarques exportados a Excel");
      return;
    }

    const rows = filtered.flatMap((e) => {
      const details = Array.isArray(e.detallesFiltrados)
        ? e.detallesFiltrados
        : Array.isArray(e.detalles)
          ? e.detalles
          : [];

      if (details.length === 0) {
        return [
          {
            "Folio Embarque": e.folioEmbarque || "",
            "Fecha Embarque": formatDateMx(e.fechaEmbarque || e.fecha_embarque),
            Cliente: e.cliente || "",
            Destino: e.destino || "",
            Manifiesto: e.manifiesto || "",
            Transporte: e.transporte || "",
            Placa: e.placa || "",
            Chofer: e.chofer || "",
            Consignatario: e.consigneNombre || "",
            "Tipo Venta":
              tipoVentaConfig[e.tipoVenta]?.label || e.tipoVenta || "",
            Estado: statusConfig[e.status]?.label || e.status || "",
            Pallet: "",
            Entrada: "",
            "Es Detalle": "No",
            Productor: "",
            Variedad: "",
            Presentacion: "",
            Marca: "",
            Etiqueta: "",
            Calibre: "",
            "Lote PT": "",
            "Lote Empaque": "",
            "Fecha Produccion": "",
            Cajas: 0,
            "Peso (kg)": 0,
            "Bascula (kg)": 0,
          },
        ];
      }

      return details.flatMap((d) => {
        const prodDetalles = Array.isArray(d?._filteredSubDetalles)
          ? d._filteredSubDetalles
          : d?.produccion?.detalles;
        const hasSubs = Array.isArray(prodDetalles) && prodDetalles.length > 1;

        const fechaEmbarqueDetalle = formatDateMx(
          e.fechaEmbarque || e.fecha_embarque,
        );
        const fechaProduccionDetalle = formatDateMx(
          resolvePalletProductionDateRaw(d, prodDetalles),
        );

        const sourceColas =
          extractMixtureStructure(d.produccion?.observaciones)?.source_colas ||
          [];

        const lotesBySourceColaId = new Map(
          sourceColas
            .map((source) => [
              parseInt(source?.id, 10),
              String(
                source?.lote_producto_terminado ||
                  source?.loteProductoTerminado ||
                  "",
              ).trim(),
            ])
            .filter(([id, lote]) => Number.isInteger(id) && id > 0 && lote),
        );

        const firstProdDetalle =
          Array.isArray(prodDetalles) && prodDetalles.length > 0
            ? prodDetalles[0]
            : null;

        const etiquetaPadre =
          String(
            d.etiqueta ||
              d.produccion?.etiqueta ||
              getRecipeEtiquetaByCalibre(
                d?.produccion?.recipe,
                d?.calibre ||
                  d?.produccion?.calibre ||
                  firstProdDetalle?.calibre,
              ) ||
              d.produccion?.recipe?.outputProduct?.brand?.name ||
              d.marca ||
              "",
          ).trim() || "—";

        const lotesSubs = Array.isArray(prodDetalles)
          ? [
              ...new Set(
                prodDetalles
                  .map((sub) => {
                    const loteDirecto =
                      sub?.loteProductoTerminado ||
                      sub?.lote_producto_terminado ||
                      "";
                    if (loteDirecto) return String(loteDirecto).trim();
                    return String(
                      lotesBySourceColaId.get(
                        extractMixSourceColaId(sub?.observaciones),
                      ) || "",
                    ).trim();
                  })
                  .filter(Boolean),
              ),
            ]
          : [];

        const lotePtPadre =
          d.loteProductoTerminado || d.lote_producto_terminado
            ? String(d.loteProductoTerminado || d.lote_producto_terminado)
            : lotesSubs.length === 1
              ? lotesSubs[0]
              : lotesSubs.length > 1
                ? `${lotesSubs.length} lotes (mixto)`
                : "—";

        const loteEmpaquePadre =
          d.loteEmpaque ||
          d.lote_empaque ||
          getLoteEmpaqueLikeProduccion(d?.produccion?.proceso) ||
          getLoteEmpaqueLikeProduccion(d?.proceso) ||
          getLoteEmpaqueLikeProduccion(firstProdDetalle?.proceso) ||
          d.produccion?.proceso?.lote?.nombre ||
          d.produccion?.proceso?.lote?.numeroLote ||
          d.produccion?.proceso?.lote?.numero_lote ||
          d.lote ||
          "—";

        const parentRow = {
          "Folio Embarque": e.folioEmbarque || "",
          "Fecha Embarque": fechaEmbarqueDetalle,
          Cliente: e.cliente || "",
          Destino: e.destino || "",
          Manifiesto: e.manifiesto || "",
          Transporte: e.transporte || "",
          Placa: e.placa || "",
          Chofer: e.chofer || "",
          Consignatario: e.consigneNombre || "",
          "Tipo Venta":
            tipoVentaConfig[e.tipoVenta]?.label || e.tipoVenta || "",
          Estado: statusConfig[e.status]?.label || e.status || "",
          Pallet: d.numeroPallet || "",
          Entrada: "",
          "Es Detalle": "No",
          Productor: d.productor || "—",
          Variedad: d.variedad || "—",
          Presentacion: d.presentacion || d.tipoEmpaque || "—",
          Marca: d.marca || "—",
          Etiqueta: etiquetaPadre,
          Calibre: d.calibre || "—",
          "Lote PT": lotePtPadre,
          "Lote Empaque": String(loteEmpaquePadre),
          "Fecha Produccion": fechaProduccionDetalle,
          Cajas: Number(d.cajas || 0),
          "Peso (kg)": Number(parseFloat(d.pesoKg || 0)),
          "Bascula (kg)": Number(
            getDetallePesoBasculaVisible(d, d.cajas || d.totalCajas || 0),
          ),
        };

        if (!hasSubs) return [parentRow];

        const subRows = prodDetalles.map((sub, index) => {
          const subProductor = sub?.proceso?.productor
            ? `${sub.proceso.productor.nombre} ${sub.proceso.productor.apellido || ""}`.trim()
            : d.productor || "—";

          const subEtiqueta =
            getRecipeEtiquetaByCalibre(sub?.recipe, sub?.calibre) ||
            getRecipeEtiquetaByCalibre(
              d?.produccion?.recipe,
              sub?.calibre || d?.calibre,
            ) ||
            sub?.etiqueta ||
            sub?.label ||
            sub?.etiqueta_nombre ||
            d.etiqueta ||
            d?.produccion?.etiqueta ||
            sub?.marca ||
            d.marca ||
            "—";

          return {
            ...parentRow,
            Entrada: Number(
              sub.numeroEntrada || sub.numero_entrada || index + 1,
            ),
            "Es Detalle": "Si",
            Productor: subProductor,
            Presentacion: sub.presentacion || d.presentacion || "—",
            Marca: sub.marca || d.marca || "—",
            Etiqueta: subEtiqueta,
            Calibre: sub.calibre || d.calibre || "—",
            "Lote PT":
              String(
                sub?.loteProductoTerminado ||
                  sub?.lote_producto_terminado ||
                  lotesBySourceColaId.get(
                    extractMixSourceColaId(sub?.observaciones),
                  ) ||
                  "",
              ).trim() || "—",
            "Lote Empaque":
              getLoteEmpaqueLikeProduccion(sub?.proceso) ||
              sub?.proceso?.lote?.nombre ||
              sub?.proceso?.lote?.numeroLote ||
              sub?.proceso?.lote?.numero_lote ||
              sub?.lote ||
              "—",
            "Fecha Produccion": formatDateMx(resolveSubProductionDateRaw(sub)),
            // El total general ignora filas detalle; aquí sí mostramos el peso proporcional por entrada.
            Cajas: "",
            "Peso (kg)": "",
            "Bascula (kg)": Number(
              getDetallePesoBasculaVisible(
                d,
                sub?.totalCajas ?? sub?.total_cajas ?? 0,
              ),
            ),
          };
        });

        return [parentRow, ...subRows];
      });
    });

    const rowsSinSubtotales = rows.filter((row) => {
      const folio = String(row?.["Folio Embarque"] || "")
        .trim()
        .toUpperCase();
      const pallet = String(row?.Pallet || "")
        .trim()
        .toUpperCase();
      if (folio.startsWith("TOTAL")) return false;
      if (pallet.startsWith("TOTAL")) return false;
      return true;
    });

    const resumenNoDetalle = rowsSinSubtotales.reduce(
      (acc, row) => {
        if (row["Es Detalle"] === "No") {
          acc.cajas += Number(row.Cajas || 0);
          acc.peso += Number(row["Peso (kg)"] || 0);
          acc.bascula += Number(row["Bascula (kg)"] || 0);
        }
        return acc;
      },
      { cajas: 0, peso: 0, bascula: 0 },
    );

    rowsSinSubtotales.push({
      "Folio Embarque": "TOTAL GENERAL",
      "Fecha Embarque": "",
      Cliente: "",
      Destino: "",
      Manifiesto: "",
      Transporte: "",
      Placa: "",
      Chofer: "",
      Consignatario: "",
      "Tipo Venta": "",
      Estado: "",
      Pallet: "",
      Entrada: "",
      "Es Detalle": "No",
      Productor: "",
      Variedad: "",
      Presentacion: "",
      Marca: "",
      Etiqueta: "",
      Calibre: "",
      "Lote PT": "",
      "Lote Empaque": "",
      "Fecha Produccion": "",
      Cajas: resumenNoDetalle.cajas,
      "Peso (kg)": resumenNoDetalle.peso,
      "Bascula (kg)": resumenNoDetalle.bascula,
    });

    const ok = exportRowsToExcel({
      rows: rowsSinSubtotales,
      fileName: `embarques_${getTodayLocalISO()}.xlsx`,
      sheetName: "EmbarquesDetalle",
      emptyMessage: "No hay embarques para exportar",
      includeTotals: false,
      alert,
    });
    if (ok) alert.success("Embarques exportados a Excel");
  }, [activeTab, preEmbarques, filtered, alert]);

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

  const handleCreate = async (formData) => {
    try {
      await createEmbarque(formData);

      // Solo marcar el pre-embarque como completado cuando el embarque se guarda correctamente.
      if (preEmbarqueData?.preEmbarqueId) {
        try {
          await preEmbarquesHook.completarPreEmbarque(
            preEmbarqueData.preEmbarqueId,
          );
          fetchPreEmbarques();
        } catch (completeErr) {
          alert.error(
            completeErr.message ||
              "El embarque se guardo, pero no se pudo marcar el pre-embarque como completado",
          );
        }
      }

      alert.success("Embarque registrado exitosamente");
    } catch (err) {
      alert.error(err.message || "Error al registrar embarque");
      throw err;
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirmDelete(
      "¿Eliminar este embarque? Los pallets volveran a estar disponibles.",
    );
    if (!ok) return;
    try {
      await deleteEmbarque(id);
      alert.success("Embarque eliminado");
    } catch (err) {
      alert.error(err.message || "Error al eliminar");
    }
  };

  const handleOpenManifiestoPreview = async (embarque) => {
    try {
      let empresaLogoUrl = null;
      try {
        if (enterprise?.id) {
          const res = await enterprisesAPI.getLogoData(enterprise.id);
          empresaLogoUrl =
            res?.data?.logoDataUrl || res?.data?.logo_data_url || null;
        }
      } catch {
        // Continue without logo
      }

      let sentinelLogoUrl = null;
      try {
        sentinelLogoUrl = await toDataUrl("/img/logos/sentinel-icon.png");
      } catch {
        // Continue without logo
      }

      // Ordenar detalles por posición de carga antes de generar el PDF
      const embarqueParaPDF = {
        ...embarque,
        detalles: [...(embarque.detalles || [])].sort((a, b) => {
          const posA = a.posicionCarga ?? a.posicion_carga ?? Infinity;
          const posB = b.posicionCarga ?? b.posicion_carga ?? Infinity;
          return posA - posB;
        }),
      };

      const blob = await pdf(
        <CargoManifestPDF
          embarque={embarqueParaPDF}
          empresaLogoUrl={empresaLogoUrl}
          sentinelLogoUrl={sentinelLogoUrl}
        />,
      ).toBlob();

      if (manifiestoPreview?.url) URL.revokeObjectURL(manifiestoPreview.url);

      const url = URL.createObjectURL(blob);
      setManifiestoPreview({
        url,
        fileName: `Manifiesto_${embarque.manifiesto || embarque.folioEmbarque}.pdf`,
        label: embarque.manifiesto || embarque.folioEmbarque || "Manifiesto",
      });
    } catch (err) {
      alert.error(err.message || "Error al generar manifiesto");
    }
  };

  const handleCloseManifiestoPreview = () => {
    if (manifiestoPreview?.url) URL.revokeObjectURL(manifiestoPreview.url);
    setManifiestoPreview(null);
  };

  const handleDownloadManifiesto = () => {
    if (!manifiestoPreview) return;
    const a = document.createElement("a");
    a.href = manifiestoPreview.url;
    a.download = manifiestoPreview.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrintManifiesto = () => {
    if (!manifiestoPreview) return;
    const w = window.open(manifiestoPreview.url, "_blank");
    w?.focus();
  };

  const handleCreatePreEmbarque = () => {
    setScannerPreEmbarqueId(null);
    setShowScanner(true);
  };

  const handleOpenScanner = (preEmbarqueId) => {
    setScannerPreEmbarqueId(preEmbarqueId);
    setShowScanner(true);
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
    setScannerPreEmbarqueId(null);
    fetchPreEmbarques();
  };

  const handleDeletePreEmbarque = async (id) => {
    const ok = await confirmDelete("¿Cancelar este pre-embarque?");
    if (!ok) return;
    try {
      await deletePreEmbarque(id);
      alert.success("Pre-embarque cancelado");
      fetchPreEmbarques();
    } catch (err) {
      alert.error(err.message || "Error al cancelar");
    }
  };

  const handleCompletarPreEmbarque = async (preEmb) => {
    try {
      const datos = await preEmbarquesHook.convertirDatos(preEmb.id);
      if (!datos) return;

      // Abrir formulario de embarque con datos precargados; no completar pre-embarque aun.
      setPreEmbarqueData(datos);
      setShowModal(true);
      alert.success(
        `Pre-embarque ${preEmb.folioPreEmbarque} listo. Completa y guarda el embarque para finalizar.`,
      );
    } catch (err) {
      alert.error(err.message || "Error al completar pre-embarque");
    }
  };

  if (!entityId) {
    return (
      <div className='flex flex-col items-center justify-center h-64 text-gray-400'>
        <Building2 className='w-12 h-12 mb-3' />
        <p className='font-medium'>Selecciona una planta empacadora</p>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* HEADER */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <Truck className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Embarques
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {activeTab === "embarques"
                ? `${filtered.length} embarques registrados`
                : `${preEmbarques.length} pre-embarques`}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <button
            onClick={handleExportExcel}
            disabled={
              activeTab === "embarques"
                ? filtered.length === 0
                : preEmbarques.length === 0
            }
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <FileDown className='w-4 h-4' /> Exportar Excel
          </button>
          {activeTab === "preembarques" && (
            <button
              onClick={handleCreatePreEmbarque}
              className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl shadow-lg shadow-purple-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
            >
              <QrCode className='w-5 h-5' /> Nuevo Pre-Embarque
            </button>
          )}
          {activeTab === "embarques" && (
            <button
              onClick={() => {
                setPreEmbarqueData(null);
                setShowModal(true);
              }}
              className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
            >
              <Plus className='w-5 h-5' /> Nuevo Embarque
            </button>
          )}
        </div>
      </div>

      {/* TABS */}
      <div className='flex gap-1 bg-gray-100 dark:bg-gray-700/50 p-1 rounded-xl max-w-md'>
        {[
          { key: "embarques", label: "Embarques", icon: Truck },
          { key: "preembarques", label: "Pre-Embarques", icon: QrCode },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            <tab.icon className='w-4 h-4' /> {tab.label}
          </button>
        ))}
      </div>

      {/* SEARCH + FILTERS - only for embarques */}
      {activeTab === "embarques" && (
        <Card className='p-4 border border-gray-200 dark:border-gray-700'>
          <div className='flex items-center justify-between gap-3 mb-3'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
              Filtros
            </h3>
            {hasActiveFilters && (
              <button
                type='button'
                onClick={clearFilters}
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
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Buscar por folio embarque/recepción, manifiesto, cliente...'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
                />
              </div>
            </div>

            <div>
              <label className='block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1'>
                Productor
              </label>
              <select
                value={filters.productor}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, productor: e.target.value }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todos los productores</option>
                {filterOptions.productores.map((productor) => (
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
                value={filters.lote}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, lote: e.target.value }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todos los lotes</option>
                {filterOptions.lotes.map((lote) => (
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
                value={filters.variedad}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, variedad: e.target.value }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todas las variedades</option>
                {filterOptions.variedades.map((variedad) => (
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
                value={filters.presentacion}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    presentacion: e.target.value,
                  }))
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 transition-colors'
              >
                <option value=''>Todas las presentaciones</option>
                {filterOptions.presentaciones.map((presentacion) => (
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
                  value={filters.fechaDesde}
                  onChange={(e) =>
                    setFilters((prev) => ({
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
                  value={filters.fechaHasta}
                  onChange={(e) =>
                    setFilters((prev) => ({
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
      )}

      {activeTab === "embarques" && (
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
          <Card className='p-4 text-center'>
            <p className='text-2xl font-bold text-cyan-600 dark:text-cyan-400'>
              {resumenGeneral.totalPallets.toLocaleString("es-MX")}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              Pallets totales
            </p>
          </Card>

          <Card className='p-4 text-center'>
            <p className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              {resumenGeneral.totalCajas.toLocaleString("es-MX")}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              Total cajas
            </p>
          </Card>

          <Card className='p-4 text-center'>
            <p className='text-2xl font-bold text-indigo-600 dark:text-indigo-400'>
              {resumenGeneral.totalManifiestos.toLocaleString("es-MX")}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              Manifiestos
            </p>
          </Card>
        </div>
      )}

      {/* TABLE - EMBARQUES */}
      {activeTab === "embarques" && (
        <>
          {loading ? (
            <div className='text-center py-16 text-gray-400'>
              <div className='w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3' />
              Cargando embarques...
            </div>
          ) : filtered.length === 0 ? (
            <Card className='p-12'>
              <div className='text-center text-gray-400'>
                <Truck className='w-12 h-12 mx-auto mb-3 opacity-40' />
                <p className='font-medium'>
                  {search ? "Sin resultados" : "No hay embarques registrados"}
                </p>
              </div>
            </Card>
          ) : (
            <div className='space-y-3'>
              {groupedByDay.map(([dateKey, items]) => {
                const isDayCollapsed = collapsedDays[dateKey];
                const dayPallets = items.reduce(
                  (a, e) =>
                    a +
                    (hasDetailFilters
                      ? e.totalPalletsFiltrados
                      : e.totalPalletsApi),
                  0,
                );
                const dayCajas = items.reduce(
                  (a, e) =>
                    a +
                    (hasDetailFilters
                      ? e.totalCajasFiltradas
                      : e.totalCajasApi),
                  0,
                );
                const dayPeso = items.reduce(
                  (a, e) => a + getEmbarquePesoVisible(e, hasDetailFilters),
                  0,
                );
                return (
                  <Card key={dateKey} className='overflow-hidden'>
                    <button
                      onClick={() => toggleDay(dateKey)}
                      className='w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'
                    >
                      <div className='flex items-center gap-3'>
                        {isDayCollapsed ? (
                          <ChevronRight className='w-4 h-4 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-4 h-4 text-gray-400' />
                        )}
                        <span className='font-semibold text-gray-800 dark:text-white text-sm'>
                          {formatDiaGrupo(dateKey)}
                        </span>
                        <span className='text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full'>
                          {items.length} embarque{items.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className='flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400'>
                        <span>{dayPallets} pallets</span>
                        <span className='font-semibold text-blue-600 dark:text-blue-400'>
                          {dayCajas} cajas
                        </span>
                        <span className='font-semibold text-cyan-600 dark:text-cyan-400'>
                          {dayPeso.toLocaleString("es-MX", {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}{" "}
                          kg
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {!isDayCollapsed && (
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
                                  <th className='px-3 py-2 w-10' />
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Folio
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Manifiesto
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Tipo
                                  </th>
                                  <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Consigne
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Pallets
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Cajas
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Bascula (kg)
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Status
                                  </th>
                                  <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                    Acciones
                                  </th>
                                </tr>
                              </thead>
                              <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                                {items.map((e) => {
                                  const sc =
                                    statusConfig[e.status] ||
                                    statusConfig.programado;
                                  const tc =
                                    tipoVentaConfig[e.tipoVenta] ||
                                    tipoVentaConfig.exportacion;
                                  const isExpanded = expandedId === e.id;
                                  const detallesFiltrados = Array.isArray(
                                    e.detallesFiltrados,
                                  )
                                    ? e.detallesFiltrados
                                    : getDetallesFiltrados(e);
                                  const totalPalletsVisible = hasDetailFilters
                                    ? e.totalPalletsFiltrados
                                    : e.totalPalletsApi;
                                  const totalCajasVisible = hasDetailFilters
                                    ? e.totalCajasFiltradas
                                    : e.totalCajasApi;
                                  const totalBasculaVisible = hasDetailFilters
                                    ? e.pesoBasculaTotalKgFiltrado
                                    : parseFloat(e.pesoBasculaTotalKg || 0);
                                  return (
                                    <Fragment key={e.id}>
                                      <tr className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'>
                                        <td className='px-3 py-2.5'>
                                          <button
                                            onClick={() =>
                                              setExpandedId(
                                                isExpanded ? null : e.id,
                                              )
                                            }
                                            className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors'
                                          >
                                            {isExpanded ? (
                                              <ChevronUp className='w-4 h-4 text-gray-500' />
                                            ) : (
                                              <ChevronDown className='w-4 h-4 text-gray-500' />
                                            )}
                                          </button>
                                        </td>
                                        <td className='px-3 py-2.5 font-medium text-blue-600 dark:text-blue-400'>
                                          {e.folioEmbarque}
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {e.manifiesto || (
                                            <span className='text-gray-400 italic'>
                                              Sin manifiesto
                                            </span>
                                          )}
                                        </td>
                                        <td className='px-3 py-2.5'>
                                          <span
                                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${tc.bg}`}
                                          >
                                            {tc.label}
                                          </span>
                                        </td>
                                        <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                          {e.consigneNombre || "--"}
                                        </td>
                                        <td className='px-3 py-2.5 text-center font-semibold text-gray-700 dark:text-gray-300'>
                                          {totalPalletsVisible}
                                        </td>
                                        <td className='px-3 py-2.5 text-center text-gray-700 dark:text-gray-300'>
                                          {totalCajasVisible}
                                        </td>
                                        <td className='px-3 py-2.5 text-center text-gray-700 dark:text-gray-300'>
                                          {totalBasculaVisible.toLocaleString(
                                            "es-MX",
                                            {
                                              minimumFractionDigits: 1,
                                            },
                                          )}
                                        </td>
                                        <td className='px-3 py-2.5 text-center'>
                                          <span
                                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${sc.bg}`}
                                          >
                                            {sc.label}
                                          </span>
                                        </td>
                                        <td className='px-3 py-2.5 text-center'>
                                          <div className='flex items-center justify-center gap-1'>
                                            {e.tipoVenta === "exportacion" && (
                                              <button
                                                onClick={(ev) => {
                                                  ev.stopPropagation();
                                                  handleOpenManifiestoPreview(
                                                    e,
                                                  );
                                                }}
                                                className='p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                                                title='Vista previa Manifiesto'
                                              >
                                                <FileDown className='w-4 h-4' />
                                              </button>
                                            )}
                                            <button
                                              onClick={() => handleDelete(e.id)}
                                              className='p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                                              title='Eliminar'
                                            >
                                              <Trash2 className='w-4 h-4' />
                                            </button>
                                          </div>
                                        </td>
                                      </tr>

                                      {/* EXPANDED ROW */}
                                      {isExpanded &&
                                        detallesFiltrados.length > 0 && (
                                          <tr>
                                            <td colSpan='10' className='p-0'>
                                              <motion.div
                                                initial={{
                                                  height: 0,
                                                  opacity: 0,
                                                }}
                                                animate={{
                                                  height: "auto",
                                                  opacity: 1,
                                                }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className='bg-blue-50/30 dark:bg-gray-750 border-t border-gray-100 dark:border-gray-700'
                                              >
                                                <div className='p-4'>
                                                  <h5 className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3'>
                                                    Detalle de pallets (
                                                    {detallesFiltrados.length})
                                                  </h5>
                                                  <div className='overflow-x-auto'>
                                                    <table className='w-full text-xs'>
                                                      <thead>
                                                        <tr className='bg-gray-100 dark:bg-gray-700/50 text-left'>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Pos.
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Pallet
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Folio recepcion
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Productor
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Variedad
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Presentación
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Marca
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Etiqueta
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Calibre
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Lote de Producto
                                                            Terminado
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Lote Empaque
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Fecha Produccion
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400'>
                                                            Fecha Embarque
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-right'>
                                                            Cajas
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-right'>
                                                            Peso (kg)
                                                          </th>
                                                          <th className='px-3 py-2 font-medium text-gray-500 dark:text-gray-400 text-right'>
                                                            Bascula (kg)
                                                          </th>
                                                        </tr>
                                                      </thead>
                                                      <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                                                        {detallesFiltrados.map(
                                                          (d) => {
                                                            const prodDetalles =
                                                              Array.isArray(
                                                                d?._filteredSubDetalles,
                                                              )
                                                                ? d._filteredSubDetalles
                                                                : d.produccion
                                                                    ?.detalles;
                                                            const parentCajasVisible =
                                                              Array.isArray(
                                                                prodDetalles,
                                                              ) &&
                                                              prodDetalles.length >
                                                                0
                                                                ? prodDetalles.reduce(
                                                                    (
                                                                      sum,
                                                                      sub,
                                                                    ) =>
                                                                      sum +
                                                                      (parseInt(
                                                                        sub?.totalCajas ??
                                                                          sub?.total_cajas ??
                                                                          0,
                                                                        10,
                                                                      ) || 0),
                                                                    0,
                                                                  )
                                                                : parseInt(
                                                                    d?.cajas ??
                                                                      d?.totalCajas ??
                                                                      0,
                                                                    10,
                                                                  ) || 0;
                                                            const hasSubs =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                1;
                                                            const fechaEmbarqueDetalle =
                                                              formatDateMx(
                                                                e.fechaEmbarque ||
                                                                  e.fecha_embarque,
                                                              );
                                                            const fechaProduccionDetalle =
                                                              formatDateMx(
                                                                resolvePalletProductionDateRaw(
                                                                  d,
                                                                  prodDetalles,
                                                                ),
                                                              );
                                                            const loteTerminadoBase =
                                                              d.loteProductoTerminado ||
                                                              d.lote_producto_terminado;
                                                            const sourceColas =
                                                              extractMixtureStructure(
                                                                d.produccion
                                                                  ?.observaciones,
                                                              )?.source_colas ||
                                                              [];
                                                            const lotesBySourceColaId =
                                                              new Map(
                                                                sourceColas
                                                                  .map(
                                                                    (
                                                                      source,
                                                                    ) => [
                                                                      parseInt(
                                                                        source?.id,
                                                                        10,
                                                                      ),
                                                                      String(
                                                                        source?.lote_producto_terminado ||
                                                                          source?.loteProductoTerminado ||
                                                                          "",
                                                                      ).trim(),
                                                                    ],
                                                                  )
                                                                  .filter(
                                                                    ([
                                                                      id,
                                                                      lote,
                                                                    ]) =>
                                                                      Number.isInteger(
                                                                        id,
                                                                      ) &&
                                                                      id > 0 &&
                                                                      lote,
                                                                  ),
                                                              );
                                                            const lotesOrigenUnicos =
                                                              [
                                                                ...new Set(
                                                                  Array.from(
                                                                    lotesBySourceColaId.values(),
                                                                  ).filter(
                                                                    Boolean,
                                                                  ),
                                                                ),
                                                              ];
                                                            const firstProdDetalle =
                                                              Array.isArray(
                                                                prodDetalles,
                                                              ) &&
                                                              prodDetalles.length >
                                                                0
                                                                ? prodDetalles[0]
                                                                : null;
                                                            const foliosUnicos =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) =>
                                                                            sub
                                                                              ?.proceso
                                                                              ?.folioProceso ||
                                                                            sub
                                                                              ?.proceso
                                                                              ?.folio_proceso ||
                                                                            "",
                                                                        )
                                                                        .map(
                                                                          (
                                                                            value,
                                                                          ) =>
                                                                            String(
                                                                              value,
                                                                            ).trim(),
                                                                        )
                                                                        .filter(
                                                                          Boolean,
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [];
                                                            const productoresUnicos =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) => {
                                                                            const nombre =
                                                                              sub
                                                                                ?.proceso
                                                                                ?.productor
                                                                                ? `${sub.proceso.productor.nombre || ""} ${sub.proceso.productor.apellido || ""}`.trim()
                                                                                : "";
                                                                            return nombre;
                                                                          },
                                                                        )
                                                                        .filter(
                                                                          Boolean,
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [];
                                                            const variedadesSubs =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) =>
                                                                            getVariedad(
                                                                              sub,
                                                                            ) ||
                                                                            "",
                                                                        )
                                                                        .map(
                                                                          (
                                                                            value,
                                                                          ) =>
                                                                            String(
                                                                              value,
                                                                            ).trim(),
                                                                        )
                                                                        .filter(
                                                                          Boolean,
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [];
                                                            const variedadDirecta =
                                                              String(
                                                                d?.variedad
                                                                  ?.nombre ||
                                                                  d?.variedad ||
                                                                  getVariedad(
                                                                    d?.produccion,
                                                                  ) ||
                                                                  getVariedad(
                                                                    d,
                                                                  ) ||
                                                                  "",
                                                              ).trim();
                                                            const variedadDetalle =
                                                              variedadesSubs.length ===
                                                              1
                                                                ? variedadesSubs[0]
                                                                : variedadesSubs.length >
                                                                    1
                                                                  ? `${variedadesSubs.length} variedades`
                                                                  : variedadDirecta ||
                                                                    "—";
                                                            const variedadEsMixta =
                                                              variedadesSubs.length >
                                                              1;
                                                            const productorDetalle =
                                                              productoresUnicos.length >
                                                              1
                                                                ? `${productoresUnicos.length} productores (mixto)`
                                                                : productoresUnicos.length ===
                                                                    1
                                                                  ? productoresUnicos[0]
                                                                  : d.productor ||
                                                                    "—";
                                                            const loteEmpaqueFromProduccion =
                                                              getLoteEmpaqueLikeProduccion(
                                                                d?.produccion
                                                                  ?.proceso,
                                                              ) ||
                                                              getLoteEmpaqueLikeProduccion(
                                                                d?.proceso,
                                                              ) ||
                                                              getLoteEmpaqueLikeProduccion(
                                                                firstProdDetalle?.proceso,
                                                              );
                                                            const loteEmpaqueBase =
                                                              d.loteEmpaque ||
                                                              d.lote_empaque ||
                                                              d.produccion
                                                                ?.loteEmpaque ||
                                                              d.produccion
                                                                ?.lote_empaque ||
                                                              loteEmpaqueFromProduccion ||
                                                              d.produccion
                                                                ?.proceso?.lote
                                                                ?.nombre ||
                                                              d.produccion
                                                                ?.proceso?.lote
                                                                ?.numeroLote ||
                                                              d.produccion
                                                                ?.proceso?.lote
                                                                ?.numero_lote ||
                                                              d.lote;
                                                            const etiquetaFromProduccionRecipe =
                                                              getRecipeEtiquetaByCalibre(
                                                                d?.produccion
                                                                  ?.recipe,
                                                                d?.calibre ||
                                                                  d?.produccion
                                                                    ?.calibre ||
                                                                  firstProdDetalle?.calibre,
                                                              );
                                                            const etiquetasSubs =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) =>
                                                                            getRecipeEtiquetaByCalibre(
                                                                              sub?.recipe,
                                                                              sub?.calibre,
                                                                            ) ||
                                                                            getRecipeEtiquetaByCalibre(
                                                                              d
                                                                                ?.produccion
                                                                                ?.recipe,
                                                                              sub?.calibre,
                                                                            ) ||
                                                                            sub?.etiqueta ||
                                                                            sub?.label ||
                                                                            sub?.etiqueta_nombre ||
                                                                            sub
                                                                              ?.recipe
                                                                              ?.outputProduct
                                                                              ?.brand
                                                                              ?.name ||
                                                                            sub?.marca ||
                                                                            d?.marca ||
                                                                            "",
                                                                        )
                                                                        .map(
                                                                          (
                                                                            value,
                                                                          ) =>
                                                                            String(
                                                                              value,
                                                                            ).trim(),
                                                                        )
                                                                        .filter(
                                                                          Boolean,
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [];
                                                            const etiquetaDetalle =
                                                              String(
                                                                d.etiqueta ||
                                                                  d.produccion
                                                                    ?.etiqueta ||
                                                                  etiquetaFromProduccionRecipe ||
                                                                  d.produccion
                                                                    ?.recipe
                                                                    ?.outputProduct
                                                                    ?.brand
                                                                    ?.name ||
                                                                  d.marca ||
                                                                  "",
                                                              ).trim() ||
                                                              (etiquetasSubs.length ===
                                                              1
                                                                ? etiquetasSubs[0]
                                                                : "—");
                                                            const etiquetaEsMixta =
                                                              etiquetaDetalle ===
                                                                "—" &&
                                                              etiquetasSubs.length >
                                                                1;
                                                            const lotesProductoTerminadoSubs =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) => {
                                                                            const loteDirecto =
                                                                              sub?.loteProductoTerminado ||
                                                                              sub?.lote_producto_terminado ||
                                                                              "";
                                                                            if (
                                                                              loteDirecto
                                                                            ) {
                                                                              return String(
                                                                                loteDirecto,
                                                                              ).trim();
                                                                            }

                                                                            const sourceId =
                                                                              extractMixSourceColaId(
                                                                                sub?.observaciones,
                                                                              );
                                                                            return String(
                                                                              lotesBySourceColaId.get(
                                                                                sourceId,
                                                                              ) ||
                                                                                "",
                                                                            ).trim();
                                                                          },
                                                                        )
                                                                        .filter(
                                                                          Boolean,
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [];
                                                            const loteProductoTerminadoDetalle =
                                                              loteTerminadoBase
                                                                ? String(
                                                                    loteTerminadoBase,
                                                                  )
                                                                : lotesProductoTerminadoSubs.length ===
                                                                    1
                                                                  ? lotesProductoTerminadoSubs[0]
                                                                  : lotesOrigenUnicos.length ===
                                                                      1
                                                                    ? lotesOrigenUnicos[0]
                                                                    : "—";
                                                            const lotesEmpaqueSubs =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) =>
                                                                            sub
                                                                              ?.proceso
                                                                              ?.recepcion
                                                                              ?.loteProductoTerminado ||
                                                                            sub
                                                                              ?.proceso
                                                                              ?.recepcion
                                                                              ?.lote_producto_terminado,
                                                                        )
                                                                        .filter(
                                                                          (
                                                                            value,
                                                                          ) =>
                                                                            value !==
                                                                              null &&
                                                                            value !==
                                                                              undefined &&
                                                                            value !==
                                                                              "",
                                                                        )
                                                                        .map(
                                                                          (
                                                                            value,
                                                                          ) =>
                                                                            String(
                                                                              value,
                                                                            ),
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [];
                                                            const loteEmpaqueDetalle =
                                                              lotesEmpaqueSubs.length ===
                                                              1
                                                                ? lotesEmpaqueSubs[0]
                                                                : lotesEmpaqueSubs.length >
                                                                    1
                                                                  ? `Mixto (${lotesEmpaqueSubs.join(", ")})`
                                                                  : loteEmpaqueBase
                                                                    ? String(
                                                                        loteEmpaqueBase,
                                                                      )
                                                                    : "—";
                                                            const loteProductoTerminadoVisible =
                                                              loteProductoTerminadoDetalle !==
                                                              "—"
                                                                ? loteProductoTerminadoDetalle
                                                                : "—";
                                                            const loteProductoTerminadoEsMixto =
                                                              lotesProductoTerminadoSubs.length >
                                                              1;
                                                            const foliosRecepcionUnicos =
                                                              prodDetalles &&
                                                              prodDetalles.length >
                                                                0
                                                                ? [
                                                                    ...new Set(
                                                                      prodDetalles
                                                                        .map(
                                                                          (
                                                                            sub,
                                                                          ) =>
                                                                            sub
                                                                              ?.proceso
                                                                              ?.recepcion
                                                                              ?.folioRecepcion ||
                                                                            sub
                                                                              ?.proceso
                                                                              ?.recepcion
                                                                              ?.folio_recepcion ||
                                                                            "",
                                                                        )
                                                                        .map(
                                                                          (
                                                                            value,
                                                                          ) =>
                                                                            String(
                                                                              value,
                                                                            ).trim(),
                                                                        )
                                                                        .filter(
                                                                          Boolean,
                                                                        ),
                                                                    ),
                                                                  ]
                                                                : [
                                                                    String(
                                                                      d
                                                                        ?.produccion
                                                                        ?.proceso
                                                                        ?.recepcion
                                                                        ?.folioRecepcion ||
                                                                        d
                                                                          ?.produccion
                                                                          ?.proceso
                                                                          ?.recepcion
                                                                          ?.folio_recepcion ||
                                                                        "",
                                                                    )
                                                                      .trim()
                                                                      .replace(
                                                                        /^$/,
                                                                        "-",
                                                                      ),
                                                                  ].filter(
                                                                    (v) =>
                                                                      v &&
                                                                      v !== "-",
                                                                  );
                                                            const folioRecepcionDetalle =
                                                              foliosRecepcionUnicos.length ===
                                                              0
                                                                ? "-"
                                                                : foliosRecepcionUnicos.length ===
                                                                    1
                                                                  ? foliosRecepcionUnicos[0]
                                                                  : `${foliosRecepcionUnicos.length} folios`;
                                                            return (
                                                              <Fragment
                                                                key={d.id}
                                                              >
                                                                <tr className='hover:bg-gray-50 dark:hover:bg-gray-700/30'>
                                                                  <td className='px-3 py-2 text-gray-500'>
                                                                    {d.posicionCarga && (
                                                                      <span className='bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full font-bold text-xs'>
                                                                        P
                                                                        {
                                                                          d.posicionCarga
                                                                        }
                                                                      </span>
                                                                    )}
                                                                  </td>
                                                                  <td className='px-3 py-2'>
                                                                    <div className='flex items-center gap-1.5'>
                                                                      <span className='font-bold text-blue-600 dark:text-blue-400'>
                                                                        {
                                                                          d.numeroPallet
                                                                        }
                                                                      </span>
                                                                      {d.isCola && (
                                                                        <span className='px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'>
                                                                          Cola
                                                                        </span>
                                                                      )}
                                                                      {hasSubs && (
                                                                        <span className='px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium'>
                                                                          {
                                                                            prodDetalles.length
                                                                          }{" "}
                                                                          ent.
                                                                        </span>
                                                                      )}
                                                                      {foliosUnicos.length >
                                                                        1 && (
                                                                        <span
                                                                          className='px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'
                                                                          title={foliosUnicos.join(
                                                                            ", ",
                                                                          )}
                                                                        >
                                                                          Mixto
                                                                          ·{" "}
                                                                          {
                                                                            foliosUnicos.length
                                                                          }{" "}
                                                                          folios
                                                                        </span>
                                                                      )}
                                                                    </div>
                                                                  </td>
                                                                  <td
                                                                    className='px-3 py-2 text-gray-700 dark:text-gray-300'
                                                                    title={
                                                                      foliosRecepcionUnicos.length >
                                                                      1
                                                                        ? foliosRecepcionUnicos.join(
                                                                            ", ",
                                                                          )
                                                                        : folioRecepcionDetalle
                                                                    }
                                                                  >
                                                                    {
                                                                      folioRecepcionDetalle
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {
                                                                      productorDetalle
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {variedadEsMixta ? (
                                                                      <span
                                                                        className='px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'
                                                                        title={variedadesSubs.join(
                                                                          ", ",
                                                                        )}
                                                                      >
                                                                        {
                                                                          variedadDetalle
                                                                        }
                                                                      </span>
                                                                    ) : (
                                                                      variedadDetalle
                                                                    )}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {d.presentacion ||
                                                                      d.tipoEmpaque ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {d.marca ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {etiquetaEsMixta ? (
                                                                      <span
                                                                        className='px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'
                                                                        title={etiquetasSubs.join(
                                                                          ", ",
                                                                        )}
                                                                      >
                                                                        {
                                                                          etiquetasSubs.length
                                                                        }{" "}
                                                                        etiquetas
                                                                        (mixto)
                                                                      </span>
                                                                    ) : (
                                                                      etiquetaDetalle
                                                                    )}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {d.calibre ||
                                                                      "—"}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {loteProductoTerminadoEsMixto ? (
                                                                      <span
                                                                        className='px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'
                                                                        title={lotesProductoTerminadoSubs.join(
                                                                          ", ",
                                                                        )}
                                                                      >
                                                                        {
                                                                          lotesProductoTerminadoSubs.length
                                                                        }{" "}
                                                                        lotes
                                                                        (mixto)
                                                                      </span>
                                                                    ) : (
                                                                      loteProductoTerminadoVisible
                                                                    )}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {
                                                                      loteEmpaqueDetalle
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {
                                                                      fechaProduccionDetalle
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                                                    {
                                                                      fechaEmbarqueDetalle
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-2 text-right font-medium text-gray-900 dark:text-white'>
                                                                    {
                                                                      parentCajasVisible
                                                                    }
                                                                  </td>
                                                                  <td className='px-3 py-2 text-right text-gray-700 dark:text-gray-300'>
                                                                    {parseFloat(
                                                                      d.pesoKg ||
                                                                        0,
                                                                    ).toLocaleString(
                                                                      "es-MX",
                                                                      {
                                                                        minimumFractionDigits: 1,
                                                                      },
                                                                    )}
                                                                  </td>
                                                                  <td className='px-3 py-2 text-right text-gray-700 dark:text-gray-300'>
                                                                    {getDetallePesoBasculaVisible(
                                                                      d,
                                                                      parentCajasVisible,
                                                                    ).toLocaleString(
                                                                      "es-MX",
                                                                      {
                                                                        minimumFractionDigits: 1,
                                                                      },
                                                                    )}
                                                                  </td>
                                                                </tr>
                                                                {/* Sub-entries for cola pallets */}
                                                                {hasSubs &&
                                                                  prodDetalles.map(
                                                                    (
                                                                      sub,
                                                                      si,
                                                                    ) => {
                                                                      const subProductor =
                                                                        sub
                                                                          .proceso
                                                                          ?.productor
                                                                          ? `${sub.proceso.productor.nombre} ${sub.proceso.productor.apellido || ""}`.trim()
                                                                          : d.productor;
                                                                      const subLoteEmpaque =
                                                                        getLoteEmpaqueLikeProduccion(
                                                                          sub?.proceso,
                                                                        ) ||
                                                                        sub
                                                                          .proceso
                                                                          ?.lote
                                                                          ?.nombre ||
                                                                        sub
                                                                          .proceso
                                                                          ?.lote
                                                                          ?.numeroLote ||
                                                                        sub
                                                                          .proceso
                                                                          ?.lote
                                                                          ?.numero_lote ||
                                                                        sub?.lote ||
                                                                        "—";
                                                                      const subFechaProduccion =
                                                                        formatDateMx(
                                                                          resolveSubProductionDateRaw(
                                                                            sub,
                                                                          ),
                                                                        ) ||
                                                                        "—";
                                                                      const subEtiqueta =
                                                                        getRecipeEtiquetaByCalibre(
                                                                          sub?.recipe,
                                                                          sub?.calibre,
                                                                        ) ||
                                                                        getRecipeEtiquetaByCalibre(
                                                                          d
                                                                            ?.produccion
                                                                            ?.recipe,
                                                                          sub?.calibre ||
                                                                            d?.calibre,
                                                                        ) ||
                                                                        sub?.etiqueta ||
                                                                        sub?.label ||
                                                                        sub?.etiqueta_nombre ||
                                                                        d.etiqueta ||
                                                                        d
                                                                          ?.produccion
                                                                          ?.etiqueta ||
                                                                        sub?.marca ||
                                                                        d.marca ||
                                                                        "—";
                                                                      const subLoteTerminado =
                                                                        String(
                                                                          sub?.loteProductoTerminado ||
                                                                            sub?.lote_producto_terminado ||
                                                                            lotesBySourceColaId.get(
                                                                              extractMixSourceColaId(
                                                                                sub?.observaciones,
                                                                              ),
                                                                            ) ||
                                                                            loteProductoTerminadoVisible ||
                                                                            "—",
                                                                        ).trim() ||
                                                                        "—";
                                                                      const subFolioRecepcion =
                                                                        String(
                                                                          sub
                                                                            ?.proceso
                                                                            ?.recepcion
                                                                            ?.folioRecepcion ||
                                                                            sub
                                                                              ?.proceso
                                                                              ?.recepcion
                                                                              ?.folio_recepcion ||
                                                                            folioRecepcionDetalle ||
                                                                            "-",
                                                                        ).trim() ||
                                                                        "-";
                                                                      return (
                                                                        <tr
                                                                          key={`${d.id}-sub-${si}`}
                                                                          className='bg-amber-50/50 dark:bg-amber-900/10'
                                                                        >
                                                                          <td className='px-3 py-1.5 text-gray-400'></td>
                                                                          <td className='px-3 py-1.5 pl-8 text-gray-500 dark:text-gray-400 text-xs'>
                                                                            Entrada{" "}
                                                                            {sub.numeroEntrada ||
                                                                              si +
                                                                                1}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400 font-mono'>
                                                                            {
                                                                              subFolioRecepcion
                                                                            }
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {subProductor ||
                                                                              "—"}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {d.variedad ||
                                                                              "—"}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {sub.presentacion ||
                                                                              d.presentacion ||
                                                                              "—"}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {sub.marca ||
                                                                              d.marca ||
                                                                              "—"}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {
                                                                              subEtiqueta
                                                                            }
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {sub.calibre ||
                                                                              d.calibre ||
                                                                              "—"}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {
                                                                              subLoteTerminado
                                                                            }
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {
                                                                              subLoteEmpaque
                                                                            }
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {
                                                                              subFechaProduccion
                                                                            }
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-gray-500 dark:text-gray-400'>
                                                                            {
                                                                              fechaEmbarqueDetalle
                                                                            }
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-right text-gray-500 dark:text-gray-400'>
                                                                            {sub.totalCajas ??
                                                                              "—"}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-right text-gray-500 dark:text-gray-400'>
                                                                            {parseFloat(
                                                                              sub.pesoNetoKg ||
                                                                                0,
                                                                            ).toLocaleString(
                                                                              "es-MX",
                                                                              {
                                                                                minimumFractionDigits: 1,
                                                                              },
                                                                            )}
                                                                          </td>
                                                                          <td className='px-3 py-1.5 text-right text-gray-500 dark:text-gray-400'>
                                                                            {getDetallePesoBasculaVisible(
                                                                              d,
                                                                              sub.totalCajas ??
                                                                                sub.total_cajas ??
                                                                                0,
                                                                            ).toLocaleString(
                                                                              "es-MX",
                                                                              {
                                                                                minimumFractionDigits: 1,
                                                                              },
                                                                            )}
                                                                          </td>
                                                                        </tr>
                                                                      );
                                                                    },
                                                                  )}
                                                              </Fragment>
                                                            );
                                                          },
                                                        )}
                                                      </tbody>
                                                    </table>
                                                  </div>
                                                </div>
                                              </motion.div>
                                            </td>
                                          </tr>
                                        )}
                                    </Fragment>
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

      {/* PRE-EMBARQUES LIST */}
      {activeTab === "preembarques" && (
        <>
          {loadingPre ? (
            <div className='text-center py-16 text-gray-400'>
              <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3' />
              Cargando pre-embarques...
            </div>
          ) : preEmbarques.length === 0 ? (
            <Card className='p-12'>
              <div className='text-center text-gray-400'>
                <QrCode className='w-12 h-12 mx-auto mb-3 opacity-40' />
                <p className='font-medium'>No hay pre-embarques</p>
                <p className='text-sm mt-1'>
                  Crea uno para escanear pallets con QR
                </p>
              </div>
            </Card>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              {preEmbarques.map((pe) => {
                const sc =
                  preEmbarqueStatusConfig[pe.status] ||
                  preEmbarqueStatusConfig.abierto;
                const escaneados = pe.detallesCount || pe.detalles?.length || 0;
                const pct =
                  pe.espaciosCaja > 0
                    ? Math.round((escaneados / pe.espaciosCaja) * 100)
                    : 0;
                return (
                  <motion.div
                    key={pe.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className='p-5 hover:shadow-lg transition-shadow'>
                      <div className='flex items-start justify-between mb-3'>
                        <div>
                          <h3 className='font-bold text-gray-800 dark:text-white text-lg'>
                            {pe.folioPreEmbarque}
                          </h3>
                          <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                            {new Date(pe.createdAt).toLocaleDateString()} ·{" "}
                            {pe.creator?.name || ""}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${sc.bg}`}
                        >
                          {sc.label}
                        </span>
                      </div>

                      {/* Progress */}
                      <div className='mb-4'>
                        <div className='flex items-center justify-between text-sm mb-1'>
                          <span className='text-gray-500 dark:text-gray-400'>
                            {escaneados} / {pe.espaciosCaja} pallets
                          </span>
                          <span className='font-bold text-gray-700 dark:text-gray-300'>
                            {pct}%
                          </span>
                        </div>
                        <div className='h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden'>
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pct >= 80
                                ? "bg-green-500"
                                : pct >= 50
                                  ? "bg-blue-500"
                                  : "bg-purple-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className='flex items-center gap-2'>
                        {pe.status === "abierto" && (
                          <>
                            <button
                              onClick={() => handleOpenScanner(pe.id)}
                              className='flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors text-sm font-medium'
                            >
                              <ScanLine className='w-4 h-4' /> Escanear
                            </button>
                            {escaneados > 0 && (
                              <button
                                onClick={() => handleCompletarPreEmbarque(pe)}
                                className='flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors text-sm font-medium'
                              >
                                <ArrowRight className='w-4 h-4' /> Completar
                              </button>
                            )}
                            <button
                              onClick={() => handleDeletePreEmbarque(pe.id)}
                              className='p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                              title='Cancelar pre-embarque'
                            >
                              <Trash2 className='w-4 h-4' />
                            </button>
                          </>
                        )}
                        {pe.status === "completado" && (
                          <span className='text-sm text-green-600 dark:text-green-400 flex items-center gap-1'>
                            <Check className='w-4 h-4' /> Convertido a embarque
                          </span>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* EMBARQUE MODAL */}
      <AnimatePresence>
        {showModal && (
          <EmbarqueFormModal
            isOpen={showModal}
            onClose={() => {
              setShowModal(false);
              setPreEmbarqueData(null);
            }}
            onSave={handleCreate}
            pallets={palletsDisponibles}
            loadingPallets={loadingPallets}
            onLoadPallets={fetchPalletsDisponibles}
            consignatarios={consignatarios}
            onLoadConsignatarios={fetchConsignatarios}
            onCreateConsignatario={createConsignatario}
            initialPreEmbarqueData={preEmbarqueData}
          />
        )}
      </AnimatePresence>

      {/* PRE-EMBARQUE SCANNER MODAL */}
      <AnimatePresence>
        {showScanner && (
          <PreEmbarqueScannerModal
            isOpen={showScanner}
            preEmbarqueId={scannerPreEmbarqueId}
            onClose={handleCloseScanner}
            hookRef={hookRef}
            onCreated={fetchPreEmbarques}
            alert={alert}
            confirmAction={confirmAction}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {manifiestoPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-70 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 md:p-6'
            onClick={handleCloseManifiestoPreview}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.18 }}
              className='bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl h-[92vh] overflow-hidden flex flex-col'
              onClick={(e) => e.stopPropagation()}
            >
              <div className='flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-600 to-indigo-700'>
                <div className='flex items-center gap-3 text-white min-w-0'>
                  <div className='p-2 rounded-lg bg-white/15'>
                    <FileText className='w-5 h-5' />
                  </div>
                  <div className='min-w-0'>
                    <h3 className='font-semibold truncate'>
                      Vista previa · Manifiesto
                    </h3>
                    <p className='text-xs text-indigo-100 truncate'>
                      {manifiestoPreview.label}
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <button
                    onClick={handleDownloadManifiesto}
                    className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition'
                  >
                    <FileDown className='w-4 h-4' />
                    <span className='hidden sm:inline'>Descargar</span>
                  </button>
                  <button
                    onClick={handlePrintManifiesto}
                    className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition'
                  >
                    <Printer className='w-4 h-4' />
                    <span className='hidden sm:inline'>Imprimir</span>
                  </button>
                  <button
                    onClick={handleCloseManifiestoPreview}
                    className='p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition'
                    aria-label='Cerrar vista previa del manifiesto'
                  >
                    <X className='w-4 h-4' />
                  </button>
                </div>
              </div>

              <div className='flex-1 bg-gray-100 dark:bg-gray-950'>
                <iframe
                  src={manifiestoPreview.url}
                  title={manifiestoPreview.fileName}
                  className='w-full h-full border-0'
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmbarquesEmpaqueView;

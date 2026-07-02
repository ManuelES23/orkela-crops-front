import { Fragment, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Download,
  LayoutDashboard,
  Search,
} from "lucide-react";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import {
  useDashboardEmpaque,
  useEmbarquesEmpaque,
  useProduccionEmpaque,
} from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { Button, Card, LoadingScreen } from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const PAGE_SIZES = [25, 50, 100];
const PRODUCER_TARGET_REGEX = /daniell?a/i;

const toNum = (value) => Number(value || 0) || 0;

const firstNonEmptyText = (...values) => {
  for (const value of values) {
    const text = String(value || "").trim();
    if (text) return text;
  }
  return "";
};

const toIsoDayMX = (value) => {
  if (!value) return "";
  const raw = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw.split("T")[0] || "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
  }).format(date);
};

const formatInt = (value) =>
  Math.round(toNum(value)).toLocaleString("es-MX", {
    maximumFractionDigits: 0,
  });

const formatPercent = (value) => `${toNum(value).toFixed(2)} %`;

const IndicatorStrip = ({ items }) => (
  <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3'>
    {items.map((item) => (
      <div
        key={item.label}
        className='rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 p-3'
      >
        <p className='text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
          {item.label}
        </p>
        <p className='mt-1 text-lg font-bold text-gray-900 dark:text-gray-100'>
          {item.value}
        </p>
      </div>
    ))}
  </div>
);

const todayLocalISO = () => new Date().toISOString().split("T")[0];

const normalizeText = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const isTargetProducerName = (value) => {
  const normalized = normalizeText(value);
  if (!normalized) return false;
  return PRODUCER_TARGET_REGEX.test(normalized);
};

const getProducerCandidates = (item) => {
  const direct = item?.productor;
  const recepcion = item?.recepcion?.productor;
  const proceso = item?.proceso?.productor;
  const salidaCampo = item?.salidaCampo?.productor;

  const sourceList = [direct, recepcion, proceso, salidaCampo].filter(Boolean);

  const names = sourceList.flatMap((p) => [
    p?.nombreCompleto,
    p?.fullName,
    [p?.nombre, p?.apellido].filter(Boolean).join(" "),
    p?.name,
  ]);

  return names.filter(Boolean);
};

const isTargetProducerRecord = (item) =>
  getProducerCandidates(item).some((name) => isTargetProducerName(name));

const equalsNormalized = (a, b) =>
  normalizeText(a) && normalizeText(a) === normalizeText(b);

const producerMatchesTarget = (value, targetName) => {
  if (targetName) return equalsNormalized(value, targetName);
  return isTargetProducerName(value);
};

const getRowProducerName = (row) => {
  const productor = row?.proceso?.productor;
  if (!productor) return "";
  return `${productor.nombre || ""} ${productor.apellido || ""}`.trim();
};

const getProduccionEffectiveDateLikeSubmodule = (item) =>
  toIsoDayMX(
    (item?.isCola ? item?.createdAt : null) ||
      item?.fechaProduccion ||
      item?.fecha_produccion ||
      item?.fecha ||
      item?.createdAt,
  );

const buildProduccionRowsLikeSubmodule = (producciones) => {
  const rows = [];

  (Array.isArray(producciones) ? producciones : []).forEach((p) => {
    const detalles = Array.isArray(p?.detalles) ? p.detalles : [];
    const baseDate = getProduccionEffectiveDateLikeSubmodule(p) || "";

    if (detalles.length > 0) {
      const totalCajasPallet = toNum(p?.totalCajas || p?.total_cajas);
      const totalCajasDetalles = detalles.reduce(
        (acc, d) => acc + toNum(d?.totalCajas || d?.total_cajas),
        0,
      );

      const baseCajas = Math.max(totalCajasPallet - totalCajasDetalles, 0);
      if (baseCajas > 0) {
        rows.push({
          ...p,
          _virtualKey: `${p?.id || "p"}_base`,
          _dateKey: baseDate,
          totalCajas: baseCajas,
        });
      }

      detalles.forEach((d, idx) => {
        rows.push({
          ...p,
          ...d,
          _virtualKey: `${p?.id || "p"}_${idx}`,
          _dateKey:
            toIsoDayMX(
              d?.fechaProduccion || d?.fecha_produccion || d?.createdAt,
            ) || baseDate,
          totalCajas: toNum(d?.totalCajas || d?.total_cajas),
          proceso: d?.proceso || p?.proceso,
        });
      });

      return;
    }

    rows.push({
      ...p,
      _virtualKey: `${p?.id || "p"}`,
      _dateKey: baseDate,
      totalCajas: toNum(p?.totalCajas || p?.total_cajas),
    });
  });

  return rows;
};

const getConsumidoCantidad = (item) =>
  toNum(item?.cantidadCuartoFrio ?? item?.cantidad_cuarto_frio) +
  toNum(item?.cantidadFresco ?? item?.cantidad_fresco);

const getLoteLabel = (item) =>
  item?.loteOrigen ||
  item?.lote_origen ||
  item?.recepcion?.loteOrigen ||
  item?.recepcion?.lote_origen ||
  item?.proceso?.recepcion?.loteOrigen ||
  item?.proceso?.recepcion?.lote_origen ||
  item?.lote?.nombre ||
  item?.lote?.numeroLote ||
  item?.lote?.numero_lote ||
  item?.recepcion?.lote?.nombre ||
  item?.recepcion?.lote?.numeroLote ||
  item?.recepcion?.lote?.numero_lote ||
  item?.loteNombre ||
  item?.lote_producto_terminado ||
  item?.loteProductoTerminado ||
  "";

const getVariedadLabel = (item) => {
  const fromDetalles = Array.isArray(item?.detalles)
    ? item.detalles
        .map((d) =>
          firstNonEmptyText(
            d?.variedad,
            d?.variedad?.nombre,
            d?.variedadNombre,
            d?.variedad_nombre,
            d?.nombreVariedad,
            d?.nombre_variedad,
            d?.proceso?.etapa?.variedad?.nombre,
            d?.proceso?.recepcion?.variedad?.nombre,
            d?.proceso?.recepcion?.salidaCampo?.variedad?.nombre,
          ),
        )
        .find(Boolean)
    : "";

  const fromProduccionDetalles = Array.isArray(item?.produccion?.detalles)
    ? item.produccion.detalles
        .map((d) =>
          firstNonEmptyText(
            d?.variedad,
            d?.variedad?.nombre,
            d?.variedadNombre,
            d?.variedad_nombre,
            d?.nombreVariedad,
            d?.nombre_variedad,
            d?.proceso?.etapa?.variedad?.nombre,
            d?.proceso?.recepcion?.variedad?.nombre,
            d?.proceso?.recepcion?.salidaCampo?.variedad?.nombre,
          ),
        )
        .find(Boolean)
    : "";

  return firstNonEmptyText(
    item?.etapa?.variedad?.nombre,
    item?.etapa?.variedadNombre,
    item?.etapa?.variedad_nombre,
    item?.etapa?.variedad,
    item?.variedad?.nombre,
    item?.variedadNombre,
    item?.variedad_nombre,
    item?.variedad,
    item?.nombreVariedad,
    item?.nombre_variedad,
    item?.recepcion?.etapa?.variedad?.nombre,
    item?.recepcion?.variedad?.nombre,
    item?.recepcion?.variedadNombre,
    item?.recepcion?.variedad_nombre,
    item?.recepcion?.variedad,
    item?.salidaCampo?.variedad?.nombre,
    item?.salidaCampo?.variedadNombre,
    item?.salidaCampo?.variedad_nombre,
    item?.salidaCampo?.variedad,
    item?.proceso?.etapa?.variedad?.nombre,
    item?.proceso?.recepcion?.variedad?.nombre,
    item?.proceso?.recepcion?.variedadNombre,
    item?.proceso?.recepcion?.variedad_nombre,
    item?.proceso?.recepcion?.variedad,
    item?.proceso?.recepcion?.etapa?.variedad?.nombre,
    item?.proceso?.recepcion?.salidaCampo?.variedad?.nombre,
    item?.proceso?.recepcion?.salidaCampo?.variedadNombre,
    item?.proceso?.recepcion?.salidaCampo?.variedad_nombre,
    item?.proceso?.recepcion?.salidaCampo?.variedad,
    item?.proceso?.variedad?.nombre,
    item?.proceso?.variedad,
    item?.produccion?.variedad?.nombre,
    item?.produccion?.variedadNombre,
    item?.produccion?.variedad_nombre,
    item?.produccion?.variedad,
    item?.produccion?.proceso?.etapa?.variedad?.nombre,
    item?.produccion?.proceso?.recepcion?.variedad?.nombre,
    item?.produccion?.proceso?.recepcion?.variedadNombre,
    item?.produccion?.proceso?.recepcion?.variedad_nombre,
    item?.produccion?.proceso?.recepcion?.salidaCampo?.variedad?.nombre,
    item?.produccion?.proceso?.recepcion?.salidaCampo?.variedadNombre,
    item?.produccion?.proceso?.recepcion?.salidaCampo?.variedad_nombre,
    fromDetalles,
    fromProduccionDetalles,
  );
};

const getLoteProductoTerminadoLabel = (item) =>
  item?.loteProductoTerminado ||
  item?.lote_producto_terminado ||
  item?.proceso?.recepcion?.loteProductoTerminado ||
  item?.proceso?.recepcion?.lote_producto_terminado ||
  "";

const getCalibreLabel = (item) =>
  item?.calibre ||
  item?.detalles?.find((d) => d?.calibre)?.calibre ||
  item?.proceso?.calibre ||
  "";

const getEtiquetaMarcaLabel = (item) => item?.marca || item?.etiqueta || "";

const normalizePresentationLabel = (value) =>
  String(value || "")
    .replace(/^\s*PALLET[\s\-_:]*/i, "")
    .replace(/[\s\-_:]*B1[45]\s*$/i, "")
    .trim();

const getPresentationPalletLabel = (item) =>
  normalizePresentationLabel(
    item?.recipe?.name ||
      item?.recipe?.nombre ||
      item?.produccion?.recipe?.name ||
      item?.produccion?.recipe?.nombre ||
      item?.produccion?.detalles?.[0]?.recipe?.name ||
      item?.produccion?.detalles?.[0]?.recipe?.nombre ||
      item?.presentationPallet ||
      item?.presentacionPallet ||
      item?.presentacion_pallet ||
      item?.presentacion ||
      item?.tipoEmpaque ||
      item?.tipo_empaque ||
      item?.produccion?.presentationPallet ||
      item?.produccion?.presentacionPallet ||
      item?.produccion?.presentacion_pallet ||
      item?.produccion?.presentacion ||
      "",
  );

const getConsigneDistribuidora = (embarque) =>
  embarque?.consigneNombre ||
  embarque?.consigne_nombre ||
  embarque?.consigne?.nombre ||
  embarque?.consignatario?.nombre ||
  "";

const getConsigneRazonSocial = (embarque) =>
  embarque?.consigneRazonSocial ||
  embarque?.consigne_razon_social ||
  embarque?.consigne?.razonSocial ||
  embarque?.consigne?.razon_social ||
  embarque?.consignatario?.razonSocial ||
  embarque?.consignatario?.razon_social ||
  embarque?.empresaRazonSocial ||
  embarque?.empresa_razon_social ||
  "";

const getDistribuidoraNombreCompleto = (embarque) =>
  String(
    getConsigneDistribuidora(embarque) ||
      getConsigneRazonSocial(embarque) ||
      "",
  ).trim();

const simplifyDistribuidoraName = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const normalized = normalizeText(raw);

  if (normalized.includes("splendid")) {
    return "SPLENDID";
  }

  if (normalized.includes("robinson")) {
    return "ROBINSON";
  }

  const firstWord = raw.split(/\s+/).find(Boolean) || raw;
  return firstWord.toUpperCase();
};

const toUpperExportText = (value, fallback = "—") => {
  const text = String(value || "").trim();
  return (text || fallback).toUpperCase();
};

const normalizeRazonSocialForExport = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "—";

  const normalized = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .trim();

  if (normalized === "CHROBINSONCOMPANY") {
    return "CH ROBINSON CO";
  }

  return raw.toUpperCase();
};

const getSitioFromEmpaqueName = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "—";

  const withoutPrefix = raw.replace(/^\s*EMPAQUE\s+/i, "").trim();
  return (withoutPrefix || raw).toUpperCase();
};

const getProducerNameFromProceso = (proceso) => {
  const p = proceso?.productor;
  if (!p) return "";
  return (
    p?.nombreCompleto ||
    p?.fullName ||
    [p?.nombre, p?.apellido].filter(Boolean).join(" ") ||
    p?.name ||
    ""
  );
};

const appendDestinoByManifest = (destinoValue, manifestValue) => {
  const destino = String(destinoValue || "").trim();
  const manifest = String(manifestValue || "")
    .trim()
    .toUpperCase();

  let extraDestino = "";
  if (/\bTX\b/.test(manifest)) {
    extraDestino = "REYNOSA";
  } else if (/\bNG\b/.test(manifest)) {
    extraDestino = "NOGALES";
  }

  if (!extraDestino) return destino;
  if (!destino) return extraDestino;

  const destinoUpper = destino.toUpperCase();
  if (destinoUpper.includes(extraDestino)) return destino;

  return `${destino} ${extraDestino}`.trim();
};

export function DashboardDaniellaView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const alert = useAlert();
  const { raw, loading, error } = useDashboardEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
    empaqueActivo,
  );
  const { embarques: embarquesSubmodulo } = useEmbarquesEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
  );
  const { producciones: produccionesSubmodulo } = useProduccionEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
  );

  const [search, setSearch] = useState("");
  const [resumenPageSize, setResumenPageSize] = useState(25);
  const [resumenPage, setResumenPage] = useState(1);
  const [recepcionesPageSize, setRecepcionesPageSize] = useState(25);
  const [recepcionesPage, setRecepcionesPage] = useState(1);
  const [procesoPageSize, setProcesoPageSize] = useState(25);
  const [procesoPage, setProcesoPage] = useState(1);
  const [produccionPageSize, setProduccionPageSize] = useState(25);
  const [produccionPage, setProduccionPage] = useState(1);
  const [embarquesPageSize, setEmbarquesPageSize] = useState(25);
  const [embarquesPage, setEmbarquesPage] = useState(1);
  const [sortAsc, setSortAsc] = useState(true);
  const [collapsedRecepcionesDays, setCollapsedRecepcionesDays] = useState({});
  const [collapsedProcesoDays, setCollapsedProcesoDays] = useState({});

  const embarquesSource =
    Array.isArray(embarquesSubmodulo) && embarquesSubmodulo.length > 0
      ? embarquesSubmodulo
      : raw.embarques || [];

  const produccionesSource =
    Array.isArray(produccionesSubmodulo) && produccionesSubmodulo.length > 0
      ? produccionesSubmodulo
      : raw.producciones || [];

  const produccionRowsSource = useMemo(
    () => buildProduccionRowsLikeSubmodule(produccionesSource),
    [produccionesSource],
  );

  const targetProduccionFilter = useMemo(() => {
    const names = Array.from(
      new Set(
        produccionRowsSource
          .map((row) => getRowProducerName(row))
          .map((v) => String(v || "").trim())
          .filter(Boolean),
      ),
    );

    const exactByFirstName = names.find((name) => {
      const firstName = normalizeText(String(name).split(" ")[0]);
      return firstName === "daniella";
    });

    if (exactByFirstName) return exactByFirstName;

    const fallback = names
      .filter((name) => isTargetProducerName(name))
      .sort((a, b) => String(b).length - String(a).length);

    return fallback[0] || "";
  }, [produccionRowsSource]);

  const produccionRowsTarget = useMemo(
    () =>
      produccionRowsSource.filter((row) =>
        producerMatchesTarget(getRowProducerName(row), targetProduccionFilter),
      ),
    [produccionRowsSource, targetProduccionFilter],
  );

  const targetProducerFilter = useMemo(() => {
    const productores = new Set();

    embarquesSource.forEach((embarque) => {
      const detalles = Array.isArray(embarque?.detalles)
        ? embarque.detalles
        : [];

      detalles.forEach((detalle) => {
        const subDetalles = Array.isArray(detalle?.produccion?.detalles)
          ? detalle.produccion.detalles
          : [];

        const productorDetalle = [
          detalle?.productor,
          getProducerNameFromProceso(detalle?.proceso),
          getProducerNameFromProceso(detalle?.produccion?.proceso),
        ]
          .map((v) => String(v || "").trim())
          .filter(Boolean);

        productorDetalle.forEach((p) => productores.add(p));

        subDetalles.forEach((sub) => {
          const productorSub = getProducerNameFromProceso(sub?.proceso);
          if (String(productorSub || "").trim()) {
            productores.add(String(productorSub).trim());
          }
        });
      });
    });

    const list = Array.from(productores);
    const exact = list.find((name) => normalizeText(name) === "daniella");
    if (exact) return exact;

    const matches = list
      .filter((name) => isTargetProducerName(name))
      .sort((a, b) => String(b).length - String(a).length);

    return matches[0] || "";
  }, [embarquesSource]);

  const dailyRows = useMemo(() => {
    const map = {};
    const todayMX = toIsoDayMX(new Date().toISOString());

    (raw.recepciones || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const day = toIsoDayMX(
        item.fechaRecepcion || item.fecha || item.createdAt,
      );
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      const loteNombre = getLoteLabel(item);
      if (loteNombre) map[day].lotes.add(String(loteNombre));

      map[day].cajasRecibidas += toNum(
        item.cantidadRecibida || item.cantidad_recibida,
      );
    });

    (raw.procesos || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const consumido = getConsumidoCantidad(item);
      const isConsumido =
        item?.status === "procesado" ||
        (item?.status === "en_proceso" && consumido > 0);
      if (!isConsumido) return;

      const day = toIsoDayMX(
        item.fechaProceso || item.fecha_proceso || item.fecha || item.createdAt,
      );
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      map[day].cajasProcesadas += consumido;
    });

    produccionRowsTarget.forEach((item) => {
      const day = toIsoDayMX(item?._dateKey || item?.fecha || item?.createdAt);
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      map[day].cajasEmpacadas += toNum(item.totalCajas || item.total_cajas);
    });

    (raw.rezagas || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const day = toIsoDayMX(item.fecha || item.createdAt);
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      map[day].cajasRezagadas += toNum(
        item.totalCajas ||
          item.total_cajas ||
          item.cantidadCajas ||
          item.cantidad_cajas,
      );
    });

    const baseRows = Object.values(map)
      .sort((a, b) => a.fechaRecepcion.localeCompare(b.fechaRecepcion))
      .map((item) => {
        const porcentajeRezaga =
          item.cajasProcesadas > 0
            ? (item.cajasRezagadas / item.cajasProcesadas) * 100
            : 0;

        return {
          ...item,
          lote: item.lotes.size
            ? Array.from(item.lotes).slice(0, 3).join(", ")
            : "Sin lote",
          porcentajeRezaga,
        };
      });

    let acumulado = 0;
    return baseRows.map((item) => {
      acumulado += item.cajasEmpacadas;
      return {
        ...item,
        acumuladoCajasEmpacadas: acumulado,
      };
    });
  }, [raw, produccionRowsTarget]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return dailyRows;

    return dailyRows.filter((row) => {
      return (
        row.fechaRecepcion.toLowerCase().includes(term) ||
        row.lote.toLowerCase().includes(term)
      );
    });
  }, [dailyRows, search]);

  const recepcionesByDay = useMemo(() => {
    const todayMX = toIsoDayMX(new Date().toISOString());
    const map = {};

    (raw.recepciones || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;
      const day = toIsoDayMX(
        item.fechaRecepcion || item.fecha || item.createdAt,
      );
      if (!day || day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fecha: day,
          lotes: {},
        };
      }

      const lote = getLoteLabel(item) || "Sin lote";
      const variedad = getVariedadLabel(item);

      if (!map[day].lotes[lote]) {
        map[day].lotes[lote] = {
          lote,
          variedades: new Set(),
          totalCajasRecibidas: 0,
        };
      }

      if (variedad) map[day].lotes[lote].variedades.add(String(variedad));

      map[day].lotes[lote].totalCajasRecibidas += toNum(
        item.cantidadRecibida || item.cantidad_recibida,
      );
    });

    const term = search.trim().toLowerCase();
    return Object.values(map)
      .map((row) => ({
        fecha: row.fecha,
        rows: Object.values(row.lotes)
          .map((loteRow) => ({
            lote: loteRow.lote,
            variedad: loteRow.variedades.size
              ? Array.from(loteRow.variedades).join(", ")
              : "Sin variedad",
            totalCajasRecibidas: loteRow.totalCajasRecibidas,
          }))
          .filter((loteRow) => {
            if (!term) return true;
            return (
              row.fecha.toLowerCase().includes(term) ||
              loteRow.lote.toLowerCase().includes(term) ||
              loteRow.variedad.toLowerCase().includes(term)
            );
          })
          .sort((a, b) => a.lote.localeCompare(b.lote)),
      }))
      .filter((row) => row.rows.length > 0)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [raw.recepciones, search]);

  const procesoByDay = useMemo(() => {
    const todayMX = toIsoDayMX(new Date().toISOString());
    const map = {};

    (raw.procesos || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const consumido = getConsumidoCantidad(item);
      const isConsumido =
        item?.status === "procesado" ||
        (item?.status === "en_proceso" && consumido > 0);
      if (!isConsumido) return;

      const day = toIsoDayMX(
        item.fechaProceso || item.fecha_proceso || item.fecha || item.createdAt,
      );
      if (!day || day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fecha: day,
          variedades: {},
        };
      }

      const variedad = String(getVariedadLabel(item) || "").trim();
      if (!variedad) return;

      if (!map[day].variedades[variedad]) {
        map[day].variedades[variedad] = {
          variedad,
          totalCajasProcesadas: 0,
          totalCajasEmpacadas: 0,
          totalCajasRezagadas: 0,
        };
      }

      map[day].variedades[variedad].totalCajasProcesadas += consumido;
    });

    produccionRowsTarget.forEach((item) => {
      const day = toIsoDayMX(item?._dateKey || item?.fecha || item?.createdAt);
      if (!day || day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fecha: day,
          variedades: {},
        };
      }

      const variedad = String(getVariedadLabel(item) || "").trim();
      if (!variedad) return;

      if (!map[day].variedades[variedad]) {
        map[day].variedades[variedad] = {
          variedad,
          totalCajasProcesadas: 0,
          totalCajasEmpacadas: 0,
          totalCajasRezagadas: 0,
        };
      }

      map[day].variedades[variedad].totalCajasEmpacadas += toNum(
        item.totalCajas || item.total_cajas,
      );
    });

    (raw.rezagas || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const day = toIsoDayMX(
        item?.proceso?.fechaProceso ||
          item?.proceso?.fecha_proceso ||
          item?.fecha ||
          item?.createdAt,
      );
      if (!day || day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fecha: day,
          variedades: {},
        };
      }

      const variedad = String(getVariedadLabel(item) || "").trim();
      if (!variedad) return;

      if (!map[day].variedades[variedad]) {
        map[day].variedades[variedad] = {
          variedad,
          totalCajasProcesadas: 0,
          totalCajasEmpacadas: 0,
          totalCajasRezagadas: 0,
        };
      }

      map[day].variedades[variedad].totalCajasRezagadas += toNum(
        item.totalCajas ||
          item.total_cajas ||
          item.cantidadCajas ||
          item.cantidad_cajas,
      );
    });

    const term = search.trim().toLowerCase();
    return Object.values(map)
      .map((row) => ({
        fecha: row.fecha,
        rows: Object.values(row.variedades)
          .map((variedadRow) => ({
            variedad: variedadRow.variedad,
            totalCajasProcesadas: variedadRow.totalCajasProcesadas,
            totalCajasEmpacadas: variedadRow.totalCajasEmpacadas,
            totalCajasRezagadas: variedadRow.totalCajasRezagadas,
          }))
          .filter((variedadRow) => {
            if (!term) return true;
            return (
              row.fecha.toLowerCase().includes(term) ||
              variedadRow.variedad.toLowerCase().includes(term)
            );
          })
          .sort((a, b) => a.variedad.localeCompare(b.variedad)),
      }))
      .filter((row) => row.rows.length > 0)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [raw.procesos, raw.rezagas, produccionRowsTarget, search]);

  const produccionRows = useMemo(() => {
    const todayMX = toIsoDayMX(new Date().toISOString());
    const term = search.trim().toLowerCase();

    return produccionRowsTarget
      .map((item, index) => {
        const fecha = toIsoDayMX(
          item?._dateKey ||
            item.fechaProduccion ||
            item.fecha_produccion ||
            item.fecha ||
            item.createdAt,
        );

        const cajas = toNum(item.totalCajas || item.total_cajas);
        const totalPeso = toNum(
          item.pesoNetoKg ||
            item.peso_neto_kg ||
            item.pesoBasculaKg ||
            item.peso_bascula_kg,
        );
        const pesoCaja =
          cajas > 0
            ? totalPeso / cajas
            : toNum(item.pesoCaja || item.peso_caja);

        return {
          id: item.id || `${fecha || "sin-fecha"}-${index}`,
          fecha,
          loteProductoTerminado: getLoteProductoTerminadoLabel(item),
          variedad: getVariedadLabel(item),
          calibre: getCalibreLabel(item),
          pesoCaja,
          cajas,
          etiquetaMarca: getEtiquetaMarcaLabel(item),
          totalPeso,
        };
      })
      .filter((row) => {
        if (!row.fecha || row.fecha > todayMX) return false;
        if (!term) return true;

        return (
          row.fecha.toLowerCase().includes(term) ||
          String(row.loteProductoTerminado || "")
            .toLowerCase()
            .includes(term) ||
          String(row.variedad || "")
            .toLowerCase()
            .includes(term) ||
          String(row.calibre || "")
            .toLowerCase()
            .includes(term) ||
          String(row.etiquetaMarca || "")
            .toLowerCase()
            .includes(term)
        );
      })
      .sort((a, b) => {
        const cmp = b.fecha.localeCompare(a.fecha);
        if (cmp !== 0) return cmp;
        return String(a.loteProductoTerminado || "").localeCompare(
          String(b.loteProductoTerminado || ""),
        );
      });
  }, [produccionRowsTarget, search]);

  const embarquesRows = useMemo(() => {
    const todayMX = toIsoDayMX(new Date().toISOString());
    const term = search.trim().toLowerCase();

    const baseRows = embarquesSource.flatMap((embarque, embarqueIndex) => {
      const detalles = Array.isArray(embarque?.detalles)
        ? embarque.detalles
        : [];
      const fecha = toIsoDayMX(
        embarque?.fechaEmbarque ||
          embarque?.fecha_embarque ||
          embarque?.fecha ||
          embarque?.createdAt,
      );

      const distribuidoraCompleta = getDistribuidoraNombreCompleto(embarque);
      const distribuidora = simplifyDistribuidoraName(distribuidoraCompleta);
      const razonSocial = distribuidoraCompleta;
      const destino = embarque?.destino || "";
      const cargasManifiesto =
        String(embarque?.manifiesto || "").trim() ||
        String(
          embarque?.folioEmbarque || embarque?.folio_embarque || "",
        ).trim();

      if (detalles.length === 0) {
        // Para evitar mezclar productores en pallets mixtos, solo usar datos a nivel detalle.
        // Si no hay detalles, no se considera el registro en dashboard Daniella.
        return [];
      }

      const detailRows = detalles.flatMap((detalle, detalleIndex) => {
        const subDetalles = Array.isArray(detalle?.produccion?.detalles)
          ? detalle.produccion.detalles
          : [];
        const hasSubDetalles = subDetalles.length > 0;
        const detailProducerNames = [
          detalle?.productor,
          ...getProducerCandidates(detalle),
          getProducerNameFromProceso(detalle?.proceso),
          getProducerNameFromProceso(detalle?.produccion?.proceso),
        ].filter(Boolean);
        const isTargetDetail = detailProducerNames.some((name) =>
          producerMatchesTarget(name, targetProducerFilter),
        );

        if (!hasSubDetalles) {
          if (!isTargetDetail) return [];

          return [
            {
              id: `emb-${embarque?.id || embarqueIndex}-${detalle?.id || detalleIndex}`,
              fecha,
              distribuidora,
              razonSocial,
              variedad: getVariedadLabel(detalle),
              presentacionPallet: getPresentationPalletLabel(detalle),
              tamano: "americano",
              destino,
              cajas: toNum(
                detalle?.cajas || detalle?.totalCajas || detalle?.total_cajas,
              ),
              cargasManifiesto,
              producerNames: detailProducerNames,
            },
          ];
        }

        const subRows = subDetalles.map((subDetalle, subIndex) => {
          const producerNames = [
            ...getProducerCandidates(subDetalle),
            getProducerNameFromProceso(subDetalle?.proceso),
          ].filter(Boolean);

          return {
            id: `emb-${embarque?.id || embarqueIndex}-${detalle?.id || detalleIndex}-${subDetalle?.id || subIndex}`,
            fecha,
            distribuidora,
            razonSocial,
            variedad: getVariedadLabel(subDetalle) || getVariedadLabel(detalle),
            presentacionPallet:
              getPresentationPalletLabel(subDetalle) ||
              getPresentationPalletLabel(detalle),
            tamano: "americano",
            destino,
            cajas: toNum(
              subDetalle?.totalCajas ||
                subDetalle?.total_cajas ||
                subDetalle?.cajas,
            ),
            cargasManifiesto,
            producerNames,
          };
        });

        const targetSubRows = subRows.filter((row) =>
          row.producerNames.some((name) =>
            producerMatchesTarget(name, targetProducerFilter),
          ),
        );

        // Alineado al submodulo de Embarques:
        // cuando existen subdetalles, solo cuentan los subdetalles que matchean productor.
        // Si ninguno matchea, no se suma el total del detalle para evitar mezclar productores.
        return targetSubRows;
      });

      return detailRows;
    });

    const withoutFuture = baseRows.filter(
      (row) => row.fecha && row.fecha <= todayMX,
    );

    const varietyCandidatesByBucket = withoutFuture.reduce((acc, row) => {
      const manifest = String(row.cargasManifiesto || "").trim();
      const presentacionPallet = String(row.presentacionPallet || "").trim();
      const distribuidora = String(row.distribuidora || "").trim();
      const fecha = String(row.fecha || "").trim();
      const razonSocial = String(row.razonSocial || "").trim();
      const variedad = String(row.variedad || "").trim();

      const bucketKey = [
        manifest,
        presentacionPallet,
        distribuidora,
        fecha,
        razonSocial,
      ].join("__");

      if (!acc.has(bucketKey)) acc.set(bucketKey, new Set());
      if (variedad) acc.get(bucketKey).add(variedad);
      return acc;
    }, new Map());

    const rowsWithInferredVariedad = withoutFuture.map((row) => {
      const variedad = String(row.variedad || "").trim();
      if (variedad) return row;

      const bucketKey = [
        String(row.cargasManifiesto || "").trim(),
        String(row.presentacionPallet || "").trim(),
        String(row.distribuidora || "").trim(),
        String(row.fecha || "").trim(),
        String(row.razonSocial || "").trim(),
      ].join("__");

      const candidates = varietyCandidatesByBucket.get(bucketKey);
      if (!candidates || candidates.size !== 1) return row;

      return {
        ...row,
        variedad: Array.from(candidates)[0],
      };
    });

    const varietyCandidatesByManifestContext = rowsWithInferredVariedad.reduce(
      (acc, row) => {
        const manifest = String(row.cargasManifiesto || "").trim();
        const distribuidora = String(row.distribuidora || "").trim();
        const fecha = String(row.fecha || "").trim();
        const razonSocial = String(row.razonSocial || "").trim();
        const variedad = String(row.variedad || "").trim();

        const key = [manifest, distribuidora, fecha, razonSocial].join("__");
        if (!acc.has(key)) acc.set(key, new Set());
        if (variedad) acc.get(key).add(variedad);
        return acc;
      },
      new Map(),
    );

    const varietyCandidatesByManifestOnly = rowsWithInferredVariedad.reduce(
      (acc, row) => {
        const manifest = String(row.cargasManifiesto || "").trim();
        const variedad = String(row.variedad || "").trim();
        if (!acc.has(manifest)) acc.set(manifest, new Set());
        if (variedad) acc.get(manifest).add(variedad);
        return acc;
      },
      new Map(),
    );

    const rowsWithManifestVariedadFallback = rowsWithInferredVariedad.map(
      (row) => {
        const variedad = String(row.variedad || "").trim();
        if (variedad) return row;

        const manifest = String(row.cargasManifiesto || "").trim();
        const distribuidora = String(row.distribuidora || "").trim();
        const fecha = String(row.fecha || "").trim();
        const razonSocial = String(row.razonSocial || "").trim();

        const contextualKey = [
          manifest,
          distribuidora,
          fecha,
          razonSocial,
        ].join("__");

        const contextual =
          varietyCandidatesByManifestContext.get(contextualKey);
        if (contextual && contextual.size === 1) {
          return {
            ...row,
            variedad: Array.from(contextual)[0],
          };
        }

        const byManifest = varietyCandidatesByManifestOnly.get(manifest);
        if (byManifest && byManifest.size === 1) {
          return {
            ...row,
            variedad: Array.from(byManifest)[0],
          };
        }

        return row;
      },
    );

    const groupedMap = rowsWithManifestVariedadFallback.reduce((acc, row) => {
      const manifest = String(row.cargasManifiesto || "").trim();
      const presentacionPallet = String(row.presentacionPallet || "").trim();
      const variedad = String(row.variedad || "").trim();
      const distribuidora = String(row.distribuidora || "").trim();
      const fecha = String(row.fecha || "").trim();
      const razonSocial = String(row.razonSocial || "").trim();

      const key = [
        manifest,
        presentacionPallet,
        variedad,
        distribuidora,
        fecha,
        razonSocial,
      ].join("__");

      if (!acc.has(key)) {
        acc.set(key, {
          id: `embg-${acc.size + 1}`,
          fecha,
          distribuidora,
          razonSocial,
          variedad,
          presentacionPallet,
          tamano: "americano",
          destinoSet: new Set(),
          cajas: 0,
          cargasManifiesto: manifest,
        });
      }

      const current = acc.get(key);
      if (row.destino) current.destinoSet.add(String(row.destino).trim());
      current.cajas += toNum(row.cajas);
      return acc;
    }, new Map());

    const groupedRows = Array.from(groupedMap.values()).map((row) => {
      const destinoBase = row.destinoSet.size
        ? Array.from(row.destinoSet).join(" / ")
        : "";

      return {
        ...row,
        destino: appendDestinoByManifest(destinoBase, row.cargasManifiesto),
      };
    });

    const sortedFilteredRows = groupedRows
      .filter((row) => {
        if (!term) return true;
        return (
          row.fecha.toLowerCase().includes(term) ||
          String(row.distribuidora || "")
            .toLowerCase()
            .includes(term) ||
          String(row.razonSocial || "")
            .toLowerCase()
            .includes(term) ||
          String(row.variedad || "")
            .toLowerCase()
            .includes(term) ||
          String(row.presentacionPallet || "")
            .toLowerCase()
            .includes(term) ||
          String(row.destino || "")
            .toLowerCase()
            .includes(term) ||
          String(row.cargasManifiesto || "")
            .toLowerCase()
            .includes(term)
        );
      })
      .sort((a, b) => {
        const cmp = b.fecha.localeCompare(a.fecha);
        if (cmp !== 0) return cmp;
        return String(a.cargasManifiesto || "").localeCompare(
          String(b.cargasManifiesto || ""),
        );
      });

    const seenManifestRows = new Map();
    return sortedFilteredRows.map((row) => {
      const key = String(row.cargasManifiesto || "").trim();

      if (!key) {
        return {
          ...row,
          carga: 1,
        };
      }

      const seen = seenManifestRows.get(key) || 0;
      seenManifestRows.set(key, seen + 1);

      return {
        ...row,
        carga: seen === 0 ? 1 : 0,
      };
    });
  }, [embarquesSource, search, targetProducerFilter]);

  const sortedRows = useMemo(() => {
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const cmp = a.fechaRecepcion.localeCompare(b.fechaRecepcion);
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [filteredRows, sortAsc]);

  const resumenIndicators = useMemo(() => {
    const totals = sortedRows.reduce(
      (acc, row) => {
        acc.cajasRecibidas += toNum(row.cajasRecibidas);
        acc.cajasProcesadas += toNum(row.cajasProcesadas);
        acc.cajasEmpacadas += toNum(row.cajasEmpacadas);
        acc.cajasRezagadas += toNum(row.cajasRezagadas);
        return acc;
      },
      {
        cajasRecibidas: 0,
        cajasProcesadas: 0,
        cajasEmpacadas: 0,
        cajasRezagadas: 0,
      },
    );

    const rezagaGlobal =
      totals.cajasProcesadas > 0
        ? (totals.cajasRezagadas / totals.cajasProcesadas) * 100
        : 0;

    return [
      {
        label: "Total cajas recibidas",
        value: formatInt(totals.cajasRecibidas),
      },
      {
        label: "Total cajas procesadas",
        value: formatInt(totals.cajasProcesadas),
      },
      {
        label: "Total cajas empacadas",
        value: formatInt(totals.cajasEmpacadas),
      },
      {
        label: "Total cajas rezagadas",
        value: formatInt(totals.cajasRezagadas),
      },
      { label: "Rezaga global", value: formatPercent(rezagaGlobal) },
    ];
  }, [sortedRows]);

  const recepcionesIndicators = useMemo(() => {
    const totalDias = recepcionesByDay.length;
    const totalRegistros = recepcionesByDay.reduce(
      (sum, dayGroup) => sum + dayGroup.rows.length,
      0,
    );
    const totalCajas = recepcionesByDay.reduce(
      (sum, dayGroup) =>
        sum +
        dayGroup.rows.reduce(
          (rowsSum, row) => rowsSum + toNum(row.totalCajasRecibidas),
          0,
        ),
      0,
    );

    return [
      { label: "Dias con recepcion", value: formatInt(totalDias) },
      { label: "Registros", value: formatInt(totalRegistros) },
      { label: "Total cajas recibidas", value: formatInt(totalCajas) },
    ];
  }, [recepcionesByDay]);

  const procesoIndicators = useMemo(() => {
    const totalDias = procesoByDay.length;
    const totalRegistros = procesoByDay.reduce(
      (sum, dayGroup) => sum + dayGroup.rows.length,
      0,
    );

    const totals = procesoByDay.reduce(
      (acc, dayGroup) => {
        dayGroup.rows.forEach((row) => {
          acc.procesadas += toNum(row.totalCajasProcesadas);
          acc.empacadas += toNum(row.totalCajasEmpacadas);
          acc.rezagadas += toNum(row.totalCajasRezagadas);
        });
        return acc;
      },
      { procesadas: 0, empacadas: 0, rezagadas: 0 },
    );

    return [
      { label: "Dias con proceso", value: formatInt(totalDias) },
      { label: "Registros", value: formatInt(totalRegistros) },
      { label: "Total cajas procesadas", value: formatInt(totals.procesadas) },
      { label: "Total cajas empacadas", value: formatInt(totals.empacadas) },
      { label: "Total cajas rezagadas", value: formatInt(totals.rezagadas) },
    ];
  }, [procesoByDay]);

  const produccionIndicators = useMemo(() => {
    const totalRegistros = produccionRows.length;
    const totals = produccionRows.reduce(
      (acc, row) => {
        acc.cajas += toNum(row.cajas);
        acc.pesoTotal += toNum(row.totalPeso);
        return acc;
      },
      { cajas: 0, pesoTotal: 0 },
    );
    const pesoPromedioCaja =
      totals.cajas > 0 ? totals.pesoTotal / totals.cajas : 0;

    return [
      { label: "Registros", value: formatInt(totalRegistros) },
      { label: "Total cajas", value: formatInt(totals.cajas) },
      {
        label: "Total peso",
        value: toNum(totals.pesoTotal).toLocaleString("es-MX", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      },
      {
        label: "Peso promedio caja",
        value: toNum(pesoPromedioCaja).toLocaleString("es-MX", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      },
    ];
  }, [produccionRows]);

  const embarquesIndicators = useMemo(() => {
    const totalRegistros = embarquesRows.length;
    const totalCajas = embarquesRows.reduce(
      (sum, row) => sum + toNum(row.cajas),
      0,
    );
    const cargasUnicas = new Set(
      embarquesRows
        .map((row) => String(row.cargasManifiesto || "").trim())
        .filter(Boolean),
    ).size;

    return [
      { label: "Registros", value: formatInt(totalRegistros) },
      { label: "Total cajas", value: formatInt(totalCajas) },
      { label: "Cargas unicas", value: formatInt(cargasUnicas) },
    ];
  }, [embarquesRows]);

  const resumenTotalPages = Math.max(
    1,
    Math.ceil(sortedRows.length / resumenPageSize),
  );
  const resumenCurrentPage = Math.min(resumenPage, resumenTotalPages);

  const paginatedRows = useMemo(() => {
    const start = (resumenCurrentPage - 1) * resumenPageSize;
    return sortedRows.slice(start, start + resumenPageSize);
  }, [resumenCurrentPage, resumenPageSize, sortedRows]);

  const recepcionesFlatRows = useMemo(
    () =>
      recepcionesByDay.flatMap((dayGroup) =>
        dayGroup.rows.map((row) => ({
          fecha: dayGroup.fecha,
          lote: row.lote,
          variedad: row.variedad,
          totalCajasRecibidas: row.totalCajasRecibidas,
        })),
      ),
    [recepcionesByDay],
  );

  const recepcionesTotalPages = Math.max(
    1,
    Math.ceil(recepcionesFlatRows.length / recepcionesPageSize),
  );
  const recepcionesCurrentPage = Math.min(
    recepcionesPage,
    recepcionesTotalPages,
  );

  const paginatedRecepcionesByDay = useMemo(() => {
    const start = (recepcionesCurrentPage - 1) * recepcionesPageSize;
    const pageRows = recepcionesFlatRows.slice(
      start,
      start + recepcionesPageSize,
    );

    const grouped = pageRows.reduce((acc, row) => {
      if (!acc[row.fecha]) acc[row.fecha] = [];
      acc[row.fecha].push({
        lote: row.lote,
        variedad: row.variedad,
        totalCajasRecibidas: row.totalCajasRecibidas,
      });
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([fecha, rows]) => ({ fecha, rows }))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [recepcionesCurrentPage, recepcionesPageSize, recepcionesFlatRows]);

  const procesoFlatRows = useMemo(
    () =>
      procesoByDay.flatMap((dayGroup) =>
        dayGroup.rows.map((row) => ({
          fecha: dayGroup.fecha,
          variedad: row.variedad,
          totalCajasProcesadas: row.totalCajasProcesadas,
          totalCajasEmpacadas: row.totalCajasEmpacadas,
          totalCajasRezagadas: row.totalCajasRezagadas,
        })),
      ),
    [procesoByDay],
  );

  const procesoTotalPages = Math.max(
    1,
    Math.ceil(procesoFlatRows.length / procesoPageSize),
  );
  const procesoCurrentPage = Math.min(procesoPage, procesoTotalPages);

  const paginatedProcesoByDay = useMemo(() => {
    const start = (procesoCurrentPage - 1) * procesoPageSize;
    const pageRows = procesoFlatRows.slice(start, start + procesoPageSize);

    const grouped = pageRows.reduce((acc, row) => {
      if (!acc[row.fecha]) acc[row.fecha] = [];
      acc[row.fecha].push({
        variedad: row.variedad,
        totalCajasProcesadas: row.totalCajasProcesadas,
        totalCajasEmpacadas: row.totalCajasEmpacadas,
        totalCajasRezagadas: row.totalCajasRezagadas,
      });
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([fecha, rows]) => ({ fecha, rows }))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [procesoCurrentPage, procesoPageSize, procesoFlatRows]);

  const produccionTotalPages = Math.max(
    1,
    Math.ceil(produccionRows.length / produccionPageSize),
  );
  const produccionCurrentPage = Math.min(produccionPage, produccionTotalPages);

  const paginatedProduccionRows = useMemo(() => {
    const start = (produccionCurrentPage - 1) * produccionPageSize;
    return produccionRows.slice(start, start + produccionPageSize);
  }, [produccionCurrentPage, produccionPageSize, produccionRows]);

  const embarquesTotalPages = Math.max(
    1,
    Math.ceil(embarquesRows.length / embarquesPageSize),
  );
  const embarquesCurrentPage = Math.min(embarquesPage, embarquesTotalPages);

  const paginatedEmbarquesRows = useMemo(() => {
    const start = (embarquesCurrentPage - 1) * embarquesPageSize;
    return embarquesRows.slice(start, start + embarquesPageSize);
  }, [embarquesCurrentPage, embarquesPageSize, embarquesRows]);

  const resumenRowsForExport = useMemo(
    () =>
      sortedRows.map((row) => ({
        Fecha: row.fechaRecepcion,
        Lote: row.lote,
        "Cajas recibidas": toNum(row.cajasRecibidas),
        "Cajas procesadas": toNum(row.cajasProcesadas),
        "Cajas empacadas": toNum(row.cajasEmpacadas),
        "Cajas rezagadas": toNum(row.cajasRezagadas),
        "Porcentaje rezaga": Number(toNum(row.porcentajeRezaga).toFixed(2)),
        "Acumulado cajas empacadas": toNum(row.acumuladoCajasEmpacadas),
      })),
    [sortedRows],
  );

  const recepcionesRowsForExport = useMemo(
    () =>
      recepcionesByDay.flatMap((dayGroup) =>
        dayGroup.rows.map((row) => ({
          Fecha: dayGroup.fecha,
          Lote: row.lote,
          Variedad: row.variedad,
          "Total cajas recibidas": toNum(row.totalCajasRecibidas),
        })),
      ),
    [recepcionesByDay],
  );

  const procesoRowsForExport = useMemo(
    () =>
      procesoByDay.flatMap((dayGroup) =>
        dayGroup.rows.map((row) => ({
          Fecha: dayGroup.fecha,
          Variedad: row.variedad,
          "Total cajas procesadas": toNum(row.totalCajasProcesadas),
          "Cajas empacadas": toNum(row.totalCajasEmpacadas),
          "Rezaga cajas": toNum(row.totalCajasRezagadas),
        })),
      ),
    [procesoByDay],
  );

  const produccionRowsForExport = useMemo(
    () =>
      produccionRows.map((row) => ({
        Fecha: row.fecha,
        "Lote producto terminado": row.loteProductoTerminado || "Sin lote",
        Variedad: row.variedad || "Sin variedad",
        Calibre: row.calibre || "—",
        "Peso caja": Math.round(toNum(row.pesoCaja)),
        Cajas: toNum(row.cajas),
        "Etiqueta (marca)": row.etiquetaMarca || "Sin etiqueta",
        "Total peso": Number(toNum(row.totalPeso).toFixed(2)),
      })),
    [produccionRows],
  );

  const embarquesRowsForExport = useMemo(() => {
    const sitio = getSitioFromEmpaqueName(
      empaqueActivo?.name || empaqueActivo?.nombre,
    );

    return embarquesRows.map((row) => ({
      FECHA: toUpperExportText(row.fecha),
      DISTRIBUIDORA: toUpperExportText(row.distribuidora),
      "RAZON SOCIAL": normalizeRazonSocialForExport(row.razonSocial),
      VARIEDAD: toUpperExportText(row.variedad, "SIN VARIEDAD"),
      PRESENTACION: toUpperExportText(row.presentacionPallet),
      TAMANO: toUpperExportText(row.tamano, "AMERICANO"),
      DESTINO: toUpperExportText(row.destino),
      SITIO: sitio,
      CAJAS: toNum(row.cajas),
      CARGAS: toUpperExportText(row.cargasManifiesto),
      CARGA: toNum(row.carga),
    }));
  }, [embarquesRows, empaqueActivo?.name, empaqueActivo?.nombre]);

  const exportResumen = () => {
    const ok = exportRowsToExcel({
      rows: resumenRowsForExport,
      fileName: `dashboard_daniella_resumen_${todayLocalISO()}.xlsx`,
      sheetName: "Resumen diario",
      alert,
      emptyMessage: "No hay datos del resumen para exportar.",
    });
    if (ok) alert.success("Resumen diario exportado a Excel");
  };

  const exportRecepciones = () => {
    const ok = exportRowsToExcel({
      rows: recepcionesRowsForExport,
      fileName: `dashboard_daniella_recepciones_${todayLocalISO()}.xlsx`,
      sheetName: "Recepciones",
      alert,
      emptyMessage: "No hay recepciones para exportar.",
    });
    if (ok) alert.success("Recepciones exportadas a Excel");
  };

  const exportProceso = () => {
    const ok = exportRowsToExcel({
      rows: procesoRowsForExport,
      fileName: `dashboard_daniella_proceso_${todayLocalISO()}.xlsx`,
      sheetName: "Proceso",
      alert,
      emptyMessage: "No hay procesos para exportar.",
    });
    if (ok) alert.success("Proceso exportado a Excel");
  };

  const exportProduccion = () => {
    const ok = exportRowsToExcel({
      rows: produccionRowsForExport,
      fileName: `dashboard_daniella_produccion_${todayLocalISO()}.xlsx`,
      sheetName: "Produccion",
      alert,
      emptyMessage: "No hay producción para exportar.",
    });
    if (ok) alert.success("Producción exportada a Excel");
  };

  const exportEmbarques = () => {
    const ok = exportRowsToExcel({
      rows: embarquesRowsForExport,
      fileName: `dashboard_daniella_embarques_${todayLocalISO()}.xlsx`,
      sheetName: "Embarques",
      alert,
      emptyMessage: "No hay embarques para exportar.",
    });
    if (ok) alert.success("Embarques exportados a Excel");
  };

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-8 text-center'>
          <p className='text-gray-600 dark:text-gray-300'>
            Selecciona una temporada para ver el Dashboard Daniella.
          </p>
        </Card>
      </div>
    );
  }

  if (loading) {
    return <LoadingScreen message='Cargando dashboard Daniella...' />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <Card className='p-5 md:p-6'>
        <div className='flex flex-col gap-4'>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex items-center gap-3'>
              <div className='w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center'>
                <LayoutDashboard className='w-6 h-6 text-blue-600 dark:text-blue-400' />
              </div>
              <div>
                <h1 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-white'>
                  Reporte general agrícola Daniela
                </h1>
                <p className='text-sm text-gray-600 dark:text-gray-300'>
                  Productor: Daniella · Planta: {empaqueActivo?.name || "Todas"}{" "}
                  · Temporada: {temporadaActiva?.nombre || "Sin temporada"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card className='p-4 md:p-5 space-y-4'>
        <IndicatorStrip items={resumenIndicators} />

        <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3'>
          <div className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <span>Mostrar</span>
            <select
              value={resumenPageSize}
              onChange={(e) => {
                setResumenPageSize(Number(e.target.value));
                setResumenPage(1);
              }}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm'
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>registros</span>
          </div>

          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <span>Buscar:</span>
            <div className='relative'>
              <Search className='w-4 h-4 absolute left-2.5 top-2.5 text-gray-400' />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setResumenPage(1);
                  setRecepcionesPage(1);
                  setProcesoPage(1);
                  setProduccionPage(1);
                  setEmbarquesPage(1);
                }}
                className='pl-8 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 w-64 max-w-[70vw]'
                placeholder='Fecha o lote'
              />
            </div>
          </label>

          <Button size='sm' variant='outline' onClick={exportResumen}>
            <Download className='w-4 h-4 mr-2' /> Exportar Excel
          </Button>
        </div>

        <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
          <table className='min-w-full text-sm uppercase'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th
                  className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 cursor-pointer'
                  onClick={() => setSortAsc((v) => !v)}
                  title='Ordenar por fecha'
                >
                  Fecha recepción {sortAsc ? "▲" : "▼"}
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Lote
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas recibidas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas procesadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas empacadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas rezagadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Porcentaje rezaga
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Acumulado cajas empacadas
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className='px-4 py-10 text-center text-gray-500 dark:text-gray-400'
                  >
                    No hay registros para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, idx) => (
                  <tr
                    key={`${row.fechaRecepcion}-${idx}`}
                    className='border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                  >
                    <td className='px-4 py-3 font-medium text-gray-900 dark:text-gray-100'>
                      {row.fechaRecepcion}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.lote}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasRecibidas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasProcesadas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasEmpacadas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasRezagadas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatPercent(row.porcentajeRezaga)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.acumuladoCajasEmpacadas)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-300'>
          <p>
            Mostrando{" "}
            {sortedRows.length === 0
              ? 0
              : (resumenCurrentPage - 1) * resumenPageSize + 1}{" "}
            a{" "}
            {Math.min(resumenCurrentPage * resumenPageSize, sortedRows.length)}{" "}
            de {sortedRows.length} registros
          </p>
          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={resumenCurrentPage <= 1}
              onClick={() => setResumenPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className='px-2'>
              Página {resumenCurrentPage} / {resumenTotalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={resumenCurrentPage >= resumenTotalPages}
              onClick={() =>
                setResumenPage((p) => Math.min(resumenTotalPages, p + 1))
              }
            >
              Siguiente
            </Button>
          </div>
        </div>

        {error ? (
          <p className='text-sm text-red-600 dark:text-red-400'>
            Error al cargar datos: {error}
          </p>
        ) : null}
      </Card>

      <Card className='p-4 md:p-5 space-y-4'>
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-base font-semibold text-gray-900 dark:text-white'>
            Recepciones
          </h2>
          <Button size='sm' variant='outline' onClick={exportRecepciones}>
            <Download className='w-4 h-4 mr-2' /> Exportar Excel
          </Button>
        </div>
        <IndicatorStrip items={recepcionesIndicators} />

        <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
          <table className='min-w-full text-sm uppercase'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Fecha
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Lote
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Variedad
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Total cajas recibidas
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecepcionesByDay.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'
                  >
                    No hay recepciones para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedRecepcionesByDay.map((dayGroup) => {
                  const collapsed = collapsedRecepcionesDays[dayGroup.fecha];
                  const totalDay = dayGroup.rows.reduce(
                    (sum, row) => sum + toNum(row.totalCajasRecibidas),
                    0,
                  );

                  return (
                    <Fragment key={`rec-day-${dayGroup.fecha}`}>
                      <tr className='border-t border-gray-200 dark:border-gray-700 bg-blue-50/70 dark:bg-blue-900/20'>
                        <td colSpan={4} className='px-4 py-2'>
                          <button
                            type='button'
                            onClick={() =>
                              setCollapsedRecepcionesDays((prev) => ({
                                ...prev,
                                [dayGroup.fecha]: !prev[dayGroup.fecha],
                              }))
                            }
                            className='w-full flex items-center justify-between text-left'
                          >
                            <span className='flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-200'>
                              {collapsed ? (
                                <ChevronRight className='w-4 h-4' />
                              ) : (
                                <ChevronDown className='w-4 h-4' />
                              )}
                              {dayGroup.fecha}
                            </span>
                            <span className='text-xs text-blue-700 dark:text-blue-300'>
                              {dayGroup.rows.length} lotes ·{" "}
                              {formatInt(totalDay)} cajas
                            </span>
                          </button>
                        </td>
                      </tr>

                      {!collapsed &&
                        dayGroup.rows.map((row, index) => (
                          <tr
                            key={`rec-row-${dayGroup.fecha}-${index}`}
                            className='border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                          >
                            <td className='px-4 py-3 font-medium text-gray-900 dark:text-gray-100'>
                              {dayGroup.fecha}
                            </td>
                            <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                              {row.lote}
                            </td>
                            <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                              {row.variedad}
                            </td>
                            <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                              {formatInt(row.totalCajasRecibidas)}
                            </td>
                          </tr>
                        ))}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-300'>
          <div className='flex items-center gap-2'>
            <span>Mostrar</span>
            <select
              value={recepcionesPageSize}
              onChange={(e) => {
                setRecepcionesPageSize(Number(e.target.value));
                setRecepcionesPage(1);
              }}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm'
            >
              {PAGE_SIZES.map((size) => (
                <option key={`rec-size-${size}`} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>registros</span>
          </div>

          <p>
            Mostrando{" "}
            {recepcionesFlatRows.length === 0
              ? 0
              : (recepcionesCurrentPage - 1) * recepcionesPageSize + 1}{" "}
            a{" "}
            {Math.min(
              recepcionesCurrentPage * recepcionesPageSize,
              recepcionesFlatRows.length,
            )}{" "}
            de {recepcionesFlatRows.length} registros
          </p>

          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={recepcionesCurrentPage <= 1}
              onClick={() => setRecepcionesPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className='px-2'>
              Página {recepcionesCurrentPage} / {recepcionesTotalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={recepcionesCurrentPage >= recepcionesTotalPages}
              onClick={() =>
                setRecepcionesPage((p) =>
                  Math.min(recepcionesTotalPages, p + 1),
                )
              }
            >
              Siguiente
            </Button>
          </div>
        </div>
      </Card>

      <Card className='p-4 md:p-5 space-y-4'>
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-base font-semibold text-gray-900 dark:text-white'>
            Proceso
          </h2>
          <Button size='sm' variant='outline' onClick={exportProceso}>
            <Download className='w-4 h-4 mr-2' /> Exportar Excel
          </Button>
        </div>
        <IndicatorStrip items={procesoIndicators} />

        <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
          <table className='min-w-full text-sm uppercase'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Fecha
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Variedad
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Total cajas procesadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas empacadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Rezaga cajas
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedProcesoByDay.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'
                  >
                    No hay procesos para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedProcesoByDay.map((dayGroup) => {
                  const collapsed = collapsedProcesoDays[dayGroup.fecha];
                  const totalDay = dayGroup.rows.reduce(
                    (sum, row) => sum + toNum(row.totalCajasProcesadas),
                    0,
                  );

                  return (
                    <Fragment key={`pro-day-${dayGroup.fecha}`}>
                      <tr className='border-t border-gray-200 dark:border-gray-700 bg-emerald-50/70 dark:bg-emerald-900/20'>
                        <td colSpan={5} className='px-4 py-2'>
                          <button
                            type='button'
                            onClick={() =>
                              setCollapsedProcesoDays((prev) => ({
                                ...prev,
                                [dayGroup.fecha]: !prev[dayGroup.fecha],
                              }))
                            }
                            className='w-full flex items-center justify-between text-left'
                          >
                            <span className='flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200'>
                              {collapsed ? (
                                <ChevronRight className='w-4 h-4' />
                              ) : (
                                <ChevronDown className='w-4 h-4' />
                              )}
                              {dayGroup.fecha}
                            </span>
                            <span className='text-xs text-emerald-700 dark:text-emerald-300'>
                              {dayGroup.rows.length} variedades ·{" "}
                              {formatInt(totalDay)} cajas
                            </span>
                          </button>
                        </td>
                      </tr>

                      {!collapsed &&
                        dayGroup.rows.map((row, index) => (
                          <tr
                            key={`pro-row-${dayGroup.fecha}-${index}`}
                            className='border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                          >
                            <td className='px-4 py-3 font-medium text-gray-900 dark:text-gray-100'>
                              {dayGroup.fecha}
                            </td>
                            <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                              {row.variedad}
                            </td>
                            <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                              {formatInt(row.totalCajasProcesadas)}
                            </td>
                            <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                              {formatInt(row.totalCajasEmpacadas)}
                            </td>
                            <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                              {formatInt(row.totalCajasRezagadas)}
                            </td>
                          </tr>
                        ))}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-300'>
          <div className='flex items-center gap-2'>
            <span>Mostrar</span>
            <select
              value={procesoPageSize}
              onChange={(e) => {
                setProcesoPageSize(Number(e.target.value));
                setProcesoPage(1);
              }}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm'
            >
              {PAGE_SIZES.map((size) => (
                <option key={`pro-size-${size}`} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>registros</span>
          </div>

          <p>
            Mostrando{" "}
            {procesoFlatRows.length === 0
              ? 0
              : (procesoCurrentPage - 1) * procesoPageSize + 1}{" "}
            a{" "}
            {Math.min(
              procesoCurrentPage * procesoPageSize,
              procesoFlatRows.length,
            )}{" "}
            de {procesoFlatRows.length} registros
          </p>

          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={procesoCurrentPage <= 1}
              onClick={() => setProcesoPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className='px-2'>
              Página {procesoCurrentPage} / {procesoTotalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={procesoCurrentPage >= procesoTotalPages}
              onClick={() =>
                setProcesoPage((p) => Math.min(procesoTotalPages, p + 1))
              }
            >
              Siguiente
            </Button>
          </div>
        </div>
      </Card>

      <Card className='p-4 md:p-5 space-y-4'>
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-base font-semibold text-gray-900 dark:text-white'>
            Producción
          </h2>
          <Button size='sm' variant='outline' onClick={exportProduccion}>
            <Download className='w-4 h-4 mr-2' /> Exportar Excel
          </Button>
        </div>
        <IndicatorStrip items={produccionIndicators} />

        <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
          <table className='min-w-full text-sm uppercase'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Fecha
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Lote producto terminado
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Variedad
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Calibre
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Peso caja
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Etiqueta (marca)
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Total peso
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedProduccionRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'
                  >
                    No hay registros de producción para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedProduccionRows.map((row) => (
                  <tr
                    key={`prod-row-${row.id}`}
                    className='border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                  >
                    <td className='px-4 py-3 font-medium text-gray-900 dark:text-gray-100'>
                      {row.fecha}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.loteProductoTerminado || "Sin lote"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.variedad || "Sin variedad"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.calibre || "—"}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.pesoCaja)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajas)}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.etiquetaMarca || "Sin etiqueta"}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {toNum(row.totalPeso).toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-300'>
          <div className='flex items-center gap-2'>
            <span>Mostrar</span>
            <select
              value={produccionPageSize}
              onChange={(e) => {
                setProduccionPageSize(Number(e.target.value));
                setProduccionPage(1);
              }}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm'
            >
              {PAGE_SIZES.map((size) => (
                <option key={`prod-size-${size}`} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>registros</span>
          </div>

          <p>
            Mostrando{" "}
            {produccionRows.length === 0
              ? 0
              : (produccionCurrentPage - 1) * produccionPageSize + 1}{" "}
            a{" "}
            {Math.min(
              produccionCurrentPage * produccionPageSize,
              produccionRows.length,
            )}{" "}
            de {produccionRows.length} registros
          </p>

          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={produccionCurrentPage <= 1}
              onClick={() => setProduccionPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className='px-2'>
              Página {produccionCurrentPage} / {produccionTotalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={produccionCurrentPage >= produccionTotalPages}
              onClick={() =>
                setProduccionPage((p) => Math.min(produccionTotalPages, p + 1))
              }
            >
              Siguiente
            </Button>
          </div>
        </div>
      </Card>

      <Card className='p-4 md:p-5 space-y-4'>
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-base font-semibold text-gray-900 dark:text-white'>
            Embarques
          </h2>
          <Button size='sm' variant='outline' onClick={exportEmbarques}>
            <Download className='w-4 h-4 mr-2' /> Exportar Excel
          </Button>
        </div>

        <IndicatorStrip items={embarquesIndicators} />

        <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
          <table className='min-w-full text-sm uppercase'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Fecha
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Distribuidora
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Razón social
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Variedad
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Presentación
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Tamaño
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Destino
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cargas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Carga
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedEmbarquesRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'
                  >
                    No hay registros de embarques para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedEmbarquesRows.map((row) => (
                  <tr
                    key={`emb-row-${row.id}`}
                    className='border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                  >
                    <td className='px-4 py-3 font-medium text-gray-900 dark:text-gray-100'>
                      {row.fecha}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.distribuidora || "—"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.razonSocial || "—"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.variedad || "Sin variedad"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.presentacionPallet || "—"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.tamano || "americano"}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.destino || "—"}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajas)}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.cargasManifiesto || "—"}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {row.carga}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-300'>
          <div className='flex items-center gap-2'>
            <span>Mostrar</span>
            <select
              value={embarquesPageSize}
              onChange={(e) => {
                setEmbarquesPageSize(Number(e.target.value));
                setEmbarquesPage(1);
              }}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm'
            >
              {PAGE_SIZES.map((size) => (
                <option key={`emb-size-${size}`} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>registros</span>
          </div>

          <p>
            Mostrando{" "}
            {embarquesRows.length === 0
              ? 0
              : (embarquesCurrentPage - 1) * embarquesPageSize + 1}{" "}
            a{" "}
            {Math.min(
              embarquesCurrentPage * embarquesPageSize,
              embarquesRows.length,
            )}{" "}
            de {embarquesRows.length} registros
          </p>

          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={embarquesCurrentPage <= 1}
              onClick={() => setEmbarquesPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className='px-2'>
              Página {embarquesCurrentPage} / {embarquesTotalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={embarquesCurrentPage >= embarquesTotalPages}
              onClick={() =>
                setEmbarquesPage((p) => Math.min(embarquesTotalPages, p + 1))
              }
            >
              Siguiente
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export default DashboardDaniellaView;

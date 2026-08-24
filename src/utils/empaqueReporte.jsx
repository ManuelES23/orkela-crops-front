/**
 * Utilidades compartidas para reportes del módulo Empaque.
 *
 * - CierreEmpaqueModal: modal con selector de fecha (hoy / fecha / rango)
 * - generateCierreEmpaqueReport: consulta los endpoints de empaque y
 *   genera un PDF (blob URL) con el cierre consolidado para vista previa.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Download } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { CierreEmpaquePDF } from "../components/splendidfarms/operacion-agricola/empaque/CierreEmpaquePDF";
import { fetchAPI, getCurrentEnterpriseSlug } from "../services/api";
import { getProductionVisibleWeight } from "./empaqueProductionWeight";

export const REPORT_CONTEXT_HEADERS = {
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "reportes",
};

const ensureBrowserBuffer = async () => {
  if (typeof globalThis === "undefined" || globalThis.Buffer) return;

  try {
    const mod = await import("buffer/");
    if (mod?.Buffer) {
      globalThis.Buffer = mod.Buffer;
      return;
    }
  } catch {
    // try alternate package entry
  }

  try {
    const mod = await import("buffer/index.js");
    if (mod?.Buffer) {
      globalThis.Buffer = mod.Buffer;
    }
  } catch {
    // keep running; not all environments require Buffer for react-pdf
  }
};

export const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const toIsoDay = (val) => {
  if (!val) return "";
  const raw = String(val).trim();

  // Soporta formatos comunes: YYYY-MM-DD, YYYY-MM-DDTHH:mm:ss y YYYY-MM-DD HH:mm:ss
  const m = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${y}-${month}-${day}`;
  }

  return "";
};

export const inRange = (value, from, to) => {
  const d = toIsoDay(value);
  if (!d) return false;
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
};

export const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

export const CierreEmpaqueModal = ({ isOpen, onClose, onPrint, loading }) => {
  const hoy = todayISO();
  const [mode, setMode] = useState("today");
  const [singleDate, setSingleDate] = useState(hoy);
  const [fromDate, setFromDate] = useState(hoy);
  const [toDate, setToDate] = useState(hoy);

  useEffect(() => {
    if (!isOpen) return;
    const now = todayISO();
    setMode("today");
    setSingleDate(now);
    setFromDate(now);
    setToDate(now);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGenerate = () => {
    let from = todayISO();
    let to = todayISO();
    let label = "Cierre del día";

    if (mode === "date") {
      from = singleDate;
      to = singleDate;
      label = `Cierre del ${singleDate}`;
    }

    if (mode === "range") {
      from = fromDate;
      to = toDate;
      label = `Cierre del ${fromDate} al ${toDate}`;
    }

    if (!from || !to || from > to) return;
    onPrint({ from, to, label });
  };

  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden'
      >
        <div className='px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between'>
          <div>
            <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
              Cierre del Día · Empaque
            </h3>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Genera e imprime un reporte consolidado por fecha.
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='p-6 space-y-4'>
          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <input
              type='radio'
              name='mode-cierre'
              checked={mode === "today"}
              onChange={() => setMode("today")}
              className='w-4 h-4 text-indigo-600 border-gray-300'
            />
            Hoy ({hoy})
          </label>

          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <input
              type='radio'
              name='mode-cierre'
              checked={mode === "date"}
              onChange={() => setMode("date")}
              className='w-4 h-4 text-indigo-600 border-gray-300'
            />
            Fecha específica
          </label>
          {mode === "date" && (
            <input
              type='date'
              value={singleDate}
              onChange={(e) => setSingleDate(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
            />
          )}

          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <input
              type='radio'
              name='mode-cierre'
              checked={mode === "range"}
              onChange={() => setMode("range")}
              className='w-4 h-4 text-indigo-600 border-gray-300'
            />
            Rango de fechas
          </label>
          {mode === "range" && (
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <input
                type='date'
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
              />
              <input
                type='date'
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm'
              />
            </div>
          )}
        </div>

        <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 flex justify-end gap-3'>
          <button
            onClick={onClose}
            disabled={loading}
            className='px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-700 transition-colors disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className='inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50'
          >
            <Download className='w-4 h-4' />
            {loading ? "Generando..." : "Imprimir Reporte"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/**
 * Genera el PDF del cierre de empaque y devuelve un blob URL para vista previa.
 * Returns { url, blob, fileName }. Lanza error si falla.
 */
export const generateCierreEmpaqueReport = async ({
  from,
  to,
  label,
  temporada,
  empaque,
  producerId = null,
  varietyId = null,
  empresaLogoUrl = null,
  sentinelLogoUrl = null,
  reportTitle = "Cierre del Día · Empaque",
  metaProducerName = null,
  metaVarietyName = null,
  filePrefix = "cierre-empaque",
}) => {
  await ensureBrowserBuffer();

  if (!temporada?.id) {
    throw new Error("Selecciona una temporada para generar el cierre");
  }

  const tieneHidrotermico =
    empaque?.usaHidrotermico === true ||
    empaque?.usa_hidrotermico === true ||
    empaque?.usaHidrotermico === 1 ||
    empaque?.usa_hidrotermico === 1 ||
    empaque?.usaHidrotermico === "1" ||
    empaque?.usa_hidrotermico === "1";

  const asOfDate = to || from || todayISO();

  const params = new URLSearchParams({
    temporada_id: String(temporada.id),
  });
  if (from) {
    params.append("fecha_inicio", from);
    params.append("from_date", from);
  }
  if (to) {
    params.append("fecha_fin", to);
    params.append("to_date", to);
  }
  if (empaque?.id) {
    params.append("entity_id", String(empaque.id));
  }
  const query = params.toString();

  // Query sin filtro de fecha (solo temporada + entidad) para totales históricos de almacén
  const histParams = new URLSearchParams({
    temporada_id: String(temporada.id),
  });
  if (empaque?.id) histParams.append("entity_id", String(empaque.id));
  const histQuery = histParams.toString();

  const histAsOfParams = new URLSearchParams({
    temporada_id: String(temporada.id),
    as_of_date: asOfDate,
  });
  if (empaque?.id) histAsOfParams.append("entity_id", String(empaque.id));
  const histAsOfQuery = histAsOfParams.toString();

  const listGet = async (path) => {
    const response = await fetchAPI(`${path}?${query}`, {
      headers: REPORT_CONTEXT_HEADERS,
    });
    return response?.data || [];
  };

  const listGetHist = async (path) => {
    const response = await fetchAPI(`${path}?${histQuery}`, {
      headers: REPORT_CONTEXT_HEADERS,
    });
    return response?.data || [];
  };

  const listGetHistAsOf = async (path) => {
    const response = await fetchAPI(`${path}?${histAsOfQuery}`, {
      headers: REPORT_CONTEXT_HEADERS,
    });
    return response?.data || [];
  };

  let unauthenticatedCount = 0;
  const isUnauthError = (err) => {
    const msg = String(err?.message || "").toLowerCase();
    return msg.includes("unauthenticated") || msg.includes("sesion expirada");
  };
  const isForbiddenError = (err) => {
    const msg = String(err?.message || "").toLowerCase();
    return msg.includes("forbidden") || msg.includes("no autorizado");
  };

  const safe = async (fn, fallback = null) => {
    try {
      return await fn();
    } catch (err) {
      if (isUnauthError(err) || isForbiddenError(err)) {
        unauthenticatedCount += 1;
      }
      return fallback;
    }
  };

  const [
    recepcionesDataAll,
    procesosDataAll,
    produccionesDataAll,
    embarquesDataAll,
    rezagasDataAll,
    ventasRezagaDataAll,
    calidadDataAll,
    recepcionesHistDataAll,
    procesosHistDataAll,
    produccionesHistDataAll,
    rezagasHistDataAll,
    ventasRezagaHistDataAll,
    pisoSnapshotDataAll,
    lavadoPendientesApi,
    lavadoPipelineApi,
    salidasDisponiblesApi,
  ] = await Promise.all([
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/recepciones`,
        ),
      [],
    ),
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/proceso`,
        ),
      [],
    ),
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/produccion`,
        ),
      [],
    ),
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/embarques`,
        ),
      [],
    ),
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/rezaga`,
        ),
      [],
    ),
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/salida-rezaga`,
        ),
      [],
    ),
    safe(
      () =>
        listGet(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/calidad`,
        ),
      [],
    ),
    safe(
      () =>
        listGetHist(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/recepciones`,
        ),
      [],
    ),
    safe(
      () =>
        listGetHistAsOf(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/proceso`,
        ),
      [],
    ),
    safe(
      () =>
        listGetHistAsOf(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/produccion`,
        ),
      [],
    ),
    safe(
      () =>
        listGetHist(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/rezaga`,
        ),
      [],
    ),
    safe(
      () =>
        listGetHist(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/salida-rezaga`,
        ),
      [],
    ),
    safe(
      () =>
        listGetHistAsOf(
          `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/proceso/piso`,
        ),
      [],
    ),
    empaque?.id && tieneHidrotermico
      ? safe(
          () =>
            fetchAPI(
              `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/lavado/pendientes?${query}`,
              {
                headers: REPORT_CONTEXT_HEADERS,
              },
            ),
          null,
        )
      : Promise.resolve(null),
    empaque?.id && tieneHidrotermico
      ? safe(
          () =>
            fetchAPI(
              `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/lavado/pipeline?${query}`,
              {
                headers: REPORT_CONTEXT_HEADERS,
              },
            ),
          null,
        )
      : Promise.resolve(null),
    safe(() => {
      const salidasParams = new URLSearchParams({
        temporada_id: String(temporada.id),
      });
      if (empaque?.id) salidasParams.append("entity_id", String(empaque.id));
      return fetchAPI(
        `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/recepciones/salidas-disponibles?${salidasParams}`,
        { headers: REPORT_CONTEXT_HEADERS },
      );
    }, null),
  ]);

  // Solo tratamos como sesión vencida cuando casi todas las fuentes críticas fallan.
  const fuentesCriticasVacias =
    (!recepcionesDataAll || recepcionesDataAll.length === 0) &&
    (!procesosDataAll || procesosDataAll.length === 0) &&
    (!produccionesDataAll || produccionesDataAll.length === 0) &&
    (!embarquesDataAll || embarquesDataAll.length === 0);

  if (unauthenticatedCount >= 3 && fuentesCriticasVacias) {
    throw new Error(
      "Sesión expirada. Cierra sesión y vuelve a entrar para generar el reporte.",
    );
  }

  const normalizeText = (v) =>
    String(v || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const selectedProducerId = producerId ? String(producerId) : null;
  const selectedProducerNameNormalized = normalizeText(metaProducerName || "");
  const selectedVarietyId = varietyId ? String(varietyId) : null;

  const matchesProducerName = (value) => {
    if (!selectedProducerNameNormalized) return false;
    const current = normalizeText(value || "");
    if (!current) return false;
    return (
      current === selectedProducerNameNormalized ||
      current.includes(selectedProducerNameNormalized) ||
      selectedProducerNameNormalized.includes(current)
    );
  };
  const resolveProducerIds = (item) => {
    const ids = [
      item?.productorId,
      item?.productor_id,
      item?.productor?.id,
      item?.proceso?.productorId,
      item?.proceso?.productor_id,
      item?.proceso?.productor?.id,
      item?.recepcion?.productorId,
      item?.recepcion?.productor_id,
      item?.recepcion?.productor?.id,
      item?.salidaCampo?.productorId,
      item?.salidaCampo?.productor_id,
      item?.salidaCampo?.productor?.id,
      item?.recepcion?.salidaCampo?.productorId,
      item?.recepcion?.salidaCampo?.productor_id,
      item?.recepcion?.salidaCampo?.productor?.id,
      item?.proceso?.recepcion?.salidaCampo?.productorId,
      item?.proceso?.recepcion?.salidaCampo?.productor_id,
      item?.proceso?.recepcion?.salidaCampo?.productor?.id,
      item?.rezaga?.proceso?.productorId,
      item?.rezaga?.proceso?.productor_id,
      item?.rezaga?.proceso?.productor?.id,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.productorId,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.productor_id,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.productor?.id,
      // Embarques: productor puede venir en producción directa
      ...(Array.isArray(item?.detalles)
        ? item.detalles.flatMap((detalle) => [
            detalle?.productorId,
            detalle?.productor_id,
            detalle?.productor?.id,
            detalle?.proceso?.productorId,
            detalle?.proceso?.productor_id,
            detalle?.proceso?.productor?.id,
            detalle?.proceso?.recepcion?.salidaCampo?.productorId,
            detalle?.proceso?.recepcion?.salidaCampo?.productor_id,
            detalle?.proceso?.recepcion?.salidaCampo?.productor?.id,
            detalle?.produccion?.proceso?.productorId,
            detalle?.produccion?.proceso?.productor_id,
            detalle?.produccion?.proceso?.productor?.id,
            // Embarques mixtos: productor por subdetalle de producción
            ...(Array.isArray(detalle?.produccion?.detalles)
              ? detalle.produccion.detalles.flatMap((sub) => [
                  sub?.proceso?.productorId,
                  sub?.proceso?.productor_id,
                  sub?.proceso?.productor?.id,
                ])
              : []),
          ])
        : []),
    ]
      .filter((v) => v !== null && v !== undefined && v !== "")
      .map((v) => String(v));

    return Array.from(new Set(ids));
  };

  const resolveProducerNames = (item) => {
    const names = [
      item?.productor,
      item?.productor?.nombre && item?.productor?.apellido
        ? `${item.productor.nombre} ${item.productor.apellido}`
        : item?.productor?.nombre,
      item?.proceso?.productor?.nombre && item?.proceso?.productor?.apellido
        ? `${item.proceso.productor.nombre} ${item.proceso.productor.apellido}`
        : item?.proceso?.productor?.nombre,
      item?.recepcion?.salidaCampo?.productor?.nombre &&
      item?.recepcion?.salidaCampo?.productor?.apellido
        ? `${item.recepcion.salidaCampo.productor.nombre} ${item.recepcion.salidaCampo.productor.apellido}`
        : item?.recepcion?.salidaCampo?.productor?.nombre,
      ...(Array.isArray(item?.detalles)
        ? item.detalles.flatMap((detalle) => [
            detalle?.productor,
            detalle?.proceso?.productor?.nombre &&
            detalle?.proceso?.productor?.apellido
              ? `${detalle.proceso.productor.nombre} ${detalle.proceso.productor.apellido}`
              : detalle?.proceso?.productor?.nombre,
            detalle?.produccion?.proceso?.productor?.nombre &&
            detalle?.produccion?.proceso?.productor?.apellido
              ? `${detalle.produccion.proceso.productor.nombre} ${detalle.produccion.proceso.productor.apellido}`
              : detalle?.produccion?.proceso?.productor?.nombre,
            ...(Array.isArray(detalle?.produccion?.detalles)
              ? detalle.produccion.detalles.flatMap((sub) =>
                  sub?.proceso?.productor?.nombre &&
                  sub?.proceso?.productor?.apellido
                    ? [
                        `${sub.proceso.productor.nombre} ${sub.proceso.productor.apellido}`,
                      ]
                    : [sub?.proceso?.productor?.nombre],
                )
              : []),
          ])
        : []),
    ]
      .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
      .map((v) => String(v));

    return Array.from(new Set(names));
  };

  const filterByProducer = (items) => {
    if (!selectedProducerId && !selectedProducerNameNormalized)
      return items || [];
    return (items || []).filter((item) => {
      const ids = resolveProducerIds(item);
      if (selectedProducerId && ids.includes(selectedProducerId)) {
        return true;
      }

      const names = resolveProducerNames(item);
      return names.some((name) => matchesProducerName(name));
    });
  };

  const matchesSelectedProducer = (item) => {
    if (!selectedProducerId && !selectedProducerNameNormalized) return true;

    const ids = resolveProducerIds(item);
    if (selectedProducerId && ids.includes(selectedProducerId)) {
      return true;
    }

    const names = resolveProducerNames(item);
    return names.some((name) => matchesProducerName(name));
  };

  // Variedad: mismo criterio de búsqueda anidada que resolveProducerIds, más el
  // caso de que la variedad venga vía etapa (etapa.variedad_id) en vez de directa
  // (así viaja en salidas de campo / recepciones ligadas a una etapa).
  const resolveVariedadIds = (item) => {
    const ids = [
      item?.variedadId,
      item?.variedad_id,
      item?.variedad?.id,
      item?.etapa?.variedadId,
      item?.etapa?.variedad_id,
      item?.etapa?.variedad?.id,
      item?.proceso?.variedadId,
      item?.proceso?.variedad_id,
      item?.proceso?.variedad?.id,
      item?.proceso?.etapa?.variedadId,
      item?.proceso?.etapa?.variedad_id,
      item?.proceso?.etapa?.variedad?.id,
      item?.recepcion?.variedadId,
      item?.recepcion?.variedad_id,
      item?.recepcion?.variedad?.id,
      item?.recepcion?.etapa?.variedadId,
      item?.recepcion?.etapa?.variedad_id,
      item?.recepcion?.etapa?.variedad?.id,
      item?.salidaCampo?.variedadId,
      item?.salidaCampo?.variedad_id,
      item?.salidaCampo?.variedad?.id,
      item?.salidaCampo?.etapa?.variedadId,
      item?.salidaCampo?.etapa?.variedad_id,
      item?.salidaCampo?.etapa?.variedad?.id,
      item?.recepcion?.salidaCampo?.variedadId,
      item?.recepcion?.salidaCampo?.variedad_id,
      item?.recepcion?.salidaCampo?.variedad?.id,
      item?.recepcion?.salidaCampo?.etapa?.variedadId,
      item?.recepcion?.salidaCampo?.etapa?.variedad_id,
      item?.recepcion?.salidaCampo?.etapa?.variedad?.id,
      item?.proceso?.recepcion?.salidaCampo?.variedadId,
      item?.proceso?.recepcion?.salidaCampo?.variedad_id,
      item?.proceso?.recepcion?.salidaCampo?.variedad?.id,
      item?.proceso?.recepcion?.salidaCampo?.etapa?.variedadId,
      item?.proceso?.recepcion?.salidaCampo?.etapa?.variedad_id,
      item?.proceso?.recepcion?.salidaCampo?.etapa?.variedad?.id,
      item?.rezaga?.proceso?.variedadId,
      item?.rezaga?.proceso?.variedad_id,
      item?.rezaga?.proceso?.variedad?.id,
      item?.rezaga?.proceso?.etapa?.variedadId,
      item?.rezaga?.proceso?.etapa?.variedad_id,
      item?.rezaga?.proceso?.etapa?.variedad?.id,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.variedadId,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.variedad_id,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.variedad?.id,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.etapa?.variedadId,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.etapa?.variedad_id,
      item?.rezaga?.proceso?.recepcion?.salidaCampo?.etapa?.variedad?.id,
      // Embarques: variedad puede venir en producción directa
      ...(Array.isArray(item?.detalles)
        ? item.detalles.flatMap((detalle) => [
            detalle?.variedadId,
            detalle?.variedad_id,
            detalle?.variedad?.id,
            detalle?.proceso?.variedadId,
            detalle?.proceso?.variedad_id,
            detalle?.proceso?.variedad?.id,
            detalle?.proceso?.etapa?.variedadId,
            detalle?.proceso?.etapa?.variedad_id,
            detalle?.proceso?.etapa?.variedad?.id,
            detalle?.proceso?.recepcion?.salidaCampo?.variedadId,
            detalle?.proceso?.recepcion?.salidaCampo?.variedad_id,
            detalle?.proceso?.recepcion?.salidaCampo?.variedad?.id,
            detalle?.proceso?.recepcion?.salidaCampo?.etapa?.variedadId,
            detalle?.proceso?.recepcion?.salidaCampo?.etapa?.variedad_id,
            detalle?.proceso?.recepcion?.salidaCampo?.etapa?.variedad?.id,
            detalle?.produccion?.proceso?.variedadId,
            detalle?.produccion?.proceso?.variedad_id,
            detalle?.produccion?.proceso?.variedad?.id,
            detalle?.produccion?.proceso?.etapa?.variedadId,
            detalle?.produccion?.proceso?.etapa?.variedad_id,
            detalle?.produccion?.proceso?.etapa?.variedad?.id,
            // Embarques mixtos: variedad por subdetalle de producción
            ...(Array.isArray(detalle?.produccion?.detalles)
              ? detalle.produccion.detalles.flatMap((sub) => [
                  sub?.proceso?.variedadId,
                  sub?.proceso?.variedad_id,
                  sub?.proceso?.variedad?.id,
                  sub?.proceso?.etapa?.variedadId,
                  sub?.proceso?.etapa?.variedad_id,
                  sub?.proceso?.etapa?.variedad?.id,
                ])
              : []),
          ])
        : []),
    ]
      .filter((v) => v !== null && v !== undefined && v !== "")
      .map((v) => String(v));

    return Array.from(new Set(ids));
  };

  const filterByVariedad = (items) => {
    if (!selectedVarietyId) return items || [];
    return (items || []).filter((item) =>
      resolveVariedadIds(item).includes(selectedVarietyId),
    );
  };

  const matchesSelectedVariedad = (item) => {
    if (!selectedVarietyId) return true;
    return resolveVariedadIds(item).includes(selectedVarietyId);
  };

  const filterByProducerAndVariedad = (items) =>
    filterByVariedad(filterByProducer(items));

  const recepcionesData = filterByProducerAndVariedad(recepcionesDataAll);
  const procesosData = filterByProducerAndVariedad(procesosDataAll);
  const produccionesData = filterByProducerAndVariedad(produccionesDataAll);
  const embarquesData = filterByProducerAndVariedad(embarquesDataAll);
  const rezagasData = filterByProducerAndVariedad(rezagasDataAll);
  const ventasRezagaData = filterByProducerAndVariedad(ventasRezagaDataAll);
  const calidadData = filterByProducerAndVariedad(calidadDataAll);
  const recepcionesHistData = filterByProducerAndVariedad(
    recepcionesHistDataAll,
  );
  const procesosHistData = filterByProducerAndVariedad(procesosHistDataAll);
  const produccionesHistData = filterByProducerAndVariedad(
    produccionesHistDataAll,
  );
  const rezagasHistData = filterByProducerAndVariedad(rezagasHistDataAll);
  const ventasRezagaHistData = filterByProducerAndVariedad(
    ventasRezagaHistDataAll,
  );
  const pisoSnapshotData = filterByProducerAndVariedad(pisoSnapshotDataAll);

  // Salidas pendientes de descarga (ya en planta, sin recepción registrada)
  const salidasPendienteDescargaAll = Array.isArray(salidasDisponiblesApi?.data)
    ? salidasDisponiblesApi.data
    : Array.isArray(salidasDisponiblesApi)
      ? salidasDisponiblesApi
      : [];
  const salidasPendienteDescarga = filterByProducerAndVariedad(
    salidasPendienteDescargaAll.filter(
      (s) => (s?.status ?? s?.estatus) === "pendiente_descarga",
    ),
  );

  const filterByRange = (items, dateKeys) =>
    (items || []).filter((item) =>
      dateKeys.some((k) => inRange(item?.[k], from, to)),
    );

  const recepcionesRango = filterByRange(recepcionesData, [
    "fechaRecepcion",
    "fecha_recepcion",
    "fecha",
  ]);
  // "Procesado" en cierre debe salir de folios consumidos en Proceso:
  // usar fecha de proceso/consumo y no fechas de otras etapas (entrada/lavado/etc).
  const procesosRango = filterByRange(procesosData, [
    "fechaProceso",
    "fecha_proceso",
  ]);
  const embarquesRango = filterByRange(embarquesData, [
    "fechaEmbarque",
    "fecha",
  ]);
  const rezagaRango = filterByRange(rezagasData, ["fecha"]);
  const ventasRezagaRango = filterByRange(ventasRezagaData, [
    "fechaVenta",
    "fecha",
    "createdAt",
  ]);
  const calidadRango = filterByRange(calidadData, [
    "fechaEvaluacion",
    "fecha",
    "createdAt",
  ]);

  const toNum = (v) => parseFloat(v || 0) || 0;
  const toInt = (v) => parseInt(v || 0) || 0;
  const isTrueLike = (v) =>
    v === true || v === 1 || v === "1" || String(v).toLowerCase() === "true";
  const resolveDetalleCajas = (detalle) =>
    toInt(
      detalle?.totalCajas ??
        detalle?.total_cajas ??
        detalle?.cajas ??
        detalle?.cajasAportadas ??
        detalle?.cajas_aportadas ??
        0,
    );

  // Peso efectivo por recepción: báscula si existe, si no peso recibido
  const getPesoEfectivo = (r) => {
    const bascula = toNum(r.pesoBascula);
    return bascula > 0 ? bascula : toNum(r.pesoRecibidoKg);
  };

  // Tipo de carga de un objeto (recepción, rezaga, proceso, etc.)
  const getTipoCarga = (obj) =>
    obj?.tipoCarga?.nombre ||
    obj?.proceso?.tipoCarga?.nombre ||
    obj?.recepcion?.tipoCarga?.nombre ||
    "Sin tipo";

  const getUnidadFromTipoCarga = (tipoCargaNombre) => {
    const text = normalizeText(tipoCargaNombre);
    if (text.includes("kg") || text.includes("kilo")) return "kg";
    if (text.includes("bin")) return "bins";
    return "cajas";
  };
  const getTipoCargaInfo = (obj) => {
    const tc =
      obj?.tipoCarga || obj?.proceso?.tipoCarga || obj?.recepcion?.tipoCarga;
    return {
      nombre: tc?.nombre || "Sin tipo",
      pesoKg: toNum(tc?.pesoEstimadoKg ?? tc?.peso_estimado_kg),
    };
  };

  const totalRecepKg = recepcionesRango.reduce(
    (a, r) => a + toNum(r.pesoRecibidoKg),
    0,
  );
  const totalRecepKgEfectivo = recepcionesRango.reduce(
    (a, r) => a + getPesoEfectivo(r),
    0,
  );
  const totalRecepUds = recepcionesRango.reduce(
    (a, r) => a + toInt(r.cantidadRecibida),
    0,
  );

  const procesoStatus = procesosRango.reduce((acc, p) => {
    const st = p.status || "sin_status";
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  const procesosConsumidosRango = (procesosRango || []).filter((p) => {
    const status = String(p?.status || "").toLowerCase();
    const consumido =
      toNum(p?.cantidadCuartoFrio ?? p?.cantidad_cuarto_frio) +
      toNum(p?.cantidadFresco ?? p?.cantidad_fresco);

    return status === "procesado" || (status === "en_proceso" && consumido > 0);
  });

  // Helpers para extraer productor / variedad / lote de manera consistente
  const fmtProductor = (productor) =>
    productor
      ? `${productor.nombre || ""} ${productor.apellido || ""}`.trim() || "—"
      : "—";
  const getProductorName = (obj) =>
    fmtProductor(
      obj?.productor ||
        obj?.proceso?.productor ||
        obj?.proceso?.recepcion?.salidaCampo?.productor ||
        obj?.recepcion?.salidaCampo?.productor ||
        obj?.salidaCampo?.productor,
    );
  const getLoteName = (obj) => {
    const lote =
      obj?.lote ||
      obj?.proceso?.lote ||
      obj?.proceso?.recepcion?.salidaCampo?.lote ||
      obj?.recepcion?.salidaCampo?.lote ||
      obj?.salidaCampo?.lote;
    if (!lote) return "—";
    return lote.nombre || (lote.numeroLote ? `Lote ${lote.numeroLote}` : "—");
  };
  const getVariedadValue = (obj) =>
    obj?.variedadNombre ||
    obj?.variedad_nombre ||
    obj?.variedad?.nombre ||
    obj?.proceso?.variedad?.nombre ||
    obj?.proceso?.recepcion?.variedad?.nombre ||
    obj?.recepcion?.variedad?.nombre ||
    obj?.recepcion?.variedadNombre ||
    obj?.recepcion?.variedad_nombre ||
    obj?.produccion?.variedad?.nombre ||
    obj?.produccion?.proceso?.variedad?.nombre ||
    obj?.produccion?.proceso?.recepcion?.variedad?.nombre ||
    obj?.produccion?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
    obj?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
    obj?.proceso?.etapa?.variedad?.nombre ||
    obj?.recepcion?.salidaCampo?.variedad?.nombre ||
    obj?.etapa?.variedad?.nombre ||
    obj?.salidaCampo?.variedad?.nombre ||
    "";
  const getVariedad = (obj) => getVariedadValue(obj) || "—";
  const getLoteEmpaque = (obj) =>
    obj?.loteProductoTerminado ||
    obj?.lote_producto_terminado ||
    obj?.recepcion?.loteProductoTerminado ||
    obj?.recepcion?.lote_producto_terminado ||
    obj?.proceso?.recepcion?.loteProductoTerminado ||
    obj?.proceso?.recepcion?.lote_producto_terminado ||
    obj?.rezaga?.proceso?.recepcion?.loteProductoTerminado ||
    obj?.rezaga?.proceso?.recepcion?.lote_producto_terminado ||
    "—";

  const procesoKg = (p) => {
    if (p?.modoKilos) {
      return toNum(p.pesoDisponibleKg ?? p.pesoEntradaKg);
    }
    const pesoEst = toNum(p?.tipoCarga?.pesoEstimadoKg);
    const cant = toInt(p?.cantidadDisponible ?? p?.cantidadEntrada);
    return cant * pesoEst;
  };

  // Kilos históricos movidos a lavado: usar peso/cantidad de entrada, no disponibilidad actual.
  const procesoKgEntrada = (p) => {
    const pesoEntrada = toNum(p?.pesoEntradaKg);
    if (pesoEntrada > 0) return pesoEntrada;
    const pesoEst = toNum(p?.tipoCarga?.pesoEstimadoKg);
    const cantEntrada = toInt(p?.cantidadEntrada);
    return cantEntrada * pesoEst;
  };

  const lavadoKgIngresado = (p) => {
    const snapshot = p?.lavadoSnapshot ?? p?.lavado_snapshot ?? null;
    const snapshotKg = toNum(
      snapshot?.pesoEntradaKg ?? snapshot?.peso_entrada_kg,
    );
    if (snapshotKg > 0) return snapshotKg;

    // Prioridad: báscula de recepción (medición física real en el camión/planta).
    // pesoEntradaKg en el folio de proceso suele ser un estimado calculado
    // (cantidadEntrada × pesoEstimado), lo que puede superar al peso báscula real.
    // Cuando la recepción tiene báscula registrada, se usa proporcional a
    // cantidadEntrada/cantidadRecibida para coincidir con el reporte de recepciones.
    const recepcion = p?.recepcion;
    const recepBascula = toNum(
      recepcion?.pesoBascula ?? recepcion?.peso_bascula,
    );
    if (recepBascula > 0) {
      const recepCant = toInt(
        recepcion?.cantidadRecibida ?? recepcion?.cantidad_recibida,
      );
      const cantEntrada = toInt(p?.cantidadEntrada ?? p?.cantidad_entrada);
      if (recepCant > 0 && cantEntrada > 0) {
        return Math.min((cantEntrada / recepCant) * recepBascula, recepBascula);
      }
      return recepBascula;
    }

    // Sin báscula: usar pesoEntradaKg del folio (puede ser estimado)
    const pesoEntrada = toNum(p?.pesoEntradaKg ?? p?.peso_entrada_kg);
    if (pesoEntrada > 0) return pesoEntrada;

    const pesoDisponible = toNum(p?.pesoDisponibleKg ?? p?.peso_disponible_kg);
    if (pesoDisponible > 0) return pesoDisponible;

    // Fallback: peso declarado en recepción (sin báscula), proporcional
    if (recepcion) {
      const recepDeclarado = toNum(
        recepcion?.pesoRecibidoKg ?? recepcion?.peso_recibido_kg,
      );
      const recepCant = toInt(
        recepcion?.cantidadRecibida ?? recepcion?.cantidad_recibida,
      );
      const cantEntrada = toInt(p?.cantidadEntrada ?? p?.cantidad_entrada);
      if (recepDeclarado > 0 && recepCant > 0 && cantEntrada > 0) {
        return Math.min(
          (cantEntrada / recepCant) * recepDeclarado,
          recepDeclarado,
        );
      }
    }

    return procesoKgEntrada(p);
  };

  // Kilos realmente consumidos por folios de Proceso (submódulo Proceso).
  const getProcesoConsumidoKg = (p) => {
    const consumido =
      toNum(p?.cantidadCuartoFrio ?? p?.cantidad_cuarto_frio) +
      toNum(p?.cantidadFresco ?? p?.cantidad_fresco);

    if (consumido <= 0) return 0;

    const tieneLavado =
      !!p?.fechaLavado ||
      !!p?.fechaHidrotermico ||
      !!p?.fechaEnfriamiento ||
      !!p?.fechaListoProduccion ||
      toNum(p?.rezagaLavadoKg ?? p?.rezaga_lavado_kg) > 0 ||
      toNum(p?.rezagaHidrotermicoKg ?? p?.rezaga_hidrotermico_kg) > 0;

    const entrada = toNum(p?.cantidadEntrada ?? p?.cantidad_entrada);
    const pesoEntrada = toNum(p?.pesoEntradaKg ?? p?.peso_entrada_kg);

    if (tieneLavado && entrada > 0 && pesoEntrada > 0) {
      return Math.min((consumido / entrada) * pesoEntrada, pesoEntrada);
    }

    const pesoBascula = toNum(
      p?.recepcion?.pesoBascula ?? p?.recepcion?.peso_bascula,
    );
    const cantidadRecibida = toNum(
      p?.recepcion?.cantidadRecibida ?? p?.recepcion?.cantidad_recibida,
    );
    if (pesoBascula > 0 && cantidadRecibida > 0) {
      return Math.min(
        (consumido / cantidadRecibida) * pesoBascula,
        pesoBascula,
      );
    }

    if (entrada > 0 && pesoEntrada > 0) {
      return Math.min((consumido / entrada) * pesoEntrada, pesoEntrada);
    }

    return procesoKgEntrada(p);
  };

  const getProcesoConsumidoCajas = (p) => {
    const consumido =
      toInt(p?.cantidadCuartoFrio ?? p?.cantidad_cuarto_frio) +
      toInt(p?.cantidadFresco ?? p?.cantidad_fresco);

    if (consumido > 0) return consumido;

    if (String(p?.status || "").toLowerCase() === "procesado") {
      const entrada = toInt(p?.cantidadEntrada ?? p?.cantidad_entrada);
      const disponible = toInt(p?.cantidadDisponible ?? p?.cantidad_disponible);
      return Math.max(entrada - disponible, 0);
    }

    return 0;
  };

  const totalProcesadoKg = procesosConsumidosRango.reduce(
    (sum, p) => sum + getProcesoConsumidoKg(p),
    0,
  );

  const totalProcesadoCajas = procesosConsumidosRango.reduce(
    (sum, p) => sum + getProcesoConsumidoCajas(p),
    0,
  );

  const isProduccionCola = (p) => {
    const colaFlag = !!p?.isCola;
    const total = toInt(p?.totalCajas);
    const objetivo = toInt(p?.cajasObjetivo ?? p?.recipe?.outputQuantity);
    const colaPorIncompleto = objetivo > 0 && total > 0 && total < objetivo;
    return colaFlag || colaPorIncompleto;
  };

  // Para producción, usar fecha por entrada (detalle) cuando exista.
  // Esto evita que una cola iniciada ayer pero completada hoy mande las cajas de hoy al día de ayer.
  const produccionEntradasRango = (produccionesData || []).flatMap((p) => {
    const isCola = isProduccionCola(p);
    const detalles = Array.isArray(p.detalles) ? p.detalles : [];

    if (detalles.length > 0) {
      const enRango = detalles.filter((d) =>
        inRange(d?.fechaProduccion ?? p?.fechaProduccion ?? p?.fecha, from, to),
      );

      return enRango.map((d, i) => ({
        cajas: resolveDetalleCajas(d),
        kg: getProductionVisibleWeight({
          ...d,
          totalCajas: resolveDetalleCajas(d),
          _palletTotalCajas: toInt(p.totalCajas),
          _isVirtualDetail: true,
          pesoBasculaKg: p?.pesoBasculaKg ?? p?.peso_bascula_kg,
          peso_bascula_kg: p?.pesoBasculaKg ?? p?.peso_bascula_kg,
          pesoNetoKg: d?.pesoNetoKg ?? d?.peso_neto_kg,
          peso_neto_kg: d?.pesoNetoKg ?? d?.peso_neto_kg,
        }),
        isCola,
        isOnePallet: !isCola && i === 0,
      }));
    }

    if (!inRange(p?.fechaProduccion ?? p?.fecha, from, to)) {
      return [];
    }

    return [
      {
        cajas: toInt(p.totalCajas),
        kg: getProductionVisibleWeight(p),
        isCola,
        isOnePallet: !isCola,
      },
    ];
  });

  let totalProdKg = produccionEntradasRango.reduce(
    (a, r) => a + toNum(r.kg),
    0,
  );
  let totalProdCajas = produccionEntradasRango
    .filter((r) => !r.isCola)
    .reduce((a, r) => a + toInt(r.cajas), 0);
  let totalProdPallets = produccionEntradasRango.filter(
    (r) => !r.isCola && r.isOnePallet,
  ).length;
  let totalProdColas = produccionEntradasRango
    .filter((r) => r.isCola)
    .reduce((a, r) => a + toInt(r.cajas), 0);
  let totalProdCajasIndicador = totalProdCajas + totalProdColas;

  let totalEmbPallets = 0;
  let totalEmbCajas = 0;
  let manifiestos = [];

  const getTipoRezaga = (r) =>
    String(r?.tipoRezaga ?? r?.tipo_rezaga ?? "").trim();
  const getSubtipoRezaga = (r) =>
    String(r?.subtipoRezaga ?? r?.subtipo_rezaga ?? "—").trim() || "—";
  const getRezagaKg = (r) =>
    toNum(r?.cantidadHistoricaKg ?? r?.cantidad_historica_kg ?? r?.cantidadKg);
  const isRezagaProduccion = (r) =>
    normalizeText(getTipoRezaga(r)) === "produccion";
  const isRezagaLavado = (r) => normalizeText(getTipoRezaga(r)) === "lavado";

  const totalRezagaLavadoKg = rezagaRango
    .filter(isRezagaLavado)
    .reduce((a, r) => a + getRezagaKg(r), 0);
  const totalRezagaProduccionKg = rezagaRango
    .filter(isRezagaProduccion)
    .reduce((a, r) => a + getRezagaKg(r), 0);
  const totalRezagaIndicadorKg = totalRezagaLavadoKg + totalRezagaProduccionKg;

  const totalRezagaKg = rezagaRango.reduce((a, r) => a + getRezagaKg(r), 0);

  const totalVentaRezagaKg = ventasRezagaRango.reduce(
    (a, v) => a + toNum(v.totalPesoKg),
    0,
  );

  const totalMuestreos = calidadRango.length;
  const totalMuestras = calidadRango.reduce(
    (a, c) => a + ((c.muestras || []).length || 0),
    0,
  );
  const calidadConCumple = calidadRango.filter(
    (c) => c.porcentajeCumple !== null && c.porcentajeCumple !== undefined,
  );
  const promedioCalidad = calidadConCumple.length
    ? calidadConCumple.reduce((a, c) => a + toNum(c.porcentajeCumple), 0) /
      calidadConCumple.length
    : null;

  const cultivoSources = [
    temporada?.cultivo?.nombre,
    temporada?.cultivoNombre,
    temporada?.cultivo_nombre,
    temporada?.nombre,
    label,
  ]
    .filter(Boolean)
    .map((value) => normalizeText(value));

  const isCultivoElote = cultivoSources.some((value) =>
    value.includes("elote"),
  );

  const atOrBefore = (value, cutoff) => {
    const day = toIsoDay(value);
    return !!day && day <= cutoff;
  };

  const recepcionesHastaCorte = (recepcionesHistData || []).filter((r) =>
    atOrBefore(r?.fechaRecepcion ?? r?.fecha ?? r?.createdAt, asOfDate),
  );

  const procesosSnapshot = (procesosHistData || []).filter((p) => {
    const refDate = p?.fechaEntrada ?? p?.createdAt ?? p?.fecha;
    return !refDate || atOrBefore(refDate, asOfDate);
  });

  let pipelineFiltrado = {
    lavado: [],
    enfriando: [],
    listo_produccion: [],
    hidrotermico: [],
    lavando: [],
  };

  procesosSnapshot.forEach((p) => {
    const st = String(p?.status || "").toLowerCase();
    if (st === "lavando") {
      pipelineFiltrado.lavando.push(p);
      return;
    }
    if (st === "lavado") {
      pipelineFiltrado.lavado.push(p);
      return;
    }
    if (st === "enfriando") {
      pipelineFiltrado.enfriando.push(p);
      return;
    }
    if (st === "listo_produccion") {
      pipelineFiltrado.listo_produccion.push(p);
      return;
    }
    if (st === "hidrotermico") {
      pipelineFiltrado.hidrotermico.push(p);
      return;
    }
  });

  const procesosPorRecepcion = procesosSnapshot.reduce((acc, p) => {
    const rid = p?.recepcionId ?? p?.recepcion_id;
    if (!rid) return acc;
    if (!acc[rid]) acc[rid] = [];
    acc[rid].push(p);
    return acc;
  }, {});

  let lavadoPendientes = recepcionesHastaCorte.reduce((acc, rec) => {
    const recId = rec?.id;
    const vinculados = recId ? procesosPorRecepcion[recId] || [] : [];

    const usadasCajasLegacy = vinculados
      .filter((p) => !(p?.modoKilos ?? p?.modo_kilos))
      .reduce(
        (sum, p) => sum + toInt(p?.cantidadEntrada ?? p?.cantidad_entrada),
        0,
      );

    const usadasCajasModoKilos = vinculados
      .filter((p) => p?.modoKilos ?? p?.modo_kilos)
      .reduce(
        (sum, p) => sum + toInt(p?.cantidadEntrada ?? p?.cantidad_entrada),
        0,
      );

    // Igual que backend LavadoEmpaqueController::pendientes:
    // en modo_kilos, si el folio ya avanzó de "lavando", el peso consumido
    // incluye rezaga de lavado/hidrotérmico para evitar "pendiente fantasma".
    const usadasKgEnModoKilos = vinculados
      .filter((p) => p?.modoKilos ?? p?.modo_kilos)
      .reduce((sum, p) => {
        const status = String(p?.status || "").toLowerCase();
        const pesoEntrada = toNum(p?.pesoEntradaKg ?? p?.peso_entrada_kg);

        if (status === "lavando") {
          return sum + pesoEntrada;
        }

        const rezagaLavado = toNum(p?.rezagaLavadoKg ?? p?.rezaga_lavado_kg);
        const rezagaHidro = toNum(
          p?.rezagaHidrotermicoKg ?? p?.rezaga_hidrotermico_kg,
        );

        return sum + pesoEntrada + rezagaLavado + rezagaHidro;
      }, 0);

    const pesoBascula = toNum(rec?.pesoBascula ?? rec?.peso_bascula);
    const totalCajas = toInt(rec?.cantidadRecibida ?? rec?.cantidad_recibida);
    const puedeModoKilos = tieneHidrotermico && pesoBascula > 0;

    const usadasKgEnModoCajas =
      pesoBascula > 0 && totalCajas > 0
        ? (usadasCajasLegacy / totalCajas) * pesoBascula
        : 0;

    const pesoBasculaDisponibleKg = Math.max(
      0,
      pesoBascula - usadasKgEnModoKilos - usadasKgEnModoCajas,
    );

    const disponibleCajas = Math.max(
      0,
      totalCajas - usadasCajasLegacy - usadasCajasModoKilos,
    );

    const pesoUnitario = toNum(
      rec?.tipoCarga?.pesoEstimadoKg ?? rec?.tipoCarga?.peso_estimado_kg,
    );
    const pesoEstimadoDisponibleKg = disponibleCajas * pesoUnitario;

    const aparecePendiente = puedeModoKilos
      ? pesoBasculaDisponibleKg > 0
      : disponibleCajas > 0;

    if (!aparecePendiente) return acc;

    acc.push({
      ...rec,
      cantidadDisponible: disponibleCajas,
      cantidadRecibida: totalCajas,
      pesoDisponibleKg: pesoEstimadoDisponibleKg,
      pesoBasculaDisponibleKg,
      puedeModoKilos,
      source: "recepcion",
    });

    return acc;
  }, []);

  // Prioridad: usar exactamente los mismos datos de endpoints del módulo Lavado
  // para que el PDF coincida con la pantalla operativa.
  const lavadoPendientesBackend = Array.isArray(lavadoPendientesApi?.data)
    ? filterByProducerAndVariedad(lavadoPendientesApi.data)
    : null;

  if (lavadoPendientesBackend) {
    lavadoPendientes = lavadoPendientesBackend;
  }

  const pipelineBackend = lavadoPipelineApi?.data;
  const usaPipelineBackend = !!(
    pipelineBackend && typeof pipelineBackend === "object"
  );

  if (pipelineBackend && typeof pipelineBackend === "object") {
    pipelineFiltrado = {
      lavado: Array.isArray(pipelineBackend?.lavado)
        ? filterByProducerAndVariedad(pipelineBackend.lavado)
        : [],
      enfriando: Array.isArray(pipelineBackend?.enfriando)
        ? filterByProducerAndVariedad(pipelineBackend.enfriando)
        : [],
      listo_produccion: Array.isArray(
        pipelineBackend?.listoProduccion ?? pipelineBackend?.listo_produccion,
      )
        ? filterByProducerAndVariedad(
            pipelineBackend?.listoProduccion ??
              pipelineBackend?.listo_produccion,
          )
        : [],
      hidrotermico: Array.isArray(pipelineBackend?.hidrotermico)
        ? filterByProducerAndVariedad(pipelineBackend.hidrotermico)
        : [],
      lavando: Array.isArray(pipelineBackend?.lavando)
        ? filterByProducerAndVariedad(pipelineBackend.lavando)
        : [],
    };
  }

  // Con lavado: conservar lógica histórica (listo_produccion + remanente de procesado).
  // Sin lavado: usar /proceso/piso como fuente principal.
  const pisoDesdeLavado = procesosSnapshot
    .filter((p) => {
      const st = String(p?.status || "").toLowerCase();
      return (
        st === "listo_produccion" ||
        (st === "procesado" &&
          toInt(p?.cantidadDisponible ?? p?.cantidad_disponible) > 0)
      );
    })
    .map((p) => ({
      ...p,
      source:
        String(p?.status || "").toLowerCase() === "procesado"
          ? "lavado_remainder"
          : "lavado",
      cantidadDisponible: toInt(
        p?.cantidadDisponible ?? p?.cantidad_disponible,
      ),
      pesoDisponibleKg: toNum(p?.pesoDisponibleKg ?? p?.peso_disponible_kg),
    }));

  const pisoData =
    Array.isArray(pisoSnapshotData) && pisoSnapshotData.length > 0
      ? pisoSnapshotData
      : tieneHidrotermico
        ? pisoDesdeLavado
        : lavadoPendientes;

  const pisoListoProduccion = (pisoData || []).filter(
    (item) => item?.source === "lavado" || item?.source === "lavado_remainder",
  );

  // Para que el cierre refleje exactamente la pantalla de Lavado,
  // cuando el endpoint /lavado/pipeline está disponible, "listo_produccion"
  // se toma de ahí (y no del cálculo derivado de piso).
  const listoProduccionFuente = usaPipelineBackend
    ? pipelineFiltrado.listo_produccion
    : pisoListoProduccion;

  const pendienteLavadoKg = (item) => {
    const basculaDisponible = toNum(item?.pesoBasculaDisponibleKg);
    const estimadoDisponible = toNum(item?.pesoDisponibleKg);

    // En modo kilos, prioridad a báscula disponible; si no existe, usar estimado.
    if (item?.puedeModoKilos) {
      if (basculaDisponible > 0) return basculaDisponible;
      return estimadoDisponible;
    }

    // En modo cajas, usar el peso disponible estimado.
    return estimadoDisponible;
  };

  const fmtPesoCaja = (pesoKg) =>
    Number(pesoKg || 0).toLocaleString("es-MX", {
      minimumFractionDigits: Number.isInteger(Number(pesoKg || 0)) ? 0 : 1,
      maximumFractionDigits: 1,
    });

  const buildPipelineStageInfo = (items, cantidadGetter) => {
    const rows = Array.isArray(items) ? items : [];
    const tipoMap = new Map();
    let cajas = 0;

    rows.forEach((item) => {
      const cantidad = toInt(
        cantidadGetter
          ? cantidadGetter(item)
          : (item?.cantidadDisponible ??
              item?.cantidadEntrada ??
              item?.cantidadRecibida),
      );
      if (cantidad > 0) cajas += cantidad;

      const { nombre, pesoKg } = getTipoCargaInfo(item);
      const key = `${nombre}__${pesoKg}`;
      if (!tipoMap.has(key)) tipoMap.set(key, { nombre, pesoKg });
    });

    const tipos = Array.from(tipoMap.values());
    const tipoCargaLabel = (() => {
      if (tipos.length === 0) return "Sin tipo";
      const formatTipo = (t) =>
        t.pesoKg > 0
          ? `${t.nombre} (${fmtPesoCaja(t.pesoKg)} kg/caja)`
          : t.nombre;
      if (tipos.length === 1) return formatTipo(tipos[0]);
      if (tipos.length === 2)
        return `${formatTipo(tipos[0])} · ${formatTipo(tipos[1])}`;
      return `${formatTipo(tipos[0])} · ${formatTipo(tipos[1])} +${tipos.length - 2}`;
    })();

    return { cajas, tipoCargaLabel };
  };

  const pisoPesoCalculadoKg = (item) => {
    const pesoReal = toNum(
      item?.pesoBasculaDisponibleKg ??
        item?.peso_bascula_disponible_kg ??
        item?.pesoDisponibleKg ??
        item?.peso_disponible_kg ??
        item?.pesoEntradaKg ??
        item?.peso_entrada_kg,
    );
    if (pesoReal > 0) return pesoReal;

    const cantidad = toNum(
      item?.cantidadDisponible ??
        item?.cantidad_disponible ??
        item?.cantidadEntrada ??
        item?.cantidad_entrada,
    );
    const pesoUnitario = toNum(
      item?.tipoCarga?.pesoEstimadoKg ?? item?.tipoCarga?.peso_estimado_kg,
    );
    return cantidad > 0 && pesoUnitario > 0 ? cantidad * pesoUnitario : 0;
  };

  // Buckets visibles: lavando y hidrotermico se excluyen — se muestra lo ya lavado, en reposo y listo
  const pipelineBuckets = ["lavado", "enfriando", "listo_produccion"];
  const pipelineKg = pipelineBuckets.reduce((acc, k) => {
    const arr =
      k === "listo_produccion"
        ? listoProduccionFuente
        : Array.isArray(pipelineFiltrado[k])
          ? pipelineFiltrado[k]
          : [];
    acc[k] = arr.reduce(
      (a, p) =>
        a + (k === "listo_produccion" ? pisoPesoCalculadoKg(p) : procesoKg(p)),
      0,
    );
    return acc;
  }, {});
  const pendientesLavadoKg = lavadoPendientes.reduce(
    (a, p) => a + pendienteLavadoKg(p),
    0,
  );
  const pipelineCounts = pipelineBuckets.reduce((acc, k) => {
    const arr =
      k === "listo_produccion"
        ? listoProduccionFuente
        : Array.isArray(pipelineFiltrado[k])
          ? pipelineFiltrado[k]
          : [];
    acc[k] = arr.length;
    return acc;
  }, {});

  const pendientesLavadoInfo = buildPipelineStageInfo(
    lavadoPendientes,
    (p) => p?.cantidadDisponible ?? p?.cantidadRecibida,
  );
  const pipelineStageInfo = {
    lavado: buildPipelineStageInfo(
      pipelineFiltrado.lavado,
      (p) => p?.cantidadDisponible ?? p?.cantidadEntrada,
    ),
    enfriando: buildPipelineStageInfo(
      pipelineFiltrado.enfriando,
      (p) => p?.cantidadDisponible ?? p?.cantidadEntrada,
    ),
    listo_produccion: buildPipelineStageInfo(
      listoProduccionFuente,
      (p) => p?.cantidadDisponible,
    ),
  };

  // Etapa unificada solicitada en reporte de cierre:
  // reposo (enfriando) + listo para producción.
  const pipelineReposoListo = {
    kg: (pipelineKg.enfriando ?? 0) + (pipelineKg.listo_produccion ?? 0),
    folios:
      (pipelineCounts.enfriando ?? 0) + (pipelineCounts.listo_produccion ?? 0),
    cajas:
      (pipelineStageInfo.enfriando?.cajas ?? 0) +
      (pipelineStageInfo.listo_produccion?.cajas ?? 0),
    tipoCargaLabel: (() => {
      const a = pipelineStageInfo.enfriando?.tipoCargaLabel || "Sin tipo";
      const b =
        pipelineStageInfo.listo_produccion?.tipoCargaLabel || "Sin tipo";
      if (a === "Sin tipo") return b;
      if (b === "Sin tipo") return a;
      if (a === b) return a;
      return `${a} · ${b}`;
    })(),
  };

  // Total pipeline visible: etapas mostradas (excluye lavando e hidrotermico en proceso)
  const totalLavadoKg =
    (pipelineKg.lavado ?? 0) + (pipelineReposoListo.kg ?? 0);

  // Total lavado histórico: kg basados en fechaLavado dentro del rango (se computa después de lavadoHistoricoDetalle).

  // Detalle del pipeline por folio (productor / variedad / lote / kg)
  const statusLabels = {
    lavado: "Lavado / Pend. hidrot.",
    enfriando: "Reposo / Listo producción",
    listo_produccion: "Reposo / Listo producción",
  };

  // === Helpers de agrupación ===
  const groupBy = (rows, keyFn, aggFn) => {
    const map = {};
    rows.forEach((row) => {
      const key = keyFn(row);
      if (!map[key]) {
        map[key] = aggFn.init(row);
      }
      aggFn.reduce(map[key], row);
    });
    return Object.values(map);
  };

  const initDateRange = (value) => {
    const d = toIsoDay(value);
    return {
      fechaMin: d || "",
      fechaMax: d || "",
    };
  };

  const mergeDateRange = (acc, value) => {
    const d = toIsoDay(value);
    if (!d) return;
    if (!acc.fechaMin || d < acc.fechaMin) acc.fechaMin = d;
    if (!acc.fechaMax || d > acc.fechaMax) acc.fechaMax = d;
  };

  const formatDateRange = (min, max) => {
    if (!min && !max) return "—";
    if (min && max && min !== max) return `${min} a ${max}`;
    return min || max || "—";
  };

  const resolveSortDay = (row) =>
    toIsoDay(row?.fechaMax) || toIsoDay(row?.fecha) || toIsoDay(row?.fechaMin);

  const compareDateDesc = (a, b) => {
    const da = resolveSortDay(a);
    const db = resolveSortDay(b);
    if (da && db && da !== db) return db.localeCompare(da);
    if (db && !da) return 1;
    if (da && !db) return -1;
    return 0;
  };

  // Recepciones agrupadas por fecha + productor + variedad + lote + tipoCarga
  const recepcionesDetalle = recepcionesRango.map((r) => ({
    fecha: toIsoDay(r?.fechaRecepcion ?? r?.fecha ?? r?.createdAt) || "",
    tipoCarga: getTipoCarga(r),
    productor: getProductorName(r),
    variedad: getVariedad(r),
    lote: getLoteName(r),
    cantidad: toInt(r.cantidadRecibida),
    pesoBascula: toNum(r.pesoBascula),
    pesoRecibido: toNum(r.pesoRecibidoKg),
  }));
  const recepcionesRows = groupBy(
    recepcionesDetalle,
    (r) =>
      `${r.fecha}__${r.tipoCarga}__${r.productor}__${r.variedad}__${r.lote}`,
    {
      init: (r) => ({
        ...initDateRange(r.fecha),
        fecha: r.fecha || "—",
        tipoCarga: r.tipoCarga,
        productor: r.productor,
        variedad: r.variedad,
        lote: r.lote,
        recepciones: 0,
        cantidad: 0,
        pesoBascula: 0,
        pesoRecibido: 0,
      }),
      reduce: (acc, r) => {
        mergeDateRange(acc, r.fecha);
        acc.recepciones += 1;
        acc.cantidad += r.cantidad;
        acc.pesoBascula += r.pesoBascula;
        acc.pesoRecibido += r.pesoRecibido;
      },
    },
  )
    .map((r) => ({
      ...r,
      fecha: r.fecha || formatDateRange(r.fechaMin, r.fechaMax),
    }))
    .sort((a, b) => compareDateDesc(a, b) || b.pesoRecibido - a.pesoRecibido);

  const pipelineConsolidadoDetalle = [
    ...lavadoPendientes.map((p) => ({
      fecha:
        toIsoDay(
          p?.fechaRecepcion ?? p?.fecha ?? p?.createdAt ?? p?.fechaEntrada,
        ) || "",
      etapa: "Pendientes lavado",
      tipoCarga: getTipoCarga(p),
      productor: getProductorName(p),
      variedad: getVariedad(p),
      lote: getLoteName(p),
      loteEmpaque: getLoteEmpaque(p),
      cantidad: toInt(p?.cantidadDisponible ?? p?.cantidadRecibida),
      kg: pendienteLavadoKg(p),
    })),
    ...pipelineBuckets.flatMap((st) => {
      const arr =
        st === "listo_produccion"
          ? listoProduccionFuente
          : Array.isArray(pipelineFiltrado[st])
            ? pipelineFiltrado[st]
            : [];
      return arr.map((p) => ({
        fecha:
          toIsoDay(
            p?.fechaEntrada ??
              p?.fechaLavado ??
              p?.fechaEnfriamiento ??
              p?.fechaListoProduccion ??
              p?.fecha ??
              p?.createdAt,
          ) || "",
        etapa: statusLabels[st] || st,
        tipoCarga: getTipoCarga(p),
        productor: getProductorName(p),
        variedad: getVariedad(p),
        lote: getLoteName(p),
        loteEmpaque: getLoteEmpaque(p),
        cantidad:
          st === "listo_produccion"
            ? toInt(p?.cantidadDisponible)
            : toInt(p?.cantidadDisponible ?? p?.cantidadEntrada),
        kg: st === "listo_produccion" ? pisoPesoCalculadoKg(p) : procesoKg(p),
      }));
    }),
  ];

  const stageOrder = {
    "Pendientes lavado": 0,
    "Lavado / Pend. hidrot.": 1,
    "Reposo / Listo producción": 2,
  };

  const pipelineRows = groupBy(
    pipelineConsolidadoDetalle,
    (r) =>
      `${r.etapa}__${r.tipoCarga}__${r.productor}__${r.variedad}__${r.lote}__${r.loteEmpaque}`,
    {
      init: (r) => ({
        ...initDateRange(r.fecha),
        fecha: "—",
        etapa: r.etapa,
        tipoCarga: r.tipoCarga,
        productor: r.productor,
        variedad: r.variedad,
        lote: r.lote,
        loteEmpaque: r.loteEmpaque,
        folios: 0,
        cantidad: 0,
        kg: 0,
      }),
      reduce: (acc, r) => {
        mergeDateRange(acc, r.fecha);
        acc.folios += 1;
        acc.cantidad += r.cantidad;
        acc.kg += r.kg;
      },
    },
  )
    .map((r) => ({
      ...r,
      fecha: formatDateRange(r.fechaMin, r.fechaMax),
    }))
    .sort(
      (a, b) =>
        compareDateDesc(a, b) ||
        (stageOrder[a.etapa] ?? 99) - (stageOrder[b.etapa] ?? 99) ||
        b.kg - a.kg,
    );

  const lavadoHistoricoDetalle = Object.values(
    (procesosData || [])
      .filter((p) => inRange(p?.fechaLavado ?? p?.fecha_lavado, from, to))
      .reduce((acc, p) => {
        const fecha = toIsoDay(p?.fechaLavado ?? p?.fecha_lavado) || "—";
        const recepcionId =
          p?.recepcionId ?? p?.recepcion_id ?? p?.recepcion?.id;
        const aggregateKey = recepcionId
          ? `${fecha}__rec__${recepcionId}`
          : `${fecha}__proc__${p?.id}`;

        if (!acc[aggregateKey]) {
          const recepcion = p?.recepcion || null;
          acc[aggregateKey] = {
            fecha,
            tipoCarga: getTipoCarga(p),
            productor: getProductorName(p),
            variedad: getVariedad(p),
            lote: getLoteName(p),
            loteEmpaque: getLoteEmpaque(p),
            cantidad:
              toInt(
                recepcion?.cantidadRecibida ?? recepcion?.cantidad_recibida,
              ) || toInt(p?.cantidadEntrada ?? p?.cantidad_entrada),
            kg: recepcion ? getPesoEfectivo(recepcion) : lavadoKgIngresado(p),
          };
        }

        return acc;
      }, {}),
  );

  const totalLavadoHistoricoKg = lavadoHistoricoDetalle.reduce(
    (s, r) => s + r.kg,
    0,
  );

  const lavadoHistoricoRows = groupBy(
    lavadoHistoricoDetalle,
    (r) =>
      `${r.fecha}__${r.tipoCarga}__${r.productor}__${r.variedad}__${r.lote}__${r.loteEmpaque}`,
    {
      init: (r) => ({
        fecha: r.fecha,
        tipoCarga: r.tipoCarga,
        productor: r.productor,
        variedad: r.variedad,
        lote: r.lote,
        loteEmpaque: r.loteEmpaque,
        folios: 0,
        cantidad: 0,
        kg: 0,
      }),
      reduce: (acc, r) => {
        acc.folios += 1;
        acc.cantidad += r.cantidad;
        acc.kg += r.kg;
      },
    },
  ).sort((a, b) => compareDateDesc(a, b) || b.kg - a.kg);

  const getPisoEtapa = (item) => {
    const source = item?.source || "";
    if (source === "lavado_remainder") return "Remanente de lavado";
    if (source === "lavado") return "Listo para producción";
    return "Recepción directa";
  };

  const pisoDetalle = (pisoData || []).map((item) => ({
    fecha:
      toIsoDay(
        item?.fechaEntrada ??
          item?.fechaLavado ??
          item?.fechaEnfriamiento ??
          item?.fechaListoProduccion ??
          item?.fechaRecepcion ??
          item?.fecha ??
          item?.createdAt,
      ) || "",
    etapa: getPisoEtapa(item),
    tipoCarga: getTipoCarga(item),
    productor: getProductorName(item),
    variedad: getVariedad(item),
    lote: getLoteName(item),
    loteEmpaque: getLoteEmpaque(item),
    unidad: getUnidadFromTipoCarga(getTipoCarga(item)),
    cantidad: toInt(item?.cantidadDisponible),
    kg: pisoPesoCalculadoKg(item),
  }));

  const pisoOrder = {
    "Listo para producción": 0,
    "Remanente de lavado": 1,
    "Recepción directa": 2,
  };

  const pisoRows = groupBy(
    pisoDetalle,
    (r) =>
      `${r.fecha}__${r.etapa}__${r.tipoCarga}__${r.variedad}__${r.lote}__${r.loteEmpaque}__${r.unidad}`,
    {
      init: (r) => ({
        ...initDateRange(r.fecha),
        fecha: "—",
        etapa: r.etapa,
        tipoCarga: r.tipoCarga,
        productor: r.productor || "—",
        variedad: r.variedad,
        lote: r.lote,
        loteEmpaque: r.loteEmpaque,
        unidad: r.unidad,
        folios: 0,
        cantidad: 0,
        kg: 0,
      }),
      reduce: (acc, r) => {
        mergeDateRange(acc, r.fecha);
        if (
          acc.productor !== "Varios" &&
          (r.productor || "—") !== acc.productor
        ) {
          acc.productor = "Varios";
        }
        acc.folios += 1;
        acc.cantidad += r.cantidad;
        acc.kg += r.kg;
      },
    },
  )
    .map((r) => ({
      ...r,
      fecha: formatDateRange(r.fechaMin, r.fechaMax),
    }))
    .filter((r) => r.cantidad > 0 || r.kg > 0)
    .sort(
      (a, b) =>
        compareDateDesc(a, b) ||
        (pisoOrder[a.etapa] ?? 99) - (pisoOrder[b.etapa] ?? 99) ||
        b.kg - a.kg,
    );

  const totalPisoPendienteCajas = pisoRows.reduce(
    (sum, r) => sum + (r.cantidad || 0),
    0,
  );
  const pisoCantidadPorUnidad = pisoRows.reduce((acc, r) => {
    const unidad = r.unidad || "cajas";
    acc[unidad] = (acc[unidad] || 0) + (r.cantidad || 0);
    return acc;
  }, {});
  const pisoCantidadResumen = Object.entries(pisoCantidadPorUnidad)
    .filter(([, qty]) => qty > 0)
    .map(
      ([unidad, qty]) =>
        `${Number(qty || 0).toLocaleString("es-MX")} ${unidad}`,
    )
    .join(" · ");
  const totalPisoPendienteKg = pisoRows.reduce(
    (sum, r) => sum + (r.kg || 0),
    0,
  );
  const totalPisoPendienteFolios = pisoRows.reduce(
    (sum, r) => sum + (r.folios || 0),
    0,
  );

  // Rezaga acumulada en piso/almacén: usar el saldo pendiente actual de rezaga.
  // Para pendientes, priorizar cantidadKg (saldo vivo) y usar histórica solo como fallback.
  const rezagaAlmacenPendienteKg = (rezagasHistData || [])
    .filter((r) => normalizeText(r?.status) === "pendiente")
    .reduce(
      (a, r) =>
        a +
        toNum(
          r?.cantidadKg ??
            r?.cantidad_kg ??
            r?.cantidadHistoricaKg ??
            r?.cantidad_historica_kg,
        ),
      0,
    );

  // Producción agrupada por presentación, marca, calibre, variedad, productor, lote
  const buildProduccionDetalle = (
    items,
    includeAllDates = false,
    options = {},
  ) =>
    items.flatMap((p) => {
      const { strictCola = false } = options;
      const presentacion =
        p.presentacion ||
        p?.recipe?.outputProduct?.name ||
        p.tipoEmpaque ||
        "—";
      const presentacionPallet =
        p?.recipe?.name ||
        p?.recipe?.nombre ||
        p?.receta?.nombre ||
        p?.recipeName ||
        p?.recipe_name ||
        "—";
      const marca = p.marca || p?.recipe?.outputProduct?.brand?.name || "—";
      const calibre = p.calibre || "—";
      const variedad = getVariedad(p);
      const enCuartoFrio =
        isTrueLike(p.enCuartoFrio) ||
        isTrueLike(p.en_cuarto_frio) ||
        isTrueLike(p.enCuartoFrioHistorico) ||
        isTrueLike(p.en_cuarto_frio_historico);
      // Para cierre de cuarto frío debemos respetar la misma regla de la vista:
      // cola solo cuando el backend marca isCola, sin reclasificar por objetivo de receta.
      const isCola = strictCola ? !!p?.isCola : isProduccionCola(p);

      // Si tiene detalles (mixto), distribuir cajas por productor/lote del detalle
      const detalles = Array.isArray(p.detalles) ? p.detalles : [];
      if (detalles.length > 0) {
        const detallesFiltrados = includeAllDates
          ? detalles
          : detalles.filter((d) =>
              inRange(
                d?.fechaProduccion ?? p?.fechaProduccion ?? p?.fecha,
                from,
                to,
              ),
            );

        const detallesConProductor = detallesFiltrados.filter(
          (d) => matchesSelectedProducer(d) && matchesSelectedVariedad(d),
        );

        return detallesConProductor.map((d, i) => ({
          fecha:
            (d.fechaProduccion || p.fechaProduccion || p.fecha || "").split(
              "T",
            )[0] || "—",
          presentacion,
          presentacionPallet:
            d?.recipe?.name ||
            d?.recipe?.nombre ||
            d?.receta?.nombre ||
            d?.recipeName ||
            d?.recipe_name ||
            presentacionPallet,
          marca:
            d?.marca ||
            d?.recipe?.outputProduct?.brand?.name ||
            d?.recipe?.output_product?.brand?.name ||
            marca,
          calibre,
          variedad: getVariedad(d?.proceso || d) || variedad,
          productor: getProductorName(d.proceso || d),
          lote: getLoteName(d.proceso || d),
          loteEmpaque: getLoteEmpaque(d.proceso || d),
          cajas: resolveDetalleCajas(d),
          kg: getProductionVisibleWeight({
            ...d,
            totalCajas: resolveDetalleCajas(d),
            _palletTotalCajas: toInt(p.totalCajas),
            _isVirtualDetail: true,
            pesoBasculaKg: p?.pesoBasculaKg ?? p?.peso_bascula_kg,
            peso_bascula_kg: p?.pesoBasculaKg ?? p?.peso_bascula_kg,
            pesoNetoKg: d?.pesoNetoKg ?? d?.peso_neto_kg,
            peso_neto_kg: d?.pesoNetoKg ?? d?.peso_neto_kg,
          }),
          enCuartoFrio,
          isCola,
          isOnePallet: !isCola && i === 0,
        }));
      }

      const row = {
        fecha: (p.fechaProduccion || p.fecha || "").split("T")[0] || "—",
        presentacion,
        presentacionPallet,
        marca,
        calibre,
        variedad,
        productor: getProductorName(p),
        lote: getLoteName(p),
        loteEmpaque: getLoteEmpaque(p),
        cajas: toInt(p.totalCajas),
        kg: getProductionVisibleWeight(p),
        enCuartoFrio,
        isCola,
        isOnePallet: !isCola,
      };

      return includeAllDates || inRange(row.fecha, from, to) ? [row] : [];
    });

  const groupProduccion = (rows) =>
    groupBy(
      rows,
      (r) =>
        `${r.fecha}__${r.presentacion}__${r.presentacionPallet}__${r.marca}__${r.calibre}__${r.variedad}__${r.productor}__${r.lote}__${r.loteEmpaque}`,
      {
        init: (r) => ({
          fecha: r.fecha || "—",
          presentacion: r.presentacion,
          presentacionPallet: r.presentacionPallet || "—",
          marca: r.marca,
          calibre: r.calibre,
          variedad: r.variedad,
          productor: r.productor,
          lote: r.lote,
          loteEmpaque: r.loteEmpaque,
          pallets: 0,
          cajas: 0,
          colas: 0,
          kg: 0,
        }),
        reduce: (acc, r) => {
          if (r.isCola) {
            acc.colas += r.cajas;
          } else {
            if (r.isOnePallet) acc.pallets += 1;
            acc.cajas += r.cajas;
          }
          acc.kg += toNum(r.kg);
        },
      },
    )
      .filter((r) => r.cajas > 0 || r.colas > 0)
      .sort(
        (a, b) =>
          compareDateDesc(a, b) || b.cajas - a.cajas || b.colas - a.colas,
      );

  const produccionDetalle = buildProduccionDetalle(produccionesData || []);
  const produccionRows = groupProduccion(produccionDetalle);
  // Indicadores de producción alineados 1:1 con la tabla agrupada mostrada en el PDF.
  totalProdCajas = produccionRows.reduce((s, r) => s + (r.cajas || 0), 0);
  totalProdPallets = produccionRows.reduce((s, r) => s + (r.pallets || 0), 0);
  totalProdColas = produccionRows.reduce((s, r) => s + (r.colas || 0), 0);
  totalProdCajasIndicador = totalProdCajas + totalProdColas;
  totalProdKg = produccionRows.reduce((s, r) => s + toNum(r.kg), 0);
  // Cuarto frío del cierre:
  // - Si el corte es hoy, usar dataset en vivo para empatar 1:1 con la vista de Producción.
  // - Si es una fecha histórica, usar snapshot as_of_date.
  const useLiveColdRoomSnapshot = asOfDate === todayISO();
  const cuartoFrioSource = useLiveColdRoomSnapshot
    ? produccionesData || []
    : produccionesHistData || [];

  const cuartoFrioDetalle = buildProduccionDetalle(
    cuartoFrioSource.filter((p) => {
      const isNotShipped =
        String(p?.status || "").toLowerCase() !== "embarcado";
      const inColdRoom =
        isTrueLike(p.enCuartoFrio) ||
        isTrueLike(p.en_cuarto_frio) ||
        isTrueLike(p.enCuartoFrioHistorico) ||
        isTrueLike(p.en_cuarto_frio_historico);

      return isNotShipped && inColdRoom;
    }),
    true,
    { strictCola: true },
  );
  const cuartoFrioRows = groupProduccion(cuartoFrioDetalle);
  const totalCuartoFrioCajas = cuartoFrioRows.reduce(
    (a, p) => a + toInt(p.cajas),
    0,
  );
  const totalCuartoFrioPallets = cuartoFrioRows.reduce(
    (a, p) => a + (p.pallets || 0),
    0,
  );

  // Rezaga agrupada por tipoCarga + productor + variedad + lote + subtipo (sin folio)
  const buildRezagaRows = (items) => {
    const detalle = items.map((r) => ({
      fecha: toIsoDay(r?.fecha ?? r?.createdAt) || "",
      tipoCarga: getTipoCarga(r),
      productor: getProductorName(r),
      variedad: getVariedad(r),
      lote: getLoteName(r),
      loteEmpaque: getLoteEmpaque(r),
      subtipo: getSubtipoRezaga(r),
      kg: getRezagaKg(r),
    }));

    return groupBy(
      detalle,
      (r) =>
        `${r.fecha}__${r.tipoCarga}__${r.productor}__${r.variedad}__${r.lote}__${r.loteEmpaque}__${r.subtipo}`,
      {
        init: (r) => ({
          fecha: r.fecha || "—",
          tipoCarga: r.tipoCarga,
          productor: r.productor,
          variedad: r.variedad,
          lote: r.lote,
          loteEmpaque: r.loteEmpaque,
          subtipo: r.subtipo,
          kg: 0,
        }),
        reduce: (acc, r) => {
          acc.kg += r.kg;
        },
      },
    ).sort((a, b) => compareDateDesc(a, b) || b.kg - a.kg);
  };

  const rezagaLavadoRows = buildRezagaRows(rezagaRango.filter(isRezagaLavado));
  const rezagaProduccionRows = buildRezagaRows(
    rezagaRango.filter(isRezagaProduccion),
  );

  // Embarques agrupados por presentación, marca, calibre, variedad
  const resolveEmbarqueVariedad = ({ sub, detalle, produccion }) =>
    getVariedadValue(sub) ||
    getVariedadValue(sub?.proceso) ||
    getVariedadValue(detalle) ||
    getVariedadValue(produccion) ||
    "—";

  const embarquesDetalle = embarquesRango.flatMap((e) => {
    const detalles = Array.isArray(e.detalles) ? e.detalles : [];

    return detalles.flatMap((d) => {
      const prod = d.produccion || {};
      const baseFecha = (e.fechaEmbarque || e.fecha || "").split("T")[0] || "—";
      const presentacion =
        prod.presentacion ||
        prod?.recipe?.outputProduct?.name ||
        prod.tipoEmpaque ||
        "—";
      const presentacionPallet =
        prod?.recipe?.name ||
        prod?.recipe?.nombre ||
        prod?.receta?.nombre ||
        prod?.recipeName ||
        prod?.recipe_name ||
        "—";
      const marca =
        prod.marca || prod?.recipe?.outputProduct?.brand?.name || "—";

      const subDetalles = Array.isArray(prod.detalles) ? prod.detalles : [];
      if (subDetalles.length > 0) {
        const subRows = subDetalles
          .filter(
            (sub) =>
              matchesSelectedProducer(sub) && matchesSelectedVariedad(sub),
          )
          .map((sub) => ({
            fecha: baseFecha,
            manifiesto: e.manifiesto || "—",
            presentacion: sub.presentacion || presentacion,
            presentacionPallet:
              sub?.recipe?.name ||
              sub?.recipe?.nombre ||
              sub?.receta?.nombre ||
              sub?.recipeName ||
              sub?.recipe_name ||
              presentacionPallet,
            marca: sub.marca || marca,
            calibre: sub.calibre || prod.calibre || "—",
            variedad: resolveEmbarqueVariedad({
              sub,
              detalle: d,
              produccion: prod,
            }),
            cajas: resolveDetalleCajas(sub),
            pallets: 0,
          }))
          .filter((row) => row.cajas > 0);

        if (subRows.length > 0) {
          subRows[0].pallets = 1;
          return subRows;
        }
      }

      if (
        !matchesSelectedProducer({ detalles: [d] }) ||
        !matchesSelectedVariedad({ detalles: [d] })
      ) {
        return [];
      }

      return [
        {
          fecha: baseFecha,
          manifiesto: e.manifiesto || "—",
          presentacion,
          presentacionPallet,
          marca,
          calibre: prod.calibre || "—",
          variedad: resolveEmbarqueVariedad({ detalle: d, produccion: prod }),
          cajas: toInt(d.cajas ?? prod.totalCajas ?? 0),
          pallets: 1,
        },
      ];
    });
  });
  const embarquesRows = groupBy(
    embarquesDetalle,
    (r) =>
      `${r.fecha}__${r.manifiesto}__${r.presentacion}__${r.presentacionPallet}__${r.marca}__${r.calibre}__${r.variedad}`,
    {
      init: (r) => ({
        fecha: r.fecha || "—",
        manifiesto: r.manifiesto,
        presentacion: r.presentacion,
        presentacionPallet: r.presentacionPallet || "—",
        marca: r.marca,
        calibre: r.calibre,
        variedad: r.variedad,
        pallets: 0,
        cajas: 0,
      }),
      reduce: (acc, r) => {
        acc.pallets += r.pallets;
        acc.cajas += r.cajas;
      },
    },
  ).sort((a, b) => compareDateDesc(a, b) || b.cajas - a.cajas);

  // Totales alineados con la tabla (detalle ya filtrado por productor)
  totalEmbPallets = embarquesRows.reduce((s, r) => s + (r.pallets || 0), 0);
  totalEmbCajas = embarquesRows.reduce((s, r) => s + (r.cajas || 0), 0);
  manifiestos = Array.from(
    new Set(
      embarquesRows
        .map((row) => row?.manifiesto)
        .filter((value) => value && value !== "—"),
    ),
  );

  // Breakdown por tipo de carga (recepciones + rezaga + venta rezaga)
  const tipoCargaMap = {};
  const ensureTc = (tc) => {
    if (!tipoCargaMap[tc])
      tipoCargaMap[tc] = {
        tipoCarga: tc,
        recibido: 0,
        rezaga: 0,
        ventaRezaga: 0,
      };
  };
  recepcionesRango.forEach((r) => {
    const tc = getTipoCarga(r);
    ensureTc(tc);
    tipoCargaMap[tc].recibido += getPesoEfectivo(r);
  });
  rezagaRango.forEach((r) => {
    const tc = getTipoCarga(r);
    ensureTc(tc);
    tipoCargaMap[tc].rezaga += getRezagaKg(r);
  });
  ventasRezagaRango.forEach((v) => {
    (v.detalles || []).forEach((d) => {
      const tc = getTipoCarga(d.rezaga || {});
      ensureTc(tc);
      tipoCargaMap[tc].ventaRezaga += toNum(d.pesoKg);
    });
  });
  const tipoCargaRows = Object.values(tipoCargaMap).sort(
    (a, b) => b.recibido - a.recibido,
  );

  // Venta de rezaga: cantidad por tipoCarga + productor + variedad (sin importes)
  const ventaRezagaAgg = {};
  ventasRezagaRango.forEach((v) => {
    const fechaVenta =
      toIsoDay(v?.fechaVenta ?? v?.fecha ?? v?.createdAt) || "";
    const detalles = Array.isArray(v.detalles) ? v.detalles : [];
    if (detalles.length === 0) return;
    detalles.forEach((d) => {
      const rez = d.rezaga || {};
      const tipoCarga = getTipoCarga(rez);
      const productor = getProductorName(rez);
      const variedad = getVariedad(rez);
      const loteEmpaque = getLoteEmpaque(rez);
      const key = `${fechaVenta}__${tipoCarga}__${productor}__${variedad}__${loteEmpaque}`;
      if (!ventaRezagaAgg[key]) {
        ventaRezagaAgg[key] = {
          fecha: fechaVenta || "—",
          tipoCarga,
          productor,
          variedad,
          loteEmpaque,
          kg: 0,
        };
      }
      ventaRezagaAgg[key].kg += toNum(d.pesoKg);
    });
  });
  const ventaRezagaRows = Object.values(ventaRezagaAgg).sort(
    (a, b) => compareDateDesc(a, b) || b.kg - a.kg,
  );

  // Salidas de rezaga: detalle por folio (para tabla en PDF)
  const TIPO_SALIDA_LABEL = {
    venta: "Venta",
    regalia: "Regalía",
    desecho: "Desecho",
  };

  const salidasRezagaAgg = {};
  ventasRezagaRango.forEach((v) => {
    const fechaSalida =
      toIsoDay(v?.fechaVenta ?? v?.fecha ?? v?.createdAt) || "";
    const detalles = Array.isArray(v.detalles) ? v.detalles : [];
    const folio = v.folioVenta || v.folio || "—";
    const tipoSalida = TIPO_SALIDA_LABEL[v.tipoSalida] || v.tipoSalida || "—";

    if (detalles.length === 0) {
      const key = `${fechaSalida}__${folio}__${tipoSalida}__—__—__—__—`;
      if (!salidasRezagaAgg[key]) {
        salidasRezagaAgg[key] = {
          fecha: fechaSalida || "—",
          folio,
          tipoSalida,
          productor: "—",
          variedad: "—",
          lote: "—",
          loteEmpaque: "—",
          kg: 0,
        };
      }
      salidasRezagaAgg[key].kg += toNum(v.totalPesoKg);
      return;
    }

    detalles.forEach((d) => {
      const rez = d.rezaga || {};
      const productor = getProductorName(rez);
      const variedad = getVariedad(rez);
      const lote = getLoteName(rez);
      const loteEmpaque = getLoteEmpaque(rez);
      const key = `${fechaSalida}__${folio}__${tipoSalida}__${productor}__${variedad}__${lote}__${loteEmpaque}`;
      if (!salidasRezagaAgg[key]) {
        salidasRezagaAgg[key] = {
          fecha: fechaSalida || "—",
          folio,
          tipoSalida,
          productor,
          variedad,
          lote,
          loteEmpaque,
          kg: 0,
        };
      }
      salidasRezagaAgg[key].kg += toNum(d.pesoKg);
    });
  });

  const salidasRezagaDetalle = Object.values(salidasRezagaAgg).sort(
    (a, b) =>
      compareDateDesc(a, b) ||
      a.folio.localeCompare(b.folio) ||
      a.productor.localeCompare(b.productor),
  );

  const getLoteCalidad = (m) => {
    const loteNombre = m?.recepcion?.lote?.nombre;
    if (loteNombre) return String(loteNombre);

    const loteEmpaque =
      m?.recepcion?.loteProductoTerminado ||
      m?.recepcion?.lote_producto_terminado ||
      m?.recepcion?.loteEmpaque ||
      m?.recepcion?.lote_empaque;

    if (loteEmpaque) return String(loteEmpaque);

    const loteCampo = m?.recepcion?.lote?.nombre;

    return loteCampo ? String(loteCampo) : "—";
  };

  // Calidad: por muestras (en piezas)
  const calidadMuestras = calidadRango
    .flatMap((c) =>
      (c.muestras || []).map((m) => ({
        fecha: (c.fechaEvaluacion || c.fecha || "").split("T")[0] || "—",
        folio: c.folioEvaluacion || "—",
        productor: m?.recepcion?.productor
          ? fmtProductor(m.recepcion.productor)
          : "—",
        variedad:
          m?.variedad_nombre ||
          m?.variedadNombre ||
          m?.variedad_nombre ||
          m?.variedad?.nombre ||
          m?.variedadNombre ||
          m?.variedad_nombre ||
          m?.recepcion?.variedad_nombre ||
          m?.recepcion?.variedad?.nombre ||
          m?.recepcion?.variedadNombre ||
          m?.recepcion?.variedad_nombre ||
          m?.recepcion?.etapa?.variedad?.nombre ||
          m?.recepcion?.salidaCampo?.variedad?.nombre ||
          "—",
        lote: getLoteCalidad(m),
        muestra: toInt(m.muestra),
        conteo: toInt(m.conteo),
        cumple: toInt(m.cumple),
        noCumple: toInt(m.noCumple),
        porcentaje:
          m.porcentajeCumple !== null && m.porcentajeCumple !== undefined
            ? toNum(m.porcentajeCumple)
            : null,
        noCumplePct:
          m?.porcentaje_no_cumple !== null &&
          m?.porcentaje_no_cumple !== undefined
            ? toNum(m.porcentaje_no_cumple)
            : m.porcentajeCumple !== null && m.porcentajeCumple !== undefined
              ? Math.max(0, 100 - toNum(m.porcentajeCumple))
              : toInt(m.muestra) > 0
                ? (toInt(m.noCumple) / toInt(m.muestra)) * 100
                : null,
      })),
    )
    .sort((a, b) => compareDateDesc(a, b) || a.folio.localeCompare(b.folio));

  const reportData = {
    showLavadoPipeline: tieneHidrotermico,
    asOfDate,
    // Recepciones
    recepciones: recepcionesRango,
    recepcionesRows,
    totalRecepKg,
    totalRecepKgEfectivo,
    totalRecepUds,
    tipoCargaRows,
    // Salidas pendientes de descarga (en planta, sin recepción registrada)
    salidasPendienteDescarga,
    // Proceso / pipeline
    procesoStatus,
    pipelineCounts,
    pipelineKg,
    pipelineRows,
    pipelineReposoListo,
    totalLavadoKg,
    totalLavadoHistoricoKg,
    totalLavadoIngresadoKg: totalLavadoHistoricoKg,
    pendientesLavado: lavadoPendientes.length,
    pendientesLavadoKg,
    pendientesLavadoCajas: pendientesLavadoInfo.cajas,
    pendientesLavadoTipoInfo: pendientesLavadoInfo.tipoCargaLabel,
    pipelineStageInfo,
    lavadoHistoricoRows,
    pisoRows,
    totalPisoPendienteFolios,
    totalPisoPendienteCajas,
    pisoCantidadResumen,
    totalPisoPendienteKg,
    // Producción
    totalProcesadoKg,
    totalProcesadoCajas,
    totalProdPallets,
    totalProdCajas,
    totalProdColas,
    totalProdCajasIndicador,
    totalProdKg,
    produccionRows,
    cuartoFrioRows,
    totalCuartoFrioCajas,
    totalCuartoFrioPallets,
    // Embarques
    embarques: embarquesRango,
    totalEmbPallets,
    totalEmbCajas,
    manifiestos,
    embarquesRows,
    // Rezaga
    totalRezagaKg,
    totalRezagaLavadoKg,
    totalRezagaProduccionKg,
    totalRezagaIndicadorKg,
    totalVentaRezagaKg,
    rezagaAlmacenPendienteKg,
    rezagaLavadoRows,
    rezagaProduccionRows,
    ventaRezagaRows,
    salidasRezagaDetalle,
    // Calidad
    isCultivoElote,
    totalMuestreos,
    totalMuestras,
    promedioCalidad,
    calidad: calidadRango,
    calidadMuestras,
  };

  const blob = await pdf(
    <CierreEmpaquePDF
      label={label}
      from={from}
      to={to}
      temporada={temporada}
      empaque={empaque}
      empresaLogoUrl={empresaLogoUrl}
      sentinelLogoUrl={sentinelLogoUrl}
      generatedAt={new Date()}
      reportTitle={reportTitle}
      metaProducerName={metaProducerName}
      metaVarietyName={metaVarietyName}
      data={reportData}
    />,
  ).toBlob();

  const url = URL.createObjectURL(blob);
  const safePrefix = (filePrefix || "cierre-empaque")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const safeLabel = (label || "cierre")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const fileName = `${safePrefix || "cierre-empaque"}_${safeLabel || from}_${to}.pdf`;

  return { url, blob, fileName };
};

/**
 * Genera PDF de kardex por productor con formato visual del reporte diario.
 */
export const generateKardexEmpaqueReport = async ({
  from,
  to,
  label,
  temporada,
  empaque,
  producer,
  variety = null,
  empresaLogoUrl = null,
  sentinelLogoUrl = null,
}) => {
  if (!temporada?.id) {
    throw new Error("Selecciona una temporada para generar el kardex");
  }
  if (!producer?.id) {
    throw new Error("Selecciona un productor para generar el kardex");
  }

  const producerName =
    `${producer?.nombre || ""} ${producer?.apellido || ""}`.trim();

  return generateCierreEmpaqueReport({
    from,
    to,
    label,
    temporada,
    empaque,
    producerId: producer.id,
    varietyId: variety?.id || null,
    empresaLogoUrl,
    sentinelLogoUrl,
    reportTitle: "Kardex · Empaque",
    metaProducerName: producerName || "—",
    metaVarietyName: variety?.nombre || null,
    filePrefix: "kardex-empaque",
  });
};

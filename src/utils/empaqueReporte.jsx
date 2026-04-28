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
import { fetchAPI } from "../services/api";

export const REPORT_CONTEXT_HEADERS = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "reportes",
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
  return String(val).split("T")[0];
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
    <div className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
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
  empresaLogoUrl = null,
}) => {
  if (!temporada?.id) {
    throw new Error("Selecciona una temporada para generar el cierre");
  }

  const params = new URLSearchParams({
    temporada_id: String(temporada.id),
  });
  if (empaque?.id) {
    params.append("entity_id", String(empaque.id));
  }
  const query = params.toString();

  const listGet = async (path) => {
    const response = await fetchAPI(`${path}?${query}`, {
      headers: REPORT_CONTEXT_HEADERS,
    });
    return response?.data || [];
  };

  const [
    recepcionesData,
    procesosData,
    produccionesData,
    embarquesData,
    rezagasData,
    ventasRezagaData,
    calidadData,
    lavadoPipelineData,
    lavadoPendientesData,
  ] = await Promise.all([
    listGet("/splendidfarms/operacion-agricola/empaque/recepciones"),
    listGet("/splendidfarms/operacion-agricola/empaque/proceso"),
    listGet("/splendidfarms/operacion-agricola/empaque/produccion"),
    listGet("/splendidfarms/operacion-agricola/empaque/embarques"),
    listGet("/splendidfarms/operacion-agricola/empaque/rezaga"),
    listGet("/splendidfarms/operacion-agricola/empaque/venta-rezaga"),
    listGet("/splendidfarms/operacion-agricola/empaque/calidad"),
    fetchAPI(
      `/splendidfarms/operacion-agricola/empaque/lavado/pipeline?${query}`,
      {
        headers: REPORT_CONTEXT_HEADERS,
      },
    ),
    listGet("/splendidfarms/operacion-agricola/empaque/lavado/pendientes"),
  ]);

  const filterByRange = (items, dateKeys) =>
    (items || []).filter((item) =>
      dateKeys.some((k) => inRange(item?.[k], from, to)),
    );

  const recepcionesRango = filterByRange(recepcionesData, [
    "fechaRecepcion",
    "fecha",
    "createdAt",
  ]);
  const procesosRango = filterByRange(procesosData, [
    "fechaProceso",
    "fecha",
    "createdAt",
  ]);
  const produccionRango = filterByRange(produccionesData, [
    "fechaProduccion",
    "fecha",
    "createdAt",
  ]);
  const embarquesRango = filterByRange(embarquesData, [
    "fechaEmbarque",
    "fecha",
    "createdAt",
  ]);
  const rezagaRango = filterByRange(rezagasData, ["fecha", "createdAt"]);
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

  const totalRecepKg = recepcionesRango.reduce(
    (a, r) => a + toNum(r.pesoRecibidoKg),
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

  // Helpers para extraer productor / variedad / lote de manera consistente
  const fmtProductor = (productor) =>
    productor
      ? `${productor.nombre || ""} ${productor.apellido || ""}`.trim() || "—"
      : "—";
  const getProductorName = (obj) =>
    fmtProductor(obj?.productor || obj?.proceso?.productor);
  const getLoteName = (obj) => {
    const lote = obj?.lote || obj?.proceso?.lote;
    return lote?.numeroLote || lote?.nombre || "—";
  };
  const getVariedad = (obj) =>
    obj?.variedad?.nombre ||
    obj?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
    obj?.proceso?.etapa?.variedad?.nombre ||
    obj?.recepcion?.salidaCampo?.variedad?.nombre ||
    obj?.etapa?.variedad?.nombre ||
    obj?.salidaCampo?.variedad?.nombre ||
    "—";

  const procesoKg = (p) => {
    if (p?.modoKilos) {
      return toNum(p.pesoDisponibleKg ?? p.pesoEntradaKg);
    }
    const pesoEst = toNum(p?.tipoCarga?.pesoEstimadoKg);
    const cant = toInt(p?.cantidadDisponible ?? p?.cantidadEntrada);
    return cant * pesoEst;
  };

  const totalProdKg = produccionRango.reduce(
    (a, p) => a + toNum(p.pesoNetoKg),
    0,
  );
  const totalProdCajas = produccionRango.reduce(
    (a, p) => a + toInt(p.totalCajas),
    0,
  );
  const totalProdPallets = produccionRango.length;

  const totalEmbPallets = embarquesRango.reduce(
    (a, e) => a + toInt(e.totalPallets),
    0,
  );
  const totalEmbCajas = embarquesRango.reduce(
    (a, e) => a + toInt(e.totalCajas),
    0,
  );
  const manifiestos = embarquesRango.filter((e) => e.manifiesto);

  const totalRezagaKg = rezagaRango.reduce(
    (a, r) => a + toNum(r.cantidadKg),
    0,
  );

  const totalVentaRezagaKg = ventasRezagaRango.reduce(
    (a, v) => a + toNum(v.totalPesoKg),
    0,
  );
  const rezagaAlmacenPendienteKg = Math.max(
    totalRezagaKg - totalVentaRezagaKg,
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

  const pipeline = lavadoPipelineData?.data || {};
  const lavadoPendientes = lavadoPendientesData || [];

  const pipelineBuckets = [
    "lavando",
    "lavado",
    "hidrotermico",
    "enfriando",
    "listoProduccion",
  ];
  const pipelineKg = pipelineBuckets.reduce((acc, k) => {
    const arr = Array.isArray(pipeline[k]) ? pipeline[k] : [];
    acc[k] = arr.reduce((a, p) => a + procesoKg(p), 0);
    return acc;
  }, {});
  const pipelineCounts = pipelineBuckets.reduce((acc, k) => {
    acc[k] = Array.isArray(pipeline[k]) ? pipeline[k].length : 0;
    return acc;
  }, {});

  // Total lavado: incluye fruta ya lavada esperando producción (lavado, hidrotérmico,
  // enfriando, listo producción) + lo que aún se está lavando.
  const totalLavadoKg =
    pipelineKg.lavando +
    pipelineKg.lavado +
    pipelineKg.hidrotermico +
    pipelineKg.enfriando +
    pipelineKg.listoProduccion;
  const listoProduccionKg = pipelineKg.listoProduccion;

  // Detalle del pipeline por folio (productor / variedad / lote / kg)
  const statusLabels = {
    lavando: "Lavando",
    lavado: "Lavado",
    hidrotermico: "Hidrotérmico",
    enfriando: "Enfriando",
    listoProduccion: "Listo Producción",
  };
  const pipelineRows = pipelineBuckets.flatMap((st) =>
    (Array.isArray(pipeline[st]) ? pipeline[st] : []).map((p) => ({
      folio: p.folioProceso || "—",
      etapa: statusLabels[st] || st,
      productor: getProductorName(p),
      variedad: getVariedad(p),
      lote: getLoteName(p),
      kg: procesoKg(p),
    })),
  );

  // Recepciones detallado
  const recepcionesRows = recepcionesRango.map((r) => ({
    folio: r.folioRecepcion || "—",
    fecha: (r.fechaRecepcion || r.fecha || "").split("T")[0] || "—",
    productor: getProductorName(r),
    variedad: getVariedad(r),
    lote: getLoteName(r),
    cantidad: toInt(r.cantidadRecibida),
    pesoBascula: toNum(r.pesoBascula),
    pesoRecibido: toNum(r.pesoRecibidoKg),
    estado: r.status || "—",
  }));

  // Producción detallado
  const produccionRows = produccionRango.map((p) => ({
    fecha: (p.fechaProduccion || p.fecha || "").split("T")[0] || "—",
    folio: p.folioProduccion || "—",
    presentacion:
      p?.recipe?.outputProduct?.name || p.tipoEmpaque || p.presentacion || "—",
    marca: p?.recipe?.outputProduct?.brand?.name || p.marca || "—",
    calibre: p.calibre || "—",
    variedad:
      p?.variedad?.nombre ||
      p?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
      "—",
    productor: getProductorName(p),
    lote: getLoteName(p),
    cajas: toInt(p.totalCajas),
    tipo: p.isCola ? "Cola" : p.isMixto ? "Mixto" : "Normal",
    enCuartoFrio: !!p.enCuartoFrio,
    isCola: !!p.isCola,
  }));

  const cuartoFrioRows = produccionRows.filter((p) => p.enCuartoFrio);
  const totalCuartoFrioCajas = cuartoFrioRows.reduce(
    (a, p) => a + toInt(p.cajas),
    0,
  );
  const totalCuartoFrioPallets = cuartoFrioRows.length;

  // Rezaga detallado (sin importes)
  const rezagaRows = rezagaRango.map((r) => ({
    fecha: (r.fecha || r.createdAt || "").split("T")[0] || "—",
    folio: r.folioRezaga || "—",
    productor: getProductorName(r),
    variedad: getVariedad(r),
    lote: getLoteName(r),
    subtipo: r.subtipoRezaga || r.tipoRezaga || "—",
    kg: toNum(r.cantidadKg),
  }));

  // Venta de rezaga: solo cantidad por productor + variedad (sin importes)
  const ventaRezagaAgg = {};
  ventasRezagaRango.forEach((v) => {
    const detalles = Array.isArray(v.detalles) ? v.detalles : [];
    if (detalles.length === 0) return;
    detalles.forEach((d) => {
      const rez = d.rezaga || {};
      const productor = getProductorName(rez);
      const variedad = getVariedad(rez);
      const key = `${productor}__${variedad}`;
      if (!ventaRezagaAgg[key]) {
        ventaRezagaAgg[key] = { productor, variedad, kg: 0 };
      }
      ventaRezagaAgg[key].kg += toNum(d.pesoKg);
    });
  });
  const ventaRezagaRows = Object.values(ventaRezagaAgg).sort(
    (a, b) => b.kg - a.kg,
  );

  // Calidad: por muestras (en piezas)
  const calidadMuestras = calidadRango.flatMap((c) =>
    (c.muestras || []).map((m) => ({
      fecha: (c.fechaEvaluacion || c.fecha || "").split("T")[0] || "—",
      folio: c.folioEvaluacion || "—",
      productor: m?.recepcion?.productor
        ? fmtProductor(m.recepcion.productor)
        : "—",
      variedad:
        m?.recepcion?.etapa?.variedad?.nombre ||
        m?.recepcion?.salidaCampo?.variedad?.nombre ||
        "—",
      lote: m?.recepcion?.lote?.numeroLote || m?.recepcion?.lote?.nombre || "—",
      muestra: toInt(m.muestra),
      conteo: toInt(m.conteo),
      cumple: toInt(m.cumple),
      noCumple: toInt(m.noCumple),
      porcentaje:
        m.porcentajeCumple !== null && m.porcentajeCumple !== undefined
          ? toNum(m.porcentajeCumple)
          : null,
    })),
  );

  const reportData = {
    // Recepciones
    recepciones: recepcionesRango,
    recepcionesRows,
    totalRecepKg,
    totalRecepUds,
    // Proceso / pipeline
    procesoStatus,
    pipelineCounts,
    pipelineKg,
    pipelineRows,
    totalLavadoKg,
    listoProduccionKg,
    pendientesLavado: lavadoPendientes.length,
    // Producción
    totalProdPallets,
    totalProdCajas,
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
    // Rezaga
    totalRezagaKg,
    totalVentaRezagaKg,
    rezagaAlmacenPendienteKg,
    rezagaRows,
    ventaRezagaRows,
    // Calidad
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
      generatedAt={new Date()}
      data={reportData}
    />,
  ).toBlob();

  const url = URL.createObjectURL(blob);
  const safeLabel = (label || "cierre")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const fileName = `cierre-empaque_${safeLabel || from}_${to}.pdf`;

  return { url, blob, fileName };
};

/**
 * Utilidades compartidas para reportes del módulo Empaque.
 *
 * - CierreEmpaqueModal: modal con selector de fecha (hoy / fecha / rango)
 * - generateCierreEmpaqueReport: consulta los endpoints de empaque y abre
 *   una ventana imprimible con el cierre consolidado.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Download } from "lucide-react";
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
 * Genera el HTML imprimible consolidado del cierre del día y abre la ventana.
 * Returns true en éxito, lanza error si falla.
 */
export const generateCierreEmpaqueReport = async ({
  from,
  to,
  label,
  temporada,
  empaque,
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
  const totalVentaRezagaMonto = ventasRezagaRango.reduce(
    (a, v) => a + toNum(v.montoTotal),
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
  const lavadoStages = [
    { key: "lavando", label: "Lavando" },
    { key: "lavado", label: "Lavado" },
    { key: "hidrotermico", label: "Hidrotérmico" },
    { key: "enfriando", label: "Enfriando" },
    { key: "listoProduccion", label: "Listo para Producción" },
  ];

  const stageRows = lavadoStages
    .map(
      (s) => `<tr>
        <td>${escapeHtml(s.label)}</td>
        <td class="num">${Array.isArray(pipeline[s.key]) ? pipeline[s.key].length : 0}</td>
      </tr>`,
    )
    .join("");

  const recepcionRows = recepcionesRango
    .slice(0, 80)
    .map((r) => {
      const productor = r.productor
        ? `${r.productor.nombre || ""} ${r.productor.apellido || ""}`.trim()
        : "—";
      return `<tr>
        <td>${escapeHtml(r.folioRecepcion || "—")}</td>
        <td>${escapeHtml(productor || "—")}</td>
        <td>${escapeHtml(toIsoDay(r.fechaRecepcion || r.fecha || ""))}</td>
        <td class="num">${toInt(r.cantidadRecibida)}</td>
        <td class="num">${toNum(r.pesoRecibidoKg).toLocaleString("es-MX", { minimumFractionDigits: 1 })}</td>
        <td>${escapeHtml(r.status || "—")}</td>
      </tr>`;
    })
    .join("");

  const manifiestoRows = manifiestos
    .slice(0, 80)
    .map(
      (e) => `<tr>
        <td>${escapeHtml(e.folioEmbarque || "—")}</td>
        <td>${escapeHtml(e.manifiesto || "—")}</td>
        <td>${escapeHtml(toIsoDay(e.fechaEmbarque || e.fecha || ""))}</td>
        <td class="num">${toInt(e.totalPallets)}</td>
        <td class="num">${toInt(e.totalCajas)}</td>
      </tr>`,
    )
    .join("");

  const calidadRows = calidadRango
    .slice(0, 80)
    .map(
      (c) => `<tr>
        <td>${escapeHtml(c.folioEvaluacion || "—")}</td>
        <td>${escapeHtml(c.tipoEvaluacion || "—")}</td>
        <td>${escapeHtml(toIsoDay(c.fechaEvaluacion || c.fecha || ""))}</td>
        <td class="num">${(c.muestras || []).length || 0}</td>
        <td class="num">${c.porcentajeCumple !== null && c.porcentajeCumple !== undefined ? `${toNum(c.porcentajeCumple).toFixed(1)}%` : "—"}</td>
      </tr>`,
    )
    .join("");

  const procesoStatusRows = Object.entries(procesoStatus)
    .map(
      ([key, val]) =>
        `<tr><td>${escapeHtml(key)}</td><td class="num">${val}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Reporte cierre empaque</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; margin: 24px; }
    h1 { margin: 0 0 4px; font-size: 24px; }
    h2 { margin: 26px 0 10px; font-size: 16px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
    .muted { color: #6b7280; font-size: 12px; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
    .card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px; }
    .card .k { font-size: 11px; color: #6b7280; text-transform: uppercase; }
    .card .v { font-size: 18px; font-weight: 700; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #e5e7eb; padding: 6px 8px; font-size: 12px; text-align: left; }
    th { background: #f9fafb; font-weight: 700; }
    .num { text-align: right; }
    @media print {
      body { margin: 12px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <h1>Cierre de Empaque</h1>
  <div class="muted">${escapeHtml(label)} · Temporada: ${escapeHtml(temporada?.nombre || "—")} · Planta: ${escapeHtml(empaque?.name || "—")}</div>

  <div class="grid">
    <div class="card"><div class="k">Recepciones</div><div class="v">${recepcionesRango.length}</div></div>
    <div class="card"><div class="k">Peso recibido</div><div class="v">${totalRecepKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</div></div>
    <div class="card"><div class="k">Producción</div><div class="v">${totalProdPallets} pallets</div></div>
    <div class="card"><div class="k">Embarcado</div><div class="v">${totalEmbPallets} pallets</div></div>
  </div>

  <h2>Recepciones</h2>
  <p class="muted">Unidades: ${totalRecepUds.toLocaleString("es-MX")} · Peso: ${totalRecepKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>
  <table>
    <thead><tr><th>Folio</th><th>Productor</th><th>Fecha</th><th class="num">Cantidad</th><th class="num">Peso (kg)</th><th>Estado</th></tr></thead>
    <tbody>${recepcionRows || '<tr><td colspan="6">Sin registros en el rango</td></tr>'}</tbody>
  </table>

  <h2>Estado de Fruta y Lavado</h2>
  <p class="muted">Resumen por etapa del proceso y snapshot del pipeline de lavado.</p>
  <table>
    <thead><tr><th>Etapa proceso</th><th class="num">Folios</th></tr></thead>
    <tbody>${procesoStatusRows || '<tr><td colspan="2">Sin registros en el rango</td></tr>'}</tbody>
  </table>
  <table>
    <thead><tr><th>Pipeline lavado</th><th class="num">Folios</th></tr></thead>
    <tbody>
      ${stageRows}
      <tr><td>Pendientes de lavado</td><td class="num">${lavadoPendientes.length}</td></tr>
    </tbody>
  </table>

  <h2>Producción</h2>
  <p class="muted">Pallets: ${totalProdPallets} · Cajas: ${totalProdCajas.toLocaleString("es-MX")} · Peso neto: ${totalProdKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>

  <h2>Embarques y Manifiestos</h2>
  <p class="muted">Embarques: ${embarquesRango.length} · Pallets: ${totalEmbPallets} · Cajas: ${totalEmbCajas} · Manifiestos: ${manifiestos.length}</p>
  <table>
    <thead><tr><th>Folio embarque</th><th>Manifiesto</th><th>Fecha</th><th class="num">Pallets</th><th class="num">Cajas</th></tr></thead>
    <tbody>${manifiestoRows || '<tr><td colspan="5">Sin manifiestos en el rango</td></tr>'}</tbody>
  </table>

  <h2>Rezaga</h2>
  <p class="muted">Generada: ${totalRezagaKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>

  <h2>Venta de Rezaga</h2>
  <p class="muted">Salió: ${totalVentaRezagaKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg · Monto: $${totalVentaRezagaMonto.toLocaleString("es-MX", { minimumFractionDigits: 2 })} · En almacén pendiente: ${rezagaAlmacenPendienteKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg</p>

  <h2>Calidad (Muestras)</h2>
  <p class="muted">Muestreos: ${totalMuestreos} · Muestras tomadas: ${totalMuestras} · % Cumple promedio: ${promedioCalidad !== null ? `${promedioCalidad.toFixed(1)}%` : "—"}</p>
  <table>
    <thead><tr><th>Folio</th><th>Tipo</th><th>Fecha</th><th class="num">Muestras</th><th class="num">% Cumple</th></tr></thead>
    <tbody>${calidadRows || '<tr><td colspan="5">Sin evaluaciones en el rango</td></tr>'}</tbody>
  </table>
</body>
</html>`;

  const reportWindow = window.open("", "_blank", "width=1200,height=800");
  if (!reportWindow) {
    throw new Error("Habilita popups para poder imprimir el reporte");
  }
  reportWindow.document.write(html);
  reportWindow.document.close();
  setTimeout(() => {
    reportWindow.focus();
    reportWindow.print();
  }, 250);

  return true;
};

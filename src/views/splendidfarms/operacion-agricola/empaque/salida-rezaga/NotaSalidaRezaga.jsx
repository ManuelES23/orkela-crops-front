import { useRef, useMemo } from "react";
import { Printer, X } from "lucide-react";

/* ─────────────────────────── helpers ─────────────────────────── */
const KG_POR_CAJA = 18;
const toSafe = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
const cajasDesdeKg = (kg) => Math.ceil(toSafe(kg) / KG_POR_CAJA) || 0;
const fmt2 = (n) =>
  toSafe(n).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtFecha = (str) => {
  if (!str) return "-";
  const [y, m, d] = String(str).split("T")[0].split("-");
  const meses = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  return `${parseInt(d, 10)} de ${meses[parseInt(m, 10) - 1]} de ${y}`;
};

const TIPO_LABEL = {
  venta: "Venta comercial",
  regalia: "Regalía / Donación",
  desecho: "Desecho / Destrucción",
};
const TIPO_COLOR = {
  venta: "background:#dbeafe;color:#1d4ed8",
  regalia: "background:#d1fae5;color:#065f46",
  desecho: "background:#fee2e2;color:#991b1b",
};

const buildRows = (detalles = []) => {
  const map = new Map();
  (detalles || []).forEach((d) => {
    const variedad =
      d.rezaga?.proceso?.etapa?.variedad?.nombre ||
      d.rezaga?.proceso?.recepcion?.variedad?.nombre ||
      d.rezaga?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
      "-";
    const tipo = d.rezaga?.tipoRezaga || "-";
    const folioRef =
      d.rezaga?.proceso?.recepcion?.salidaCampo?.folioSalida ||
      d.rezaga?.proceso?.recepcion?.folioRecepcion ||
      d.rezaga?.folioRezaga ||
      `#${d.rezagaId || d.id}`;
    const loteEmpaque =
      d.rezaga?.proceso?.recepcion?.loteProductoTerminado ||
      d.rezaga?.proceso?.recepcion?.lote_producto_terminado ||
      "-";
    const key = `${variedad}||${tipo}||${folioRef}||${loteEmpaque}`;
    if (!map.has(key)) {
      map.set(key, { variedad, tipo, folioRef, loteEmpaque, kg: 0 });
    }
    map.get(key).kg += toSafe(d.pesoKg);
  });
  return Array.from(map.values()).sort((a, b) =>
    `${a.variedad} ${a.tipo}`.localeCompare(`${b.variedad} ${b.tipo}`),
  );
};

/* ─────────────── generador del HTML de impresión ─────────────── */
const buildPrintHtml = (salida) => {
  const rows = buildRows(salida.detalles);
  const totalKg = rows.reduce((acc, r) => acc + r.kg, 0);
  const totalCajas = cajasDesdeKg(totalKg);
  const esVenta = salida.tipoSalida === "venta";
  const tipoColor = TIPO_COLOR[salida.tipoSalida] || TIPO_COLOR.desecho;

  const filasTbody =
    rows.length === 0
      ? `<tr><td colspan="6" style="text-align:center;color:#999;padding:8px;border:1px solid #ddd;">Sin detalle disponible</td></tr>`
      : rows
          .map(
            (r, i) => `
        <tr style="${i % 2 === 1 ? "background:#f9f9f9" : ""}">
          <td style="border:1px solid #ddd;padding:5px 6px;font-family:monospace">${r.folioRef}</td>
          <td style="border:1px solid #ddd;padding:5px 6px">${r.variedad}</td>
          <td style="border:1px solid #ddd;padding:5px 6px">${r.loteEmpaque}</td>
          <td style="border:1px solid #ddd;padding:5px 6px">${r.tipo}</td>
          <td style="border:1px solid #ddd;padding:5px 6px;text-align:right">${cajasDesdeKg(r.kg).toLocaleString("es-MX")}</td>
          <td style="border:1px solid #ddd;padding:5px 6px;text-align:right">${fmt2(r.kg)}</td>
        </tr>`,
          )
          .join("");

  const filaTotal = `
    <tr style="background:#e8e8e8;font-weight:bold">
      <td colspan="4" style="border:1px solid #bbb;padding:5px 6px;text-align:right;text-transform:uppercase;font-size:10px">Total</td>
      <td style="border:1px solid #bbb;padding:5px 6px;text-align:right">${totalCajas.toLocaleString("es-MX")}</td>
      <td style="border:1px solid #bbb;padding:5px 6px;text-align:right">${fmt2(totalKg)}</td>
    </tr>`;

  const filaImporte =
    esVenta && salida.precioKg
      ? `
    <tr style="background:#f5f5f5">
      <td colspan="5" style="border:1px solid #bbb;padding:5px 6px;text-align:right;font-weight:bold;font-size:10px">Importe total</td>
      <td style="border:1px solid #bbb;padding:5px 6px;text-align:right;font-weight:bold">$${fmt2(totalKg * toSafe(salida.precioKg))}</td>
    </tr>`
      : "";

  const infoExtra = esVenta
    ? `
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Cliente</div>
      <div style="font-size:11px;font-weight:600">${salida.comprador || "-"}</div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Precio / kg</div>
      <div style="font-size:11px;font-weight:600">${salida.precioKg ? `$${fmt2(salida.precioKg)}` : "-"}</div>
    </div>`
    : "";

  const obsSection = salida.observaciones
    ? `
    <div style="margin-bottom:20px">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;color:#6b7280;letter-spacing:.06em;margin-bottom:4px">Observaciones</div>
      <div style="border:1px solid #d1d5db;border-radius:4px;padding:8px;font-size:11px;min-height:36px">${salida.observaciones}</div>
    </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Nota Salida Rezaga – ${salida.folioVenta}</title>
  <style>
    @page { size: letter portrait; margin: 15mm 15mm 15mm 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #111; padding: 20px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <!-- ENCABEZADO -->
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:14px">
    <div>
      <div style="font-size:20px;font-weight:900;letter-spacing:.5px">SPLENDID FARMS</div>
      <div style="font-size:12px;font-weight:700;letter-spacing:2px;margin-top:3px;color:#374151">NOTA DE SALIDA DE REZAGA</div>
    </div>
    <div style="border:1px solid #111;padding:8px 16px;text-align:center;min-width:150px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Folio</div>
      <div style="font-size:20px;font-weight:900;color:#b91c1c;font-family:monospace">${salida.folioVenta}</div>
    </div>
  </div>
  <!-- INFO GENERAL -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;margin-bottom:14px">
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Fecha</div>
      <div style="font-size:11px;font-weight:600">${fmtFecha(salida.fechaVenta)}</div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Tipo de salida</div>
      <div style="margin-top:2px"><span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;${tipoColor}">${TIPO_LABEL[salida.tipoSalida] || salida.tipoSalida}</span></div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Empaque</div>
      <div style="font-size:11px;font-weight:600">${salida.entity?.name || "-"}</div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Autoriza</div>
      <div style="font-size:11px;font-weight:600">${salida.autorizadoPor || "-"}</div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Solicita / Encargado</div>
      <div style="font-size:11px;font-weight:600">${salida.solicitadoPor || "-"}</div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Chofer</div>
      <div style="font-size:11px;font-weight:600">${salida.chofer || "-"}</div>
    </div>
    <div style="border-bottom:1px solid #e5e7eb;padding-bottom:4px">
      <div style="font-size:9px;text-transform:uppercase;color:#6b7280;letter-spacing:.05em">Placa</div>
      <div style="font-size:11px;font-weight:600">${salida.placa || "-"}</div>
    </div>
    ${infoExtra}
  </div>
  <!-- TABLA DETALLE -->
  <div style="font-size:9px;font-weight:700;text-transform:uppercase;color:#6b7280;letter-spacing:.06em;margin-bottom:4px">Detalle de rezaga incluida</div>
  <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:11px">
    <thead>
      <tr style="background:#f0f0f0">
        <th style="border:1px solid #bbb;padding:5px 6px;text-align:left;font-size:10px;text-transform:uppercase">Folio Referencia</th>
        <th style="border:1px solid #bbb;padding:5px 6px;text-align:left;font-size:10px;text-transform:uppercase">Variedad</th>
        <th style="border:1px solid #bbb;padding:5px 6px;text-align:left;font-size:10px;text-transform:uppercase">Lote Empaque</th>
        <th style="border:1px solid #bbb;padding:5px 6px;text-align:left;font-size:10px;text-transform:uppercase">Tipo Rezaga</th>
        <th style="border:1px solid #bbb;padding:5px 6px;text-align:right;font-size:10px;text-transform:uppercase">Cajas (18 kg)</th>
        <th style="border:1px solid #bbb;padding:5px 6px;text-align:right;font-size:10px;text-transform:uppercase">Kg</th>
      </tr>
    </thead>
    <tbody>${filasTbody}</tbody>
    <tfoot>${filaTotal}${filaImporte}</tfoot>
  </table>
  ${obsSection}
  <!-- FIRMAS -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:50px">
    <div style="text-align:center">
      <div style="border-top:1px solid #111;padding-top:6px">
        <div style="font-size:11px;font-weight:600;min-height:16px">${salida.autorizadoPor || ""}</div>
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#6b7280;margin-top:2px">Autoriza</div>
      </div>
    </div>
    <div style="text-align:center">
      <div style="border-top:1px solid #111;padding-top:6px">
        <div style="font-size:11px;font-weight:600;min-height:16px">${salida.chofer || ""}</div>
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:1px;color:#6b7280;margin-top:2px">Recibe / Chofer</div>
      </div>
    </div>
  </div>
</body>
</html>`;
};

/* ─────────────────────────── componente ──────────────────────── */
export function NotaSalidaRezagaModal({ salida, onClose }) {
  const iframeRef = useRef(null);

  const printHtml = useMemo(
    () => (salida ? buildPrintHtml(salida) : ""),
    [salida],
  );

  if (!salida) return null;

  const handlePrint = () => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  };

  return (
    <div className='fixed inset-0 z-70 flex items-start justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto'>
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl my-4 flex flex-col'>
        <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 shrink-0'>
          <div>
            <h2 className='text-lg font-bold text-gray-800 dark:text-white'>
              Vista previa — Nota de Salida de Rezaga
            </h2>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
              Lo que ves aquí es exactamente lo que se imprimirá.
            </p>
          </div>
          <div className='flex items-center gap-2 ml-4 shrink-0'>
            <button
              onClick={handlePrint}
              className='flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium transition-colors shadow'
            >
              <Printer className='w-4 h-4' /> Imprimir
            </button>
            <button
              onClick={onClose}
              className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
              title='Cerrar'
            >
              <X className='w-5 h-5 text-gray-500' />
            </button>
          </div>
        </div>
        <div className='p-4 bg-gray-100 dark:bg-gray-900 rounded-b-xl'>
          <div
            className='shadow-xl rounded overflow-hidden'
            style={{ height: "75vh" }}
          >
            <iframe
              ref={iframeRef}
              title='Vista previa nota de salida'
              srcDoc={printHtml}
              className='w-full h-full bg-white'
              style={{ border: "none" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

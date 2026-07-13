import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  Filter,
  RefreshCcw,
  Scale,
  Search,
} from "lucide-react";
import { Card, LoadingScreen } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useCrudPermissions } from "../../../../../hooks/workspace/useCrudPermissions";
import { useBalanceMasasEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const formatNumber = (value, decimals = 2) => {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const calcPct = (numerator, denominator) => {
  const n = Number(numerator ?? 0);
  const d = Number(denominator ?? 0);
  if (!d || d <= 0) return 0;
  return Math.round((n / d) * 10000) / 100;
};

const formatDate = (value) => {
  if (!value) return "-";
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString("es-MX");
};

const todayLocalISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

export default function BalanceMasasEmpaqueView() {
  const alert = useAlert();
  const { canView } = useCrudPermissions({ strict: true });
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();

  const temporadaId = temporadaActiva?.id;
  const entityId = empaqueActivo?.id;

  const { loading, rows, summary, options, fetchBalance } =
    useBalanceMasasEmpaque(temporadaId, entityId);

  const [filters, setFilters] = useState({
    folios: "",
    fecha: "",
    fecha_inicio: "",
    fecha_fin: "",
    productor_id: "",
    lote_id: "",
    zona_cultivo_id: "",
    variedad_id: "",
    excluir_maquila: "",
  });

  const onChange = (key) => (event) => {
    setFilters((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const cleanFilters = useMemo(() => {
    const payload = { ...filters };

    if (payload.fecha) {
      payload.fecha_inicio = "";
      payload.fecha_fin = "";
    }

    return Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== ""),
    );
  }, [filters]);

  const loadData = useCallback(
    async (payload = {}) => {
      if (!temporadaId) return;
      try {
        await fetchBalance(payload);
      } catch (err) {
        alert.error(err?.message || "No se pudo cargar el balance de masas");
      }
    },
    [alert, fetchBalance, temporadaId],
  );

  useEffect(() => {
    if (!temporadaId) return;
    loadData({});
  }, [temporadaId, entityId]);

  const handleSearch = async () => {
    await loadData(cleanFilters);
  };

  const handleReset = async () => {
    const reset = {
      folios: "",
      fecha: "",
      fecha_inicio: "",
      fecha_fin: "",
      productor_id: "",
      lote_id: "",
      zona_cultivo_id: "",
      variedad_id: "",
      excluir_maquila: "",
    };
    setFilters(reset);
    await loadData({});
  };

  const rowsForExport = useMemo(
    () =>
      rows.map((row) => ({
        Folio: row.folio || "",
        Fecha: formatDate(row.fechaRecepcion),
        Productor: row.productor?.nombre || "",
        Lote: row.lote?.nombre || row.lote?.numero_lote || "",
        Zona: row.zonaCultivo?.nombre || "",
        Variedad: row.variedad?.nombre || "",
        "Rec. bás kg": Number(row.pesoRecibidoBasculaKg || 0),
        "Prod. bás kg": Number(row.pesoProducidoBasculaKg || 0),
        "Aprov %": calcPct(
          row.pesoProducidoBasculaKg,
          row.pesoRecibidoBasculaKg,
        ),
        "Rz lav kg": Number(row.pesoRezagaLavadoKg || 0),
        "Rz prod kg": Number(row.pesoRezagaProduccionKg || 0),
        "Rz %": calcPct(
          Number(row.pesoRezagaLavadoKg || 0) +
            Number(row.pesoRezagaProduccionKg || 0),
          row.pesoRecibidoBasculaKg,
        ),
        "Sal ctrl kg": Number(row.pesoSalidaControlKg || 0),
        "Dif kg": Number(row.diferenciaKg || 0),
      })),
    [rows],
  );

  const handleExportExcel = () => {
    const ok = exportRowsToExcel({
      rows: rowsForExport,
      fileName: `balance_masas_empaque_${todayLocalISO()}.xlsx`,
      sheetName: "BalanceMasas",
      emptyMessage: "No hay datos para exportar",
      alert,
    });

    if (ok) {
      alert.success("Balance de masas exportado a Excel");
    }
  };

  const handleExportPdf = () => {
    if (!rows.length) {
      alert.warning("No hay datos para exportar");
      return;
    }

    const totalRecibido = Number(summary?.pesoRecibidoBasculaKg || 0);
    const totalProducido = Number(summary?.pesoProducidoBasculaKg || 0);
    const totalRezaga = Number(summary?.pesoRezagaTotalKg || 0);
    const totalDiferencia = Number(summary?.diferenciaKg || 0);
    const totalAprovechamientoPct = calcPct(totalProducido, totalRecibido);
    const totalRezagaPct = calcPct(totalRezaga, totalRecibido);

    const htmlRows = rows
      .map((row) => {
        const rowRzPct = calcPct(
          Number(row.pesoRezagaLavadoKg || 0) +
            Number(row.pesoRezagaProduccionKg || 0),
          row.pesoRecibidoBasculaKg,
        );
        const rowApvPct = calcPct(
          row.pesoProducidoBasculaKg,
          row.pesoRecibidoBasculaKg,
        );
        return `
          <tr>
            <td>${escapeHtml(row.folio || "")}</td>
            <td>${escapeHtml(formatDate(row.fechaRecepcion))}</td>
            <td>${escapeHtml(row.productor?.nombre || "-")}</td>
            <td>${escapeHtml(row.lote?.nombre || row.lote?.numero_lote || "-")}</td>
            <td>${escapeHtml(row.zonaCultivo?.nombre || "-")}</td>
            <td>${escapeHtml(row.variedad?.nombre || "-")}</td>
            <td class="num">${formatNumber(row.pesoRecibidoBasculaKg)}</td>
            <td class="num">${formatNumber(row.pesoProducidoBasculaKg)}</td>
            <td class="num">${formatNumber(rowApvPct, 2)}%</td>
            <td class="num">${formatNumber(row.pesoRezagaLavadoKg)}</td>
            <td class="num">${formatNumber(row.pesoRezagaProduccionKg)}</td>
            <td class="num">${formatNumber(rowRzPct, 2)}%</td>
            <td class="num">${formatNumber(row.pesoSalidaControlKg)}</td>
            <td class="num">${formatNumber(row.diferenciaKg)}</td>
          </tr>
        `;
      })
      .join("");

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert.error("No fue posible abrir la ventana para exportar PDF");
      return;
    }

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Balance de Masas</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 16px; color: #111827; }
            h1 { margin: 0 0 6px; font-size: 18px; }
            .meta { color: #4b5563; margin-bottom: 10px; font-size: 12px; }
            .kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }
            .kpi { border: 1px solid #d1d5db; border-radius: 6px; padding: 6px 8px; }
            .kpi .label { font-size: 10px; color: #6b7280; text-transform: uppercase; }
            .kpi .value { font-size: 13px; font-weight: 700; margin-top: 3px; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th, td { border: 1px solid #d1d5db; padding: 4px 5px; text-align: left; }
            th { background: #f3f4f6; }
            .num { text-align: right; }
            @media print { @page { size: landscape; margin: 8mm; } }
          </style>
        </head>
        <body>
          <h1>Balance de Masas - Empaque</h1>
          <div class="meta">Generado: ${escapeHtml(new Date().toLocaleString("es-MX"))} · Registros: ${rows.length}</div>
          <div class="kpis">
            <div class="kpi"><div class="label">Recibido bascula</div><div class="value">${formatNumber(totalRecibido)} kg</div></div>
            <div class="kpi"><div class="label">Producido bascula</div><div class="value">${formatNumber(totalProducido)} kg</div></div>
            <div class="kpi"><div class="label">Rezaga total</div><div class="value">${formatNumber(totalRezaga)} kg</div></div>
            <div class="kpi"><div class="label">Diferencia</div><div class="value">${formatNumber(totalDiferencia)} kg</div></div>
            <div class="kpi"><div class="label">Aprovechamiento</div><div class="value">${formatNumber(totalAprovechamientoPct, 2)}%</div></div>
            <div class="kpi"><div class="label">Rezaga</div><div class="value">${formatNumber(totalRezagaPct, 2)}%</div></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Folio</th>
                <th>Fecha</th>
                <th>Productor</th>
                <th>Lote</th>
                <th>Zona</th>
                <th>Variedad</th>
                <th>Rec. bás kg</th>
                <th>Prod. bás kg</th>
                <th>Aprov %</th>
                <th>Rz lav kg</th>
                <th>Rz prod kg</th>
                <th>Rz %</th>
                <th>Sal ctrl kg</th>
                <th>Dif kg</th>
              </tr>
            </thead>
            <tbody>${htmlRows}</tbody>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  if (!canView) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-10 text-center'>
          <AlertTriangle className='w-10 h-10 mx-auto mb-3 text-amber-500' />
          <p className='text-gray-700 dark:text-gray-300'>
            No tienes permisos para ver este submódulo.
          </p>
        </Card>
      </div>
    );
  }

  if (!temporadaId) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-10 text-center'>
          <AlertTriangle className='w-10 h-10 mx-auto mb-3 text-amber-500' />
          <p className='text-gray-700 dark:text-gray-300'>
            Selecciona una temporada para consultar el balance de masas.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <div className='flex items-center gap-3'>
        <div className='p-3 rounded-xl bg-linear-to-br from-emerald-500 to-cyan-600 shadow-lg shadow-emerald-500/25'>
          <Scale className='w-7 h-7 text-white' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>
            Balance de Masas
          </h1>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            Reporte de trazabilidad y balance de pesos por folio, fecha y
            origen.
          </p>
        </div>
      </div>

      <Card className='p-4'>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4'>
          <label className='text-sm font-medium text-gray-700 dark:text-gray-300 xl:col-span-2'>
            Folios (uno por línea o separados por coma)
            <textarea
              value={filters.folios}
              onChange={onChange("folios")}
              rows={3}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              placeholder='FOL-001, FOL-002'
            />
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Fecha exacta
            <input
              type='date'
              value={filters.fecha}
              onChange={onChange("fecha")}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            />
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Fecha inicio
            <input
              type='date'
              value={filters.fecha_inicio}
              onChange={onChange("fecha_inicio")}
              disabled={Boolean(filters.fecha)}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 disabled:opacity-60 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            />
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Fecha fin
            <input
              type='date'
              value={filters.fecha_fin}
              onChange={onChange("fecha_fin")}
              disabled={Boolean(filters.fecha)}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 disabled:opacity-60 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            />
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Productor
            <select
              value={filters.productor_id}
              onChange={onChange("productor_id")}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>Todos</option>
              {options.productores.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Lote
            <select
              value={filters.lote_id}
              onChange={onChange("lote_id")}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>Todos</option>
              {options.lotes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre || item.numero_lote || `Lote ${item.id}`}
                </option>
              ))}
            </select>
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Zona de cultivo
            <select
              value={filters.zona_cultivo_id}
              onChange={onChange("zona_cultivo_id")}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>Todas</option>
              {options.zonasCultivo.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
            Variedad
            <select
              value={filters.variedad_id}
              onChange={onChange("variedad_id")}
              className='mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>Todas</option>
              {options.variedades.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </label>

          <div className='xl:col-span-4'>
            <label className='inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200'>
              <input
                type='checkbox'
                checked={filters.excluir_maquila === "1"}
                onChange={(event) => {
                  setFilters((prev) => ({
                    ...prev,
                    excluir_maquila: event.target.checked ? "1" : "",
                  }));
                }}
                className='h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
              />
              Excluir productores con maquila activa
            </label>
          </div>

          <div className='xl:col-span-4 flex flex-wrap justify-end gap-2 pt-2'>
            <button
              type='button'
              onClick={handleReset}
              className='inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600'
            >
              <RefreshCcw className='h-4 w-4' />
              Limpiar
            </button>
            <button
              type='button'
              onClick={handleSearch}
              className='inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
            >
              <Search className='h-4 w-4' />
              Consultar balance
            </button>
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingScreen message='Calculando balance de masas...' />
      ) : (
        <>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6'>
            <Card className='p-4 bg-linear-to-br from-slate-50 to-white dark:from-gray-900 dark:to-gray-800 border-slate-200 dark:border-gray-700'>
              <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                Recibido Bascula
              </p>
              <p className='mt-2 text-xl font-semibold text-gray-900 dark:text-white'>
                {formatNumber(summary?.pesoRecibidoBasculaKg)} kg
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-indigo-50 to-white dark:from-indigo-950/30 dark:to-gray-800 border-indigo-200 dark:border-indigo-900/40'>
              <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                Producido Bascula
              </p>
              <p className='mt-2 text-xl font-semibold text-gray-900 dark:text-white'>
                {formatNumber(summary?.pesoProducidoBasculaKg)} kg
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-gray-800 border-emerald-200 dark:border-emerald-900/40'>
              <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                Rezaga Total
              </p>
              <p className='mt-2 text-xl font-semibold text-gray-900 dark:text-white'>
                {formatNumber(summary?.pesoRezagaTotalKg)} kg
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-amber-50 to-white dark:from-amber-950/30 dark:to-gray-800 border-amber-200 dark:border-amber-900/40'>
              <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                Diferencia
              </p>
              <p className='mt-2 text-xl font-semibold text-gray-900 dark:text-white'>
                {formatNumber(summary?.diferenciaKg)} kg
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-cyan-50 to-white dark:from-cyan-950/30 dark:to-gray-800 border-cyan-200 dark:border-cyan-900/40'>
              <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                Aprovechamiento
              </p>
              <p className='mt-2 text-xl font-semibold text-cyan-700 dark:text-cyan-300'>
                {formatNumber(
                  calcPct(
                    summary?.pesoProducidoBasculaKg,
                    summary?.pesoRecibidoBasculaKg,
                  ),
                  2,
                )}
                %
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-rose-50 to-white dark:from-rose-950/30 dark:to-gray-800 border-rose-200 dark:border-rose-900/40'>
              <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                Rezaga
              </p>
              <p className='mt-2 text-xl font-semibold text-rose-700 dark:text-rose-300'>
                {formatNumber(
                  calcPct(
                    summary?.pesoRezagaTotalKg,
                    summary?.pesoRecibidoBasculaKg,
                  ),
                  2,
                )}
                %
              </p>
            </Card>
          </div>

          <Card className='p-0 overflow-hidden'>
            <div className='flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700'>
              <div className='flex items-center gap-2'>
                <Filter className='h-4 w-4 text-gray-500' />
                <h3 className='text-sm font-semibold text-gray-800 dark:text-gray-100'>
                  Resultado por folio
                </h3>
              </div>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  onClick={handleExportExcel}
                  disabled={rows.length === 0}
                  className='inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300 dark:hover:bg-emerald-900/30'
                >
                  <FileSpreadsheet className='h-4 w-4' />
                  Excel
                </button>
                <button
                  type='button'
                  onClick={handleExportPdf}
                  disabled={rows.length === 0}
                  className='inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed dark:border-red-800 dark:bg-red-900/20 dark:text-red-300 dark:hover:bg-red-900/30'
                >
                  <FileText className='h-4 w-4' />
                  PDF
                </button>
                <span className='rounded-full bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300'>
                  {rows.length} registros
                </span>
              </div>
            </div>

            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-xs'>
                <thead className='bg-gray-50 dark:bg-gray-900/50'>
                  <tr>
                    {[
                      "Folio",
                      "Fecha",
                      "Productor",
                      "Lote",
                      "Zona",
                      "Variedad",
                      "Rec. bás kg",
                      "Prod. bás kg",
                      "Aprov %",
                      "Rz lav kg",
                      "Rz prod kg",
                      "Rz %",
                      "Sal ctrl kg",
                      "Dif kg",
                    ].map((header) => (
                      <th
                        key={header}
                        className='px-2 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 max-w-[72px] leading-tight'
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800'>
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={14}
                        className='px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400'
                      >
                        No hay datos para los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr
                        key={row.folio}
                        className='hover:bg-gray-50 dark:hover:bg-gray-700/40'
                      >
                        <td className='px-2 py-1.5 font-semibold text-gray-900 dark:text-white whitespace-nowrap'>
                          {row.folio}
                        </td>
                        <td className='px-2 py-1.5 text-gray-700 dark:text-gray-300 whitespace-nowrap'>
                          {formatDate(row.fechaRecepcion)}
                        </td>
                        <td className='px-2 py-1.5 text-gray-700 dark:text-gray-300'>
                          {row.productor?.nombre || "-"}
                        </td>
                        <td className='px-2 py-1.5 text-gray-700 dark:text-gray-300'>
                          {row.lote?.nombre || row.lote?.numero_lote || "-"}
                        </td>
                        <td className='px-2 py-1.5 text-gray-700 dark:text-gray-300'>
                          {row.zonaCultivo?.nombre || "-"}
                        </td>
                        <td className='px-2 py-1.5 text-gray-700 dark:text-gray-300'>
                          {row.variedad?.nombre || "-"}
                        </td>
                        <td className='px-2 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                          {formatNumber(row.pesoRecibidoBasculaKg)}
                        </td>
                        <td className='px-2 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                          {formatNumber(row.pesoProducidoBasculaKg)}
                        </td>
                        <td className='px-2 py-1.5 text-right font-semibold text-cyan-700 dark:text-cyan-300'>
                          {formatNumber(
                            calcPct(
                              row.pesoProducidoBasculaKg,
                              row.pesoRecibidoBasculaKg,
                            ),
                            2,
                          )}
                          %
                        </td>
                        <td className='px-2 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                          {formatNumber(row.pesoRezagaLavadoKg)}
                        </td>
                        <td className='px-2 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                          {formatNumber(row.pesoRezagaProduccionKg)}
                        </td>
                        <td className='px-2 py-1.5 text-right font-semibold text-rose-700 dark:text-rose-300'>
                          {formatNumber(
                            calcPct(
                              Number(row.pesoRezagaLavadoKg || 0) +
                                Number(row.pesoRezagaProduccionKg || 0),
                              row.pesoRecibidoBasculaKg,
                            ),
                            2,
                          )}
                          %
                        </td>
                        <td className='px-2 py-1.5 text-right text-gray-700 dark:text-gray-300'>
                          {formatNumber(row.pesoSalidaControlKg)}
                        </td>
                        <td
                          className={`px-2 py-1.5 text-right font-semibold ${
                            Number(row.diferenciaKg) >= 0
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-red-700 dark:text-red-300"
                          }`}
                        >
                          {formatNumber(row.diferenciaKg)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </motion.div>
  );
}

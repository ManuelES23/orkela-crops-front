import { useCallback, useMemo, useRef, useState } from "react";
import {
  FileSpreadsheet,
  Printer,
  QrCode,
  Search,
  Tags,
  Trash2,
  Upload,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useSsccLabels } from "../../../../../hooks/splendidbyporvenir/sales/gestion-producto";

const onlyDigits = (value) => String(value || "").replace(/\D/g, "");

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("es-MX");
};

const SSCCPrintModal = ({ labels, onClose, onMarkPrinted }) => {
  const qrRefs = useRef({});

  const handlePrint = useCallback(() => {
    const printWindow = window.open("", "_blank", "width=1200,height=900");
    if (!printWindow) return;

    const esc = (value) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

    const labelsHtml = labels
      .map((label) => {
        const qrHtml = qrRefs.current[label.id]?.innerHTML || "";
        return `
          <article class="sheet">
            <div class="label">
              <div class="left">
                <div class="title">SSCC</div>
                <div class="sscc">${esc(label.sscc)}</div>
                <div class="ai">(00) ${esc(label.sscc)}</div>
                <div class="grid">
                  <div><span class="k">Pallet ID</span><span class="v">${esc(label.palletTag || label.pallet_tag || "-")}</span></div>
                  <div><span class="k">Grower</span><span class="v">${esc(label.grower || "-")}</span></div>
                  <div><span class="k">Cajas</span><span class="v">${esc(label.boxesCount || label.boxes_count || "-")}</span></div>
                  <div><span class="k">Package Date</span><span class="v">${esc(formatDate(label.packDate || label.pack_date))}</span></div>
                  <div><span class="k">Variedad</span><span class="v">${esc(label.variety || "-")}</span></div>
                  <div><span class="k">Presentacion</span><span class="v">${esc(label.presentation || "-")}</span></div>
                </div>
              </div>
              <div class="right">${qrHtml}</div>
            </div>
          </article>
        `;
      })
      .join("");

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Etiquetas SSCC 4x2</title>
<style>
  @page { size: 4in 2in; margin: 0.05in; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111; }
  .sheet { width: 3.9in; height: 1.9in; page-break-after: always; break-after: page; }
  .sheet:last-child { page-break-after: auto; }
  .label {
    width: 100%;
    height: 100%;
    border: 1.5px solid #111;
    border-radius: 8px;
    display: grid;
    grid-template-columns: 1fr 1.02in;
    gap: 0.06in;
    padding: 0.06in;
  }
  .left { min-width: 0; display: flex; flex-direction: column; }
  .title { font-size: 9pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; }
  .sscc { margin-top: 0.01in; font-size: 11pt; font-weight: 900; line-height: 1.1; letter-spacing: 0.03em; }
  .ai { font-size: 7.6pt; color: #334155; margin-bottom: 0.04in; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.02in 0.05in; }
  .k { display: block; font-size: 6.2pt; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; font-weight: 700; }
  .v { display: block; font-size: 7.2pt; color: #0f172a; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .right { border: 1px solid #0f172a; border-radius: 6px; display: flex; align-items: center; justify-content: center; padding: 0.02in; }
  .right svg { width: 0.88in !important; height: 0.88in !important; }
</style>
</head>
<body>${labelsHtml}</body>
</html>`);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }, [labels]);

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4'>
      <div className='w-full max-w-5xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800'>
        <div className='flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700'>
          <h3 className='flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white'>
            <QrCode className='h-5 w-5 text-blue-600 dark:text-blue-400' />
            Etiquetas SSCC 4 x 2
          </h3>
          <button
            onClick={onClose}
            className='rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700'
          >
            Cerrar
          </button>
        </div>

        <div className='max-h-[70vh] space-y-3 overflow-auto p-4'>
          <div className='hidden'>
            {labels.map((label) => (
              <div
                key={label.id}
                ref={(node) => {
                  if (node) qrRefs.current[label.id] = node;
                }}
              >
                <QRCodeSVG
                  value={`00${label.sscc}`}
                  size={94}
                  includeMargin={false}
                />
              </div>
            ))}
          </div>

          {labels.map((label) => (
            <div
              key={label.id}
              className='grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-3 dark:border-gray-700 lg:grid-cols-[1fr_110px]'
            >
              <div className='space-y-1'>
                <p className='font-mono text-base font-bold text-gray-900 dark:text-white'>
                  {label.sscc}
                </p>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  (00) {label.sscc}
                </p>
                <p className='text-sm text-gray-700 dark:text-gray-200'>
                  Pallet: {label.palletTag || label.pallet_tag || "-"} | Grower: {label.grower || "-"}
                </p>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Cajas: {label.boxesCount || label.boxes_count || "-"} | Fecha: {formatDate(label.packDate || label.pack_date)}
                </p>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Variedad: {label.variety || "-"} | Presentacion: {label.presentation || "-"}
                </p>
              </div>
              <div className='flex items-center justify-center rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-900'>
                <QRCodeSVG
                  value={`00${label.sscc}`}
                  size={88}
                  includeMargin={false}
                />
              </div>
            </div>
          ))}
        </div>

        <div className='flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 p-4 dark:border-gray-700'>
          <button
            onClick={handlePrint}
            className='inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700'
          >
            <Printer className='h-4 w-4' />
            Imprimir
          </button>
          <button
            onClick={onMarkPrinted}
            className='inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700'
          >
            Marcar como impresas
          </button>
        </div>
      </div>
    </div>
  );
};

export function SSCCLabelsGeneratorView() {
  const alert = useAlert();
  const { confirmDelete, confirmAction } = useConfirm();
  const {
    labels,
    importPreview,
    meta,
    loading,
    importing,
    fetchLabels,
    previewExcel,
    importExcel,
    createManual,
    markPrinted,
    deleteLabel,
  } = useSsccLabels();

  const [file, setFile] = useState(null);
  const [companyPrefix, setCompanyPrefix] = useState("0853532007");
  const [extensionDigit, setExtensionDigit] = useState("0");
  const [serialStart, setSerialStart] = useState("");
  const [search, setSearch] = useState("");
  const [batchCode, setBatchCode] = useState("");
  const [previewRowsCount, setPreviewRowsCount] = useState(0);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [manualRows, setManualRows] = useState([
    {
      palletTag: "",
      grower: "",
      boxesCount: "",
      variety: "",
      productCode: "",
      productName: "",
      lote: "",
      presentation: "",
      packDate: "",
      labelsCount: "1",
    },
  ]);

  const selectedLabels = useMemo(() => {
    if (selectedIds.length === 0) return [];
    return labels.filter((item) => selectedIds.includes(item.id));
  }, [labels, selectedIds]);

  const handleLoad = useCallback(async () => {
    try {
      await fetchLabels({ search, batch_code: batchCode, per_page: 50 });
    } catch (error) {
      alert.error(error.message || "No fue posible cargar etiquetas.");
    }
  }, [alert, batchCode, fetchLabels, search]);

  const handleImport = useCallback(async () => {
    if (!file) {
      alert.warning("Selecciona un archivo de Excel o CSV para importar.");
      return;
    }

    try {
      const result = await importExcel({
        file,
        companyPrefix,
        extensionDigit,
        serialStart,
      });

      const importedBatch =
        result?.data?.batchCode || result?.data?.batch_code || "";
      if (importedBatch) {
        setBatchCode(importedBatch);
      }

      const importedLabels = Array.isArray(result?.data?.labels)
        ? result.data.labels
        : [];
      setSelectedIds(importedLabels.map((item) => item.id));

      alert.success(
        `Importacion completada. Se generaron ${result?.data?.created || importedLabels.length} etiquetas.`,
      );
    } catch (error) {
      alert.error(error.message || "No fue posible importar el archivo.");
    }
  }, [alert, companyPrefix, extensionDigit, file, importExcel, serialStart]);

  const handlePreview = useCallback(async () => {
    if (!file) {
      alert.warning("Selecciona un archivo para poder examinarlo.");
      return;
    }

    try {
      const result = await previewExcel(file);
      setPreviewRowsCount(
        Number(result?.data?.validRows || result?.data?.valid_rows || 0),
      );
      alert.success("Archivo examinado. Revisa columnas detectadas abajo.");
    } catch (error) {
      alert.error(error.message || "No fue posible examinar el archivo.");
    }
  }, [alert, file, previewExcel]);

  const updateManualRow = useCallback((index, field, value) => {
    setManualRows((prev) =>
      prev.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );
  }, []);

  const addManualRow = useCallback(() => {
    setManualRows((prev) => [
      ...prev,
      {
        palletTag: "",
        grower: "",
        boxesCount: "",
        variety: "",
        productCode: "",
        productName: "",
        lote: "",
        presentation: "",
        packDate: "",
        labelsCount: "1",
      },
    ]);
  }, []);

  const removeManualRow = useCallback((index) => {
    setManualRows((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((_, rowIndex) => rowIndex !== index);
    });
  }, []);

  const handleCreateManual = useCallback(async () => {
    const sanitizedItems = manualRows
      .map((row) => ({
        palletTag: row.palletTag.trim(),
        grower: row.grower.trim(),
        boxesCount: Number(row.boxesCount || 0),
        variety: row.variety.trim(),
        productCode: row.productCode.trim(),
        productName: row.productName.trim(),
        lote: row.lote.trim(),
        presentation: row.presentation.trim(),
        packDate: row.packDate || null,
        labelsCount: Number(row.labelsCount || 1),
      }))
      .filter(
        (row) =>
          row.palletTag ||
          row.grower ||
          row.variety ||
          row.productCode ||
          row.productName ||
          row.lote ||
          row.presentation,
      );

    if (sanitizedItems.length === 0) {
      alert.warning("Captura al menos una fila manual para generar etiquetas.");
      return;
    }

    const missingRequired = sanitizedItems.find(
      (row) =>
        !row.palletTag ||
        !row.grower ||
        !row.variety ||
        !row.presentation ||
        !row.packDate ||
        row.boxesCount < 1,
    );

    if (missingRequired) {
      alert.warning(
        "Cada fila manual requiere pallet tag/id, grower, cajas, package date, variedad y presentacion.",
      );
      return;
    }

    try {
      const result = await createManual({
        companyPrefix,
        extensionDigit,
        serialStart,
        items: sanitizedItems,
      });

      const batch = result?.data?.batchCode || result?.data?.batch_code || "";
      if (batch) {
        setBatchCode(batch);
      }

      const generatedLabels = Array.isArray(result?.data?.labels)
        ? result.data.labels
        : [];
      setSelectedIds(generatedLabels.map((item) => item.id));

      alert.success(
        `Generacion manual completada. Se crearon ${result?.data?.created || generatedLabels.length} etiquetas.`,
      );
    } catch (error) {
      alert.error(error.message || "No fue posible generar etiquetas manualmente.");
    }
  }, [
    alert,
    companyPrefix,
    createManual,
    extensionDigit,
    manualRows,
    serialStart,
  ]);

  const toggleSelection = useCallback((id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((itemId) => itemId !== id);
      return [...prev, id];
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.length === labels.length) return [];
      return labels.map((item) => item.id);
    });
  }, [labels]);

  const handleDelete = useCallback(
    async (id) => {
      const confirmed = await confirmDelete("¿Eliminar esta etiqueta SSCC?");
      if (!confirmed) return;

      try {
        await deleteLabel(id);
        setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
        alert.success("Etiqueta eliminada correctamente.");
      } catch (error) {
        alert.error(error.message || "No se pudo eliminar la etiqueta.");
      }
    },
    [alert, confirmDelete, deleteLabel],
  );

  const handleMarkPrinted = useCallback(async () => {
    if (selectedIds.length === 0) {
      alert.warning(
        "Selecciona al menos una etiqueta para marcarla como impresa.",
      );
      return;
    }

    const confirmed = await confirmAction(
      `Se marcaran ${selectedIds.length} etiquetas como impresas. ¿Deseas continuar?`,
    );
    if (!confirmed) return;

    try {
      await markPrinted(selectedIds);
      alert.success("Etiquetas marcadas como impresas.");
      setShowPrintModal(false);
    } catch (error) {
      alert.error(error.message || "No fue posible marcar las etiquetas.");
    }
  }, [alert, confirmAction, markPrinted, selectedIds]);

  return (
    <div className='min-h-[calc(100vh-8rem)] bg-gray-50 p-4 dark:bg-gray-900 sm:p-6'>
      <div className='mx-auto max-w-7xl space-y-6'>
        <div className='rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
          <p className='text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400'>
            Splendid by Porvenir · Ventas
          </p>
          <h1 className='mt-2 flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-white'>
            <Tags className='h-6 w-6 text-blue-600 dark:text-blue-400' />
            Etiquetas SSCC 4 x 2
          </h1>
          <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
            Importa un Excel, genera SSCC automáticamente y prepara etiquetas
            listas para impresión.
          </p>
        </div>

        {importPreview.detectedHeaders.length > 0 && (
          <div className='rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm dark:border-blue-700/40 dark:bg-blue-900/20'>
            <h2 className='mb-3 text-lg font-semibold text-blue-900 dark:text-blue-100'>
              Columnas detectadas del Excel
            </h2>
            <p className='mb-3 text-sm text-blue-700 dark:text-blue-200'>
              Filas válidas detectadas: {previewRowsCount}
            </p>
            <div className='flex flex-wrap gap-2'>
              {importPreview.detectedHeaders.map((header) => (
                <span
                  key={header}
                  className='rounded-full border border-blue-300 bg-white px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
                >
                  {header}
                </span>
              ))}
            </div>

            {importPreview.sampleRows.length > 0 && (
              <div className='mt-4 overflow-x-auto rounded-xl border border-blue-200 dark:border-blue-700/40'>
                <table className='min-w-full divide-y divide-blue-200 dark:divide-blue-800'>
                  <thead className='bg-blue-100/60 dark:bg-blue-900/30'>
                    <tr>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Pallet ID
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Grower
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Cajas
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Package Date
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Variedad
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Presentacion
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-blue-200 bg-white dark:divide-blue-800 dark:bg-gray-800'>
                    {importPreview.sampleRows.map((row, idx) => (
                      <tr key={`sample-${idx}`}>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.palletTag || row.pallet_tag || "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.grower || "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.boxesCount || row.boxes_count || row.labelsCount || row.labels_count || "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {formatDate(row.packDate || row.pack_date)}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.variety || "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.presentation || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className='rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
          <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white'>
            <FileSpreadsheet className='h-5 w-5 text-blue-600 dark:text-blue-400' />
            Carga masiva desde Excel
          </h2>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            <div>
              <label
                htmlFor='companyPrefix'
                className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Company Prefix
              </label>
              <input
                id='companyPrefix'
                type='text'
                value={companyPrefix}
                onChange={(event) =>
                  setCompanyPrefix(onlyDigits(event.target.value))
                }
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
              />
            </div>
            <div>
              <label
                htmlFor='extensionDigit'
                className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Extension Digit
              </label>
              <input
                id='extensionDigit'
                type='text'
                value={extensionDigit}
                onChange={(event) =>
                  setExtensionDigit(onlyDigits(event.target.value).slice(0, 1))
                }
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
              />
            </div>
            <div>
              <label
                htmlFor='serialStart'
                className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Serie inicial (opcional)
              </label>
              <input
                id='serialStart'
                type='text'
                value={serialStart}
                onChange={(event) =>
                  setSerialStart(onlyDigits(event.target.value))
                }
                placeholder='Ej. 1000'
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
              />
            </div>
            <div>
              <label
                htmlFor='fileInput'
                className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Archivo
              </label>
              <input
                id='fileInput'
                type='file'
                accept='.xlsx,.xls,.csv,.txt'
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
              />
            </div>
          </div>

          <div className='mt-4 flex flex-wrap gap-3'>
            <button
              type='button'
              onClick={handlePreview}
              className='inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-900/30 dark:text-blue-200 dark:hover:bg-blue-900/50'
            >
              <Search className='h-4 w-4' />
              Examinar archivo
            </button>
            <button
              type='button'
              onClick={handleImport}
              disabled={importing}
              className='inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60'
            >
              <Upload className='h-4 w-4' />
              {importing ? "Importando..." : "Importar y generar etiquetas"}
            </button>
            <button
              type='button'
              onClick={handleLoad}
              className='inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-700'
            >
              Actualizar listado
            </button>
          </div>
        </div>

        <div className='rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
          <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white'>
            <Tags className='h-5 w-5 text-emerald-600 dark:text-emerald-400' />
            Captura manual
          </h2>

          <div className='space-y-3'>
            {manualRows.map((row, index) => (
              <div
                key={`manual-row-${index}`}
                className='grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-3 dark:border-gray-700 md:grid-cols-6'
              >
                <input
                  type='text'
                  value={row.palletTag}
                  onChange={(event) =>
                    updateManualRow(index, "palletTag", event.target.value)
                  }
                  placeholder='Pallet Tag / ID *'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='text'
                  value={row.grower}
                  onChange={(event) =>
                    updateManualRow(index, "grower", event.target.value)
                  }
                  placeholder='Grower *'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='number'
                  min='1'
                  value={row.boxesCount}
                  onChange={(event) =>
                    updateManualRow(index, "boxesCount", event.target.value)
                  }
                  placeholder='Cajas *'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='date'
                  value={row.packDate}
                  onChange={(event) =>
                    updateManualRow(index, "packDate", event.target.value)
                  }
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='text'
                  value={row.variety}
                  onChange={(event) =>
                    updateManualRow(index, "variety", event.target.value)
                  }
                  placeholder='Variedad *'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='text'
                  value={row.productCode}
                  onChange={(event) =>
                    updateManualRow(index, "productCode", event.target.value)
                  }
                  placeholder='Codigo'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='text'
                  value={row.productName}
                  onChange={(event) =>
                    updateManualRow(index, "productName", event.target.value)
                  }
                  placeholder='Producto'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='text'
                  value={row.lote}
                  onChange={(event) =>
                    updateManualRow(index, "lote", event.target.value)
                  }
                  placeholder='Lote'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='text'
                  value={row.presentation}
                  onChange={(event) =>
                    updateManualRow(index, "presentation", event.target.value)
                  }
                  placeholder='Presentacion *'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />
                <input
                  type='number'
                  min='1'
                  value={row.labelsCount}
                  onChange={(event) =>
                    updateManualRow(index, "labelsCount", event.target.value)
                  }
                  placeholder='Etiquetas'
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                />

                <button
                  type='button'
                  onClick={() => removeManualRow(index)}
                  className='rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/20'
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>

          <div className='mt-4 flex flex-wrap gap-3'>
            <button
              type='button'
              onClick={addManualRow}
              className='rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700'
            >
              Agregar fila
            </button>
            <button
              type='button'
              onClick={handleCreateManual}
              disabled={importing}
              className='rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60'
            >
              {importing ? "Generando..." : "Generar etiquetas manualmente"}
            </button>
          </div>
        </div>

        <div className='rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
            <div className='flex flex-wrap items-center gap-3'>
              <div className='relative'>
                <Search className='pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400' />
                <input
                  type='text'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder='Buscar por SSCC, producto o lote...'
                  className='w-72 rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                />
              </div>
              <input
                type='text'
                value={batchCode}
                onChange={(event) => setBatchCode(event.target.value.trim())}
                placeholder='Batch code (opcional)'
                className='w-56 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
              />
              <button
                type='button'
                onClick={handleLoad}
                className='rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700'
              >
                Filtrar
              </button>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <button
                type='button'
                onClick={() => setShowPrintModal(true)}
                disabled={selectedIds.length === 0}
                className='inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60'
              >
                <Printer className='h-4 w-4' />
                Imprimir 4x2 ({selectedIds.length})
              </button>
              <button
                type='button'
                onClick={handleMarkPrinted}
                disabled={selectedIds.length === 0}
                className='rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60'
              >
                Marcar impresas
              </button>
            </div>
          </div>

          <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
            <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
              <thead className='bg-gray-50 dark:bg-gray-900'>
                <tr>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    <input
                      type='checkbox'
                      checked={
                        labels.length > 0 &&
                        selectedIds.length === labels.length
                      }
                      onChange={toggleSelectAll}
                      aria-label='Seleccionar todas las etiquetas'
                    />
                  </th>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    SSCC
                  </th>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Producto
                  </th>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Lote
                  </th>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Fecha
                  </th>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Estado
                  </th>
                  <th className='px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800'>
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className='px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400'
                    >
                      Cargando etiquetas...
                    </td>
                  </tr>
                ) : labels.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className='px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400'
                    >
                      No hay etiquetas para mostrar. Importa un archivo para
                      iniciar.
                    </td>
                  </tr>
                ) : (
                  labels.map((item) => (
                    <tr
                      key={item.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/40'
                    >
                      <td className='px-3 py-2 text-sm'>
                        <input
                          type='checkbox'
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleSelection(item.id)}
                          aria-label={`Seleccionar etiqueta ${item.sscc}`}
                        />
                      </td>
                      <td className='px-3 py-2 font-mono text-sm text-gray-900 dark:text-white'>
                        {item.sscc}
                      </td>
                      <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-200'>
                        {item.productName || item.productCode || "-"}
                      </td>
                      <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-200'>
                        {item.lote || "-"}
                      </td>
                      <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-200'>
                        {formatDate(item.packDate)}
                      </td>
                      <td className='px-3 py-2 text-sm'>
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                            item.status === "printed"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                          }`}
                        >
                          {item.status === "printed" ? "Impresa" : "Generada"}
                        </span>
                      </td>
                      <td className='px-3 py-2 text-sm'>
                        <button
                          type='button'
                          onClick={() => handleDelete(item.id)}
                          className='inline-flex items-center gap-1 rounded-md px-2 py-1 text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/20'
                        >
                          <Trash2 className='h-4 w-4' />
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className='mt-4 text-sm text-gray-500 dark:text-gray-400'>
            Total: {meta.total} etiquetas
          </div>
        </div>
      </div>

      {showPrintModal && selectedLabels.length > 0 && (
        <SSCCPrintModal
          labels={selectedLabels}
          onClose={() => setShowPrintModal(false)}
          onMarkPrinted={handleMarkPrinted}
        />
      )}
    </div>
  );
}

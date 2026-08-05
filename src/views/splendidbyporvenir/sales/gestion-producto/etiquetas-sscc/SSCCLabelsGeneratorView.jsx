import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Barcode,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  Printer,
  Search,
  Tags,
  Trash2,
  Upload,
} from "lucide-react";
import ReactBarcode from "react-barcode";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useSsccLabels } from "../../../../../hooks/splendidbyporvenir/sales/gestion-producto";

const onlyDigits = (value) => String(value || "").replace(/\D/g, "");

// JsBarcode interpreta FNC1 para CODE128 como el caracter 0xCF (207).
const GS1_FNC1 = String.fromCharCode(207);

const toGs1SsccBarcodeValue = (sscc) => {
  const digits = onlyDigits(sscc);
  if (digits.length !== 18) return String(sscc || "");

  return `${GS1_FNC1}00${digits}`;
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("es-MX");
};

const PRODUCT_OF_COUNTRIES = [
  { value: "MX", label: "MX - Mexico" },
  { value: "US", label: "US - United States" },
];

const PRODUCT_OF_STATES = {
  MX: [
    "AGS",
    "BCN",
    "BCS",
    "CAM",
    "CHH",
    "CHP",
    "CMX",
    "COA",
    "COL",
    "DUR",
    "GRO",
    "GTO",
    "HGO",
    "JAL",
    "MEX",
    "MIC",
    "MOR",
    "NAY",
    "NLE",
    "OAX",
    "PUE",
    "QRO",
    "ROO",
    "SIN",
    "SLP",
    "SON",
    "TAB",
    "TAM",
    "TLX",
    "VER",
    "YUC",
    "ZAC",
  ],
  US: [
    "AL",
    "AK",
    "AZ",
    "AR",
    "CA",
    "CO",
    "CT",
    "DE",
    "FL",
    "GA",
    "HI",
    "ID",
    "IL",
    "IN",
    "IA",
    "KS",
    "KY",
    "LA",
    "ME",
    "MD",
    "MA",
    "MI",
    "MN",
    "MS",
    "MO",
    "MT",
    "NE",
    "NV",
    "NH",
    "NJ",
    "NM",
    "NY",
    "NC",
    "ND",
    "OH",
    "OK",
    "OR",
    "PA",
    "RI",
    "SC",
    "SD",
    "TN",
    "TX",
    "UT",
    "VT",
    "VA",
    "WA",
    "WV",
    "WI",
    "WY",
    "DC",
  ],
};

const getProductOfStates = (countryCode) =>
  PRODUCT_OF_STATES[countryCode] || [];

const SSCCPrintModal = ({ labels, onClose, onMarkPrinted }) => {
  const barcodeRefs = useRef({});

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
        const barcodeHtml = barcodeRefs.current[label.id]?.innerHTML || "";
        const productOf =
          `${label.productOfState || label.product_of_state || "-"} ${label.productOfCountry || label.product_of_country || ""}`.trim();
        const productName = label.productName || label.product_name || "-";
        const detailLine = [label.presentation || "", label.variety || ""]
          .filter(Boolean)
          .join(" · ");
        const serial = label.serialReference || label.serial_reference || "-";

        return `
          <article class="sheet">
            <div class="label">
              <div class="top">
                <div class="lotBlock">
                  <div class="lotK">Lot #</div>
                  <div class="lotV">${esc(label.lote || "-")}</div>
                </div>
                <div class="barcodeBlock">
                  <div class="barcodeWrap">${barcodeHtml}</div>
                  <div class="ai">(00) ${esc(label.sscc)}</div>
                </div>
              </div>

              <div class="row product">${esc(productName)}</div>

              <div class="row meta">
                <div class="metaItem"><span class="k">Product of:</span> <span class="v">${esc(productOf || "-")}</span></div>
                <div class="metaItem qty"><span class="k">Quantity</span> <span class="qtyV">${esc(label.boxesCount || label.boxes_count || "-")}</span></div>
              </div>

              <div class="row detail">
                <div class="left">${esc(detailLine || "-")}</div>
                <div class="right"><span class="k">Pallet Tag #</span> <span class="v">${esc(label.palletTag || label.pallet_tag || "-")}</span> <span class="k">Serial #</span> <span class="v">${esc(serial)}</span></div>
              </div>

              <div class="row grower">
                <span class="k">Grown and Distributed by:</span>
                <span class="v">${esc(label.grower || "-")}</span>
              </div>

              <div class="row footerMeta">
                <span class="k">Package Date:</span>
                <span class="v">${esc(formatDate(label.packDate || label.pack_date))}</span>
              </div>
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
  body { margin: 0; font-family: "Segoe UI", Arial, Helvetica, sans-serif; color: #101828; }
  .sheet { width: 3.9in; height: 1.9in; page-break-after: always; break-after: page; }
  .sheet:last-child { page-break-after: auto; }
  .label {
    width: 100%;
    height: 100%;
    border: 1px solid #98a2b3;
    border-radius: 10px;
    padding: 0.06in 0.07in;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .top { display: grid; grid-template-columns: 1fr 1.42in; gap: 0.08in; }
  .lotK { font-size: 8pt; color: #667085; }
  .lotV { font-size: 19pt; font-weight: 800; line-height: 1; letter-spacing: 0.04em; margin-top: 0.01in; }
  .barcodeBlock { display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .barcodeWrap { width: 100%; background: #fff; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .barcodeWrap svg { width: 100% !important; height: 0.23in !important; }
  .barcodeWrap text { display: none; }
  .ai { font-size: 7.2pt; color: #475467; margin-top: 0.01in; font-weight: 600; }
  .row { border-top: 1px solid #eaecf0; }
  .product { font-size: 13pt; font-weight: 500; padding-top: 0.02in; margin-top: 0.015in; line-height: 1.1; }
  .meta { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 0.06in; padding-top: 0.01in; }
  .metaItem .k { font-size: 8.6pt; color: #667085; }
  .metaItem .v { font-size: 12pt; font-weight: 600; }
  .metaItem.qty { text-align: right; }
  .metaItem.qty .k { font-size: 8pt; color: #667085; margin-right: 0.02in; }
  .qtyV { font-size: 18pt; font-weight: 800; line-height: 1; }
  .detail { display: grid; grid-template-columns: 1fr auto; gap: 0.06in; align-items: baseline; padding-top: 0.01in; }
  .detail .left { font-size: 10pt; color: #344054; }
  .detail .right .k { font-size: 7.6pt; color: #667085; margin-right: 0.01in; }
  .detail .right .v { font-size: 10.6pt; font-weight: 700; }
  .grower { padding-top: 0.01in; display: flex; gap: 0.02in; align-items: baseline; }
  .grower .k { font-size: 8.6pt; color: #344054; }
  .grower .v { font-size: 10.4pt; color: #101828; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .footerMeta { padding-top: 0.01in; display: flex; gap: 0.03in; align-items: baseline; }
  .footerMeta .k { font-size: 7.8pt; color: #667085; }
  .footerMeta .v { font-size: 9.2pt; color: #344054; }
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
            <Barcode className='h-5 w-5 text-blue-600 dark:text-blue-400' />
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
                  if (node) barcodeRefs.current[label.id] = node;
                }}
              >
                <ReactBarcode
                  value={toGs1SsccBarcodeValue(label.sscc)}
                  format='CODE128'
                  width={0.92}
                  height={20}
                  margin={0}
                  displayValue={false}
                />
              </div>
            ))}
          </div>

          {labels.map((label) => {
            const productOf =
              `${label.productOfState || label.product_of_state || "-"} ${label.productOfCountry || label.product_of_country || ""}`.trim();
            const productName = label.productName || label.product_name || "-";
            const detailLine = [label.presentation || "", label.variety || ""]
              .filter(Boolean)
              .join(" · ");
            const serial =
              label.serialReference || label.serial_reference || "-";

            return (
              <div
                key={label.id}
                className='rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900'
              >
                <div className='grid grid-cols-[1fr_220px] gap-3'>
                  <div>
                    <p className='text-xs text-gray-500'>Lot #</p>
                    <p className='font-mono text-3xl font-bold leading-none tracking-wider text-gray-900 dark:text-white'>
                      {label.lote || "-"}
                    </p>
                  </div>
                  <div className='flex flex-col items-center justify-center'>
                    <ReactBarcode
                      value={toGs1SsccBarcodeValue(label.sscc)}
                      format='CODE128'
                      width={0.95}
                      height={22}
                      margin={0}
                      displayValue={false}
                    />
                    <p className='mt-1 text-xs font-medium text-gray-500'>
                      (00) {label.sscc}
                    </p>
                  </div>
                </div>

                <div className='mt-2 border-t border-gray-200 pt-2 dark:border-gray-700'>
                  <p className='text-2xl font-medium leading-tight text-gray-900 dark:text-white'>
                    {productName}
                  </p>
                </div>

                <div className='mt-1 grid grid-cols-[1fr_auto] items-end border-t border-gray-200 pt-1.5 dark:border-gray-700'>
                  <p className='text-sm text-gray-700 dark:text-gray-200'>
                    <span className='text-gray-500'>Product of:</span>{" "}
                    {productOf || "-"}
                  </p>
                  <p className='text-4xl font-bold leading-none text-gray-900 dark:text-white'>
                    {label.boxesCount || label.boxes_count || "-"}
                  </p>
                </div>

                <div className='mt-1.5 grid grid-cols-[1fr_auto] items-end border-t border-gray-200 pt-1.5 dark:border-gray-700'>
                  <p className='text-base text-gray-800 dark:text-gray-100'>
                    {detailLine || "-"}
                  </p>
                  <p className='text-right text-3xl font-bold leading-none text-gray-900 dark:text-white'>
                    {label.palletTag || label.pallet_tag || "-"}
                  </p>
                </div>

                <div className='mt-1 border-t border-gray-200 pt-1 dark:border-gray-700'>
                  <p className='text-sm text-gray-700 dark:text-gray-200'>
                    <span className='text-gray-500'>Serial #:</span> {serial}
                  </p>
                </div>

                <div className='mt-1.5 border-t border-gray-200 pt-1.5 dark:border-gray-700'>
                  <p className='text-base text-gray-800 dark:text-gray-100'>
                    <span className='font-medium'>
                      Grown and Distributed by:
                    </span>{" "}
                    {label.grower || "-"}
                  </p>
                </div>
              </div>
            );
          })}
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
  const { confirm, confirmDelete } = useConfirm();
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
    deleteManifest,
  } = useSsccLabels();

  const [file, setFile] = useState(null);
  const [companyPrefix, setCompanyPrefix] = useState("0853532007");
  const [extensionDigit, setExtensionDigit] = useState("0");
  const [serialStart, setSerialStart] = useState("");
  const [search, setSearch] = useState("");
  const [batchCode, setBatchCode] = useState("");
  const [previewRowsCount, setPreviewRowsCount] = useState(0);
  const [selectedIds, setSelectedIds] = useState([]);
  const [collapsedLoteGroups, setCollapsedLoteGroups] = useState({});
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showImportMetaModal, setShowImportMetaModal] = useState(false);
  const [importMeta, setImportMeta] = useState({
    lote: "",
    packDate: "",
    productOfCountry: "MX",
    productOfState: "",
  });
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
      productOfCountry: "MX",
      productOfState: "",
      labelsCount: "1",
    },
  ]);

  const selectedLabels = useMemo(() => {
    if (selectedIds.length === 0) return [];
    return labels.filter((item) => selectedIds.includes(item.id));
  }, [labels, selectedIds]);

  const labelsGroupedByLote = useMemo(() => {
    const groups = new Map();

    labels.forEach((item) => {
      const loteValue = String(item?.lote || "").trim();
      const groupKey = loteValue === "" ? "__SIN_LOTE__" : loteValue;

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          key: groupKey,
          displayLote: loteValue || "SIN LOTE / MANIFIESTO",
          loteValue: loteValue || null,
          items: [],
        });
      }

      groups.get(groupKey).items.push(item);
    });

    return Array.from(groups.values());
  }, [labels]);

  const loadLabels = useCallback(
    async ({ searchValue = "", batchCodeValue = "" } = {}) => {
      try {
        const normalizedSearch = String(searchValue || "").trim();
        const normalizedBatchCode = String(batchCodeValue || "").trim();

        await fetchLabels({
          search: normalizedSearch,
          ...(normalizedBatchCode ? { batch_code: normalizedBatchCode } : {}),
          per_page: 200,
        });
      } catch (error) {
        alert.error(error.message || "No fue posible cargar etiquetas.");
      }
    },
    [alert, fetchLabels],
  );

  const handleLoad = useCallback(async () => {
    await loadLabels({ searchValue: search, batchCodeValue: batchCode });
  }, [batchCode, loadLabels, search]);

  useEffect(() => {
    loadLabels();
  }, [loadLabels]);

  const runImport = useCallback(async () => {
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
        lote: importMeta.lote,
        packDate: importMeta.packDate,
        productOfCountry: importMeta.productOfCountry,
        productOfState: importMeta.productOfState,
      });

      const importedLabels = Array.isArray(result?.data?.labels)
        ? result.data.labels
        : [];
      setSelectedIds(importedLabels.map((item) => item.id));
      setBatchCode("");

      await loadLabels({ searchValue: search, batchCodeValue: "" });

      alert.success(
        `Importacion completada. Se generaron ${result?.data?.created || importedLabels.length} etiquetas.`,
      );
    } catch (error) {
      alert.error(error.message || "No fue posible importar el archivo.");
    }
  }, [
    alert,
    companyPrefix,
    extensionDigit,
    file,
    importExcel,
    importMeta.lote,
    importMeta.packDate,
    importMeta.productOfCountry,
    importMeta.productOfState,
    serialStart,
    loadLabels,
    search,
  ]);

  const handleImport = useCallback(() => {
    if (!file) {
      alert.warning("Selecciona un archivo de Excel o CSV para importar.");
      return;
    }

    setShowImportMetaModal(true);
  }, [alert, file]);

  const handleConfirmImport = useCallback(async () => {
    if (!importMeta.packDate) {
      alert.warning("Captura el Package Date para continuar.");
      return;
    }

    if (!importMeta.productOfCountry || !importMeta.productOfState) {
      alert.warning("Selecciona Product Of (pais y estado) para continuar.");
      return;
    }

    setShowImportMetaModal(false);
    await runImport();
  }, [
    alert,
    importMeta.packDate,
    importMeta.productOfCountry,
    importMeta.productOfState,
    runImport,
  ]);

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
        productOfCountry: "MX",
        productOfState: "",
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
        productOfCountry: row.productOfCountry || null,
        productOfState: row.productOfState || null,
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
          row.presentation ||
          row.productOfCountry ||
          row.productOfState,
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
        !row.productOfCountry ||
        !row.productOfState ||
        row.boxesCount < 1,
    );

    if (missingRequired) {
      alert.warning(
        "Cada fila manual requiere pallet tag/id, grower, cajas, package date, variedad, presentacion y product of (estado/pais).",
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

      const generatedLabels = Array.isArray(result?.data?.labels)
        ? result.data.labels
        : [];
      setSelectedIds(generatedLabels.map((item) => item.id));
      setBatchCode("");

      await loadLabels({ searchValue: search, batchCodeValue: "" });

      alert.success(
        `Generacion manual completada. Se crearon ${result?.data?.created || generatedLabels.length} etiquetas.`,
      );
    } catch (error) {
      alert.error(
        error.message || "No fue posible generar etiquetas manualmente.",
      );
    }
  }, [
    alert,
    companyPrefix,
    createManual,
    extensionDigit,
    manualRows,
    serialStart,
    loadLabels,
    search,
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

  const toggleLoteSelection = useCallback((items) => {
    const loteIds = items.map((item) => item.id);

    setSelectedIds((prev) => {
      const allSelected = loteIds.every((id) => prev.includes(id));
      if (allSelected) {
        return prev.filter((id) => !loteIds.includes(id));
      }

      const ids = new Set(prev);
      loteIds.forEach((id) => ids.add(id));
      return Array.from(ids);
    });
  }, []);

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

  const handleDeleteManifest = useCallback(
    async (group) => {
      const manifestName = group.displayLote;
      const confirmed = await confirm({
        title: "Eliminar manifiesto/lote",
        message: `Se eliminarán ${group.items.length} etiqueta${group.items.length !== 1 ? "s" : ""} del manifiesto/lote "${manifestName}". Esta acción no se puede deshacer.`,
        confirmText: "Eliminar todo",
        cancelText: "Cancelar",
        type: "danger",
      });
      if (!confirmed) return;

      try {
        const result = await deleteManifest(group.loteValue);
        const deleted = Number(result?.data?.deleted || 0);
        const groupIds = new Set(group.items.map((item) => item.id));

        setSelectedIds((prev) => prev.filter((id) => !groupIds.has(id)));

        await loadLabels({ searchValue: search, batchCodeValue: batchCode });

        if (deleted > 0) {
          alert.success(
            `Se eliminaron ${deleted} etiquetas del manifiesto/lote ${manifestName}.`,
          );
          return;
        }

        alert.warning(
          `No se encontraron etiquetas activas para el manifiesto/lote ${manifestName}.`,
        );
      } catch (error) {
        alert.error(
          error.message ||
            "No se pudieron eliminar las etiquetas del manifiesto/lote.",
        );
      }
    },
    [alert, batchCode, confirm, deleteManifest, loadLabels, search],
  );

  const handleMarkPrinted = useCallback(async () => {
    if (selectedIds.length === 0) {
      alert.warning(
        "Selecciona al menos una etiqueta para marcarla como impresa.",
      );
      return;
    }

    const confirmed = await confirm({
      title: "Marcar como impresas",
      message: `Se marcarán ${selectedIds.length} etiqueta${selectedIds.length !== 1 ? "s" : ""} como impresas. ¿Deseas continuar?`,
      confirmText: "Marcar impresas",
      cancelText: "Cancelar",
      type: "warning",
    });
    if (!confirmed) return;

    try {
      await markPrinted(selectedIds);
      alert.success("Etiquetas marcadas como impresas.");
      setShowPrintModal(false);
    } catch (error) {
      alert.error(error.message || "No fue posible marcar las etiquetas.");
    }
  }, [alert, confirm, markPrinted, selectedIds]);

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
                        Pack Style
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Size
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Label
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Cajas
                      </th>
                      <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                        Package Date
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
                          {row.packStyle ||
                            row.pack_style ||
                            row.presentation ||
                            "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.size || row.variety || "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.label ||
                            row.productName ||
                            row.product_name ||
                            "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {row.boxesCount ||
                            row.boxes_count ||
                            row.labelsCount ||
                            row.labels_count ||
                            "-"}
                        </td>
                        <td className='px-3 py-2 text-sm text-gray-800 dark:text-gray-200'>
                          {formatDate(row.packDate || row.pack_date)}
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
                <select
                  value={row.productOfCountry}
                  onChange={(event) => {
                    updateManualRow(
                      index,
                      "productOfCountry",
                      event.target.value,
                    );
                    updateManualRow(index, "productOfState", "");
                  }}
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                >
                  {PRODUCT_OF_COUNTRIES.map((option) => (
                    <option
                      key={`country-${option.value}`}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <select
                  value={row.productOfState}
                  onChange={(event) =>
                    updateManualRow(index, "productOfState", event.target.value)
                  }
                  className='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900'
                >
                  <option value=''>Product Of State *</option>
                  {getProductOfStates(row.productOfCountry).map((stateCode) => (
                    <option
                      key={`state-${row.productOfCountry}-${stateCode}`}
                      value={stateCode}
                    >
                      {stateCode}
                    </option>
                  ))}
                </select>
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

          {loading ? (
            <div className='rounded-xl border border-gray-200 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400'>
              Cargando etiquetas...
            </div>
          ) : labels.length === 0 ? (
            <div className='rounded-xl border border-gray-200 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400'>
              No hay etiquetas para mostrar. Importa un archivo para iniciar.
            </div>
          ) : (
            <div className='space-y-4'>
              <div className='rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-700/30'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='text-sm text-gray-600 dark:text-gray-300'>
                    Seleccionadas:{" "}
                    <span className='font-semibold'>{selectedIds.length}</span>{" "}
                    de <span className='font-semibold'>{labels.length}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <button
                      type='button'
                      onClick={toggleSelectAll}
                      className='rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-white dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700'
                    >
                      {selectedIds.length === labels.length
                        ? "Quitar todas"
                        : "Seleccionar todas"}
                    </button>
                    <button
                      type='button'
                      onClick={() => setSelectedIds([])}
                      disabled={selectedIds.length === 0}
                      className='rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-white disabled:opacity-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700'
                    >
                      Limpiar selección
                    </button>
                  </div>
                </div>
              </div>

              {labelsGroupedByLote.map((group) => {
                const isCollapsed = !!collapsedLoteGroups[group.key];
                const groupIds = group.items.map((item) => item.id);
                const selectedCount = groupIds.filter((id) =>
                  selectedIds.includes(id),
                ).length;

                return (
                  <div
                    key={`group-${group.key}`}
                    className='overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700'
                  >
                    <button
                      type='button'
                      onClick={() =>
                        setCollapsedLoteGroups((prev) => ({
                          ...prev,
                          [group.key]: !prev[group.key],
                        }))
                      }
                      className='w-full bg-gray-50 px-4 py-3 text-left hover:bg-gray-100 dark:bg-gray-700/40 dark:hover:bg-gray-700/70'
                    >
                      <div className='flex items-center justify-between gap-3'>
                        <div className='flex items-center gap-3'>
                          {isCollapsed ? (
                            <ChevronRight className='h-5 w-5 text-gray-500' />
                          ) : (
                            <ChevronDown className='h-5 w-5 text-gray-500' />
                          )}
                          <div>
                            <p className='text-sm font-semibold text-gray-800 dark:text-white'>
                              Lote / Manifiesto: {group.displayLote}
                            </p>
                            <p className='text-xs text-gray-500 dark:text-gray-400'>
                              {group.items.length} registro
                              {group.items.length !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>

                        <div className='text-right'>
                          <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                            {selectedCount}/{group.items.length} seleccionadas
                          </p>
                        </div>
                      </div>
                    </button>

                    {!isCollapsed && (
                      <div className='border-t border-gray-200 p-3 dark:border-gray-700'>
                        <div className='mb-2'>
                          <div className='flex flex-wrap items-center gap-2'>
                            <button
                              type='button'
                              onClick={() => toggleLoteSelection(group.items)}
                              className='rounded-md border border-gray-300 px-2.5 py-1 text-xs text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700'
                            >
                              {selectedCount === group.items.length
                                ? "Quitar selección del lote"
                                : "Seleccionar todo el lote"}
                            </button>
                            <button
                              type='button'
                              onClick={() => handleDeleteManifest(group)}
                              className='inline-flex items-center gap-1 rounded-md border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/30'
                              title='Eliminar todo el manifiesto'
                              aria-label='Eliminar todo el manifiesto'
                            >
                              <Trash2 className='h-3.5 w-3.5' />
                              Eliminar manifiesto
                            </button>
                          </div>
                        </div>

                        <div className='overflow-x-auto'>
                          <table className='w-full text-sm'>
                            <thead>
                              <tr className='bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-700/50 dark:text-gray-400'>
                                <th className='px-3 py-2'>Sel.</th>
                                <th className='px-3 py-2'>SSCC</th>
                                <th className='px-3 py-2'>Serial</th>
                                <th className='px-3 py-2'>Producto</th>
                                <th className='px-3 py-2'>Fecha</th>
                                <th className='px-3 py-2'>Estado</th>
                                <th className='px-3 py-2 text-right'>
                                  Acciones
                                </th>
                              </tr>
                            </thead>
                            <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                              {group.items.map((item) => (
                                <tr
                                  key={item.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30'
                                >
                                  <td className='px-3 py-2'>
                                    <input
                                      type='checkbox'
                                      checked={selectedIds.includes(item.id)}
                                      onChange={() => toggleSelection(item.id)}
                                      aria-label={`Seleccionar etiqueta ${item.sscc}`}
                                      className='h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                                    />
                                  </td>
                                  <td className='px-3 py-2 font-mono text-sm font-semibold text-gray-800 dark:text-gray-200'>
                                    {item.sscc}
                                  </td>
                                  <td className='px-3 py-2 font-mono text-sm text-gray-700 dark:text-gray-300'>
                                    {item.serialReference ||
                                      item.serial_reference ||
                                      "-"}
                                  </td>
                                  <td className='px-3 py-2 text-gray-700 dark:text-gray-300'>
                                    {item.productName ||
                                      item.productCode ||
                                      "-"}
                                  </td>
                                  <td className='px-3 py-2 text-gray-600 dark:text-gray-400'>
                                    {formatDate(item.packDate)}
                                  </td>
                                  <td className='px-3 py-2'>
                                    <span
                                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                                        item.status === "printed"
                                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                                      }`}
                                    >
                                      {item.status === "printed"
                                        ? "Impresa"
                                        : "Generada"}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2 text-right'>
                                    <button
                                      type='button'
                                      onClick={() => handleDelete(item.id)}
                                      className='inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-900/40'
                                      title='Eliminar etiqueta'
                                      aria-label='Eliminar etiqueta'
                                    >
                                      <Trash2 className='h-3.5 w-3.5' />
                                      Eliminar
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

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

      {showImportMetaModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4'>
          <div className='w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-800'>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
              Datos para importacion de etiquetas
            </h3>
            <p className='mt-1 text-sm text-gray-600 dark:text-gray-300'>
              Captura lote/manifiesto, package date y Product Of antes de
              generar.
            </p>

            <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div className='md:col-span-2'>
                <label
                  htmlFor='import-lote'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Lote o manifiesto
                </label>
                <input
                  id='import-lote'
                  type='text'
                  value={importMeta.lote}
                  onChange={(event) =>
                    setImportMeta((prev) => ({
                      ...prev,
                      lote: event.target.value,
                    }))
                  }
                  placeholder='Ej. LOTE-2026-001'
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                />
              </div>

              <div>
                <label
                  htmlFor='import-pack-date'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Package Date *
                </label>
                <input
                  id='import-pack-date'
                  type='date'
                  value={importMeta.packDate}
                  onChange={(event) =>
                    setImportMeta((prev) => ({
                      ...prev,
                      packDate: event.target.value,
                    }))
                  }
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                />
              </div>

              <div>
                <label
                  htmlFor='import-product-of-country'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Product Of Country *
                </label>
                <select
                  id='import-product-of-country'
                  value={importMeta.productOfCountry}
                  onChange={(event) =>
                    setImportMeta((prev) => ({
                      ...prev,
                      productOfCountry: event.target.value,
                      productOfState: "",
                    }))
                  }
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                >
                  {PRODUCT_OF_COUNTRIES.map((option) => (
                    <option
                      key={`import-country-${option.value}`}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className='md:col-span-2'>
                <label
                  htmlFor='import-product-of-state'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Product Of State *
                </label>
                <select
                  id='import-product-of-state'
                  value={importMeta.productOfState}
                  onChange={(event) =>
                    setImportMeta((prev) => ({
                      ...prev,
                      productOfState: event.target.value,
                    }))
                  }
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                >
                  <option value=''>Selecciona estado</option>
                  {getProductOfStates(importMeta.productOfCountry).map(
                    (stateCode) => (
                      <option
                        key={`import-state-${importMeta.productOfCountry}-${stateCode}`}
                        value={stateCode}
                      >
                        {stateCode}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            <div className='mt-5 flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700'>
              <button
                type='button'
                onClick={() => setShowImportMetaModal(false)}
                className='rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700'
              >
                Cancelar
              </button>
              <button
                type='button'
                onClick={handleConfirmImport}
                disabled={importing}
                className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60'
              >
                {importing ? "Importando..." : "Continuar e importar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

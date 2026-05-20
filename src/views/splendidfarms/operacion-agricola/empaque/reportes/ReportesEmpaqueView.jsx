import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Printer,
  Calendar,
  ClipboardList,
  Package,
  AlertCircle,
  X,
  Download,
  Loader2,
} from "lucide-react";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { Card, DynamicIcon } from "../../../../../components/sistema";
import { enterprisesAPI, fetchAPI } from "../../../../../services/api";
import {
  CierreEmpaqueModal,
  generateCierreEmpaqueReport,
  generateKardexEmpaqueReport,
} from "../../../../../utils/empaqueReporte";

const REPORTS = [
  {
    key: "cierre-dia",
    title: "Cierre del Día",
    description:
      "Reporte consolidado por fecha o rango: recepciones, lavado, proceso, producción, embarques, manifiestos, rezaga, salida de rezaga y calidad.",
    icon: ClipboardList,
    color: "indigo",
    available: true,
  },
  {
    key: "kardex",
    title: "Kardex de Empaque",
    description:
      "Reporte por productor con la misma estructura del cierre del día: totales, recepciones, pipeline, lavado, piso, producción, cuarto frío y rezagas.",
    icon: FileText,
    color: "purple",
    available: true,
  },
  {
    key: "manifiestos",
    title: "Manifiestos",
    description:
      "Listado de manifiestos por embarque con totales de pallets y cajas. Próximamente.",
    icon: Package,
    color: "blue",
    available: false,
  },
];

const colorMap = {
  indigo: {
    grad: "from-indigo-500 to-indigo-600",
    text: "text-indigo-600 dark:text-indigo-400",
    border: "hover:border-indigo-300 dark:hover:border-indigo-700",
  },
  purple: {
    grad: "from-purple-500 to-purple-600",
    text: "text-purple-600 dark:text-purple-400",
    border: "hover:border-purple-300 dark:hover:border-purple-700",
  },
  blue: {
    grad: "from-blue-500 to-blue-600",
    text: "text-blue-600 dark:text-blue-400",
    border: "hover:border-blue-300 dark:hover:border-blue-700",
  },
};

export function ReportesEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { submodule, enterprise } = useWorkspace();
  const alert = useAlert();

  const [cierreOpen, setCierreOpen] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [preview, setPreview] = useState(null); // { url, fileName, label }
  const [activeReport, setActiveReport] = useState(null);

  const [producers, setProducers] = useState([]);
  const [kardexLoading, setKardexLoading] = useState(false);
  const [kardexRows, setKardexRows] = useState([]);
  const [kardexFilters, setKardexFilters] = useState({
    producerId: "",
    dateFrom: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    dateTo: new Date().toISOString().split("T")[0],
  });

  const empaqueHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "operacion-agricola",
    "X-Module-Slug": "empaque",
    "X-Submodule-Slug": "reportes",
  };

  // Limpia blob URL al cerrar / desmontar
  useEffect(() => {
    return () => {
      if (preview?.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview?.url]);

  const handleSelect = (report) => {
    if (!report.available) {
      alert.info(`${report.title}: estará disponible próximamente.`);
      return;
    }
    if (report.key === "cierre-dia") {
      if (!temporadaActiva?.id) {
        alert.error("Selecciona una temporada para generar el cierre");
        return;
      }
      setCierreOpen(true);
      return;
    }

    if (report.key === "kardex") {
      setActiveReport("kardex");
      if (producers.length === 0) {
        fetchProducers();
      }
    }
  };

  const fetchProducers = async () => {
    try {
      const result = await fetchAPI(
        "/splendidfarms/administration/agricola/productores",
        {
          headers: empaqueHeaders,
        },
      );
      const list = Array.isArray(result?.data?.data)
        ? result.data.data
        : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];
      setProducers(list);
    } catch (err) {
      setProducers([]);
      alert.error(err?.message || "No se pudieron cargar los productores");
    }
  };

  const loadKardex = async () => {
    if (!kardexFilters.producerId) {
      alert.error("Selecciona un productor para consultar el kardex");
      return;
    }

    setKardexLoading(true);
    try {
      const queryString = new URLSearchParams({
        date_from: kardexFilters.dateFrom,
        date_to: kardexFilters.dateTo,
      }).toString();

      const endpoint = `/splendidfarms/inventario/reportes/kardex-productor/${kardexFilters.producerId}?${queryString}`;

      const result = await fetchAPI(endpoint, {
        headers: empaqueHeaders,
      });

      const rows = Array.isArray(result?.data?.data)
        ? result.data.data
        : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];
      setKardexRows(rows);
      return rows;
    } catch (err) {
      setKardexRows([]);
      alert.error(err?.message || "No se pudo cargar el kardex por productor");
      return [];
    } finally {
      setKardexLoading(false);
    }
  };

  const getSelectedProducer = () =>
    producers.find((p) => String(p.id) === String(kardexFilters.producerId));

  const handlePrintKardex = async () => {
    const producer = getSelectedProducer();
    if (!producer) {
      alert.error("Selecciona un productor para generar el PDF");
      return;
    }

    setPrinting(true);
    try {
      let empresaLogoUrl = null;
      if (enterprise?.id) {
        try {
          const res = await enterprisesAPI.getLogoData(enterprise.id);
          empresaLogoUrl =
            res?.data?.logoDataUrl || res?.data?.logo_data_url || null;
        } catch {
          // continuar sin logo de empresa
        }
      }

      let sentinelLogoUrl = null;
      try {
        const response = await fetch("/img/logos/sentinel-icon.png");
        const blob = await response.blob();
        sentinelLogoUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      } catch {
        // continuar sin logo de Sentinel
      }

      const label = `Kardex del ${kardexFilters.dateFrom} al ${kardexFilters.dateTo}`;
      const producerFullName =
        `${producer?.nombre || ""} ${producer?.apellido || ""}`.trim();
      const result = await generateKardexEmpaqueReport({
        from: kardexFilters.dateFrom,
        to: kardexFilters.dateTo,
        label: `${label} · ${producerFullName || "Productor"}`,
        temporada: temporadaActiva,
        empaque: empaqueActivo,
        producer,
        empresaLogoUrl,
        sentinelLogoUrl,
      });

      if (preview?.url) URL.revokeObjectURL(preview.url);
      setPreview({
        url: result.url,
        fileName: result.fileName,
        label,
      });
      alert.success("PDF de kardex generado correctamente");
    } catch (err) {
      alert.error(err?.message || "No se pudo generar el PDF de kardex");
    } finally {
      setPrinting(false);
    }
  };

  const handlePrintCierre = async ({ from, to, label }) => {
    setPrinting(true);
    try {
      // Obtener logo de la empresa
      let empresaLogoUrl = null;
      if (enterprise?.id) {
        try {
          const res = await enterprisesAPI.getLogoData(enterprise.id);
          empresaLogoUrl =
            res?.data?.logoDataUrl || res?.data?.logo_data_url || null;
        } catch {
          // continuar sin logo de empresa
        }
      }

      // Obtener logo del sistema Sentinel
      let sentinelLogoUrl = null;
      try {
        const response = await fetch("/img/logos/sentinel-icon.png");
        const blob = await response.blob();
        sentinelLogoUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      } catch {
        // continuar sin logo de Sentinel
      }

      const result = await generateCierreEmpaqueReport({
        from,
        to,
        label,
        temporada: temporadaActiva,
        empaque: empaqueActivo,
        empresaLogoUrl,
        sentinelLogoUrl,
      });

      // Liberar preview anterior si existía
      if (preview?.url) URL.revokeObjectURL(preview.url);

      setPreview({
        url: result.url,
        fileName: result.fileName,
        label,
      });
      setCierreOpen(false);
      alert.success("Reporte generado, vista previa lista");
    } catch (err) {
      alert.error(err?.message || "No se pudo generar el reporte de cierre");
    } finally {
      setPrinting(false);
    }
  };

  const handleClosePreview = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreview(null);
  };

  const handleDownload = () => {
    if (!preview) return;
    const a = document.createElement("a");
    a.href = preview.url;
    a.download = preview.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrintPreview = () => {
    if (!preview) return;
    const w = window.open(preview.url, "_blank");
    if (!w) alert.error("Habilita popups para imprimir el reporte");
  };

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para acceder a los reportes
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
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/25'>
            <DynamicIcon
              name={submodule?.icon || "FileText"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Reportes de Empaque"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Temporada:{" "}
              <span className='font-semibold'>
                {temporadaActiva?.nombre || "—"}
              </span>{" "}
              · Planta:{" "}
              <span className='font-semibold'>
                {empaqueActivo?.name || "Todas"}
              </span>
            </p>
          </div>
        </div>
      </div>

      {!empaqueActivo?.id && (
        <div className='flex items-center gap-2 p-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-sm'>
          <AlertCircle className='w-4 h-4' />
          No hay planta empacadora seleccionada. Los reportes incluirán todas
          las plantas accesibles en la temporada.
        </div>
      )}

      {/* Galería de reportes */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {REPORTS.map((r) => {
          const c = colorMap[r.color] || colorMap.indigo;
          const Icon = r.icon;
          return (
            <motion.button
              key={r.key}
              whileHover={{ y: -2 }}
              onClick={() => handleSelect(r)}
              className={`group text-left rounded-2xl border border-gray-200 dark:border-gray-700 ${c.border} bg-white dark:bg-gray-800 p-5 transition shadow-sm hover:shadow-lg ${
                r.available ? "" : "opacity-70"
              }`}
            >
              <div className='flex items-start justify-between'>
                <div
                  className={`p-3 rounded-xl bg-linear-to-br ${c.grad} shadow-md`}
                >
                  <Icon className='w-6 h-6 text-white' />
                </div>
                {r.available ? (
                  <span className='text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'>
                    Disponible
                  </span>
                ) : (
                  <span className='text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'>
                    Próximamente
                  </span>
                )}
              </div>
              <h3 className='mt-4 text-lg font-semibold text-gray-900 dark:text-white'>
                {r.title}
              </h3>
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-3'>
                {r.description}
              </p>
              <div
                className={`mt-4 inline-flex items-center gap-2 text-sm font-medium ${c.text}`}
              >
                <Printer className='w-4 h-4' />
                {r.available ? "Generar e imprimir" : "Disponible próximamente"}
              </div>
            </motion.button>
          );
        })}
      </div>

      <CierreEmpaqueModal
        isOpen={cierreOpen}
        onClose={() => setCierreOpen(false)}
        onPrint={handlePrintCierre}
        loading={printing}
      />

      {activeReport === "kardex" && (
        <Card className='p-4 space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
                Kardex por Productor
              </h3>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                El PDF se genera con la misma estructura del Cierre del Día,
                filtrado por productor.
              </p>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-4 gap-3'>
            <div className='md:col-span-2'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Productor
              </label>
              <select
                value={kardexFilters.producerId}
                onChange={(e) =>
                  setKardexFilters((prev) => ({
                    ...prev,
                    producerId: e.target.value,
                  }))
                }
                className='w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm'
              >
                <option value=''>Seleccionar productor</option>
                {producers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                    {p.apellido ? ` ${p.apellido}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Desde
              </label>
              <input
                type='date'
                value={kardexFilters.dateFrom}
                onChange={(e) =>
                  setKardexFilters((prev) => ({
                    ...prev,
                    dateFrom: e.target.value,
                  }))
                }
                className='w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm'
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Hasta
              </label>
              <input
                type='date'
                value={kardexFilters.dateTo}
                onChange={(e) =>
                  setKardexFilters((prev) => ({
                    ...prev,
                    dateTo: e.target.value,
                  }))
                }
                className='w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm'
              />
            </div>
          </div>

          <div className='flex gap-2'>
            <button
              type='button'
              onClick={loadKardex}
              className='inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-medium'
            >
              {kardexLoading ? (
                <Loader2 className='w-4 h-4 animate-spin' />
              ) : null}
              Consultar kardex
            </button>
            <button
              type='button'
              onClick={handlePrintKardex}
              disabled={printing || !kardexFilters.producerId}
              className='inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 text-sm font-medium'
            >
              {printing ? (
                <Loader2 className='w-4 h-4 animate-spin' />
              ) : (
                <Printer className='w-4 h-4' />
              )}
              Generar PDF
            </button>
          </div>

          <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider'>
                    Fecha
                  </th>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider'>
                    Articulo
                  </th>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider'>
                    Tipo
                  </th>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider'>
                    Referencia
                  </th>
                  <th className='px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider'>
                    Entrada
                  </th>
                  <th className='px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider'>
                    Salida
                  </th>
                  <th className='px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider'>
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {kardexRows.map((row) => (
                  <tr
                    key={row.id}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  >
                    <td className='px-3 py-2'>
                      {row.movementDate
                        ? new Date(row.movementDate).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className='px-3 py-2'>{row.product?.name || "-"}</td>
                    <td className='px-3 py-2'>{row.transactionType || "-"}</td>
                    <td className='px-3 py-2'>{row.documentNumber || "-"}</td>
                    <td className='px-3 py-2 text-right text-emerald-600'>
                      {row.transactionType === "increase" ? row.quantity : ""}
                    </td>
                    <td className='px-3 py-2 text-right text-red-600'>
                      {row.transactionType === "decrease" ? row.quantity : ""}
                    </td>
                    <td className='px-3 py-2 text-right'>
                      {row.balanceQuantity ?? "-"}
                    </td>
                  </tr>
                ))}
                {!kardexLoading && kardexRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className='px-3 py-8 text-center text-gray-500 dark:text-gray-400'
                    >
                      Sin movimientos para los filtros seleccionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal de vista previa del PDF */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-70 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 md:p-6'
            onClick={handleClosePreview}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.18 }}
              className='bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl h-[92vh] overflow-hidden flex flex-col'
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header del modal */}
              <div className='flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-600 to-indigo-700'>
                <div className='flex items-center gap-3 text-white min-w-0'>
                  <div className='p-2 rounded-lg bg-white/15'>
                    <FileText className='w-5 h-5' />
                  </div>
                  <div className='min-w-0'>
                    <h3 className='font-semibold truncate'>
                      Vista previa · Cierre de Empaque
                    </h3>
                    <p className='text-xs text-indigo-100 truncate'>
                      {preview.label}
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <button
                    onClick={handleDownload}
                    className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition'
                  >
                    <Download className='w-4 h-4' />
                    <span className='hidden sm:inline'>Descargar</span>
                  </button>
                  <button
                    onClick={handlePrintPreview}
                    className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition'
                  >
                    <Printer className='w-4 h-4' />
                    <span className='hidden sm:inline'>Imprimir</span>
                  </button>
                  <button
                    onClick={handleClosePreview}
                    className='p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition'
                    aria-label='Cerrar vista previa'
                  >
                    <X className='w-4 h-4' />
                  </button>
                </div>
              </div>

              {/* Iframe con PDF */}
              <div className='flex-1 bg-gray-100 dark:bg-gray-950'>
                <iframe
                  src={preview.url}
                  title={preview.fileName}
                  className='w-full h-full border-0'
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {printing && !preview && (
        <div className='fixed inset-0 z-80 bg-black/60 backdrop-blur-sm flex items-center justify-center'>
          <div className='bg-white dark:bg-gray-800 rounded-xl px-6 py-4 flex items-center gap-3 shadow-xl'>
            <Loader2 className='w-5 h-5 text-indigo-600 animate-spin' />
            <span className='text-sm font-medium text-gray-800 dark:text-gray-100'>
              Generando reporte PDF...
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default ReportesEmpaqueView;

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
import {
  enterprisesAPI,
  fetchAPI,
  getCurrentEnterpriseSlug,
} from "../../../../../services/api";
import { brand } from "../../../../../brand.config";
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
  const [kardexOpen, setKardexOpen] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [preview, setPreview] = useState(null); // { url, fileName, label, title }

  const [producers, setProducers] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [kardexFilters, setKardexFilters] = useState({
    producerId: "",
    varietyId: "",
    dateFrom: "",
    dateTo: new Date().toISOString().split("T")[0],
  });

  const getSeasonStartDate = () => {
    const raw =
      temporadaActiva?.fecha_inicio ||
      temporadaActiva?.fechaInicio ||
      temporadaActiva?.start_date ||
      "";

    if (!raw) return "";
    const match = String(raw).match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : "";
  };

  const empaqueHeaders = {
    "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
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
      const seasonStart = getSeasonStartDate();
      setKardexFilters((prev) => ({
        ...prev,
        dateFrom:
          seasonStart ||
          prev.dateFrom ||
          new Date().toISOString().split("T")[0],
      }));
      setKardexOpen(true);
      if (producers.length === 0) {
        fetchProducers();
      }
      if (varieties.length === 0) {
        fetchVarieties();
      }
    }
  };

  const fetchProducers = async () => {
    if (!temporadaActiva?.id) {
      setProducers([]);
      return;
    }

    try {
      const result = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporadaActiva.id}/productores`,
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

      const asignadosActivos = list.filter((p) => p?.is_active !== false);
      setProducers(asignadosActivos);

      if (
        kardexFilters.producerId &&
        !asignadosActivos.some(
          (p) => String(p.id) === String(kardexFilters.producerId),
        )
      ) {
        setKardexFilters((prev) => ({ ...prev, producerId: "" }));
      }
    } catch (err) {
      setProducers([]);
      alert.error(err?.message || "No se pudieron cargar los productores");
    }
  };

  const fetchVarieties = async () => {
    const cultivoId =
      temporadaActiva?.cultivo?.id ||
      temporadaActiva?.cultivoId ||
      temporadaActiva?.cultivo_id ||
      null;

    if (!cultivoId) {
      setVarieties([]);
      return;
    }

    try {
      const result = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/catalogos/variedades?cultivo_id=${cultivoId}`,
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

      setVarieties(list);

      if (
        kardexFilters.varietyId &&
        !list.some((v) => String(v.id) === String(kardexFilters.varietyId))
      ) {
        setKardexFilters((prev) => ({ ...prev, varietyId: "" }));
      }
    } catch (err) {
      setVarieties([]);
      alert.error(err?.message || "No se pudieron cargar las variedades");
    }
  };

  const getSelectedProducer = () =>
    producers.find((p) => String(p.id) === String(kardexFilters.producerId));

  const getSelectedVariety = () =>
    varieties.find((v) => String(v.id) === String(kardexFilters.varietyId));

  const handlePrintKardex = async () => {
    const producer = getSelectedProducer();
    if (!producer) {
      alert.error("Selecciona un productor para generar el PDF");
      return;
    }

    const seasonStart = getSeasonStartDate();
    const effectiveFrom = seasonStart || kardexFilters.dateFrom;

    if (!effectiveFrom) {
      alert.error("No se pudo determinar la fecha de inicio de temporada");
      return;
    }

    if (kardexFilters.dateFrom && kardexFilters.dateTo) {
      const from = new Date(effectiveFrom);
      const to = new Date(kardexFilters.dateTo);
      if (from > to) {
        alert.error("El rango de fechas no es válido");
        return;
      }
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
        const response = await fetch(brand.logoUrl);
        const blob = await response.blob();
        sentinelLogoUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      } catch {
        // continuar sin logo de Sentinel
      }

      const variety = getSelectedVariety();
      const label = `Kardex del ${effectiveFrom} al ${kardexFilters.dateTo}`;
      const producerFullName =
        `${producer?.nombre || ""} ${producer?.apellido || ""}`.trim();
      const labelSuffix = [producerFullName || "Productor", variety?.nombre]
        .filter(Boolean)
        .join(" · ");
      const result = await generateKardexEmpaqueReport({
        from: effectiveFrom,
        to: kardexFilters.dateTo,
        label: `${label} · ${labelSuffix}`,
        temporada: temporadaActiva,
        empaque: empaqueActivo,
        producer,
        variety,
        empresaLogoUrl,
        sentinelLogoUrl,
      });

      if (preview?.url) URL.revokeObjectURL(preview.url);
      setPreview({
        url: result.url,
        fileName: result.fileName,
        label,
        title: "Kardex de Empaque",
      });
      setKardexOpen(false);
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

      // Obtener logo de marca para el encabezado del PDF
      let sentinelLogoUrl = null;
      try {
        const response = await fetch(brand.logoUrl);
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
        title: "Cierre de Empaque",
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

      <AnimatePresence>
        {kardexOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-60 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4'
            onClick={() => setKardexOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className='w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden'
              onClick={(e) => e.stopPropagation()}
            >
              <div className='flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-purple-600 to-purple-700'>
                <div className='flex items-center gap-3 text-white'>
                  <div className='p-2 rounded-lg bg-white/15'>
                    <FileText className='w-5 h-5' />
                  </div>
                  <div>
                    <h3 className='font-semibold'>Generar Kardex de Empaque</h3>
                    <p className='text-xs text-purple-100'>
                      Selecciona productor, variedad (opcional) y rango de fechas
                    </p>
                  </div>
                </div>
                <button
                  type='button'
                  onClick={() => setKardexOpen(false)}
                  className='p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition'
                  aria-label='Cerrar modal de kardex'
                >
                  <X className='w-4 h-4' />
                </button>
              </div>

              <div className='p-5 space-y-4'>
                <div>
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
                    Variedad
                  </label>
                  <select
                    value={kardexFilters.varietyId}
                    onChange={(e) =>
                      setKardexFilters((prev) => ({
                        ...prev,
                        varietyId: e.target.value,
                      }))
                    }
                    className='w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm'
                  >
                    <option value=''>Todas las variedades</option>
                    {varieties.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Desde (inicio de temporada)
                    </label>
                    <input
                      type='date'
                      value={kardexFilters.dateFrom}
                      disabled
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
              </div>

              <div className='px-5 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-end gap-2'>
                <button
                  type='button'
                  onClick={() => setKardexOpen(false)}
                  className='inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition'
                >
                  Cancelar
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                      Vista previa · {preview.title || "Reporte de Empaque"}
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

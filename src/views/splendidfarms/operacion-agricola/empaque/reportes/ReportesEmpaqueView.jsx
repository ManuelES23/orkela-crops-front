import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Printer,
  Calendar,
  ClipboardList,
  Package,
  AlertCircle,
} from "lucide-react";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { Card, DynamicIcon } from "../../../../../components/sistema";
import {
  CierreEmpaqueModal,
  generateCierreEmpaqueReport,
} from "../../../../../utils/empaqueReporte";

const REPORTS = [
  {
    key: "cierre-dia",
    title: "Cierre del Día",
    description:
      "Reporte consolidado por fecha o rango: recepciones, lavado, proceso, producción, embarques, manifiestos, rezaga, venta de rezaga y calidad.",
    icon: ClipboardList,
    color: "indigo",
    available: true,
  },
  {
    key: "kardex",
    title: "Kardex de Empaque",
    description:
      "Kardex de movimientos de fruta y pallets dentro del proceso de empaque. Próximamente.",
    icon: FileText,
    color: "purple",
    available: false,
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
  const { submodule } = useWorkspace();
  const alert = useAlert();

  const [cierreOpen, setCierreOpen] = useState(false);
  const [printing, setPrinting] = useState(false);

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
    }
  };

  const handlePrintCierre = async ({ from, to, label }) => {
    setPrinting(true);
    try {
      await generateCierreEmpaqueReport({
        from,
        to,
        label,
        temporada: temporadaActiva,
        empaque: empaqueActivo,
      });
      setCierreOpen(false);
      alert.success("Reporte de cierre generado");
    } catch (err) {
      alert.error(err?.message || "No se pudo generar el reporte de cierre");
    } finally {
      setPrinting(false);
    }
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
    </motion.div>
  );
}

export default ReportesEmpaqueView;

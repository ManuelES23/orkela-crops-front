import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Package,
  PackageOpen,
  Truck,
  Droplets,
  Layers,
  Trash2,
  ShoppingCart,
  ClipboardCheck,
  Snowflake,
  Weight,
  Hash,
  TrendingUp,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useDashboardEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

const fmtNum = (n, dec = 0) =>
  Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });

const fmtKg = (n) => `${fmtNum(n, 1)} kg`;
const fmtMoney = (n) =>
  `$${Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const KpiCard = ({ icon: Icon, label, value, sub, color = "indigo" }) => {
  const colorMap = {
    indigo: {
      bg: "bg-indigo-100 dark:bg-indigo-900/40",
      text: "text-indigo-600 dark:text-indigo-400",
      border: "border-indigo-200 dark:border-indigo-800",
    },
    emerald: {
      bg: "bg-emerald-100 dark:bg-emerald-900/40",
      text: "text-emerald-600 dark:text-emerald-400",
      border: "border-emerald-200 dark:border-emerald-800",
    },
    blue: {
      bg: "bg-blue-100 dark:bg-blue-900/40",
      text: "text-blue-600 dark:text-blue-400",
      border: "border-blue-200 dark:border-blue-800",
    },
    purple: {
      bg: "bg-purple-100 dark:bg-purple-900/40",
      text: "text-purple-600 dark:text-purple-400",
      border: "border-purple-200 dark:border-purple-800",
    },
    amber: {
      bg: "bg-amber-100 dark:bg-amber-900/40",
      text: "text-amber-600 dark:text-amber-400",
      border: "border-amber-200 dark:border-amber-800",
    },
    rose: {
      bg: "bg-rose-100 dark:bg-rose-900/40",
      text: "text-rose-600 dark:text-rose-400",
      border: "border-rose-200 dark:border-rose-800",
    },
    sky: {
      bg: "bg-sky-100 dark:bg-sky-900/40",
      text: "text-sky-600 dark:text-sky-400",
      border: "border-sky-200 dark:border-sky-800",
    },
    teal: {
      bg: "bg-teal-100 dark:bg-teal-900/40",
      text: "text-teal-600 dark:text-teal-400",
      border: "border-teal-200 dark:border-teal-800",
    },
  };
  const c = colorMap[color] || colorMap.indigo;
  return (
    <Card className={`p-4 ${c.border}`}>
      <div className='flex items-start gap-3'>
        <div className={`p-2 rounded-lg ${c.bg}`}>
          <Icon className={`w-5 h-5 ${c.text}`} />
        </div>
        <div className='flex-1 min-w-0'>
          <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
            {label}
          </p>
          <p className={`text-2xl font-bold ${c.text} truncate`}>{value}</p>
          {sub && (
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate'>
              {sub}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};

const SectionTitle = ({ icon: Icon, title, accent = "indigo" }) => (
  <div className='flex items-center gap-2 mb-3'>
    <Icon className={`w-5 h-5 text-${accent}-600 dark:text-${accent}-400`} />
    <h2 className='text-lg font-semibold text-gray-800 dark:text-white'>
      {title}
    </h2>
  </div>
);

export function DashboardEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { submodule } = useWorkspace();

  const { metrics, loading, error, refresh } = useDashboardEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
  );

  const lavadoStages = useMemo(
    () => [
      {
        key: "lavando",
        label: "Lavando",
        value: metrics.lavado?.lavando ?? 0,
        color: "blue",
      },
      {
        key: "lavado",
        label: "Lavado",
        value: metrics.lavado?.lavado ?? 0,
        color: "sky",
      },
      {
        key: "hidrotermico",
        label: "Hidrotérmico",
        value: metrics.lavado?.hidrotermico ?? 0,
        color: "amber",
      },
      {
        key: "enfriando",
        label: "Enfriando",
        value: metrics.lavado?.enfriando ?? 0,
        color: "teal",
      },
      {
        key: "listoProduccion",
        label: "Listo Producción",
        value: metrics.lavado?.listoProduccion ?? 0,
        color: "emerald",
      },
    ],
    [metrics.lavado],
  );

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para ver el dashboard de empaque
          </p>
        </Card>
      </div>
    );
  }

  if (loading && !metrics?.recepciones) {
    return <LoadingScreen message='Cargando métricas de empaque...' />;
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
              name={submodule?.icon || "LayoutDashboard"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Dashboard de Empaque"}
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
        <button
          onClick={refresh}
          disabled={loading}
          className='inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50'
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      {error && (
        <div className='flex items-center gap-2 p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm'>
          <AlertCircle className='w-4 h-4' />
          {error}
        </div>
      )}

      {/* HOY */}
      <section>
        <SectionTitle icon={Calendar} title='Hoy' accent='indigo' />
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
          <KpiCard
            icon={PackageOpen}
            label='Recepciones'
            value={fmtNum(metrics.recepciones?.hoy?.count)}
            sub={`${fmtKg(metrics.recepciones?.hoy?.pesoKg)} · ${fmtNum(metrics.recepciones?.hoy?.cantidad)} uds`}
            color='indigo'
          />
          <KpiCard
            icon={Package}
            label='Producción'
            value={`${fmtNum(metrics.produccion?.hoy?.pallets)} pallets`}
            sub={`${fmtNum(metrics.produccion?.hoy?.cajas)} cajas · ${fmtKg(metrics.produccion?.hoy?.pesoKg)}`}
            color='emerald'
          />
          <KpiCard
            icon={Truck}
            label='Embarques'
            value={`${fmtNum(metrics.embarques?.hoy?.pallets)} pallets`}
            sub={`${metrics.embarques?.hoy?.count || 0} embarques · ${metrics.embarques?.hoy?.manifiestos || 0} manifiestos`}
            color='blue'
          />
          <KpiCard
            icon={ShoppingCart}
            label='Venta de Rezaga'
            value={fmtMoney(metrics.rezaga?.hoy?.montoVenta)}
            sub={`${fmtKg(metrics.rezaga?.hoy?.vendidaKg)} vendidos`}
            color='amber'
          />
        </div>
      </section>

      {/* TEMPORADA */}
      <section>
        <SectionTitle icon={TrendingUp} title='Temporada' accent='emerald' />
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
          <KpiCard
            icon={PackageOpen}
            label='Recepciones'
            value={fmtNum(metrics.recepciones?.temporada?.count)}
            sub={fmtKg(metrics.recepciones?.temporada?.pesoKg)}
            color='indigo'
          />
          <KpiCard
            icon={Hash}
            label='Productores'
            value={fmtNum(metrics.recepciones?.temporada?.productores)}
            sub='únicos en temporada'
            color='purple'
          />
          <KpiCard
            icon={Package}
            label='Pallets producidos'
            value={fmtNum(metrics.produccion?.temporada?.pallets)}
            sub={`${fmtNum(metrics.produccion?.temporada?.cajas)} cajas`}
            color='emerald'
          />
          <KpiCard
            icon={Weight}
            label='Peso producido'
            value={fmtKg(metrics.produccion?.temporada?.pesoKg)}
            sub='peso neto temporada'
            color='teal'
          />
          <KpiCard
            icon={Truck}
            label='Embarcado'
            value={`${fmtNum(metrics.embarques?.temporada?.pallets)} pallets`}
            sub={`${metrics.embarques?.temporada?.count || 0} embarques · ${metrics.embarques?.temporada?.manifiestos || 0} manifiestos`}
            color='blue'
          />
          <KpiCard
            icon={Snowflake}
            label='En Cuarto Frío'
            value={`${fmtNum(metrics.produccion?.enCuartoFrio)} pallets`}
            sub='snapshot actual'
            color='sky'
          />
          <KpiCard
            icon={Trash2}
            label='Rezaga generada'
            value={fmtKg(metrics.rezaga?.generadaTotalKg)}
            sub={`${fmtKg(metrics.rezaga?.enAlmacenKg)} pendientes`}
            color='rose'
          />
          <KpiCard
            icon={ClipboardCheck}
            label='% Cumple promedio'
            value={
              metrics.calidad?.promedioCumple !== null &&
              metrics.calidad?.promedioCumple !== undefined
                ? `${metrics.calidad.promedioCumple.toFixed(1)}%`
                : "—"
            }
            sub={`${metrics.calidad?.muestreosTemporada || 0} muestreos · ${metrics.calidad?.muestrasTomadas || 0} muestras`}
            color='amber'
          />
        </div>
      </section>

      {/* PIPELINE LAVADO */}
      <section>
        <SectionTitle
          icon={Droplets}
          title='Pipeline de Lavado'
          accent='blue'
        />
        <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3'>
          {lavadoStages.map((s) => (
            <KpiCard
              key={s.key}
              icon={Droplets}
              label={s.label}
              value={fmtNum(s.value)}
              color={s.color}
            />
          ))}
          <KpiCard
            icon={AlertCircle}
            label='Pendientes'
            value={fmtNum(metrics.lavado?.pendientes)}
            sub='sin lavado iniciado'
            color='rose'
          />
        </div>
      </section>

      {/* PROCESO */}
      <section>
        <SectionTitle
          icon={Layers}
          title='Proceso (Piso) — por estado'
          accent='purple'
        />
        <Card className='p-4'>
          {Object.keys(metrics.procesoPorStatus || {}).length === 0 ? (
            <p className='text-sm text-gray-500 dark:text-gray-400 text-center py-4'>
              Sin registros de proceso en la temporada
            </p>
          ) : (
            <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3'>
              {Object.entries(metrics.procesoPorStatus).map(([k, v]) => (
                <div
                  key={k}
                  className='border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-center'
                >
                  <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    {k.replace(/_/g, " ")}
                  </p>
                  <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
                    {fmtNum(v)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* REZAGA */}
      <section>
        <SectionTitle icon={Trash2} title='Rezaga' accent='rose' />
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
          <KpiCard
            icon={Trash2}
            label='Generada'
            value={fmtKg(metrics.rezaga?.generadaTotalKg)}
            color='rose'
          />
          <KpiCard
            icon={ShoppingCart}
            label='Vendida'
            value={fmtKg(metrics.rezaga?.vendidaTotalKg)}
            color='amber'
          />
          <KpiCard
            icon={Package}
            label='En Almacén'
            value={fmtKg(metrics.rezaga?.enAlmacenKg)}
            sub='pendiente venta'
            color='purple'
          />
          <KpiCard
            icon={ShoppingCart}
            label='Monto venta total'
            value={fmtMoney(metrics.rezaga?.ventaTotalMonto)}
            color='emerald'
          />
        </div>
      </section>
    </motion.div>
  );
}

export default DashboardEmpaqueView;

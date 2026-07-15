import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Layers,
  Package,
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  BarChart3,
  Leaf,
  RefreshCw,
} from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useDashboardCosecha } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import { RendimientoLoteCard } from "../../../../../components/splendidfarms/operacion-agricola/cosecha/RendimientoLoteCard";

const fmtNum = (value, decimals = 2) =>
  Number(value || 0).toLocaleString("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const fmtInt = (value) => Number(value || 0).toLocaleString("es-MX");

const fmtMoney = (value) =>
  Number(value || 0).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const MetricCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "blue",
}) => {
  const accentStyles = {
    blue: "from-blue-500 to-cyan-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/30",
    emerald:
      "from-emerald-500 to-teal-500 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30",
    amber:
      "from-amber-500 to-orange-500 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30",
    violet:
      "from-violet-500 to-fuchsia-500 text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/30",
    rose: "from-rose-500 to-red-500 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30",
    lime: "from-lime-500 to-green-500 text-lime-700 dark:text-lime-300 bg-lime-50 dark:bg-lime-950/30",
  };

  const style = accentStyles[accent] || accentStyles.blue;

  return (
    <Card className='p-4 border border-gray-200 dark:border-gray-700'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400'>
            {title}
          </p>
          <p className='text-2xl font-bold text-gray-900 dark:text-white mt-1'>
            {value}
          </p>
          {subtitle ? (
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
              {subtitle}
            </p>
          ) : null}
        </div>
        <div className={`p-2.5 rounded-xl bg-linear-to-br ${style}`}>
          <Icon className='w-5 h-5' />
        </div>
      </div>
    </Card>
  );
};

const SectionHeader = ({ title, description, icon: Icon }) => (
  <div className='flex items-start gap-3'>
    <div className='p-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700'>
      <Icon className='w-4 h-4 text-gray-700 dark:text-gray-300' />
    </div>
    <div>
      <h2 className='text-lg font-semibold text-gray-900 dark:text-white'>
        {title}
      </h2>
      <p className='text-sm text-gray-600 dark:text-gray-400'>{description}</p>
    </div>
  </div>
);

const TabButton = ({ active, onClick, children }) => (
  <button
    type='button'
    onClick={onClick}
    className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      active
        ? "bg-linear-to-r from-emerald-600 to-lime-600 text-white shadow-md shadow-emerald-500/25"
        : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/70"
    }`}
  >
    {children}
  </button>
);

export function DashboardCosechaView() {
  const { temporadaActiva } = useTemporadaOA();
  const { submodule } = useWorkspace();
  const [activeTab, setActiveTab] = useState("general");
  const {
    metrics,
    resumen,
    loading,
    error,
    refresh,
    rendimientoPorProductor,
    rendimientoPorLote,
    rendimientoTarjetas,
  } = useDashboardCosecha(temporadaActiva?.id);

  const lotesRendimiento = useMemo(
    () =>
      rendimientoTarjetas.filter(
        (item) => Number(item.superficieObjetivoHa || 0) > 0,
      ),
    [rendimientoTarjetas],
  );

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center border border-gray-200 dark:border-gray-700'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-60' />
          <p className='text-gray-600 dark:text-gray-400'>
            Selecciona una temporada para consultar el dashboard de cosecha
          </p>
        </Card>
      </div>
    );
  }

  if (loading && !resumen) {
    return <LoadingScreen message='Cargando dashboard de cosecha...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'
      >
        <div className='flex items-center gap-4'>
          <div className='p-3 rounded-xl bg-linear-to-br from-emerald-500 to-lime-600 shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "BarChart3"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Dashboard de Cosecha"}
            </h1>
            <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
              Metricas operativas y rendimiento conectado con empaque
            </p>
          </div>
        </div>

        <button
          type='button'
          onClick={refresh}
          className='inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors'
        >
          <RefreshCw className='w-4 h-4' />
          Actualizar
        </button>
      </motion.div>

      {error ? (
        <Card className='p-4 border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/25'>
          <p className='text-sm text-red-700 dark:text-red-300'>{error}</p>
        </Card>
      ) : null}

      <div className='flex flex-wrap items-center gap-2'>
        <TabButton
          active={activeTab === "general"}
          onClick={() => setActiveTab("general")}
        >
          General
        </TabButton>
        <TabButton
          active={activeTab === "rendimientos"}
          onClick={() => setActiveTab("rendimientos")}
        >
          Rendimientos
        </TabButton>
      </div>

      {activeTab === "general" ? (
        <>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'
          >
            <MetricCard
              title='Avance de Cosecha'
              value={`${fmtNum(metrics.porcentajeAvance, 1)}%`}
              subtitle={`${fmtNum(metrics.totalSuperficie)} / ${fmtNum(metrics.superficieTotal)} Ha`}
              icon={TrendingUp}
              accent='emerald'
            />
            <MetricCard
              title='Cajas Generadas (Empaque)'
              value={fmtInt(metrics.totalCajasEmpaque)}
              subtitle={`${fmtInt(metrics.totalPalletsEmpaque)} pallets en producción`}
              icon={Package}
              accent='amber'
            />
            <MetricCard
              title='Ventas de Cosecha'
              value={fmtMoney(metrics.montoTotalVentas)}
              subtitle={`${fmtInt(metrics.totalVentas)} ventas, ${fmtInt(metrics.ventasPagadas)} pagadas`}
              icon={DollarSign}
              accent='violet'
            />
            <MetricCard
              title='Dias de Operacion'
              value={fmtInt(metrics.diasCosecha)}
              subtitle={`${fmtInt(metrics.cerrados)} cerrados de ${fmtInt(metrics.totalCierres)} cierres`}
              icon={Calendar}
              accent='blue'
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className='grid grid-cols-1 lg:grid-cols-2 gap-4'
          >
            <Card className='p-5 border border-gray-200 dark:border-gray-700'>
              <SectionHeader
                title='Rendimiento Global'
                description='Indicadores de cajas por hectarea con datos de empaque'
                icon={Leaf}
              />
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4'>
                <MetricCard
                  title='Cajas por Ha'
                  value={fmtNum(metrics.cajasPorHa)}
                  subtitle='Cajas generadas / hectarea cosechada'
                  icon={Activity}
                  accent='lime'
                />
                <MetricCard
                  title='Cajas Totales (Empaque)'
                  value={fmtInt(metrics.totalCajasEmpaque)}
                  subtitle='Producción acumulada de la temporada'
                  icon={Package}
                  accent='blue'
                />
                <MetricCard
                  title='Cajas por Salida'
                  value={fmtNum(metrics.cajasPorSalida)}
                  subtitle='Promedio de cajas por salida de cosecha'
                  icon={BarChart3}
                  accent='amber'
                />
                <MetricCard
                  title='Ingreso por Ha'
                  value={fmtMoney(metrics.ingresoPorHa)}
                  subtitle={`Ticket promedio: ${fmtMoney(metrics.ticketPromedio)}`}
                  icon={DollarSign}
                  accent='rose'
                />
              </div>
            </Card>

            <Card className='p-5 border border-gray-200 dark:border-gray-700'>
              <SectionHeader
                title='Rendimiento por Productor'
                description='Comparativa de cajas/hectarea por productor'
                icon={Users}
              />
              <div className='mt-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-gray-50 dark:bg-gray-800/70'>
                    <tr>
                      <th className='px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Productor
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Cajas/Ha
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Avance
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Superficie
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Cajas Empaque
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rendimientoPorProductor.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className='px-3 py-6 text-center text-gray-500 dark:text-gray-400'
                        >
                          No hay datos de rendimiento por productor
                        </td>
                      </tr>
                    ) : (
                      rendimientoPorProductor.map((item) => (
                        <tr
                          key={`${item.nombre}-${item.superficie}`}
                          className='border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                        >
                          <td className='px-3 py-2.5 font-medium text-gray-800 dark:text-gray-200'>
                            {item.nombre}
                          </td>
                          <td className='px-3 py-2.5 text-right text-emerald-700 dark:text-emerald-300 font-semibold'>
                            {fmtNum(item.cajasPorHa)}
                          </td>
                          <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                            {fmtNum(item.avanceHa)} Ha
                          </td>
                          <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                            {fmtNum(item.superficieTotalHa)} Ha
                          </td>
                          <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                            {fmtInt(item.cajasEmpaque)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className='grid grid-cols-1 xl:grid-cols-3 gap-4'
          >
            <Card className='p-5 border border-gray-200 dark:border-gray-700 xl:col-span-2'>
              <SectionHeader
                title='Rendimiento por Lote'
                description='Top de lotes con mejor rendimiento de cajas/hectarea'
                icon={Layers}
              />
              <div className='mt-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
                <table className='min-w-full text-sm'>
                  <thead className='bg-gray-50 dark:bg-gray-800/70'>
                    <tr>
                      <th className='px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Lote
                      </th>
                      <th className='px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Productor
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Cajas/Ha
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Avance
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Superficie
                      </th>
                      <th className='px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                        Cajas Empaque
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rendimientoPorLote.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className='px-3 py-6 text-center text-gray-500 dark:text-gray-400'
                        >
                          No hay lotes con cierres para calcular rendimiento
                        </td>
                      </tr>
                    ) : (
                      rendimientoPorLote.map((item) => (
                        <tr
                          key={`${item.loteId || item.loteNombre}-${item.cierres}`}
                          className='border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                        >
                          <td className='px-3 py-2.5 font-medium text-gray-800 dark:text-gray-200'>
                            {item.loteNombre}
                          </td>
                          <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                            {item.productorNombre}
                          </td>
                          <td className='px-3 py-2.5 text-right text-emerald-700 dark:text-emerald-300 font-semibold'>
                            {fmtNum(item.cajasPorHa)}
                          </td>
                          <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                            {fmtNum(item.avanceHa)} Ha
                          </td>
                          <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                            {fmtNum(item.superficieObjetivoHa)} Ha
                          </td>
                          <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                            {fmtInt(item.cajasEmpaque)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className='p-5 border border-gray-200 dark:border-gray-700'>
              <SectionHeader
                title='Tipos de Carga'
                description='Distribucion de salidas por tipo de carga'
                icon={Package}
              />
              <div className='space-y-3 mt-4'>
                {(resumen?.porTipoCarga || []).length === 0 ? (
                  <div className='text-sm text-gray-500 dark:text-gray-400'>
                    Sin datos de tipos de carga
                  </div>
                ) : (
                  (resumen?.porTipoCarga || []).slice(0, 8).map((tipo) => (
                    <div
                      key={tipo.tipoCargaId || tipo.tipo_carga_id}
                      className='p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60'
                    >
                      <div className='flex items-center justify-between gap-3'>
                        <p className='font-medium text-gray-800 dark:text-gray-200'>
                          {tipo.tipoCargaNombre || tipo.tipo_carga_nombre}
                        </p>
                        <span className='text-xs px-2 py-1 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'>
                          {fmtInt(tipo.totalCantidad || tipo.total_cantidad)}{" "}
                          uds
                        </span>
                      </div>
                      <div className='mt-1 text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2'>
                        <span>
                          {fmtInt(tipo.totalSalidas || tipo.total_salidas)}{" "}
                          salidas
                        </span>
                        <span>•</span>
                        <span>
                          {fmtNum(tipo.totalPesoKg || tipo.total_peso_kg)} kg
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className='space-y-4'
        >
          {lotesRendimiento.length === 0 ? (
            <Card className='p-10 text-center border border-gray-200 dark:border-gray-700'>
              <p className='text-gray-500 dark:text-gray-400'>
                No hay lotes con datos para generar tarjetas de rendimiento
              </p>
            </Card>
          ) : (
            <div className='overflow-x-auto pb-2'>
              <div className='flex gap-3'>
                {lotesRendimiento.map((item) => (
                  <RendimientoLoteCard key={`${item.key}-card`} item={item} />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

export default DashboardCosechaView;

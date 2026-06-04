import { useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  BarChart,
  PieChart as RePieChart,
  Pie,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
} from "recharts";
import {
  PackageOpen,
  Package,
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
  BarChart3,
  PieChart,
  AlertCircle,
  Users,
  DollarSign,
  Boxes,
} from "lucide-react";
import { Card } from "../../../../../components/sistema";
import { getProductionVisibleWeight } from "../../../../../utils/empaqueProductionWeight";

/* ------------------------------- helpers ------------------------------- */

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
const toIsoDay = (v) => (v ? String(v).split("T")[0] : "");
const shortDay = (iso) => {
  const d = toIsoDay(iso);
  if (!d) return "—";
  const [, m, day] = d.split("-");
  return `${day}/${m}`;
};
const getDate = (item, fields) => {
  for (const f of fields) if (item?.[f]) return item[f];
  return null;
};
const normalizeId = (v) =>
  v === null || v === undefined || v === "" ? "" : String(v);
const firstValid = (...vals) => {
  for (const v of vals) {
    if (v !== null && v !== undefined && String(v).trim() !== "") return v;
  }
  return null;
};
const extractOriginMeta = (item) => {
  const productorObj =
    item?.productor ||
    item?.recepcion?.productor ||
    item?.salidaCampo?.productor;
  const loteObj =
    item?.lote ||
    item?.recepcion?.lote ||
    item?.salidaCampo?.lote ||
    item?.salidaCampo?.loteOrigenObj;
  const zonaObj =
    item?.zonaCultivo ||
    item?.recepcion?.zonaCultivo ||
    loteObj?.zonaCultivo ||
    item?.salidaCampo?.zonaCultivo;
  const productorId = normalizeId(
    firstValid(item?.productorId, item?.productor_id, productorObj?.id),
  );
  const loteId = normalizeId(
    firstValid(item?.loteId, item?.lote_id, loteObj?.id),
  );
  const zonaId = normalizeId(
    firstValid(item?.zonaCultivoId, item?.zona_cultivo_id, zonaObj?.id),
  );
  const productorName = firstValid(
    productorObj?.nombreCompleto,
    productorObj?.fullName,
    [productorObj?.nombre, productorObj?.apellido].filter(Boolean).join(" "),
    productorObj?.name,
    item?.productorNombre,
  );
  const loteName = firstValid(
    loteObj?.nombre,
    loteObj?.numeroLote,
    loteObj?.name,
    item?.loteNombre,
  );
  const zonaName = firstValid(
    zonaObj?.nombre,
    zonaObj?.name,
    item?.zonaCultivoNombre,
  );
  return {
    productorId,
    productorName:
      productorName ||
      (productorId ? `Productor ${productorId}` : "Sin productor"),
    loteId,
    loteName: loteName || (loteId ? `Lote ${loteId}` : "Sin lote"),
    zonaId,
    zonaName: zonaName || (zonaId ? `Zona ${zonaId}` : "Sin zona"),
  };
};

const normalizePalletName = (value) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim();

const getPalletUniqueKey = (pallet) => {
  const numero = normalizePalletName(
    pallet?.numeroPallet || pallet?.numero_pallet,
  );
  if (numero) return numero;
  return `id:${String(pallet?.id || "sin-id")}`;
};

const countUniquePallets = (items, predicate = () => true) => {
  const keys = new Set();
  (items || []).forEach((item) => {
    if (!predicate(item)) return;
    keys.add(getPalletUniqueKey(item));
  });
  return keys.size;
};

const useFiltered = (list, dateFields, filters) =>
  useMemo(() => {
    if (!Array.isArray(list)) return [];
    return list.filter((it) => {
      const o = extractOriginMeta(it);
      if (
        filters.producerFilter !== "all" &&
        o.productorId !== filters.producerFilter
      )
        return false;
      if (filters.zoneFilter !== "all" && o.zonaId !== filters.zoneFilter)
        return false;
      if (filters.lotFilter !== "all" && o.loteId !== filters.lotFilter)
        return false;
      const day = toIsoDay(getDate(it, dateFields));
      if (!day) return true;
      if (filters.filterFrom && day < filters.filterFrom) return false;
      if (filters.filterTo && day > filters.filterTo) return false;
      return true;
    });
  }, [list, dateFields, filters]);

const KpiCard = ({ icon: Icon, label, value, sub, color = "indigo" }) => {
  const map = {
    indigo: [
      "bg-indigo-100 dark:bg-indigo-900/40",
      "text-indigo-600 dark:text-indigo-400",
      "border-indigo-200 dark:border-indigo-800",
    ],
    emerald: [
      "bg-emerald-100 dark:bg-emerald-900/40",
      "text-emerald-600 dark:text-emerald-400",
      "border-emerald-200 dark:border-emerald-800",
    ],
    blue: [
      "bg-blue-100 dark:bg-blue-900/40",
      "text-blue-600 dark:text-blue-400",
      "border-blue-200 dark:border-blue-800",
    ],
    purple: [
      "bg-purple-100 dark:bg-purple-900/40",
      "text-purple-600 dark:text-purple-400",
      "border-purple-200 dark:border-purple-800",
    ],
    amber: [
      "bg-amber-100 dark:bg-amber-900/40",
      "text-amber-600 dark:text-amber-400",
      "border-amber-200 dark:border-amber-800",
    ],
    rose: [
      "bg-rose-100 dark:bg-rose-900/40",
      "text-rose-600 dark:text-rose-400",
      "border-rose-200 dark:border-rose-800",
    ],
    sky: [
      "bg-sky-100 dark:bg-sky-900/40",
      "text-sky-600 dark:text-sky-400",
      "border-sky-200 dark:border-sky-800",
    ],
    teal: [
      "bg-teal-100 dark:bg-teal-900/40",
      "text-teal-600 dark:text-teal-400",
      "border-teal-200 dark:border-teal-800",
    ],
  };
  const [bg, text, border] = map[color] || map.indigo;
  return (
    <Card className={`p-4 ${border}`}>
      <div className='flex items-start gap-3'>
        <div className={`p-2 rounded-lg ${bg}`}>
          <Icon className={`w-5 h-5 ${text}`} />
        </div>
        <div className='flex-1 min-w-0'>
          <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
            {label}
          </p>
          <p className={`text-2xl font-bold ${text} truncate`}>{value}</p>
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

const ChartCard = ({ icon: Icon, title, subtitle, children }) => (
  <Card className='p-4'>
    <div className='flex items-center gap-2 mb-1'>
      {Icon && <Icon className='w-4 h-4 text-blue-600 dark:text-blue-400' />}
      <h3 className='text-sm font-semibold text-gray-800 dark:text-white'>
        {title}
      </h3>
    </div>
    {subtitle && (
      <p className='text-xs text-gray-500 dark:text-gray-400 mb-3'>
        {subtitle}
      </p>
    )}
    {children}
  </Card>
);

const EmptyState = ({
  message = "Sin datos para los filtros seleccionados",
}) => (
  <div className='py-10 text-center text-sm text-gray-500 dark:text-gray-400'>
    <AlertCircle className='w-8 h-8 mx-auto mb-2 text-gray-400 opacity-60' />
    {message}
  </div>
);

const buildDailySeries = (items, dateFields, valueAccessors) => {
  const map = {};
  items.forEach((it) => {
    const day = toIsoDay(getDate(it, dateFields));
    if (!day) return;
    if (!map[day]) {
      map[day] = { day };
      Object.keys(valueAccessors).forEach((k) => (map[day][k] = 0));
    }
    Object.entries(valueAccessors).forEach(([k, fn]) => {
      map[day][k] += Number(fn(it) || 0);
    });
  });
  return Object.values(map)
    .sort((a, b) => a.day.localeCompare(b.day))
    .map((d) => ({ ...d, dayLabel: shortDay(d.day) }))
    .slice(-31);
};

const buildTop = (items, getKey, getLabel, getValue, limit = 8) => {
  const map = new Map();
  items.forEach((it) => {
    const key = getKey(it) || "—";
    const prev = map.get(key) || { label: getLabel(it) || "—", value: 0 };
    prev.value += Number(getValue(it) || 0);
    map.set(key, prev);
  });
  return [...map.values()].sort((a, b) => b.value - a.value).slice(0, limit);
};

/* --------------------------- RECEPCIONES ------------------------------ */

export const RecepcionesDashboard = ({ raw, filters }) => {
  const data = useFiltered(
    raw.recepciones,
    ["fechaRecepcion", "fecha", "createdAt"],
    filters,
  );
  const totals = useMemo(() => {
    const kg = data.reduce(
      (a, r) => a + Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0),
      0,
    );
    const productores = new Set(
      data.map((r) => extractOriginMeta(r).productorId).filter(Boolean),
    );
    return {
      count: data.length,
      kg,
      productores: productores.size,
      promedio: data.length ? kg / data.length : 0,
    };
  }, [data]);
  const serie = useMemo(
    () =>
      buildDailySeries(data, ["fechaRecepcion", "fecha", "createdAt"], {
        recepciones: () => 1,
        kg: (r) => Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0),
      }),
    [data],
  );
  const topProductores = useMemo(
    () =>
      buildTop(
        data,
        (r) => extractOriginMeta(r).productorId,
        (r) => extractOriginMeta(r).productorName,
        (r) => Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0),
      ),
    [data],
  );
  const topZonas = useMemo(
    () =>
      buildTop(
        data,
        (r) => extractOriginMeta(r).zonaId,
        (r) => extractOriginMeta(r).zonaName,
        (r) => Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0),
      ),
    [data],
  );
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={PackageOpen}
          label='Recepciones'
          value={fmtNum(totals.count)}
          color='indigo'
        />
        <KpiCard
          icon={Weight}
          label='Kg recibidos'
          value={fmtKg(totals.kg)}
          color='emerald'
        />
        <KpiCard
          icon={Users}
          label='Productores'
          value={fmtNum(totals.productores)}
          sub='únicos en el rango'
          color='purple'
        />
        <KpiCard
          icon={TrendingUp}
          label='Promedio por recepción'
          value={fmtKg(totals.promedio)}
          color='blue'
        />
      </div>
      <ChartCard
        icon={BarChart3}
        title='Recepciones diarias'
        subtitle='Cantidad de recepciones y kg recibidos por día'
      >
        {serie.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-72'>
            <ResponsiveContainer width='100%' height='100%'>
              <ComposedChart data={serie}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                <YAxis yAxisId='left' tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId='right'
                  orientation='right'
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId='left'
                  dataKey='recepciones'
                  name='# Recepciones'
                  fill='#6366f1'
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId='right'
                  type='monotone'
                  dataKey='kg'
                  name='Kg'
                  stroke='#10b981'
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
      <div className='grid grid-cols-1 xl:grid-cols-2 gap-4'>
        <ChartCard icon={Users} title='Top productores' subtitle='kg recibidos'>
          {topProductores.length === 0 ? (
            <EmptyState />
          ) : (
            <div className='h-72'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart
                  data={topProductores}
                  layout='vertical'
                  margin={{ left: 15, right: 15 }}
                >
                  <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                  <XAxis type='number' tick={{ fontSize: 11 }} />
                  <YAxis
                    type='category'
                    dataKey='label'
                    width={130}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey='value'
                    name='kg'
                    fill='#2563eb'
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
        <ChartCard
          icon={BarChart3}
          title='Top zonas'
          subtitle='kg recibidos por zona'
        >
          {topZonas.length === 0 ? (
            <EmptyState />
          ) : (
            <div className='h-72'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart
                  data={topZonas}
                  layout='vertical'
                  margin={{ left: 15, right: 15 }}
                >
                  <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                  <XAxis type='number' tick={{ fontSize: 11 }} />
                  <YAxis
                    type='category'
                    dataKey='label'
                    width={130}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey='value'
                    name='kg'
                    fill='#0ea5e9'
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
};

/* ------------------------------- LAVADO -------------------------------- */

export const LavadoDashboard = ({ metrics }) => {
  const stages = [
    { key: "lavando", label: "Lavando", color: "blue" },
    { key: "lavado", label: "Lavado", color: "sky" },
    { key: "hidrotermico", label: "Hidrotérmico", color: "amber" },
    { key: "enfriando", label: "Enfriando", color: "teal" },
    { key: "listoProduccion", label: "Listo Producción", color: "emerald" },
  ];
  const data = stages.map((s) => ({
    name: s.label,
    value: Number(metrics.lavado?.[s.key] ?? 0),
  }));
  const total = data.reduce((a, b) => a + b.value, 0);
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3'>
        {stages.map((s) => (
          <KpiCard
            key={s.key}
            icon={Droplets}
            label={s.label}
            value={fmtNum(metrics.lavado?.[s.key] ?? 0)}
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
      <ChartCard
        icon={BarChart3}
        title='Distribución por etapa'
        subtitle={`Total en pipeline: ${fmtNum(total)}`}
      >
        {total === 0 ? (
          <EmptyState message='Sin pallets en el pipeline' />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='name' tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey='value' name='Pallets' radius={[6, 6, 0, 0]}>
                  {data.map((_, idx) => {
                    const colors = [
                      "#3b82f6",
                      "#0ea5e9",
                      "#f59e0b",
                      "#14b8a6",
                      "#10b981",
                    ];
                    return (
                      <Cell key={idx} fill={colors[idx % colors.length]} />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
};

/* ------------------------------- PROCESO ------------------------------- */

export const ProcesoDashboard = ({ raw, filters }) => {
  const data = useFiltered(
    raw.procesos,
    ["fecha", "fechaProceso", "createdAt"],
    filters,
  );
  const byStatus = useMemo(() => {
    const acc = {};
    data.forEach((p) => {
      const s = String(p.status || "sin_status");
      acc[s] = (acc[s] || 0) + 1;
    });
    return acc;
  }, [data]);
  const dist = Object.entries(byStatus).map(([name, value]) => ({
    name: name.replace(/_/g, " "),
    value,
  }));
  const totals = {
    total: data.length,
    estados: dist.length,
    enProceso: data.filter((p) =>
      /proceso|en_proceso/i.test(String(p.status || "")),
    ).length,
    finalizados: data.filter((p) =>
      /finalizado|terminado|cerrado/i.test(String(p.status || "")),
    ).length,
  };
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={Layers}
          label='Registros totales'
          value={fmtNum(totals.total)}
          color='purple'
        />
        <KpiCard
          icon={Hash}
          label='Estados distintos'
          value={fmtNum(totals.estados)}
          color='indigo'
        />
        <KpiCard
          icon={TrendingUp}
          label='En proceso'
          value={fmtNum(totals.enProceso)}
          color='blue'
        />
        <KpiCard
          icon={ClipboardCheck}
          label='Finalizados'
          value={fmtNum(totals.finalizados)}
          color='emerald'
        />
      </div>
      <ChartCard
        icon={PieChart}
        title='Distribución por estado'
        subtitle='Registros de proceso por estado actual'
      >
        {dist.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <RePieChart>
                <Tooltip />
                <Legend />
                <Pie
                  data={dist}
                  dataKey='value'
                  nameKey='name'
                  cx='50%'
                  cy='50%'
                  outerRadius={110}
                  label
                >
                  {dist.map((_, idx) => {
                    const colors = [
                      "#7c3aed",
                      "#2563eb",
                      "#16a34a",
                      "#f59e0b",
                      "#e11d48",
                      "#0891b2",
                      "#ec4899",
                    ];
                    return (
                      <Cell key={idx} fill={colors[idx % colors.length]} />
                    );
                  })}
                </Pie>
              </RePieChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
};

/* ----------------------------- PRODUCCIÓN ------------------------------ */

export const ProduccionDashboard = ({ raw, metrics, filters, snapshot }) => {
  const data = useFiltered(
    raw.producciones,
    ["fechaProduccion", "fecha", "createdAt"],
    filters,
  );
  const totals = useMemo(
    () => ({
      pallets: countUniquePallets(data, (p) => !p.isCola),
      colas: countUniquePallets(data, (p) => p.isCola),
      cajas: data.reduce(
        (a, p) => a + Number(p.totalCajas || p.total_cajas || 0),
        0,
      ),
      kg: data.reduce((a, p) => a + getProductionVisibleWeight(p), 0),
      registros: data.length,
    }),
    [data],
  );
  const serie = useMemo(() => {
    const map = {};
    data.forEach((item) => {
      const day = toIsoDay(
        getDate(item, ["fechaProduccion", "fecha", "createdAt"]),
      );
      if (!day) return;
      if (!map[day]) {
        map[day] = {
          day,
          _palletKeys: new Set(),
          cajas: 0,
          kg: 0,
        };
      }
      if (!item.isCola) map[day]._palletKeys.add(getPalletUniqueKey(item));
      map[day].cajas += Number(item.totalCajas || item.total_cajas || 0);
      map[day].kg += getProductionVisibleWeight(item);
    });

    return Object.values(map)
      .sort((a, b) => a.day.localeCompare(b.day))
      .map((d) => ({
        day: d.day,
        dayLabel: shortDay(d.day),
        pallets: d._palletKeys.size,
        cajas: d.cajas,
        kg: d.kg,
      }))
      .slice(-31);
  }, [data]);
  const topProductores = useMemo(
    () =>
      buildTop(
        data,
        (p) => extractOriginMeta(p).productorId,
        (p) => extractOriginMeta(p).productorName,
        (p) => getProductionVisibleWeight(p),
      ),
    [data],
  );
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={Package}
          label='Pallets'
          value={fmtNum(totals.pallets)}
          sub={`${fmtNum(totals.colas)} colas · ${fmtNum(totals.registros)} registros`}
          color='emerald'
        />
        <KpiCard
          icon={Boxes}
          label='Cajas'
          value={fmtNum(totals.cajas)}
          color='teal'
        />
        <KpiCard
          icon={Weight}
          label='Kg producidos'
          value={fmtKg(totals.kg)}
          color='blue'
        />
        <KpiCard
          icon={Snowflake}
          label='En cuarto frío'
          value={`${fmtNum(snapshot?.enCuartoFrioPallets ?? metrics.produccion?.enCuartoFrio)} pallets`}
          sub={`${fmtNum(snapshot?.enCuartoFrioColas || 0)} colas · snapshot actual`}
          color='sky'
        />
      </div>
      <ChartCard
        icon={BarChart3}
        title='Producción diaria'
        subtitle='Pallets y kg producidos por día'
      >
        {serie.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <ComposedChart data={serie}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                <YAxis yAxisId='left' tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId='right'
                  orientation='right'
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId='left'
                  dataKey='pallets'
                  name='Pallets'
                  fill='#10b981'
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId='right'
                  type='monotone'
                  dataKey='kg'
                  name='Kg producidos'
                  stroke='#0ea5e9'
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
      <ChartCard
        icon={Users}
        title='Top productores por producción'
        subtitle='kg producidos'
      >
        {topProductores.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-72'>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart
                data={topProductores}
                layout='vertical'
                margin={{ left: 15, right: 15 }}
              >
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis type='number' tick={{ fontSize: 11 }} />
                <YAxis
                  type='category'
                  dataKey='label'
                  width={130}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey='value'
                  name='kg'
                  fill='#16a34a'
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
};

/* ------------------------------ EMBARQUES ------------------------------ */

export const EmbarquesDashboard = ({ raw, filters }) => {
  const data = useFiltered(
    raw.embarques,
    ["fechaEmbarque", "fecha", "createdAt"],
    filters,
  );
  const totals = useMemo(
    () => ({
      embarques: data.length,
      pallets: data.reduce(
        (a, e) => a + Number(e.totalPallets || e.total_pallets || 0),
        0,
      ),
      kg: data.reduce(
        (a, e) => a + Number(e.pesoTotalKg || e.peso_total_kg || 0),
        0,
      ),
      manifiestos: data.reduce(
        (a, e) => a + Number(e.totalManifiestos || e.total_manifiestos || 0),
        0,
      ),
    }),
    [data],
  );
  const serie = useMemo(
    () =>
      buildDailySeries(data, ["fechaEmbarque", "fecha", "createdAt"], {
        embarques: () => 1,
        pallets: (e) => Number(e.totalPallets || e.total_pallets || 0),
        kg: (e) => Number(e.pesoTotalKg || e.peso_total_kg || 0),
      }),
    [data],
  );
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={Truck}
          label='Embarques'
          value={fmtNum(totals.embarques)}
          color='blue'
        />
        <KpiCard
          icon={Package}
          label='Pallets embarcados'
          value={fmtNum(totals.pallets)}
          color='emerald'
        />
        <KpiCard
          icon={Weight}
          label='Kg embarcados'
          value={fmtKg(totals.kg)}
          color='indigo'
        />
        <KpiCard
          icon={Hash}
          label='Manifiestos'
          value={fmtNum(totals.manifiestos)}
          color='purple'
        />
      </div>
      <ChartCard
        icon={BarChart3}
        title='Embarques diarios'
        subtitle='Embarques, pallets y kg por día'
      >
        {serie.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <ComposedChart data={serie}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                <YAxis yAxisId='left' tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId='right'
                  orientation='right'
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId='left'
                  dataKey='embarques'
                  name='# Embarques'
                  fill='#2563eb'
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId='left'
                  type='monotone'
                  dataKey='pallets'
                  name='Pallets'
                  stroke='#10b981'
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId='right'
                  type='monotone'
                  dataKey='kg'
                  name='Kg'
                  stroke='#f59e0b'
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
};

/* -------------------------------- REZAGA ------------------------------- */

export const RezagaDashboard = ({ raw, metrics, filters }) => {
  const data = useFiltered(raw.rezagas, ["fecha", "createdAt"], filters);
  const totals = useMemo(
    () => ({
      registros: data.length,
      kg: data.reduce(
        (a, r) => a + Number(r.cantidadKg || r.cantidad_kg || 0),
        0,
      ),
    }),
    [data],
  );
  const serie = useMemo(
    () =>
      buildDailySeries(data, ["fecha", "createdAt"], {
        kg: (r) => Number(r.cantidadKg || r.cantidad_kg || 0),
        registros: () => 1,
      }),
    [data],
  );
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={Trash2}
          label='Rezaga generada (rango)'
          value={fmtKg(totals.kg)}
          sub={`${fmtNum(totals.registros)} registros`}
          color='rose'
        />
        <KpiCard
          icon={Trash2}
          label='Generada total temporada'
          value={fmtKg(metrics.rezaga?.generadaTotalKg)}
          color='rose'
        />
        <KpiCard
          icon={ShoppingCart}
          label='Vendida total'
          value={fmtKg(metrics.rezaga?.vendidaTotalKg)}
          color='amber'
        />
        <KpiCard
          icon={Package}
          label='En almacén'
          value={fmtKg(metrics.rezaga?.enAlmacenKg)}
          sub='pendiente venta'
          color='purple'
        />
      </div>
      <ChartCard
        icon={TrendingUp}
        title='Rezaga generada por día'
        subtitle='Kg de rezaga registrados'
      >
        {serie.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart data={serie}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Area
                  type='monotone'
                  dataKey='kg'
                  name='Kg rezaga'
                  stroke='#e11d48'
                  fill='#fecdd3'
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
};

/* ---------------------------- SALIDA REZAGA ---------------------------- */

export const SalidaRezagaDashboard = ({ raw, metrics, filters }) => {
  const data = useFiltered(
    raw.ventasRezaga,
    ["fecha", "fechaVenta", "createdAt"],
    filters,
  );
  const totals = useMemo(() => {
    const monto = data.reduce(
      (a, v) => a + Number(v.montoTotal || v.monto_total || v.total || 0),
      0,
    );
    const kg = data.reduce(
      (a, v) => a + Number(v.cantidadKg || v.cantidad_kg || v.kgVendidos || 0),
      0,
    );
    return {
      ventas: data.length,
      monto,
      kg,
      ticketProm: data.length ? monto / data.length : 0,
    };
  }, [data]);
  const serie = useMemo(
    () =>
      buildDailySeries(data, ["fecha", "fechaVenta", "createdAt"], {
        monto: (v) => Number(v.montoTotal || v.monto_total || v.total || 0),
        kg: (v) => Number(v.cantidadKg || v.cantidad_kg || v.kgVendidos || 0),
        ventas: () => 1,
      }),
    [data],
  );
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={ShoppingCart}
          label='Ventas (rango)'
          value={fmtNum(totals.ventas)}
          color='amber'
        />
        <KpiCard
          icon={DollarSign}
          label='Monto vendido'
          value={fmtMoney(totals.monto)}
          color='emerald'
        />
        <KpiCard
          icon={Weight}
          label='Kg vendidos'
          value={fmtKg(totals.kg)}
          color='indigo'
        />
        <KpiCard
          icon={TrendingUp}
          label='Ticket promedio'
          value={fmtMoney(totals.ticketProm)}
          sub='por venta'
          color='blue'
        />
      </div>
      <ChartCard
        icon={BarChart3}
        title='Ventas diarias'
        subtitle='Monto y kg vendidos por día'
      >
        {serie.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <ComposedChart data={serie}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                <YAxis yAxisId='left' tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId='right'
                  orientation='right'
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId='left'
                  dataKey='monto'
                  name='$ Monto'
                  fill='#10b981'
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId='right'
                  type='monotone'
                  dataKey='kg'
                  name='Kg'
                  stroke='#f59e0b'
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
      <Card className='p-4'>
        <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1'>
          Histórico temporada
        </p>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
          <div className='border border-gray-200 dark:border-gray-700 rounded-lg p-3'>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Vendido total temporada
            </p>
            <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
              {fmtKg(metrics.rezaga?.vendidaTotalKg)}
            </p>
          </div>
          <div className='border border-gray-200 dark:border-gray-700 rounded-lg p-3'>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Monto venta temporada
            </p>
            <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
              {fmtMoney(metrics.rezaga?.ventaTotalMonto)}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

/* ------------------------------- CALIDAD ------------------------------- */

export const CalidadDashboard = ({ raw, metrics, filters }) => {
  const data = useFiltered(
    raw.calidad,
    ["fechaEvaluacion", "fecha", "createdAt"],
    filters,
  );
  const totals = useMemo(() => {
    const muestras = data.reduce(
      (a, c) => a + Number(c.muestrasTomadas || c.muestras_tomadas || 0),
      0,
    );
    const promedio = data.length
      ? data.reduce(
          (a, c) => a + Number(c.porcentajeCumple || c.porcentaje_cumple || 0),
          0,
        ) / data.length
      : 0;
    return { muestreos: data.length, muestras, promedio };
  }, [data]);
  const serie = useMemo(() => {
    const map = {};
    data.forEach((c) => {
      const day = toIsoDay(
        getDate(c, ["fechaEvaluacion", "fecha", "createdAt"]),
      );
      if (!day) return;
      if (!map[day]) map[day] = { day, sum: 0, n: 0, muestras: 0 };
      map[day].sum += Number(c.porcentajeCumple || c.porcentaje_cumple || 0);
      map[day].n += 1;
      map[day].muestras += Number(c.muestrasTomadas || c.muestras_tomadas || 0);
    });
    return Object.values(map)
      .sort((a, b) => a.day.localeCompare(b.day))
      .map((d) => ({
        dayLabel: shortDay(d.day),
        porcentaje: d.n ? d.sum / d.n : 0,
        muestras: d.muestras,
      }))
      .slice(-31);
  }, [data]);
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        <KpiCard
          icon={ClipboardCheck}
          label='Muestreos (rango)'
          value={fmtNum(totals.muestreos)}
          color='amber'
        />
        <KpiCard
          icon={Boxes}
          label='Muestras tomadas'
          value={fmtNum(totals.muestras)}
          color='indigo'
        />
        <KpiCard
          icon={TrendingUp}
          label='% Cumple promedio'
          value={`${fmtNum(totals.promedio, 1)}%`}
          color='emerald'
        />
        <KpiCard
          icon={ClipboardCheck}
          label='% Cumple temporada'
          value={
            metrics.calidad?.promedioCumple !== null &&
            metrics.calidad?.promedioCumple !== undefined
              ? `${Number(metrics.calidad.promedioCumple).toFixed(1)}%`
              : "—"
          }
          sub={`${metrics.calidad?.muestreosTemporada || 0} muestreos totales`}
          color='blue'
        />
      </div>
      <ChartCard
        icon={TrendingUp}
        title='% Calidad por día'
        subtitle='Promedio diario de % cumple y muestras tomadas'
      >
        {serie.length === 0 ? (
          <EmptyState />
        ) : (
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <ComposedChart data={serie}>
                <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' />
                <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId='left'
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  yAxisId='right'
                  orientation='right'
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId='right'
                  dataKey='muestras'
                  name='Muestras'
                  fill='#6366f1'
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId='left'
                  type='monotone'
                  dataKey='porcentaje'
                  name='% Cumple'
                  stroke='#10b981'
                  strokeWidth={2}
                  dot
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
};

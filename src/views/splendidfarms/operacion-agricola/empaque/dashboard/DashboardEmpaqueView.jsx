import { useEffect, useMemo, useState } from "react";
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
  Filter,
  BarChart3,
  PieChart,
  MapPin,
} from "lucide-react";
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
import { useDashboardEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import {
  RecepcionesDashboard,
  LavadoDashboard,
  ProcesoDashboard,
  ProduccionDashboard,
  EmbarquesDashboard,
  RezagaDashboard,
  SalidaRezagaDashboard,
  CalidadDashboard,
} from "./SubmoduleDashboards";
import { getProductionVisibleWeight } from "../../../../../utils/empaqueProductionWeight";

const SUBMODULE_VIEWS = [
  { key: "general", label: "General", icon: BarChart3, color: "indigo" },
  {
    key: "recepciones",
    label: "Recepciones",
    icon: PackageOpen,
    color: "indigo",
  },
  { key: "lavado", label: "Lavado", icon: Droplets, color: "blue" },
  { key: "proceso", label: "Proceso", icon: Layers, color: "purple" },
  { key: "produccion", label: "Producción", icon: Package, color: "emerald" },
  { key: "embarques", label: "Embarques", icon: Truck, color: "sky" },
  { key: "rezaga", label: "Rezaga", icon: Trash2, color: "rose" },
  {
    key: "salida-rezaga",
    label: "Salida Rezaga",
    icon: ShoppingCart,
    color: "amber",
  },
  { key: "calidad", label: "Calidad", icon: ClipboardCheck, color: "teal" },
];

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

const toIsoDay = (value) => (value ? String(value).split("T")[0] : "");

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const getDateValue = (item, fields) => {
  for (const f of fields) {
    if (item?.[f]) return item[f];
  }
  return null;
};

const shortDay = (iso) => {
  const day = toIsoDay(iso);
  if (!day) return "—";
  const [y, m, d] = day.split("-");
  return `${d}/${m}`;
};

const normalizeId = (v) =>
  v === null || v === undefined || v === "" ? "" : String(v);

const firstValid = (...values) => {
  for (const v of values) {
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

const getPresetDates = (preset) => {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const fromDate = new Date(now);

  if (preset === "7d") fromDate.setDate(now.getDate() - 6);
  else if (preset === "30d") fromDate.setDate(now.getDate() - 29);
  else if (preset === "90d") fromDate.setDate(now.getDate() - 89);
  else return { from: "", to: "" };

  return { from: fromDate.toISOString().slice(0, 10), to };
};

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

const ChartCard = ({ icon: Icon, title, subtitle, children }) => (
  <Card className='p-4'>
    <div className='flex items-center gap-2 mb-3'>
      {Icon ? (
        <Icon className='w-4 h-4 text-blue-600 dark:text-blue-400' />
      ) : null}
      <h3 className='text-sm font-semibold text-gray-800 dark:text-white'>
        {title}
      </h3>
    </div>
    {subtitle ? (
      <p className='text-xs text-gray-500 dark:text-gray-400 mb-3'>
        {subtitle}
      </p>
    ) : null}
    {children}
  </Card>
);

const BarList = ({ items = [], valueFormatter = (v) => v }) => {
  const max = Math.max(...items.map((i) => Number(i.value || 0)), 0);

  if (!items.length) {
    return (
      <p className='text-sm text-gray-500 dark:text-gray-400 text-center py-4'>
        Sin datos para los filtros seleccionados
      </p>
    );
  }

  return (
    <div className='space-y-2'>
      {items.map((item) => {
        const num = Number(item.value || 0);
        const pct = max > 0 ? Math.max((num / max) * 100, 2) : 0;
        return (
          <div key={item.label}>
            <div className='flex items-center justify-between text-xs mb-1'>
              <span className='text-gray-600 dark:text-gray-300'>
                {item.label}
              </span>
              <span className='font-semibold text-gray-900 dark:text-white'>
                {valueFormatter(num)}
              </span>
            </div>
            <div className='h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden'>
              <div
                className='h-full bg-linear-to-r from-blue-500 to-indigo-600 rounded-full'
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export function DashboardEmpaqueView() {
  return <DashboardEmpaqueInner />;
}

function SharedFilters({
  presetRange,
  setPresetRange,
  filterFrom,
  setFilterFrom,
  filterTo,
  setFilterTo,
  producerFilter,
  setProducerFilter,
  zoneFilter,
  setZoneFilter,
  lotFilter,
  setLotFilter,
  originOptions,
  onClear,
}) {
  return (
    <Card className='p-4'>
      <div className='flex items-center gap-2 mb-3'>
        <Filter className='w-4 h-4 text-blue-600 dark:text-blue-400' />
        <h3 className='text-sm font-semibold text-gray-800 dark:text-white'>
          Filtros
        </h3>
      </div>
      <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-3'>
        <div>
          <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
            Rango rápido
          </label>
          <select
            value={presetRange}
            onChange={(e) => setPresetRange(e.target.value)}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
          >
            <option value='custom'>Personalizado</option>
            <option value='7d'>Últimos 7 días</option>
            <option value='30d'>Últimos 30 días</option>
            <option value='90d'>Últimos 90 días</option>
          </select>
        </div>
        <div>
          <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
            Desde
          </label>
          <input
            type='date'
            value={filterFrom}
            onChange={(e) => {
              setPresetRange("custom");
              setFilterFrom(e.target.value);
            }}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
          />
        </div>
        <div>
          <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
            Hasta
          </label>
          <input
            type='date'
            value={filterTo}
            onChange={(e) => {
              setPresetRange("custom");
              setFilterTo(e.target.value);
            }}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
          />
        </div>
        <div>
          <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
            Productor
          </label>
          <select
            value={producerFilter}
            onChange={(e) => setProducerFilter(e.target.value)}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
          >
            <option value='all'>Todos</option>
            {originOptions.producers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
            Zona
          </label>
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
          >
            <option value='all'>Todas</option>
            {originOptions.zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
            Lote
          </label>
          <select
            value={lotFilter}
            onChange={(e) => setLotFilter(e.target.value)}
            className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
          >
            <option value='all'>Todos</option>
            {originOptions.lots.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div className='flex items-end'>
          <button
            onClick={onClear}
            className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          >
            Limpiar
          </button>
        </div>
      </div>
    </Card>
  );
}

function DashboardEmpaqueInner() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { submodule } = useWorkspace();
  const [dashboardView, setDashboardView] = useState("general");
  const [activeTab, setActiveTab] = useState("resumen");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [producerFilter, setProducerFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [lotFilter, setLotFilter] = useState("all");
  const [presetRange, setPresetRange] = useState("custom");

  const { metrics, raw, loading, error, refresh } = useDashboardEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
    empaqueActivo,
  );

  const productionSnapshot = useMemo(() => {
    const producciones = raw.producciones || [];
    const hoy = todayISO();
    const produccionesHoy = producciones.filter(
      (p) =>
        toIsoDay(getDateValue(p, ["fechaProduccion", "fecha", "createdAt"])) ===
        hoy,
    );
    const enCuartoFrio = producciones.filter(
      (p) => p.status !== "embarcado" && !!p.enCuartoFrio,
    );

    return {
      hoyPallets: countUniquePallets(produccionesHoy, (p) => !p.isCola),
      hoyColas: countUniquePallets(produccionesHoy, (p) => p.isCola),
      temporadaPallets: countUniquePallets(producciones, (p) => !p.isCola),
      temporadaColas: countUniquePallets(producciones, (p) => p.isCola),
      enCuartoFrioPallets: countUniquePallets(enCuartoFrio, (p) => !p.isCola),
      enCuartoFrioColas: countUniquePallets(enCuartoFrio, (p) => p.isCola),
    };
  }, [raw.producciones]);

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

  const processStatuses = useMemo(
    () => Object.keys(metrics.procesoPorStatus || {}),
    [metrics.procesoPorStatus],
  );

  const originOptions = useMemo(() => {
    const producerMap = new Map();
    const zoneMap = new Map();
    const lotMap = new Map();

    (raw.recepciones || []).forEach((r) => {
      const meta = extractOriginMeta(r);
      if (meta.productorId)
        producerMap.set(meta.productorId, meta.productorName);
      if (meta.zonaId) zoneMap.set(meta.zonaId, meta.zonaName);
      if (meta.loteId) lotMap.set(meta.loteId, meta.loteName);
    });

    const toArr = (map) =>
      [...map.entries()]
        .map(([id, name]) => ({ id, name }))
        .sort((a, b) => a.name.localeCompare(b.name));

    return {
      producers: toArr(producerMap),
      zones: toArr(zoneMap),
      lots: toArr(lotMap),
    };
  }, [raw.recepciones]);

  const analytics = useMemo(() => {
    const matchesOrigin = (item) => {
      const origin = extractOriginMeta(item);
      if (producerFilter !== "all" && origin.productorId !== producerFilter)
        return false;
      if (zoneFilter !== "all" && origin.zonaId !== zoneFilter) return false;
      if (lotFilter !== "all" && origin.loteId !== lotFilter) return false;
      return true;
    };

    const inRange = (iso) => {
      const day = toIsoDay(iso);
      if (!day) return false;
      if (filterFrom && day < filterFrom) return false;
      if (filterTo && day > filterTo) return false;
      return true;
    };

    const recepciones = (raw.recepciones || []).filter(
      (r) =>
        matchesOrigin(r) &&
        inRange(getDateValue(r, ["fechaRecepcion", "fecha", "createdAt"])),
    );
    const producciones = (raw.producciones || []).filter(
      (p) =>
        matchesOrigin(p) &&
        inRange(getDateValue(p, ["fechaProduccion", "fecha", "createdAt"])),
    );
    const embarques = (raw.embarques || []).filter(
      (e) =>
        matchesOrigin(e) &&
        inRange(getDateValue(e, ["fechaEmbarque", "fecha", "createdAt"])),
    );
    const rezagas = (raw.rezagas || []).filter(
      (r) =>
        matchesOrigin(r) && inRange(getDateValue(r, ["fecha", "createdAt"])),
    );
    const calidad = (raw.calidad || []).filter(
      (c) =>
        matchesOrigin(c) &&
        inRange(getDateValue(c, ["fechaEvaluacion", "fecha", "createdAt"])),
    );

    const procesos = (raw.procesos || []).filter((p) => {
      const status = String(p.status || "sin_status");
      const statusOk = statusFilter === "all" ? true : status === statusFilter;
      return (
        statusOk &&
        matchesOrigin(p) &&
        inRange(getDateValue(p, ["fecha", "fechaProceso", "createdAt"]))
      );
    });

    const procesoByStatus = procesos.reduce((acc, p) => {
      const s = String(p.status || "sin_status");
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});

    const dailyMap = {};
    recepciones.forEach((r) => {
      const day = toIsoDay(
        getDateValue(r, ["fechaRecepcion", "fecha", "createdAt"]),
      );
      if (!day) return;
      dailyMap[day] = dailyMap[day] || {
        day,
        recepciones: 0,
        recepcionKg: 0,
        pallets: 0,
        producidoKg: 0,
        embarcadoPallets: 0,
        embarcadoKg: 0,
        rezagaKg: 0,
        calidadCumple: null,
      };
      dailyMap[day].recepciones += 1;
      dailyMap[day].recepcionKg += Number(
        r.pesoRecibidoKg || r.peso_recibido_kg || 0,
      );
    });
    const dailyProductionMap = {};
    producciones.forEach((p) => {
      const day = toIsoDay(
        getDateValue(p, ["fechaProduccion", "fecha", "createdAt"]),
      );
      if (!day) return;
      dailyProductionMap[day] = dailyProductionMap[day] || {
        pallets: new Set(),
        colas: new Set(),
      };
      const key = getPalletUniqueKey(p);
      if (p.isCola) dailyProductionMap[day].colas.add(key);
      else dailyProductionMap[day].pallets.add(key);

      dailyMap[day] = dailyMap[day] || {
        day,
        recepciones: 0,
        recepcionKg: 0,
        pallets: 0,
        producidoKg: 0,
        embarcadoPallets: 0,
        embarcadoKg: 0,
        rezagaKg: 0,
        calidadCumple: null,
      };
      dailyMap[day].producidoKg += getProductionVisibleWeight(p);
    });
    Object.entries(dailyProductionMap).forEach(([day, aggregate]) => {
      dailyMap[day] = dailyMap[day] || {
        day,
        recepciones: 0,
        recepcionKg: 0,
        pallets: 0,
        producidoKg: 0,
        embarcadoPallets: 0,
        embarcadoKg: 0,
        rezagaKg: 0,
        calidadCumple: null,
      };
      dailyMap[day].pallets = aggregate.pallets.size;
    });
    embarques.forEach((e) => {
      const day = toIsoDay(
        getDateValue(e, ["fechaEmbarque", "fecha", "createdAt"]),
      );
      if (!day) return;
      dailyMap[day] = dailyMap[day] || {
        day,
        recepciones: 0,
        recepcionKg: 0,
        pallets: 0,
        producidoKg: 0,
        embarcadoPallets: 0,
        embarcadoKg: 0,
        rezagaKg: 0,
        calidadCumple: null,
      };
      dailyMap[day].embarcadoPallets += Number(
        e.totalPallets || e.total_pallets || 0,
      );
      dailyMap[day].embarcadoKg += Number(
        e.pesoTotalKg || e.peso_total_kg || 0,
      );
    });
    rezagas.forEach((r) => {
      const day = toIsoDay(getDateValue(r, ["fecha", "createdAt"]));
      if (!day) return;
      dailyMap[day] = dailyMap[day] || {
        day,
        recepciones: 0,
        recepcionKg: 0,
        pallets: 0,
        producidoKg: 0,
        embarcadoPallets: 0,
        embarcadoKg: 0,
        rezagaKg: 0,
        calidadCumple: null,
      };
      dailyMap[day].rezagaKg += Number(r.cantidadKg || r.cantidad_kg || 0);
    });
    calidad.forEach((c) => {
      const day = toIsoDay(
        getDateValue(c, ["fechaEvaluacion", "fecha", "createdAt"]),
      );
      if (!day) return;
      dailyMap[day] = dailyMap[day] || {
        day,
        recepciones: 0,
        recepcionKg: 0,
        pallets: 0,
        producidoKg: 0,
        embarcadoPallets: 0,
        embarcadoKg: 0,
        rezagaKg: 0,
        calidadCumple: null,
      };
      const val = Number(c.porcentajeCumple || c.porcentaje_cumple || 0);
      if (dailyMap[day].calidadCumple === null)
        dailyMap[day].calidadCumple = val;
      else
        dailyMap[day].calidadCumple = (dailyMap[day].calidadCumple + val) / 2;
    });

    const dailySeries = Object.values(dailyMap)
      .sort((a, b) => a.day.localeCompare(b.day))
      .map((d) => ({
        ...d,
        dayLabel: shortDay(d.day),
        calidadCumple: d.calidadCumple ?? 0,
      }))
      .slice(-31);

    const topProducersMap = new Map();
    recepciones.forEach((r) => {
      const o = extractOriginMeta(r);
      const key = o.productorId || "sin_productor";
      const prev = topProducersMap.get(key) || {
        label: o.productorName,
        recepciones: 0,
        kg: 0,
      };
      prev.recepciones += 1;
      prev.kg += Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0);
      topProducersMap.set(key, prev);
    });
    const topZonesMap = new Map();
    recepciones.forEach((r) => {
      const o = extractOriginMeta(r);
      const key = o.zonaId || "sin_zona";
      const prev = topZonesMap.get(key) || {
        label: o.zonaName,
        recepciones: 0,
        kg: 0,
      };
      prev.recepciones += 1;
      prev.kg += Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0);
      topZonesMap.set(key, prev);
    });
    const topLotsMap = new Map();
    recepciones.forEach((r) => {
      const o = extractOriginMeta(r);
      const key = o.loteId || "sin_lote";
      const prev = topLotsMap.get(key) || {
        label: o.loteName,
        recepciones: 0,
        kg: 0,
      };
      prev.recepciones += 1;
      prev.kg += Number(r.pesoRecibidoKg || r.peso_recibido_kg || 0);
      topLotsMap.set(key, prev);
    });

    const toTopArr = (map) =>
      [...map.values()]
        .sort((a, b) => b.kg - a.kg)
        .slice(0, 10)
        .map((i) => ({ ...i, label: i.label || "Sin dato" }));

    const processDistribution = Object.entries(procesoByStatus).map(
      ([name, value]) => ({
        name: name.replace(/_/g, " "),
        value,
      }),
    );

    const avgCalidad =
      calidad.length > 0
        ? calidad.reduce(
            (acc, c) =>
              acc + Number(c.porcentajeCumple || c.porcentaje_cumple || 0),
            0,
          ) / calidad.length
        : 0;

    return {
      totals: {
        recepciones: recepciones.length,
        pallets: countUniquePallets(producciones, (p) => !p.isCola),
        colas: countUniquePallets(producciones, (p) => p.isCola),
        embarques: embarques.length,
        rezagaKg: rezagas.reduce(
          (acc, r) => acc + Number(r.cantidadKg || r.cantidad_kg || 0),
          0,
        ),
        producidoKg: producciones.reduce(
          (acc, p) => acc + getProductionVisibleWeight(p),
          0,
        ),
        calidadPromedio: avgCalidad,
      },
      procesoByStatus,
      processDistribution,
      dailySeries,
      topProducers: toTopArr(topProducersMap),
      topZones: toTopArr(topZonesMap),
      topLots: toTopArr(topLotsMap),
    };
  }, [
    raw,
    filterFrom,
    filterTo,
    statusFilter,
    producerFilter,
    zoneFilter,
    lotFilter,
  ]);

  useEffect(() => {
    if (presetRange === "custom") return;
    const { from, to } = getPresetDates(presetRange);
    setFilterFrom(from);
    setFilterTo(to);
  }, [presetRange]);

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

      {/* Selector de vista por submódulo */}
      <Card className='p-3 border border-gray-200 dark:border-gray-700'>
        <p className='text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5'>
          <Filter className='w-3.5 h-3.5' /> Vista del dashboard
        </p>
        <div className='flex flex-wrap gap-2'>
          {SUBMODULE_VIEWS.map((v) => {
            const Icon = v.icon;
            const active = dashboardView === v.key;
            return (
              <button
                key={v.key}
                onClick={() => setDashboardView(v.key)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition ${
                  active
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <Icon className='w-4 h-4' />
                {v.label}
              </button>
            );
          })}
        </div>
      </Card>

      {dashboardView !== "general" ? (
        <>
          {/* Filtros compartidos para vistas de submódulo */}
          <SharedFilters
            presetRange={presetRange}
            setPresetRange={setPresetRange}
            filterFrom={filterFrom}
            setFilterFrom={setFilterFrom}
            filterTo={filterTo}
            setFilterTo={setFilterTo}
            producerFilter={producerFilter}
            setProducerFilter={setProducerFilter}
            zoneFilter={zoneFilter}
            setZoneFilter={setZoneFilter}
            lotFilter={lotFilter}
            setLotFilter={setLotFilter}
            originOptions={originOptions}
            onClear={() => {
              setPresetRange("custom");
              setFilterFrom("");
              setFilterTo("");
              setProducerFilter("all");
              setZoneFilter("all");
              setLotFilter("all");
            }}
          />

          {dashboardView === "recepciones" && (
            <RecepcionesDashboard
              raw={raw}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
          {dashboardView === "lavado" && <LavadoDashboard metrics={metrics} />}
          {dashboardView === "proceso" && (
            <ProcesoDashboard
              raw={raw}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
          {dashboardView === "produccion" && (
            <ProduccionDashboard
              raw={raw}
              metrics={metrics}
              snapshot={productionSnapshot}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
          {dashboardView === "embarques" && (
            <EmbarquesDashboard
              raw={raw}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
          {dashboardView === "rezaga" && (
            <RezagaDashboard
              raw={raw}
              metrics={metrics}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
          {dashboardView === "salida-rezaga" && (
            <SalidaRezagaDashboard
              raw={raw}
              metrics={metrics}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
          {dashboardView === "calidad" && (
            <CalidadDashboard
              raw={raw}
              metrics={metrics}
              filters={{
                filterFrom,
                filterTo,
                producerFilter,
                zoneFilter,
                lotFilter,
              }}
            />
          )}
        </>
      ) : (
        <>
          <Card className='p-2 border border-gray-200 dark:border-gray-700'>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
              <button
                onClick={() => setActiveTab("resumen")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === "resumen"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                Resumen general
              </button>
              <button
                onClick={() => setActiveTab("analitica")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === "analitica"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                Analítica y filtros
              </button>
            </div>
          </Card>

          {activeTab === "resumen" ? (
            <>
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
                    value={`${fmtNum(productionSnapshot.hoyPallets)} pallets`}
                    sub={`${fmtNum(productionSnapshot.hoyColas)} colas · ${fmtNum(metrics.produccion?.hoy?.cajas)} cajas · ${fmtKg(metrics.produccion?.hoy?.pesoKg)}`}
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
                    label='Salida de Rezaga'
                    value={fmtMoney(metrics.rezaga?.hoy?.montoVenta)}
                    sub={`${fmtKg(metrics.rezaga?.hoy?.vendidaKg)} vendidos`}
                    color='amber'
                  />
                </div>
              </section>

              {/* TEMPORADA */}
              <section>
                <SectionTitle
                  icon={TrendingUp}
                  title='Temporada'
                  accent='emerald'
                />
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
                    value={fmtNum(productionSnapshot.temporadaPallets)}
                    sub={`${fmtNum(productionSnapshot.temporadaColas)} colas · ${fmtNum(metrics.produccion?.temporada?.cajas)} cajas`}
                    color='emerald'
                  />
                  <KpiCard
                    icon={Weight}
                    label='Peso producido'
                    value={fmtKg(metrics.produccion?.temporada?.pesoKg)}
                    sub='báscula si existe; estimado si no'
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
                    value={`${fmtNum(productionSnapshot.enCuartoFrioPallets)} pallets`}
                    sub={`${fmtNum(productionSnapshot.enCuartoFrioColas)} colas · snapshot actual`}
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
                      {Object.entries(metrics.procesoPorStatus).map(
                        ([k, v]) => (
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
                        ),
                      )}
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
            </>
          ) : (
            <>
              <section>
                <SectionTitle
                  icon={Filter}
                  title='Filtros de análisis'
                  accent='blue'
                />
                <Card className='p-4'>
                  <div className='grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3'>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Rango rápido
                      </label>
                      <select
                        value={presetRange}
                        onChange={(e) => setPresetRange(e.target.value)}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      >
                        <option value='custom'>Personalizado</option>
                        <option value='7d'>Últimos 7 días</option>
                        <option value='30d'>Últimos 30 días</option>
                        <option value='90d'>Últimos 90 días</option>
                      </select>
                    </div>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Fecha desde
                      </label>
                      <input
                        type='date'
                        value={filterFrom}
                        onChange={(e) => {
                          setPresetRange("custom");
                          setFilterFrom(e.target.value);
                        }}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      />
                    </div>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Fecha hasta
                      </label>
                      <input
                        type='date'
                        value={filterTo}
                        onChange={(e) => {
                          setPresetRange("custom");
                          setFilterTo(e.target.value);
                        }}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      />
                    </div>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Productor
                      </label>
                      <select
                        value={producerFilter}
                        onChange={(e) => setProducerFilter(e.target.value)}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      >
                        <option value='all'>Todos</option>
                        {originOptions.producers.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Zona
                      </label>
                      <select
                        value={zoneFilter}
                        onChange={(e) => setZoneFilter(e.target.value)}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      >
                        <option value='all'>Todas</option>
                        {originOptions.zones.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Lote
                      </label>
                      <select
                        value={lotFilter}
                        onChange={(e) => setLotFilter(e.target.value)}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      >
                        <option value='all'>Todos</option>
                        {originOptions.lots.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1'>
                        Estado de proceso
                      </label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500'
                      >
                        <option value='all'>Todos</option>
                        {processStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className='flex items-end'>
                      <button
                        onClick={() => {
                          setPresetRange("custom");
                          setFilterFrom("");
                          setFilterTo("");
                          setStatusFilter("all");
                          setProducerFilter("all");
                          setZoneFilter("all");
                          setLotFilter("all");
                        }}
                        className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                      >
                        Limpiar filtros
                      </button>
                    </div>
                  </div>
                </Card>
              </section>

              <section>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
                  <KpiCard
                    icon={PackageOpen}
                    label='Recepciones'
                    value={fmtNum(analytics.totals.recepciones)}
                    sub='en rango y filtros'
                    color='indigo'
                  />
                  <KpiCard
                    icon={Weight}
                    label='Producción kg'
                    value={fmtKg(analytics.totals.producidoKg)}
                    sub='peso neto producido'
                    color='emerald'
                  />
                  <KpiCard
                    icon={Truck}
                    label='Embarques'
                    value={fmtNum(analytics.totals.embarques)}
                    sub={`${fmtNum(analytics.totals.pallets)} pallets · ${fmtNum(analytics.totals.colas)} colas`}
                    color='blue'
                  />
                  <KpiCard
                    icon={ClipboardCheck}
                    label='Calidad promedio'
                    value={`${fmtNum(analytics.totals.calidadPromedio, 1)}%`}
                    sub={fmtKg(analytics.totals.rezagaKg)}
                    color='amber'
                  />
                </div>
              </section>

              <section>
                <div className='grid grid-cols-1 xl:grid-cols-2 gap-4'>
                  <ChartCard
                    icon={BarChart3}
                    title='Producción diaria vs Recepciones y Embarques'
                    subtitle='Serie temporal diaria (kg/pallets)'
                  >
                    <div className='h-80'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <ComposedChart data={analytics.dailySeries}>
                          <CartesianGrid
                            strokeDasharray='3 3'
                            stroke='#e5e7eb'
                          />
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
                            name='Recepciones'
                            fill='#2563eb'
                            radius={[4, 4, 0, 0]}
                          />
                          <Line
                            yAxisId='right'
                            type='monotone'
                            dataKey='producidoKg'
                            name='Producido kg'
                            stroke='#16a34a'
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            yAxisId='left'
                            type='monotone'
                            dataKey='embarcadoPallets'
                            name='Embarcado pallets'
                            stroke='#f59e0b'
                            strokeWidth={2}
                            dot={false}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>

                  <ChartCard
                    icon={PieChart}
                    title='Proceso por estado'
                    subtitle='Distribución de registros en proceso'
                  >
                    <div className='h-80'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <RePieChart>
                          <Tooltip />
                          <Legend />
                          <Pie
                            data={analytics.processDistribution}
                            dataKey='value'
                            nameKey='name'
                            cx='50%'
                            cy='50%'
                            outerRadius={110}
                            label
                          >
                            {analytics.processDistribution.map((entry, idx) => {
                              const colors = [
                                "#2563eb",
                                "#16a34a",
                                "#f59e0b",
                                "#e11d48",
                                "#7c3aed",
                                "#0891b2",
                              ];
                              return (
                                <Cell
                                  key={`${entry.name}-${idx}`}
                                  fill={colors[idx % colors.length]}
                                />
                              );
                            })}
                          </Pie>
                        </RePieChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>

                  <ChartCard
                    icon={TrendingUp}
                    title='Rezaga y Calidad por día'
                    subtitle='Comparativo diario de rezaga (kg) y % calidad'
                  >
                    <div className='h-80'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <AreaChart data={analytics.dailySeries}>
                          <CartesianGrid
                            strokeDasharray='3 3'
                            stroke='#e5e7eb'
                          />
                          <XAxis dataKey='dayLabel' tick={{ fontSize: 11 }} />
                          <YAxis yAxisId='left' tick={{ fontSize: 11 }} />
                          <YAxis
                            yAxisId='right'
                            orientation='right'
                            tick={{ fontSize: 11 }}
                            domain={[0, 100]}
                          />
                          <Tooltip />
                          <Legend />
                          <Area
                            yAxisId='left'
                            type='monotone'
                            dataKey='rezagaKg'
                            name='Rezaga kg'
                            stroke='#e11d48'
                            fill='#fecdd3'
                            fillOpacity={0.55}
                          />
                          <Line
                            yAxisId='right'
                            type='monotone'
                            dataKey='calidadCumple'
                            name='% Calidad'
                            stroke='#0ea5e9'
                            strokeWidth={2}
                            dot={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>

                  <ChartCard
                    icon={BarChart3}
                    title='Top Productores por recepción'
                    subtitle='kg recibidos en el rango seleccionado'
                  >
                    <div className='h-80'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <BarChart
                          data={analytics.topProducers}
                          layout='vertical'
                          margin={{ left: 15, right: 15 }}
                        >
                          <CartesianGrid
                            strokeDasharray='3 3'
                            stroke='#e5e7eb'
                          />
                          <XAxis type='number' tick={{ fontSize: 11 }} />
                          <YAxis
                            type='category'
                            dataKey='label'
                            width={130}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip />
                          <Legend />
                          <Bar
                            dataKey='kg'
                            name='kg recibidos'
                            fill='#2563eb'
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>
                </div>
              </section>

              <section>
                <div className='grid grid-cols-1 xl:grid-cols-2 gap-4'>
                  <ChartCard
                    icon={MapPin}
                    title='Top Zonas por recepción'
                    subtitle='kg recibidos por zona'
                  >
                    <div className='h-80'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <BarChart
                          data={analytics.topZones}
                          layout='vertical'
                          margin={{ left: 15, right: 15 }}
                        >
                          <CartesianGrid
                            strokeDasharray='3 3'
                            stroke='#e5e7eb'
                          />
                          <XAxis type='number' tick={{ fontSize: 11 }} />
                          <YAxis
                            type='category'
                            dataKey='label'
                            width={130}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip />
                          <Legend />
                          <Bar
                            dataKey='kg'
                            name='kg recibidos'
                            fill='#0ea5e9'
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>

                  <ChartCard
                    icon={Hash}
                    title='Top Lotes por recepción'
                    subtitle='kg recibidos por lote'
                  >
                    <div className='h-80'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <BarChart
                          data={analytics.topLots}
                          layout='vertical'
                          margin={{ left: 15, right: 15 }}
                        >
                          <CartesianGrid
                            strokeDasharray='3 3'
                            stroke='#e5e7eb'
                          />
                          <XAxis type='number' tick={{ fontSize: 11 }} />
                          <YAxis
                            type='category'
                            dataKey='label'
                            width={130}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip />
                          <Legend />
                          <Bar
                            dataKey='kg'
                            name='kg recibidos'
                            fill='#7c3aed'
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>
                </div>
              </section>
            </>
          )}
        </>
      )}
    </motion.div>
  );
}

export default DashboardEmpaqueView;

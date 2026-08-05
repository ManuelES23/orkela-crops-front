import { useCallback, useEffect, useMemo, useState } from "react";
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
  Activity,
  Users,
  DollarSign,
  Boxes,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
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

// ──────────────────────────────── helpers ──────────────────────────────────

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
const fmtPct = (n) =>
  n === null || n === undefined ? "—" : `${Number(n).toFixed(1)}%`;

const toIsoDay = (v) => (v ? String(v).split("T")[0] : "");
const shortDay = (iso) => {
  const d = toIsoDay(iso);
  if (!d) return "—";
  const [, m, day] = d.split("-");
  return `${day}/${m}`;
};
const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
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
const normalizeId = (v) =>
  v === null || v === undefined || v === "" ? "" : String(v);
const firstValid = (...vals) => {
  for (const v of vals)
    if (v !== null && v !== undefined && String(v).trim() !== "") return v;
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
const normalizePalletName = (v) =>
  String(v || "")
    .replace(/\s+/g, " ")
    .trim();
const getPalletUniqueKey = (p) => {
  const n = normalizePalletName(p?.numeroPallet || p?.numero_pallet);
  return n || `id:${String(p?.id || "sin-id")}`;
};
const countUniquePallets = (items, predicate = () => true) => {
  const keys = new Set();
  (items || []).forEach((item) => {
    if (!predicate(item)) return;
    keys.add(getPalletUniqueKey(item));
  });
  return keys.size;
};

const getDateValue = (item, fields) => {
  for (const f of fields) if (item?.[f]) return item[f];
  return null;
};

// ──────────────────────────────── constants ────────────────────────────────

const SUBMODULE_VIEWS = [
  { key: "general", label: "Ejecutivo", icon: BarChart3, color: "indigo" },
  { key: "recepciones", label: "Recepciones", icon: PackageOpen, color: "indigo" },
  { key: "lavado", label: "Lavado", icon: Droplets, color: "blue" },
  { key: "proceso", label: "Proceso", icon: Layers, color: "purple" },
  { key: "produccion", label: "Producción", icon: Package, color: "emerald" },
  { key: "embarques", label: "Embarques", icon: Truck, color: "sky" },
  { key: "rezaga", label: "Rezaga", icon: Trash2, color: "rose" },
  { key: "salida-rezaga", label: "Salida Rezaga", icon: ShoppingCart, color: "amber" },
  { key: "calidad", label: "Calidad", icon: ClipboardCheck, color: "teal" },
];

const PIE_COLORS = [
  "#6366f1","#10b981","#f59e0b","#ef4444","#0ea5e9",
  "#8b5cf6","#14b8a6","#f97316","#ec4899","#84cc16",
];

// ──────────────────────────────── sub-components ───────────────────────────

const KpiCard = ({ icon: Icon, label, value, sub, color = "indigo", trend }) => {
  const c = {
    indigo: { bg: "bg-indigo-100 dark:bg-indigo-900/40", text: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-200 dark:border-indigo-800" },
    emerald: { bg: "bg-emerald-100 dark:bg-emerald-900/40", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-800" },
    blue: { bg: "bg-blue-100 dark:bg-blue-900/40", text: "text-blue-600 dark:text-blue-400", border: "border-blue-200 dark:border-blue-800" },
    purple: { bg: "bg-purple-100 dark:bg-purple-900/40", text: "text-purple-600 dark:text-purple-400", border: "border-purple-200 dark:border-purple-800" },
    amber: { bg: "bg-amber-100 dark:bg-amber-900/40", text: "text-amber-600 dark:text-amber-400", border: "border-amber-200 dark:border-amber-800" },
    rose: { bg: "bg-rose-100 dark:bg-rose-900/40", text: "text-rose-600 dark:text-rose-400", border: "border-rose-200 dark:border-rose-800" },
    sky: { bg: "bg-sky-100 dark:bg-sky-900/40", text: "text-sky-600 dark:text-sky-400", border: "border-sky-200 dark:border-sky-800" },
    teal: { bg: "bg-teal-100 dark:bg-teal-900/40", text: "text-teal-600 dark:text-teal-400", border: "border-teal-200 dark:border-teal-800" },
    gray: { bg: "bg-gray-100 dark:bg-gray-700/40", text: "text-gray-600 dark:text-gray-300", border: "border-gray-200 dark:border-gray-700" },
  }[color] || { bg: "bg-indigo-100 dark:bg-indigo-900/40", text: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-200 dark:border-indigo-800" };

  return (
    <Card className={`p-4 ${c.border}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${c.bg} shrink-0`}>
          <Icon className={`w-5 h-5 ${c.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-bold ${c.text} truncate`}>{value}</p>
          {sub && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{sub}</p>}
        </div>
        {trend !== undefined && trend !== null && (
          <div className={`shrink-0 text-xs font-semibold ${trend > 0 ? "text-emerald-600 dark:text-emerald-400" : trend < 0 ? "text-red-500" : "text-gray-400"}`}>
            {trend > 0 ? <ArrowUpRight className="w-4 h-4" /> : trend < 0 ? <ArrowDownRight className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
          </div>
        )}
      </div>
    </Card>
  );
};

const SectionTitle = ({ icon: Icon, title, accent = "indigo", badge }) => (
  <div className="flex items-center gap-2 mb-3">
    <Icon className={`w-5 h-5 text-${accent}-600 dark:text-${accent}-400`} />
    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h2>
    {badge && (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
        {badge}
      </span>
    )}
  </div>
);

const ChartCard = ({ icon: Icon, title, subtitle, children, className = "" }) => (
  <Card className={`p-4 ${className}`}>
    <div className="flex items-center gap-2 mb-1">
      {Icon && <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
      <h3 className="text-sm font-semibold text-gray-800 dark:text-white">{title}</h3>
    </div>
    {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{subtitle}</p>}
    {children}
  </Card>
);

const BarList = ({ items = [], valueFormatter = (v) => v, colorClass = "from-blue-500 to-indigo-600" }) => {
  const max = Math.max(...items.map((i) => Number(i.value || 0)), 0);
  if (!items.length)
    return <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">Sin datos</p>;
  return (
    <div className="space-y-2">
      {items.map((item, idx) => {
        const num = Number(item.value || 0);
        const pct = max > 0 ? Math.max((num / max) * 100, 2) : 0;
        return (
          <div key={item.label || idx}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600 dark:text-gray-300 truncate max-w-[60%]">{item.label}</span>
              <span className="font-semibold text-gray-900 dark:text-white">{valueFormatter(num)}</span>
            </div>
            <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className={`h-full bg-linear-to-r ${colorClass} rounded-full`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const GaugeKpi = ({ label, value, max = 100, color = "emerald", subtitle }) => {
  const pct = Math.min(Math.max(value ?? 0, 0), max);
  const colors = {
    emerald: { bar: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
    rose: { bar: "bg-rose-500", text: "text-rose-600 dark:text-rose-400" },
    amber: { bar: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  }[color] || { bar: "bg-blue-500", text: "text-blue-600 dark:text-blue-400" };
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-baseline">
        <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">{label}</p>
        <p className={`text-xl font-bold ${colors.text}`}>{fmtPct(value)}</p>
      </div>
      <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full ${colors.bar} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      {subtitle && <p className="text-xs text-gray-400 dark:text-gray-500">{subtitle}</p>}
    </div>
  );
};

const ProcessStatusBadge = ({ status, count }) => {
  const statusStyles = {
    en_proceso:    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    cerrado:       "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    abierto:       "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
    pendiente:     "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    completado:    "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
    lavado:        "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
    hidrotermico:  "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    default:       "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  };
  const cls = statusStyles[status] || statusStyles.default;
  return (
    <div className={`rounded-xl px-4 py-3 text-center ${cls}`}>
      <p className="text-2xl font-bold">{fmtNum(count)}</p>
      <p className="text-xs uppercase tracking-wide mt-0.5">{status.replace(/_/g, " ")}</p>
    </div>
  );
};

const SharedFilters = ({
  presetRange, setPresetRange,
  filterFrom, setFilterFrom,
  filterTo, setFilterTo,
  producerFilter, setProducerFilter,
  zoneFilter, setZoneFilter,
  lotFilter, setLotFilter,
  originOptions,
  onClear,
}) => (
  <Card className="p-4">
    <div className="flex items-center gap-2 mb-3">
      <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
      <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Filtros</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-3">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Rango rápido</label>
        <select value={presetRange} onChange={(e) => setPresetRange(e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
          <option value="custom">Personalizado</option>
          <option value="7d">Últimos 7 días</option>
          <option value="30d">Últimos 30 días</option>
          <option value="90d">Últimos 90 días</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Desde</label>
        <input type="date" value={filterFrom} onChange={(e) => { setPresetRange("custom"); setFilterFrom(e.target.value); }} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Hasta</label>
        <input type="date" value={filterTo} onChange={(e) => { setPresetRange("custom"); setFilterTo(e.target.value); }} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Productor</label>
        <select value={producerFilter} onChange={(e) => setProducerFilter(e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
          <option value="all">Todos</option>
          {originOptions.producers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Zona</label>
        <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
          <option value="all">Todas</option>
          {originOptions.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Lote</label>
        <select value={lotFilter} onChange={(e) => setLotFilter(e.target.value)} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500">
          <option value="all">Todos</option>
          {originOptions.lots.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>
      <div className="flex items-end">
        <button onClick={onClear} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
          Limpiar
        </button>
      </div>
    </div>
  </Card>
);

// ─────────────────────────── Executive Dashboard ────────────────────────────

function ExecutiveDashboard({ kpiData, kpiLoading, kpiError, filterFrom, setFilterFrom, filterTo, setFilterTo, presetRange, setPresetRange, onRefresh }) {
  const d = kpiData;

  const serieDiaria = useMemo(() => {
    return (d?.serie_diaria || []).map((row) => ({
      ...row,
      label: shortDay(row.fecha),
    }));
  }, [d]);

  const topProductores = useMemo(
    () => (d?.top_productores || []).map((p) => ({ label: p.nombre, value: p.kg, recepciones: p.recepciones })),
    [d],
  );

  const topVariedades = useMemo(
    () => (d?.top_variedades || []).map((v) => ({ name: v.nombre, value: v.pallets, kg: v.kg })),
    [d],
  );

  const procesoStatus = d?.proceso_status || {};

  if (kpiLoading && !d) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-gray-500 dark:text-gray-400 text-sm">Cargando métricas ejecutivas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtro de período */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Período de análisis</span>
          </div>
          <div className="flex flex-wrap gap-2 flex-1">
            {["7d","30d","90d"].map((p) => (
              <button key={p} onClick={() => setPresetRange(p)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${presetRange === p ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
                {p === "7d" ? "7 días" : p === "30d" ? "30 días" : "90 días"}
              </button>
            ))}
            <button onClick={() => setPresetRange("custom")} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${presetRange === "custom" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
              Personalizado
            </button>
          </div>
          {presetRange === "custom" && (
            <div className="flex gap-2">
              <input type="date" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)} className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500" />
              <input type="date" value={filterTo} onChange={(e) => setFilterTo(e.target.value)} className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}
        </div>
      </Card>

      {kpiError && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {kpiError}
        </div>
      )}

      {/* ─── Hoy ─── */}
      <section>
        <SectionTitle icon={Calendar} title="Hoy" accent="indigo" badge={d?.periodo?.hoy} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiCard icon={PackageOpen} label="Recepciones hoy" value={fmtNum(d?.hoy?.recepciones?.count)} sub={`${fmtKg(d?.hoy?.recepciones?.kg)} recibidos`} color="indigo" />
          <KpiCard icon={Package} label="Producción hoy" value={`${fmtNum(d?.hoy?.produccion?.pallets)} pallets`} sub={`${fmtNum(d?.hoy?.produccion?.cajas)} cajas · ${fmtKg(d?.hoy?.produccion?.kg)}`} color="emerald" />
          <KpiCard icon={Truck} label="Embarques hoy" value={`${fmtNum(d?.hoy?.embarques?.count)} embarques`} sub={`${fmtNum(d?.hoy?.embarques?.pallets)} pallets · ${fmtKg(d?.hoy?.embarques?.kg)}`} color="sky" />
          <KpiCard icon={ShoppingCart} label="Salida rezaga hoy" value={fmtMoney(d?.hoy?.salida_rezaga?.monto)} sub={`${fmtKg(d?.hoy?.salida_rezaga?.kg)} vendidos`} color="amber" />
        </div>
      </section>

      {/* ─── Acumulado ─── */}
      <section>
        <SectionTitle icon={TrendingUp} title="Acumulado del período" accent="emerald" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiCard icon={PackageOpen} label="Recepciones" value={fmtNum(d?.acumulado?.recepciones?.count)} sub={fmtKg(d?.acumulado?.recepciones?.kg)} color="indigo" />
          <KpiCard icon={Users} label="Productores" value={fmtNum(d?.acumulado?.recepciones?.productores)} sub="únicos con entrega" color="purple" />
          <KpiCard icon={Package} label="Pallets producidos" value={fmtNum(d?.acumulado?.produccion?.pallets)} sub={`${fmtNum(d?.acumulado?.produccion?.cajas)} cajas · ${fmtKg(d?.acumulado?.produccion?.kg)}`} color="emerald" />
          <KpiCard icon={Truck} label="Embarques" value={fmtNum(d?.acumulado?.embarques?.count)} sub={`${fmtNum(d?.acumulado?.embarques?.pallets)} pallets · ${fmtNum(d?.acumulado?.embarques?.manifiestos)} manifiestos`} color="sky" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
          <KpiCard icon={Snowflake} label="En cuarto frío" value={`${fmtNum(d?.cuarto_frio?.pallets)} pallets`} sub={`${fmtNum(d?.cuarto_frio?.cajas)} cajas · ${fmtKg(d?.cuarto_frio?.kg)}`} color="blue" />
          <KpiCard icon={Boxes} label="Disponible (no emb.)" value={`${fmtNum(d?.disponible?.pallets)} pallets`} sub={`${fmtNum(d?.disponible?.cajas)} cajas`} color="teal" />
          <KpiCard icon={Trash2} label="Rezaga generada" value={fmtKg(d?.acumulado?.rezaga?.generada_kg)} sub={`${fmtKg(d?.acumulado?.rezaga?.disponible_kg)} pendiente`} color="rose" />
          <KpiCard icon={DollarSign} label="Ingresos rezaga" value={fmtMoney(d?.acumulado?.salida_rezaga?.monto)} sub={`${fmtKg(d?.acumulado?.salida_rezaga?.kg)} vendidos`} color="amber" />
        </div>
      </section>

      {/* ─── KPIs de Eficiencia ─── */}
      <section>
        <SectionTitle icon={Activity} title="Indicadores de eficiencia" accent="purple" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 border border-emerald-200 dark:border-emerald-800">
            <GaugeKpi
              label="Rendimiento (Yield)"
              value={d?.kpis?.yield_pct}
              color="emerald"
              subtitle={`${fmtKg(d?.acumulado?.produccion?.kg)} producidos / ${fmtKg(d?.acumulado?.recepciones?.kg)} recibidos`}
            />
          </Card>
          <Card className="p-5 border border-rose-200 dark:border-rose-800">
            <GaugeKpi
              label="% Rezaga"
              value={d?.kpis?.rezaga_pct}
              color="rose"
              subtitle={`${fmtKg(d?.acumulado?.rezaga?.generada_kg)} generados vs ${fmtKg(d?.acumulado?.recepciones?.kg)} recibidos`}
            />
          </Card>
          <Card className="p-5 border border-amber-200 dark:border-amber-800">
            <GaugeKpi
              label="% Cumple calidad"
              value={d?.acumulado?.calidad?.promedio_cumple}
              color="amber"
              subtitle={`Promedio de ${fmtNum(d?.acumulado?.calidad?.muestreos)} muestreos`}
            />
          </Card>
        </div>
      </section>

      {/* ─── Serie diaria ─── */}
      {serieDiaria.length > 0 && (
        <section>
          <SectionTitle icon={BarChart3} title="Tendencia diaria" accent="blue" />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <ChartCard icon={PackageOpen} title="Kg Recibidos vs Producidos (diario)" subtitle="Tendencia de flujo de materia">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={serieDiaria} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="gradRec" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradProd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={55} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v, name) => [`${fmtNum(v,1)} kg`, name]} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="rec_kg" name="Recibido kg" stroke="#6366f1" fill="url(#gradRec)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="prod_kg" name="Producido kg" stroke="#10b981" fill="url(#gradProd)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="rezaga_kg" name="Rezaga kg" stroke="#ef4444" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard icon={Truck} title="Pallets producidos y embarcados (diario)" subtitle="Flujo de salida de producto terminado">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={serieDiaria} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={40} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="pallets" name="Pallets prod." fill="#10b981" radius={[3,3,0,0]} maxBarSize={24} />
                  <Bar dataKey="embarque_pallets" name="Pallets emb." fill="#0ea5e9" radius={[3,3,0,0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>
      )}

      {/* ─── Top Productores + Variedades ─── */}
      <section>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartCard icon={Users} title="Top 10 Productores" subtitle="Por kg recibido en el período">
            <BarList
              items={topProductores}
              valueFormatter={(v) => fmtKg(v)}
              colorClass="from-indigo-500 to-purple-600"
            />
          </ChartCard>

          <ChartCard icon={Package} title="Producción por variedad" subtitle="Pallets empacados por variedad">
            {topVariedades.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <RePieChart>
                  <Pie
                    data={topVariedades}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ""}
                    labelLine={false}
                  >
                    {topVariedades.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, name) => [`${fmtNum(v)} pallets`, name]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </RePieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">Sin datos de variedades</p>
            )}
          </ChartCard>
        </div>
      </section>

      {/* ─── Proceso por status ─── */}
      {Object.keys(procesoStatus).length > 0 && (
        <section>
          <SectionTitle icon={Layers} title="Estado del proceso (piso)" accent="purple" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(procesoStatus).map(([status, count]) => (
              <ProcessStatusBadge key={status} status={status} count={count} />
            ))}
          </div>
        </section>
      )}

      {/* ─── Calidad detalle ─── */}
      {d?.acumulado?.calidad?.muestreos > 0 && (
        <section>
          <SectionTitle icon={ClipboardCheck} title="Calidad" accent="teal" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <KpiCard icon={ClipboardCheck} label="Muestreos realizados" value={fmtNum(d?.acumulado?.calidad?.muestreos)} color="teal" />
            <KpiCard icon={Activity} label="% Cumple promedio" value={fmtPct(d?.acumulado?.calidad?.promedio_cumple)} color="emerald" />
            <KpiCard icon={AlertCircle} label="% Defectos promedio" value={fmtPct(d?.acumulado?.calidad?.promedio_defectos)} color="rose" />
          </div>
        </section>
      )}
    </div>
  );
}

// ─────────────────────────── Main Component ────────────────────────────────

export function DashboardEmpaqueView() {
  return <DashboardEmpaqueInner />;
}

function DashboardEmpaqueInner() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { submodule } = useWorkspace();

  const [dashboardView, setDashboardView] = useState("general");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");
  const [presetRange, setPresetRange] = useState("30d");
  const [producerFilter, setProducerFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [lotFilter, setLotFilter] = useState("all");

  const kpiFilters = useMemo(
    () => ({ from: filterFrom, to: filterTo }),
    [filterFrom, filterTo],
  );

  const { kpiData, kpiLoading, kpiError, refreshKpis, metrics, raw, loading, error, refresh } =
    useDashboardEmpaque(
      temporadaActiva?.id,
      empaqueActivo?.id,
      empaqueActivo,
      kpiFilters,
    );

  // Aplicar preset de rango a los filtros
  useEffect(() => {
    if (presetRange === "custom") return;
    const { from, to } = getPresetDates(presetRange);
    setFilterFrom(from);
    setFilterTo(to);
  }, [presetRange]);

  const originOptions = useMemo(() => {
    const producerMap = new Map();
    const zoneMap = new Map();
    const lotMap = new Map();
    (raw.recepciones || []).forEach((r) => {
      const meta = extractOriginMeta(r);
      if (meta.productorId) producerMap.set(meta.productorId, meta.productorName);
      if (meta.zonaId) zoneMap.set(meta.zonaId, meta.zonaName);
      if (meta.loteId) lotMap.set(meta.loteId, meta.loteName);
    });
    const toArr = (map) =>
      [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
    return { producers: toArr(producerMap), zones: toArr(zoneMap), lots: toArr(lotMap) };
  }, [raw.recepciones]);

  const productionSnapshot = useMemo(() => {
    const hoy = todayISO();
    const producciones = raw.producciones || [];
    const produccionesHoy = producciones.filter(
      (p) => toIsoDay(getDateValue(p, ["fechaProduccion","fecha","createdAt"])) === hoy,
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

  if (!temporadaActiva) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-6">
        <Card className="p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50" />
          <p className="text-gray-500 dark:text-gray-400">Selecciona una temporada para ver el dashboard de empaque</p>
        </Card>
      </div>
    );
  }

  const isGeneralLoading = loading && !raw.recepciones?.length;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-linear-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/25">
            <DynamicIcon name={submodule?.icon || "LayoutDashboard"} className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{submodule?.name || "Dashboard de Empaque"}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Temporada: <span className="font-semibold">{temporadaActiva?.nombre || "—"}</span>{" "}
              · Planta: <span className="font-semibold">{empaqueActivo?.name || "Todas"}</span>
            </p>
          </div>
        </div>
        <button
          onClick={dashboardView === "general" ? refreshKpis : refresh}
          disabled={kpiLoading || loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${kpiLoading || loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      {/* Navegación de submódulos */}
      <Card className="p-3 border border-gray-200 dark:border-gray-700">
        <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5" /> Vista
        </p>
        <div className="flex flex-wrap gap-2">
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
                <Icon className="w-4 h-4" />
                {v.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* ── Vista Ejecutiva ── */}
      {dashboardView === "general" && (
        <ExecutiveDashboard
          kpiData={kpiData}
          kpiLoading={kpiLoading}
          kpiError={kpiError}
          filterFrom={filterFrom}
          setFilterFrom={setFilterFrom}
          filterTo={filterTo}
          setFilterTo={setFilterTo}
          presetRange={presetRange}
          setPresetRange={setPresetRange}
          onRefresh={refreshKpis}
        />
      )}

      {/* ── Vistas de Submódulo ── */}
      {dashboardView !== "general" && (
        <>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {isGeneralLoading ? (
            <LoadingScreen message="Cargando datos del submódulo..." />
          ) : (
            <>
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
                <RecepcionesDashboard raw={raw} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
              {dashboardView === "lavado" && <LavadoDashboard metrics={metrics} />}
              {dashboardView === "proceso" && (
                <ProcesoDashboard raw={raw} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
              {dashboardView === "produccion" && (
                <ProduccionDashboard raw={raw} metrics={metrics} snapshot={productionSnapshot} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
              {dashboardView === "embarques" && (
                <EmbarquesDashboard raw={raw} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
              {dashboardView === "rezaga" && (
                <RezagaDashboard raw={raw} metrics={metrics} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
              {dashboardView === "salida-rezaga" && (
                <SalidaRezagaDashboard raw={raw} metrics={metrics} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
              {dashboardView === "calidad" && (
                <CalidadDashboard raw={raw} metrics={metrics} filters={{ filterFrom, filterTo, producerFilter, zoneFilter, lotFilter }} />
              )}
            </>
          )}
        </>
      )}
    </motion.div>
  );
}

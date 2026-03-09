import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  DollarSign,
  Plus,
  Pencil,
  Trash2,
  BarChart3,
  List,
  TrendingUp,
  Layers,
  Leaf,
  Package,
  ShoppingCart,
  Truck,
  Box,
  FileText,
  Tag,
  Filter,
} from "lucide-react";
import {
  useEtapas,
  useLotesSimple,
  useCosteoAgricola,
} from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import CosteoManualModal from "../../../../../components/splendidfarms/operacion-agricola/CosteoManualModal";

/* ─── helpers ─── */
const formatMoney = (v) =>
  v != null
    ? `$${Number(v).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`
    : "$0.00";

const formatDate = (d) => {
  if (!d) return "—";
  const dt = new Date(d + (d.includes("T") ? "" : "T00:00:00"));
  return dt.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const FUENTE_ICONS = {
  requisicion: ShoppingCart,
  orden_compra: Truck,
  movimiento_inventario: Box,
  manual: FileText,
};

const FUENTE_LABELS = {
  requisicion: "Requisición",
  orden_compra: "Orden de Compra",
  movimiento_inventario: "Inventario",
  manual: "Manual",
};

const FUENTE_COLORS = {
  requisicion: "text-orange-500",
  orden_compra: "text-indigo-500",
  movimiento_inventario: "text-purple-500",
  manual: "text-emerald-500",
};

const CAT_COLORS = {
  fertilizante: "#22c55e",
  agroquimico: "#ef4444",
  semilla: "#f59e0b",
  mano_de_obra: "#3b82f6",
  maquinaria: "#8b5cf6",
  riego: "#06b6d4",
  transporte: "#f97316",
  empaque: "#ec4899",
  otro: "#6b7280",
};

/* ═══════════════════════════════
   TAB: Dashboard
   ═══════════════════════════════ */
const DashboardTab = ({ dashboard, loading }) => {
  if (loading && !dashboard)
    return <LoadingScreen message='Cargando dashboard...' />;
  if (!dashboard)
    return (
      <div className='text-center py-16 text-gray-500 dark:text-gray-400'>
        <Calculator className='w-12 h-12 mx-auto mb-3 opacity-30' />
        <p className='font-medium'>Sin datos de costeo</p>
        <p className='text-sm'>
          Registra costos manuales o genera órdenes de compra desde
          requisiciones.
        </p>
      </div>
    );

  const maxCatValue = Math.max(
    ...(dashboard.porCategoria || []).map((c) => parseFloat(c.total) || 0),
    1,
  );
  const maxLoteValue = Math.max(
    ...(dashboard.porLote || []).map((l) => parseFloat(l.total) || 0),
    1,
  );

  return (
    <div className='space-y-6'>
      {/* Summary Cards */}
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <div className='bg-linear-to-br from-emerald-500 to-emerald-600 p-5 rounded-xl text-white shadow-lg shadow-emerald-600/20'>
          <div className='flex items-center gap-3'>
            <DollarSign className='w-8 h-8 opacity-80' />
            <div>
              <p className='text-sm opacity-80'>Costo Total</p>
              <p className='text-2xl font-bold'>
                {formatMoney(dashboard.totalGeneral)}
              </p>
            </div>
          </div>
        </div>
        <div className='bg-linear-to-br from-blue-500 to-blue-600 p-5 rounded-xl text-white shadow-lg shadow-blue-600/20'>
          <div className='flex items-center gap-3'>
            <Layers className='w-8 h-8 opacity-80' />
            <div>
              <p className='text-sm opacity-80'>Superficie Total</p>
              <p className='text-2xl font-bold'>
                {dashboard.superficieTotal
                  ? `${Number(dashboard.superficieTotal).toFixed(1)} ha`
                  : "—"}
              </p>
            </div>
          </div>
        </div>
        <div className='bg-linear-to-br from-amber-500 to-amber-600 p-5 rounded-xl text-white shadow-lg shadow-amber-600/20'>
          <div className='flex items-center gap-3'>
            <TrendingUp className='w-8 h-8 opacity-80' />
            <div>
              <p className='text-sm opacity-80'>Costo / Hectárea</p>
              <p className='text-2xl font-bold'>
                {formatMoney(dashboard.costoPorHectarea)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts - Category + Lote */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Por Categoría */}
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2'>
            <Tag className='w-4 h-4 text-emerald-500' />
            Costos por Categoría
          </h3>
          {!dashboard.porCategoria?.length ? (
            <p className='text-sm text-gray-400 text-center py-6'>Sin datos</p>
          ) : (
            <div className='space-y-3'>
              {dashboard.porCategoria.map((cat, idx) => {
                const pct = (parseFloat(cat.total) / maxCatValue) * 100;
                return (
                  <div key={idx}>
                    <div className='flex items-center justify-between text-sm mb-1'>
                      <span className='text-gray-700 dark:text-gray-300 capitalize'>
                        {cat.categoria?.replace(/_/g, " ") || "Sin categoría"}
                      </span>
                      <span className='font-medium text-gray-800 dark:text-white'>
                        {formatMoney(cat.total)}
                      </span>
                    </div>
                    <div className='w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5'>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.1 }}
                        className='h-2.5 rounded-full'
                        style={{
                          backgroundColor:
                            CAT_COLORS[cat.categoria] || "#6b7280",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Por Lote */}
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2'>
            <Leaf className='w-4 h-4 text-green-500' />
            Costos por Lote
          </h3>
          {!dashboard.porLote?.length ? (
            <p className='text-sm text-gray-400 text-center py-6'>Sin datos</p>
          ) : (
            <div className='space-y-3'>
              {dashboard.porLote.map((lote, idx) => {
                const pct = (parseFloat(lote.total) / maxLoteValue) * 100;
                return (
                  <div key={idx}>
                    <div className='flex items-center justify-between text-sm mb-1'>
                      <span className='text-gray-700 dark:text-gray-300'>
                        {lote.loteNombre || `Lote ${lote.loteId}`}
                      </span>
                      <span className='font-medium text-gray-800 dark:text-white'>
                        {formatMoney(lote.total)}
                      </span>
                    </div>
                    <div className='w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5'>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.1 }}
                        className='h-2.5 rounded-full bg-green-500'
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Por Fuente */}
      <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5'>
        <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2'>
          <BarChart3 className='w-4 h-4 text-blue-500' />
          Origen de Costos
        </h3>
        <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
          {(dashboard.porFuente || []).map((f, idx) => {
            const FIcon = FUENTE_ICONS[f.tipoFuente] || FileText;
            return (
              <div
                key={idx}
                className='text-center p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl'
              >
                <FIcon
                  className={`w-6 h-6 mx-auto mb-1 ${FUENTE_COLORS[f.tipoFuente] || "text-gray-500"}`}
                />
                <p className='text-xs text-gray-500 capitalize'>
                  {FUENTE_LABELS[f.tipoFuente] || f.tipoFuente}
                </p>
                <p className='text-sm font-bold text-gray-800 dark:text-white mt-1'>
                  {formatMoney(f.total)}
                </p>
                <p className='text-xs text-gray-400'>{f.registros} registros</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Últimos registros */}
      {dashboard.ultimosRegistros?.length > 0 && (
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5'>
          <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3'>
            Últimos Registros
          </h3>
          <div className='space-y-2'>
            {dashboard.ultimosRegistros.map((r) => {
              const FIcon = FUENTE_ICONS[r.tipoFuente] || FileText;
              return (
                <div
                  key={r.id}
                  className='flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-700/30 rounded-lg text-sm'
                >
                  <FIcon
                    className={`w-4 h-4 shrink-0 ${FUENTE_COLORS[r.tipoFuente] || "text-gray-500"}`}
                  />
                  <span className='flex-1 truncate text-gray-700 dark:text-gray-300'>
                    {r.descripcion}
                  </span>
                  <span className='text-xs text-gray-400'>
                    {formatDate(r.fecha)}
                  </span>
                  <span className='font-medium text-green-600 shrink-0'>
                    {formatMoney(r.costoTotal)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════
   TAB: Detalle de costos
   ═══════════════════════════════ */
const DetalleTab = ({
  costeos,
  loading,
  etapas,
  lotes,
  onNew,
  onEdit,
  onDelete,
  filters,
  setFilters,
  total,
}) => {
  return (
    <div className='space-y-4'>
      {/* Filters */}
      <div className='flex flex-wrap gap-3 items-end'>
        <div>
          <label className='block text-xs text-gray-500 mb-1'>Lote</label>
          <select
            value={filters.loteId || ""}
            onChange={(e) =>
              setFilters({ ...filters, loteId: e.target.value || undefined })
            }
            className='px-3 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
          >
            <option value=''>Todos</option>
            {lotes.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='block text-xs text-gray-500 mb-1'>Categoría</label>
          <select
            value={filters.categoria || ""}
            onChange={(e) =>
              setFilters({ ...filters, categoria: e.target.value || undefined })
            }
            className='px-3 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
          >
            <option value=''>Todas</option>
            {Object.keys(CAT_COLORS).map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className='block text-xs text-gray-500 mb-1'>Fuente</label>
          <select
            value={filters.tipoFuente || ""}
            onChange={(e) =>
              setFilters({
                ...filters,
                tipoFuente: e.target.value || undefined,
              })
            }
            className='px-3 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
          >
            <option value=''>Todas</option>
            {Object.entries(FUENTE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className='ml-auto'>
          <button
            onClick={onNew}
            className='flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium shadow-lg shadow-emerald-600/20'
          >
            <Plus className='w-4 h-4' />
            Costo Manual
          </button>
        </div>
      </div>

      {/* Total bar */}
      {total > 0 && (
        <div className='flex items-center justify-end px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800'>
          <span className='text-sm text-gray-600 dark:text-gray-400'>
            Total filtrado:
          </span>
          <span className='ml-2 text-lg font-bold text-emerald-600'>
            {formatMoney(total)}
          </span>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <LoadingScreen message='Cargando costos...' />
      ) : !costeos?.length ? (
        <div className='text-center py-12 text-gray-500 dark:text-gray-400'>
          <Calculator className='w-12 h-12 mx-auto mb-3 opacity-30' />
          <p className='font-medium'>No hay costos registrados</p>
          <p className='text-sm'>
            Agrega un costo manual o genera OC desde requisiciones.
          </p>
        </div>
      ) : (
        <div className='space-y-2'>
          <AnimatePresence>
            {costeos.map((c) => {
              const FIcon = FUENTE_ICONS[c.tipoFuente] || FileText;
              return (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className='p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow'
                >
                  <div className='flex items-center gap-3'>
                    <FIcon
                      className={`w-5 h-5 shrink-0 ${FUENTE_COLORS[c.tipoFuente] || "text-gray-500"}`}
                    />
                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-2'>
                        <span className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                          {c.descripcion}
                        </span>
                        {c.categoria && (
                          <span
                            className='px-2 py-0.5 rounded-full text-xs font-medium capitalize'
                            style={{
                              backgroundColor: `${CAT_COLORS[c.categoria] || "#6b7280"}20`,
                              color: CAT_COLORS[c.categoria] || "#6b7280",
                            }}
                          >
                            {c.categoria.replace(/_/g, " ")}
                          </span>
                        )}
                      </div>
                      <div className='flex items-center gap-3 mt-0.5 text-xs text-gray-500'>
                        <span>{formatDate(c.fecha)}</span>
                        <span>
                          {FUENTE_LABELS[c.tipoFuente] || c.tipoFuente}
                        </span>
                        {c.cantidad && (
                          <span>
                            {c.cantidad} {c.unit?.abbreviation || ""} @{" "}
                            {formatMoney(c.costoUnitario)}
                          </span>
                        )}
                        {(c.lote || c.etapa) && (
                          <span className='text-green-500'>
                            <Leaf className='w-3 h-3 inline mr-0.5' />
                            {c.lote?.nombre || ""}{" "}
                            {c.etapa ? `— ${c.etapa.nombre}` : ""}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className='text-sm font-bold text-green-600 shrink-0'>
                      {formatMoney(c.costoTotal)}
                    </span>
                    {c.tipoFuente === "manual" && (
                      <div className='flex items-center gap-1 shrink-0'>
                        <button
                          onClick={() => onEdit(c)}
                          className='p-1.5 text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-lg'
                        >
                          <Pencil className='w-3.5 h-3.5' />
                        </button>
                        <button
                          onClick={() => onDelete(c.id)}
                          className='p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg'
                        >
                          <Trash2 className='w-3.5 h-3.5' />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════
   VISTA PRINCIPAL COSTEO
   ═══════════════════════════════ */
export function CosteoAgricolaView() {
  const { temporadaActiva } = useTemporadaOA();
  const alertCtx = useAlert();
  const { confirmDelete } = useConfirm();
  const { submodule } = useWorkspace();
  const { etapas } = useEtapas();
  const { lotes } = useLotesSimple();
  const {
    dashboard,
    costeos,
    loading,
    error,
    fetchDashboard,
    fetchCosteos,
    createCosteo,
    updateCosteo,
    deleteCosteo,
  } = useCosteoAgricola();

  const [tab, setTab] = useState("dashboard");
  const [showForm, setShowForm] = useState(false);
  const [editCosteo, setEditCosteo] = useState(null);
  const [filters, setFilters] = useState({});

  // Fetch on temporada / tab change
  useEffect(() => {
    if (!temporadaActiva?.id) return;
    if (tab === "dashboard") fetchDashboard();
    else fetchCosteos(filters);
  }, [temporadaActiva?.id, tab]);

  // Refetch when filters change (detalle tab)
  useEffect(() => {
    if (tab === "detalle" && temporadaActiva?.id) fetchCosteos(filters);
  }, [filters]);

  const costoTotal = useMemo(
    () =>
      (costeos || []).reduce((s, c) => s + (parseFloat(c.costoTotal) || 0), 0),
    [costeos],
  );

  const handleSave = async (payload, id) => {
    try {
      if (id) {
        await updateCosteo(id, payload);
        alertCtx.success("Costo actualizado");
      } else {
        await createCosteo(payload);
        alertCtx.success("Costo registrado");
      }
      if (tab === "dashboard") fetchDashboard();
      else fetchCosteos(filters);
    } catch (err) {
      alertCtx.error(err.message || "Error al guardar costo");
      throw err;
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirmDelete("¿Eliminar este registro de costo manual?");
    if (!ok) return;
    try {
      await deleteCosteo(id);
      alertCtx.success("Costo eliminado");
      if (tab === "dashboard") fetchDashboard();
      else fetchCosteos(filters);
    } catch (err) {
      alertCtx.error(err.message || "Error al eliminar");
    }
  };

  const TABS = [
    { key: "dashboard", label: "Dashboard", icon: BarChart3 },
    { key: "detalle", label: "Detalle", icon: List },
  ];

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Calculator"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Costeo Agr\u00edcola"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Control de costos por lote, categor\u00eda y origen
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Card className='p-1.5 w-fit'>
        <div className='flex gap-1'>
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.key
                  ? "bg-white dark:bg-gray-600 text-emerald-700 dark:text-emerald-400 shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
              }`}
            >
              <t.icon className='w-4 h-4' />
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Tab content */}
      {tab === "dashboard" ? (
        <DashboardTab dashboard={dashboard} loading={loading} />
      ) : (
        <DetalleTab
          costeos={costeos}
          loading={loading}
          etapas={etapas}
          lotes={lotes}
          onNew={() => {
            setEditCosteo(null);
            setShowForm(true);
          }}
          onEdit={(c) => {
            setEditCosteo(c);
            setShowForm(true);
          }}
          onDelete={handleDelete}
          filters={filters}
          setFilters={setFilters}
          total={costoTotal}
        />
      )}

      {/* Modal */}
      <CosteoManualModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditCosteo(null);
        }}
        costeo={editCosteo}
        onSave={handleSave}
        etapas={etapas}
        lotes={lotes}
      />
    </div>
  );
}

export default CosteoAgricolaView;

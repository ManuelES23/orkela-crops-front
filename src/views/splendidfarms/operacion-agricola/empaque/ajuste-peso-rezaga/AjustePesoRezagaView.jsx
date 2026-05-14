import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Search,
  Calendar,
  Scale,
  ChevronDown,
  ChevronRight,
  X,
  Droplets,
  TrendingDown,
  AlertTriangle,
} from "lucide-react";
import { useAjustePesoRezaga } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

const MOTIVO_CONFIG = {
  deshidratacion: {
    label: "Deshidratación",
    icon: Droplets,
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  putrefaccion: {
    label: "Putrefacción",
    icon: AlertTriangle,
    badge: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
  merma_natural: {
    label: "Merma natural",
    icon: TrendingDown,
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  otro: {
    label: "Otro",
    icon: Scale,
    badge: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
};

const toSafe = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
const fmt2 = (n) =>
  toSafe(n).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const fmtDay = (key) => {
  if (key === "sin-fecha") return "Sin fecha";
  const [y, m, d] = key.split("-");
  const dias = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  const meses = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  const date = new Date(+y, +m - 1, +d);
  return `${dias[date.getDay()]} ${+d} ${meses[+m - 1]} ${y}`;
};

/* ─────────── Modal nuevo ajuste ─────────── */
function AjusteFormModal({
  isOpen,
  onClose,
  rezagasPendientes,
  loadingRezaga,
  onSave,
}) {
  const [form, setForm] = useState({
    rezagaEmpaqueId: "",
    fechaAjuste: todayISO(),
    kgDespues: "",
    motivo: "merma_natural",
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  const rezagaSel = rezagasPendientes.find(
    (r) => String(r.id) === String(form.rezagaEmpaqueId),
  );
  const kgActual = toSafe(rezagaSel?.cantidadKg);
  const kgDespues = toSafe(form.kgDespues);
  const kgPerdido = kgActual - kgDespues;
  const pctPerdida =
    kgActual > 0 ? ((kgPerdido / kgActual) * 100).toFixed(1) : 0;

  const variedadLabel = (r) =>
    r?.proceso?.etapa?.variedad?.nombre ||
    r?.proceso?.recepcion?.variedad?.nombre ||
    r?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
    "-";

  const productorLabel = (r) =>
    [r?.proceso?.productor?.nombre, r?.proceso?.productor?.apellido]
      .filter(Boolean)
      .join(" ") || "Sin productor";

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.rezagaEmpaqueId) return;
    if (kgDespues <= 0 || kgDespues >= kgActual) return;
    setSaving(true);
    try {
      await onSave(form);
      setForm({
        rezagaEmpaqueId: "",
        fechaAjuste: todayISO(),
        kgDespues: "",
        motivo: "merma_natural",
        observaciones: "",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              Registrar pérdida de peso
            </h2>
            <p className='text-sm text-gray-600 dark:text-gray-300 mt-0.5'>
              El peso de la rezaga se actualizará automáticamente
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <form onSubmit={submit} className='p-6 space-y-4'>
          {/* Selector de rezaga */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Rezaga a ajustar <span className='text-red-500'>*</span>
            </label>
            {loadingRezaga ? (
              <div className='text-xs text-gray-400 py-2'>
                Cargando rezagas pendientes…
              </div>
            ) : (
              <select
                value={form.rezagaEmpaqueId}
                onChange={(e) => setField("rezagaEmpaqueId", e.target.value)}
                required
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              >
                <option value=''>-- Selecciona una rezaga --</option>
                {rezagasPendientes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.folioRezaga} · {r.tipoRezaga} · {variedadLabel(r)} ·{" "}
                    {productorLabel(r)} — {fmt2(r.cantidadKg)} kg
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Info de la rezaga seleccionada */}
          {rezagaSel && (
            <div className='bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 text-xs space-y-1 border border-amber-200 dark:border-amber-700'>
              <div className='flex justify-between'>
                <span className='text-gray-500'>Folio:</span>
                <span className='font-mono font-bold'>
                  {rezagaSel.folioRezaga}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-500'>Tipo:</span>
                <span>{rezagaSel.tipoRezaga}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-500'>Variedad:</span>
                <span>{variedadLabel(rezagaSel)}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-500'>Kg actuales:</span>
                <span className='font-bold text-amber-700 dark:text-amber-300'>
                  {fmt2(kgActual)} kg
                </span>
              </div>
            </div>
          )}

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha de ajuste <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={form.fechaAjuste}
                onChange={(e) => setField("fechaAjuste", e.target.value)}
                required
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Kg después del ajuste <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                step='0.01'
                min='0.01'
                max={kgActual > 0 ? kgActual - 0.01 : undefined}
                value={form.kgDespues}
                onChange={(e) => setField("kgDespues", e.target.value)}
                required
                placeholder='0.00'
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
              />
            </div>
          </div>

          {/* Preview de pérdida */}
          {form.rezagaEmpaqueId && form.kgDespues && kgPerdido > 0 && (
            <div className='bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-3 text-xs flex justify-between items-center'>
              <span className='text-red-700 dark:text-red-300 font-medium'>
                Pérdida a registrar
              </span>
              <span className='font-bold text-red-700 dark:text-red-300 text-base'>
                {fmt2(kgPerdido)} kg ({pctPerdida}%)
              </span>
            </div>
          )}

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Motivo <span className='text-red-500'>*</span>
            </label>
            <select
              value={form.motivo}
              onChange={(e) => setField("motivo", e.target.value)}
              required
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            >
              {Object.entries(MOTIVO_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <textarea
              value={form.observaciones}
              onChange={(e) => setField("observaciones", e.target.value)}
              rows={2}
              placeholder='Ej. lote con signos de deshidratación avanzada'
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>

          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving || !form.rezagaEmpaqueId || kgPerdido <= 0}
              className='px-5 py-2.5 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg transition-all text-sm font-medium disabled:opacity-50 shadow-lg shadow-amber-500/20'
            >
              {saving ? "Registrando…" : "Registrar pérdida"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

/* ─────────── Vista principal ─────────── */
export function AjustePesoRezagaView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    ajustes,
    resumen,
    rezagasPendientes,
    loading,
    loadingRezaga,
    createAjuste,
    deleteAjuste,
  } = useAjustePesoRezaga(temporadaActiva?.id, empaqueActivo?.id);

  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filtroMotivo, setFiltroMotivo] = useState("");
  const [collapsedDays, setCollapsedDays] = useState({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return ajustes.filter((a) => {
      const matchSearch =
        !q ||
        (a.folioAjuste || "").toLowerCase().includes(q) ||
        (a.observaciones || "").toLowerCase().includes(q) ||
        (a.rezaga?.folioRezaga || "").toLowerCase().includes(q);
      const matchMotivo = !filtroMotivo || a.motivo === filtroMotivo;
      return matchSearch && matchMotivo;
    });
  }, [ajustes, search, filtroMotivo]);

  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((a) => {
      const key = a.fechaAjuste
        ? String(a.fechaAjuste).split("T")[0]
        : "sin-fecha";
      (groups[key] ||= []).push(a);
    });
    return Object.entries(groups).sort((x, y) => y[0].localeCompare(x[0]));
  }, [filtered]);

  const onSave = async (data) => {
    await createAjuste(data);
    alert.success("Pérdida de peso registrada correctamente");
  };

  if (!temporadaActiva)
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada
          </p>
        </Card>
      </div>
    );
  if (!empaqueActivo)
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Scale className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona un empaque activo
          </p>
        </Card>
      </div>
    );
  if (loading && ajustes.length === 0)
    return <LoadingScreen message='Cargando ajustes de peso…' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "TrendingDown"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Pérdida de Peso — Rezaga"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Control de mermas por deshidratación / putrefacción
            </p>
          </div>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' /> Registrar pérdida
        </button>
      </div>

      {/* Tarjetas resumen */}
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <Card className='p-4'>
          <div className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1'>
            Total ajustes
          </div>
          <div className='text-2xl font-bold text-gray-900 dark:text-white'>
            {resumen.total_ajustes}
          </div>
        </Card>
        <Card className='p-4'>
          <div className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1'>
            Total kg perdidos
          </div>
          <div className='text-2xl font-bold text-red-600 dark:text-red-400'>
            {fmt2(resumen.total_kg_perdido)} kg
          </div>
        </Card>
        <Card className='p-4'>
          <div className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1'>
            Rezagas pendientes
          </div>
          <div className='text-2xl font-bold text-amber-600 dark:text-amber-400'>
            {rezagasPendientes.length}
          </div>
        </Card>
      </div>

      {/* Filtros */}
      <Card className='p-4'>
        <div className='flex flex-col sm:flex-row gap-3'>
          <div className='relative flex-1'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Buscar por folio, rezaga u observaciones…'
              className='w-full pl-9 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>
          <select
            value={filtroMotivo}
            onChange={(e) => setFiltroMotivo(e.target.value)}
            className='px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
          >
            <option value=''>Todos los motivos</option>
            {Object.entries(MOTIVO_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Lista agrupada por día */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <TrendingDown className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search || filtroMotivo
              ? "Sin resultados"
              : "No hay ajustes de peso registrados"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {groupedByDay.map(([dateKey, items]) => {
            const isCollapsed = collapsedDays[dateKey];
            const kgDia = items.reduce(
              (acc, a) => acc + toSafe(a.kgPerdido),
              0,
            );
            return (
              <Card key={dateKey} className='overflow-hidden'>
                <button
                  onClick={() =>
                    setCollapsedDays((p) => ({ ...p, [dateKey]: !p[dateKey] }))
                  }
                  className='w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'
                >
                  <div className='flex items-center gap-3'>
                    {isCollapsed ? (
                      <ChevronRight className='w-4 h-4 text-gray-400' />
                    ) : (
                      <ChevronDown className='w-4 h-4 text-gray-400' />
                    )}
                    <span className='font-semibold text-gray-800 dark:text-white text-sm'>
                      {fmtDay(dateKey)}
                    </span>
                    <span className='text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full'>
                      {items.length} ajuste{items.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <span className='text-xs font-semibold text-red-600 dark:text-red-400 mr-2'>
                    −{fmt2(kgDia)} kg
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                          <thead className='bg-gray-50/50 dark:bg-gray-700/30'>
                            <tr>
                              <th className='px-3 py-2 text-left text-xs'>
                                Folio ajuste
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Folio rezaga
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Variedad
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Tipo rezaga
                              </th>
                              <th className='px-3 py-2 text-right text-xs'>
                                Kg antes
                              </th>
                              <th className='px-3 py-2 text-right text-xs'>
                                Kg después
                              </th>
                              <th className='px-3 py-2 text-right text-xs'>
                                Kg perdido
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Motivo
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Observaciones
                              </th>
                              <th className='px-3 py-2 text-center text-xs'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {items.map((a) => {
                              const mc =
                                MOTIVO_CONFIG[a.motivo] || MOTIVO_CONFIG.otro;
                              const variedadNombre =
                                a.rezaga?.proceso?.etapa?.variedad?.nombre ||
                                a.rezaga?.proceso?.recepcion?.variedad
                                  ?.nombre ||
                                a.rezaga?.proceso?.recepcion?.salidaCampo
                                  ?.variedad?.nombre ||
                                "-";
                              return (
                                <tr
                                  key={a.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                >
                                  <td className='px-3 py-2.5 font-mono text-xs font-medium text-amber-600 dark:text-amber-400'>
                                    {a.folioAjuste}
                                  </td>
                                  <td className='px-3 py-2.5 font-mono text-xs'>
                                    {a.rezaga?.folioRezaga || "-"}
                                  </td>
                                  <td className='px-3 py-2.5 text-xs'>
                                    {variedadNombre}
                                  </td>
                                  <td className='px-3 py-2.5 text-xs'>
                                    {a.rezaga?.tipoRezaga || "-"}
                                  </td>
                                  <td className='px-3 py-2.5 text-right'>
                                    {fmt2(a.kgAntes)}
                                  </td>
                                  <td className='px-3 py-2.5 text-right'>
                                    {fmt2(a.kgDespues)}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-semibold text-red-600 dark:text-red-400'>
                                    −{fmt2(a.kgPerdido)}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <span
                                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${mc.badge}`}
                                    >
                                      {mc.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5 text-xs text-gray-500 dark:text-gray-400 max-w-[160px] truncate'>
                                    {a.observaciones || "-"}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <div className='flex items-center justify-center'>
                                      <button
                                        onClick={() =>
                                          confirmDelete(
                                            `Ajuste ${a.folioAjuste}`,
                                            async () => {
                                              await deleteAjuste(a.id);
                                              alert.success(
                                                "Ajuste eliminado y peso restaurado",
                                              );
                                            },
                                          )
                                        }
                                        className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                                        title='Eliminar y restaurar peso'
                                      >
                                        <Trash2 className='w-4 h-4' />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}

      <AjusteFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        rezagasPendientes={rezagasPendientes}
        loadingRezaga={loadingRezaga}
        onSave={onSave}
      />
    </div>
  );
}

export default AjustePesoRezagaView;

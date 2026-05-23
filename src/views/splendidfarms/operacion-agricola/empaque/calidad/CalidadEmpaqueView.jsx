import { useState, useMemo, useCallback, useEffect, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { pdf } from "@react-pdf/renderer";
import {
  Plus,
  Edit,
  Trash2,
  ClipboardCheck,
  Search,
  X,
  FileText,
  Bug,
  AlertCircle,
  ChevronRight,
  BarChart2,
  CheckCircle2,
  XCircle,
  Download,
} from "lucide-react";
import { useCalidadEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { usePlagas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/usePlagas";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useAuth } from "../../../../../contexts/AuthContext";
import { LoadingScreen } from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";
import CalidadRecepcionPDF from "../../../../../components/splendidfarms/operacion-agricola/empaque/CalidadRecepcionPDF";
import CalidadEmpacadoresPDF from "../../../../../components/splendidfarms/operacion-agricola/empaque/CalidadEmpacadoresPDF";

/* ─────────────── helpers ─────────────── */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const currentTimeHHMM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const fmtPct = (n) =>
  n === null || n === undefined || n === "" ? "—" : `${Number(n).toFixed(2)}%`;

const calcCumpleInfo = (muestraSize, conteo, plagas) => {
  const base = Number(conteo) || Number(muestraSize) || 0;
  const defectos = (plagas || []).reduce(
    (acc, p) => acc + (Number(p.cantidad) || 0),
    0,
  );
  const cumple = Math.max(0, base - defectos);
  const pct = base > 0 ? (cumple / base) * 100 : 0;
  return { cumple, noCumple: defectos, pct };
};

const califAuto = (pct) => {
  if (pct >= 95) return "Bueno";
  if (pct >= 80) return "Regular";
  return "Malo";
};

const pctBadge = (pct) => {
  const n = Number(pct);
  if (n >= 95)
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300";
  if (n >= 80)
    return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300";
  return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300";
};

const normalizeEvalType = (tipo) => {
  const t = String(tipo || "")
    .toLowerCase()
    .trim();
  if (t === "wc") return "empacadores";
  return t;
};

const INPUT_CLS =
  "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-colors";
const LABEL_CLS =
  "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

/* ─────────────── Modal Quick Create Plaga ─────────────── */
const PlagaQuickModal = ({ isOpen, onClose, onSave }) => {
  const [form, setForm] = useState({
    nombre: "",
    abreviatura: "",
    tipo: "insecto",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setForm({ nombre: "", abreviatura: "", tipo: "insecto" });
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...form, abreviatura: form.abreviatura || undefined });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden'
      >
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h3 className='text-lg font-bold text-gray-800 dark:text-white'>
              Nueva Plaga
            </h3>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
              Agregar al catálogo
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-5 space-y-4'>
          <div>
            <label className={LABEL_CLS}>
              Nombre <span className='text-red-500'>*</span>
            </label>
            <input
              required
              type='text'
              value={form.nombre}
              onChange={(e) =>
                setForm((f) => ({ ...f, nombre: e.target.value }))
              }
              className={INPUT_CLS}
              placeholder='Ej: Trips occidental'
            />
          </div>
          <div>
            <label className={LABEL_CLS}>
              Abreviatura{" "}
              <span className='text-xs text-gray-400 font-normal'>
                (opcional · auto-generada)
              </span>
            </label>
            <input
              type='text'
              maxLength={15}
              value={form.abreviatura}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  abreviatura: e.target.value.toUpperCase(),
                }))
              }
              className={INPUT_CLS + " uppercase"}
              placeholder='Ej: TRIPS'
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value }))}
              className={INPUT_CLS}
            >
              <option value='insecto'>Insecto</option>
              <option value='hongo'>Hongo</option>
              <option value='bacteria'>Bacteria</option>
              <option value='maleza'>Maleza</option>
              <option value='virus'>Virus</option>
              <option value='nematodo'>Nematodo</option>
              <option value='otro'>Otro</option>
            </select>
          </div>

          <div className='flex justify-end gap-2 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors disabled:opacity-50'
            >
              {saving ? "Guardando..." : "Crear plaga"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ─────────────── Modal CRUD de Plagas ─────────────── */
const PlagasCrudModal = ({
  isOpen,
  onClose,
  plagas,
  loading,
  onCreate,
  onUpdate,
  onDelete,
  confirmDelete,
}) => {
  const emptyForm = { nombre: "", abreviatura: "", tipo: "insecto" };
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setForm(emptyForm);
      setEditing(null);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const list = plagas || [];
    if (!search.trim()) return list;
    const s = search.toLowerCase();
    return list.filter(
      (p) =>
        (p.nombre || "").toLowerCase().includes(s) ||
        (p.abreviatura || "").toLowerCase().includes(s) ||
        (p.tipo || "").toLowerCase().includes(s),
    );
  }, [plagas, search]);

  const beginEdit = (plaga) => {
    setEditing(plaga);
    setForm({
      nombre: plaga.nombre || "",
      abreviatura: plaga.abreviatura || "",
      tipo: plaga.tipo || "insecto",
    });
  };

  const resetForm = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nombre: form.nombre,
        abreviatura: form.abreviatura || undefined,
        tipo: form.tipo,
      };
      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onCreate(payload);
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plaga) => {
    const ok = await confirmDelete(
      `¿Eliminar la plaga ${plaga.nombre}? Esta acción no se puede deshacer.`,
    );
    if (!ok) return;
    await onDelete(plaga.id);
    if (editing?.id === plaga.id) resetForm();
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              Gestión de Plagas
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              Catálogo general para evaluaciones de calidad
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
            aria-label='Cerrar gestión de plagas'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <div className='p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-5 gap-6'>
          <form
            onSubmit={handleSubmit}
            className='lg:col-span-2 bg-gray-50 dark:bg-gray-700/20 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-4 h-fit'
          >
            <div className='flex items-center justify-between'>
              <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wide'>
                {editing ? "Editar plaga" : "Nueva plaga"}
              </h3>
              {editing && (
                <button
                  type='button'
                  onClick={resetForm}
                  className='text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md text-gray-700 dark:text-gray-300'
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div>
              <label className={LABEL_CLS}>
                Nombre <span className='text-red-500'>*</span>
              </label>
              <input
                required
                type='text'
                value={form.nombre}
                onChange={(e) =>
                  setForm((f) => ({ ...f, nombre: e.target.value }))
                }
                className={INPUT_CLS}
                placeholder='Ej: Trips occidental'
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Abreviatura</label>
              <input
                type='text'
                maxLength={15}
                value={form.abreviatura}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    abreviatura: e.target.value.toUpperCase(),
                  }))
                }
                className={INPUT_CLS + " uppercase"}
                placeholder='Ej: TRIPS'
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Tipo</label>
              <select
                value={form.tipo}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tipo: e.target.value }))
                }
                className={INPUT_CLS}
              >
                <option value='insecto'>Insecto</option>
                <option value='hongo'>Hongo</option>
                <option value='bacteria'>Bacteria</option>
                <option value='maleza'>Maleza</option>
                <option value='virus'>Virus</option>
                <option value='nematodo'>Nematodo</option>
                <option value='otro'>Otro</option>
              </select>
            </div>

            <button
              type='submit'
              disabled={saving}
              className='w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50'
            >
              <Bug className='w-4 h-4' />
              {saving
                ? "Guardando..."
                : editing
                  ? "Actualizar plaga"
                  : "Crear plaga"}
            </button>
          </form>

          <div className='lg:col-span-3 space-y-3'>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Buscar por nombre, abreviatura o tipo...'
                className='w-full pl-9 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 text-sm'
              />
            </div>

            <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                <thead className='bg-gray-50 dark:bg-gray-800'>
                  <tr>
                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Nombre
                    </th>
                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Abreviatura
                    </th>
                    <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Tipo
                    </th>
                    <th className='px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700'>
                  {filtered.map((plaga) => (
                    <tr
                      key={plaga.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                    >
                      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                        {plaga.nombre}
                      </td>
                      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300 font-mono'>
                        {plaga.abreviatura || "—"}
                      </td>
                      <td className='px-4 py-3'>
                        <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 capitalize'>
                          {plaga.tipo || "otro"}
                        </span>
                      </td>
                      <td className='px-4 py-3 text-right'>
                        <div className='inline-flex items-center gap-1'>
                          <button
                            type='button'
                            onClick={() => beginEdit(plaga)}
                            className='p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                            title='Editar plaga'
                            aria-label='Editar plaga'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            type='button'
                            onClick={() => handleDelete(plaga)}
                            className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                            title='Eliminar plaga'
                            aria-label='Eliminar plaga'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!loading && filtered.length === 0 && (
              <div className='text-center py-8 bg-white dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl'>
                <Bug className='w-10 h-10 mx-auto text-gray-300 dark:text-gray-600 mb-2' />
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  No hay plagas para mostrar.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ─────────────── Sub: Bloque de muestra con plagas ─────────────── */
const MuestraPlagasBloque = ({
  muestra,
  idx,
  plagasCatalogo,
  onUpdate,
  onRemove,
  onCreatePlaga,
  esEmpacadores = false,
}) => {
  const [newPlagaFocusIdx, setNewPlagaFocusIdx] = useState(null);

  const addPlaga = (plagaId) => {
    if (!plagaId) return;
    if (muestra.plagas.some((p) => String(p.plagaId) === String(plagaId)))
      return;
    const nextIdx = muestra.plagas.length;
    setNewPlagaFocusIdx(nextIdx);
    onUpdate(idx, {
      plagas: [...muestra.plagas, { plagaId: Number(plagaId), cantidad: "" }],
    });
  };

  const updateCantidad = (pIdx, val) =>
    onUpdate(idx, {
      plagas: muestra.plagas.map((p, j) =>
        j === pIdx ? { ...p, cantidad: val } : p,
      ),
    });

  const removePlaga = (pIdx) =>
    onUpdate(idx, { plagas: muestra.plagas.filter((_, j) => j !== pIdx) });

  const { cumple, noCumple, pct } = calcCumpleInfo(
    muestra.muestra,
    esEmpacadores ? muestra.conteo : null,
    muestra.plagas,
  );
  const calif = califAuto(pct);

  return (
    <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
      {/* Header de la muestra */}
      <div className='flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-gray-700/60 border-b border-gray-200 dark:border-gray-700'>
        <span className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
          Muestra #{idx + 1}
        </span>
        <button
          type='button'
          onClick={() => onRemove(idx)}
          className='p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
          aria-label='Eliminar muestra'
        >
          <X className='w-4 h-4' />
        </button>
      </div>

      <div className='p-4 space-y-4'>
        {/* Campos específicos por tipo */}
        {!esEmpacadores ? (
          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            <div className='md:col-span-1'>
              <label className={LABEL_CLS}>
                Folio recepción <span className='text-red-500'>*</span>
              </label>
              <select
                required
                value={muestra.recepcionId}
                onChange={(e) => onUpdate(idx, { recepcionId: e.target.value })}
                className={INPUT_CLS}
              >
                <option value=''>Seleccionar recepción...</option>
                {(muestra._recepciones || []).map((r) => {
                  const prod = r.productor
                    ? `${r.productor.nombre} ${r.productor.apellido || ""}`.trim()
                    : "";
                  return (
                    <option key={r.id} value={r.id}>
                      {r.folioRecepcion} · {prod} · {r.lote?.nombre || ""}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Hora (automática)</label>
              <input
                type='text'
                value={muestra.hora || currentTimeHHMM()}
                className={INPUT_CLS + " bg-gray-100 dark:bg-gray-600"}
                readOnly
              />
            </div>
            <div>
              <label className={LABEL_CLS}>
                Tamaño muestra <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                min='1'
                required
                value={muestra.muestra}
                onChange={(e) => onUpdate(idx, { muestra: e.target.value })}
                className={INPUT_CLS}
                placeholder='100'
              />
            </div>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            <div className='md:col-span-1'>
              <label className={LABEL_CLS}>
                Empacador <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                required
                value={muestra.empacadorNombre}
                onChange={(e) =>
                  onUpdate(idx, { empacadorNombre: e.target.value })
                }
                className={INPUT_CLS}
                placeholder='Nombre del empacador'
              />
            </div>
            <div>
              <label className={LABEL_CLS}>
                Muestra <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                min='1'
                required
                value={muestra.muestra}
                onChange={(e) => onUpdate(idx, { muestra: e.target.value })}
                className={INPUT_CLS}
                placeholder='192'
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Conteo</label>
              <input
                type='number'
                min='0'
                step='0.01'
                value={muestra.conteo}
                onChange={(e) => onUpdate(idx, { conteo: e.target.value })}
                className={INPUT_CLS}
                placeholder='0'
              />
            </div>
          </div>
        )}

        {/* Plagas detectadas */}
        <div className='p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/40 rounded-lg space-y-3'>
          <div className='flex items-center justify-between'>
            <p className='text-sm font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5'>
              <Bug className='w-4 h-4' /> Plagas / defectos detectados
            </p>
            <div className='flex items-center gap-1.5'>
              <select
                onChange={(e) => {
                  addPlaga(e.target.value);
                  e.target.value = "";
                }}
                className='text-xs px-3 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
              >
                <option value=''>+ Agregar plaga...</option>
                {plagasCatalogo.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                    {p.abreviatura ? ` (${p.abreviatura})` : ""}
                  </option>
                ))}
              </select>
              {onCreatePlaga && (
                <button
                  type='button'
                  onClick={onCreatePlaga}
                  className='p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors'
                  title='Crear nueva plaga'
                >
                  <Plus className='w-3.5 h-3.5' />
                </button>
              )}
            </div>
          </div>

          {muestra.plagas.length === 0 ? (
            <p className='text-xs text-amber-600 dark:text-amber-400 italic'>
              Sin plagas/defectos registrados en esta muestra.
            </p>
          ) : (
            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2'>
              {muestra.plagas.map((p, pIdx) => {
                const plaga = plagasCatalogo.find(
                  (pp) => pp.id === Number(p.plagaId),
                );
                return (
                  <div
                    key={pIdx}
                    className='flex items-center gap-1.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-2.5 py-1.5'
                  >
                    <span className='text-xs font-bold text-blue-700 dark:text-blue-300 uppercase min-w-0 truncate'>
                      {plaga?.abreviatura ||
                        plaga?.nombre?.substring(0, 5) ||
                        "?"}
                    </span>
                    <input
                      type='number'
                      min='0'
                      step='0.01'
                      value={p.cantidad}
                      onChange={(e) => updateCantidad(pIdx, e.target.value)}
                      autoFocus={newPlagaFocusIdx === pIdx}
                      onFocus={(e) => e.target.select()}
                      className='w-14 text-sm text-center bg-transparent dark:text-white border-0 focus:ring-0 px-0'
                    />
                    <button
                      type='button'
                      onClick={() => removePlaga(pIdx)}
                      className='text-red-400 hover:text-red-600 shrink-0'
                    >
                      <X className='w-3 h-3' />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Resumen en vivo */}
        <div className='flex flex-wrap items-center gap-4 text-sm'>
          <span className='flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400'>
            <CheckCircle2 className='w-4 h-4' />
            Cumple: <strong>{cumple}</strong>
          </span>
          <span className='flex items-center gap-1.5 text-red-600 dark:text-red-400'>
            <XCircle className='w-4 h-4' />
            No cumple: <strong>{noCumple}</strong>
          </span>
          <span
            className={`ml-auto inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${pctBadge(pct)}`}
          >
            {pct.toFixed(2)}%{esEmpacadores && ` · ${calif}`}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ─────────────── Modal: Recepción ─────────────── */
const RecepcionModal = ({
  isOpen,
  onClose,
  onSave,
  recepciones,
  plagasCatalogo,
  initial,
  onCreatePlaga,
  responsibleName,
}) => {
  const emptyMuestra = () => ({
    recepcionId: "",
    hora: currentTimeHHMM(),
    muestra: 100,
    plagas: [],
    _recepciones: recepciones,
  });

  const [form, setForm] = useState({
    fechaEvaluacion: today(),
    responsable: responsibleName || "",
    observaciones: "",
    muestras: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initial) {
        setForm({
          fechaEvaluacion: String(initial.fechaEvaluacion || today()).substring(
            0,
            10,
          ),
          responsable: responsibleName || initial.responsable || "",
          observaciones: initial.observaciones || "",
          muestras: (initial.muestras || []).map((m) => ({
            id: m.id,
            recepcionId: m.recepcionId || "",
            hora: m.hora ? String(m.hora).substring(0, 5) : "",
            muestra: m.muestra || 100,
            plagas: (m.plagas || []).map((p) => ({
              plagaId: p.plagaId ?? p.plaga?.id,
              cantidad: p.cantidad ?? "",
            })),
            _recepciones: recepciones,
          })),
        });
      } else {
        setForm({
          fechaEvaluacion: today(),
          responsable: responsibleName || "",
          observaciones: "",
          muestras: [],
        });
      }
    }
  }, [isOpen, initial, recepciones, responsibleName]);

  const updateMuestra = (idx, patch) =>
    setForm((f) => ({
      ...f,
      muestras: f.muestras.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.muestras.length === 0) return;
    setSaving(true);
    try {
      const payload = {
        tipoEvaluacion: "recepcion",
        fechaEvaluacion: form.fechaEvaluacion,
        responsable: form.responsable || null,
        observaciones: form.observaciones || null,
        muestras: form.muestras.map((m) => {
          const { cumple, noCumple } = calcCumpleInfo(
            m.muestra,
            null,
            m.plagas,
          );
          return {
            recepcionId: m.recepcionId ? Number(m.recepcionId) : null,
            hora: m.hora || currentTimeHHMM(),
            muestra: Number(m.muestra) || 0,
            cumple,
            noCumple,
            plagas: m.plagas.map((p) => ({
              plagaId: Number(p.plagaId),
              cantidad: Number(p.cantidad) || 0,
            })),
          };
        }),
      };
      await onSave(payload);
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
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              {initial
                ? "Editar muestreo · Recepción"
                : "Nuevo muestreo · Recepción"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              Calidad por folio de recepción
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='flex flex-col flex-1 overflow-hidden'
        >
          <div className='p-6 space-y-5 overflow-y-auto flex-1'>
            {/* Datos generales */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              <div>
                <label className={LABEL_CLS}>
                  Fecha <span className='text-red-500'>*</span>
                </label>
                <input
                  type='date'
                  required
                  value={form.fechaEvaluacion}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fechaEvaluacion: e.target.value }))
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div className='md:col-span-2'>
                <label className={LABEL_CLS}>Responsable</label>
                <input
                  type='text'
                  value={form.responsable}
                  className={INPUT_CLS + " bg-gray-100 dark:bg-gray-600"}
                  placeholder='Usuario capturando'
                  readOnly
                />
              </div>
            </div>

            {/* Muestras */}
            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide'>
                  Recepciones muestreadas
                </h4>
                <button
                  type='button'
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      muestras: [...f.muestras, emptyMuestra()],
                    }))
                  }
                  className='inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'
                >
                  <Plus className='w-4 h-4' /> Agregar recepción
                </button>
              </div>

              {form.muestras.length === 0 ? (
                <div className='border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center'>
                  <ClipboardCheck className='w-10 h-10 mx-auto text-gray-400 mb-2' />
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Agrega al menos una recepción para muestrear.
                  </p>
                </div>
              ) : (
                <div className='space-y-3'>
                  {form.muestras.map((m, idx) => (
                    <MuestraPlagasBloque
                      key={idx}
                      muestra={{ ...m, _recepciones: recepciones }}
                      idx={idx}
                      plagasCatalogo={plagasCatalogo}
                      onUpdate={updateMuestra}
                      onRemove={(i) =>
                        setForm((f) => ({
                          ...f,
                          muestras: f.muestras.filter((_, x) => x !== i),
                        }))
                      }
                      onCreatePlaga={onCreatePlaga}
                      esEmpacadores={false}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Observaciones */}
            <div>
              <label className={LABEL_CLS}>Observaciones</label>
              <textarea
                rows={2}
                value={form.observaciones}
                onChange={(e) =>
                  setForm((f) => ({ ...f, observaciones: e.target.value }))
                }
                className={INPUT_CLS}
                placeholder='Notas adicionales...'
              />
            </div>
          </div>

          {/* Footer */}
          <div className='flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2.5 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving || form.muestras.length === 0}
              className='px-5 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 font-medium'
            >
              {saving
                ? "Guardando..."
                : initial
                  ? "Actualizar"
                  : "Guardar muestreo"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ─────────────── Modal: Empacadores ─────────────── */
const EmpacadoresModal = ({
  isOpen,
  onClose,
  onSave,
  plagasCatalogo,
  initial,
  onCreatePlaga,
  responsibleName,
}) => {
  const emptyMuestra = () => ({
    empacadorNombre: "",
    muestra: 192,
    conteo: "",
    plagas: [],
  });

  const [form, setForm] = useState({
    fechaEvaluacion: today(),
    responsable: responsibleName || "",
    piezasPorCaja: "",
    observaciones: "",
    muestras: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initial) {
        setForm({
          fechaEvaluacion: String(initial.fechaEvaluacion || today()).substring(
            0,
            10,
          ),
          responsable: responsibleName || initial.responsable || "",
          piezasPorCaja: initial.piezasPorCaja || "",
          observaciones: initial.observaciones || "",
          muestras: (initial.muestras || []).map((m) => ({
            id: m.id,
            empacadorNombre: m.empacadorNombre || "",
            muestra: m.muestra || 192,
            conteo: m.conteo || "",
            plagas: (m.plagas || []).map((p) => ({
              plagaId: p.plagaId ?? p.plaga?.id,
              cantidad: p.cantidad ?? "",
            })),
          })),
        });
      } else {
        setForm({
          fechaEvaluacion: today(),
          responsable: responsibleName || "",
          piezasPorCaja: "",
          observaciones: "",
          muestras: [],
        });
      }
    }
  }, [isOpen, initial, responsibleName]);

  const updateMuestra = (idx, patch) =>
    setForm((f) => ({
      ...f,
      muestras: f.muestras.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.muestras.length === 0) return;
    setSaving(true);
    try {
      const payload = {
        tipoEvaluacion: "empacadores",
        fechaEvaluacion: form.fechaEvaluacion,
        responsable: form.responsable || null,
        piezasPorCaja: form.piezasPorCaja ? Number(form.piezasPorCaja) : null,
        observaciones: form.observaciones || null,
        muestras: form.muestras.map((m) => {
          const { cumple, noCumple, pct } = calcCumpleInfo(
            m.muestra,
            m.conteo,
            m.plagas,
          );
          return {
            empacadorNombre: m.empacadorNombre || null,
            muestra: Number(m.muestra) || 0,
            conteo: m.conteo ? Number(m.conteo) : null,
            cumple,
            noCumple,
            calificacion: califAuto(pct),
            plagas: m.plagas.map((p) => ({
              plagaId: Number(p.plagaId),
              cantidad: Number(p.cantidad) || 0,
            })),
          };
        }),
      };
      await onSave(payload);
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
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-violet-50 to-violet-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              {initial
                ? "Editar muestreo · Empacadores"
                : "Nuevo muestreo · Empacadores"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              Calidad por empacador
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='flex flex-col flex-1 overflow-hidden'
        >
          <div className='p-6 space-y-5 overflow-y-auto flex-1'>
            {/* Datos generales */}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              <div>
                <label className={LABEL_CLS}>
                  Fecha <span className='text-red-500'>*</span>
                </label>
                <input
                  type='date'
                  required
                  value={form.fechaEvaluacion}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fechaEvaluacion: e.target.value }))
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div className='md:col-span-2'>
                <label className={LABEL_CLS}>Responsable</label>
                <input
                  type='text'
                  value={form.responsable}
                  className={INPUT_CLS + " bg-gray-100 dark:bg-gray-600"}
                  placeholder='Usuario capturando'
                  readOnly
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Piezas por caja</label>
                <input
                  type='number'
                  min='0'
                  value={form.piezasPorCaja}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, piezasPorCaja: e.target.value }))
                  }
                  className={INPUT_CLS}
                  placeholder='0'
                />
              </div>
            </div>

            {/* Muestras */}
            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide'>
                  Empacadores muestreados
                </h4>
                <button
                  type='button'
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      muestras: [...f.muestras, emptyMuestra()],
                    }))
                  }
                  className='inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors'
                >
                  <Plus className='w-4 h-4' /> Agregar empacador
                </button>
              </div>

              {form.muestras.length === 0 ? (
                <div className='border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center'>
                  <ClipboardCheck className='w-10 h-10 mx-auto text-gray-400 mb-2' />
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Agrega al menos un empacador para muestrear.
                  </p>
                </div>
              ) : (
                <div className='space-y-3'>
                  {form.muestras.map((m, idx) => (
                    <MuestraPlagasBloque
                      key={idx}
                      muestra={m}
                      idx={idx}
                      plagasCatalogo={plagasCatalogo}
                      onUpdate={updateMuestra}
                      onRemove={(i) =>
                        setForm((f) => ({
                          ...f,
                          muestras: f.muestras.filter((_, x) => x !== i),
                        }))
                      }
                      onCreatePlaga={onCreatePlaga}
                      esEmpacadores={true}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Observaciones */}
            <div>
              <label className={LABEL_CLS}>Observaciones</label>
              <textarea
                rows={2}
                value={form.observaciones}
                onChange={(e) =>
                  setForm((f) => ({ ...f, observaciones: e.target.value }))
                }
                className={INPUT_CLS}
                placeholder='Notas adicionales...'
              />
            </div>
          </div>

          {/* Footer */}
          <div className='flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2.5 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving || form.muestras.length === 0}
              className='px-5 py-2.5 text-sm bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors disabled:opacity-50 font-medium'
            >
              {saving
                ? "Guardando..."
                : initial
                  ? "Actualizar"
                  : "Guardar muestreo"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ─────────────── Vista principal ─────────────── */
export const CalidadEmpaqueView = () => {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { user } = useAuth();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const responsibleName = user?.name || "";
  const cultivoId =
    temporadaActiva?.cultivoId ||
    temporadaActiva?.cultivo?.id ||
    temporadaActiva?.cultivo_id ||
    null;

  const {
    evaluaciones,
    recepciones,
    loading,
    createEvaluacion,
    updateEvaluacion,
    deleteEvaluacion,
    getEvaluacion,
  } = useCalidadEmpaque(temporadaActiva?.id, empaqueActivo?.id);

  const {
    plagas,
    loading: loadingPlagas,
    createPlaga,
    updatePlaga,
    deletePlaga,
  } = usePlagas(cultivoId);

  const [tab, setTab] = useState("recepcion");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [quickPlagaOpen, setQuickPlagaOpen] = useState(false);
  const [plagasCrudOpen, setPlagasCrudOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const [detalleById, setDetalleById] = useState({});
  const [loadingDetalleById, setLoadingDetalleById] = useState({});

  const toggleExpand = useCallback(
    async (item) => {
      const id = item?.id;
      if (!id) return;

      const willOpen = !expandedRows[id];
      setExpandedRows((prev) => ({ ...prev, [id]: willOpen }));

      if (!willOpen || detalleById[id] || loadingDetalleById[id]) return;

      setLoadingDetalleById((prev) => ({ ...prev, [id]: true }));
      try {
        const full = await getEvaluacion(id);
        setDetalleById((prev) => ({ ...prev, [id]: full || item }));
      } catch (err) {
        alert.error(err?.message || "No se pudo cargar el detalle");
      } finally {
        setLoadingDetalleById((prev) => ({ ...prev, [id]: false }));
      }
    },
    [expandedRows, detalleById, loadingDetalleById, getEvaluacion, alert],
  );

  useEffect(() => {
    setExpandedRows({});
  }, [tab, search]);

  /* Stats */
  const stats = useMemo(() => {
    const all = evaluaciones || [];
    const rcpn = all.filter(
      (e) => normalizeEvalType(e.tipoEvaluacion) === "recepcion",
    );
    const emp = all.filter(
      (e) => normalizeEvalType(e.tipoEvaluacion) === "empacadores",
    );
    const avgPct = (arr) => {
      const valid = arr.filter((e) => e.porcentajeCumple !== null);
      if (!valid.length) return null;
      return (
        valid.reduce((s, e) => s + Number(e.porcentajeCumple), 0) / valid.length
      );
    };
    return {
      totalRcpn: rcpn.length,
      totalEmp: emp.length,
      avgRcpn: avgPct(rcpn),
      avgEmp: avgPct(emp),
    };
  }, [evaluaciones]);

  const filtered = useMemo(() => {
    const items = (evaluaciones || []).filter(
      (e) => normalizeEvalType(e.tipoEvaluacion) === tab,
    );
    if (!search.trim()) return items;
    const s = search.toLowerCase();
    return items.filter(
      (e) =>
        (e.folioEvaluacion || "").toLowerCase().includes(s) ||
        (e.responsable || "").toLowerCase().includes(s),
    );
  }, [evaluaciones, tab, search]);

  const handleExportExcel = useCallback(() => {
    const rows = filtered.map((item) => ({
      Folio: item.folioEvaluacion || "",
      Tipo: item.tipoEvaluacion || "",
      Fecha: item.fecha || item.createdAt || "",
      Responsable: item.responsable || "",
      Muestras: Number(item.cantidadMuestras || 0),
      Tamano: Number(item.tamanoMuestra || 0),
      Cumple: Number(item.cumple || 0),
      NoCumple: Number(item.noCumple || 0),
      "% Cumple": Number(item.porcentajeCumple || 0),
      Calificacion: item.calificacion || "",
      Observaciones: item.observaciones || "",
    }));

    const ok = exportRowsToExcel({
      rows,
      fileName: `calidad_empaque_${tab}_${today()}.xlsx`,
      sheetName:
        tab === "recepcion" ? "CalidadRecepcion" : "CalidadEmpacadores",
      emptyMessage: "No hay evaluaciones para exportar",
      alert,
    });

    if (ok) alert.success("Calidad exportada a Excel");
  }, [filtered, tab, alert]);

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (editItem) {
          await updateEvaluacion(editItem.id, payload);
          alert.success("Evaluación actualizada correctamente");
        } else {
          await createEvaluacion(payload);
          alert.success("Muestreo registrado correctamente");
        }
        setEditItem(null);
      } catch (err) {
        alert.error(err?.message || "Error al guardar");
        throw err;
      }
    },
    [editItem, createEvaluacion, updateEvaluacion, alert],
  );

  const handleDelete = async (item) => {
    const ok = await confirmDelete(
      `¿Eliminar la evaluación ${item.folioEvaluacion}? Esta acción no se puede deshacer.`,
    );
    if (!ok) return;
    try {
      await deleteEvaluacion(item.id);
      alert.success("Evaluación eliminada");
    } catch (err) {
      alert.error(err?.message || "Error al eliminar");
    }
  };

  const handleGeneratePDF = async (item) => {
    try {
      const normalizedType = normalizeEvalType(item.tipoEvaluacion);
      const Component =
        normalizedType === "recepcion"
          ? CalidadRecepcionPDF
          : CalidadEmpacadoresPDF;
      const blob = await pdf(<Component calidad={item} />).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      alert.error("No se pudo generar el reporte PDF");
      console.error(err);
    }
  };

  const handleQuickPlaga = async (data) => {
    try {
      await createPlaga({ ...data, cultivoId });
      alert.success("Plaga agregada al catálogo");
    } catch (err) {
      alert.error(err?.message || "Error al crear la plaga");
      throw err;
    }
  };

  const handleCreatePlaga = async (data) => {
    try {
      await createPlaga({ ...data, cultivoId });
      alert.success("Plaga creada correctamente");
    } catch (err) {
      alert.error(err?.message || "Error al crear la plaga");
      throw err;
    }
  };

  const handleUpdatePlaga = async (id, data) => {
    try {
      await updatePlaga(id, data);
      alert.success("Plaga actualizada correctamente");
    } catch (err) {
      alert.error(err?.message || "Error al actualizar la plaga");
      throw err;
    }
  };

  const handleDeletePlaga = async (id) => {
    try {
      await deletePlaga(id);
      alert.success("Plaga eliminada correctamente");
    } catch (err) {
      alert.error(err?.message || "Error al eliminar la plaga");
      throw err;
    }
  };

  /* Guards */
  if (!temporadaActiva) {
    return (
      <div className='flex flex-col items-center justify-center py-20 text-center'>
        <AlertCircle className='w-14 h-14 text-amber-500 mb-4' />
        <h3 className='text-lg font-semibold text-gray-800 dark:text-white mb-1'>
          Sin temporada activa
        </h3>
        <p className='text-sm text-gray-500 dark:text-gray-400'>
          Selecciona una temporada para acceder al módulo de calidad.
        </p>
      </div>
    );
  }

  if (!empaqueActivo) {
    return (
      <div className='flex flex-col items-center justify-center py-20 text-center'>
        <AlertCircle className='w-14 h-14 text-amber-500 mb-4' />
        <h3 className='text-lg font-semibold text-gray-800 dark:text-white mb-1'>
          Sin planta empacadora
        </h3>
        <p className='text-sm text-gray-500 dark:text-gray-400'>
          Selecciona una planta empacadora para registrar muestreos.
        </p>
      </div>
    );
  }

  if (loading) return <LoadingScreen />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* ── Header + Stats ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4'
      >
        <div className='flex items-center gap-3'>
          <div className='p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl'>
            <ClipboardCheck className='w-7 h-7 text-emerald-600 dark:text-emerald-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>
              Calidad · Empaque
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {empaqueActivo?.name} · {temporadaActiva?.nombre}
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => setPlagasCrudOpen(true)}
            className='inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm'
          >
            <Bug className='w-4 h-4' />
            Gestionar plagas
          </button>
          <button
            onClick={() => {
              setEditItem(null);
              setModalOpen(true);
            }}
            className='inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm'
          >
            <Plus className='w-4 h-4' />
            Nuevo muestreo
          </button>
        </div>
      </motion.div>

      {/* Stats cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className='grid grid-cols-2 lg:grid-cols-4 gap-4'
      >
        {[
          {
            label: "Muestreos recepción",
            value: stats.totalRcpn,
            icon: BarChart2,
            color: "blue",
          },
          {
            label: "% promedio recepción",
            value:
              stats.avgRcpn !== null ? `${stats.avgRcpn.toFixed(1)}%` : "—",
            icon: CheckCircle2,
            color:
              stats.avgRcpn === null
                ? "gray"
                : stats.avgRcpn >= 95
                  ? "emerald"
                  : stats.avgRcpn >= 80
                    ? "amber"
                    : "red",
          },
          {
            label: "Muestreos empacadores",
            value: stats.totalEmp,
            icon: BarChart2,
            color: "violet",
          },
          {
            label: "% promedio empacadores",
            value: stats.avgEmp !== null ? `${stats.avgEmp.toFixed(1)}%` : "—",
            icon: CheckCircle2,
            color:
              stats.avgEmp === null
                ? "gray"
                : stats.avgEmp >= 95
                  ? "emerald"
                  : stats.avgEmp >= 80
                    ? "amber"
                    : "red",
          },
        ].map((stat) => {
          const colorMap = {
            blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
            violet:
              "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400",
            emerald:
              "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
            amber:
              "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
            red: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
            gray: "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400",
          };
          return (
            <div
              key={stat.label}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-3'
            >
              <div className={`p-2 rounded-lg ${colorMap[stat.color]}`}>
                <stat.icon className='w-5 h-5' />
              </div>
              <div>
                <p className='text-xs text-gray-500 dark:text-gray-400 leading-tight'>
                  {stat.label}
                </p>
                <p className='text-xl font-bold text-gray-800 dark:text-white'>
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* ── Tabs + search ── */}
      <div className='flex flex-col sm:flex-row sm:items-center gap-3 border-b border-gray-200 dark:border-gray-700 pb-0'>
        <div className='flex'>
          {[
            { key: "recepcion", label: "Recepciones" },
            { key: "empacadores", label: "Empacadores" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                tab === t.key
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {t.label}
              <span
                className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${
                  tab === t.key
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                }`}
              >
                {
                  (evaluaciones || []).filter(
                    (e) => normalizeEvalType(e.tipoEvaluacion) === t.key,
                  ).length
                }
              </span>
            </button>
          ))}
        </div>

        <div className='sm:ml-auto flex items-center gap-2 pb-2 sm:pb-0 mb-0'>
          <button
            onClick={handleExportExcel}
            disabled={filtered.length === 0}
            className='inline-flex items-center gap-2 px-3 py-2 text-sm border border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-4 h-4' /> Excel
          </button>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
            <input
              type='text'
              placeholder='Buscar folio o responsable...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 w-56'
            />
          </div>
        </div>
      </div>

      {/* ── Tabla ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
      >
        {filtered.length === 0 ? (
          <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 py-16 text-center'>
            <ClipboardCheck className='w-14 h-14 mx-auto text-gray-300 dark:text-gray-600 mb-4' />
            <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-1'>
              Sin muestreos registrados
            </h3>
            <p className='text-sm text-gray-500 dark:text-gray-400 mb-5'>
              {search
                ? "No hay resultados para la búsqueda."
                : `Registra el primer muestreo de ${tab === "recepcion" ? "recepción" : "empacadores"}.`}
            </p>
            {!search && (
              <button
                onClick={() => {
                  setEditItem(null);
                  setModalOpen(true);
                }}
                className='inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors'
              >
                <Plus className='w-4 h-4' /> Nuevo muestreo
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
            <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  {[
                    "Folio",
                    "Fecha",
                    "Responsable",
                    "# Muestras",
                    "Tamaño",
                    "% Cumple",
                    "Acciones",
                  ].map((col) => (
                    <th
                      key={col}
                      className={`px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ${col === "Acciones" ? "text-right" : col === "# Muestras" || col === "Tamaño" || col === "% Cumple" ? "text-center" : "text-left"}`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className='bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700'>
                <AnimatePresence>
                  {filtered.map((item, idx) => {
                    const isExpanded = !!expandedRows[item.id];
                    const detail = detalleById[item.id] || item;
                    const detailMuestras = detail?.muestras || [];
                    const detailType = normalizeEvalType(
                      detail?.tipoEvaluacion || item?.tipoEvaluacion,
                    );

                    return (
                      <Fragment key={item.id}>
                        <motion.tr
                          key={`row-${item.id}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className='hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                        >
                          <td className='px-4 py-3 whitespace-nowrap'>
                            <div className='flex items-center gap-2'>
                              <button
                                type='button'
                                onClick={() => toggleExpand(item)}
                                className='p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700'
                                title={
                                  isExpanded
                                    ? "Ocultar detalle"
                                    : "Desplegar detalle"
                                }
                                aria-label={
                                  isExpanded
                                    ? "Ocultar detalle"
                                    : "Desplegar detalle"
                                }
                              >
                                <ChevronRight
                                  className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                                />
                              </button>
                              <span className='font-mono text-sm font-semibold text-blue-700 dark:text-blue-400'>
                                {item.folioEvaluacion}
                              </span>
                            </div>
                          </td>
                          <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap'>
                            {String(item.fechaEvaluacion || "").substring(
                              0,
                              10,
                            )}
                          </td>
                          <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                            {item.responsable || (
                              <span className='text-gray-400 dark:text-gray-500 italic'>
                                —
                              </span>
                            )}
                          </td>
                          <td className='px-4 py-3 text-sm text-center text-gray-700 dark:text-gray-300'>
                            {item.muestras?.length ?? 0}
                          </td>
                          <td className='px-4 py-3 text-sm text-center text-gray-700 dark:text-gray-300'>
                            {item.tamanoMuestraTotal ?? 0}
                          </td>
                          <td className='px-4 py-3 text-center'>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${pctBadge(item.porcentajeCumple)}`}
                            >
                              {fmtPct(item.porcentajeCumple)}
                            </span>
                          </td>
                          <td className='px-4 py-3 text-right whitespace-nowrap'>
                            <div className='inline-flex items-center gap-1'>
                              <button
                                onClick={() => handleGeneratePDF(item)}
                                className='p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors'
                                title='Ver reporte PDF'
                                aria-label='Ver reporte PDF'
                              >
                                <FileText className='w-4 h-4' />
                              </button>
                              <button
                                onClick={() => {
                                  setEditItem(item);
                                  setModalOpen(true);
                                }}
                                className='p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                                title='Editar'
                                aria-label='Editar evaluación'
                              >
                                <Edit className='w-4 h-4' />
                              </button>
                              <button
                                onClick={() => handleDelete(item)}
                                className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                                title='Eliminar'
                                aria-label='Eliminar evaluación'
                              >
                                <Trash2 className='w-4 h-4' />
                              </button>
                            </div>
                          </td>
                        </motion.tr>

                        {isExpanded && (
                          <tr key={`detail-${item.id}`}>
                            <td
                              colSpan={7}
                              className='px-4 py-3 bg-gray-50 dark:bg-gray-900/30'
                            >
                              {loadingDetalleById[item.id] ? (
                                <div className='text-sm text-gray-500 dark:text-gray-400'>
                                  Cargando detalle...
                                </div>
                              ) : detailMuestras.length === 0 ? (
                                <div className='text-sm text-gray-500 dark:text-gray-400'>
                                  Esta evaluación no tiene muestras registradas.
                                </div>
                              ) : (
                                <div className='overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700'>
                                  <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                                    <thead className='bg-white dark:bg-gray-800'>
                                      <tr>
                                        {detailType === "recepcion" ? (
                                          <>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Folio recepción
                                            </th>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Productor
                                            </th>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Lote
                                            </th>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Hora
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Muestra
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Cumple
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              No cumple
                                            </th>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Plagas
                                            </th>
                                          </>
                                        ) : (
                                          <>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Empacador
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Muestra
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Conteo
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Cumple
                                            </th>
                                            <th className='px-3 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              No cumple
                                            </th>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Calificación
                                            </th>
                                            <th className='px-3 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                                              Plagas
                                            </th>
                                          </>
                                        )}
                                      </tr>
                                    </thead>
                                    <tbody className='bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700'>
                                      {detailMuestras.map((m, i) => {
                                        const plagasTexto = (m.plagas || [])
                                          .map((p) => {
                                            const name =
                                              p?.plaga?.abreviatura ||
                                              p?.plaga?.nombre ||
                                              p?.plagaId ||
                                              "Plaga";
                                            return `${name}: ${Number(p?.cantidad || 0)}`;
                                          })
                                          .join(", ");

                                        if (detailType === "recepcion") {
                                          const r = m?.recepcion || {};
                                          const productor = r?.productor
                                            ? `${r.productor.nombre || ""} ${r.productor.apellido || ""}`.trim()
                                            : "—";
                                          const lote =
                                            r?.lote?.nombre ||
                                            r?.lote?.numeroLote ||
                                            r?.lote?.numero_lote ||
                                            "—";
                                          return (
                                            <tr
                                              key={`${item.id}-m-${m.id || i}`}
                                            >
                                              <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                                {r?.folioRecepcion || "—"}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                                {productor || "—"}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                                {lote}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                                {m?.hora || "—"}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                                {Number(m?.muestra || 0)}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                                {Number(m?.cumple || 0)}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                                {Number(
                                                  m?.noCumple ??
                                                    m?.no_cumple ??
                                                    0,
                                                )}
                                              </td>
                                              <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                                {plagasTexto || "—"}
                                              </td>
                                            </tr>
                                          );
                                        }

                                        return (
                                          <tr key={`${item.id}-m-${m.id || i}`}>
                                            <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                              {m?.empacadorNombre || "—"}
                                            </td>
                                            <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                              {Number(m?.muestra || 0)}
                                            </td>
                                            <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                              {Number(m?.conteo || 0)}
                                            </td>
                                            <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                              {Number(m?.cumple || 0)}
                                            </td>
                                            <td className='px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300'>
                                              {Number(
                                                m?.noCumple ??
                                                  m?.no_cumple ??
                                                  0,
                                              )}
                                            </td>
                                            <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                              {m?.calificacion || "—"}
                                            </td>
                                            <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                                              {plagasTexto || "—"}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {modalOpen && tab === "recepcion" && (
          <RecepcionModal
            isOpen={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setEditItem(null);
            }}
            onSave={handleSave}
            recepciones={recepciones || []}
            plagasCatalogo={plagas || []}
            initial={editItem}
            onCreatePlaga={() => setQuickPlagaOpen(true)}
            responsibleName={responsibleName}
          />
        )}
        {modalOpen && tab === "empacadores" && (
          <EmpacadoresModal
            isOpen={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setEditItem(null);
            }}
            onSave={handleSave}
            plagasCatalogo={plagas || []}
            initial={editItem}
            onCreatePlaga={() => setQuickPlagaOpen(true)}
            responsibleName={responsibleName}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {plagasCrudOpen && (
          <PlagasCrudModal
            isOpen={plagasCrudOpen}
            onClose={() => setPlagasCrudOpen(false)}
            plagas={plagas || []}
            loading={loadingPlagas}
            onCreate={handleCreatePlaga}
            onUpdate={handleUpdatePlaga}
            onDelete={handleDeletePlaga}
            confirmDelete={confirmDelete}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quickPlagaOpen && (
          <PlagaQuickModal
            isOpen={quickPlagaOpen}
            onClose={() => setQuickPlagaOpen(false)}
            onSave={handleQuickPlaga}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalidadEmpaqueView;

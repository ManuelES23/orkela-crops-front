import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Calendar,
  Lock,
  Unlock,
  Weight,
  Package,
  TrendingUp,
  MapPin,
  ChevronDown,
  ChevronRight,
  Zap,
  BarChart3,
  Users,
  Layers,
  RotateCcw,
  Percent,
  Truck,
  Activity,
} from "lucide-react";
import {
  useCierresCosecha,
  useSalidasCampoCosecha,
} from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha";
import { useProductoresSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useProductoresSimple";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useLotesSimple";
import { useEtapas } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola/useEtapas";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

/* ═══════ Helpers ═══════ */

const MESES = [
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
const DIAS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const formatFecha = (val) => {
  if (!val) return "—";
  const d = new Date(val + "T12:00:00");
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
};

const formatDiaGrupo = (dateStr) => {
  const d = new Date(dateStr + "T12:00:00");
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}, ${d.getFullYear()}`;
};

const fmtNum = (n, dec = 2) =>
  n != null
    ? Number(n).toLocaleString("es-MX", {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      })
    : "0";

const fmtInt = (n) => (n != null ? Number(n).toLocaleString("es-MX") : "0");

const fechaKey = (value) => String(value || "").split("T")[0];

const buildEmpaqueByCierreKey = (producciones) => {
  const map = new Map();

  const add = (fecha, productorId, loteId, cajas) => {
    if (!fecha || !productorId || !loteId || !cajas) return;
    const key = `${fechaKey(fecha)}-${productorId}-${loteId}`;
    map.set(key, (map.get(key) || 0) + Number(cajas || 0));
  };

  (producciones || []).forEach((produccion) => {
    const detalles = Array.isArray(produccion?.detalles)
      ? produccion.detalles
      : [];

    if (detalles.length > 0) {
      detalles.forEach((detalle) => {
        const proceso = detalle?.proceso || {};
        add(
          detalle?.fechaProduccion || produccion?.fechaProduccion,
          proceso?.productorId || proceso?.productor_id,
          proceso?.loteId || proceso?.lote_id,
          detalle?.totalCajas ?? detalle?.total_cajas,
        );
      });
      return;
    }

    const proceso = produccion?.proceso || {};
    add(
      produccion?.fechaProduccion,
      proceso?.productorId || proceso?.productor_id,
      proceso?.loteId || proceso?.lote_id,
      produccion?.totalCajas ?? produccion?.total_cajas,
    );
  });

  return map;
};

const getCajasEmpaqueCierre = (cierre, empaqueMap) => {
  const key = `${fechaKey(cierre?.fechaInicio)}-${cierre?.productorId}-${cierre?.loteId}`;
  return Number(empaqueMap.get(key) || 0);
};

const buildCajasBySalidaId = (producciones) => {
  const map = new Map();

  const add = (salidaId, cajas) => {
    if (!salidaId) return;
    const value = Number(cajas || 0);
    if (value <= 0) return;
    const key = String(salidaId);
    map.set(key, (map.get(key) || 0) + value);
  };

  (producciones || []).forEach((produccion) => {
    const detalles = Array.isArray(produccion?.detalles)
      ? produccion.detalles
      : [];
    const recepcion = produccion?.proceso?.recepcion || {};
    const salidaIdBase =
      recepcion?.salidaCampoId ||
      recepcion?.salida_campo_id ||
      recepcion?.salidaCampo?.id;
    const totalProduccion = Number(
      produccion?.totalCajas ?? produccion?.total_cajas ?? 0,
    );
    const totalDetalles = detalles.reduce(
      (sum, detalle) =>
        sum + Number(detalle?.totalCajas ?? detalle?.total_cajas ?? 0),
      0,
    );

    // Cuando existe diferencia entre pallet base y detalles, asignar la base a su salida.
    const cajasBase =
      detalles.length > 0
        ? Math.max(totalProduccion - totalDetalles, 0)
        : totalProduccion;
    add(salidaIdBase, cajasBase);

    detalles.forEach((detalle) => {
      const recepcionDetalle =
        detalle?.proceso?.recepcion || produccion?.proceso?.recepcion || {};
      add(
        recepcionDetalle?.salidaCampoId ||
          recepcionDetalle?.salida_campo_id ||
          recepcionDetalle?.salidaCampo?.id,
        detalle?.totalCajas ?? detalle?.total_cajas,
      );
    });
  });

  return map;
};

const statusConfig = {
  abierto: {
    label: "Abierto",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    icon: Unlock,
  },
  cerrado: {
    label: "Cerrado",
    bg: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    icon: Lock,
  },
};

/* ─── Progress bar component ─── */
const ProgressBar = ({ value, className = "" }) => {
  const pct = Math.min(Math.max(value || 0, 0), 100);
  const color =
    pct >= 80
      ? "bg-green-500"
      : pct >= 50
        ? "bg-amber-500"
        : pct >= 20
          ? "bg-orange-500"
          : "bg-red-400";
  return (
    <div
      className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 ${className}`}
    >
      <div
        className={`${color} h-2.5 rounded-full transition-all duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

/* ═══════ Modal de formulario (simplificado) ═══════ */
const CierreFormModal = ({
  isOpen,
  onClose,
  cierre,
  prefill,
  onSave,
  productores,
  lotes,
  etapas,
  fetchEtapas,
  cierresExistentes = [],
}) => {
  const initForm = (c, pf) => {
    if (c) {
      return {
        fechaInicio: c.fechaInicio || "",
        productorId: c.productorId || "",
        loteId: c.loteId || "",
        etapaId: c.etapaId || "",
        zonaCultivoId: c.zonaCultivoId || "",
        superficieCosechada: c.superficieCosechada ?? "",
        observaciones: c.observaciones || "",
      };
    }
    const today = (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    })();
    if (pf) {
      return {
        fechaInicio: pf.fecha || today,
        productorId: pf.productorId || "",
        loteId: pf.loteId || "",
        etapaId: pf.etapaId || "",
        zonaCultivoId: pf.zonaCultivoId || "",
        superficieCosechada: pf.superficieCosechada ?? "",
        observaciones: "",
      };
    }
    return {
      fechaInicio: today,
      productorId: "",
      loteId: "",
      etapaId: "",
      zonaCultivoId: "",
      superficieCosechada: "",
      observaciones: "",
    };
  };

  const [formData, setFormData] = useState(() => initForm(cierre, prefill));
  const [saving, setSaving] = useState(false);

  // Reset form when modal opens or cierre/prefill changes
  useEffect(() => {
    if (isOpen) {
      setFormData(initForm(cierre, prefill));
      // Fetch etapas when prefill has loteId
      if (prefill?.loteId) {
        fetchEtapas(prefill.loteId);
      } else if (cierre?.loteId) {
        fetchEtapas(cierre.loteId);
      }
    }
  }, [isOpen, cierre, prefill, fetchEtapas]);

  // NOTE: useLotesSimple returns camelCase keys
  const filteredLotes = useMemo(() => {
    if (!formData.productorId) return lotes;
    return lotes.filter(
      (l) => String(l.productorId) === String(formData.productorId),
    );
  }, [lotes, formData.productorId]);

  const filteredEtapas = useMemo(() => {
    if (!formData.loteId) return etapas;
    return etapas.filter((e) => String(e.loteId) === String(formData.loteId));
  }, [etapas, formData.loteId]);

  const handleProductorChange = (prodId) => {
    setFormData((prev) => ({
      ...prev,
      productorId: prodId,
      loteId: "",
      etapaId: "",
      zonaCultivoId: "",
      superficieCosechada: "",
    }));
  };

  const handleLoteChange = (loteId) => {
    // useLotesSimple is camelCase
    const selectedLote = lotes.find((l) => String(l.id) === String(loteId));
    const zonaId = selectedLote?.zonaCultivoId || "";
    setFormData((prev) => ({
      ...prev,
      loteId,
      etapaId: "",
      zonaCultivoId: zonaId,
      superficieCosechada: "",
    }));
    if (loteId) fetchEtapas(loteId);
  };

  // Calculate already-harvested Ha for the selected etapa (exclude current cierre if editing)
  const yaCosechada = useMemo(() => {
    if (!formData.etapaId) return 0;
    return cierresExistentes
      .filter(
        (c) =>
          String(c.etapaId) === String(formData.etapaId) &&
          (!cierre || c.id !== cierre.id),
      )
      .reduce((sum, c) => sum + Number(c.superficieCosechada || 0), 0);
  }, [formData.etapaId, cierresExistentes, cierre]);

  const selectedEtapaObj = useMemo(() => {
    if (!formData.etapaId) return null;
    return etapas.find((e) => String(e.id) === String(formData.etapaId));
  }, [formData.etapaId, etapas]);

  const superficieTotal = selectedEtapaObj?.superficie || 0;
  const restante = Math.max(superficieTotal - yaCosechada, 0);

  const handleEtapaChange = (etapaId) => {
    // useEtapas is camelCase - superficie comes from the etapa
    const selectedEtapa = etapas.find((e) => String(e.id) === String(etapaId));
    const total = Number(selectedEtapa?.superficie || 0);
    const usada = cierresExistentes
      .filter(
        (c) =>
          String(c.etapaId) === String(etapaId) &&
          (!cierre || c.id !== cierre.id),
      )
      .reduce((sum, c) => sum + Number(c.superficieCosechada || 0), 0);
    const resta = Math.max(total - usada, 0);
    setFormData((prev) => ({
      ...prev,
      etapaId,
      superficieCosechada: resta > 0 ? resta : "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const val = Number(formData.superficieCosechada || 0);
    if (val < 0) return;
    if (selectedEtapaObj && val > restante) return;
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch {
      /* alert handled by parent */
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const inputCls =
    "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent";

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-orange-50 to-orange-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {cierre ? "Editar Cierre" : "Nuevo Cierre de Cosecha"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='p-6 space-y-5 overflow-y-auto'>
          {/* Fecha */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha del Cierre <span className='text-red-500'>*</span>
            </label>
            <input
              type='date'
              value={formData.fechaInicio}
              onChange={(e) =>
                setFormData({ ...formData, fechaInicio: e.target.value })
              }
              className={inputCls}
              required
            />
          </div>

          {/* Productor */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Productor <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.productorId}
              onChange={(e) => handleProductorChange(e.target.value)}
              className={inputCls}
              required
            >
              <option value=''>— Seleccionar productor —</option>
              {/* productores from OA simple hook → camelCase */}
              {productores.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>
          </div>

          {/* Lote */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Lote <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.loteId}
              onChange={(e) => handleLoteChange(e.target.value)}
              className={inputCls}
              required
            >
              <option value=''>— Seleccionar lote —</option>
              {/* lotes from OA simple hook → camelCase */}
              {filteredLotes.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre || l.numeroLote}
                </option>
              ))}
            </select>
          </div>

          {/* Zona (auto-filled from lote) */}
          {formData.zonaCultivoId && (
            <div className='flex items-center gap-2 px-3 py-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800'>
              <MapPin className='w-4 h-4 text-orange-600 dark:text-orange-400' />
              <span className='text-sm text-orange-700 dark:text-orange-300'>
                Zona:{" "}
                {lotes.find(
                  (l) =>
                    String(l.zonaCultivoId) === String(formData.zonaCultivoId),
                )?.zonaCultivo?.nombre || `ID ${formData.zonaCultivoId}`}
              </span>
            </div>
          )}

          {/* Etapa */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Etapa <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.etapaId}
              onChange={(e) => handleEtapaChange(e.target.value)}
              className={inputCls}
              required
            >
              <option value=''>— Seleccionar etapa —</option>
              {/* etapas uses fetchAPI → camelCase */}
              {filteredEtapas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre} {e.variedad ? `(${e.variedad.nombre})` : ""}
                  {e.superficie ? ` — ${e.superficie} Ha` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Superficie Cosechada */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Superficie Cosechada (Ha) <span className='text-red-500'>*</span>
            </label>
            {selectedEtapaObj && (
              <div className='mb-2 flex items-center gap-3 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 text-xs'>
                <span className='text-blue-600 dark:text-blue-400'>
                  Total: <b>{fmtNum(superficieTotal, 2)} Ha</b>
                </span>
                {yaCosechada > 0 && (
                  <span className='text-amber-600 dark:text-amber-400'>
                    Cosechada: <b>{fmtNum(yaCosechada, 2)} Ha</b>
                  </span>
                )}
                <span className='text-green-600 dark:text-green-400 font-semibold'>
                  Resta: {fmtNum(restante, 2)} Ha
                </span>
              </div>
            )}
            <input
              type='number'
              step='0.01'
              min='0'
              max={selectedEtapaObj ? restante : undefined}
              value={formData.superficieCosechada}
              onChange={(e) => {
                const v = e.target.value;
                if (v !== "" && Number(v) < 0) return;
                if (selectedEtapaObj && v !== "" && Number(v) > restante)
                  return;
                setFormData({
                  ...formData,
                  superficieCosechada: v,
                });
              }}
              className={inputCls}
              required
              placeholder={
                selectedEtapaObj
                  ? `Máximo ${fmtNum(restante, 2)} Ha`
                  : "Se auto-llena desde la etapa"
              }
            />
          </div>

          {/* Observaciones */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <textarea
              value={formData.observaciones}
              onChange={(e) =>
                setFormData({ ...formData, observaciones: e.target.value })
              }
              rows={2}
              className={inputCls}
              placeholder='Opcional'
            />
          </div>
        </form>

        {/* Footer */}
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='px-6 py-2.5 bg-linear-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-orange-600/20'
          >
            {saving ? "Guardando..." : cierre ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ═══════ Modal Generar Cierre ═══════ */
const GenerarCierreModal = ({ isOpen, onClose, onGenerar }) => {
  const [fecha, setFecha] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [generando, setGenerando] = useState(false);

  const handleGenerar = async () => {
    setGenerando(true);
    try {
      await onGenerar(fecha);
      onClose();
    } catch {
      /* alert handled by parent */
    } finally {
      setGenerando(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden'
      >
        <div className='p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-700'>
          <h3 className='text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <Zap className='w-5 h-5 text-orange-600' />
            Generar Cierre del Día
          </h3>
          <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
            Crea cierres automáticos desde las salidas de campo registradas.
          </p>
        </div>
        <div className='p-6 space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha de cosecha
            </label>
            <input
              type='date'
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500'
            />
          </div>
        </div>
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            disabled={generando}
            className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleGenerar}
            disabled={generando}
            className='px-5 py-2.5 bg-linear-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-orange-600/20'
          >
            {generando ? "Generando..." : "Generar Cierre"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ═══════ Detail row: tipo_carga breakdown ═══════ */
const TipoCargaDetail = ({ detalle, superficieCosechada }) => {
  if (!detalle || detalle.length === 0) {
    return <span className='text-xs text-gray-400 italic'>Sin salidas</span>;
  }
  return (
    <div className='flex flex-wrap gap-2'>
      {detalle.map((d) => (
        <div
          key={d.tipoCargaId}
          className='inline-flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg text-xs'
        >
          <Package className='w-3 h-3 text-orange-500' />
          <span className='font-semibold text-orange-700 dark:text-orange-300'>
            {d.tipoCargaNombre}
          </span>
          <span className='text-gray-600 dark:text-gray-400'>
            {fmtInt(d.totalCantidad)}
          </span>
          <span className='text-gray-400 dark:text-gray-500'>|</span>
          <span className='text-gray-600 dark:text-gray-400'>
            {fmtNum(d.cantidadPorHa)}/Ha
          </span>
        </div>
      ))}
    </div>
  );
};

/* ═══════ Vista principal ═══════ */
export function CierresCosechaView() {
  const { temporadaActiva } = useTemporadaOA();
  const {
    cierres,
    produccionesEmpaque,
    resumen,
    loading,
    createCierre,
    updateCierre,
    deleteCierre,
    generarCierre,
  } = useCierresCosecha(temporadaActiva?.id);

  const { productores } = useProductoresSimple();
  const { lotes } = useLotesSimple();
  const { etapas, fetchEtapas } = useEtapas();

  // Salidas de campo para detectar cosechas activas
  const { salidas } = useSalidasCampoCosecha(temporadaActiva?.id);

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [modalOpen, setModalOpen] = useState(false);
  const [generarModalOpen, setGenerarModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [expandedRow, setExpandedRow] = useState(null);

  /* ── Cosechas activas (salidas sin cierre) ── */
  const cosechasActivas = useMemo(() => {
    const activaItems = salidas.filter(
      (s) => s.status === "en_transito" || s.status === "registrada",
    );
    const map = new Map();
    activaItems.forEach((s) => {
      const prodId = s.productor?.id || s.productorId;
      const loteId = s.lote?.id || s.loteId;
      const etapaId = s.etapa?.id || s.etapaId;
      const fecha = s.fecha ? String(s.fecha).split("T")[0] : "";
      if (!prodId || !loteId || !etapaId || !fecha) return;
      const key = `${fecha}-${prodId}-${loteId}-${etapaId}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          fecha,
          productorId: String(prodId),
          loteId: String(loteId),
          etapaId: String(etapaId),
          productorNombre: s.productor
            ? `${s.productor.nombre} ${s.productor.apellido || ""}`.trim()
            : "—",
          loteNombre:
            s.lote?.nombre ||
            (s.lote?.numeroLote ? `N° ${s.lote.numeroLote}` : "—"),
          etapaNombre: s.etapa?.nombre || "—",
          variedadNombre: s.etapa?.variedad?.nombre || "",
          zonaCultivoId: s.lote?.zonaCultivoId || "",
          superficie: s.etapa?.superficie || "",
          salidas: 0,
          pesoTotal: 0,
          cantidad: 0,
        });
      }
      const combo = map.get(key);
      combo.salidas++;
      combo.pesoTotal += Number(s.pesoNetoKg || 0);
      combo.cantidad += Number(s.cantidad || 0);
    });

    // Filter out combos that already have a cierre for that date
    const cierresKeys = new Set(
      cierres.map(
        (c) => `${c.fechaInicio}-${c.productorId}-${c.loteId}-${c.etapaId}`,
      ),
    );

    return [...map.values()]
      .filter((combo) => !cierresKeys.has(combo.key))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [salidas, cierres]);

  const handleCrearDesdeTarjeta = (combo) => {
    // Calculate remaining Ha for this etapa
    const usada = cierres
      .filter((c) => String(c.etapaId) === String(combo.etapaId))
      .reduce((sum, c) => sum + Number(c.superficieCosechada || 0), 0);
    const total = Number(combo.superficie || 0);
    const resta = Math.max(total - usada, 0);

    setSelected(null);
    setModalOpen(true);
    setPrefillData({
      productorId: combo.productorId,
      loteId: combo.loteId,
      etapaId: combo.etapaId,
      zonaCultivoId: combo.zonaCultivoId,
      superficieCosechada: resta > 0 ? resta : "",
      fecha: combo.fecha,
    });
  };

  const [prefillData, setPrefillData] = useState(null);

  /* ── Filters ── */
  const filtered = useMemo(() => {
    return cierres.filter((c) => {
      if (search) {
        const s = search.toLowerCase();
        const matchSearch =
          c.observaciones?.toLowerCase().includes(s) ||
          c.lote?.nombre?.toLowerCase().includes(s) ||
          c.etapa?.nombre?.toLowerCase().includes(s) ||
          c.productor?.nombre?.toLowerCase().includes(s) ||
          c.productor?.apellido?.toLowerCase().includes(s);
        if (!matchSearch) return false;
      }
      if (fechaDesde && c.fechaInicio < fechaDesde) return false;
      if (fechaHasta && c.fechaInicio > fechaHasta) return false;
      if (filterStatus && c.status !== filterStatus) return false;
      return true;
    });
  }, [cierres, search, fechaDesde, fechaHasta, filterStatus]);

  const empaqueByCierreKey = useMemo(
    () => buildEmpaqueByCierreKey(produccionesEmpaque),
    [produccionesEmpaque],
  );

  const cajasBySalidaId = useMemo(
    () => buildCajasBySalidaId(produccionesEmpaque),
    [produccionesEmpaque],
  );

  const salidasByCierreKey = useMemo(() => {
    const map = new Map();

    (salidas || []).forEach((salida) => {
      const prodId = salida?.productor?.id || salida?.productorId;
      const loteId = salida?.lote?.id || salida?.loteId;
      const etapaId = salida?.etapa?.id || salida?.etapaId;
      const fecha = fechaKey(salida?.fecha);
      if (!prodId || !loteId || !etapaId || !fecha) return;

      const key = `${fecha}-${prodId}-${loteId}-${etapaId}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(salida);
    });

    return map;
  }, [salidas]);

  const hasFilters = search || fechaDesde || fechaHasta || filterStatus;

  const clearFilters = () => {
    setSearch("");
    setFechaDesde("");
    setFechaHasta("");
    setFilterStatus("");
  };

  /* ── Productor name helper ── */
  const prodNombre = (c) => {
    if (c.productor)
      return `${c.productor.nombre} ${c.productor.apellido || ""}`.trim();
    return "—";
  };

  /* ── Group by productor → lote → etapa ── */
  const groupedByProductor = useMemo(() => {
    const prodMap = {};
    filtered.forEach((c) => {
      const prodId = c.productorId || "0";
      const loteId = c.loteId || "0";
      const etapaId = c.etapaId || "0";

      if (!prodMap[prodId]) {
        prodMap[prodId] = {
          productorId: prodId,
          productorNombre: prodNombre(c),
          lotes: {},
        };
      }
      const prodGroup = prodMap[prodId];

      if (!prodGroup.lotes[loteId]) {
        prodGroup.lotes[loteId] = {
          loteId,
          loteNombre: c.lote?.nombre || "—",
          zonaNombre:
            c.zonaCultivo?.nombre || c.lote?.zonaCultivo?.nombre || "",
          etapas: {},
        };
      }
      const loteGroup = prodGroup.lotes[loteId];

      if (!loteGroup.etapas[etapaId]) {
        loteGroup.etapas[etapaId] = {
          etapaId,
          etapaNombre: c.etapa?.nombre || "—",
          variedadNombre: c.etapa?.variedad?.nombre || "",
          superficieTotal: Number(c.etapa?.superficie || 0),
          cierres: [],
        };
      }
      loteGroup.etapas[etapaId].cierres.push(c);
    });

    // Convert to arrays and compute summaries
    return Object.values(prodMap)
      .map((prod) => ({
        ...prod,
        lotes: Object.values(prod.lotes).map((lote) => ({
          ...lote,
          etapas: Object.values(lote.etapas).map((etapa) => {
            const totalCosechada = etapa.cierres.reduce(
              (s, c) => s + Number(c.superficieCosechada || 0),
              0,
            );
            const avance =
              etapa.superficieTotal > 0
                ? (totalCosechada / etapa.superficieTotal) * 100
                : 0;
            const totalPeso = etapa.cierres.reduce(
              (s, c) => s + Number(c.totalPesoKg || 0),
              0,
            );
            const totalSalidas = etapa.cierres.reduce((s, c) => {
              const det = c.salidasDetalle || [];
              return (
                s + det.reduce((a, d) => a + Number(d.totalCantidad || 0), 0)
              );
            }, 0);
            const totalCajas = etapa.cierres.reduce(
              (s, c) => s + getCajasEmpaqueCierre(c, empaqueByCierreKey),
              0,
            );
            return {
              ...etapa,
              totalCosechada,
              avance: Math.min(avance, 100),
              totalPeso,
              totalSalidas,
              totalCajas,
              cierres: [...etapa.cierres].sort((a, b) =>
                (b.fechaInicio || "").localeCompare(a.fechaInicio || ""),
              ),
            };
          }),
        })),
      }))
      .sort((a, b) => a.productorNombre.localeCompare(b.productorNombre));
  }, [filtered, produccionesEmpaque]);

  const toggleGroup = (key) =>
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  /* ── Handlers ── */
  const handleCreate = () => {
    setSelected(null);
    setPrefillData(null);
    setModalOpen(true);
  };

  const handleEdit = (cierre) => {
    setSelected(cierre);
    setModalOpen(true);
  };

  const handleDelete = (cierre) => {
    confirmDelete(
      `Cierre: ${prodNombre(cierre)} - ${formatFecha(cierre.fechaInicio)}`,
      async () => {
        await deleteCierre(cierre.id);
        alert.success("Cierre eliminado");
      },
    );
  };

  const handleSave = async (data) => {
    try {
      if (selected) {
        await updateCierre(selected.id, data);
        alert.success("Cierre actualizado");
      } else {
        await createCierre(data);
        alert.success("Cierre creado");
      }
      setModalOpen(false);
    } catch (err) {
      alert.error(err.message || "Error al guardar");
      throw err;
    }
  };

  const handleGenerar = async (fecha) => {
    try {
      const result = await generarCierre(fecha);
      alert.success(result.message || "Cierre generado exitosamente");
    } catch (err) {
      alert.error(err.message || "Error al generar cierre");
      throw err;
    }
  };

  /* ── Guards ── */
  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para ver los cierres de cosecha
          </p>
        </Card>
      </div>
    );
  }

  if (loading && cierres.length === 0) {
    return <LoadingScreen message='Cargando cierres de cosecha...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* ═══ Header ═══ */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ClipboardCheck"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Cierres de Cosecha"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {cierres.length} cierres registrados
            </p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <button
            onClick={() => setGenerarModalOpen(true)}
            className='flex items-center gap-2 px-5 py-3 bg-linear-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl shadow-lg shadow-amber-500/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
          >
            <Zap className='w-5 h-5' />
            Generar Cierre
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-5 py-3 bg-linear-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white rounded-xl shadow-lg shadow-orange-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Cierre
          </button>
        </div>
      </div>

      {/* ═══ Summary Cards ═══ */}
      {resumen && (
        <div className='space-y-3'>
          {/* Main progress + totals */}
          <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3'>
            {/* % Avance */}
            <Card className='p-4 col-span-2 md:col-span-1'>
              <div className='flex items-center gap-3 mb-2'>
                <div className='p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg'>
                  <Percent className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Avance
                  </p>
                  <p className='text-2xl font-bold text-emerald-600 dark:text-emerald-400'>
                    {fmtNum(resumen.porcentajeAvance, 1)}%
                  </p>
                </div>
              </div>
              <ProgressBar value={resumen.porcentajeAvance} />
              <p className='text-xs text-gray-400 mt-1'>
                {fmtNum(resumen.totalSuperficie)} /{" "}
                {fmtNum(resumen.superficieTotal)} Ha
              </p>
            </Card>

            {/* Superficie */}
            <Card className='p-4 flex items-center gap-3'>
              <div className='p-2 bg-green-100 dark:bg-green-900/40 rounded-lg'>
                <Layers className='w-5 h-5 text-green-600 dark:text-green-400' />
              </div>
              <div>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Superficie
                </p>
                <p className='text-xl font-bold text-gray-900 dark:text-white'>
                  {fmtNum(resumen.totalSuperficie)}{" "}
                  <span className='text-xs font-normal'>Ha</span>
                </p>
              </div>
            </Card>

            {/* Peso total */}
            <Card className='p-4 flex items-center gap-3'>
              <div className='p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg'>
                <Weight className='w-5 h-5 text-orange-600 dark:text-orange-400' />
              </div>
              <div>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Peso Total
                </p>
                <p className='text-xl font-bold text-gray-900 dark:text-white'>
                  {fmtNum(resumen.totalPesoKg)}{" "}
                  <span className='text-xs font-normal'>kg</span>
                </p>
              </div>
            </Card>

            {/* Salidas */}
            <Card className='p-4 flex items-center gap-3'>
              <div className='p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg'>
                <Truck className='w-5 h-5 text-blue-600 dark:text-blue-400' />
              </div>
              <div>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Salidas
                </p>
                <p className='text-xl font-bold text-gray-900 dark:text-white'>
                  {fmtInt(resumen.totalSalidas)}
                </p>
              </div>
            </Card>

            {/* Días Cosecha */}
            <Card className='p-4 flex items-center gap-3'>
              <div className='p-2 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg'>
                <Calendar className='w-5 h-5 text-cyan-600 dark:text-cyan-400' />
              </div>
              <div>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Días Cosecha
                </p>
                <p className='text-xl font-bold text-gray-900 dark:text-white'>
                  {fmtInt(resumen.diasCosecha)}
                </p>
              </div>
            </Card>
          </div>

          {/* Tipo de Carga breakdown */}
          {resumen.porTipoCarga && resumen.porTipoCarga.length > 0 && (
            <Card className='p-4'>
              <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                <Package className='w-4 h-4 text-orange-500' />
                Desglose por Tipo de Carga
              </h3>
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
                {resumen.porTipoCarga.map((tc) => (
                  <div
                    key={tc.tipoCargaId}
                    className='flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600'
                  >
                    <div>
                      <p className='font-semibold text-gray-900 dark:text-white text-sm'>
                        {tc.tipoCargaNombre}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        {fmtInt(tc.totalSalidas)} salidas
                      </p>
                    </div>
                    <div className='text-right'>
                      <p className='font-bold text-orange-600 dark:text-orange-400 text-lg'>
                        {fmtInt(tc.totalCantidad)}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        {fmtNum(tc.totalPesoKg)} kg
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Quick stats */}
          <div className='grid grid-cols-3 gap-2'>
            <div className='bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 flex items-center justify-between'>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Total Cierres
              </span>
              <span className='font-bold text-gray-900 dark:text-white'>
                {fmtInt(resumen.totalCierres)}
              </span>
            </div>
            <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-3 py-2 flex items-center justify-between'>
              <span className='text-xs text-blue-600 dark:text-blue-400'>
                Abiertos
              </span>
              <span className='font-bold text-blue-700 dark:text-blue-300'>
                {fmtInt(resumen.abiertos)}
              </span>
            </div>
            <div className='bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2 flex items-center justify-between'>
              <span className='text-xs text-green-600 dark:text-green-400'>
                Cerrados
              </span>
              <span className='font-bold text-green-700 dark:text-green-300'>
                {fmtInt(resumen.cerrados)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Cosechas Activas (salidas sin cierre) ═══ */}
      {cosechasActivas.length > 0 && (
        <div className='space-y-3'>
          <div className='flex items-center gap-2'>
            <Activity className='w-5 h-5 text-orange-500' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Cosechas Sin Cierre
            </h2>
            <span className='px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300'>
              {cosechasActivas.length}{" "}
              {cosechasActivas.length === 1 ? "lote" : "lotes"}
            </span>
          </div>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
            {cosechasActivas.map((combo) => (
              <Card
                key={combo.key}
                className='p-4 border-l-4 border-l-orange-500 hover:shadow-md transition-shadow cursor-pointer group'
                onClick={() => handleCrearDesdeTarjeta(combo)}
              >
                <div className='flex items-start justify-between mb-3'>
                  <div>
                    <p className='font-bold text-gray-900 dark:text-white text-sm'>
                      {combo.productorNombre}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                      {combo.loteNombre}
                      {combo.variedadNombre && ` · ${combo.variedadNombre}`}
                    </p>
                    <p className='text-xs text-orange-600 dark:text-orange-400 mt-0.5'>
                      <Calendar className='w-3 h-3 inline mr-1' />
                      {formatFecha(combo.fecha)}
                    </p>
                  </div>
                  <span className='flex items-center gap-1 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium'>
                    <Activity className='w-3 h-3' />
                    Activo
                  </span>
                </div>
                <div className='flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3'>
                  <span className='flex items-center gap-1'>
                    <Layers className='w-3.5 h-3.5' />
                    {combo.etapaNombre}
                  </span>
                  <span className='flex items-center gap-1'>
                    <Truck className='w-3.5 h-3.5' />
                    {combo.salidas} salida{combo.salidas !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3 text-sm'>
                    <span className='font-semibold text-gray-900 dark:text-white'>
                      {fmtNum(combo.pesoTotal, 0)}{" "}
                      <span className='text-xs font-normal text-gray-500'>
                        kg
                      </span>
                    </span>
                    <span className='text-gray-600 dark:text-gray-400'>
                      {fmtNum(combo.cantidad, 0)}{" "}
                      <span className='text-xs'>uds</span>
                    </span>
                  </div>
                  <span className='text-xs text-orange-600 dark:text-orange-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity'>
                    Crear Cierre →
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ═══ Filters ═══ */}
      <Card className='p-4'>
        <div className='flex flex-col md:flex-row gap-3 items-end'>
          <div className='flex-1 min-w-0 relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Buscar por productor, lote, etapa...'
              className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500'
            />
          </div>
          <div className='w-full md:w-40'>
            <input
              type='date'
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500 text-sm'
              title='Desde'
            />
          </div>
          <div className='w-full md:w-40'>
            <input
              type='date'
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500 text-sm'
              title='Hasta'
            />
          </div>
          <div className='w-full md:w-36'>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500 text-sm'
            >
              <option value=''>Estado</option>
              <option value='abierto'>Abierto</option>
              <option value='cerrado'>Cerrado</option>
            </select>
          </div>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className='flex items-center gap-1 px-3 py-2.5 text-sm text-gray-600 dark:text-gray-400 hover:text-orange-600 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-orange-300 transition-colors whitespace-nowrap'
            >
              <RotateCcw className='w-4 h-4' /> Limpiar
            </button>
          )}
        </div>
        {hasFilters && (
          <p className='text-xs text-gray-500 dark:text-gray-400 mt-2'>
            Mostrando {filtered.length} de {cierres.length} cierres
          </p>
        )}
      </Card>

      {/* ═══ Data: Grouped by Productor → Lote → Etapa ═══ */}
      {groupedByProductor.length === 0 ? (
        <Card className='p-12 text-center'>
          <BarChart3 className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {hasFilters
              ? "No se encontraron cierres con los filtros aplicados"
              : "No hay cierres de cosecha registrados"}
          </p>
          {!hasFilters && (
            <p className='text-sm text-gray-400 dark:text-gray-500 mt-2'>
              Usa &quot;Generar Cierre&quot; para crear cierres automáticos
              desde las salidas de campo
            </p>
          )}
        </Card>
      ) : (
        <div className='space-y-4'>
          {groupedByProductor.map((prod) => {
            const prodKey = `prod-${prod.productorId}`;
            const prodCollapsed = collapsedGroups[prodKey];
            const prodCierresCount = prod.lotes.reduce(
              (s, l) =>
                s + l.etapas.reduce((s2, et) => s2 + et.cierres.length, 0),
              0,
            );
            const prodTotalPeso = prod.lotes.reduce(
              (s, l) => s + l.etapas.reduce((s2, et) => s2 + et.totalPeso, 0),
              0,
            );

            return (
              <Card key={prodKey} className='overflow-hidden'>
                {/* Productor header */}
                <button
                  onClick={() => toggleGroup(prodKey)}
                  className='w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                >
                  <div className='flex items-center gap-3'>
                    {prodCollapsed ? (
                      <ChevronRight className='w-5 h-5 text-orange-500' />
                    ) : (
                      <ChevronDown className='w-5 h-5 text-orange-500' />
                    )}
                    <Users className='w-5 h-5 text-orange-600 dark:text-orange-400' />
                    <span className='font-bold text-gray-900 dark:text-white text-lg'>
                      {prod.productorNombre}
                    </span>
                    <span className='px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300'>
                      {prodCierresCount}{" "}
                      {prodCierresCount === 1 ? "cierre" : "cierres"}
                    </span>
                  </div>
                  <div className='hidden md:flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400'>
                    <span>
                      <Weight className='w-4 h-4 inline mr-1' />
                      {fmtNum(prodTotalPeso)} kg
                    </span>
                    <span>
                      {prod.lotes.length} lote
                      {prod.lotes.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {!prodCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='border-t border-gray-200 dark:border-gray-700'>
                        {prod.lotes.map((lote) => (
                          <div key={lote.loteId}>
                            {/* Lote sub-header */}
                            <div className='flex items-center gap-2 px-6 py-2.5 bg-gray-50/80 dark:bg-gray-700/30 border-b border-gray-100 dark:border-gray-700'>
                              <MapPin className='w-4 h-4 text-gray-400' />
                              <span className='font-semibold text-gray-700 dark:text-gray-200 text-sm'>
                                {lote.loteNombre}
                              </span>
                              {lote.zonaNombre && (
                                <span className='text-xs text-gray-400'>
                                  · {lote.zonaNombre}
                                </span>
                              )}
                            </div>

                            {lote.etapas.map((etapa) => {
                              const etapaKey = `etapa-${prod.productorId}-${lote.loteId}-${etapa.etapaId}`;
                              const etapaCollapsed = collapsedGroups[etapaKey];

                              return (
                                <div
                                  key={etapa.etapaId}
                                  className='border-b border-gray-100 dark:border-gray-700 last:border-b-0'
                                >
                                  {/* Etapa sub-header with avance */}
                                  <button
                                    onClick={() => toggleGroup(etapaKey)}
                                    className='w-full flex items-center justify-between px-8 py-3 hover:bg-orange-50/50 dark:hover:bg-orange-900/10 transition-colors'
                                  >
                                    <div className='flex items-center gap-3'>
                                      {etapaCollapsed ? (
                                        <ChevronRight className='w-4 h-4 text-orange-400' />
                                      ) : (
                                        <ChevronDown className='w-4 h-4 text-orange-400' />
                                      )}
                                      <Layers className='w-4 h-4 text-orange-500' />
                                      <span className='font-medium text-gray-800 dark:text-gray-100 text-sm'>
                                        {etapa.etapaNombre}
                                      </span>
                                      {etapa.variedadNombre && (
                                        <span className='text-xs text-gray-400'>
                                          ({etapa.variedadNombre})
                                        </span>
                                      )}
                                      <span className='text-xs text-gray-500 dark:text-gray-400'>
                                        {etapa.cierres.length}{" "}
                                        {etapa.cierres.length === 1
                                          ? "cierre"
                                          : "cierres"}
                                      </span>
                                    </div>
                                    <div className='flex items-center gap-4'>
                                      <div className='hidden md:flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400'>
                                        <span>
                                          {fmtNum(etapa.totalCosechada, 2)} /{" "}
                                          {fmtNum(etapa.superficieTotal, 2)} Ha
                                        </span>
                                        <span>
                                          <Weight className='w-3.5 h-3.5 inline mr-0.5' />
                                          {fmtNum(etapa.totalPeso)} kg
                                        </span>
                                      </div>
                                      <div className='flex items-center gap-2 min-w-28'>
                                        <ProgressBar
                                          value={etapa.avance}
                                          className='w-16'
                                        />
                                        <span
                                          className={`text-xs font-bold ${
                                            etapa.avance >= 80
                                              ? "text-green-600 dark:text-green-400"
                                              : etapa.avance >= 50
                                                ? "text-amber-600 dark:text-amber-400"
                                                : "text-orange-600 dark:text-orange-400"
                                          }`}
                                        >
                                          {fmtNum(etapa.avance, 1)}%
                                        </span>
                                      </div>
                                    </div>
                                  </button>

                                  {/* Etapa cierres table */}
                                  <AnimatePresence initial={false}>
                                    {!etapaCollapsed && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{
                                          height: "auto",
                                          opacity: 1,
                                        }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.15 }}
                                        className='overflow-hidden'
                                      >
                                        <div className='overflow-x-auto pl-8 pr-4'>
                                          <table className='w-full text-sm'>
                                            <thead>
                                              <tr className='bg-gray-50/60 dark:bg-gray-700/30 text-gray-500 dark:text-gray-400'>
                                                <th className='text-left px-4 py-2 font-medium'>
                                                  Fecha
                                                </th>
                                                <th className='text-right px-4 py-2 font-medium'>
                                                  Superf. (Ha)
                                                </th>
                                                <th className='text-right px-4 py-2 font-medium'>
                                                  Peso (kg)
                                                </th>
                                                <th className='text-right px-4 py-2 font-medium'>
                                                  Cajas
                                                </th>
                                                <th className='text-left px-4 py-2 font-medium'>
                                                  Tipo Carga
                                                </th>
                                                <th className='text-center px-4 py-2 font-medium'>
                                                  Estado
                                                </th>
                                                <th className='text-center px-4 py-2 font-medium'>
                                                  Acciones
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody className='divide-y divide-gray-100 dark:divide-gray-700/50'>
                                              {etapa.cierres.map((c) => {
                                                const sc =
                                                  statusConfig[c.status] ||
                                                  statusConfig.abierto;
                                                const cierreDetailKey = `cierre-${c.id}`;
                                                const isDetailOpen =
                                                  expandedRow ===
                                                  cierreDetailKey;
                                                const cierreSalidas =
                                                  salidasByCierreKey.get(
                                                    `${fechaKey(c.fechaInicio)}-${c.productorId}-${c.loteId}-${c.etapaId}`,
                                                  ) || [];
                                                const totalCajasSalida =
                                                  cierreSalidas.reduce(
                                                    (sum, salida) =>
                                                      sum +
                                                      Number(
                                                        cajasBySalidaId.get(
                                                          String(salida.id),
                                                        ) || 0,
                                                      ),
                                                    0,
                                                  );

                                                return [
                                                  <tr
                                                    key={`row-${c.id}`}
                                                    onClick={() =>
                                                      setExpandedRow(
                                                        isDetailOpen
                                                          ? null
                                                          : cierreDetailKey,
                                                      )
                                                    }
                                                    className='hover:bg-orange-50/40 dark:hover:bg-orange-900/10 transition-colors cursor-pointer'
                                                  >
                                                    <td className='px-4 py-2.5 font-medium text-gray-900 dark:text-white whitespace-nowrap'>
                                                      <div className='flex items-center gap-2'>
                                                        {isDetailOpen ? (
                                                          <ChevronDown className='w-3.5 h-3.5 text-orange-400' />
                                                        ) : (
                                                          <ChevronRight className='w-3.5 h-3.5 text-orange-400' />
                                                        )}
                                                        <Calendar className='w-3.5 h-3.5 text-gray-400' />
                                                        {formatFecha(
                                                          c.fechaInicio,
                                                        )}
                                                      </div>
                                                    </td>
                                                    <td className='px-4 py-2.5 text-right text-gray-900 dark:text-white font-medium'>
                                                      {fmtNum(
                                                        c.superficieCosechada,
                                                        4,
                                                      )}
                                                    </td>
                                                    <td className='px-4 py-2.5 text-right text-gray-600 dark:text-gray-300'>
                                                      {fmtNum(
                                                        c.totalPesoKg || 0,
                                                      )}
                                                    </td>
                                                    <td className='px-4 py-2.5 text-right text-gray-600 dark:text-gray-300'>
                                                      {fmtInt(
                                                        getCajasEmpaqueCierre(
                                                          c,
                                                          empaqueByCierreKey,
                                                        ),
                                                      )}
                                                    </td>
                                                    <td className='px-4 py-2.5'>
                                                      <TipoCargaDetail
                                                        detalle={
                                                          c.salidasDetalle
                                                        }
                                                        superficieCosechada={
                                                          c.superficieCosechada
                                                        }
                                                      />
                                                    </td>
                                                    <td className='px-4 py-2.5 text-center'>
                                                      <span
                                                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                                                      >
                                                        {sc.label}
                                                      </span>
                                                    </td>
                                                    <td className='px-4 py-2.5 text-center'>
                                                      <div className='flex items-center justify-center gap-1'>
                                                        <button
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleEdit(c);
                                                          }}
                                                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                                                          title='Editar'
                                                        >
                                                          <Edit className='w-4 h-4' />
                                                        </button>
                                                        <button
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDelete(c);
                                                          }}
                                                          className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                                                          title='Eliminar'
                                                        >
                                                          <Trash2 className='w-4 h-4' />
                                                        </button>
                                                      </div>
                                                    </td>
                                                  </tr>,
                                                  isDetailOpen ? (
                                                    <tr key={`detail-${c.id}`}>
                                                      <td
                                                        colSpan={7}
                                                        className='px-4 py-3 bg-orange-50/40 dark:bg-orange-900/10'
                                                      >
                                                        {cierreSalidas.length ===
                                                        0 ? (
                                                          <p className='text-xs text-gray-500 dark:text-gray-400 italic'>
                                                            No se encontraron
                                                            salidas para este
                                                            cierre.
                                                          </p>
                                                        ) : (
                                                          <div className='space-y-2'>
                                                            <div className='flex items-center justify-between text-xs text-gray-600 dark:text-gray-300'>
                                                              <span className='font-semibold'>
                                                                Desglose por
                                                                salida de
                                                                cosecha
                                                              </span>
                                                              <span>
                                                                {
                                                                  cierreSalidas.length
                                                                }{" "}
                                                                salidas ·{" "}
                                                                {fmtInt(
                                                                  totalCajasSalida,
                                                                )}{" "}
                                                                cajas
                                                              </span>
                                                            </div>
                                                            <div className='overflow-x-auto'>
                                                              <table className='w-full text-xs'>
                                                                <thead>
                                                                  <tr className='text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700'>
                                                                    <th className='text-left py-1.5 pr-2'>
                                                                      Salida
                                                                    </th>
                                                                    <th className='text-left py-1.5 pr-2'>
                                                                      Tipo de
                                                                      carga
                                                                    </th>
                                                                    <th className='text-right py-1.5 pr-2'>
                                                                      Cantidad
                                                                    </th>
                                                                    <th className='text-right py-1.5 pr-2'>
                                                                      Peso (kg)
                                                                    </th>
                                                                    <th className='text-right py-1.5'>
                                                                      Cajas
                                                                      empaque
                                                                    </th>
                                                                  </tr>
                                                                </thead>
                                                                <tbody>
                                                                  {cierreSalidas.map(
                                                                    (
                                                                      salida,
                                                                    ) => (
                                                                      <tr
                                                                        key={`salida-${salida.id}`}
                                                                        className='border-b border-gray-100 dark:border-gray-700/50 last:border-b-0'
                                                                      >
                                                                        <td className='py-1.5 pr-2 font-medium text-gray-700 dark:text-gray-200'>
                                                                          {salida.folioSalida ||
                                                                            `#${salida.id}`}
                                                                        </td>
                                                                        <td className='py-1.5 pr-2 text-gray-600 dark:text-gray-300'>
                                                                          {salida
                                                                            ?.tipoCarga
                                                                            ?.nombre ||
                                                                            salida.tipoCargaNombre ||
                                                                            "—"}
                                                                        </td>
                                                                        <td className='py-1.5 pr-2 text-right text-gray-600 dark:text-gray-300'>
                                                                          {fmtInt(
                                                                            salida.cantidad ||
                                                                              0,
                                                                          )}
                                                                        </td>
                                                                        <td className='py-1.5 pr-2 text-right text-gray-600 dark:text-gray-300'>
                                                                          {fmtNum(
                                                                            salida.pesoNetoKg ||
                                                                              0,
                                                                          )}
                                                                        </td>
                                                                        <td className='py-1.5 text-right font-semibold text-orange-700 dark:text-orange-300'>
                                                                          {fmtInt(
                                                                            cajasBySalidaId.get(
                                                                              String(
                                                                                salida.id,
                                                                              ),
                                                                            ) ||
                                                                              0,
                                                                          )}
                                                                        </td>
                                                                      </tr>
                                                                    ),
                                                                  )}
                                                                </tbody>
                                                              </table>
                                                            </div>
                                                          </div>
                                                        )}
                                                      </td>
                                                    </tr>
                                                  ) : null,
                                                ];
                                              })}
                                            </tbody>
                                            {/* Etapa totals row */}
                                            <tfoot>
                                              <tr className='bg-orange-50/50 dark:bg-orange-900/10 font-semibold text-gray-700 dark:text-gray-200'>
                                                <td className='px-4 py-2 text-xs uppercase tracking-wide'>
                                                  Total Etapa
                                                </td>
                                                <td className='px-4 py-2 text-right'>
                                                  {fmtNum(
                                                    etapa.totalCosechada,
                                                    4,
                                                  )}
                                                </td>
                                                <td className='px-4 py-2 text-right'>
                                                  {fmtNum(etapa.totalPeso)}
                                                </td>
                                                <td className='px-4 py-2 text-right'>
                                                  {fmtInt(etapa.totalCajas)}
                                                </td>
                                                <td className='px-4 py-2 text-xs text-gray-500'>
                                                  {fmtInt(etapa.totalSalidas)}{" "}
                                                  uds
                                                </td>
                                                <td
                                                  colSpan={2}
                                                  className='px-4 py-2'
                                                />
                                              </tr>
                                            </tfoot>
                                          </table>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}

      {/* ═══ Modals ═══ */}
      <CierreFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setPrefillData(null);
        }}
        cierre={selected}
        prefill={prefillData}
        onSave={handleSave}
        productores={productores}
        lotes={lotes}
        etapas={etapas}
        fetchEtapas={fetchEtapas}
        cierresExistentes={cierres}
      />
      <GenerarCierreModal
        isOpen={generarModalOpen}
        onClose={() => setGenerarModalOpen(false)}
        onGenerar={handleGenerar}
      />
    </div>
  );
}

export default CierresCosechaView;

import { useState, useCallback, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplets,
  ArrowRight,
  Undo2,
  ChevronDown,
  ChevronRight,
  Thermometer,
  Snowflake,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Pencil,
  Package,
  X,
  Scale,
  Download,
  Search,
} from "lucide-react";
import { useLavadoEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTiposCargaOA } from "../../../../../hooks/splendidfarms/operacion-agricola/shared/useTiposCargaOA";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useCrudPermissions } from "../../../../../hooks/workspace/useCrudPermissions";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { Card, LoadingScreen } from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

/* ───── Constantes de secciones del pipeline ───── */
const SECTIONS = [
  {
    key: "pendientes",
    label: "Pendientes de Lavar",
    icon: Package,
    color: "amber",
    bgHeader: "bg-amber-50 dark:bg-amber-900/20",
    hoverHeader: "hover:bg-amber-100 dark:hover:bg-amber-900/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeBg: "bg-amber-200 dark:bg-amber-800",
    badgeText: "text-amber-800 dark:text-amber-200",
  },
  {
    key: "lavando",
    label: "Lavando",
    icon: Droplets,
    color: "blue",
    bgHeader: "bg-blue-50 dark:bg-blue-900/20",
    hoverHeader: "hover:bg-blue-100 dark:hover:bg-blue-900/30",
    iconColor: "text-blue-600 dark:text-blue-400",
    badgeBg: "bg-blue-200 dark:bg-blue-800",
    badgeText: "text-blue-800 dark:text-blue-200",
  },
  {
    key: "lavado",
    label: "Lavado — Esperando Hidrotérmico",
    icon: Thermometer,
    color: "orange",
    bgHeader: "bg-orange-50 dark:bg-orange-900/20",
    hoverHeader: "hover:bg-orange-100 dark:hover:bg-orange-900/30",
    iconColor: "text-orange-600 dark:text-orange-400",
    badgeBg: "bg-orange-200 dark:bg-orange-800",
    badgeText: "text-orange-800 dark:text-orange-200",
    requiresHT: true,
  },
  {
    key: "hidrotermico",
    label: "Hidrotérmico",
    icon: Thermometer,
    color: "red",
    bgHeader: "bg-red-50 dark:bg-red-900/20",
    hoverHeader: "hover:bg-red-100 dark:hover:bg-red-900/30",
    iconColor: "text-red-600 dark:text-red-400",
    badgeBg: "bg-red-200 dark:bg-red-800",
    badgeText: "text-red-800 dark:text-red-200",
    requiresHT: true,
  },
  {
    key: "enfriando",
    label: "Enfriando",
    icon: Snowflake,
    color: "cyan",
    bgHeader: "bg-cyan-50 dark:bg-cyan-900/20",
    hoverHeader: "hover:bg-cyan-100 dark:hover:bg-cyan-900/30",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    badgeBg: "bg-cyan-200 dark:bg-cyan-800",
    badgeText: "text-cyan-800 dark:text-cyan-200",
  },
  {
    key: "listoProduccion",
    label: "Listo para Producción",
    icon: CheckCircle2,
    color: "emerald",
    bgHeader: "bg-emerald-50 dark:bg-emerald-900/20",
    hoverHeader: "hover:bg-emerald-100 dark:hover:bg-emerald-900/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    badgeBg: "bg-emerald-200 dark:bg-emerald-800",
    badgeText: "text-emerald-800 dark:text-emerald-200",
  },
];

const getVariedadNombre = (item) =>
  item?.etapa?.variedad?.nombre ||
  item?.etapa?.variedad?.name ||
  item?.recepcion?.variedad?.nombre ||
  item?.recepcion?.salidaCampo?.variedad?.nombre ||
  item?.recepcion?.salida_campo?.variedad?.nombre ||
  item?.salidaCampo?.variedad?.nombre ||
  item?.variedad?.nombre ||
  item?.variedadNombre ||
  item?.variedad_nombre ||
  "—";

const getLoteEmpaque = (item) =>
  item?.loteProductoTerminado ||
  item?.lote_producto_terminado ||
  item?.recepcion?.loteProductoTerminado ||
  item?.recepcion?.lote_producto_terminado ||
  "—";

const getPesoUnitarioKg = (item) => {
  const value =
    item?.tipoCarga?.pesoEstimadoKg ?? item?.tipoCarga?.peso_estimado_kg ?? 0;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const round2 = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const getRezagaLavadoFromItem = (item) => {
  const rezagas = Array.isArray(item?.rezagas) ? item.rezagas : [];
  return (
    rezagas.find(
      (rezaga) =>
        String(
          rezaga?.tipoRezaga || rezaga?.tipo_rezaga || "",
        ).toLowerCase() === "lavado",
    ) || null
  );
};

const getRezagaLavadoKgFromProceso = (item) =>
  Number(
    item?.rezagaLavadoKg ??
      item?.rezaga_lavado_kg ??
      item?.lavadoSnapshot?.rezagaLavadoKg ??
      item?.lavadoSnapshot?.rezaga_lavado_kg ??
      item?.lavado_snapshot?.rezagaLavadoKg ??
      item?.lavado_snapshot?.rezaga_lavado_kg ??
      0,
  ) || 0;

const getRezagaLavadoKgFromRelation = (item) => {
  const rezaga = item?.rezagaLavadoReal || getRezagaLavadoFromItem(item);
  return Number(rezaga?.cantidadKg ?? rezaga?.cantidad_kg ?? 0) || 0;
};

const getRezagaLavadoKgResolved = (item) =>
  Math.max(
    getRezagaLavadoKgFromRelation(item),
    getRezagaLavadoKgFromProceso(item),
  );

const getRezagaLavadoCantidadResolved = (item) => {
  const rezaga = item?.rezagaLavadoReal || getRezagaLavadoFromItem(item);
  const relCantidad =
    Number(
      rezaga?.cantidadUnidadesPequenas ??
        rezaga?.cantidad_unidades_pequenas ??
        0,
    ) || 0;
  const procesoCantidad =
    Number(item?.rezagaLavadoCantidad ?? item?.rezaga_lavado_cantidad ?? 0) ||
    0;

  return Math.max(relCantidad, procesoCantidad);
};

const getRezagaLavadoDisplay = (item) => {
  const rezaga = getRezagaLavadoFromItem(item);

  if (!rezaga) {
    return null;
  }

  const rezagaKgActual =
    Number(rezaga?.cantidadKg ?? rezaga?.cantidad_kg ?? 0) || 0;
  const rezagaKgHistorica =
    Number(rezaga?.cantidadHistoricaKg ?? rezaga?.cantidad_historica_kg ?? 0) ||
    0;
  const rezagaKg = rezagaKgActual > 0 ? rezagaKgActual : rezagaKgHistorica;
  const rezagaCantidad =
    Number(
      rezaga?.cantidadUnidadesPequenas ??
        rezaga?.cantidad_unidades_pequenas ??
        0,
    ) || 0;

  return {
    ...rezaga,
    cantidadKg: rezagaKg,
    cantidad_kg: rezagaKg,
    cantidadUnidadesPequenas: rezagaCantidad,
    cantidad_unidades_pequenas: rezagaCantidad,
  };
};

const consolidarFoliosListoProduccion = (items = []) => {
  const grouped = new Map();

  items.forEach((item, index) => {
    const folioRaw = item?.folioProceso || item?.folio || "";
    const key = String(folioRaw || `sin-folio-${item?.id || index}`)
      .trim()
      .toUpperCase();

    const cantidad =
      parseInt(item?.cantidadEntrada ?? item?.cantidadDisponible ?? 0, 10) || 0;
    const peso =
      parseFloat(item?.pesoEntradaKg ?? item?.pesoDisponibleKg ?? 0) || 0;

    if (!grouped.has(key)) {
      grouped.set(key, {
        ...item,
        id: `listo-${key}`,
        cantidadEntrada: cantidad,
        pesoEntradaKg: peso,
        registrosAgrupados: 1,
      });
      return;
    }

    const current = grouped.get(key);
    current.cantidadEntrada += cantidad;
    current.pesoEntradaKg += peso;
    current.registrosAgrupados += 1;
  });

  return Array.from(grouped.values()).map((item) => ({
    ...item,
    pesoEntradaKg: Number(item.pesoEntradaKg.toFixed(2)),
  }));
};

/* ───── Modal de Rezaga ───── */
const RezagaModal = ({ isOpen, onClose, proceso, onSubmit }) => {
  const [form, setForm] = useState({
    subtipoRezaga: "producto",
    cantidadKg: "",
    cantidadUnidades: "",
    cantidadUnidadesPequenas: "",
    motivo: "",
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  const isModoKilos = !!proceso?.modoKilos;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.cantidadKg || parseFloat(form.cantidadKg) <= 0) return;
    setSaving(true);
    try {
      await onSubmit(proceso.id, {
        subtipoRezaga: form.subtipoRezaga,
        cantidadKg: parseFloat(form.cantidadKg),
        cantidadUnidades: form.cantidadUnidades
          ? parseInt(form.cantidadUnidades)
          : 0,
        cantidadUnidadesPequenas:
          isModoKilos && form.cantidadUnidadesPequenas
            ? parseInt(form.cantidadUnidadesPequenas)
            : null,
        motivo: form.motivo || null,
        observaciones: form.observaciones || null,
      });
      setForm({
        subtipoRezaga: "producto",
        cantidadKg: "",
        cantidadUnidades: "",
        cantidadUnidadesPequenas: "",
        motivo: "",
        observaciones: "",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !proceso) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-between'>
          <div>
            <h2 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Trash2 className='w-5 h-5 text-amber-600' />
              Registrar Rezaga
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-mono'>
              {proceso.folioProceso}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-5 space-y-4 overflow-y-auto flex-1'
        >
          <div className='p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-sm'>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>Etapa:</span>
              <span className='font-medium text-gray-800 dark:text-white capitalize'>
                Lavado
              </span>
            </div>
            <div className='flex justify-between mt-1'>
              <span className='text-gray-600 dark:text-gray-400'>
                Productor:
              </span>
              <span className='text-gray-800 dark:text-white'>
                {proceso.productor?.nombre} {proceso.productor?.apellido || ""}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor='subtipoRezaga'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Tipo
            </label>
            <select
              id='subtipoRezaga'
              value={form.subtipoRezaga}
              onChange={(e) =>
                setForm((f) => ({ ...f, subtipoRezaga: e.target.value }))
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
            >
              <option value='producto'>Producto</option>
              <option value='hoja'>Hoja</option>
            </select>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label
                htmlFor='cantidadKg'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Cantidad (kg) *
              </label>
              <input
                id='cantidadKg'
                type='number'
                min='0.01'
                step='0.01'
                value={form.cantidadKg}
                onChange={(e) =>
                  setForm((f) => ({ ...f, cantidadKg: e.target.value }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                placeholder='0.00'
                required
              />
            </div>
            <div>
              <label
                htmlFor='cantidadUnidades'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Unidades
              </label>
              <input
                id='cantidadUnidades'
                type='number'
                min='0'
                step='1'
                value={form.cantidadUnidades}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    cantidadUnidades: e.target.value,
                  }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                placeholder='0'
              />
            </div>
          </div>

          {isModoKilos && (
            <div>
              <label
                htmlFor='cantidadUnidadesPequenas'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Cajas pequeñas (informativo)
              </label>
              <input
                id='cantidadUnidadesPequenas'
                type='number'
                min='0'
                step='1'
                value={form.cantidadUnidadesPequenas}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    cantidadUnidadesPequenas: e.target.value,
                  }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                placeholder='Cantidad de cajas pequeñas'
              />
              <p className='text-[11px] text-gray-500 dark:text-gray-400 mt-1'>
                Conteo de cajas pequeñas repacadas. La verdad es el peso (kg).
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor='motivo'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Motivo
            </label>
            <input
              id='motivo'
              type='text'
              value={form.motivo}
              onChange={(e) =>
                setForm((f) => ({ ...f, motivo: e.target.value }))
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              placeholder='Motivo de la rezaga'
              maxLength={500}
            />
          </div>

          <div>
            <label
              htmlFor='observaciones'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Observaciones
            </label>
            <textarea
              id='observaciones'
              value={form.observaciones}
              onChange={(e) =>
                setForm((f) => ({ ...f, observaciones: e.target.value }))
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              rows={2}
              maxLength={1000}
            />
          </div>

          <p className='text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1'>
            <AlertTriangle className='w-3 h-3' />
            La rezaga es informativa, no descuenta la cantidad del folio.
          </p>

          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={
                saving || !form.cantidadKg || parseFloat(form.cantidadKg) <= 0
              }
              className='px-4 py-2 text-sm text-white bg-amber-600 rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving ? "Guardando..." : "Registrar Rezaga"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ───── Modal Completar Etapa (rezaga solo en lavado) ───── */
const CompletarEtapaModal = ({
  isOpen,
  onClose,
  proceso,
  etapa,
  onSubmit,
  tiposCarga,
}) => {
  const [incluirRezaga, setIncluirRezaga] = useState(false);
  const [form, setForm] = useState({
    kgFinales: "",
    tipoCargaConvertidaId: "",
    cantidadConvertida: "",
    subtipoRezaga: "producto",
    rezagaKg: "",
    rezagaCajas: "",
    rezagaMotivo: "",
    rezagaObservaciones: "",
  });
  const [saving, setSaving] = useState(false);

  const etapaLabel = etapa === "lavado" ? "Lavado" : "Hidrotérmico";
  const permiteRezaga = etapa === "lavado";
  const isModoKilos = !!proceso?.modoKilos;
  const requiereConversion = etapa === "lavado" && isModoKilos;
  const tipoCargaSeleccionada = useMemo(
    () =>
      tiposCarga.find(
        (tc) => String(tc.id) === String(form.tipoCargaConvertidaId),
      ) || null,
    [tiposCarga, form.tipoCargaConvertidaId],
  );
  const pesoEstimadoTipoCarga = parseFloat(
    tipoCargaSeleccionada?.pesoEstimadoKg ||
      tipoCargaSeleccionada?.peso_estimado_kg ||
      0,
  );
  const pesoReferenciaCaja =
    pesoEstimadoTipoCarga > 0 ? pesoEstimadoTipoCarga : 18;
  const kgFinalesNum = parseFloat(form.kgFinales) || 0;
  const cantidadConvertidaNum = parseInt(form.cantidadConvertida, 10) || 0;
  // Peso promedio real por caja (informativo)
  const pesoPorCajaReal =
    kgFinalesNum > 0 && cantidadConvertidaNum > 0
      ? kgFinalesNum / cantidadConvertidaNum
      : null;
  const rezagaKgNum =
    incluirRezaga && form.rezagaKg ? parseFloat(form.rezagaKg) || 0 : 0;
  const rezagaCajasNum = parseInt(form.rezagaCajas, 10) || 0;
  const pesoRezagaPorCajaReal =
    rezagaKgNum > 0 && rezagaCajasNum > 0 ? rezagaKgNum / rezagaCajasNum : null;
  const kgLimiteProceso = parseFloat(
    proceso?.pesoDisponibleKg || proceso?.pesoEntradaKg || 0,
  );
  const kgTotalProcesado = kgFinalesNum + rezagaKgNum;
  const excedePesoDisponible =
    requiereConversion &&
    kgLimiteProceso > 0 &&
    kgTotalProcesado > kgLimiteProceso;
  const conversionValida =
    !requiereConversion || (!!form.kgFinales && kgFinalesNum > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (excedePesoDisponible) return;
    setSaving(true);
    try {
      const payload = {};

      if (requiereConversion) {
        payload.kgFinales = kgFinalesNum;
        // Tipo de carga y cajas son informativos (se envían si el usuario los capturó)
        if (form.tipoCargaConvertidaId) {
          payload.tipoCargaConvertidaId = parseInt(
            form.tipoCargaConvertidaId,
            10,
          );
        }
        if (form.cantidadConvertida && cantidadConvertidaNum > 0) {
          payload.cantidadConvertida = cantidadConvertidaNum;
        }
      }

      if (
        permiteRezaga &&
        incluirRezaga &&
        form.rezagaKg &&
        parseFloat(form.rezagaKg) > 0
      ) {
        Object.assign(payload, {
          rezagaKg: parseFloat(form.rezagaKg),
          // Mantener ambos campos del backend con el mismo conteo de cajas.
          rezagaUnidades: rezagaCajasNum,
          rezagaUnidadesPequenas: isModoKilos ? rezagaCajasNum : null,
          subtipoRezaga: form.subtipoRezaga,
          rezagaMotivo: form.rezagaMotivo || null,
          rezagaObservaciones: form.rezagaObservaciones || null,
        });
      }
      await onSubmit(proceso.id, Object.keys(payload).length ? payload : null);
      setIncluirRezaga(false);
      setForm({
        kgFinales: "",
        tipoCargaConvertidaId: "",
        cantidadConvertida: "",
        subtipoRezaga: "producto",
        rezagaKg: "",
        rezagaCajas: "",
        rezagaMotivo: "",
        rezagaObservaciones: "",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !proceso) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-between'>
          <div>
            <h2 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <CheckCircle2 className='w-5 h-5 text-emerald-600' />
              Completar {etapaLabel}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-mono'>
              {proceso.folioProceso}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-5 space-y-4 overflow-y-auto flex-1'
        >
          {/* Info del proceso */}
          <div className='p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-sm'>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Productor:
              </span>
              <span className='text-gray-800 dark:text-white'>
                {proceso.productor?.nombre} {proceso.productor?.apellido || ""}
              </span>
            </div>
            <div className='flex justify-between mt-1'>
              <span className='text-gray-600 dark:text-gray-400'>
                Cantidad:
              </span>
              <span className='font-medium text-gray-800 dark:text-white'>
                {isModoKilos
                  ? `${parseFloat(
                      proceso.pesoEntradaKg || proceso.pesoDisponibleKg || 0,
                    ).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} kg`
                  : `${proceso.cantidad} uds`}
              </span>
            </div>
          </div>

          {requiereConversion && (
            <div className='space-y-3 p-4 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20'>
              <div>
                <h3 className='text-sm font-semibold text-blue-900 dark:text-blue-200'>
                  Kg finales tras lavado
                </h3>
                <p className='text-xs text-blue-700 dark:text-blue-300 mt-1'>
                  Captura los kilogramos que pasan al siguiente paso. Las cajas
                  son informativas para verificar el peso real por caja.
                </p>
              </div>

              {/* Campo principal: kg finales */}
              <div>
                <label
                  htmlFor='ce-kgFinales'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Kg finales *
                </label>
                <input
                  id='ce-kgFinales'
                  type='number'
                  min='0.01'
                  step='0.01'
                  value={form.kgFinales}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, kgFinales: e.target.value }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  placeholder='Ej. 1620.50'
                  required
                />
              </div>

              {/* Tipo de carga (informativo) */}
              <div>
                <label
                  htmlFor='ce-tipoCargaConvertidaId'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Tipo de caja{" "}
                  <span className='text-gray-400 font-normal'>
                    (informativo)
                  </span>
                </label>
                <select
                  id='ce-tipoCargaConvertidaId'
                  value={form.tipoCargaConvertidaId}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      tipoCargaConvertidaId: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                >
                  <option value=''>Seleccionar tipo de caja...</option>
                  {tiposCarga.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.nombre} (
                      {parseFloat(
                        tc.pesoEstimadoKg || tc.peso_estimado_kg || 0,
                      ).toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg est.)
                    </option>
                  ))}
                </select>
              </div>

              {/* Cajas resultantes (informativo) */}
              <div>
                <label
                  htmlFor='ce-cantidadConvertida'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Cajas resultantes{" "}
                  <span className='text-gray-400 font-normal'>
                    (informativo)
                  </span>
                </label>
                <input
                  id='ce-cantidadConvertida'
                  type='number'
                  min='1'
                  step='1'
                  value={form.cantidadConvertida}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      cantidadConvertida: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  placeholder='Cantidad de cajas (opcional)'
                />
              </div>

              {/* Resumen */}
              {requiereConversion && (
                <div className='p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-gray-800/60 text-xs space-y-1'>
                  {/* Feedback peso por caja */}
                  {pesoPorCajaReal !== null && (
                    <div
                      className={`flex justify-between font-semibold ${
                        Math.abs(pesoPorCajaReal - pesoReferenciaCaja) <= 1
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      <span>Peso promedio por caja:</span>
                      <span>
                        {pesoPorCajaReal.toLocaleString("es-MX", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{" "}
                        kg
                        {Math.abs(pesoPorCajaReal - pesoReferenciaCaja) <= 1
                          ? " ✓"
                          : ` (est. ${pesoReferenciaCaja.toLocaleString(
                              "es-MX",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )} kg)`}
                      </span>
                    </div>
                  )}
                  <div className='flex justify-between text-gray-700 dark:text-gray-300'>
                    <span>Kg finales capturados:</span>
                    <span className='font-medium'>
                      {kgFinalesNum.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </span>
                  </div>
                  <div className='flex justify-between text-gray-700 dark:text-gray-300'>
                    <span>Kg rezaga:</span>
                    <span className='font-medium'>
                      {rezagaKgNum.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </span>
                  </div>
                  <div className='flex justify-between font-semibold text-gray-900 dark:text-gray-100'>
                    <span>Total procesado:</span>
                    <span>
                      {kgTotalProcesado.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </span>
                  </div>
                  <div className='flex justify-between text-blue-700 dark:text-blue-300'>
                    <span>Límite disponible:</span>
                    <span className='font-semibold'>
                      {kgLimiteProceso.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </span>
                  </div>
                  {excedePesoDisponible && (
                    <p className='text-red-600 dark:text-red-400 font-medium'>
                      Los kg finales + rezaga superan el peso disponible del
                      proceso. Ajusta los valores para continuar.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Toggle rezaga */}
          {permiteRezaga && (
            <label className='flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'>
              <input
                type='checkbox'
                checked={incluirRezaga}
                onChange={(e) => setIncluirRezaga(e.target.checked)}
                className='w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500'
              />
              <div>
                <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Registrar rezaga de {etapaLabel.toLowerCase()}
                </span>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Si no la registras ahora, quedará pendiente en el submódulo de
                  rezaga
                </p>
              </div>
            </label>
          )}

          {/* Campos de rezaga (colapsables) */}
          <AnimatePresence>
            {permiteRezaga && incluirRezaga && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className='overflow-hidden space-y-3'
              >
                <div>
                  <label
                    htmlFor='ce-subtipoRezaga'
                    className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                  >
                    Tipo
                  </label>
                  <select
                    id='ce-subtipoRezaga'
                    value={form.subtipoRezaga}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        subtipoRezaga: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  >
                    <option value='producto'>Producto</option>
                    <option value='hoja'>Hoja</option>
                  </select>
                </div>

                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label
                      htmlFor='ce-rezagaKg'
                      className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                    >
                      Cantidad (kg) *
                    </label>
                    <input
                      id='ce-rezagaKg'
                      type='number'
                      min='0.01'
                      step='0.01'
                      value={form.rezagaKg}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, rezagaKg: e.target.value }))
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                      placeholder='0.00'
                      required={incluirRezaga}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor='ce-rezagaCajas'
                      className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                    >
                      Cajas (informativo)
                    </label>
                    <input
                      id='ce-rezagaCajas'
                      type='number'
                      min='0'
                      step='1'
                      value={form.rezagaCajas}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          rezagaCajas: e.target.value,
                        }))
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                      placeholder='Cantidad de cajas de rezaga'
                    />
                  </div>
                </div>

                {isModoKilos && (
                  <div className='p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-xs space-y-2'>
                    <div className='text-blue-800 dark:text-blue-200'>
                      La rezaga usa el mismo tipo de carga seleccionado arriba:{" "}
                      <span className='font-semibold'>
                        {tipoCargaSeleccionada?.nombre ||
                          "Sin tipo seleccionado"}
                      </span>
                    </div>
                    {pesoRezagaPorCajaReal !== null && (
                      <div
                        className={`flex justify-between font-semibold ${
                          Math.abs(
                            pesoRezagaPorCajaReal - pesoReferenciaCaja,
                          ) <= 1
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        <span>Peso promedio rezaga por caja:</span>
                        <span>
                          {pesoRezagaPorCajaReal.toLocaleString("es-MX", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{" "}
                          kg
                          {Math.abs(
                            pesoRezagaPorCajaReal - pesoReferenciaCaja,
                          ) <= 1
                            ? " ✓"
                            : ` (est. ${pesoReferenciaCaja.toLocaleString(
                                "es-MX",
                                {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                },
                              )} kg)`}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor='ce-rezagaMotivo'
                    className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                  >
                    Motivo
                  </label>
                  <input
                    id='ce-rezagaMotivo'
                    type='text'
                    value={form.rezagaMotivo}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, rezagaMotivo: e.target.value }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                    placeholder='Motivo de la rezaga'
                    maxLength={500}
                  />
                </div>

                <div>
                  <label
                    htmlFor='ce-rezagaObs'
                    className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                  >
                    Observaciones
                  </label>
                  <textarea
                    id='ce-rezagaObs'
                    value={form.rezagaObservaciones}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        rezagaObservaciones: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                    rows={2}
                    maxLength={1000}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={
                saving ||
                excedePesoDisponible ||
                !conversionValida ||
                (permiteRezaga &&
                  incluirRezaga &&
                  (!form.rezagaKg || parseFloat(form.rezagaKg) <= 0))
              }
              className='px-4 py-2 text-sm text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving
                ? "Completando..."
                : permiteRezaga && incluirRezaga
                  ? `Completar con Rezaga`
                  : `Completar ${etapaLabel}`}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ───── Modal para mover a lavado (cajas o kilos según planta) ───── */
const MoverALavadoModal = ({ isOpen, onClose, recepcion, onConfirm }) => {
  const [cantidad, setCantidad] = useState("");
  const [saving, setSaving] = useState(false);

  // Resetear estado al abrir el modal (evita que datos del modal anterior persistan)
  useEffect(() => {
    if (isOpen) {
      setCantidad("");
      setSaving(false);
    }
  }, [isOpen]);

  const puedeModoKilos = !!recepcion?.puedeModoKilos;
  const disponible = Number(recepcion?.cantidadDisponible || 0);
  const disponibleKg = parseFloat(recepcion?.pesoBasculaDisponibleKg || 0);
  const pesoBascula = parseFloat(recepcion?.pesoBascula || 0);
  const pesoEstimadoCajaCampoKg =
    puedeModoKilos && disponible > 0 && disponibleKg > 0
      ? round2(disponibleKg / disponible)
      : 0;
  const cajasCapturadas = parseInt(cantidad, 10) || 0;
  const kgCalculadosModoKilos =
    puedeModoKilos && cajasCapturadas > 0 && pesoEstimadoCajaCampoKg > 0
      ? round2(cajasCapturadas * pesoEstimadoCajaCampoKg)
      : 0;
  const variedad = getVariedadNombre(recepcion);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (puedeModoKilos) {
        const cant = parseInt(cantidad, 10);
        if (!cant || cant <= 0 || cant > disponible) return;
        // Clamp kg a disponibleKg para evitar rechazo silencioso por redondeo
        const kg = Math.min(
          round2(cant * pesoEstimadoCajaCampoKg),
          disponibleKg,
        );
        if (!kg || kg <= 0) return;
        await onConfirm(recepcion.recepcionId, {
          cantidad: cant,
          cantidadKg: kg,
        });
      } else {
        const cant = parseInt(cantidad);
        if (!cant || cant <= 0 || cant > disponible) return;
        await onConfirm(recepcion.recepcionId, { cantidad: cant });
      }
      setCantidad("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !recepcion) return null;

  const submitDisabled = puedeModoKilos
    ? saving ||
      !cantidad ||
      parseInt(cantidad, 10) <= 0 ||
      parseInt(cantidad, 10) > disponible
    : saving ||
      !cantidad ||
      parseInt(cantidad) <= 0 ||
      parseInt(cantidad) > disponible;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-between'>
          <div>
            <h2 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Droplets className='w-5 h-5 text-blue-600' />
              Mover a Lavado
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-mono'>
              {recepcion.folio}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-5 space-y-4 overflow-y-auto flex-1'
        >
          <div className='p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm space-y-1'>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Productor:
              </span>
              <span className='text-gray-800 dark:text-white'>
                {recepcion.productor?.nombre}{" "}
                {recepcion.productor?.apellido || ""}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Variedad:
              </span>
              <span className='text-gray-800 dark:text-white'>{variedad}</span>
            </div>
            {puedeModoKilos ? (
              <>
                <div className='flex justify-between'>
                  <span className='text-gray-600 dark:text-gray-400'>
                    Peso báscula:
                  </span>
                  <span className='text-gray-800 dark:text-white'>
                    {pesoBascula.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    kg
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-600 dark:text-gray-400'>
                    Disponible:
                  </span>
                  <span className='font-bold text-blue-700 dark:text-blue-300'>
                    {disponibleKg.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    kg
                  </span>
                </div>
              </>
            ) : (
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>
                  Disponible:
                </span>
                <span className='font-bold text-blue-700 dark:text-blue-300'>
                  {disponible} uds
                </span>
              </div>
            )}
          </div>

          {puedeModoKilos && (
            <div className='flex items-start gap-2 p-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg'>
              <Thermometer className='w-4 h-4 text-amber-600 mt-0.5 shrink-0' />
              <p className='text-xs text-amber-800 dark:text-amber-300'>
                Esta planta usa hidrotérmico y la recepción tiene peso báscula.
                El proceso se controlará en kilos hasta producción.
              </p>
            </div>
          )}

          {puedeModoKilos ? (
            <div>
              <label
                htmlFor='cantidadLavadoCajas'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Cajas de campo a lavar *
              </label>
              <div className='flex items-center gap-2'>
                <input
                  id='cantidadLavadoCajas'
                  type='number'
                  min='1'
                  max={disponible}
                  step='1'
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  placeholder={`Máx: ${disponible}`}
                  required
                  autoFocus
                />
                <button
                  type='button'
                  onClick={() => setCantidad(String(disponible))}
                  className='px-3 py-2.5 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/40 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/60 whitespace-nowrap'
                >
                  Agregar todo
                </button>
              </div>
              <p className='mt-2 text-xs text-blue-700 dark:text-blue-300'>
                Peso a mover calculado:{" "}
                {kgCalculadosModoKilos.toLocaleString("es-MX", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                kg
              </p>
            </div>
          ) : (
            <div>
              <label
                htmlFor='cantidadLavado'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Cantidad a lavar *
              </label>
              <div className='flex items-center gap-2'>
                <input
                  id='cantidadLavado'
                  type='number'
                  min='1'
                  max={disponible}
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  placeholder={`Máx: ${disponible}`}
                  required
                  autoFocus
                />
                <button
                  type='button'
                  onClick={() => setCantidad(String(disponible))}
                  className='px-3 py-2.5 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/40 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/60 whitespace-nowrap'
                >
                  Agregar todo
                </button>
              </div>
            </div>
          )}

          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={submitDisabled}
              className='px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving ? "Moviendo..." : "Mover a Lavado"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ───── Modal Iniciar Hidrotérmico (con lote parcial en cajas) ───── */
const IniciarHidrotermicoModal = ({ isOpen, onClose, proceso, onConfirm }) => {
  const [cajasHidrotermico, setCajasHidrotermico] = useState("");
  const [saving, setSaving] = useState(false);

  const isModoKilos = !!proceso?.modoKilos;
  const kgDisponible = parseFloat(
    proceso?.pesoDisponibleKg ?? proceso?.pesoEntradaKg ?? 0,
  );
  const cajasDisponibles =
    parseInt(
      proceso?.cantidadDisponible ?? proceso?.cantidadEntrada ?? 0,
      10,
    ) || 0;
  const pesoUnitario = getPesoUnitarioKg({
    tipoCarga: proceso?.recepcion?.tipoCarga || proceso?.tipoCarga,
  });
  const pesoPromedioCaja =
    cajasDisponibles > 0 && kgDisponible > 0
      ? kgDisponible / cajasDisponibles
      : pesoUnitario > 0
        ? pesoUnitario
        : 0;
  const cajasMaximas =
    cajasDisponibles > 0
      ? cajasDisponibles
      : pesoPromedioCaja > 0 && kgDisponible > 0
        ? Math.max(1, Math.floor(kgDisponible / pesoPromedioCaja))
        : 0;
  const cajasNum = parseInt(cajasHidrotermico, 10);
  const kgNum =
    Number.isFinite(cajasNum) && cajasNum > 0 && pesoPromedioCaja > 0
      ? round2(cajasNum * pesoPromedioCaja)
      : null;
  const esLoteParcial =
    Number.isFinite(cajasNum) &&
    cajasNum > 0 &&
    (cajasMaximas > 0 ? cajasNum < cajasMaximas : kgNum < kgDisponible);
  const kgRestante =
    esLoteParcial && kgNum !== null
      ? Math.max(0, round2(kgDisponible - kgNum))
      : 0;

  const submitDisabled =
    saving ||
    !cajasHidrotermico ||
    !Number.isFinite(cajasNum) ||
    cajasNum <= 0 ||
    (cajasMaximas > 0 && cajasNum > cajasMaximas) ||
    kgNum === null ||
    kgNum <= 0 ||
    kgNum > kgDisponible;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitDisabled) return;
    setSaving(true);
    try {
      if (isModoKilos) {
        await onConfirm(proceso.id, {
          kgHidrotermico: kgNum,
          cajasHidrotermico: cajasNum,
        });
      } else {
        await onConfirm(proceso.id);
      }
      setCajasHidrotermico("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !proceso) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-red-50 to-orange-50 dark:from-gray-800 dark:to-gray-700 flex items-center justify-between'>
          <div>
            <h2 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Thermometer className='w-5 h-5 text-red-600' />
              Iniciar Hidrotérmico
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-mono'>
              {proceso.folioProceso}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-5 space-y-4 overflow-y-auto flex-1'
        >
          {/* Info */}
          <div className='p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-sm space-y-1'>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Productor:
              </span>
              <span className='text-gray-800 dark:text-white'>
                {proceso.productor?.nombre} {proceso.productor?.apellido || ""}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Tipo de carga:
              </span>
              <span className='text-gray-800 dark:text-white'>
                {proceso.tipoCarga?.nombre || "—"}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Kg disponibles:
              </span>
              <span className='font-bold text-orange-700 dark:text-orange-300'>
                {kgDisponible.toLocaleString("es-MX", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                kg
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>
                Cajas disponibles:
              </span>
              <span className='font-bold text-orange-700 dark:text-orange-300'>
                {cajasMaximas.toLocaleString("es-MX")} cajas
              </span>
            </div>
            {pesoPromedioCaja > 0 && (
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>
                  Peso promedio actual por caja:
                </span>
                <span className='text-gray-800 dark:text-white'>
                  {pesoPromedioCaja.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg/caja
                </span>
              </div>
            )}
          </div>

          {isModoKilos ? (
            <>
              <div>
                <label
                  htmlFor='ht-cajas'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Cajas a enviar a hidrotérmico *
                </label>
                <div className='flex items-center gap-2'>
                  <input
                    id='ht-cajas'
                    type='number'
                    min='1'
                    max={cajasMaximas > 0 ? cajasMaximas : undefined}
                    step='1'
                    value={cajasHidrotermico}
                    onChange={(e) => setCajasHidrotermico(e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-red-500'
                    placeholder={
                      cajasMaximas > 0
                        ? `Máx: ${cajasMaximas} cajas`
                        : "Captura las cajas"
                    }
                    required
                    autoFocus
                  />
                  <button
                    type='button'
                    onClick={() =>
                      cajasMaximas > 0 &&
                      setCajasHidrotermico(String(cajasMaximas))
                    }
                    disabled={cajasMaximas <= 0}
                    className='px-3 py-2 text-sm font-medium text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/40 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/60 whitespace-nowrap'
                  >
                    Todo
                  </button>
                </div>
              </div>

              {/* Kg auto-calculados */}
              {kgNum !== null && (
                <div className='flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg'>
                  <Scale className='w-4 h-4 text-blue-600 shrink-0' />
                  <div className='flex-1 text-sm'>
                    <span className='text-gray-600 dark:text-gray-400'>
                      Kg calculados a enviar:{" "}
                    </span>
                    <span className='font-bold text-blue-700 dark:text-blue-300'>
                      {kgNum.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </span>
                    <span className='text-gray-400 dark:text-gray-500 text-xs ml-1'>
                      ({cajasNum.toLocaleString("es-MX")} ×{" "}
                      {pesoPromedioCaja.toFixed(2)})
                    </span>
                  </div>
                </div>
              )}

              {/* Aviso lote parcial */}
              {esLoteParcial && Number.isFinite(kgRestante) && (
                <div className='flex items-start gap-2 p-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg'>
                  <AlertTriangle className='w-4 h-4 text-amber-600 mt-0.5 shrink-0' />
                  <p className='text-xs text-amber-800 dark:text-amber-300'>
                    Lote parcial: quedarán{" "}
                    <strong>
                      {kgRestante.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </strong>{" "}
                    pendientes en lavado para otro día.
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Se enviará el folio completo (
              {proceso.cantidadDisponible ?? proceso.cantidadEntrada} uds) a
              hidrotérmico.
            </p>
          )}

          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={isModoKilos ? submitDisabled : saving}
              className='px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving
                ? "Iniciando..."
                : esLoteParcial
                  ? "Iniciar lote parcial"
                  : "Iniciar hidrotérmico"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ───── Modal de edición de captura de lavado ───── */
const EditarCapturaLavadoModal = ({
  isOpen,
  onClose,
  proceso,
  tiposCarga,
  onSubmit,
}) => {
  const [form, setForm] = useState({
    pesoEntradaKg: "",
    cantidadEntrada: "",
    fechaLavado: "",
    tipoCargaId: "",
    rezagaKg: "",
    rezagaCajas: "",
    subtipoRezaga: "producto",
    rezagaMotivo: "",
    rezagaObservaciones: "",
  });
  const [saving, setSaving] = useState(false);

  const tipoCargaSeleccionada = useMemo(
    () =>
      tiposCarga.find((tc) => String(tc.id) === String(form.tipoCargaId)) ||
      null,
    [tiposCarga, form.tipoCargaId],
  );
  const pesoEstimadoTipoCarga = parseFloat(
    tipoCargaSeleccionada?.pesoEstimadoKg ||
      tipoCargaSeleccionada?.peso_estimado_kg ||
      0,
  );
  const pesoReferenciaCaja =
    pesoEstimadoTipoCarga > 0 ? pesoEstimadoTipoCarga : 18;
  const pesoEntradaNum = parseFloat(form.pesoEntradaKg) || 0;
  const cantidadEntradaNum = parseInt(form.cantidadEntrada, 10) || 0;
  const rezagaKgNum = parseFloat(form.rezagaKg) || 0;
  const rezagaCajasNum = parseInt(form.rezagaCajas, 10) || 0;
  const pesoPorCajaReal =
    pesoEntradaNum > 0 && cantidadEntradaNum > 0
      ? pesoEntradaNum / cantidadEntradaNum
      : null;
  const pesoRezagaPorCajaReal =
    rezagaKgNum > 0 && rezagaCajasNum > 0 ? rezagaKgNum / rezagaCajasNum : null;

  useEffect(() => {
    if (!isOpen || !proceso) {
      return;
    }

    const rezagaLavadoActual =
      proceso?.rezagaLavadoReal || getRezagaLavadoFromItem(proceso);

    const rezagaKgOperativa =
      Number(
        rezagaLavadoActual?.cantidadKg ?? rezagaLavadoActual?.cantidad_kg ?? 0,
      ) || 0;
    const rezagaCajasOperativa =
      Number(
        rezagaLavadoActual?.cantidadUnidadesPequenas ??
          rezagaLavadoActual?.cantidad_unidades_pequenas ??
          0,
      ) || 0;

    const rezagaKgInicial = rezagaKgOperativa > 0 ? rezagaKgOperativa : "";
    const rezagaCajasInicial =
      rezagaCajasOperativa > 0 ? rezagaCajasOperativa : "";
    const subtipoInicial =
      rezagaLavadoActual?.subtipoRezaga ??
      rezagaLavadoActual?.subtipo_rezaga ??
      "producto";
    const motivoInicial = rezagaLavadoActual?.motivo ?? "";
    const observacionesInicial = rezagaLavadoActual?.observaciones ?? "";

    setForm({
      pesoEntradaKg: String(proceso?.pesoEntradaKg ?? ""),
      cantidadEntrada: String(proceso?.cantidadEntrada ?? ""),
      fechaLavado: proceso?.fechaLavado || "",
      tipoCargaId:
        proceso?.tipoCargaId || proceso?.tipo_carga_id
          ? String(proceso?.tipoCargaId || proceso?.tipo_carga_id)
          : "",
      rezagaKg: String(rezagaKgInicial),
      rezagaCajas: String(rezagaCajasInicial),
      subtipoRezaga: String(subtipoInicial),
      rezagaMotivo: String(motivoInicial),
      rezagaObservaciones: String(observacionesInicial),
    });
  }, [isOpen, proceso]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const pesoNum = parseFloat(form.pesoEntradaKg);
    if (!Number.isFinite(pesoNum) || pesoNum <= 0) {
      return;
    }

    const payload = {
      pesoEntradaKg: pesoNum,
      cantidadEntrada: form.cantidadEntrada
        ? parseInt(form.cantidadEntrada, 10)
        : undefined,
      fechaLavado: form.fechaLavado || undefined,
      tipoCargaId: form.tipoCargaId ? parseInt(form.tipoCargaId, 10) : null,
      rezagaKg:
        form.rezagaKg === ""
          ? undefined
          : Math.max(parseFloat(form.rezagaKg) || 0, 0),
      rezagaUnidades:
        form.rezagaCajas === ""
          ? undefined
          : Math.max(parseInt(form.rezagaCajas, 10) || 0, 0),
      subtipoRezaga: form.subtipoRezaga || undefined,
      rezagaMotivo: form.rezagaMotivo || undefined,
      rezagaObservaciones: form.rezagaObservaciones || undefined,
    };

    setSaving(true);
    try {
      await onSubmit(proceso.id, payload);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !proceso) {
    return null;
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-between'>
          <div>
            <h2 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Pencil className='w-5 h-5 text-blue-600' />
              Editar Captura de Lavado
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5 font-mono'>
              {proceso.folioProceso}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            aria-label='Cerrar'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-5 space-y-4 overflow-y-auto flex-1'
        >
          <div className='p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 text-sm'>
            <div className='flex justify-between'>
              <span className='text-gray-600 dark:text-gray-400'>Folio:</span>
              <span className='font-mono text-gray-800 dark:text-white'>
                {proceso.folioProceso}
              </span>
            </div>
            <div className='flex justify-between mt-1'>
              <span className='text-gray-600 dark:text-gray-400'>Estado:</span>
              <span className='font-medium text-gray-800 dark:text-white capitalize'>
                {proceso.status || "-"}
              </span>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label
                htmlFor='editarPesoEntradaKg'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Peso entrada (kg) *
              </label>
              <input
                id='editarPesoEntradaKg'
                type='number'
                min='0.01'
                step='0.01'
                value={form.pesoEntradaKg}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    pesoEntradaKg: e.target.value,
                  }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                required
              />
            </div>

            <div>
              <label
                htmlFor='editarCantidadEntrada'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Cantidad entrada (cajas)
              </label>
              <input
                id='editarCantidadEntrada'
                type='number'
                min='1'
                step='1'
                value={form.cantidadEntrada}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    cantidadEntrada: e.target.value,
                  }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                placeholder='Opcional'
              />
            </div>

            <div>
              <label
                htmlFor='editarFechaLavado'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Fecha de lavado
              </label>
              <input
                id='editarFechaLavado'
                type='date'
                value={form.fechaLavado}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fechaLavado: e.target.value }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>

            <div>
              <label
                htmlFor='editarTipoCarga'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Tipo de carga (referencia para peso/caja)
              </label>
              <select
                id='editarTipoCarga'
                value={form.tipoCargaId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tipoCargaId: e.target.value }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>Sin cambio</option>
                {(tiposCarga || []).map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre} (
                    {parseFloat(
                      tipo.pesoEstimadoKg || tipo.peso_estimado_kg || 0,
                    ).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    kg est.)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-gray-800/60 text-xs space-y-1'>
            {pesoPorCajaReal !== null && (
              <div
                className={`flex justify-between font-semibold ${
                  Math.abs(pesoPorCajaReal - pesoReferenciaCaja) <= 1
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-amber-700 dark:text-amber-400"
                }`}
              >
                <span>Peso promedio por caja:</span>
                <span>
                  {pesoPorCajaReal.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg
                  {Math.abs(pesoPorCajaReal - pesoReferenciaCaja) <= 1
                    ? " ✓"
                    : ` (est. ${pesoReferenciaCaja.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} kg)`}
                </span>
              </div>
            )}
          </div>

          <div className='space-y-3 p-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20'>
            <h3 className='text-sm font-semibold text-amber-900 dark:text-amber-200'>
              Rezaga de lavado
            </h3>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label
                  htmlFor='editarRezagaKg'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Cantidad rezaga (kg)
                </label>
                <input
                  id='editarRezagaKg'
                  type='number'
                  min='0'
                  step='0.01'
                  value={form.rezagaKg}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, rezagaKg: e.target.value }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  placeholder='0.00'
                />
              </div>

              <div>
                <label
                  htmlFor='editarRezagaCajas'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Cajas rezaga (informativo)
                </label>
                <input
                  id='editarRezagaCajas'
                  type='number'
                  min='0'
                  step='1'
                  value={form.rezagaCajas}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      rezagaCajas: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                  placeholder='0'
                />
              </div>

              <div>
                <label
                  htmlFor='editarSubtipoRezaga'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Subtipo rezaga
                </label>
                <select
                  id='editarSubtipoRezaga'
                  value={form.subtipoRezaga}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      subtipoRezaga: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                >
                  <option value='producto'>Producto</option>
                  <option value='hoja'>Hoja</option>
                </select>
              </div>
            </div>

            {pesoRezagaPorCajaReal !== null && (
              <div
                className={`p-3 rounded-lg border text-xs ${
                  Math.abs(pesoRezagaPorCajaReal - pesoReferenciaCaja) <= 1
                    ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300"
                    : "border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300"
                }`}
              >
                Peso promedio rezaga por caja:{" "}
                <span className='font-semibold'>
                  {pesoRezagaPorCajaReal.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg
                </span>
                {Math.abs(pesoRezagaPorCajaReal - pesoReferenciaCaja) > 1 && (
                  <span>
                    {" "}
                    (est.{" "}
                    {pesoReferenciaCaja.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    kg)
                  </span>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor='editarRezagaMotivo'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Motivo
              </label>
              <input
                id='editarRezagaMotivo'
                type='text'
                value={form.rezagaMotivo}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, rezagaMotivo: e.target.value }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                placeholder='Motivo de la rezaga'
                maxLength={500}
              />
            </div>

            <div>
              <label
                htmlFor='editarRezagaObservaciones'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
              >
                Observaciones
              </label>
              <textarea
                id='editarRezagaObservaciones'
                value={form.rezagaObservaciones}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    rezagaObservaciones: e.target.value,
                  }))
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                rows={2}
                maxLength={1000}
              />
            </div>
          </div>

          <div className='pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ───── Tabla de folios por sección ───── */
const FolioRow = ({
  item,
  sectionKey,
  onAction,
  onRezaga,
  onDevolver,
  onDevolverALavado,
  onEditarCaptura,
  onResetear,
  canResetear,
  canCreate,
  canEdit,
  usaHidrotermico,
}) => {
  const productor = item.productor
    ? `${item.productor.nombre} ${item.productor.apellido || ""}`.trim()
    : "—";
  const variedad = getVariedadNombre(item);
  const lote = item.lote
    ? `${item.lote.nombre || ""} ${item.lote.numeroLote || ""}`.trim()
    : "—";
  const loteEmpaque = getLoteEmpaque(item);
  const tipoCarga = item.tipoCarga?.nombre || "—";
  // En "pendientes" el flag es puedeModoKilos (recepción candidata).
  // En el resto del pipeline el flag es modoKilos (proceso ya creado).
  const isModoKilos =
    sectionKey === "pendientes" ? !!item.puedeModoKilos : !!item.modoKilos;
  const tipoCargaReferencia =
    sectionKey === "pendientes"
      ? item?.tipoCarga
      : item?.recepcion?.tipoCarga || item?.tipoCarga;
  const peso =
    sectionKey === "pendientes"
      ? isModoKilos
        ? item.pesoBasculaDisponibleKg
        : item.pesoDisponibleKg
      : (item.pesoDisponibleKg ?? item.pesoEntradaKg);
  const pesoUnitarioKg = getPesoUnitarioKg({ tipoCarga: tipoCargaReferencia });
  const cantidadDisponibleBruta = Number(item?.cantidadDisponible ?? 0);
  const cantidad =
    sectionKey === "pendientes"
      ? cantidadDisponibleBruta > 0
        ? cantidadDisponibleBruta
        : item.pesoBasculaDisponibleKg && pesoUnitarioKg > 0
          ? Math.max(
              0,
              Math.round(item.pesoBasculaDisponibleKg / pesoUnitarioKg),
            )
          : null
      : (item.cantidadDisponible ?? item.cantidadEntrada);
  const pesoNumerico = parseFloat(peso || 0);
  const cajasBaseEstimacion = (() => {
    if (cantidad !== null && cantidad !== undefined && Number(cantidad) > 0) {
      return Number(cantidad);
    }

    const cantidadRecepcion = parseFloat(
      item?.cantidadRecibida ?? item?.recepcion?.cantidadRecibida ?? 0,
    );

    return Number.isFinite(cantidadRecepcion) && cantidadRecepcion > 0
      ? cantidadRecepcion
      : null;
  })();
  const pesoCajaActualKg =
    Number.isFinite(pesoNumerico) && pesoNumerico > 0 && cajasBaseEstimacion
      ? pesoNumerico / cajasBaseEstimacion
      : null;
  const folio =
    sectionKey === "pendientes" ? item.folio : item.folioProceso || "—";

  return (
    <tr className='hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'>
      <td className='px-4 py-3 font-mono text-sm font-medium text-violet-600 dark:text-violet-400'>
        <div>
          <div>{folio}</div>
          {sectionKey === "listoProduccion" && item.registrosAgrupados > 1 && (
            <div className='text-[11px] font-normal text-emerald-600 dark:text-emerald-400'>
              {item.registrosAgrupados} registros agrupados
            </div>
          )}
        </div>
      </td>
      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
        {productor}
      </td>
      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
        {variedad}
      </td>
      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
        {lote}
      </td>
      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
        {loteEmpaque}
      </td>
      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
        {tipoCarga}
      </td>
      <td className='px-4 py-3 text-sm text-right font-medium text-gray-900 dark:text-white'>
        {cantidad === null || cantidad === undefined ? (
          <span className='text-gray-400 dark:text-gray-500'>—</span>
        ) : (
          cantidad || 0
        )}
      </td>
      <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
        {pesoCajaActualKg !== null
          ? pesoCajaActualKg.toLocaleString("es-MX", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : "—"}
      </td>
      <td className='px-4 py-3 text-sm text-right text-gray-600 dark:text-gray-400'>
        {peso ? (
          <span
            className={
              isModoKilos
                ? "font-semibold text-gray-900 dark:text-white"
                : undefined
            }
          >
            {parseFloat(peso).toLocaleString("es-MX", {
              minimumFractionDigits: 1,
            })}
            {isModoKilos && (
              <span className='ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 align-middle'>
                kg
              </span>
            )}
          </span>
        ) : (
          "—"
        )}
      </td>
      <td className='px-4 py-3 text-right'>
        <div className='flex items-center justify-end gap-1'>
          {sectionKey !== "pendientes" && canEdit && (
            <button
              onClick={() => onEditarCaptura(item)}
              className='p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30'
              title='Editar captura de lavado'
              aria-label='Editar captura de lavado'
            >
              <Pencil className='w-4 h-4' />
            </button>
          )}

          {sectionKey !== "pendientes" && canResetear && (
            <button
              onClick={() => onResetear(item)}
              className='p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30'
              title='Reiniciar recorrido a pendiente de lavar'
              aria-label='Reiniciar recorrido a pendiente de lavar'
            >
              <Undo2 className='w-4 h-4' />
            </button>
          )}

          {sectionKey === "pendientes" && canCreate && (
            <button
              onClick={() => onAction(item)}
              className='p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30'
              title='Mover a lavado'
              aria-label='Mover a lavado'
            >
              <ArrowRight className='w-4 h-4' />
            </button>
          )}

          {sectionKey === "lavando" && canEdit && (
            <>
              <button
                onClick={() => onRezaga(item)}
                className='p-1.5 rounded-lg text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900/30'
                title='Registrar rezaga'
                aria-label='Registrar rezaga'
              >
                <Trash2 className='w-4 h-4' />
              </button>
              <button
                onClick={() => onAction(item)}
                className='p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30'
                title='Completar lavado'
                aria-label='Completar lavado'
              >
                <CheckCircle2 className='w-4 h-4' />
              </button>
              <button
                onClick={() => onDevolver(item)}
                className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                title='Devolver a piso'
                aria-label='Devolver a piso'
              >
                <Undo2 className='w-4 h-4' />
              </button>
            </>
          )}

          {sectionKey === "lavado" && usaHidrotermico && canEdit && (
            <>
              <button
                onClick={() => onDevolverALavado(item)}
                className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                title='Devolver a lavando'
                aria-label='Devolver a lavando'
              >
                <Undo2 className='w-4 h-4' />
              </button>
              <button
                onClick={() => onAction(item)}
                className='p-1.5 rounded-lg text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30'
                title='Iniciar hidrotérmico'
                aria-label='Iniciar hidrotérmico'
              >
                <Thermometer className='w-4 h-4' />
              </button>
            </>
          )}

          {sectionKey === "hidrotermico" && canEdit && (
            <>
              <button
                onClick={() => onDevolverALavado(item)}
                className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                title='Devolver a esperando hidrotérmico'
                aria-label='Devolver a esperando hidrotérmico'
              >
                <Undo2 className='w-4 h-4' />
              </button>
              <button
                onClick={() => onAction(item)}
                className='p-1.5 rounded-lg text-cyan-600 hover:bg-cyan-100 dark:hover:bg-cyan-900/30'
                title='Completar hidrotérmico'
                aria-label='Completar hidrotérmico'
              >
                <CheckCircle2 className='w-4 h-4' />
              </button>
            </>
          )}

          {sectionKey === "enfriando" && canEdit && (
            <button
              onClick={() => onAction(item)}
              className='p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30'
              title='Marcar como enfriado'
              aria-label='Marcar como enfriado'
            >
              <CheckCircle2 className='w-4 h-4' />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

/* ───── Vista principal ───── */
const LavadoEmpaqueView = () => {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { submodule, hasSubmodulePermission } = useWorkspace();
  const { canView, canCreate, canEdit } = useCrudPermissions({ strict: true });
  const { confirm } = useConfirm();
  const alert = useAlert();

  const temporadaId = temporadaActiva?.id;
  const cultivoId = temporadaActiva?.cultivoId || temporadaActiva?.cultivo?.id;
  const entityId = empaqueActivo?.id;
  const canViewHistoricoLavado = submodule?.id
    ? hasSubmodulePermission(submodule.id, "ver_historico_lavado")
    : false;

  const {
    pendientes,
    historico,
    pipeline,
    usaHidrotermico,
    loading,
    fetchAll,
    moverALavado,
    completarLavado,
    iniciarHidrotermico,
    completarHidrotermico,
    completarEnfriamiento,
    registrarRezaga,
    actualizarCaptura,
    devolverAPiso,
    devolverALavado,
    resetearFolio,
  } = useLavadoEmpaque(temporadaId, entityId, canViewHistoricoLavado);
  const { tiposCarga } = useTiposCargaOA(cultivoId);

  const [expanded, setExpanded] = useState({
    pendientes: true,
    lavando: true,
    lavado: true,
    hidrotermico: true,
    enfriando: true,
    listoProduccion: true,
  });

  const [moverModal, setMoverModal] = useState({ open: false, item: null });
  const [rezagaModal, setRezagaModal] = useState({ open: false, item: null });
  const [completarModal, setCompletarModal] = useState({
    open: false,
    item: null,
    etapa: null,
  });
  const [hidrotermicoModal, setHidrotermicoModal] = useState({
    open: false,
    item: null,
  });
  const [editarCapturaModal, setEditarCapturaModal] = useState({
    open: false,
    item: null,
  });
  const [historicoSearch, setHistoricoSearch] = useState("");

  const canResetearRecorrido = submodule?.id
    ? hasSubmodulePermission(submodule.id, "reiniciar_recorrido")
    : false;

  const toggleSection = useCallback(
    (key) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] })),
    [],
  );

  const listoProduccionConsolidado = useMemo(
    () => consolidarFoliosListoProduccion(pipeline.listoProduccion || []),
    [pipeline.listoProduccion],
  );

  const historicoConRezaga = useMemo(() => {
    const rows = Array.isArray(historico) ? historico : [];

    return rows.map((item) => ({
      ...item,
      rezagaLavadoReal: getRezagaLavadoFromItem(item) || null,
    }));
  }, [historico]);

  const historicoFiltrado = useMemo(() => {
    const term = String(historicoSearch || "")
      .trim()
      .toLowerCase();
    const rows = historicoConRezaga;

    if (!term) return rows;

    return rows.filter((item) => {
      const productor = item?.productor
        ? `${item.productor.nombre || ""} ${item.productor.apellido || ""}`.trim()
        : "";
      const variedad = getVariedadNombre(item);
      const lote = item?.lote
        ? `${item.lote.nombre || ""} ${item.lote.numeroLote || item.lote.numero_lote || ""}`.trim()
        : "";

      const haystack = [
        item?.folioProceso,
        item?.folio_proceso,
        item?.status,
        productor,
        variedad,
        lote,
      ]
        .map((v) => String(v || "").toLowerCase())
        .join(" ");

      return haystack.includes(term);
    });
  }, [historicoConRezaga, historicoSearch]);

  const getItems = useCallback(
    (key) => {
      if (key === "pendientes") return pendientes;
      if (key === "listoProduccion") return listoProduccionConsolidado;
      return pipeline[key] || [];
    },
    [pendientes, pipeline, listoProduccionConsolidado],
  );

  /* ─── Handlers ─── */
  const handlePendienteAction = useCallback(
    (item) => {
      if (!canCreate) {
        alert.error("No tienes permiso para crear en este submódulo");
        return;
      }
      setMoverModal({ open: true, item });
    },
    [canCreate, alert],
  );

  const handleMoverConfirm = useCallback(
    async (recepcionId, payload) => {
      if (!canCreate) {
        alert.error("No tienes permiso para crear en este submódulo");
        return;
      }
      try {
        const res = await moverALavado(recepcionId, payload);
        alert.success(res.message || "Folio movido a lavado");
      } catch (err) {
        alert.error(err.message || "Error al mover a lavado");
      }
    },
    [canCreate, moverALavado, alert],
  );

  const handleLavandoAction = useCallback(
    (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      setCompletarModal({ open: true, item, etapa: "lavado" });
    },
    [canEdit, alert],
  );

  const handleLavadoAction = useCallback(
    (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      setHidrotermicoModal({ open: true, item });
    },
    [canEdit, alert],
  );

  const handleHidrotermicoAction = useCallback(
    (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      setCompletarModal({ open: true, item, etapa: "hidrotermico" });
    },
    [canEdit, alert],
  );

  const handleHidrotermicoConfirm = useCallback(
    async (id, payload) => {
      try {
        const res = await iniciarHidrotermico(id, payload);
        alert.success(res.message || "Hidrotérmico iniciado");
      } catch (err) {
        alert.error(err.message || "Error al iniciar hidrotérmico");
        throw err;
      }
    },
    [iniciarHidrotermico, alert],
  );

  const handleEnfriandoAction = useCallback(
    async (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      const ok = await confirm({
        title: "Completar Enfriamiento",
        message: `¿Marcar como enfriado ${item.folioProceso}?`,
        confirmText: "Sí, marcar",
        type: "info",
      });
      if (!ok) return;
      try {
        const res = await completarEnfriamiento(item.id);
        alert.success(res.message || "Enfriamiento completado");
      } catch (err) {
        alert.error(err.message || "Error al completar enfriamiento");
      }
    },
    [canEdit, completarEnfriamiento, confirm, alert],
  );

  const handleDevolver = useCallback(
    async (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      const ok = await confirm({
        title: "Devolver a Piso",
        message: `¿Devolver folio ${item.folioProceso} a piso?`,
        confirmText: "Sí, devolver",
        type: "warning",
      });
      if (!ok) return;
      try {
        const res = await devolverAPiso(item.id);
        alert.success(res.message || "Devuelto a piso");
      } catch (err) {
        alert.error(err.message || "Error al devolver a piso");
      }
    },
    [canEdit, devolverAPiso, confirm, alert],
  );

  const handleDevolverALavado = useCallback(
    async (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      const devolverALavando = item?.status === "lavado";
      const ok = await confirm({
        title: devolverALavando
          ? "Devolver a Lavando"
          : "Devolver a Esperando Hidrotérmico",
        message: devolverALavando
          ? `¿Devolver folio ${item.folioProceso} a lavando? Se restaurarán los datos previos del pendiente de lavado.`
          : `¿Devolver folio ${item.folioProceso} a lavado (esperando hidrotérmico)?`,
        confirmText: "Sí, devolver",
        type: "warning",
      });
      if (!ok) return;
      try {
        const res = await devolverALavado(item.id);
        alert.success(
          res.message ||
            (devolverALavando
              ? "Devuelto a lavando"
              : "Devuelto a esperando hidrotérmico"),
        );
      } catch (err) {
        alert.error(
          err.message ||
            (devolverALavando
              ? "Error al devolver a lavando"
              : "Error al devolver a esperando hidrotérmico"),
        );
      }
    },
    [canEdit, devolverALavado, confirm, alert],
  );

  const handleResetearFolio = useCallback(
    async (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      const ok = await confirm({
        title: "Reiniciar Recorrido",
        message: `¿Reiniciar recorrido del folio ${item.folioProceso} y regresarlo a pendientes de lavar? Se eliminará su avance actual en lavado/hidrotérmico.`,
        confirmText: "Sí, reiniciar",
        type: "warning",
      });
      if (!ok) return;

      try {
        const res = await resetearFolio(item.id);
        alert.success(
          res.message ||
            "Recorrido reiniciado y folio regresado a pendientes de lavar",
        );
      } catch (err) {
        alert.error(err.message || "Error al reiniciar recorrido");
      }
    },
    [canEdit, resetearFolio, confirm, alert],
  );

  const handleRezaga = useCallback(
    (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      setRezagaModal({ open: true, item });
    },
    [canEdit, alert],
  );

  const handleEditarCaptura = useCallback(
    (item) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }

      const enrichedItem =
        historicoConRezaga.find(
          (row) => Number(row?.id || 0) === Number(item?.id || 0),
        ) ||
        historicoConRezaga.find(
          (row) =>
            String(row?.folioProceso || row?.folio_proceso || "")
              .trim()
              .toUpperCase() ===
            String(item?.folioProceso || item?.folio_proceso || "")
              .trim()
              .toUpperCase(),
        ) ||
        item;

      setEditarCapturaModal({ open: true, item: enrichedItem });
    },
    [canEdit, alert, historicoConRezaga],
  );

  const handleGuardarCaptura = useCallback(
    async (procesoId, payload) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      try {
        const res = await actualizarCaptura(procesoId, payload);
        alert.success(res.message || "Captura de lavado actualizada");
      } catch (err) {
        alert.error(err.message || "Error al actualizar captura de lavado");
        throw err;
      }
    },
    [canEdit, actualizarCaptura, alert],
  );

  const handleRezagaSubmit = useCallback(
    async (procesoId, data) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      try {
        const res = await registrarRezaga(procesoId, data);
        alert.success(res.message || "Rezaga registrada");
      } catch (err) {
        alert.error(err.message || "Error al registrar rezaga");
      }
    },
    [canEdit, registrarRezaga, alert],
  );

  const handleCompletarSubmit = useCallback(
    async (procesoId, rezagaData) => {
      if (!canEdit) {
        alert.error("No tienes permiso para editar en este submódulo");
        return;
      }
      const { etapa } = completarModal;
      try {
        const fn = etapa === "lavado" ? completarLavado : completarHidrotermico;
        const res = await fn(procesoId, rezagaData);
        alert.success(
          res.message ||
            `${etapa === "lavado" ? "Lavado" : "Hidrotérmico"} completado`,
        );
      } catch (err) {
        alert.error(err.message || "Error al completar etapa");
      }
    },
    [canEdit, completarModal, completarLavado, completarHidrotermico, alert],
  );

  const actionHandlers = {
    pendientes: handlePendienteAction,
    lavando: handleLavandoAction,
    lavado: handleLavadoAction,
    hidrotermico: handleHidrotermicoAction,
    enfriando: handleEnfriandoAction,
    listoProduccion: null,
  };

  const handleExportExcel = useCallback(() => {
    const sectionRows = [];
    SECTIONS.filter((s) => !s.requiresHT || usaHidrotermico).forEach(
      (section) => {
        const items = getItems(section.key);
        items.forEach((item) => {
          sectionRows.push({
            Etapa: section.label,
            Folio: item.folioProceso || item.folio || "",
            Productor:
              `${item.productor?.nombre || ""} ${item.productor?.apellido || ""}`.trim(),
            Lote: item.lote?.nombre || item.lote?.numeroLote || "",
            Variedad:
              item.etapa?.variedad?.nombre ||
              item.recepcion?.variedad?.nombre ||
              item.recepcion?.salidaCampo?.variedad?.nombre ||
              "",
            "Tipo Carga":
              item.tipoCarga?.nombre || item.recepcion?.tipoCarga?.nombre || "",
            Cantidad: Number(
              item.cantidadDisponible ?? item.cantidadEntrada ?? 0,
            ),
            "Peso Disponible (kg)": Number(item.pesoDisponibleKg || 0),
            "Rezaga Lavado (kg)": Number(item.rezagaLavadoKg || 0),
            Estado: item.status || "",
          });
        });
      },
    );

    const ok = exportRowsToExcel({
      rows: sectionRows,
      fileName: `lavado_empaque_${new Date().toISOString().split("T")[0]}.xlsx`,
      sheetName: "Lavado",
      emptyMessage: "No hay datos en lavado para exportar",
      alert,
    });

    if (ok) alert.success("Lavado exportado a Excel");
  }, [usaHidrotermico, getItems, alert]);

  /* ─── Guards ─── */
  if (!temporadaId || !entityId) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <div className='flex items-center justify-center h-64'>
          <div className='text-center space-y-3'>
            <AlertTriangle className='w-12 h-12 text-amber-400 mx-auto' />
            <p className='text-gray-500 dark:text-gray-400'>
              Selecciona una temporada y planta para ver el módulo de lavado
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!canView) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <AlertTriangle className='w-12 h-12 mx-auto mb-4 text-amber-500 opacity-80' />
          <h2 className='text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2'>
            Sin permiso de visualización
          </h2>
          <p className='text-gray-500 dark:text-gray-400'>
            No tienes permiso para ver este submódulo.
          </p>
        </Card>
      </div>
    );
  }

  if (loading && pendientes.length === 0) return <LoadingScreen />;

  /* ─── Totales rápidos ─── */
  const totals = {
    pendientes: pendientes.length,
    lavando: (pipeline.lavando || []).length,
    lavado: (pipeline.lavado || []).length,
    hidrotermico: (pipeline.hidrotermico || []).length,
    enfriando: (pipeline.enfriando || []).length,
    listoProduccion: listoProduccionConsolidado.length,
    historico: canViewHistoricoLavado ? historicoFiltrado.length : 0,
  };

  const totalPipeline =
    totals.lavando +
    totals.lavado +
    totals.hidrotermico +
    totals.enfriando +
    totals.listoProduccion;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <Droplets className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>
              Lavado
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {totalPipeline} en pipeline · {totals.pendientes} pendientes
              {canViewHistoricoLavado
                ? ` · ${totals.historico} en histórico`
                : ""}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={handleExportExcel}
            disabled={totalPipeline + totals.pendientes === 0}
            className='px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-700 dark:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2'
          >
            <Download className='w-4 h-4' /> Exportar Excel
          </button>
          <button
            onClick={fetchAll}
            disabled={loading}
            className='px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50'
          >
            {loading ? "Cargando..." : "Actualizar"}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3'>
        {SECTIONS.filter((s) => !s.requiresHT || usaHidrotermico).map((s) => {
          const Icon = s.icon;
          const count = totals[s.key] || 0;
          return (
            <div
              key={s.key}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-3 flex items-center gap-3'
            >
              <div className={`p-2 rounded-lg ${s.bgHeader}`}>
                <Icon className={`w-4 h-4 ${s.iconColor}`} />
              </div>
              <div>
                <p className='text-xl font-bold text-gray-800 dark:text-white'>
                  {count}
                </p>
                <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                  {s.label.split("—")[0].trim()}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pipeline Sections */}
      {SECTIONS.filter((s) => !s.requiresHT || usaHidrotermico).map(
        (section) => {
          const items = getItems(section.key);
          const Icon = section.icon;
          const isExpanded = expanded[section.key];

          return (
            <Card key={section.key} className='overflow-hidden'>
              <button
                onClick={() => toggleSection(section.key)}
                className={`w-full flex items-center justify-between p-4 ${section.bgHeader} ${section.hoverHeader} transition-colors`}
              >
                <div className='flex items-center gap-3'>
                  <Icon className={`w-5 h-5 ${section.iconColor}`} />
                  <h2
                    className={`text-lg font-bold text-${section.color}-800 dark:text-${section.color}-300`}
                  >
                    {section.label}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 ${section.badgeBg} ${section.badgeText} rounded-full text-sm font-medium`}
                  >
                    {items.length}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronDown className={`w-5 h-5 ${section.iconColor}`} />
                ) : (
                  <ChevronRight className={`w-5 h-5 ${section.iconColor}`} />
                )}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className='overflow-hidden'
                  >
                    {items.length === 0 ? (
                      <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
                        Sin folios en esta etapa
                      </div>
                    ) : (
                      <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                          <thead>
                            <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                                Folio
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                                Productor
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                                Variedad
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                                Lote
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                                Lote Empaque
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                                Tipo Carga
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                                Cantidad
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                                Peso x caja (kg)
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                                Peso (kg)
                              </th>
                              <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                            {items.map((item) => (
                              <FolioRow
                                key={
                                  item.id ||
                                  item.recepcionId ||
                                  item.recepcion_id
                                }
                                item={item}
                                sectionKey={section.key}
                                onAction={actionHandlers[section.key]}
                                onRezaga={handleRezaga}
                                onDevolver={handleDevolver}
                                onDevolverALavado={handleDevolverALavado}
                                onEditarCaptura={handleEditarCaptura}
                                onResetear={handleResetearFolio}
                                canResetear={canResetearRecorrido}
                                canCreate={canCreate}
                                canEdit={canEdit}
                                usaHidrotermico={usaHidrotermico}
                              />
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        },
      )}

      {/* Histórico de temporada */}
      {canViewHistoricoLavado && (
        <Card className='overflow-hidden'>
          <div className='p-4 border-b border-gray-200 dark:border-gray-700 bg-violet-50 dark:bg-violet-900/20'>
            <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
              <div>
                <h2 className='text-lg font-bold text-violet-800 dark:text-violet-300'>
                  Histórico de Lavado (Temporada)
                </h2>
                <p className='text-sm text-violet-700/80 dark:text-violet-300/80'>
                  Folios con fecha de lavado para consulta y corrección
                  histórica. Cantidad entrada = cajas capturadas originalmente
                  en lavado.
                </p>
              </div>
              <div className='relative w-full md:w-80'>
                <Search className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400' />
                <input
                  value={historicoSearch}
                  onChange={(e) => setHistoricoSearch(e.target.value)}
                  placeholder='Buscar folio, productor, variedad, lote o estado'
                  className='w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-violet-200 dark:border-violet-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-violet-500'
                />
              </div>
            </div>
          </div>

          {historicoFiltrado.length === 0 ? (
            <div className='p-8 text-center text-gray-500 dark:text-gray-400'>
              Sin registros históricos para los filtros seleccionados.
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                      Folio
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                      Fecha lavado
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                      Estado
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                      Productor
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                      Variedad
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                      Cant. entrada
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                      Peso entrada (kg)
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                      Rezaga lavado (kg)
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                      Subtipo rezaga
                    </th>
                    <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {historicoFiltrado.map((item) => {
                    const productor = item?.productor
                      ? `${item.productor.nombre || ""} ${item.productor.apellido || ""}`.trim()
                      : "—";
                    const cantidadEntrada = Number(
                      item?.cantidadEntrada ?? item?.cantidad_entrada ?? 0,
                    );
                    const peso = Number(item?.pesoEntradaKg ?? 0);
                    const rezagaLavado = getRezagaLavadoDisplay(item);
                    const rezagaKg = Number(
                      rezagaLavado?.cantidadKg ??
                        rezagaLavado?.cantidad_kg ??
                        0,
                    );
                    const rezagaSubtipo =
                      rezagaLavado?.subtipoRezaga ||
                      rezagaLavado?.subtipo_rezaga ||
                      "—";

                    return (
                      <tr
                        key={`historico-${item.id}`}
                        className='hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                      >
                        <td className='px-4 py-3 font-mono text-sm font-medium text-violet-600 dark:text-violet-400'>
                          {item?.folioProceso || item?.folio_proceso || "—"}
                        </td>
                        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                          {item?.fechaLavado || item?.fecha_lavado
                            ? new Date(
                                (
                                  item?.fechaLavado || item?.fecha_lavado
                                ).includes("T")
                                  ? item?.fechaLavado || item?.fecha_lavado
                                  : `${item?.fechaLavado || item?.fecha_lavado}T00:00:00`,
                              ).toLocaleDateString("es-MX")
                            : "—"}
                        </td>
                        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300 capitalize'>
                          {item?.status || "—"}
                        </td>
                        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                          {productor}
                        </td>
                        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                          {getVariedadNombre(item)}
                        </td>
                        <td className='px-4 py-3 text-sm text-right font-medium text-gray-900 dark:text-white'>
                          {cantidadEntrada.toLocaleString("es-MX")}
                        </td>
                        <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                          {peso.toLocaleString("es-MX", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className='px-4 py-3 text-sm text-right text-amber-700 dark:text-amber-300 font-medium'>
                          {rezagaKg > 0
                            ? rezagaKg.toLocaleString("es-MX", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : "—"}
                        </td>
                        <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300 capitalize'>
                          {rezagaSubtipo}
                        </td>
                        <td className='px-4 py-3 text-right'>
                          <div className='flex items-center justify-end gap-1'>
                            {canEdit && (
                              <button
                                onClick={() => handleEditarCaptura(item)}
                                className='p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                                title='Editar captura de lavado'
                                aria-label='Editar captura de lavado'
                              >
                                <Pencil className='w-4 h-4' />
                              </button>
                            )}
                            {canEdit && canResetearRecorrido && (
                              <button
                                onClick={() => handleResetearFolio(item)}
                                className='p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30'
                                title='Reiniciar recorrido del folio'
                                aria-label='Reiniciar recorrido del folio'
                              >
                                <Undo2 className='w-4 h-4' />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Modals */}
      <MoverALavadoModal
        isOpen={moverModal.open}
        onClose={() => setMoverModal({ open: false, item: null })}
        recepcion={moverModal.item}
        onConfirm={handleMoverConfirm}
      />

      <RezagaModal
        isOpen={rezagaModal.open}
        onClose={() => setRezagaModal({ open: false, item: null })}
        proceso={rezagaModal.item}
        onSubmit={handleRezagaSubmit}
      />

      <CompletarEtapaModal
        isOpen={completarModal.open}
        onClose={() =>
          setCompletarModal({ open: false, item: null, etapa: null })
        }
        proceso={completarModal.item}
        etapa={completarModal.etapa}
        onSubmit={handleCompletarSubmit}
        tiposCarga={tiposCarga}
      />

      <IniciarHidrotermicoModal
        isOpen={hidrotermicoModal.open}
        onClose={() => setHidrotermicoModal({ open: false, item: null })}
        proceso={hidrotermicoModal.item}
        onConfirm={handleHidrotermicoConfirm}
      />

      <EditarCapturaLavadoModal
        isOpen={editarCapturaModal.open}
        onClose={() => setEditarCapturaModal({ open: false, item: null })}
        proceso={editarCapturaModal.item}
        tiposCarga={tiposCarga}
        onSubmit={handleGuardarCaptura}
      />
    </motion.div>
  );
};

export default LavadoEmpaqueView;

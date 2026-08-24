import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit,
  Trash2,
  ShoppingCart,
  Search,
  X,
  Calendar,
  ChevronDown,
  ChevronRight,
  Scale,
  Link,
  Unlink,
  Printer,
  TrendingDown,
  Download,
  CheckCircle2,
  AlertTriangle,
  CircleSlash,
  ShieldCheck,
  Camera,
  FileText,
} from "lucide-react";
import { NotaSalidaRezagaModal } from "./NotaSalidaRezaga";
import { useSalidaRezagaEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useCrudPermissions } from "../../../../../hooks/workspace/useCrudPermissions";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const statusConfig = {
  pendiente: {
    label: "Pendiente",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  pagada: {
    label: "Completada",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  cancelada: {
    label: "Cancelada",
    bg: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
};

const reviewStatusConfig = {
  sin_revisar: {
    label: "Sin revisar",
    badge:
      "border border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-300",
    icon: CircleSlash,
  },
  ok: {
    label: "Todo bien",
    badge: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    icon: CheckCircle2,
  },
  con_diferencias: {
    label: "Con diferencias",
    badge: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    icon: AlertTriangle,
  },
};

const tipoSalidaConfig = {
  venta: {
    label: "Venta",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  regalia: {
    label: "Regalía",
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  },
  desecho: {
    label: "Desecho",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300",
  },
};

const toSafe = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const getReviewStatus = (item) => {
  if (item?.revisionEstado) return item.revisionEstado;

  const kilos = item?.revisionKilosOk;
  const importe = item?.revisionImporteOk;

  if (
    kilos === null ||
    kilos === undefined ||
    importe === null ||
    importe === undefined
  ) {
    return "sin_revisar";
  }

  return kilos && importe ? "ok" : "con_diferencias";
};

const KG_POR_CAJA = 18;

const groupKeyFrom = (item) => {
  const p = item?.productorId || item?.productor || "sin-productor";
  const l = item?.loteId || item?.lote || "sin-lote";
  const t = item?.tipo || item?.tipoRezaga || "sin-tipo";
  const lp =
    item?.loteProductoTerminado ||
    item?.lote_producto_terminado ||
    "sin-lote-empaque";
  return `${p}__${l}__${t}__${lp}`;
};

const cajasDesdeKg = (kg) => Math.ceil(toSafe(kg) / KG_POR_CAJA) || 0;

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
};

const formatSummaryDate = (value) => {
  if (!value) return "-";
  const source = String(value);
  const date = new Date(source.includes("T") ? source : `${source}T00:00:00`);
  if (Number.isNaN(date.getTime())) return source;
  return date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const formatSummaryDateTime = (value) => {
  if (!value) return "-";
  const source = String(value);
  const date = new Date(
    source.includes("T") ? source : source.replace(" ", "T"),
  );
  if (Number.isNaN(date.getTime())) return source;
  return date.toLocaleString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const baseForm = (entityId) => ({
  entityId: entityId || "",
  tipoSalida: "regalia",
  fechaVenta: todayISO(),
  totalPesoKg: "",
  comprador: "",
  precioKg: "",
  autorizadoPor: "",
  solicitadoPor: "",
  chofer: "",
  placa: "",
  status: "pendiente",
  observaciones: "",
});

const SalidaFormModal = ({
  isOpen,
  onClose,
  salida,
  onSave,
  empaqueActivo,
  rezagaPendienteKg,
  rezagaPendienteCount,
  rezagaPendienteItems,
}) => {
  const isEditing = Boolean(salida);
  const [form, setForm] = useState(baseForm(empaqueActivo?.id));
  const [rezagaSearch, setRezagaSearch] = useState("");
  const [detalles, setDetalles] = useState([]);
  const [groupKgDraft, setGroupKgDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const formId = "salida-rezaga-form";

  useEffect(() => {
    if (salida) {
      setForm({
        entityId: salida.entityId || empaqueActivo?.id || "",
        tipoSalida: salida.tipoSalida || "regalia",
        fechaVenta: salida.fechaVenta
          ? String(salida.fechaVenta).split("T")[0]
          : "",
        totalPesoKg: salida.totalPesoKg || "",
        comprador: salida.comprador || "",
        precioKg: salida.precioKg || "",
        autorizadoPor: salida.autorizadoPor || "",
        solicitadoPor: salida.solicitadoPor || "",
        chofer: salida.chofer || "",
        placa: salida.placa || "",
        status: salida.status || "pendiente",
        observaciones: salida.observaciones || "",
      });
      setDetalles(
        (salida.detalles || []).map((d) => ({
          rezagaId: d.rezagaId,
          folioSalidaCampo:
            d.rezaga?.proceso?.recepcion?.salidaCampo?.folioSalida || "",
          folioRecepcion: d.rezaga?.proceso?.recepcion?.folioRecepcion || "",
          folioDisplay:
            d.rezaga?.proceso?.recepcion?.salidaCampo?.folioSalida ||
            d.rezaga?.proceso?.recepcion?.folioRecepcion ||
            d.rezaga?.folioRezaga ||
            `#${d.rezagaId}`,
          productor:
            [
              d.rezaga?.proceso?.productor?.nombre,
              d.rezaga?.proceso?.productor?.apellido,
            ]
              .filter(Boolean)
              .join(" ") || "Sin productor",
          productorId: d.rezaga?.proceso?.productor?.id || null,
          lote:
            d.rezaga?.proceso?.lote?.nombre ||
            d.rezaga?.proceso?.lote?.numeroLote ||
            "Sin lote",
          loteId: d.rezaga?.proceso?.lote?.id || null,
          loteProductoTerminado:
            d.rezaga?.proceso?.recepcion?.loteProductoTerminado ||
            d.rezaga?.proceso?.recepcion?.lote_producto_terminado ||
            "",
          variedad:
            d.rezaga?.proceso?.etapa?.variedad?.nombre ||
            d.rezaga?.proceso?.recepcion?.variedad?.nombre ||
            d.rezaga?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
            "-",
          tipo: d.rezaga?.tipoRezaga || "-",
          tipoRezaga: d.rezaga?.tipoRezaga || "-",
          disponibleKg: toSafe(d.pesoKg),
          pesoKg: String(toSafe(d.pesoKg)),
        })),
      );
      setGroupKgDraft({});
      return;
    }
    setForm(baseForm(empaqueActivo?.id));
    setDetalles([]);
    setGroupKgDraft({});
    setRezagaSearch("");
  }, [salida, empaqueActivo, isOpen]);

  const selectedMap = useMemo(() => {
    const m = new Map();
    detalles.forEach((d) => m.set(d.rezagaId, toSafe(d.pesoKg)));
    return m;
  }, [detalles]);

  const pool = useMemo(
    () =>
      (rezagaPendienteItems || []).map((r) => ({
        id: r.id,
        folioSalidaCampo: r.proceso?.recepcion?.salidaCampo?.folioSalida || "",
        folioRecepcion: r.proceso?.recepcion?.folioRecepcion || "",
        folio:
          r.proceso?.recepcion?.salidaCampo?.folioSalida ||
          r.proceso?.recepcion?.folioRecepcion ||
          r.folioRezaga,
        productor:
          [r.proceso?.productor?.nombre, r.proceso?.productor?.apellido]
            .filter(Boolean)
            .join(" ") || "Sin productor",
        productorId: r.proceso?.productor?.id || null,
        lote:
          r.proceso?.lote?.nombre || r.proceso?.lote?.numeroLote || "Sin lote",
        loteId: r.proceso?.lote?.id || null,
        loteProductoTerminado:
          r.proceso?.recepcion?.loteProductoTerminado ||
          r.proceso?.recepcion?.lote_producto_terminado ||
          "",
        variedad:
          r.proceso?.etapa?.variedad?.nombre ||
          r.proceso?.recepcion?.variedad?.nombre ||
          r.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
          "-",
        tipo: r.tipoRezaga,
        disp: toSafe(r.cantidadKg),
        sel: selectedMap.get(r.id) || 0,
      })),
    [rezagaPendienteItems, selectedMap],
  );

  const filteredPool = useMemo(() => {
    const q = rezagaSearch.trim().toLowerCase();
    if (!q) return pool;
    return pool.filter(
      (p) =>
        String(p.productor || "")
          .toLowerCase()
          .includes(q) ||
        String(p.lote || "")
          .toLowerCase()
          .includes(q) ||
        String(p.folio || "")
          .toLowerCase()
          .includes(q) ||
        String(p.tipo || "")
          .toLowerCase()
          .includes(q),
    );
  }, [pool, rezagaSearch]);

  const availableGroups = useMemo(() => {
    const map = new Map();
    filteredPool.forEach((p) => {
      const rest = Math.max(p.disp - p.sel, 0);
      if (rest <= 0) return;
      const key = groupKeyFrom(p);
      if (!map.has(key)) {
        map.set(key, {
          key,
          productor: p.productor,
          lote: p.lote,
          variedad: p.variedad || "-",
          tipo: p.tipo,
          loteProductoTerminado:
            p.loteProductoTerminado || p.lote_producto_terminado || "",
          totalDisponibleKg: 0,
          items: [],
        });
      }
      const g = map.get(key);
      g.totalDisponibleKg += rest;
      g.items.push(p);
    });
    const result = Array.from(map.values()).sort((a, b) =>
      `${a.productor} ${a.lote} ${a.tipo}`.localeCompare(
        `${b.productor} ${b.lote} ${b.tipo}`,
      ),
    );
    result.forEach((g) => {
      g.totalCajas = cajasDesdeKg(g.totalDisponibleKg);
    });
    return result;
  }, [filteredPool]);

  const selectedGroups = useMemo(() => {
    const map = new Map();
    detalles.forEach((d) => {
      const key = groupKeyFrom(d);
      if (!map.has(key)) {
        map.set(key, {
          key,
          productor: d.productor || "Sin productor",
          lote: d.lote || "Sin lote",
          variedad: d.variedad || "-",
          tipo: d.tipo || d.tipoRezaga || "-",
          loteProductoTerminado:
            d.loteProductoTerminado || d.lote_producto_terminado || "",
          totalKg: 0,
          totalDisponibleKg: 0,
          items: [],
        });
      }
      const g = map.get(key);
      g.totalKg += toSafe(d.pesoKg);
      g.totalDisponibleKg += toSafe(d.disponibleKg);
      g.items.push(d);
    });
    const result = Array.from(map.values()).sort((a, b) =>
      `${a.productor} ${a.lote} ${a.tipo}`.localeCompare(
        `${b.productor} ${b.lote} ${b.tipo}`,
      ),
    );
    result.forEach((g) => {
      g.totalCajas = cajasDesdeKg(g.totalKg);
    });
    return result;
  }, [detalles]);

  const totalKg = useMemo(
    () => detalles.reduce((acc, d) => acc + toSafe(d.pesoKg), 0),
    [detalles],
  );
  const isVenta = form.tipoSalida === "venta";
  const excede = !isEditing && totalKg > rezagaPendienteKg;

  const setField = (k, v) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "tipoSalida" && v !== "venta") {
        next.comprador = "";
        next.precioKg = "";
      }
      return next;
    });
  };

  const addGroup = (group) => {
    if (isEditing) return;
    setDetalles((prev) => {
      const selectedIds = new Set(prev.map((d) => d.rezagaId));
      const toAdd = group.items
        .filter((item) => !selectedIds.has(item.id))
        .map((item) => ({
          rezagaId: item.id,
          folioSalidaCampo: item.folioSalidaCampo,
          folioRecepcion: item.folioRecepcion,
          folioDisplay: item.folio,
          productor: item.productor,
          productorId: item.productorId,
          lote: item.lote,
          loteId: item.loteId,
          loteProductoTerminado:
            item.loteProductoTerminado || item.lote_producto_terminado || "",
          variedad: item.variedad || "-",
          tipo: item.tipo,
          tipoRezaga: item.tipo,
          disponibleKg: item.disp,
          pesoKg: String(Number(item.disp.toFixed(2))),
        }));
      return [...prev, ...toAdd];
    });
  };

  const removeGroup = (groupKey) => {
    if (isEditing) return;
    setDetalles((prev) => prev.filter((d) => groupKeyFrom(d) !== groupKey));
    setGroupKgDraft((prev) => {
      const next = { ...prev };
      delete next[groupKey];
      return next;
    });
  };

  const updateGroupKg = (groupKey, value) => {
    if (isEditing) return;
    setGroupKgDraft((prev) => ({ ...prev, [groupKey]: value }));
  };

  const normalizeGroupKg = (group) => {
    if (isEditing) return;
    const draft = groupKgDraft[group.key];
    const source = draft ?? String(group.totalKg);
    const n = toSafe(source);
    const clamped = Math.max(0.01, Math.min(n, group.totalDisponibleKg));

    setDetalles((prev) => {
      const keep = prev.filter((d) => groupKeyFrom(d) !== group.key);
      const groupItems = prev.filter((d) => groupKeyFrom(d) === group.key);
      let remaining = clamped;
      const rebuilt = [];

      for (const item of groupItems) {
        if (remaining <= 0) break;
        const use = Math.min(toSafe(item.disponibleKg), remaining);
        if (use > 0.0001) {
          rebuilt.push({
            ...item,
            pesoKg: String(Number(use.toFixed(2))),
          });
        }
        remaining -= use;
      }

      if (remaining > 0.0001 && rebuilt.length > 0) {
        const last = rebuilt[rebuilt.length - 1];
        const lastUsed = toSafe(last.pesoKg);
        const lastMax = toSafe(last.disponibleKg);
        const adjusted = Math.min(lastMax, lastUsed + remaining);
        rebuilt[rebuilt.length - 1] = {
          ...last,
          pesoKg: String(Number(adjusted.toFixed(2))),
        };
      }

      return [...keep, ...rebuilt];
    });

    setGroupKgDraft((prev) => ({
      ...prev,
      [group.key]: String(Number(clamped.toFixed(2))),
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!isEditing && detalles.length === 0) return;
    if (!isEditing && excede) return;

    if (isVenta && !String(form.comprador || "").trim()) return;
    if (isVenta && !(Number(form.precioKg) >= 0)) return;

    const payload = {
      ...form,
      autorizadoPor: String(form.autorizadoPor || "").trim() || "NA",
      solicitadoPor: String(form.solicitadoPor || "").trim() || "NA",
      chofer: String(form.chofer || "").trim() || "NA",
      placa: String(form.placa || "").trim() || "NA",
      totalPesoKg: isEditing ? form.totalPesoKg : totalKg,
      detalles: isEditing
        ? undefined
        : detalles.map((d) => ({
            rezagaId: d.rezagaId,
            pesoKg: toSafe(d.pesoKg),
          })),
    };

    setSaving(true);
    try {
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
        className='bg-white dark:bg-gray-800 rounded-none shadow-2xl w-screen h-screen max-w-none max-h-none overflow-hidden flex flex-col'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-rose-50 to-rose-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              {salida ? "Editar salida de rezaga" : "Nueva salida de rezaga"}
            </h2>
            <p className='text-sm text-gray-600 dark:text-gray-300 mt-1'>
              Disponible acumulado:{" "}
              {rezagaPendienteKg.toLocaleString("es-MX", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              kg · {rezagaPendienteCount} registros
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 text-gray-600 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <form
          id={formId}
          onSubmit={submit}
          noValidate
          className='p-6 space-y-5 overflow-y-auto'
        >
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Empaque origen
              </label>
              <input
                type='text'
                value={empaqueActivo?.name || "Sin empaque seleccionado"}
                placeholder='Empaque seleccionado'
                readOnly
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-600 dark:text-white rounded-lg cursor-not-allowed'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Tipo de salida <span className='text-red-500'>*</span>
              </label>
              <select
                value={form.tipoSalida}
                onChange={(e) => setField("tipoSalida", e.target.value)}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              >
                <option value='venta'>Venta comercial</option>
                <option value='regalia'>Regalía / donación</option>
                <option value='desecho'>Desecho / destrucción</option>
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha de salida <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={form.fechaVenta}
                onChange={(e) => setField("fechaVenta", e.target.value)}
                placeholder='YYYY-MM-DD'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Cantidad total salida (kg)
              </label>
              <input
                type='number'
                value={isEditing ? form.totalPesoKg : totalKg.toFixed(2)}
                readOnly
                placeholder='Se calcula según rezaga cargada'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-600 dark:text-white rounded-lg cursor-not-allowed'
              />
              {!isEditing && detalles.length === 0 && (
                <p className='mt-1 text-xs text-amber-600 dark:text-amber-400'>
                  Carga al menos un folio de rezaga.
                </p>
              )}
              {excede && (
                <p className='mt-1 text-xs text-red-600 dark:text-red-400'>
                  La cantidad excede lo disponible.
                </p>
              )}
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Autoriza <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={form.autorizadoPor}
                onChange={(e) => setField("autorizadoPor", e.target.value)}
                placeholder='Nombre de quien autoriza'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Solicita / encargado <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={form.solicitadoPor}
                onChange={(e) => setField("solicitadoPor", e.target.value)}
                placeholder='Nombre del solicitante'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Chofer <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={form.chofer}
                onChange={(e) => setField("chofer", e.target.value)}
                placeholder='Nombre del chofer'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Placa <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={form.placa}
                onChange={(e) => setField("placa", e.target.value)}
                placeholder='Ej. ABC-123-C'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            {isVenta && (
              <>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Cliente <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={form.comprador}
                    onChange={(e) => setField("comprador", e.target.value)}
                    placeholder='Nombre del cliente'
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                    required
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Importe por kg (interno){" "}
                    <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='number'
                    step='0.01'
                    min='0'
                    value={form.precioKg}
                    onChange={(e) => setField("precioKg", e.target.value)}
                    placeholder='Ej. 8.50'
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                    required
                  />
                </div>
              </>
            )}
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-12 gap-4'>
            <Card className='p-4 border border-gray-200 dark:border-gray-700 lg:col-span-5'>
              <div className='flex items-center justify-between mb-3'>
                <h3 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
                  Rezaga pendiente consolidada
                </h3>
                <div className='text-xs text-gray-500 dark:text-gray-400'>
                  {availableGroups.length} grupos
                </div>
              </div>
              <div className='relative mb-3'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                <input
                  type='text'
                  value={rezagaSearch}
                  onChange={(e) => setRezagaSearch(e.target.value)}
                  placeholder='Buscar por productor, lote o referencia'
                  className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500 text-sm'
                />
              </div>
              <div className='max-h-64 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700'>
                <table className='w-full min-w-[860px] text-xs text-gray-700 dark:text-gray-200'>
                  <thead className='bg-gray-50 dark:bg-gray-700/50'>
                    <tr>
                      <th className='px-2 py-2 text-left whitespace-nowrap'>
                        Productor
                      </th>
                      <th className='px-2 py-2 text-left whitespace-nowrap'>
                        Lote
                      </th>
                      <th className='px-2 py-2 text-left whitespace-nowrap'>
                        Lote Empaque
                      </th>
                      <th className='px-2 py-2 text-left whitespace-nowrap'>
                        Variedad
                      </th>
                      <th className='px-2 py-2 text-left whitespace-nowrap'>
                        Tipo rezaga
                      </th>
                      <th className='px-2 py-2 text-right whitespace-nowrap'>
                        Cajas (18 kg)
                      </th>
                      <th className='px-2 py-2 text-right whitespace-nowrap'>
                        Disponible (kg)
                      </th>
                      <th className='px-2 py-2 text-center whitespace-nowrap'>
                        Cargar
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {availableGroups.map((g) => {
                      return (
                        <tr
                          key={g.key}
                          className='border-t border-gray-100 dark:border-gray-700'
                        >
                          <td className='px-2 py-2'>{g.productor}</td>
                          <td className='px-2 py-2'>{g.lote}</td>
                          <td className='px-2 py-2'>
                            {g.loteProductoTerminado || "—"}
                          </td>
                          <td className='px-2 py-2'>{g.variedad}</td>
                          <td className='px-2 py-2'>{g.tipo}</td>
                          <td className='px-2 py-2 text-right'>
                            {g.totalCajas.toLocaleString("es-MX")}
                          </td>
                          <td className='px-2 py-2 text-right'>
                            {g.totalDisponibleKg.toLocaleString("es-MX", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className='px-2 py-2 text-center'>
                            <button
                              type='button'
                              onClick={() => addGroup(g)}
                              disabled={g.totalDisponibleKg <= 0 || isEditing}
                              className='inline-flex items-center justify-center p-1.5 rounded-md bg-rose-100 text-rose-700 hover:bg-rose-200 disabled:opacity-40'
                            >
                              <Link className='w-3.5 h-3.5' />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className='p-4 border border-gray-200 dark:border-gray-700 lg:col-span-7'>
              <div className='flex items-center justify-between mb-3'>
                <h3 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
                  Rezaga cargada consolidada
                </h3>
                <div className='text-xs text-gray-500 dark:text-gray-400'>
                  {selectedGroups.length} grupos ·{" "}
                  {totalKg.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg
                </div>
              </div>
              {detalles.length === 0 ? (
                <div className='text-xs text-gray-500 dark:text-gray-400 p-3 border rounded-lg border-dashed border-gray-300 dark:border-gray-600'>
                  No has cargado rezaga aún.
                </div>
              ) : (
                <div className='max-h-64 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700'>
                  <table className='w-full min-w-[840px] text-xs table-fixed text-gray-700 dark:text-gray-200'>
                    <thead className='bg-gray-50 dark:bg-gray-700/50'>
                      <tr>
                        <th className='px-2 py-2 text-left whitespace-nowrap w-[20%]'>
                          Productor
                        </th>
                        <th className='px-2 py-2 text-left whitespace-nowrap w-[16%]'>
                          Lote
                        </th>
                        <th className='px-2 py-2 text-left whitespace-nowrap w-[10%]'>
                          Lote Empaque
                        </th>
                        <th className='px-2 py-2 text-left whitespace-nowrap w-[10%]'>
                          Variedad
                        </th>
                        <th className='px-2 py-2 text-left whitespace-nowrap w-[9%]'>
                          Tipo rezaga
                        </th>
                        <th className='px-2 py-2 text-right whitespace-nowrap w-[8%]'>
                          Cajas (18 kg)
                        </th>
                        <th className='px-2 py-2 text-right whitespace-nowrap w-[20%]'>
                          Kg a cargar
                        </th>
                        <th className='px-2 py-2 text-center whitespace-nowrap w-[7%]'>
                          Quitar
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedGroups.map((g) => (
                        <tr
                          key={g.key}
                          className='border-t border-gray-100 dark:border-gray-700'
                        >
                          <td
                            className='px-2 py-2 truncate'
                            title={g.productor}
                          >
                            {g.productor}
                          </td>
                          <td className='px-2 py-2 truncate' title={g.lote}>
                            {g.lote}
                          </td>
                          <td
                            className='px-2 py-2 truncate'
                            title={g.loteProductoTerminado || "—"}
                          >
                            {g.loteProductoTerminado || "—"}
                          </td>
                          <td className='px-2 py-2 truncate' title={g.variedad}>
                            {g.variedad}
                          </td>
                          <td className='px-2 py-2 truncate' title={g.tipo}>
                            {g.tipo}
                          </td>
                          <td className='px-2 py-2 text-right'>
                            {(g.totalCajas || 0).toLocaleString("es-MX")}
                          </td>
                          <td className='px-2 py-2 min-w-[120px]'>
                            <input
                              type='number'
                              min='0.01'
                              step='0.01'
                              max={g.totalDisponibleKg}
                              value={
                                groupKgDraft[g.key] ??
                                String(Number(g.totalKg.toFixed(2)))
                              }
                              onChange={(e) =>
                                updateGroupKg(g.key, e.target.value)
                              }
                              onBlur={() => normalizeGroupKg(g)}
                              placeholder='Kg a cargar del grupo'
                              disabled={isEditing}
                              className='w-full min-w-[104px] text-right px-2 py-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:ring-2 focus:ring-rose-500 disabled:opacity-60'
                            />
                          </td>
                          <td className='px-2 py-2 text-center'>
                            <button
                              type='button'
                              onClick={() => removeGroup(g.key)}
                              disabled={isEditing}
                              className='inline-flex items-center justify-center p-1.5 rounded-md bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-40'
                            >
                              <Unlink className='w-3.5 h-3.5' />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <textarea
              value={form.observaciones}
              onChange={(e) => setField("observaciones", e.target.value)}
              rows={3}
              placeholder='Ej. salida para donación autorizada por gerencia'
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
            />
          </div>
        </form>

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
            type='submit'
            form={formId}
            disabled={saving || excede}
            className='px-6 py-2.5 bg-linear-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-rose-600/20'
          >
            {saving ? "Guardando..." : salida ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const RevisionSalidaRezagaModal = ({ isOpen, onClose, salida, onSave }) => {
  const [revisionKilosOk, setRevisionKilosOk] = useState(true);
  const [revisionImporteOk, setRevisionImporteOk] = useState(true);
  const [revisionObservaciones, setRevisionObservaciones] = useState("");
  const [ticketTransferencia, setTicketTransferencia] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const previewUrl = useMemo(
    () =>
      ticketTransferencia ? URL.createObjectURL(ticketTransferencia) : null,
    [ticketTransferencia],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen || !salida) return;

    setRevisionKilosOk(salida.revisionKilosOk ?? true);
    setRevisionImporteOk(salida.revisionImporteOk ?? true);
    setRevisionObservaciones(salida.revisionObservaciones || "");
    setTicketTransferencia(null);
    setError("");
  }, [isOpen, salida]);

  if (!isOpen || !salida) return null;

  const hasExistingTicket = Boolean(salida.ticketTransferenciaUrl);
  const hasDifferences = !revisionKilosOk || !revisionImporteOk;
  const statusPreview = hasDifferences ? "con_diferencias" : "ok";
  const previewConfig = reviewStatusConfig[statusPreview];
  const PreviewIcon = previewConfig.icon;

  const resumenKg = toSafe(
    salida.totalPesoKg ?? salida.totalKg ?? salida.total_peso_kg,
  );
  const resumenPrecioKg = toSafe(salida.precioKg ?? salida.precio_kg);
  const resumenImporte = toSafe(
    salida.montoTotal ??
      salida.monto_total ??
      salida.importeTotal ??
      salida.importe_total ??
      resumenKg * resumenPrecioKg,
  );
  const resumenFecha = formatSummaryDate(
    salida.fechaVenta ?? salida.fecha_venta,
  );
  const resumenAutorizadoPor =
    salida.autorizadoPor ?? salida.autorizado_por ?? "-";
  const resumenSolicitadoPor =
    salida.solicitadoPor ?? salida.solicitado_por ?? "-";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!ticketTransferencia && !hasExistingTicket) {
      setError(
        "Adjunta la foto del ticket de transferencia para guardar la revisión.",
      );
      return;
    }

    if (hasDifferences && !revisionObservaciones.trim()) {
      setError(
        "Agrega observaciones cuando detectes diferencias en kilos o importe.",
      );
      return;
    }

    setSaving(true);
    try {
      await onSave({
        revisionKilosOk,
        revisionImporteOk,
        revisionObservaciones,
        ticketTransferencia,
      });
      onClose();
    } catch (err) {
      setError(err?.message || "No se pudo guardar la revisión.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className='w-full max-w-2xl max-h-[90vh] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-y-auto'
      >
        <div className='px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700'>
          <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
            Revisar salida {salida.folioVenta}
          </h3>
          <p className='text-sm text-gray-600 dark:text-gray-300 mt-1'>
            Marca si kilos e importe coinciden y adjunta la evidencia del
            ticket.
          </p>
        </div>

        <form onSubmit={handleSubmit} className='p-6 pb-24 space-y-5'>
          <div className='rounded-xl border border-emerald-200 dark:border-emerald-800 p-4 bg-emerald-50/60 dark:bg-emerald-900/10'>
            <p className='text-sm font-semibold text-emerald-800 dark:text-emerald-300 mb-3'>
              Resumen de validación rápida
            </p>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'>
              <div className='rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-800/70 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Kilos de salida
                </p>
                <p className='text-lg font-bold text-gray-900 dark:text-white'>
                  {resumenKg.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg
                </p>
              </div>
              <div className='rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-800/70 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Precio por kg
                </p>
                <p className='text-lg font-bold text-gray-900 dark:text-white'>
                  $
                  {resumenPrecioKg.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className='rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-800/70 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Importe total
                </p>
                <p className='text-lg font-bold text-gray-900 dark:text-white'>
                  $
                  {resumenImporte.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className='rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-800/70 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Fecha de salida
                </p>
                <p className='text-lg font-bold text-gray-900 dark:text-white'>
                  {resumenFecha}
                </p>
              </div>
              <div className='rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-800/70 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Autorizo
                </p>
                <p
                  className='text-base font-semibold text-gray-900 dark:text-white truncate'
                  title={resumenAutorizadoPor}
                >
                  {resumenAutorizadoPor}
                </p>
              </div>
              <div className='rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-800/70 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Solicito
                </p>
                <p
                  className='text-base font-semibold text-gray-900 dark:text-white truncate'
                  title={resumenSolicitadoPor}
                >
                  {resumenSolicitadoPor}
                </p>
              </div>
            </div>
          </div>

          <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-700/40'>
            <p className='text-sm font-medium text-gray-800 dark:text-gray-200 mb-3'>
              Validación de revisión
            </p>
            <div className='space-y-3'>
              <label className='flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300'>
                <input
                  type='checkbox'
                  checked={revisionKilosOk}
                  onChange={(e) => setRevisionKilosOk(e.target.checked)}
                  className='h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500'
                />
                Kilos correctos y sin irregularidades
              </label>
              <label className='flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300'>
                <input
                  type='checkbox'
                  checked={revisionImporteOk}
                  onChange={(e) => setRevisionImporteOk(e.target.checked)}
                  className='h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500'
                />
                Importe de transferencia correcto
              </label>
            </div>
            <div className='mt-4'>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${previewConfig.badge}`}
              >
                <PreviewIcon className='w-3.5 h-3.5' />
                {previewConfig.label}
              </span>
            </div>
          </div>

          <div className='space-y-2'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
              Foto del ticket de transferencia{" "}
              <span className='text-red-500'>*</span>
            </label>
            <label className='flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-emerald-500 dark:hover:border-emerald-400 transition-colors'>
              <div className='text-center'>
                <Camera className='w-8 h-8 mx-auto text-gray-400 mb-2' />
                <p className='text-sm text-gray-600 dark:text-gray-300'>
                  {ticketTransferencia
                    ? ticketTransferencia.name
                    : "Seleccionar imagen (JPG, PNG o WEBP)"}
                </p>
                <p className='text-xs text-gray-400 mt-1'>Máximo 5 MB</p>
              </div>
              <input
                type='file'
                accept='image/png,image/jpeg,image/jpg,image/webp'
                onChange={(e) =>
                  setTicketTransferencia(e.target.files?.[0] || null)
                }
                className='hidden'
              />
            </label>

            {(previewUrl || salida.ticketTransferenciaUrl) && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                {previewUrl && (
                  <div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>
                      Nueva imagen
                    </p>
                    <img
                      src={previewUrl}
                      alt='Nuevo ticket de transferencia'
                      className='w-full h-44 object-cover rounded-lg border border-gray-200 dark:border-gray-700'
                    />
                  </div>
                )}
                {salida.ticketTransferenciaUrl && (
                  <div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>
                      Ticket actual
                    </p>
                    <a
                      href={salida.ticketTransferenciaUrl}
                      target='_blank'
                      rel='noreferrer'
                      className='block'
                    >
                      <img
                        src={salida.ticketTransferenciaUrl}
                        alt='Ticket de transferencia actual'
                        className='w-full h-44 object-cover rounded-lg border border-gray-200 dark:border-gray-700 hover:opacity-90 transition-opacity'
                      />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones de revisión
            </label>
            <textarea
              rows={3}
              value={revisionObservaciones}
              onChange={(e) => setRevisionObservaciones(e.target.value)}
              placeholder='Describe diferencias de kilos o importe, si existen'
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
            />
          </div>

          {error && (
            <div className='px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm'>
              {error}
            </div>
          )}

          <div className='sticky bottom-0 -mx-6 mt-2 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm flex items-center justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='px-5 py-2.5 rounded-lg bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-medium disabled:opacity-50'
            >
              {saving ? "Guardando..." : "Guardar revisión"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const RevisionObservacionesModal = ({
  isOpen,
  onClose,
  salida,
  canViewTicket,
}) => {
  if (!isOpen || !salida) return null;

  const reviewStatus = getReviewStatus(salida);
  const rc = reviewStatusConfig[reviewStatus] || reviewStatusConfig.sin_revisar;
  const ReviewIcon = rc.icon;

  const revisadoPor =
    salida?.revisadoPor?.name || salida?.revisionRevisadoPor || "-";
  const revisadoEn = formatSummaryDateTime(salida?.revisionRevisadoEn);
  const observaciones = salida?.revisionObservaciones || "Sin observaciones";

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className='w-full max-w-xl max-h-[90vh] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-y-auto'
      >
        <div className='px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-sky-50 to-cyan-50 dark:from-gray-800 dark:to-gray-700'>
          <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
            Observaciones de revisión
          </h3>
          <p className='text-sm text-gray-600 dark:text-gray-300 mt-1'>
            Folio {salida.folioVenta || "-"}
          </p>
        </div>

        <div className='p-6 space-y-4'>
          <div className='flex items-center justify-between gap-3 flex-wrap'>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${rc.badge}`}
            >
              <ReviewIcon className='w-3.5 h-3.5' />
              {rc.label}
            </span>
            <span className='text-xs text-gray-500 dark:text-gray-400'>
              Fecha salida:{" "}
              {formatSummaryDate(salida.fechaVenta || salida.fecha_venta)}
            </span>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
            <div className='rounded-lg border border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-700/40'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                Revisado por
              </p>
              <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                {revisadoPor}
              </p>
            </div>
            <div className='rounded-lg border border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-700/40'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                Fecha de revisión
              </p>
              <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                {revisadoEn}
              </p>
            </div>
          </div>

          <div className='rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800/70'>
            <p className='text-xs text-gray-500 dark:text-gray-400 mb-2'>
              Detalle de observaciones
            </p>
            <p className='text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap'>
              {observaciones}
            </p>
          </div>

          {canViewTicket && salida.ticketTransferenciaUrl && (
            <a
              href={salida.ticketTransferenciaUrl}
              target='_blank'
              rel='noreferrer'
              className='inline-flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300 hover:underline'
            >
              Ver ticket de transferencia
            </a>
          )}
        </div>

        <div className='px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40 flex justify-end'>
          <button
            type='button'
            onClick={onClose}
            className='px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function SalidaRezagaEmpaqueView() {
  const navigate = useNavigate();
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    salidas,
    rezagaPendienteKg,
    rezagaPendienteCount,
    rezagaPendienteItems,
    loading,
    createSalida,
    updateSalida,
    reviewSalida,
    deleteSalida,
  } = useSalidaRezagaEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { submodule } = useWorkspace();
  const { canView, canCreate, canEdit, canDelete, hasPermission } =
    useCrudPermissions({ strict: true });
  const canValidate = hasPermission("validar_salida_rezaga");
  const canViewReviewTicket = hasPermission("ver_ticket_salida_rezaga");
  const canViewReviewObservations = hasPermission(
    "ver_observaciones_salida_rezaga",
  );
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [revisionTarget, setRevisionTarget] = useState(null);
  const [revisionInfoModalOpen, setRevisionInfoModalOpen] = useState(false);
  const [revisionInfoTarget, setRevisionInfoTarget] = useState(null);
  const [printSalida, setPrintSalida] = useState(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [collapsedDays, setCollapsedDays] = useState({});

  const filtered = salidas.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.folioVenta?.toLowerCase().includes(q) ||
      item.comprador?.toLowerCase().includes(q) ||
      item.solicitadoPor?.toLowerCase().includes(q) ||
      item.autorizadoPor?.toLowerCase().includes(q) ||
      item.chofer?.toLowerCase().includes(q) ||
      item.placa?.toLowerCase().includes(q)
    );
  });

  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((item) => {
      const key = item.fechaVenta
        ? String(item.fechaVenta).split("T")[0]
        : "sin-fecha";
      (groups[key] ||= []).push(item);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const buildDetalleBase = (item) => ({
    Revision: reviewStatusConfig[getReviewStatus(item)]?.label || "Sin revisar",
    KilosOK:
      item.revisionKilosOk === null || item.revisionKilosOk === undefined
        ? ""
        : item.revisionKilosOk
          ? "SI"
          : "NO",
    ImporteOK:
      item.revisionImporteOk === null || item.revisionImporteOk === undefined
        ? ""
        : item.revisionImporteOk
          ? "SI"
          : "NO",
    ObservacionesRevision: item.revisionObservaciones || "",
    "Folio Salida": item.folioVenta || "",
    Fecha: item.fechaVenta || "",
    Tipo: tipoSalidaConfig[item.tipoSalida]?.label || item.tipoSalida || "",
    Estado: statusConfig[item.status]?.label || item.status || "",
    Cliente: item.comprador || "",
    SolicitadoPor: item.solicitadoPor || "",
    AutorizadoPor: item.autorizadoPor || "",
    Chofer: item.chofer || "",
    Placa: item.placa || "",
  });

  const handleExportConsolidado = () => {
    const rows = filtered.map((item) => {
      const detalles = item.detalles || [];

      const productores = [
        ...new Set(
          detalles
            .map((d) => {
              const p =
                d?.rezaga?.proceso?.productor ||
                d?.rezaga?.proceso?.recepcion?.salidaCampo?.productor;
              return p ? `${p.nombre || ""} ${p.apellido || ""}`.trim() : null;
            })
            .filter(Boolean),
        ),
      ].join(", ");

      const zonas = [
        ...new Set(
          detalles
            .map(
              (d) =>
                d?.rezaga?.proceso?.recepcion?.salidaCampo?.zonaCultivo
                  ?.nombre || null,
            )
            .filter(Boolean),
        ),
      ].join(", ");

      const lotes = [
        ...new Set(
          detalles
            .map((d) => {
              const lote =
                d?.rezaga?.proceso?.lote ||
                d?.rezaga?.proceso?.recepcion?.salidaCampo?.lote;
              return lote?.nombre || lote?.numeroLote || null;
            })
            .filter(Boolean),
        ),
      ].join(", ");

      const foliosRecepcion = [
        ...new Set(
          detalles
            .map(
              (d) =>
                d?.rezaga?.proceso?.recepcion?.folioRecepcion ||
                d?.rezaga?.proceso?.recepcion?.folio_recepcion ||
                null,
            )
            .filter(Boolean),
        ),
      ].join(", ");

      return {
        ...buildDetalleBase(item),
        Productor: productores || "-",
        Zona: zonas || "-",
        Lote: lotes || "-",
        "Folios Recepción": foliosRecepcion || "-",
        "Total Kg": Number(item.totalPesoKg || 0),
        "Total Cajas": Number(item.totalCajas || item.total_cajas || 0),
        Importe: Number(item.importeTotal || item.importe_total || 0),
      };
    });

    const ok = exportRowsToExcel({
      rows,
      fileName: `salida_rezaga_consolidado_${todayISO()}.xlsx`,
      sheetName: "SalidaRezaga",
      emptyMessage: "No hay salidas de rezaga para exportar",
      alert,
    });

    if (ok) alert.success("Exportación consolidada generada");
    setExportModalOpen(false);
  };

  const handleExportDetalle = () => {
    const rows = filtered.flatMap((item) => {
      const detalles = item.detalles || [];
      if (detalles.length === 0) {
        return [
          {
            ...buildDetalleBase(item),
            "Folio Recepción": "-",
            Productor: "-",
            Zona: "-",
            Lote: "-",
            Variedad: "-",
            "Tipo Rezaga": "-",
            Kg: 0,
            Cajas: 0,
            "Precio Kg": 0,
            Monto: 0,
          },
        ];
      }
      return detalles.map((d) => {
        const rezaga = d?.rezaga || {};
        const proceso = rezaga?.proceso || {};
        const recepcion = proceso?.recepcion || {};
        const salidaCampo = recepcion?.salidaCampo || {};

        const productor = proceso?.productor || salidaCampo?.productor || {};
        const productorNombre = productor?.nombre
          ? `${productor.nombre} ${productor.apellido || ""}`.trim()
          : "-";

        const lote = proceso?.lote || salidaCampo?.lote || {};
        const loteNombre = lote?.nombre || lote?.numeroLote || "-";

        const zona = salidaCampo?.zonaCultivo?.nombre || "-";

        const variedad =
          proceso?.etapa?.variedad?.nombre ||
          recepcion?.variedad?.nombre ||
          salidaCampo?.variedad?.nombre ||
          "-";

        const folioRecepcion =
          recepcion?.folioRecepcion || recepcion?.folio_recepcion || "-";

        const pesoKg = Number(d?.pesoKg ?? d?.peso_kg ?? 0);
        const cajas = cajasDesdeKg(pesoKg);

        return {
          ...buildDetalleBase(item),
          "Folio Recepción": folioRecepcion,
          Productor: productorNombre,
          Zona: zona,
          Lote: loteNombre,
          Variedad: variedad,
          "Tipo Rezaga": rezaga?.tipoRezaga || rezaga?.tipo_rezaga || "-",
          Kg: pesoKg,
          Cajas: cajas,
          "Precio Kg": Number(d?.precioKg ?? d?.precio_kg ?? 0),
          Monto: Number(d?.monto ?? 0),
        };
      });
    });

    const ok = exportRowsToExcel({
      rows,
      fileName: `salida_rezaga_detalle_${todayISO()}.xlsx`,
      sheetName: "SalidaRezaga Detalle",
      emptyMessage: "No hay salidas de rezaga para exportar",
      alert,
    });

    if (ok) alert.success("Exportación por detalle generada");
    setExportModalOpen(false);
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

  const onSave = async (data) => {
    if (selected && !canEdit) {
      alert.error("No tienes permiso para editar salidas de rezaga");
      return;
    }

    if (!selected && !canCreate) {
      alert.error("No tienes permiso para crear salidas de rezaga");
      return;
    }

    const payload = { ...data, entityId: empaqueActivo?.id || data.entityId };
    if (selected) {
      await updateSalida(selected.id, payload);
      alert.success("Salida actualizada");
    } else {
      await createSalida(payload);
      alert.success("Salida registrada");
    }
    setModalOpen(false);
  };

  const onSaveReview = async (reviewData) => {
    if (!revisionTarget) return;

    if (!canValidate) {
      alert.error("No tienes permiso para validar salidas de rezaga");
      return;
    }

    await reviewSalida(revisionTarget.id, reviewData);
    alert.success("Revisión guardada exitosamente");
    setRevisionModalOpen(false);
    setRevisionTarget(null);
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
            Selecciona un empaque activo para registrar salidas.
          </p>
        </Card>
      </div>
    );
  if (!canView)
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
  if (loading && salidas.length === 0)
    return <LoadingScreen message='Cargando salidas de rezaga...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg shadow-rose-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ShoppingCart"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Salida de Rezaga"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {salidas.length} salidas
            </p>
            <p className='text-xs text-rose-600 dark:text-rose-400 mt-1'>
              Acumulado disponible:{" "}
              {rezagaPendienteKg.toLocaleString("es-MX", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              kg ({rezagaPendienteCount} registros)
            </p>
          </div>
        </div>
        <div className='flex flex-col sm:flex-row gap-2'>
          <button
            onClick={() => setExportModalOpen(true)}
            disabled={filtered.length === 0}
            className='flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-5 h-5' /> Exportar Excel
          </button>
          <button
            onClick={() =>
              navigate(
                `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/ajuste-peso-rezaga`,
              )
            }
            className='flex items-center justify-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors'
          >
            <TrendingDown className='w-5 h-5' /> Ajuste de peso
          </button>
          {canCreate && (
            <button
              onClick={() => {
                setSelected(null);
                setModalOpen(true);
              }}
              className='flex items-center justify-center gap-2 px-6 py-3 bg-linear-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white rounded-xl shadow-lg shadow-rose-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
            >
              <Plus className='w-5 h-5' /> Nueva Salida
            </button>
          )}
        </div>
      </div>

      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio, cliente, solicitante, chofer o placa...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <ShoppingCart className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "Sin resultados" : "No hay salidas de rezaga"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {groupedByDay.map(([dateKey, items]) => {
            const isCollapsed = collapsedDays[dateKey];
            const dayTotalKg = items.reduce(
              (acc, item) =>
                acc +
                toSafe(
                  item.totalPesoKg ??
                    item.totalKg ??
                    item.total_peso_kg ??
                    item.total_kg,
                ),
              0,
            );
            return (
              <Card key={dateKey} className='overflow-hidden'>
                <button
                  onClick={() =>
                    setCollapsedDays((prev) => ({
                      ...prev,
                      [dateKey]: !prev[dateKey],
                    }))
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
                      {items.length} salida{items.length !== 1 ? "s" : ""}
                    </span>
                    <span className='text-xs bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full'>
                      {dayTotalKg.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </span>
                  </div>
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
                        <table className='w-full text-sm text-gray-700 dark:text-gray-200'>
                          <thead className='bg-gray-50/50 dark:bg-gray-700/30'>
                            <tr>
                              <th className='px-3 py-2 text-left text-xs'>
                                Folio
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Tipo
                              </th>
                              <th className='px-3 py-2 text-right text-xs'>
                                Cantidad (kg)
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Cliente
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Lote Empaque
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Autoriza
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Solicita
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Chofer
                              </th>
                              <th className='px-3 py-2 text-left text-xs'>
                                Placa
                              </th>
                              <th className='px-3 py-2 text-center text-xs'>
                                Estado
                              </th>
                              <th className='px-3 py-2 text-center text-xs'>
                                Revisión
                              </th>
                              <th className='px-3 py-2 text-center text-xs'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {items.map((v) => {
                              const sc =
                                statusConfig[v.status] ||
                                statusConfig.pendiente;
                              const tc =
                                tipoSalidaConfig[v.tipoSalida] ||
                                tipoSalidaConfig.regalia;
                              const reviewStatus = getReviewStatus(v);
                              const rc =
                                reviewStatusConfig[reviewStatus] ||
                                reviewStatusConfig.sin_revisar;
                              const ReviewIcon = rc.icon;
                              return (
                                <tr
                                  key={v.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                >
                                  <td className='px-3 py-2.5 font-mono text-xs font-medium text-rose-600 dark:text-rose-400'>
                                    {v.folioVenta}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <span
                                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${tc.badge}`}
                                    >
                                      {tc.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5 text-right'>
                                    {toSafe(v.totalPesoKg).toLocaleString(
                                      "es-MX",
                                      {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                      },
                                    )}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    {v.comprador || "-"}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    {(() => {
                                      const values = [
                                        ...new Set(
                                          (v.detalles || [])
                                            .map(
                                              (d) =>
                                                d?.rezaga?.proceso?.recepcion
                                                  ?.loteProductoTerminado ||
                                                d?.rezaga?.proceso?.recepcion
                                                  ?.lote_producto_terminado ||
                                                "",
                                            )
                                            .filter(Boolean),
                                        ),
                                      ];
                                      return values.length > 0
                                        ? values.join(", ")
                                        : "-";
                                    })()}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    {v.autorizadoPor || "-"}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    {v.solicitadoPor || "-"}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    {v.chofer || "-"}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    {v.placa || "-"}
                                  </td>
                                  <td className='px-3 py-2.5 text-center'>
                                    <span
                                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                                    >
                                      {sc.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5 text-center'>
                                    <div className='flex flex-col items-center gap-1'>
                                      <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${rc.badge}`}
                                      >
                                        <ReviewIcon className='w-3.5 h-3.5' />
                                        {rc.label}
                                      </span>
                                      {canViewReviewTicket &&
                                        v.ticketTransferenciaUrl && (
                                          <a
                                            href={v.ticketTransferenciaUrl}
                                            target='_blank'
                                            rel='noreferrer'
                                            className='text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline'
                                          >
                                            Ver ticket
                                          </a>
                                        )}
                                      {canViewReviewObservations &&
                                        v.revisionObservaciones && (
                                          <button
                                            onClick={() => {
                                              setRevisionInfoTarget(v);
                                              setRevisionInfoModalOpen(true);
                                            }}
                                            className='inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline'
                                            title='Ver observaciones de revisión'
                                          >
                                            <FileText className='w-3.5 h-3.5' />
                                            Ver observaciones
                                          </button>
                                        )}
                                    </div>
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <div className='flex items-center justify-center gap-1'>
                                      {canValidate && (
                                        <button
                                          onClick={() => {
                                            setRevisionTarget(v);
                                            setRevisionModalOpen(true);
                                          }}
                                          className={`p-1.5 rounded-lg ${
                                            reviewStatus === "ok"
                                              ? "hover:bg-green-100 dark:hover:bg-green-900 text-green-600"
                                              : reviewStatus ===
                                                  "con_diferencias"
                                                ? "hover:bg-red-100 dark:hover:bg-red-900 text-red-600"
                                                : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                                          }`}
                                          title='Revisar salida'
                                        >
                                          <ShieldCheck className='w-4 h-4' />
                                        </button>
                                      )}
                                      <button
                                        onClick={() => setPrintSalida(v)}
                                        className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300'
                                        title='Imprimir nota'
                                      >
                                        <Printer className='w-4 h-4' />
                                      </button>
                                      {canEdit && (
                                        <button
                                          onClick={() => {
                                            setSelected(v);
                                            setModalOpen(true);
                                          }}
                                          className='p-1.5 hover:bg-rose-100 dark:hover:bg-rose-900 rounded-lg text-rose-600'
                                          title='Editar'
                                        >
                                          <Edit className='w-4 h-4' />
                                        </button>
                                      )}
                                      {canDelete && (
                                        <button
                                          onClick={() =>
                                            confirmDelete(
                                              `Salida ${v.folioVenta}`,
                                              async () => {
                                                await deleteSalida(v.id);
                                                alert.success(
                                                  "Salida eliminada",
                                                );
                                              },
                                            )
                                          }
                                          className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                                          title='Eliminar'
                                        >
                                          <Trash2 className='w-4 h-4' />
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
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}

      <NotaSalidaRezagaModal
        salida={printSalida}
        onClose={() => setPrintSalida(null)}
      />

      <RevisionSalidaRezagaModal
        isOpen={revisionModalOpen}
        onClose={() => {
          setRevisionModalOpen(false);
          setRevisionTarget(null);
        }}
        salida={revisionTarget}
        onSave={onSaveReview}
      />

      <RevisionObservacionesModal
        isOpen={revisionInfoModalOpen}
        onClose={() => {
          setRevisionInfoModalOpen(false);
          setRevisionInfoTarget(null);
        }}
        salida={revisionInfoTarget}
        canViewTicket={canViewReviewTicket}
      />

      <SalidaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        salida={selected}
        onSave={onSave}
        empaqueActivo={empaqueActivo}
        rezagaPendienteKg={rezagaPendienteKg}
        rezagaPendienteCount={rezagaPendienteCount}
        rezagaPendienteItems={rezagaPendienteItems}
      />

      {/* Modal de selección de tipo de exportación */}
      <AnimatePresence>
        {exportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'
            onClick={() => setExportModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6'
              onClick={(e) => e.stopPropagation()}
            >
              <div className='flex items-center justify-between mb-4'>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Exportar Excel
                </h2>
                <button
                  onClick={() => setExportModalOpen(false)}
                  className='p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400'
                >
                  <X className='w-5 h-5' />
                </button>
              </div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-5'>
                Selecciona cómo quieres exportar las{" "}
                <span className='font-semibold text-rose-600 dark:text-rose-400'>
                  {filtered.length}
                </span>{" "}
                salidas filtradas.
              </p>
              <div className='grid grid-cols-1 gap-3'>
                <button
                  onClick={handleExportConsolidado}
                  className='flex items-start gap-4 p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 hover:border-rose-400 dark:hover:border-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all text-left group'
                >
                  <div className='mt-0.5 p-2 bg-rose-100 dark:bg-rose-900/40 rounded-lg group-hover:bg-rose-200 dark:group-hover:bg-rose-900/60 transition-colors'>
                    <FileText className='w-5 h-5 text-rose-600 dark:text-rose-400' />
                  </div>
                  <div>
                    <p className='font-semibold text-gray-900 dark:text-white'>
                      Consolidado
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                      Una fila por salida con totales. Incluye productor, zona,
                      lote y folios de recepción agrupados.
                    </p>
                  </div>
                </button>
                <button
                  onClick={handleExportDetalle}
                  className='flex items-start gap-4 p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 hover:border-rose-400 dark:hover:border-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all text-left group'
                >
                  <div className='mt-0.5 p-2 bg-rose-100 dark:bg-rose-900/40 rounded-lg group-hover:bg-rose-200 dark:group-hover:bg-rose-900/60 transition-colors'>
                    <Scale className='w-5 h-5 text-rose-600 dark:text-rose-400' />
                  </div>
                  <div>
                    <p className='font-semibold text-gray-900 dark:text-white'>
                      Por folio de recepción
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                      Una fila por cada rezaga en el detalle. Muestra folio de
                      recepción, kg y cajas individuales por cada línea.
                    </p>
                  </div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SalidaRezagaEmpaqueView;

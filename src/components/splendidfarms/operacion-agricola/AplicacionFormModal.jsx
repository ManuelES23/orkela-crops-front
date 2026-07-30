import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FlaskConical,
  Leaf,
  MapPin,
  AlignLeft,
  PackagePlus,
  Trash2,
  Plus,
  Hash,
  CalendarDays,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import NuevoProductoAplicacionModal from "./NuevoProductoAplicacionModal";

/* ──────────────── helpers ─────────────────── */
const METODOS = [
  "Terrestre",
  "Aéreo",
  "Drench",
  "Drip/Goteo",
  "Aspersión manual",
  "Otro",
];

const UNIDADES = [
  "L",
  "mL",
  "kg",
  "g",
  "cc",
  "oz",
  "fl oz",
  "ppm",
  "kg/ha",
  "L/ha",
  "mL/ha",
  "g/ha",
  "cc/ha",
];

const TIPO_CONFIG = {
  agroquimico: {
    label: "Agroquímico",
    icon: FlaskConical,
    badge:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-700",
    ring: "ring-orange-400",
    dot: "bg-orange-500",
  },
  fertilizante: {
    label: "Fertilizante",
    icon: Leaf,
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700",
    ring: "ring-emerald-400",
    dot: "bg-emerald-500",
  },
};

const EMPTY_PRODUCTO_ROW = { productoId: "", dosis: "", unidadMedida: "L" };

const INITIAL_FORM = {
  fecha: new Date().toISOString().split("T")[0],
  folio: "",
  autogenerarFolio: true,
  tipoAplicacion: "agroquimico",
  productorId: "",
  zonaCultivoId: "",
  loteId: "",
  variedadId: "",
  superficieAplicada: "",
  metodoAplicacion: "",
  metodoCustom: "",
  problematica: "",
  observaciones: "",
  productos: [{ ...EMPTY_PRODUCTO_ROW }],
};

/* ──────────────── Componente Select filterable ─────────────────── */
function FilterableSelect({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  labelKey = "label",
  valueKey = "value",
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const filtered = options.filter((o) => {
    const label = typeof o === "string" ? o : o[labelKey] || "";
    return label.toLowerCase().includes(query.toLowerCase());
  });

  const selected = options.find(
    (o) => (typeof o === "string" ? o : o[valueKey]) === value,
  );
  const selectedLabel = selected
    ? typeof selected === "string"
      ? selected
      : selected[labelKey]
    : "";

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (opt) => {
    onChange(typeof opt === "string" ? opt : opt[valueKey]);
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={ref} className='relative'>
      <button
        type='button'
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg border bg-white dark:bg-gray-700 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 ${
          disabled
            ? "opacity-50 cursor-not-allowed border-gray-200 dark:border-gray-600"
            : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
        }`}
      >
        <span
          className={
            selectedLabel ? "text-gray-900 dark:text-white" : "text-gray-400"
          }
        >
          {selectedLabel || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className='absolute z-50 left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden'
          >
            <div className='p-2 border-b border-gray-100 dark:border-gray-700'>
              <input
                type='text'
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Buscar...'
                className='w-full px-2 py-1.5 text-sm rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none'
              />
            </div>
            <ul className='max-h-48 overflow-y-auto py-1'>
              {filtered.length === 0 && (
                <li className='px-3 py-2 text-sm text-gray-400'>
                  Sin resultados
                </li>
              )}
              {filtered.map((opt, i) => {
                const val = typeof opt === "string" ? opt : opt[valueKey];
                const label = typeof opt === "string" ? opt : opt[labelKey];
                return (
                  <li
                    key={i}
                    onClick={() => handleSelect(opt)}
                    className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      val === value
                        ? "font-medium text-rose-600 dark:text-rose-400"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {label}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ──────────────── Modal principal ─────────────────── */
export default function AplicacionFormModal({
  isOpen,
  onClose,
  onSave,
  aplicacion, // para edición
  productores,
  zonasCultivo,
  lotes,
  variedades,
  productosAplicacion,
  onLoadProductos,
  onCreateProducto,
  onFolioPreview,
}) {
  const isEdit = !!aplicacion;
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [folioPreview, setFolioPreview] = useState("");
  const [metodoCustom, setMetodoCustom] = useState("");
  const [subModal, setSubModal] = useState({ open: false, rowIndex: null });
  const [productoSearch, setProductoSearch] = useState("");

  // Cargar folio preview cuando se activa autogenerar
  useEffect(() => {
    if (form.autogenerarFolio && isOpen && !isEdit) {
      onFolioPreview?.().then((f) => setFolioPreview(f || ""));
    }
  }, [form.autogenerarFolio, isOpen, isEdit, onFolioPreview]);

  // Inicializar formulario
  useEffect(() => {
    if (isOpen) {
      onLoadProductos?.();
      if (isEdit && aplicacion) {
        setForm({
          fecha: aplicacion.fecha || new Date().toISOString().split("T")[0],
          folio: aplicacion.folio || "",
          autogenerarFolio: false,
          tipoAplicacion: aplicacion.tipoAplicacion || "agroquimico",
          productorId: String(aplicacion.productorId || ""),
          zonaCultivoId: String(aplicacion.zonaCultivoId || ""),
          loteId: String(aplicacion.loteId || ""),
          variedadId: String(aplicacion.variedadId || ""),
          superficieAplicada: aplicacion.superficieAplicada || "",
          metodoAplicacion: METODOS.includes(aplicacion.metodoAplicacion)
            ? aplicacion.metodoAplicacion
            : "Otro",
          metodoCustom: !METODOS.includes(aplicacion.metodoAplicacion)
            ? aplicacion.metodoAplicacion
            : "",
          problematica: aplicacion.problematica || "",
          observaciones: aplicacion.observaciones || "",
          productos: (aplicacion.detalles || []).map((d) => ({
            productoId: String(d.productoId || d.producto?.id || ""),
            dosis: String(d.dosis || ""),
            unidadMedida: d.unidadMedida || "L",
          })),
        });
        if (!METODOS.includes(aplicacion.metodoAplicacion)) {
          setMetodoCustom(aplicacion.metodoAplicacion || "");
        }
      } else {
        setForm({ ...INITIAL_FORM });
        setMetodoCustom("");
        setFolioPreview("");
      }
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isEdit]);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  // Productos filtrados por tipo
  const productosFiltrados = productosAplicacion.filter((p) => {
    const matchTipo = !form.tipoAplicacion || p.tipo === form.tipoAplicacion;
    const matchSearch =
      !productoSearch ||
      p.nombre?.toLowerCase().includes(productoSearch.toLowerCase()) ||
      p.marca?.toLowerCase().includes(productoSearch.toLowerCase());
    return matchTipo && matchSearch;
  });

  // Manejar filas de productos
  const addProductoRow = () =>
    setForm((prev) => ({
      ...prev,
      productos: [...prev.productos, { ...EMPTY_PRODUCTO_ROW }],
    }));

  const removeProductoRow = (i) =>
    setForm((prev) => ({
      ...prev,
      productos: prev.productos.filter((_, idx) => idx !== i),
    }));

  const updateProductoRow = (i, field, value) =>
    setForm((prev) => ({
      ...prev,
      productos: prev.productos.map((row, idx) =>
        idx === i ? { ...row, [field]: value } : row,
      ),
    }));

  // Sub-modal nuevo producto
  const handleOpenSubModal = (rowIndex) =>
    setSubModal({ open: true, rowIndex });
  const handleCloseSubModal = () =>
    setSubModal({ open: false, rowIndex: null });

  const handleSaveNuevoProducto = async (data) => {
    const result = await onCreateProducto(data);
    if (result?.data) {
      onLoadProductos?.();
      if (subModal.rowIndex !== null) {
        updateProductoRow(
          subModal.rowIndex,
          "productoId",
          String(result.data.id),
        );
      }
    }
    handleCloseSubModal();
  };

  // Validación
  const validate = () => {
    const e = {};
    if (!form.fecha) e.fecha = "La fecha es obligatoria.";
    if (!form.autogenerarFolio && !form.folio.trim())
      e.folio = "Ingresa un folio o activa la autogeneración.";
    if (!form.tipoAplicacion) e.tipoAplicacion = "Selecciona el tipo.";
    if (!form.productorId) e.productorId = "Selecciona el productor.";
    if (!form.problematica.trim()) e.problematica = "Describe la problemática.";
    form.productos.forEach((p, i) => {
      if (!p.productoId) e[`prod_${i}_producto`] = "Selecciona un producto.";
      if (!p.dosis || isNaN(Number(p.dosis)) || Number(p.dosis) < 0)
        e[`prod_${i}_dosis`] = "Dosis inválida.";
      if (!p.unidadMedida) e[`prod_${i}_unidad`] = "Requerido.";
    });
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    try {
      const metodoFinal =
        form.metodoAplicacion === "Otro" ? metodoCustom : form.metodoAplicacion;
      const payload = {
        fecha: form.fecha,
        autogenerarFolio: form.autogenerarFolio,
        folio: form.autogenerarFolio ? undefined : form.folio,
        tipoAplicacion: form.tipoAplicacion,
        productorId: Number(form.productorId),
        zonaCultivoId: form.zonaCultivoId ? Number(form.zonaCultivoId) : null,
        loteId: form.loteId ? Number(form.loteId) : null,
        variedadId: form.variedadId ? Number(form.variedadId) : null,
        superficieAplicada: form.superficieAplicada
          ? Number(form.superficieAplicada)
          : null,
        metodoAplicacion: metodoFinal || null,
        problematica: form.problematica.trim(),
        observaciones: form.observaciones.trim() || null,
        productos: form.productos.map((p) => ({
          productoId: Number(p.productoId),
          dosis: Number(p.dosis),
          unidadMedida: p.unidadMedida,
        })),
      };
      await onSave(payload, isEdit ? aplicacion.id : null);
      onClose();
    } catch (err) {
      setErrors({ _global: err.message || "Error al guardar." });
    } finally {
      setSaving(false);
    }
  };

  // Opciones para los selects en cascada
  // Helper: obtiene un ID comparando directo + relación, en string
  const resolveId = (directVal, relationVal) => {
    const v = directVal != null ? directVal : relationVal;
    return v != null ? String(v) : "";
  };

  // Lotes: filtrar por productorId Y/O zonaCultivoId (ambos si están seleccionados)
  const lotesFiltrados = lotes.filter((l) => {
    if (form.productorId) {
      // acepta camelCase (productorId) o snake_case (productor_id) + relación
      const loteProductor = resolveId(
        l.productorId ?? l.productor_id,
        l.productor?.id,
      );
      if (loteProductor !== form.productorId) return false;
    }
    if (form.zonaCultivoId) {
      // acepta camelCase (zonaCultivoId) o snake_case (zona_cultivo_id) + relación
      const loteZona = resolveId(
        l.zonaCultivoId ?? l.zona_cultivo_id,
        l.zonaCultivo?.id,
      );
      if (loteZona !== form.zonaCultivoId) return false;
    }
    return true;
  });

  // Las zonas NO tienen productorId directo; se derivan de los lotes del productor
  const zonasFiltradas = zonasCultivo.filter((z) => {
    if (!form.productorId) return true;
    return lotes.some(
      (l) =>
        resolveId(l.zonaCultivoId ?? l.zona_cultivo_id, l.zonaCultivo?.id) ===
          String(z.id) &&
        resolveId(l.productorId ?? l.productor_id, l.productor?.id) ===
          form.productorId,
    );
  });

  const productorOpts = productores.map((p) => ({
    value: String(p.id),
    label: [p.nombre, p.apellido].filter(Boolean).join(" "),
  }));

  const zonaOpts = zonasFiltradas.map((z) => ({
    value: String(z.id),
    label: z.nombre,
  }));

  const loteOpts = lotesFiltrados.map((l) => ({
    value: String(l.id),
    label: l.nombre || `Lote ${l.numeroLote}`,
  }));

  const variedadOpts = variedades.map((v) => ({
    value: String(v.id),
    label: v.nombre,
  }));

  const tipoConf = TIPO_CONFIG[form.tipoAplicacion] || TIPO_CONFIG.agroquimico;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className='fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto'>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='fixed inset-0 bg-black/60'
              onClick={onClose}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className='relative z-10 w-full max-w-3xl my-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl'
            >
              {/* Header */}
              <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700'>
                <div className='flex items-center gap-3'>
                  <div
                    className={`p-2.5 rounded-xl ${form.tipoAplicacion === "fertilizante" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-orange-100 dark:bg-orange-900/30"}`}
                  >
                    {form.tipoAplicacion === "fertilizante" ? (
                      <Leaf className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
                    ) : (
                      <FlaskConical className='w-5 h-5 text-orange-600 dark:text-orange-400' />
                    )}
                  </div>
                  <div>
                    <h2 className='font-semibold text-gray-900 dark:text-white'>
                      {isEdit ? "Editar Aplicación" : "Nueva Aplicación"}
                    </h2>
                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                      Registra los productos aplicados al lote
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className='p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
                >
                  <X className='w-5 h-5' />
                </button>
              </div>

              <form onSubmit={handleSubmit} className='p-5 space-y-6'>
                {errors._global && (
                  <div className='p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm text-red-600 dark:text-red-400'>
                    {errors._global}
                  </div>
                )}

                {/* ── SECCIÓN 1: Identificación ── */}
                <section>
                  <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 flex items-center gap-2'>
                    <Hash className='w-3.5 h-3.5' /> Identificación
                  </h3>
                  <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                    {/* Fecha */}
                    <div>
                      <label
                        htmlFor='apl-fecha'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                      >
                        <CalendarDays className='w-3.5 h-3.5 inline mr-1' />
                        Fecha <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='apl-fecha'
                        type='date'
                        value={form.fecha}
                        onChange={(e) => setField("fecha", e.target.value)}
                        className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${errors.fecha ? "border-red-400" : "border-gray-200 dark:border-gray-600"}`}
                      />
                      {errors.fecha && (
                        <p className='mt-1 text-xs text-red-500'>
                          {errors.fecha}
                        </p>
                      )}
                    </div>

                    {/* Folio */}
                    <div className='sm:col-span-2'>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Folio
                      </label>
                      <div className='flex items-center gap-2'>
                        <input
                          type='text'
                          value={
                            form.autogenerarFolio ? folioPreview : form.folio
                          }
                          onChange={(e) => setField("folio", e.target.value)}
                          disabled={form.autogenerarFolio}
                          placeholder={
                            form.autogenerarFolio
                              ? "Se autogenerará…"
                              : "APL-2026-0001"
                          }
                          className={`flex-1 px-3 py-2 text-sm rounded-lg border bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-colors ${
                            form.autogenerarFolio
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                          } ${errors.folio ? "border-red-400" : "border-gray-200 dark:border-gray-600"}`}
                        />
                        <label className='flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 cursor-pointer shrink-0'>
                          <input
                            type='checkbox'
                            checked={form.autogenerarFolio}
                            onChange={(e) =>
                              setField("autogenerarFolio", e.target.checked)
                            }
                            className='rounded accent-rose-500'
                          />
                          Autogenerar
                        </label>
                      </div>
                      {errors.folio && (
                        <p className='mt-1 text-xs text-red-500'>
                          {errors.folio}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tipo de aplicación */}
                  <div className='mt-4'>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Tipo de aplicación <span className='text-red-500'>*</span>
                    </label>
                    <div className='grid grid-cols-2 gap-3'>
                      {Object.entries(TIPO_CONFIG).map(([key, conf]) => {
                        const Icon = conf.icon;
                        const active = form.tipoAplicacion === key;
                        return (
                          <button
                            key={key}
                            type='button'
                            onClick={() => setField("tipoAplicacion", key)}
                            className={`flex items-center gap-3 p-3 rounded-xl border-2 font-medium transition-all ${
                              active
                                ? `${conf.badge} border-current`
                                : "border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500"
                            }`}
                          >
                            <Icon className='w-5 h-5 shrink-0' />
                            {conf.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* ── SECCIÓN 2: Ubicación ── */}
                <section>
                  <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 flex items-center gap-2'>
                    <MapPin className='w-3.5 h-3.5' /> Ubicación
                  </h3>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {/* Productor */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Productor <span className='text-red-500'>*</span>
                      </label>
                      <FilterableSelect
                        options={productorOpts}
                        value={form.productorId}
                        onChange={(v) => {
                          setField("productorId", v);
                          setField("zonaCultivoId", "");
                          setField("loteId", "");
                        }}
                        placeholder='Seleccionar productor'
                      />
                      {errors.productorId && (
                        <p className='mt-1 text-xs text-red-500'>
                          {errors.productorId}
                        </p>
                      )}
                    </div>

                    {/* Zona de cultivo */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Zona de cultivo
                      </label>
                      <FilterableSelect
                        options={zonaOpts}
                        value={form.zonaCultivoId}
                        onChange={(v) => {
                          setField("zonaCultivoId", v);
                          setField("loteId", "");
                        }}
                        placeholder='Seleccionar zona'
                        disabled={
                          !form.productorId && zonasCultivo.length === 0
                        }
                      />
                    </div>

                    {/* Lote */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Lote / Huerta
                      </label>
                      <FilterableSelect
                        options={loteOpts}
                        value={form.loteId}
                        onChange={(v) => setField("loteId", v)}
                        placeholder='Seleccionar lote'
                        disabled={!form.productorId}
                      />
                    </div>

                    {/* Variedad */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Variedad
                      </label>
                      <FilterableSelect
                        options={variedadOpts}
                        value={form.variedadId}
                        onChange={(v) => setField("variedadId", v)}
                        placeholder='Seleccionar variedad'
                      />
                    </div>

                    {/* Superficie */}
                    <div>
                      <label
                        htmlFor='apl-sup'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                      >
                        Superficie aplicada (ha)
                      </label>
                      <input
                        id='apl-sup'
                        type='number'
                        step='0.01'
                        min='0'
                        value={form.superficieAplicada}
                        onChange={(e) =>
                          setField("superficieAplicada", e.target.value)
                        }
                        placeholder='0.00'
                        className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500'
                      />
                    </div>

                    {/* Método de aplicación */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Método de aplicación
                      </label>
                      <select
                        value={form.metodoAplicacion}
                        onChange={(e) =>
                          setField("metodoAplicacion", e.target.value)
                        }
                        className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500'
                      >
                        <option value=''>Seleccionar…</option>
                        {METODOS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      {form.metodoAplicacion === "Otro" && (
                        <input
                          type='text'
                          value={metodoCustom}
                          onChange={(e) => setMetodoCustom(e.target.value)}
                          placeholder='Especificar método…'
                          className='mt-2 w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500'
                        />
                      )}
                    </div>
                  </div>
                </section>

                {/* ── SECCIÓN 3: Contexto ── */}
                <section>
                  <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 flex items-center gap-2'>
                    <AlignLeft className='w-3.5 h-3.5' /> Contexto
                  </h3>
                  <div className='space-y-4'>
                    <div>
                      <label
                        htmlFor='apl-problematica'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                      >
                        Problemática <span className='text-red-500'>*</span>
                      </label>
                      <textarea
                        id='apl-problematica'
                        rows={3}
                        value={form.problematica}
                        onChange={(e) =>
                          setField("problematica", e.target.value)
                        }
                        placeholder='Describe la problemática que originó esta aplicación…'
                        className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none ${errors.problematica ? "border-red-400" : "border-gray-200 dark:border-gray-600"}`}
                      />
                      {errors.problematica && (
                        <p className='mt-1 text-xs text-red-500'>
                          {errors.problematica}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor='apl-obs'
                        className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                      >
                        Observaciones{" "}
                        <span className='text-gray-400 font-normal text-xs'>
                          (opcional)
                        </span>
                      </label>
                      <textarea
                        id='apl-obs'
                        rows={2}
                        value={form.observaciones}
                        onChange={(e) =>
                          setField("observaciones", e.target.value)
                        }
                        placeholder='Observaciones adicionales…'
                        className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none'
                      />
                    </div>
                  </div>
                </section>

                {/* ── SECCIÓN 4: Productos aplicados ── */}
                <section>
                  <div className='flex items-center justify-between mb-3'>
                    <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-2'>
                      <PackagePlus className='w-3.5 h-3.5' /> Productos
                      aplicados
                      <span
                        className={`ml-1 px-2 py-0.5 rounded-full text-xs font-medium ${tipoConf.badge}`}
                      >
                        {form.productos.length}
                      </span>
                    </h3>
                    <div className='flex items-center gap-2'>
                      <button
                        type='button'
                        onClick={() =>
                          handleOpenSubModal(form.productos.length - 1)
                        }
                        className='flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 hover:bg-violet-100 dark:hover:bg-violet-900/30 rounded-lg transition-colors'
                      >
                        <Plus className='w-3.5 h-3.5' />
                        Nuevo producto
                      </button>
                      <button
                        type='button'
                        onClick={addProductoRow}
                        className='flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-lg transition-colors'
                      >
                        <Plus className='w-3.5 h-3.5' />
                        Agregar fila
                      </button>
                    </div>
                  </div>

                  {/* Búsqueda de producto */}
                  <input
                    type='text'
                    value={productoSearch}
                    onChange={(e) => setProductoSearch(e.target.value)}
                    placeholder='Filtrar productos en selects…'
                    className='mb-3 w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-rose-400'
                  />

                  {/* Header de columnas */}
                  <div className='grid grid-cols-[1fr_7rem_7rem_2rem] gap-2 px-1 mb-1'>
                    <span className='text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Producto
                    </span>
                    <span className='text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Dosis
                    </span>
                    <span className='text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Unidad
                    </span>
                    <span></span>
                  </div>

                  {/* Filas de productos (div, no table → dropdowns no se clipean) */}
                  <div className='space-y-2'>
                    {form.productos.map((row, i) => (
                      <div
                        key={i}
                        className='grid grid-cols-[1fr_7rem_7rem_2rem] gap-2 items-start'
                      >
                        {/* Producto */}
                        <div>
                          <FilterableSelect
                            options={productosFiltrados.map((p) => ({
                              value: String(p.id),
                              label:
                                p.nombre + (p.marca ? ` (${p.marca})` : ""),
                            }))}
                            value={row.productoId}
                            onChange={(v) =>
                              updateProductoRow(i, "productoId", v)
                            }
                            placeholder='Buscar producto…'
                          />
                          {errors[`prod_${i}_producto`] && (
                            <p className='mt-0.5 text-xs text-red-500'>
                              {errors[`prod_${i}_producto`]}
                            </p>
                          )}
                        </div>

                        {/* Dosis */}
                        <div>
                          <input
                            type='number'
                            step='0.0001'
                            min='0'
                            value={row.dosis}
                            onChange={(e) =>
                              updateProductoRow(i, "dosis", e.target.value)
                            }
                            placeholder='0.00'
                            className={`w-full px-2 py-2 text-sm rounded-lg border bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-rose-400 ${
                              errors[`prod_${i}_dosis`]
                                ? "border-red-400"
                                : "border-gray-200 dark:border-gray-600"
                            }`}
                          />
                        </div>

                        {/* Unidad */}
                        <div>
                          <select
                            value={row.unidadMedida}
                            onChange={(e) =>
                              updateProductoRow(
                                i,
                                "unidadMedida",
                                e.target.value,
                              )
                            }
                            className='w-full px-2 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-rose-400'
                          >
                            {UNIDADES.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Eliminar */}
                        <div className='flex items-center pt-0.5'>
                          {form.productos.length > 1 && (
                            <button
                              type='button'
                              onClick={() => removeProductoRow(i)}
                              className='p-1 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                              title='Eliminar'
                            >
                              <Trash2 className='w-3.5 h-3.5' />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Footer */}
                <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                  <button
                    type='button'
                    onClick={onClose}
                    className='px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors'
                  >
                    Cancelar
                  </button>
                  <button
                    type='submit'
                    disabled={saving}
                    className='px-6 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-lg transition-colors'
                  >
                    {saving
                      ? "Guardando..."
                      : isEdit
                        ? "Actualizar"
                        : "Registrar aplicación"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sub-modal nuevo producto */}
      <NuevoProductoAplicacionModal
        isOpen={subModal.open}
        onClose={handleCloseSubModal}
        onSave={handleSaveNuevoProducto}
        initialTipo={form.tipoAplicacion}
      />
    </>
  );
}

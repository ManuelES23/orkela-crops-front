import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  Search,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  Leaf,
  Package,
} from "lucide-react";
import { useCatalogosOA } from "../../../hooks/splendidfarms/operacion-agricola/agricola";

const PRIORIDADES = [
  { value: "baja", label: "Baja", color: "text-blue-600" },
  { value: "media", label: "Media", color: "text-yellow-600" },
  { value: "alta", label: "Alta", color: "text-orange-600" },
  { value: "urgente", label: "Urgente", color: "text-red-600" },
];

/* ───── Buscador de productos ───── */
const ProductSearch = ({ value, onChange, productos, onSearch, loading }) => {
  const [searchText, setSearchText] = useState(value?.name || "");
  const [showDropdown, setShowDropdown] = useState(false);
  const ref = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target))
        setShowDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (text) => {
    setSearchText(text);
    onChange({ id: null, name: text }); // libre
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (text.length >= 2) {
        onSearch(text);
        setShowDropdown(true);
      } else setShowDropdown(false);
    }, 300);
  };

  const handleSelect = (product) => {
    onChange(product);
    setSearchText(product.name);
    setShowDropdown(false);
  };

  return (
    <div ref={ref} className='relative'>
      <div className='relative'>
        <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
        <input
          type='text'
          value={searchText}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => searchText.length >= 2 && setShowDropdown(true)}
          placeholder='Buscar producto...'
          className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
        />
      </div>
      {showDropdown && (
        <div className='absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-48 overflow-y-auto'>
          {loading ? (
            <div className='p-3 text-sm text-gray-500 text-center'>
              Buscando...
            </div>
          ) : productos.length === 0 ? (
            <div className='p-3 text-sm text-gray-500 text-center'>
              Sin resultados
            </div>
          ) : (
            productos.map((p) => (
              <button
                key={p.id}
                type='button'
                onClick={() => handleSelect(p)}
                className='block w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-gray-600'
              >
                <span className='font-medium text-gray-800 dark:text-white'>
                  {p.name}
                </span>
                <span className='ml-2 text-xs text-gray-400'>{p.code}</span>
                {p.costPrice && (
                  <span className='ml-1 text-xs text-green-500'>
                    ${p.costPrice}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ───── Fila de detalle ───── */
const DetalleRow = ({
  detalle,
  index,
  onUpdate,
  onRemove,
  etapas,
  lotes,
  productos,
  unidades,
  onSearchProductos,
  loadingProductos,
}) => {
  const updateField = (field, value) => {
    onUpdate(index, { ...detalle, [field]: value });
  };

  const handleProductSelect = (product) => {
    updateField("productId", product.id);
    updateField("nombreProducto", product.name || "");
    if (product.costPrice) updateField("precioEstimado", product.costPrice);
    if (product.unit?.id) updateField("unitId", product.unit.id);
  };

  // Auto-fill loteId when etapa is selected
  const handleEtapaChange = (etapaId) => {
    updateField("etapaId", etapaId || null);
    if (etapaId) {
      const etapa = etapas.find((e) => String(e.id) === String(etapaId));
      if (etapa?.lote?.id || etapa?.loteId) {
        updateField("loteId", etapa.lote?.id || etapa.loteId);
      }
    }
  };

  return (
    <div className='p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-2'>
      <div className='flex items-start gap-2'>
        <span className='mt-2 text-xs font-bold text-gray-400 w-5 text-center shrink-0'>
          {index + 1}
        </span>
        <div className='flex-1 space-y-2'>
          {/* Producto */}
          <ProductSearch
            value={
              detalle.productId
                ? { id: detalle.productId, name: detalle.nombreProducto }
                : null
            }
            onChange={handleProductSelect}
            productos={productos}
            onSearch={onSearchProductos}
            loading={loadingProductos}
          />

          <div className='grid grid-cols-4 gap-2'>
            {/* Cantidad */}
            <input
              type='number'
              value={detalle.cantidad || ""}
              onChange={(e) => updateField("cantidad", e.target.value)}
              placeholder='Cantidad'
              min='0.01'
              step='0.01'
              className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
            />
            {/* Unidad */}
            <select
              value={detalle.unitId || ""}
              onChange={(e) => updateField("unitId", e.target.value || null)}
              className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
            >
              <option value=''>Unidad</option>
              {unidades.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.abbreviation}
                </option>
              ))}
            </select>
            {/* Precio estimado */}
            <input
              type='number'
              value={detalle.precioEstimado || ""}
              onChange={(e) => updateField("precioEstimado", e.target.value)}
              placeholder='Precio est.'
              min='0'
              step='0.01'
              className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
            />
            {/* Subtotal */}
            <div className='flex items-center justify-end px-2 text-sm font-medium text-green-600'>
              {detalle.cantidad && detalle.precioEstimado
                ? `$${(detalle.cantidad * detalle.precioEstimado).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`
                : "—"}
            </div>
          </div>

          {/* Asignación agrícola */}
          <div className='grid grid-cols-2 gap-2'>
            <select
              value={detalle.etapaId || ""}
              onChange={(e) => handleEtapaChange(e.target.value)}
              className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
            >
              <option value=''>Etapa (para costeo)</option>
              {etapas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.lote?.nombre || ""} — {e.nombre}
                </option>
              ))}
            </select>
            <select
              value={detalle.loteId || ""}
              onChange={(e) => updateField("loteId", e.target.value || null)}
              className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
            >
              <option value=''>Lote</option>
              {lotes.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type='button'
          onClick={() => onRemove(index)}
          className='mt-2 p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors shrink-0'
        >
          <Trash2 className='w-4 h-4' />
        </button>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════
   MODAL PRINCIPAL
   ═══════════════════════════════════ */
export default function RequisicionFormModal({
  isOpen,
  onClose,
  requisicion, // null = crear, object = editar
  onSave,
  etapas = [],
  lotes = [],
  fromRecomendaciones = null, // array de recomendaciones pre-cargadas desde visita
}) {
  const {
    productos,
    unidades,
    loadingProductos,
    fetchProductos,
    fetchUnidades,
  } = useCatalogosOA();

  const [fechaSolicitud, setFechaSolicitud] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [prioridad, setPrioridad] = useState("media");
  const [justificacion, setJustificacion] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [detalles, setDetalles] = useState([]);
  const [saving, setSaving] = useState(false);

  // Cargar unidades al abrir
  useEffect(() => {
    if (isOpen) fetchUnidades();
  }, [isOpen, fetchUnidades]);

  // Reset/populate al abrir
  useEffect(() => {
    if (!isOpen) return;

    if (requisicion) {
      // Editar
      setFechaSolicitud(
        requisicion.fechaSolicitud?.split("T")[0] ||
          requisicion.fechaSolicitud ||
          "",
      );
      setPrioridad(requisicion.prioridad || "media");
      setJustificacion(requisicion.justificacion || "");
      setObservaciones(requisicion.observaciones || "");
      setDetalles(
        (requisicion.detalles || []).map((d) => ({
          productId: d.productId || d.product?.id || null,
          nombreProducto: d.nombreProducto || d.product?.name || "",
          cantidad: d.cantidad || "",
          unitId: d.unitId || d.unit?.id || "",
          precioEstimado: d.precioEstimado || "",
          etapaId: d.etapaId || d.etapa?.id || null,
          loteId: d.loteId || d.lote?.id || d.etapa?.loteId || null,
          visitaCampoRecomendacionId: d.visitaCampoRecomendacionId || null,
          observaciones: d.observaciones || "",
        })),
      );
    } else if (fromRecomendaciones && fromRecomendaciones.length > 0) {
      // Auto-fill from visita recommendations
      setFechaSolicitud(new Date().toISOString().split("T")[0]);
      setPrioridad(getMaxPrioridad(fromRecomendaciones));
      setJustificacion("");
      setObservaciones("");
      setDetalles(
        fromRecomendaciones.map((r) => ({
          productId: r.productId || r.product?.id || null,
          nombreProducto: r.nombreProducto || r.product?.name || "",
          cantidad: r.dosis || "",
          unitId: r.unitId || r.unit?.id || "",
          precioEstimado: r.product?.costPrice || "",
          etapaId: r.etapaId || null,
          loteId: r.loteId || null,
          visitaCampoRecomendacionId: r.id || null,
          observaciones: "",
        })),
      );
    } else {
      // Crear vacía
      setFechaSolicitud(new Date().toISOString().split("T")[0]);
      setPrioridad("media");
      setJustificacion("");
      setObservaciones("");
      setDetalles([emptyDetalle()]);
    }
  }, [isOpen, requisicion, fromRecomendaciones]);

  const emptyDetalle = () => ({
    productId: null,
    nombreProducto: "",
    cantidad: "",
    unitId: "",
    precioEstimado: "",
    etapaId: null,
    loteId: null,
    visitaCampoRecomendacionId: null,
    observaciones: "",
  });

  const getMaxPrioridad = (recs) => {
    const order = { urgente: 4, alta: 3, media: 2, baja: 1 };
    let max = "media";
    recs.forEach((r) => {
      if (order[r.prioridad] > (order[max] || 0)) max = r.prioridad;
    });
    return max;
  };

  const addDetalle = () => setDetalles((prev) => [...prev, emptyDetalle()]);

  const updateDetalle = (idx, newDet) => {
    setDetalles((prev) => {
      const copy = [...prev];
      copy[idx] = newDet;
      return copy;
    });
  };

  const removeDetalle = (idx) => {
    setDetalles((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalEstimado = detalles.reduce((sum, d) => {
    const sub =
      (parseFloat(d.cantidad) || 0) * (parseFloat(d.precioEstimado) || 0);
    return sum + sub;
  }, 0);

  const handleSubmit = async () => {
    const validDetalles = detalles.filter(
      (d) => d.nombreProducto && d.cantidad,
    );
    if (validDetalles.length === 0) return;

    setSaving(true);
    try {
      const payload = {
        fechaSolicitud,
        prioridad,
        justificacion: justificacion || null,
        observaciones: observaciones || null,
        detalles: validDetalles.map((d) => ({
          productId: d.productId || null,
          nombreProducto: d.nombreProducto,
          cantidad: parseFloat(d.cantidad),
          unitId: d.unitId || null,
          precioEstimado: d.precioEstimado
            ? parseFloat(d.precioEstimado)
            : null,
          etapaId: d.etapaId || null,
          loteId: d.loteId || null,
          visitaCampoRecomendacionId: d.visitaCampoRecomendacionId || null,
          observaciones: d.observaciones || null,
        })),
      };
      await onSave(payload, requisicion?.id);
      onClose();
    } catch (err) {
      console.error("Error saving requisicion:", err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto'>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl my-4 overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-750'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <ShoppingCart className='w-5 h-5 text-orange-500' />
              {requisicion
                ? "Editar Requisición"
                : "Nueva Requisición de Campo"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              Solicitud de compra de insumos agrícolas
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg text-gray-500'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Content */}
        <div className='max-h-[70vh] overflow-y-auto p-5 space-y-5'>
          {/* Cabecera */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha Solicitud <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={fechaSolicitud}
                onChange={(e) => setFechaSolicitud(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Prioridad <span className='text-red-500'>*</span>
              </label>
              <select
                value={prioridad}
                onChange={(e) => setPrioridad(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              >
                {PRIORIDADES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Justificación
            </label>
            <textarea
              value={justificacion}
              onChange={(e) => setJustificacion(e.target.value)}
              rows={2}
              placeholder='Justificación de la requisición...'
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm resize-none'
            />
          </div>

          {/* Detalles */}
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <Package className='w-4 h-4 text-orange-500' />
                Productos ({detalles.length})
              </h3>
              <button
                type='button'
                onClick={addDetalle}
                className='flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700 font-medium'
              >
                <Plus className='w-4 h-4' /> Agregar
              </button>
            </div>

            {detalles.map((det, idx) => (
              <DetalleRow
                key={idx}
                detalle={det}
                index={idx}
                onUpdate={updateDetalle}
                onRemove={removeDetalle}
                etapas={etapas}
                lotes={lotes}
                productos={productos}
                unidades={unidades}
                onSearchProductos={fetchProductos}
                loadingProductos={loadingProductos}
              />
            ))}
          </div>

          {/* Total estimado */}
          {totalEstimado > 0 && (
            <div className='flex justify-end p-3 bg-green-50 dark:bg-green-900/20 rounded-lg'>
              <span className='text-sm text-gray-600 dark:text-gray-400'>
                Total Estimado:
              </span>
              <span className='ml-2 text-lg font-bold text-green-600'>
                $
                {totalEstimado.toLocaleString("es-MX", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          )}

          {/* Observaciones */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              rows={2}
              placeholder='Observaciones adicionales...'
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm resize-none'
            />
          </div>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-between p-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            disabled={saving}
            className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              saving ||
              detalles.filter((d) => d.nombreProducto && d.cantidad).length ===
                0
            }
            className='px-5 py-2.5 bg-linear-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-orange-600/20'
          >
            {saving
              ? "Guardando..."
              : requisicion
                ? "Actualizar"
                : "Crear Requisición"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

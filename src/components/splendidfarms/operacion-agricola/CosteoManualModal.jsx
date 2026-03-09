import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, DollarSign, Search, Tag } from "lucide-react";
import { useCatalogosOA } from "../../../hooks/splendidfarms/operacion-agricola/agricola";

const CATEGORIAS = [
  { value: "fertilizante", label: "Fertilizante" },
  { value: "agroquimico", label: "Agroquímico" },
  { value: "semilla", label: "Semilla" },
  { value: "mano_de_obra", label: "Mano de Obra" },
  { value: "maquinaria", label: "Maquinaria" },
  { value: "riego", label: "Riego" },
  { value: "transporte", label: "Transporte" },
  { value: "empaque", label: "Empaque" },
  { value: "otro", label: "Otro" },
];

export default function CosteoManualModal({
  isOpen,
  onClose,
  costeo, // null = crear, object = editar
  onSave,
  etapas = [],
  lotes = [],
}) {
  const {
    productos,
    unidades,
    loadingProductos,
    fetchProductos,
    fetchUnidades,
  } = useCatalogosOA();

  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [productId, setProductId] = useState(null);
  const [productSearch, setProductSearch] = useState("");
  const [showProducts, setShowProducts] = useState(false);
  const [cantidad, setCantidad] = useState("");
  const [unitId, setUnitId] = useState("");
  const [costoUnitario, setCostoUnitario] = useState("");
  const [costoTotal, setCostoTotal] = useState("");
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [loteId, setLoteId] = useState("");
  const [etapaId, setEtapaId] = useState("");
  const [notas, setNotas] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) fetchUnidades();
  }, [isOpen, fetchUnidades]);

  useEffect(() => {
    if (!isOpen) return;
    if (costeo) {
      setDescripcion(costeo.descripcion || "");
      setCategoria(costeo.categoria || "");
      setProductId(costeo.productId || costeo.product?.id || null);
      setProductSearch(costeo.product?.name || "");
      setCantidad(costeo.cantidad || "");
      setUnitId(costeo.unitId || costeo.unit?.id || "");
      setCostoUnitario(costeo.costoUnitario || "");
      setCostoTotal(costeo.costoTotal || "");
      setFecha(costeo.fecha?.split("T")[0] || costeo.fecha || "");
      setLoteId(costeo.loteId || costeo.lote?.id || "");
      setEtapaId(costeo.etapaId || costeo.etapa?.id || "");
      setNotas(costeo.notas || "");
    } else {
      setDescripcion("");
      setCategoria("");
      setProductId(null);
      setProductSearch("");
      setCantidad("");
      setUnitId("");
      setCostoUnitario("");
      setCostoTotal("");
      setFecha(new Date().toISOString().split("T")[0]);
      setLoteId("");
      setEtapaId("");
      setNotas("");
    }
  }, [isOpen, costeo]);

  // Auto-calculate costoTotal
  useEffect(() => {
    if (cantidad && costoUnitario) {
      setCostoTotal(
        (parseFloat(cantidad) * parseFloat(costoUnitario)).toFixed(2),
      );
    }
  }, [cantidad, costoUnitario]);

  const handleEtapaChange = (val) => {
    setEtapaId(val);
    if (val) {
      const etapa = etapas.find((e) => String(e.id) === String(val));
      if (etapa?.lote?.id || etapa?.loteId) {
        setLoteId(String(etapa.lote?.id || etapa.loteId));
      }
    }
  };

  const handleProductSearch = (text) => {
    setProductSearch(text);
    setProductId(null);
    if (text.length >= 2) {
      fetchProductos(text);
      setShowProducts(true);
    } else {
      setShowProducts(false);
    }
  };

  const handleProductSelect = (p) => {
    setProductId(p.id);
    setProductSearch(p.name);
    setDescripcion(descripcion || p.name);
    if (p.costPrice) setCostoUnitario(String(p.costPrice));
    if (p.unit?.id) setUnitId(String(p.unit.id));
    setShowProducts(false);
  };

  const handleSubmit = async () => {
    if (!descripcion || !costoTotal || !fecha) return;
    setSaving(true);
    try {
      const payload = {
        descripcion,
        categoria: categoria || null,
        productId: productId || null,
        cantidad: cantidad ? parseFloat(cantidad) : null,
        unitId: unitId || null,
        costoUnitario: costoUnitario ? parseFloat(costoUnitario) : null,
        costoTotal: parseFloat(costoTotal),
        fecha,
        loteId: loteId || null,
        etapaId: etapaId || null,
        notas: notas || null,
      };
      await onSave(payload, costeo?.id);
      onClose();
    } catch (err) {
      console.error("Error saving costeo:", err);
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
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg my-4'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-750'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <DollarSign className='w-5 h-5 text-emerald-500' />
              {costeo ? "Editar Costo" : "Registrar Costo Manual"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              Registro manual de costo agrícola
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
        <div className='max-h-[65vh] overflow-y-auto p-5 space-y-4'>
          {/* Descripción */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Descripción <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder='Ej: Fertilización foliar lote A3'
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
            />
          </div>

          {/* Categoría + Fecha */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                <Tag className='w-3.5 h-3.5 inline mr-1' />
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              >
                <option value=''>Sin categoría</option>
                {CATEGORIAS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
            </div>
          </div>

          {/* Producto */}
          <div className='relative'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Producto (opcional)
            </label>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                value={productSearch}
                onChange={(e) => handleProductSearch(e.target.value)}
                onFocus={() =>
                  productSearch.length >= 2 && setShowProducts(true)
                }
                placeholder='Buscar producto...'
                className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
            </div>
            {showProducts && (
              <div className='absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-36 overflow-y-auto'>
                {loadingProductos ? (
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
                      onClick={() => handleProductSelect(p)}
                      className='block w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-gray-600'
                    >
                      <span className='font-medium text-gray-800 dark:text-white'>
                        {p.name}
                      </span>
                      {p.costPrice && (
                        <span className='ml-2 text-xs text-green-500'>
                          ${p.costPrice}
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Cantidad + Unidad + Costo unitario */}
          <div className='grid grid-cols-3 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Cantidad
              </label>
              <input
                type='number'
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                min='0'
                step='0.01'
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Unidad
              </label>
              <select
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              >
                <option value=''>—</option>
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.abbreviation}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Costo Unit.
              </label>
              <input
                type='number'
                value={costoUnitario}
                onChange={(e) => setCostoUnitario(e.target.value)}
                min='0'
                step='0.01'
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
            </div>
          </div>

          {/* Costo Total */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Costo Total <span className='text-red-500'>*</span>
            </label>
            <div className='relative'>
              <DollarSign className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500' />
              <input
                type='number'
                value={costoTotal}
                onChange={(e) => setCostoTotal(e.target.value)}
                min='0'
                step='0.01'
                placeholder='0.00'
                className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm font-medium'
              />
            </div>
          </div>

          {/* Asignación agrícola */}
          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Etapa
              </label>
              <select
                value={etapaId}
                onChange={(e) => handleEtapaChange(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              >
                <option value=''>Sin etapa</option>
                {etapas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.lote?.nombre || ""} — {e.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Lote
              </label>
              <select
                value={loteId}
                onChange={(e) => setLoteId(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              >
                <option value=''>Sin lote</option>
                {lotes.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Notas
            </label>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={2}
              placeholder='Notas adicionales...'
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
            disabled={saving || !descripcion || !costoTotal || !fecha}
            className='px-5 py-2.5 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-emerald-600/20'
          >
            {saving
              ? "Guardando..."
              : costeo
                ? "Actualizar"
                : "Registrar Costo"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  FileText,
  Truck,
  Calendar,
  DollarSign,
  AlertTriangle,
} from "lucide-react";

const STATUS_COLORS = {
  baja: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  media:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  alta: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  urgente: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

export default function GenerarOrdenModal({
  isOpen,
  onClose,
  requisicion,
  suppliers = [],
  onGenerar,
  loadingSuppliers,
}) {
  const [supplierId, setSupplierId] = useState("");
  const [orderDate, setOrderDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [detallesOverride, setDetallesOverride] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !requisicion) return;
    setOrderDate(new Date().toISOString().split("T")[0]);
    setSupplierId("");
    setDetallesOverride(
      (requisicion.detalles || []).map((d) => ({
        id: d.id,
        nombreProducto: d.nombreProducto || d.product?.name || "",
        cantidad: d.cantidad,
        precioEstimado:
          d.precioEstimado || d.subtotalEstimado / d.cantidad || "",
        unitAbbr: d.unit?.abbreviation || "",
      })),
    );
  }, [isOpen, requisicion]);

  const total = detallesOverride.reduce(
    (sum, d) =>
      sum + (parseFloat(d.cantidad) || 0) * (parseFloat(d.precioEstimado) || 0),
    0,
  );

  const handleSubmit = async () => {
    if (!supplierId) return;
    setSaving(true);
    try {
      const payload = {
        supplierId: parseInt(supplierId),
        orderDate,
        detallesOverride: detallesOverride.map((d) => ({
          id: d.id,
          precioEstimado: parseFloat(d.precioEstimado) || 0,
        })),
      };
      await onGenerar(requisicion.id, payload);
      onClose();
    } catch (err) {
      console.error("Error generating PO:", err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !requisicion) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto'>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-xl my-4'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-50 to-blue-50 dark:from-gray-800 dark:to-gray-750'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <FileText className='w-5 h-5 text-indigo-500' />
              Generar Orden de Compra
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              {requisicion.numeroRequisicion}
              <span
                className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[requisicion.prioridad] || ""}`}
              >
                {requisicion.prioridadLabel}
              </span>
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
          {/* Alert */}
          <div className='flex gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800'>
            <AlertTriangle className='w-5 h-5 text-amber-500 shrink-0 mt-0.5' />
            <p className='text-sm text-amber-700 dark:text-amber-300'>
              Esto creará una orden de compra y registrará el costo en el costeo
              agrícola. La requisición quedará como &quot;Orden Generada&quot;.
            </p>
          </div>

          {/* Proveedor */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              <Truck className='w-4 h-4 inline mr-1' />
              Proveedor <span className='text-red-500'>*</span>
            </label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
            >
              <option value=''>Seleccionar proveedor...</option>
              {loadingSuppliers ? (
                <option disabled>Cargando...</option>
              ) : (
                suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName || s.tradeName}{" "}
                    {s.hasCreditLine ? "💳" : ""}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Fecha OC */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              <Calendar className='w-4 h-4 inline mr-1' />
              Fecha de la Orden
            </label>
            <input
              type='date'
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
            />
          </div>

          {/* Detalles */}
          <div>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
              Productos ({detallesOverride.length})
            </h3>
            <div className='space-y-2 max-h-48 overflow-y-auto'>
              {detallesOverride.map((d, idx) => (
                <div
                  key={idx}
                  className='flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/30 rounded-lg text-sm'
                >
                  <span className='flex-1 text-gray-800 dark:text-white font-medium truncate'>
                    {d.nombreProducto}
                  </span>
                  <span className='text-gray-500 w-16 text-right'>
                    {d.cantidad} {d.unitAbbr}
                  </span>
                  <div className='w-28'>
                    <input
                      type='number'
                      value={d.precioEstimado}
                      onChange={(e) => {
                        const n = [...detallesOverride];
                        n[idx] = { ...n[idx], precioEstimado: e.target.value };
                        setDetallesOverride(n);
                      }}
                      placeholder='Precio'
                      min='0'
                      step='0.01'
                      className='w-full px-2 py-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm text-right'
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className='flex justify-end p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg'>
            <DollarSign className='w-5 h-5 text-indigo-500 mr-1' />
            <span className='text-sm text-gray-600 dark:text-gray-400'>
              Total OC:
            </span>
            <span className='ml-2 text-lg font-bold text-indigo-600'>
              ${total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </span>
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
            disabled={saving || !supplierId}
            className='px-5 py-2.5 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-indigo-600/20'
          >
            {saving ? "Generando..." : "Generar Orden de Compra"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

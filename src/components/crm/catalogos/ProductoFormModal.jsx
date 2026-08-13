import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Package, DollarSign, FileText, Loader2 } from "lucide-react";

/**
 * ProductoFormModal
 * Modal estándar Sentinel para crear/editar productos/servicios del CRM.
 */
const UNIDADES = [
  { value: "pieza", label: "Pieza" },
  { value: "kg", label: "Kilogramo" },
  { value: "litro", label: "Litro" },
  { value: "servicio", label: "Servicio" },
  { value: "hora", label: "Hora" },
];

const INITIAL = {
  nombre: "",
  descripcion: "",
  precio: "",
  unidad_medida: "pieza",
  activo: true,
};

export const ProductoFormModal = ({ isOpen, onClose, onSave, producto }) => {
  const [form, setForm] = useState(INITIAL);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (producto) {
      setForm({
        nombre: producto.nombre || "",
        descripcion: producto.descripcion || "",
        precio: producto.precio ?? "",
        unidad_medida: producto.unidad_medida || "pieza",
        activo: producto.activo ?? true,
      });
    } else {
      setForm(INITIAL);
    }
    setErrores({});
  }, [isOpen, producto]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: undefined }));
  };

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "El nombre es requerido";
    if (form.precio === "" || form.precio === null)
      e.precio = "El precio es requerido";
    else if (isNaN(Number(form.precio)) || Number(form.precio) < 0)
      e.precio = "El precio debe ser un número válido";
    if (!form.unidad_medida) e.unidad_medida = "La unidad es requerida";
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    setGuardando(true);
    try {
      await onSave({
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        precio: Number(form.precio),
        unidad_medida: form.unidad_medida,
        activo: form.activo,
      });
    } finally {
      setGuardando(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col'
        >
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end'>
            <h2 className='text-2xl font-bold text-white'>
              {producto ? "Editar Producto" : "Nuevo Producto"}
            </h2>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors text-white/90 hover:text-white'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          <form onSubmit={handleSubmit} className='p-6 space-y-5'>
            {/* Nombre */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Nombre <span className='text-red-500'>*</span>
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <Package className='w-5 h-5 text-gray-400' />
                </div>
                <input
                  type='text'
                  autoFocus
                  name='nombre'
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder='Ej: Fertilizante orgánico 20kg'
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white ${
                    errores.nombre
                      ? "border-red-500 dark:border-red-500"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                />
              </div>
              {errores.nombre && (
                <p className='mt-1.5 text-sm text-red-500'>{errores.nombre}</p>
              )}
            </div>

            {/* Precio + Unidad */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Precio <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <DollarSign className='w-5 h-5 text-gray-400' />
                  </div>
                  <input
                    type='number'
                    step='0.01'
                    min='0'
                    name='precio'
                    value={form.precio}
                    onChange={handleChange}
                    placeholder='0.00'
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white ${
                      errores.precio
                        ? "border-red-500 dark:border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  />
                </div>
                {errores.precio && (
                  <p className='mt-1.5 text-sm text-red-500'>
                    {errores.precio}
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Unidad de medida <span className='text-red-500'>*</span>
                </label>
                <select
                  name='unidad_medida'
                  value={form.unidad_medida}
                  onChange={handleChange}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                >
                  {UNIDADES.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Descripción
              </label>
              <div className='relative'>
                <div className='absolute top-3 left-0 pl-3 flex items-start pointer-events-none'>
                  <FileText className='w-5 h-5 text-gray-400' />
                </div>
                <textarea
                  name='descripcion'
                  value={form.descripcion}
                  onChange={handleChange}
                  rows={3}
                  placeholder='Detalle opcional del producto o servicio...'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white resize-none'
                />
              </div>
            </div>

            {/* Activo */}
            <label className='flex items-center gap-3 cursor-pointer'>
              <input
                type='checkbox'
                name='activo'
                checked={form.activo}
                onChange={handleChange}
                className='w-4 h-4 rounded border-gray-300 text-crm-catalogos-start focus:ring-crm-catalogos-start'
              />
              <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                Producto activo
              </span>
            </label>

            <div className='flex items-center justify-end gap-3 pt-2'>
              <button
                type='button'
                onClick={onClose}
                disabled={guardando}
                className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
              >
                Cancelar
              </button>
              <button
                type='submit'
                disabled={guardando}
                className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-catalogos-start/20 hover:shadow-xl hover:shadow-crm-catalogos-start/30'
              >
                {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
                {guardando ? "Guardando..." : producto ? "Actualizar" : "Crear"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProductoFormModal;

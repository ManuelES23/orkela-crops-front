import { useState } from "react";
import { X, FlaskConical, Leaf, Package, Tag, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const TIPO_OPTIONS = [
  {
    value: "agroquimico",
    label: "Agroquímico",
    icon: FlaskConical,
    color: "orange",
  },
  {
    value: "fertilizante",
    label: "Fertilizante",
    icon: Leaf,
    color: "emerald",
  },
];

const INITIAL_FORM = {
  nombre: "",
  ingredienteActivo: "",
  marca: "",
  tipo: "agroquimico",
};

export default function NuevoProductoAplicacionModal({
  isOpen,
  onClose,
  onSave,
  initialTipo,
}) {
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    tipo: initialTipo || "agroquimico",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "El nombre es obligatorio.";
    if (!form.tipo) e.tipo = "Selecciona el tipo.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) {
      setErrors(e2);
      return;
    }
    setSaving(true);
    try {
      await onSave({
        nombre: form.nombre.trim(),
        ingredienteActivo: form.ingredienteActivo.trim() || null,
        marca: form.marca.trim() || null,
        tipo: form.tipo,
      });
      setForm({ ...INITIAL_FORM, tipo: initialTipo || "agroquimico" });
      setErrors({});
    } catch (err) {
      setErrors({ _global: err.message || "Error al guardar." });
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setForm({ ...INITIAL_FORM, tipo: initialTipo || "agroquimico" });
    setErrors({});
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className='fixed inset-0 z-[60] flex items-center justify-center p-4'>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='absolute inset-0 bg-black/60'
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className='relative z-10 w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl'
          >
            {/* Header */}
            <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg'>
                  <Package className='w-5 h-5 text-violet-600 dark:text-violet-400' />
                </div>
                <h3 className='font-semibold text-gray-900 dark:text-white'>
                  Nuevo Producto
                </h3>
              </div>
              <button
                onClick={handleClose}
                className='p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
              >
                <X className='w-4 h-4' />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className='p-5 space-y-4'>
              {errors._global && (
                <div className='p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm text-red-600 dark:text-red-400'>
                  {errors._global}
                </div>
              )}

              {/* Tipo */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                  Tipo <span className='text-red-500'>*</span>
                </label>
                <div className='grid grid-cols-2 gap-2'>
                  {TIPO_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = form.tipo === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type='button'
                        onClick={() => handleChange("tipo", opt.value)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                          active
                            ? opt.color === "orange"
                              ? "border-orange-400 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-500"
                              : "border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-500"
                            : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500"
                        }`}
                      >
                        <Icon className='w-4 h-4 shrink-0' />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {errors.tipo && (
                  <p className='mt-1 text-xs text-red-500'>{errors.tipo}</p>
                )}
              </div>

              {/* Nombre */}
              <div>
                <label
                  htmlFor='prod-nombre'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Nombre del producto <span className='text-red-500'>*</span>
                </label>
                <input
                  id='prod-nombre'
                  type='text'
                  value={form.nombre}
                  onChange={(e) => handleChange("nombre", e.target.value)}
                  placeholder='Ej: Clorpirifos 480 EC'
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-colors ${
                    errors.nombre
                      ? "border-red-400"
                      : "border-gray-200 dark:border-gray-600"
                  }`}
                />
                {errors.nombre && (
                  <p className='mt-1 text-xs text-red-500'>{errors.nombre}</p>
                )}
              </div>

              {/* Ingrediente activo */}
              <div>
                <label
                  htmlFor='prod-ia'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  Ingrediente activo
                </label>
                <input
                  id='prod-ia'
                  type='text'
                  value={form.ingredienteActivo}
                  onChange={(e) =>
                    handleChange("ingredienteActivo", e.target.value)
                  }
                  placeholder='Ej: Clorpirifos'
                  className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-colors'
                />
              </div>

              {/* Marca */}
              <div>
                <label
                  htmlFor='prod-marca'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
                >
                  <Tag className='w-3.5 h-3.5 inline mr-1' />
                  Marca
                </label>
                <input
                  id='prod-marca'
                  type='text'
                  value={form.marca}
                  onChange={(e) => handleChange("marca", e.target.value)}
                  placeholder='Ej: Dow AgroSciences'
                  className='w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-colors'
                />
              </div>

              {/* Footer */}
              <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
                <button
                  type='button'
                  onClick={handleClose}
                  className='px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors'
                >
                  Cancelar
                </button>
                <button
                  type='submit'
                  disabled={saving}
                  className='px-5 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg transition-colors'
                >
                  {saving ? "Guardando..." : "Registrar producto"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

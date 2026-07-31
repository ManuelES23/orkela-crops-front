import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Warehouse, Map, MapPinned, Loader2 } from "lucide-react";

/**
 * BodegaFormModal
 * Modal estándar Sentinel para crear/editar bodegas del CRM.
 * Requiere la lista de zonas para el select zona_id.
 */
export const BodegaFormModal = ({
  isOpen,
  onClose,
  onSave,
  bodega,
  zonas = [],
}) => {
  const initial = { zona_id: "", nombre: "", direccion: "" };
  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (bodega) {
      setFormulario({
        zona_id: bodega.zona_id ? String(bodega.zona_id) : "",
        nombre: bodega.nombre || "",
        direccion: bodega.direccion || "",
      });
    } else {
      setFormulario(initial);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, bodega]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
  };

  const validar = () => {
    const e = {};
    if (!formulario.zona_id) e.zona_id = "La zona es requerida";
    if (!formulario.nombre.trim()) e.nombre = "El nombre es requerido";
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    setGuardando(true);
    try {
      await onSave({
        zona_id: Number(formulario.zona_id),
        nombre: formulario.nombre.trim(),
        direccion: formulario.direccion.trim() || null,
      });
    } finally {
      setGuardando(false);
    }
  };

  if (!isOpen) return null;

  const errClass = (f) =>
    errores[f]
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600";

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col'
        >
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              {bodega ? "Editar Bodega" : "Nueva Bodega"}
            </h2>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          <form onSubmit={handleSubmit} className='p-6 space-y-5'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Zona <span className='text-red-500'>*</span>
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <Map className='w-5 h-5 text-gray-400' />
                </div>
                <select
                  name='zona_id'
                  value={formulario.zona_id}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("zona_id")}`}
                >
                  <option value=''>Seleccionar zona...</option>
                  {zonas.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.nombre}
                      {z.region?.nombre ? ` — ${z.region.nombre}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              {errores.zona_id && (
                <p className='mt-1.5 text-sm text-red-500'>{errores.zona_id}</p>
              )}
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Nombre <span className='text-red-500'>*</span>
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <Warehouse className='w-5 h-5 text-gray-400' />
                </div>
                <input
                  name='nombre'
                  type='text'
                  value={formulario.nombre}
                  onChange={handleChange}
                  placeholder='Ej: Bodega Central'
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("nombre")}`}
                />
              </div>
              {errores.nombre && (
                <p className='mt-1.5 text-sm text-red-500'>{errores.nombre}</p>
              )}
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Dirección
              </label>
              <div className='relative'>
                <div className='absolute top-2.5 left-0 pl-3 flex items-center pointer-events-none'>
                  <MapPinned className='w-5 h-5 text-gray-400' />
                </div>
                <textarea
                  name='direccion'
                  rows={2}
                  value={formulario.direccion}
                  onChange={handleChange}
                  placeholder='Dirección física de la bodega'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none'
                />
              </div>
            </div>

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
                className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
              >
                {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
                {guardando ? "Guardando..." : bodega ? "Actualizar" : "Crear"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BodegaFormModal;

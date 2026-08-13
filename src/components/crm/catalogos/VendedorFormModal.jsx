import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, Phone, UserCheck, Loader2 } from "lucide-react";

/**
 * VendedorFormModal
 * Modal estándar Sentinel para crear/editar vendedores del CRM.
 * El vínculo a un usuario del sistema es opcional; sólo se ofrece al crear
 * (usuarios disponibles = usuarios de la empresa sin vendedor asociado).
 */
export const VendedorFormModal = ({
  isOpen,
  onClose,
  onSave,
  vendedor,
  usuariosDisponibles = [],
}) => {
  const initial = {
    user_id: "",
    nombre: "",
    email: "",
    telefono: "",
    activo: true,
  };
  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (vendedor) {
      setFormulario({
        user_id: vendedor.user_id ? String(vendedor.user_id) : "",
        nombre: vendedor.nombre || "",
        email: vendedor.email || "",
        telefono: vendedor.telefono || "",
        activo: vendedor.activo ?? true,
      });
    } else {
      setFormulario(initial);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, vendedor]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario((prev) => {
      const next = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
      // Al elegir un usuario, autocompletar nombre/email si están vacíos.
      if (name === "user_id" && value) {
        const u = usuariosDisponibles.find((x) => String(x.id) === value);
        if (u) {
          if (!prev.nombre.trim()) next.nombre = u.name || "";
          if (!prev.email.trim()) next.email = u.email || "";
        }
      }
      return next;
    });
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
  };

  const validar = () => {
    const e = {};
    if (!formulario.nombre.trim()) e.nombre = "El nombre es requerido";
    if (
      formulario.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email)
    ) {
      e.email = "Email inválido";
    }
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    setGuardando(true);
    try {
      const payload = {
        nombre: formulario.nombre.trim(),
        email: formulario.email.trim() || null,
        telefono: formulario.telefono.trim() || null,
        activo: formulario.activo,
      };
      // user_id sólo se envía al crear (no editable en update).
      if (!vendedor) {
        payload.user_id = formulario.user_id
          ? Number(formulario.user_id)
          : null;
      }
      await onSave(payload);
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
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]'
        >
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end'>
            <h2 className='text-2xl font-bold text-white'>
              {vendedor ? "Editar Vendedor" : "Nuevo Vendedor"}
            </h2>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors text-white/90 hover:text-white'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className='p-6 space-y-5 overflow-y-auto flex-1'
          >
            {!vendedor && (
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Usuario del sistema (opcional)
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <UserCheck className='w-5 h-5 text-gray-400' />
                  </div>
                  <select
                    name='user_id'
                    value={formulario.user_id}
                    onChange={handleChange}
                    className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                  >
                    <option value=''>Sin usuario asociado</option>
                    {usuariosDisponibles.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
                <p className='mt-1.5 text-xs text-gray-500 dark:text-gray-400'>
                  Vincula el vendedor a una cuenta de usuario para acceso
                  propio.
                </p>
              </div>
            )}

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Nombre <span className='text-red-500'>*</span>
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <User className='w-5 h-5 text-gray-400' />
                </div>
                <input
                  name='nombre'
                  type='text'
                  value={formulario.nombre}
                  onChange={handleChange}
                  placeholder='Nombre del vendedor'
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("nombre")}`}
                />
              </div>
              {errores.nombre && (
                <p className='mt-1.5 text-sm text-red-500'>{errores.nombre}</p>
              )}
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Email
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <Mail className='w-5 h-5 text-gray-400' />
                  </div>
                  <input
                    name='email'
                    type='email'
                    value={formulario.email}
                    onChange={handleChange}
                    placeholder='vendedor@empresa.com'
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("email")}`}
                  />
                </div>
                {errores.email && (
                  <p className='mt-1.5 text-sm text-red-500'>{errores.email}</p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Teléfono
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <Phone className='w-5 h-5 text-gray-400' />
                  </div>
                  <input
                    name='telefono'
                    type='text'
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder='Ej: 55 1234 5678'
                    className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-catalogos-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                  />
                </div>
              </div>
            </div>

            <label className='flex items-center gap-2 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer'>
              <input
                type='checkbox'
                name='activo'
                checked={formulario.activo}
                onChange={handleChange}
                className='rounded border-gray-300 dark:border-gray-600 text-crm-catalogos-start focus:ring-crm-catalogos-start'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300 select-none'>
                Vendedor activo
              </span>
            </label>
          </form>

          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={onClose}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-catalogos-start to-crm-catalogos-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-catalogos-start/20 hover:shadow-xl hover:shadow-crm-catalogos-start/30'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : vendedor ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default VendedorFormModal;

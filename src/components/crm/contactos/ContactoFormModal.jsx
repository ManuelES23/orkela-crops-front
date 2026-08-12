import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Briefcase, Mail, Phone, Star, Loader2 } from "lucide-react";

/**
 * ContactoFormModal
 * Modal estándar Sentinel para crear/editar contactos polimórficos.
 * La entidad relacionada (prospecto | cliente | empresa_externa) se pasa
 * como prop y se envía en el payload.
 */
export const ContactoFormModal = ({
  isOpen,
  onClose,
  onSave,
  contacto,
  entidadTipo,
  entidadId,
  entidadNombre,
}) => {
  const initial = {
    nombre: "",
    cargo: "",
    email: "",
    telefono: "",
    es_principal: false,
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (contacto) {
      setFormulario({
        nombre: contacto.nombre || "",
        cargo: contacto.cargo || "",
        email: contacto.email || "",
        telefono: contacto.telefono || "",
        es_principal: !!contacto.es_principal,
      });
    } else {
      setFormulario(initial);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, contacto]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    if (!formulario.nombre?.trim()) {
      nuevosErrores.nombre = "El nombre es requerido";
    }
    if (
      formulario.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email)
    ) {
      nuevosErrores.email = "Email inválido";
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;
    setGuardando(true);
    try {
      const payload = {
        entidad_tipo: entidadTipo,
        entidad_id: entidadId,
        nombre: formulario.nombre,
        cargo: formulario.cargo || null,
        email: formulario.email || null,
        telefono: formulario.telefono || null,
        es_principal: formulario.es_principal,
      };
      await onSave(payload);
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    setErrores({});
    onClose();
  };

  if (!isOpen) return null;

  const errClass = (field) =>
    errores[field]
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600";

  return createPortal(
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-700'>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
              {contacto ? "Editar Contacto" : "Nuevo Contacto"}
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <form
            onSubmit={handleSubmit}
            className='p-6 space-y-5 overflow-y-auto flex-1'
          >
            {entidadNombre && (
              <div className='rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 px-4 py-3'>
                <p className='text-xs text-blue-700 dark:text-blue-300 uppercase tracking-wider'>
                  {entidadTipo?.replace("_", " ")}
                </p>
                <p className='text-base font-semibold text-gray-900 dark:text-white mt-0.5'>
                  {entidadNombre}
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
                  autoFocus
                  value={formulario.nombre}
                  onChange={handleChange}
                  placeholder='Nombre del contacto'
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("nombre")}`}
                />
              </div>
              {errores.nombre && (
                <p className='mt-1.5 text-sm text-red-500'>{errores.nombre}</p>
              )}
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Cargo
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <Briefcase className='w-5 h-5 text-gray-400' />
                </div>
                <input
                  name='cargo'
                  type='text'
                  value={formulario.cargo}
                  onChange={handleChange}
                  placeholder='Ej: Gerente de compras'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'
                />
              </div>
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
                    placeholder='contacto@empresa.com'
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("email")}`}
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
                    className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'
                  />
                </div>
              </div>
            </div>

            <label className='flex items-center gap-2 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer'>
              <input
                type='checkbox'
                name='es_principal'
                checked={formulario.es_principal}
                onChange={handleChange}
                className='rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500'
              />
              <Star className='w-4 h-4 text-amber-500' />
              <span className='text-sm text-gray-700 dark:text-gray-300 select-none'>
                Marcar como contacto principal
              </span>
            </label>
          </form>

          {/* Footer */}
          <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
            <button
              type='button'
              onClick={handleClose}
              disabled={guardando}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : contacto ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

export default ContactoFormModal;

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Phone,
  FileText,
  UserCheck,
  MapPin,
  StickyNote,
  Loader2,
} from "lucide-react";

/**
 * ClienteFormModal
 * Modal de alta/edición de cliente. Con solo 8 campos, una sola tarjeta
 * es suficiente — dividirlo en secciones sería ruido visual
 * desproporcionado al contenido (ver spec
 * 2026-08-13-crm-clientes-y-modales-redesign-design.md). Header y botón
 * de submit con degradado de marca (crm-start → crm-end); mismos campos
 * y validaciones que la versión anterior.
 */
export const ClienteFormModal = ({
  isOpen,
  onClose,
  onSave,
  cliente,
  vendedores = [],
  regiones = [],
}) => {
  const initial = {
    nombre: "",
    email: "",
    telefono: "",
    rfc: "",
    estatus: "activo",
    vendedor_id: "",
    region_id: "",
    notas: "",
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (cliente) {
      setFormulario({
        nombre: cliente.nombre || "",
        email: cliente.email || "",
        telefono: cliente.telefono || "",
        rfc: cliente.rfc || "",
        estatus: cliente.estatus || "activo",
        vendedor_id: cliente.vendedor_id || "",
        region_id: cliente.region_id || "",
        notas: cliente.notas || "",
      });
    } else {
      setFormulario(initial);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, cliente]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: name === "rfc" ? value.toUpperCase() : value,
    }));
    if (errores[name]) {
      setErrores((prev) => ({ ...prev, [name]: "" }));
    }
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
    if (
      formulario.rfc &&
      !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{0,3}$/i.test(formulario.rfc)
    ) {
      nuevosErrores.rfc = "RFC inválido";
    }
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;
    setGuardando(true);
    try {
      const payload = Object.entries(formulario).reduce((acc, [k, v]) => {
        acc[k] = v === "" ? null : v;
        return acc;
      }, {});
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

  const estatusList = [
    { value: "activo", label: "Activo" },
    { value: "inactivo", label: "Inactivo" },
    { value: "suspendido", label: "Suspendido" },
  ];

  const errClass = (field) =>
    errores[field]
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600";

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-start to-crm-end'>
            <h2 className='text-2xl font-bold text-white'>
              {cliente ? `Editar: ${cliente.nombre}` : "Nuevo Cliente"}
            </h2>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors text-white/90 hover:text-white'
              aria-label='Cerrar'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Contenido */}
          <div className='p-6 overflow-y-auto flex-1'>
            <form id='cliente-form' onSubmit={handleSubmit}>
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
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
                      placeholder='Razón social o nombre completo'
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("nombre")}`}
                    />
                  </div>
                  {errores.nombre && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.nombre}
                    </p>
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
                        placeholder='cliente@empresa.com'
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("email")}`}
                      />
                    </div>
                    {errores.email && (
                      <p className='mt-1.5 text-sm text-red-500'>
                        {errores.email}
                      </p>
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
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      RFC
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <FileText className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='rfc'
                        type='text'
                        maxLength={13}
                        value={formulario.rfc}
                        onChange={handleChange}
                        placeholder='XAXX010101000'
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white uppercase ${errClass("rfc")}`}
                      />
                    </div>
                    {errores.rfc && (
                      <p className='mt-1.5 text-sm text-red-500'>{errores.rfc}</p>
                    )}
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Estatus
                    </label>
                    <select
                      name='estatus'
                      value={formulario.estatus}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      {estatusList.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Vendedor
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <UserCheck className='w-5 h-5 text-gray-400' />
                      </div>
                      <select
                        name='vendedor_id'
                        value={formulario.vendedor_id ?? ""}
                        onChange={handleChange}
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      >
                        <option value=''>— Sin asignar —</option>
                        {vendedores.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.nombre || v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Región
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <MapPin className='w-5 h-5 text-gray-400' />
                      </div>
                      <select
                        name='region_id'
                        value={formulario.region_id ?? ""}
                        onChange={handleChange}
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      >
                        <option value=''>— Ninguna —</option>
                        {regiones.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.nombre || r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className='flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    <StickyNote className='w-4 h-4 text-gray-400' />
                    Notas
                  </label>
                  <textarea
                    name='notas'
                    rows={3}
                    value={formulario.notas}
                    onChange={handleChange}
                    placeholder='Observaciones internas...'
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                  />
                </div>
              </div>
            </form>
          </div>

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
              type='submit'
              form='cliente-form'
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-start to-crm-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-start/20 hover:shadow-xl hover:shadow-crm-start/30'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : cliente ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ClienteFormModal;

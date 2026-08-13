import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Mail,
  Phone,
  Building2,
  FileText,
  MapPin,
  Loader2,
  StickyNote,
  Tag,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

/**
 * ProspectoFormModal
 * Modal de alta/edición de prospecto, reorganizado en tarjetas (no
 * wizard): con 16 campos y solo "nombre" obligatorio, un wizard
 * multi-paso añadiría fricción al caso de uso más común (captura rápida
 * de nombre+teléfono) y complicaría la edición. Ver spec
 * 2026-08-13-crm-clientes-y-modales-redesign-design.md.
 *
 * - Header y botón de submit con degradado de marca (crm-start → crm-end).
 * - Tarjetas "Datos generales" y "Clasificación y territorio": siempre
 *   visibles.
 * - Tarjeta "Dirección y notas": colapsable — colapsada por default al
 *   crear (la dirección casi nunca se conoce en el primer contacto),
 *   expandida automáticamente al editar si el prospecto ya tiene algún
 *   dato de dirección cargado.
 * - Mismos campos, mismas validaciones y mismo contrato con el backend
 *   que la versión anterior — solo cambia la organización visual.
 */
export const ProspectoFormModal = ({
  isOpen,
  onClose,
  onSave,
  prospecto,
  vendedores = [],
  regiones = [],
  zonasFiltradas = () => [],
  bodegasFiltradas = () => [],
}) => {
  const initial = {
    nombre: "",
    email: "",
    telefono: "",
    empresa: "",
    rfc: "",
    origen: "web",
    estatus: "nuevo",
    vendedor_id: "",
    region_id: "",
    zona_id: "",
    bodega_id: "",
    direccion: "",
    ciudad: "",
    estado: "",
    codigo_postal: "",
    notas: "",
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [direccionAbierta, setDireccionAbierta] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (prospecto) {
      setFormulario({
        nombre: prospecto.nombre || "",
        email: prospecto.email || "",
        telefono: prospecto.telefono || "",
        empresa: prospecto.empresa || "",
        rfc: prospecto.rfc || "",
        origen: prospecto.origen || "web",
        estatus: prospecto.estatus || "nuevo",
        vendedor_id: prospecto.vendedor_id || "",
        region_id: prospecto.region_id || "",
        zona_id: prospecto.zona_id || "",
        bodega_id: prospecto.bodega_id || "",
        direccion: prospecto.direccion || "",
        ciudad: prospecto.ciudad || "",
        estado: prospecto.estado || "",
        codigo_postal: prospecto.codigo_postal || "",
        notas: prospecto.notas || "",
      });
      setDireccionAbierta(
        Boolean(
          prospecto.direccion ||
            prospecto.ciudad ||
            prospecto.estado ||
            prospecto.codigo_postal,
        ),
      );
    } else {
      setFormulario(initial);
      setDireccionAbierta(false);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, prospecto]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "region_id") {
        next.zona_id = "";
        next.bodega_id = "";
      }
      if (name === "zona_id") {
        next.bodega_id = "";
      }
      if (name === "rfc") next.rfc = value.toUpperCase();
      return next;
    });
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
      onClose();
    } catch (err) {
      console.error("[ProspectoFormModal] onSave error:", err);
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    setErrores({});
    onClose();
  };

  if (!isOpen) return null;

  const origenes = [
    { value: "web", label: "Sitio web" },
    { value: "referido", label: "Referido" },
    { value: "llamada", label: "Llamada" },
    { value: "correo", label: "Correo" },
    { value: "evento", label: "Evento" },
    { value: "otro", label: "Otro" },
  ];

  const estatusList = [
    { value: "nuevo", label: "Nuevo" },
    { value: "contactado", label: "Contactado" },
    { value: "en_seguimiento", label: "En seguimiento" },
    { value: "calificado", label: "Calificado" },
    { value: "descartado", label: "Descartado" },
  ];

  const errClass = (field) =>
    errores[field]
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600";

  const zonas = zonasFiltradas(formulario.region_id);
  const bodegas = bodegasFiltradas(formulario.zona_id);

  const tieneDatosDireccion = Boolean(
    formulario.direccion ||
      formulario.ciudad ||
      formulario.estado ||
      formulario.codigo_postal ||
      formulario.notas,
  );

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]'
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-start to-crm-end'>
            <h2 className='text-2xl font-bold text-white'>
              {prospecto ? `Editar: ${prospecto.nombre}` : "Nuevo Prospecto"}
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
            <form
              id='prospecto-form'
              onSubmit={handleSubmit}
              className='space-y-5'
            >
              {/* Tarjeta: Datos generales */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
                <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <User className='w-4 h-4 text-crm-start dark:text-crm-end' />
                  Datos generales
                </h3>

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
                      placeholder='Nombre completo'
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
                        placeholder='correo@empresa.com'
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
                      Empresa
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Building2 className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='empresa'
                        type='text'
                        value={formulario.empresa}
                        onChange={handleChange}
                        placeholder='Razón social'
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
                </div>
              </div>

              {/* Tarjeta: Clasificación y territorio */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
                <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Tag className='w-4 h-4 text-crm-start dark:text-crm-end' />
                  Clasificación y territorio
                </h3>

                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Origen
                    </label>
                    <select
                      name='origen'
                      value={formulario.origen}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      {origenes.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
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

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Vendedor
                    </label>
                    <select
                      name='vendedor_id'
                      value={formulario.vendedor_id ?? ""}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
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
                  <h4 className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2'>
                    <MapPin className='w-3.5 h-3.5' />
                    Territorio comercial
                  </h4>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <select
                      name='region_id'
                      value={formulario.region_id ?? ""}
                      onChange={handleChange}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                    >
                      <option value=''>— Región —</option>
                      {regiones.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nombre || r.name}
                        </option>
                      ))}
                    </select>
                    <select
                      name='zona_id'
                      value={formulario.zona_id ?? ""}
                      onChange={handleChange}
                      disabled={!formulario.region_id}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      <option value=''>— Zona —</option>
                      {zonas.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.nombre || z.name}
                        </option>
                      ))}
                    </select>
                    <select
                      name='bodega_id'
                      value={formulario.bodega_id ?? ""}
                      onChange={handleChange}
                      disabled={!formulario.zona_id}
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      <option value=''>— Bodega —</option>
                      {bodegas.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nombre || b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Tarjeta colapsable: Dirección y notas */}
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
                <button
                  type='button'
                  onClick={() => setDireccionAbierta((prev) => !prev)}
                  className='w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
                >
                  <span className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <MapPin className='w-4 h-4 text-crm-start dark:text-crm-end' />
                    Dirección y notas
                    {!direccionAbierta && tieneDatosDireccion && (
                      <span className='inline-flex w-2 h-2 rounded-full bg-crm-start' />
                    )}
                  </span>
                  {direccionAbierta ? (
                    <ChevronUp className='w-4 h-4 text-gray-400' />
                  ) : (
                    <ChevronDown className='w-4 h-4 text-gray-400' />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {direccionAbierta && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='px-5 pb-5 space-y-4'>
                        <input
                          name='direccion'
                          type='text'
                          value={formulario.direccion}
                          onChange={handleChange}
                          placeholder='Calle y número'
                          className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                        />
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                          <input
                            name='ciudad'
                            type='text'
                            value={formulario.ciudad}
                            onChange={handleChange}
                            placeholder='Ciudad'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
                          <input
                            name='estado'
                            type='text'
                            value={formulario.estado}
                            onChange={handleChange}
                            placeholder='Estado'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
                          <input
                            name='codigo_postal'
                            type='text'
                            maxLength={5}
                            value={formulario.codigo_postal}
                            onChange={handleChange}
                            placeholder='C.P.'
                            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                          />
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
                    </motion.div>
                  )}
                </AnimatePresence>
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
              form='prospecto-form'
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-start to-crm-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-start/20 hover:shadow-xl hover:shadow-crm-start/30'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : prospecto ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProspectoFormModal;

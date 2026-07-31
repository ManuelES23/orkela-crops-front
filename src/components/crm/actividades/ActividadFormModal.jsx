import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Activity,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Users,
  StickyNote,
  Calendar,
  Clock,
  UserCheck,
  FileText,
  Loader2,
} from "lucide-react";

/**
 * Tipos de actividad soportados (coinciden con el enum del backend).
 */
export const TIPOS_ACTIVIDAD = [
  { value: "llamada", label: "Llamada", icon: Phone, color: "blue" },
  {
    value: "whatsapp",
    label: "WhatsApp",
    icon: MessageCircle,
    color: "emerald",
  },
  { value: "correo", label: "Correo", icon: Mail, color: "indigo" },
  { value: "visita", label: "Visita", icon: MapPin, color: "amber" },
  { value: "reunion", label: "Reunión", icon: Users, color: "purple" },
  { value: "nota", label: "Nota", icon: StickyNote, color: "gray" },
];

/** Convierte un ISO/date string a formato datetime-local (YYYY-MM-DDTHH:mm). */
const toDatetimeLocal = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/**
 * ActividadFormModal
 * Modal estándar Sentinel para crear/editar actividades comerciales
 * asociadas a una entidad (prospecto | cliente | oportunidad | empresa_externa).
 */
export const ActividadFormModal = ({
  isOpen,
  onClose,
  onSave,
  actividad,
  entidadTipo,
  entidadId,
  entidadNombre,
  vendedores = [],
}) => {
  const initial = {
    tipo: "llamada",
    descripcion: "",
    fecha_actividad: toDatetimeLocal(new Date()),
    vendedor_id: "",
    duracion_minutos: "",
    resultado: "",
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (actividad) {
      setFormulario({
        tipo: actividad.tipo || "llamada",
        descripcion: actividad.descripcion || "",
        fecha_actividad:
          toDatetimeLocal(actividad.fecha_actividad) ||
          toDatetimeLocal(new Date()),
        vendedor_id: actividad.vendedor_id ? String(actividad.vendedor_id) : "",
        duracion_minutos:
          actividad.duracion_minutos != null
            ? String(actividad.duracion_minutos)
            : "",
        resultado: actividad.resultado || "",
      });
    } else {
      setFormulario({
        ...initial,
        fecha_actividad: toDatetimeLocal(new Date()),
      });
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, actividad]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    if (!formulario.tipo) nuevosErrores.tipo = "El tipo es requerido";
    if (!formulario.descripcion?.trim())
      nuevosErrores.descripcion = "La descripción es requerida";
    if (!formulario.fecha_actividad)
      nuevosErrores.fecha_actividad = "La fecha es requerida";
    if (
      formulario.duracion_minutos !== "" &&
      Number(formulario.duracion_minutos) < 0
    )
      nuevosErrores.duracion_minutos = "Duración inválida";
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;
    setGuardando(true);
    try {
      const payload = {
        tipo: formulario.tipo,
        descripcion: formulario.descripcion,
        fecha_actividad: formulario.fecha_actividad,
        vendedor_id: formulario.vendedor_id
          ? Number(formulario.vendedor_id)
          : null,
        duracion_minutos:
          formulario.duracion_minutos !== ""
            ? Number(formulario.duracion_minutos)
            : null,
        resultado: formulario.resultado || null,
      };
      if (!actividad) {
        payload.entidad_tipo = entidadTipo;
        payload.entidad_id = entidadId;
      }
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

  return (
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
              {actividad ? "Editar Actividad" : "Nueva Actividad"}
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

            {/* Tipo de actividad (chips seleccionables) */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Tipo <span className='text-red-500'>*</span>
              </label>
              <div className='grid grid-cols-3 gap-2'>
                {TIPOS_ACTIVIDAD.map((t) => {
                  const Icon = t.icon;
                  const activo = formulario.tipo === t.value;
                  return (
                    <button
                      key={t.value}
                      type='button'
                      onClick={() =>
                        setFormulario((prev) => ({ ...prev, tipo: t.value }))
                      }
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                        activo
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500/30"
                          : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      }`}
                    >
                      <Icon className='w-4 h-4' />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Descripción <span className='text-red-500'>*</span>
              </label>
              <textarea
                name='descripcion'
                rows={3}
                value={formulario.descripcion}
                onChange={handleChange}
                placeholder='Detalle de la actividad...'
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none ${errClass("descripcion")}`}
              />
              {errores.descripcion && (
                <p className='mt-1.5 text-sm text-red-500'>
                  {errores.descripcion}
                </p>
              )}
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              {/* Fecha */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Fecha y hora <span className='text-red-500'>*</span>
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <Calendar className='w-5 h-5 text-gray-400' />
                  </div>
                  <input
                    name='fecha_actividad'
                    type='datetime-local'
                    value={formulario.fecha_actividad}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("fecha_actividad")}`}
                  />
                </div>
                {errores.fecha_actividad && (
                  <p className='mt-1.5 text-sm text-red-500'>
                    {errores.fecha_actividad}
                  </p>
                )}
              </div>

              {/* Duración */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Duración (min)
                </label>
                <div className='relative'>
                  <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                    <Clock className='w-5 h-5 text-gray-400' />
                  </div>
                  <input
                    name='duracion_minutos'
                    type='number'
                    min='0'
                    value={formulario.duracion_minutos}
                    onChange={handleChange}
                    placeholder='Ej: 30'
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("duracion_minutos")}`}
                  />
                </div>
                {errores.duracion_minutos && (
                  <p className='mt-1.5 text-sm text-red-500'>
                    {errores.duracion_minutos}
                  </p>
                )}
              </div>
            </div>

            {/* Vendedor */}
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
                  value={formulario.vendedor_id}
                  onChange={handleChange}
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white'
                >
                  <option value=''>Sin asignar</option>
                  {vendedores.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Resultado */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Resultado
              </label>
              <div className='relative'>
                <div className='absolute top-3 left-0 pl-3 flex items-start pointer-events-none'>
                  <FileText className='w-5 h-5 text-gray-400' />
                </div>
                <textarea
                  name='resultado'
                  rows={2}
                  value={formulario.resultado}
                  onChange={handleChange}
                  placeholder='Resultado o siguiente paso (opcional)...'
                  className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none'
                />
              </div>
            </div>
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
              {guardando
                ? "Guardando..."
                : actividad
                  ? "Actualizar"
                  : "Registrar"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ActividadFormModal;

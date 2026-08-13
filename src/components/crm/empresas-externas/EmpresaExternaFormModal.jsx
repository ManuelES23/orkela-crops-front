import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Building2,
  FileText,
  Globe,
  Briefcase,
  Loader2,
} from "lucide-react";

/**
 * EmpresaExternaFormModal
 * Modal de alta/edición de empresa externa. Con solo 4 campos, una sola
 * tarjeta es suficiente — dividirlo en secciones sería ruido visual
 * desproporcionado al contenido (mismo criterio que ClienteFormModal).
 * Header y botón de submit con el acento de marca de Empresas Externas
 * (crm-externas-start/end).
 */
export const EmpresaExternaFormModal = ({
  isOpen,
  onClose,
  onSave,
  empresa,
}) => {
  const initial = {
    razon_social: "",
    rfc: "",
    industria: "",
    sitio_web: "",
  };

  const [formulario, setFormulario] = useState(initial);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (empresa) {
      setFormulario({
        razon_social: empresa.razon_social || "",
        rfc: empresa.rfc || "",
        industria: empresa.industria || "",
        sitio_web: empresa.sitio_web || "",
      });
    } else {
      setFormulario(initial);
    }
    setErrores({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, empresa]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: name === "rfc" ? value.toUpperCase() : value,
    }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    if (!formulario.razon_social?.trim()) {
      nuevosErrores.razon_social = "La razón social es requerida";
    }
    if (
      formulario.rfc &&
      !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{0,3}$/i.test(formulario.rfc)
    ) {
      nuevosErrores.rfc = "RFC inválido";
    }
    if (
      formulario.sitio_web &&
      !/^https?:\/\/.+/.test(formulario.sitio_web) &&
      !/^www\..+/.test(formulario.sitio_web)
    ) {
      nuevosErrores.sitio_web = "URL inválida (usa http:// o https://)";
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
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-crm-externas-start to-crm-externas-end'>
            <h2 className='text-2xl font-bold text-white'>
              {empresa ? "Editar Empresa" : "Nueva Empresa Externa"}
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
            <form onSubmit={handleSubmit}>
              <div className='rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Razón social <span className='text-red-500'>*</span>
                  </label>
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                      <Building2 className='w-5 h-5 text-gray-400' />
                    </div>
                    <input
                      name='razon_social'
                      type='text'
                      autoFocus
                      value={formulario.razon_social}
                      onChange={handleChange}
                      placeholder='Nombre legal de la empresa'
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-externas-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("razon_social")}`}
                    />
                  </div>
                  {errores.razon_social && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.razon_social}
                    </p>
                  )}
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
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
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-externas-start focus:border-transparent dark:bg-gray-700 dark:text-white uppercase ${errClass("rfc")}`}
                      />
                    </div>
                    {errores.rfc && (
                      <p className='mt-1.5 text-sm text-red-500'>
                        {errores.rfc}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Industria
                    </label>
                    <div className='relative'>
                      <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                        <Briefcase className='w-5 h-5 text-gray-400' />
                      </div>
                      <input
                        name='industria'
                        type='text'
                        value={formulario.industria}
                        onChange={handleChange}
                        placeholder='Ej: Alimentos, Agroindustria'
                        className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-crm-externas-start focus:border-transparent dark:bg-gray-700 dark:text-white'
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Sitio web
                  </label>
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                      <Globe className='w-5 h-5 text-gray-400' />
                    </div>
                    <input
                      name='sitio_web'
                      type='url'
                      value={formulario.sitio_web}
                      onChange={handleChange}
                      placeholder='https://empresa.com'
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-crm-externas-start focus:border-transparent dark:bg-gray-700 dark:text-white ${errClass("sitio_web")}`}
                    />
                  </div>
                  {errores.sitio_web && (
                    <p className='mt-1.5 text-sm text-red-500'>
                      {errores.sitio_web}
                    </p>
                  )}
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
              onClick={handleSubmit}
              disabled={guardando}
              className='inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-crm-externas-start to-crm-externas-end text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-crm-externas-start/20 hover:shadow-xl hover:shadow-crm-externas-start/30'
            >
              {guardando && <Loader2 className='w-4 h-4 animate-spin' />}
              {guardando ? "Guardando..." : empresa ? "Actualizar" : "Crear"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EmpresaExternaFormModal;

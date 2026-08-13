import { useState } from "react";
import {
  Building2,
  FileText,
  Briefcase,
  Globe,
  Edit,
  Trash2,
  X,
  Activity,
  Users2,
} from "lucide-react";

import { ActividadTimelineList } from "../actividades/ActividadTimelineList";
import { ContactosList } from "../contactos/ContactosList";

const TABS = [
  { key: "info", label: "Info", icon: Building2 },
  { key: "actividades", label: "Actividades", icon: Activity },
  { key: "contactos", label: "Contactos", icon: Users2 },
];

/**
 * EmpresaExternaDetallePanel
 * Ficha de la empresa externa seleccionada, con tabs Info/Actividades/Contactos.
 * A diferencia de ProspectoDetallePanel/ClienteDetallePanel no hay
 * concepto de estatus ni vendedor asignado (una empresa externa es un
 * socio/proveedor, no un registro de pipeline comercial) — la cabecera
 * muestra la industria como badge de marca en vez de un estatus.
 *
 * `onClose` es opcional: solo lo pasa el wrapper de slide-over en mobile
 * (EmpresasExternasView), para mostrar el botón de regreso. En desktop el
 * panel vive inline en la columna derecha y no se le pasa `onClose`.
 */
export const EmpresaExternaDetallePanel = ({
  empresa,
  onEdit,
  onDelete,
  onClose,
}) => {
  const [tabActiva, setTabActiva] = useState("info");
  // Resetea la tab activa a "info" cuando cambia la empresa seleccionada.
  // Se ajusta durante el render (mismo patrón que ProspectoDetallePanel/
  // ClienteDetallePanel) en vez de un useEffect.
  const [empresaIdActiva, setEmpresaIdActiva] = useState(empresa?.id);
  if (empresa?.id !== empresaIdActiva) {
    setEmpresaIdActiva(empresa?.id);
    setTabActiva("info");
  }

  if (!empresa) {
    return (
      <div className='h-full flex flex-col items-center justify-center text-center p-10'>
        <Building2 className='w-12 h-12 text-gray-300 dark:text-gray-600 mb-4' />
        <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
          Selecciona una empresa externa
        </h3>
        <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
          Elige un registro de la lista para ver su ficha completa
        </p>
      </div>
    );
  }

  const sitioWebHref = empresa.sitio_web
    ? empresa.sitio_web.startsWith("http")
      ? empresa.sitio_web
      : `https://${empresa.sitio_web}`
    : null;

  return (
    <div className='flex flex-col h-full'>
      {/* Cabecera: razón social, industria (gradiente) y acciones */}
      <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-lg font-bold text-gray-900 dark:text-white truncate'>
                {empresa.razon_social}
              </h2>
              {empresa.industria && (
                <span className='inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold text-white bg-linear-to-r from-crm-externas-start to-crm-externas-end'>
                  {empresa.industria}
                </span>
              )}
            </div>
            {empresa.rfc && (
              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5'>
                {empresa.rfc}
              </p>
            )}
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400 shrink-0'
              aria-label='Cerrar'
            >
              <X className='w-5 h-5' />
            </button>
          )}
        </div>

        <div className='flex flex-wrap gap-2 mt-3'>
          <button
            onClick={() => onEdit(empresa)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors'
          >
            <Edit className='w-3.5 h-3.5' />
            Editar
          </button>
          <button
            onClick={() => onDelete(empresa)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors'
          >
            <Trash2 className='w-3.5 h-3.5' />
            Eliminar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className='flex items-center gap-4 px-4 border-b border-gray-200 dark:border-gray-700'>
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type='button'
            onClick={() => setTabActiva(key)}
            className={`flex items-center gap-1.5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tabActiva === key
                ? "text-crm-externas-start dark:text-crm-externas-end border-crm-externas-start dark:border-crm-externas-end"
                : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            <Icon className='w-3.5 h-3.5' />
            {label}
          </button>
        ))}
      </div>

      {/* Contenido de la tab */}
      <div className='flex-1 overflow-y-auto'>
        {tabActiva === "info" && (
          <dl className='p-4 space-y-4'>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <FileText className='w-3.5 h-3.5' />
                RFC
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5 font-mono'>
                {empresa.rfc || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Briefcase className='w-3.5 h-3.5' />
                Industria
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {empresa.industria || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Globe className='w-3.5 h-3.5' />
                Sitio web
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {sitioWebHref ? (
                  <a
                    href={sitioWebHref}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='hover:text-crm-externas-start dark:hover:text-crm-externas-end break-all'
                  >
                    {empresa.sitio_web}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
        )}

        <div className={tabActiva === "actividades" ? "" : "hidden"}>
          <ActividadTimelineList
            entidadTipo='empresa_externa'
            entidadId={empresa.id}
            entidadNombre={empresa.razon_social}
            activo={tabActiva === "actividades"}
          />
        </div>

        <div className={tabActiva === "contactos" ? "" : "hidden"}>
          <ContactosList
            entidadTipo='empresa_externa'
            entidadId={empresa.id}
            entidadNombre={empresa.razon_social}
            activo={tabActiva === "contactos"}
          />
        </div>
      </div>
    </div>
  );
};

export default EmpresaExternaDetallePanel;

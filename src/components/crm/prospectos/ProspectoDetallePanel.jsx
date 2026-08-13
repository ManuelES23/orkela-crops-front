import { useState } from "react";
import {
  UserPlus,
  Mail,
  Phone,
  Building2,
  MapPin,
  UserCheck as VendedorIcon,
  Edit,
  ArrowRight,
  Trash2,
  X,
  Activity,
  Users2,
  Briefcase,
  Lock,
} from "lucide-react";

import { ActividadTimelineList } from "../actividades/ActividadTimelineList";
import { ContactosList } from "../contactos/ContactosList";
import { ESTATUS_LABELS } from "./estatus";

const TABS = [
  { key: "info", label: "Info", icon: UserPlus },
  { key: "actividades", label: "Actividades", icon: Activity },
  { key: "contactos", label: "Contactos", icon: Users2 },
  { key: "oportunidades", label: "Oportunidades", icon: Briefcase, disabled: true },
];

/**
 * ProspectoDetallePanel
 * Ficha del prospecto seleccionado, con tabs Info/Actividades/Contactos.
 * "Oportunidades" queda deshabilitado hasta la Entrega 4 (el módulo de
 * Oportunidades todavía no existe en el backend).
 *
 * `onClose` es opcional: solo lo pasa el wrapper de slide-over en mobile
 * (ProspectosView, Task 8), para mostrar el botón de regreso. En desktop
 * el panel vive inline en la columna derecha y no se le pasa `onClose`.
 */
export const ProspectoDetallePanel = ({
  prospecto,
  vendedores = [],
  regiones = [],
  onEdit,
  onAsignarVendedor,
  onConvertir,
  onDelete,
  onClose,
}) => {
  const [tabActiva, setTabActiva] = useState("info");
  // Resetea la tab activa a "info" cuando cambia el prospecto seleccionado.
  // Se ajusta durante el render (patrón recomendado por React para "adjusting
  // state when a prop changes") en vez de un useEffect, que dispararía un
  // setState síncrono dentro del efecto y un render en cascada evitable.
  const [prospectoIdActivo, setProspectoIdActivo] = useState(prospecto?.id);
  if (prospecto?.id !== prospectoIdActivo) {
    setProspectoIdActivo(prospecto?.id);
    setTabActiva("info");
  }

  if (!prospecto) {
    return (
      <div className='h-full flex flex-col items-center justify-center text-center p-10'>
        <UserPlus className='w-12 h-12 text-gray-300 dark:text-gray-600 mb-4' />
        <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
          Selecciona un prospecto
        </h3>
        <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
          Elige un registro de la lista para ver su ficha completa
        </p>
      </div>
    );
  }

  const nombreVendedor = (id) =>
    vendedores.find((v) => String(v.id) === String(id))?.nombre || "Sin asignar";
  const nombreRegion = (id) =>
    regiones.find((r) => String(r.id) === String(id))?.nombre || "—";

  return (
    <div className='flex flex-col h-full'>
      {/* Cabecera: nombre, estatus (gradiente) y acciones */}
      <div className='p-4 border-b border-gray-200 dark:border-gray-700'>
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-lg font-bold text-gray-900 dark:text-white truncate'>
                {prospecto.nombre}
              </h2>
              <span className='inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold text-white bg-linear-to-r from-crm-start to-crm-end'>
                {ESTATUS_LABELS[prospecto.estatus] || prospecto.estatus}
              </span>
            </div>
            {prospecto.rfc && (
              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5'>
                {prospecto.rfc}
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
            onClick={() => onEdit(prospecto)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors'
          >
            <Edit className='w-3.5 h-3.5' />
            Editar
          </button>
          <button
            onClick={() => onAsignarVendedor(prospecto)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors'
          >
            <VendedorIcon className='w-3.5 h-3.5' />
            Asignar vendedor
          </button>
          <button
            onClick={() => onConvertir(prospecto)}
            disabled={prospecto.estatus === "calificado"}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
          >
            <ArrowRight className='w-3.5 h-3.5' />
            Convertir a cliente
          </button>
          <button
            onClick={() => onDelete(prospecto)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors'
          >
            <Trash2 className='w-3.5 h-3.5' />
            Eliminar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className='flex items-center gap-4 px-4 border-b border-gray-200 dark:border-gray-700'>
        {TABS.map(({ key, label, icon: Icon, disabled }) => (
          <button
            key={key}
            type='button'
            disabled={disabled}
            title={disabled ? "Disponible en la Entrega 4" : undefined}
            onClick={() => !disabled && setTabActiva(key)}
            className={`flex items-center gap-1.5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              disabled
                ? "text-gray-300 dark:text-gray-600 cursor-not-allowed border-transparent"
                : tabActiva === key
                  ? "text-crm-start dark:text-crm-end border-crm-start dark:border-crm-end"
                  : "text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            {disabled ? (
              <Lock className='w-3.5 h-3.5' />
            ) : (
              <Icon className='w-3.5 h-3.5' />
            )}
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
                <Mail className='w-3.5 h-3.5' />
                Email
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.email ? (
                  <a
                    href={`mailto:${prospecto.email}`}
                    className='hover:text-crm-start dark:hover:text-crm-end'
                  >
                    {prospecto.email}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Phone className='w-3.5 h-3.5' />
                Teléfono
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.telefono || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <Building2 className='w-3.5 h-3.5' />
                Empresa
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.empresa || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <VendedorIcon className='w-3.5 h-3.5' />
                Vendedor
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.vendedor?.nombre || nombreVendedor(prospecto.vendedor_id)}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <MapPin className='w-3.5 h-3.5' />
                Región
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {prospecto.region?.nombre || nombreRegion(prospecto.region_id)}
              </dd>
            </div>
          </dl>
        )}

        <div className={tabActiva === "actividades" ? "" : "hidden"}>
          <ActividadTimelineList
            entidadTipo='prospecto'
            entidadId={prospecto.id}
            entidadNombre={prospecto.nombre}
            activo={tabActiva === "actividades"}
          />
        </div>

        <div className={tabActiva === "contactos" ? "" : "hidden"}>
          <ContactosList
            entidadTipo='prospecto'
            entidadId={prospecto.id}
            entidadNombre={prospecto.nombre}
            activo={tabActiva === "contactos"}
          />
        </div>
      </div>
    </div>
  );
};

export default ProspectoDetallePanel;

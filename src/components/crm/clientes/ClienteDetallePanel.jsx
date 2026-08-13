import { useState } from "react";
import {
  Users,
  Mail,
  Phone,
  MapPin,
  UserCheck as VendedorIcon,
  Edit,
  Trash2,
  X,
  Activity,
  Users2,
  FileText,
} from "lucide-react";

import { ActividadTimelineList } from "../actividades/ActividadTimelineList";
import { ContactosList } from "../contactos/ContactosList";
import { ClienteResumenContent } from "./ClienteResumenContent";
import { ESTATUS_LABELS } from "./estatus";

const TABS = [
  { key: "info", label: "Info", icon: Users },
  { key: "resumen", label: "Resumen", icon: FileText },
  { key: "actividades", label: "Actividades", icon: Activity },
  { key: "contactos", label: "Contactos", icon: Users2 },
];

/**
 * ClienteDetallePanel
 * Ficha del cliente seleccionado, con tabs Info/Resumen/Actividades/Contactos.
 * `onClose` es opcional: solo lo pasa el wrapper de slide-over en mobile
 * (ClientesView), para mostrar el botón de regreso. En desktop el panel
 * vive inline en la columna derecha y no se le pasa `onClose`.
 */
export const ClienteDetallePanel = ({
  cliente,
  vendedores = [],
  regiones = [],
  fetchResumen,
  onEdit,
  onAsignarVendedor,
  onDelete,
  onClose,
}) => {
  const [tabActiva, setTabActiva] = useState("info");
  // Resetea la tab activa a "info" cuando cambia el cliente seleccionado.
  // Se ajusta durante el render (mismo patrón que ProspectoDetallePanel del
  // piloto) en vez de un useEffect.
  const [clienteIdActivo, setClienteIdActivo] = useState(cliente?.id);
  if (cliente?.id !== clienteIdActivo) {
    setClienteIdActivo(cliente?.id);
    setTabActiva("info");
  }

  if (!cliente) {
    return (
      <div className='h-full flex flex-col items-center justify-center text-center p-10'>
        <Users className='w-12 h-12 text-gray-300 dark:text-gray-600 mb-4' />
        <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
          Selecciona un cliente
        </h3>
        <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
          Elige un registro de la lista para ver su ficha completa
        </p>
      </div>
    );
  }

  const nombreVendedor = (id) =>
    vendedores.find((v) => String(v.id) === String(id))?.nombre ||
    "Sin asignar";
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
                {cliente.nombre}
              </h2>
              <span className='inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold text-white bg-linear-to-r from-crm-start to-crm-end'>
                {ESTATUS_LABELS[cliente.estatus] || cliente.estatus}
              </span>
            </div>
            {cliente.rfc && (
              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5'>
                {cliente.rfc}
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
            onClick={() => onEdit(cliente)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors'
          >
            <Edit className='w-3.5 h-3.5' />
            Editar
          </button>
          <button
            onClick={() => onAsignarVendedor(cliente)}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors'
          >
            <VendedorIcon className='w-3.5 h-3.5' />
            Asignar vendedor
          </button>
          <button
            onClick={() => onDelete(cliente)}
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
                ? "text-crm-start dark:text-crm-end border-crm-start dark:border-crm-end"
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
                <Mail className='w-3.5 h-3.5' />
                Email
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.email ? (
                  <a
                    href={`mailto:${cliente.email}`}
                    className='hover:text-crm-start dark:hover:text-crm-end'
                  >
                    {cliente.email}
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
                {cliente.telefono || "—"}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <VendedorIcon className='w-3.5 h-3.5' />
                Vendedor
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.vendedor?.nombre ||
                  nombreVendedor(cliente.vendedor_id)}
              </dd>
            </div>
            <div>
              <dt className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5'>
                <MapPin className='w-3.5 h-3.5' />
                Región
              </dt>
              <dd className='text-sm text-gray-900 dark:text-white mt-0.5'>
                {cliente.region?.nombre || nombreRegion(cliente.region_id)}
              </dd>
            </div>
          </dl>
        )}

        <div className={tabActiva === "resumen" ? "" : "hidden"}>
          <ClienteResumenContent
            key={cliente.id}
            cliente={cliente}
            fetchResumen={fetchResumen}
            activo={tabActiva === "resumen"}
          />
        </div>

        <div className={tabActiva === "actividades" ? "" : "hidden"}>
          <ActividadTimelineList
            entidadTipo='cliente'
            entidadId={cliente.id}
            entidadNombre={cliente.nombre}
            activo={tabActiva === "actividades"}
          />
        </div>

        <div className={tabActiva === "contactos" ? "" : "hidden"}>
          <ContactosList
            entidadTipo='cliente'
            entidadId={cliente.id}
            entidadNombre={cliente.nombre}
            activo={tabActiva === "contactos"}
          />
        </div>
      </div>
    </div>
  );
};

export default ClienteDetallePanel;

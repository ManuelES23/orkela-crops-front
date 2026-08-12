import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Activity,
  Edit,
  Trash2,
  Clock,
  UserCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useActividades } from "../../../hooks/crm/actividades/useActividades";
import { useCrmCatalogos } from "../../../hooks/crm/useCrmCatalogos";
import { useAlert } from "../../../contexts/AlertContext";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { ActividadFormModal } from "./ActividadFormModal";
import { TIPOS_ACTIVIDAD } from "./tipos";

const TIPO_MAP = TIPOS_ACTIVIDAD.reduce((acc, t) => {
  acc[t.value] = t;
  return acc;
}, {});

const COLOR_CLASSES = {
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
  emerald:
    "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300",
  indigo:
    "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300",
  amber: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300",
  purple:
    "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300",
  gray: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

const formatFecha = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// "hace 2 días", "hace 5 minutos", "justo ahora"... sin dependencias externas.
const UNIDADES_RELATIVAS = [
  { limite: 60, divisor: 1, singular: "segundo", plural: "segundos" },
  { limite: 3600, divisor: 60, singular: "minuto", plural: "minutos" },
  { limite: 86400, divisor: 3600, singular: "hora", plural: "horas" },
  { limite: 604800, divisor: 86400, singular: "día", plural: "días" },
  { limite: 2629800, divisor: 604800, singular: "semana", plural: "semanas" },
  { limite: 31557600, divisor: 2629800, singular: "mes", plural: "meses" },
  { limite: Infinity, divisor: 31557600, singular: "año", plural: "años" },
];

const formatFechaRelativa = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";

  const diffMs = Date.now() - d.getTime();
  const diffSegundos = Math.round(diffMs / 1000);

  if (diffSegundos < 10) return "justo ahora";
  if (diffSegundos < 0) return "en un momento";

  const unidad = UNIDADES_RELATIVAS.find((u) => diffSegundos < u.limite);
  const cantidad = Math.floor(diffSegundos / unidad.divisor);
  const etiqueta = cantidad === 1 ? unidad.singular : unidad.plural;
  return `hace ${cantidad} ${etiqueta}`;
};

const LONGITUD_TRUNCADA = 160;

const ActividadTimelineItem = ({ actividad: a, onEdit, onDelete }) => {
  const [expandido, setExpandido] = useState(false);

  const tipo = TIPO_MAP[a.tipo] || TIPO_MAP.nota;
  const Icon = tipo.icon;
  const colorCls = COLOR_CLASSES[tipo.color] || COLOR_CLASSES.gray;

  const descripcion = a.descripcion || "";
  const esLarga = descripcion.length > LONGITUD_TRUNCADA;
  const descripcionMostrada =
    esLarga && !expandido
      ? `${descripcion.slice(0, LONGITUD_TRUNCADA).trimEnd()}…`
      : descripcion;

  return (
    <motion.li
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className='mb-6 ml-6 last:mb-0'
    >
      <span
        className={`absolute -left-3.5 flex items-center justify-center w-7 h-7 rounded-full ring-4 ring-white dark:ring-gray-800 ${colorCls}`}
      >
        <Icon className='w-3.5 h-3.5' />
      </span>
      <div className='group rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex-1 min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${colorCls}`}
              >
                {tipo.label}
              </span>
              <time
                className='text-xs text-gray-500 dark:text-gray-400 cursor-default'
                title={formatFecha(a.fecha_actividad)}
              >
                {formatFechaRelativa(a.fecha_actividad)}
              </time>
            </div>
            <p className='text-sm text-gray-900 dark:text-white mt-2 whitespace-pre-wrap wrap-break-word'>
              {descripcionMostrada}
            </p>
            {esLarga && (
              <button
                type='button'
                onClick={() => setExpandido((prev) => !prev)}
                className='text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline mt-1'
              >
                {expandido ? "Ver menos" : "Ver más"}
              </button>
            )}
            {a.resultado && (
              <p className='text-sm text-gray-600 dark:text-gray-300 mt-1.5 pl-3 border-l-2 border-emerald-400'>
                {a.resultado}
              </p>
            )}
            <div className='flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-500 dark:text-gray-400'>
              {a.vendedor?.nombre && (
                <span className='flex items-center gap-1'>
                  <UserCheck className='w-3.5 h-3.5' />
                  {a.vendedor.nombre}
                </span>
              )}
              {a.duracion_minutos != null && (
                <span className='flex items-center gap-1'>
                  <Clock className='w-3.5 h-3.5' />
                  {a.duracion_minutos} min
                </span>
              )}
            </div>
          </div>
          <div className='flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity'>
            <button
              onClick={() => onEdit(a)}
              className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
              title='Editar'
            >
              <Edit className='w-4 h-4' />
            </button>
            <button
              onClick={() => onDelete(a)}
              className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
              title='Eliminar'
            >
              <Trash2 className='w-4 h-4' />
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  );
};

/**
 * ActividadTimelineList
 * Cuerpo reutilizable del timeline de actividades de una entidad
 * (prospecto | cliente | oportunidad | empresa_externa): franja de
 * "N actividades + Nueva actividad", estados de carga/vacío/error, y el
 * timeline en sí. Sin chrome de modal — lo usan tanto
 * ActividadesTimelineModal (dentro de un modal) como ProspectoDetallePanel
 * (dentro de una tab, Task 7).
 *
 * `activo` controla cuándo se dispara el fetch: en un modal es `isOpen`,
 * en una tab de panel es "esta tab está seleccionada ahora mismo" — así
 * el panel puede cargar cada tab bajo demanda en vez de las 3 de un jalón.
 */
export const ActividadTimelineList = ({
  entidadTipo,
  entidadId,
  entidadNombre,
  activo = true,
}) => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const { vendedores } = useCrmCatalogos({
    cargarVendedores: true,
    cargarRegiones: false,
  });

  const {
    actividades,
    loading,
    error,
    fetchActividades,
    createActividad,
    updateActividad,
    deleteActividad,
  } = useActividades({ entidad_tipo: entidadTipo, entidad_id: entidadId });

  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (activo && entidadTipo && entidadId) {
      fetchActividades({ entidad_tipo: entidadTipo, entidad_id: entidadId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, entidadTipo, entidadId]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((a) => {
    setSelected(a);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (a) => {
      const ok = await confirmDelete(
        `la actividad "${a.descripcion?.slice(0, 40)}..."`,
      );
      if (!ok) return;
      try {
        await deleteActividad(a.id);
        alert.success("Actividad eliminada correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar la actividad");
      }
    },
    [confirmDelete, deleteActividad, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateActividad(selected.id, payload);
          alert.success("Actividad actualizada correctamente");
        } else {
          await createActividad(payload);
          alert.success("Actividad registrada correctamente");
        }
        setFormOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar la actividad");
        throw err;
      }
    },
    [selected, updateActividad, createActividad, alert],
  );

  return (
    <>
      <div className='p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {actividades.length} actividad{actividades.length !== 1 && "es"}{" "}
          registrada{actividades.length !== 1 && "s"}
        </p>
        <button
          onClick={handleCreate}
          className='inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 text-sm font-medium'
        >
          <Plus className='w-4 h-4' />
          Nueva actividad
        </button>
      </div>

      {loading ? (
        <div className='flex justify-center py-16'>
          <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
        </div>
      ) : error ? (
        <div className='p-12 text-center'>
          <AlertCircle className='w-12 h-12 text-red-300 dark:text-red-700 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            No se pudieron cargar las actividades
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>{error}</p>
          <button
            onClick={() =>
              fetchActividades({ entidad_tipo: entidadTipo, entidad_id: entidadId })
            }
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium mx-auto'
          >
            <RefreshCw className='w-4 h-4' />
            Reintentar
          </button>
        </div>
      ) : actividades.length === 0 ? (
        <div className='p-12 text-center'>
          <Activity className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            Sin actividades registradas
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
            Registra llamadas, correos, visitas y notas de seguimiento
          </p>
        </div>
      ) : (
        <div className='p-6'>
          <ol className='relative border-l border-gray-200 dark:border-gray-700 ml-3'>
            {actividades.map((a) => (
              <ActividadTimelineItem
                key={a.id}
                actividad={a}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </ol>
        </div>
      )}

      <ActividadFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        actividad={selected}
        entidadTipo={entidadTipo}
        entidadId={entidadId}
        entidadNombre={entidadNombre}
        vendedores={vendedores}
      />
    </>
  );
};

export default ActividadTimelineList;

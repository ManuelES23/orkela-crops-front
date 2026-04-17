import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Trash,
  Search,
  Calendar,
  ChevronDown,
  ChevronRight,
  Leaf,
  Snowflake,
  Package,
} from "lucide-react";
import { useRezagaEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

const tipoRezagaConfig = {
  produccion: {
    label: "Producción",
    icon: Package,
    bg: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  },
  cuarto_frio: {
    label: "Cuarto Frío",
    icon: Snowflake,
    bg: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
  },
};

const subtipoRezagaConfig = {
  hoja: {
    label: "Hoja",
    icon: Leaf,
    bg: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  },
  producto: {
    label: "Producto",
    icon: Package,
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  },
};

const statusConfig = {
  pendiente: {
    label: "Pendiente",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  vendida: {
    label: "Vendida",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  destruida: {
    label: "Destruida",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const getProcesoVariedad = (p) => p?.etapa?.variedad?.nombre || "";

const getProcesoCultivo = (p) => p?.etapa?.variedad?.cultivo?.nombre || "";

// ---------- Inline form for adding rezaga to a proceso ----------
const RezagaInlineForm = ({ proceso, onSave, saving }) => {
  const cultivo = getProcesoCultivo(proceso);
  const [formData, setFormData] = useState({
    tipoRezaga: "produccion",
    subtipoRezaga: "hoja",
    cantidadKg: "",
    observaciones: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.cantidadKg || parseFloat(formData.cantidadKg) <= 0) return;
    onSave({
      procesoId: proceso.id,
      entityId: proceso.entityId,
      tipoRezaga: formData.tipoRezaga,
      subtipoRezaga: formData.subtipoRezaga,
      cantidadKg: formData.cantidadKg,
      observaciones: formData.observaciones,
    });
    setFormData({
      tipoRezaga: "produccion",
      subtipoRezaga: "hoja",
      cantidadKg: "",
      observaciones: "",
    });
  };

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm";

  return (
    <form
      onSubmit={handleSubmit}
      className='flex flex-wrap items-end gap-2 mt-3'
    >
      <div className='w-36'>
        <label
          htmlFor={`origen-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Origen
        </label>
        <select
          id={`origen-${proceso.id}`}
          value={formData.tipoRezaga}
          onChange={(e) =>
            setFormData({ ...formData, tipoRezaga: e.target.value })
          }
          className={inputClass}
        >
          <option value='produccion'>Producción</option>
          <option value='cuarto_frio'>Cuarto Frío</option>
        </select>
      </div>
      <div className='w-40'>
        <label
          htmlFor={`tipo-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Tipo
        </label>
        <select
          id={`tipo-${proceso.id}`}
          value={formData.subtipoRezaga}
          onChange={(e) =>
            setFormData({ ...formData, subtipoRezaga: e.target.value })
          }
          className={inputClass}
        >
          <option value='hoja'>Hoja</option>
          <option value='producto'>
            Producto{cultivo ? ` (${cultivo})` : ""}
          </option>
        </select>
      </div>
      <div className='w-28'>
        <label
          htmlFor={`cant-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Cantidad (kg)
        </label>
        <input
          id={`cant-${proceso.id}`}
          type='number'
          step='0.01'
          min='0.01'
          value={formData.cantidadKg}
          onChange={(e) =>
            setFormData({ ...formData, cantidadKg: e.target.value })
          }
          className={inputClass}
          required
        />
      </div>
      <div className='flex-1 min-w-[120px]'>
        <label
          htmlFor={`obs-${proceso.id}`}
          className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'
        >
          Observaciones
        </label>
        <input
          id={`obs-${proceso.id}`}
          type='text'
          value={formData.observaciones}
          onChange={(e) =>
            setFormData({ ...formData, observaciones: e.target.value })
          }
          className={inputClass}
          placeholder='Opcional...'
        />
      </div>
      <button
        type='submit'
        disabled={saving || !formData.cantidadKg}
        className='flex items-center gap-1 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-colors'
      >
        <Plus className='w-4 h-4' />
        Agregar
      </button>
    </form>
  );
};

// ---------- Proceso card with its rezagas ----------
const ProcesoRezagaCard = ({
  proceso,
  onAddRezaga,
  onDeleteRezaga,
  saving,
}) => {
  const [expanded, setExpanded] = useState(true);
  const rezagas = proceso.rezagasDelDia || [];
  const totalKg = rezagas.reduce(
    (a, r) => a + (parseFloat(r.cantidadKg) || 0),
    0,
  );
  const productor = proceso.productor
    ? `${proceso.productor.nombre} ${proceso.productor.apellido || ""}`.trim()
    : "—";
  const variedad = getProcesoVariedad(proceso);
  const cultivo = getProcesoCultivo(proceso);

  return (
    <Card className='overflow-hidden'>
      <button
        type='button'
        onClick={() => setExpanded(!expanded)}
        className='w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors text-left'
      >
        <div className='flex items-center gap-3'>
          {expanded ? (
            <ChevronDown className='w-5 h-5 text-gray-400' />
          ) : (
            <ChevronRight className='w-5 h-5 text-gray-400' />
          )}
          <div>
            <span className='font-mono text-sm font-bold text-amber-600 dark:text-amber-400'>
              {proceso.folioProceso}
            </span>
            <span className='text-sm text-gray-600 dark:text-gray-300 ml-2'>
              {productor}
              {variedad ? ` · ${variedad}` : ""}
              {cultivo ? ` (${cultivo})` : ""}
            </span>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          {rezagas.length > 0 && (
            <span className='text-xs font-medium text-gray-500 dark:text-gray-400'>
              {rezagas.length} registro{rezagas.length !== 1 ? "s" : ""} ·{" "}
              {totalKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg
            </span>
          )}
          <span className='text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 font-medium'>
            {proceso.pesoEntradaKg || 0} kg entrada
          </span>
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='overflow-hidden'
          >
            <div className='px-4 pb-4 border-t border-gray-200 dark:border-gray-700'>
              {rezagas.length > 0 && (
                <div className='mt-3 overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead>
                      <tr className='text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        <th className='px-3 py-2'>Origen</th>
                        <th className='px-3 py-2'>Tipo</th>
                        <th className='px-3 py-2 text-right'>Cantidad (kg)</th>
                        <th className='px-3 py-2'>Observaciones</th>
                        <th className='px-3 py-2'>Estado</th>
                        <th className='px-3 py-2 text-right'>Acciones</th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                      {rezagas.map((r) => {
                        const tc =
                          tipoRezagaConfig[r.tipoRezaga] ||
                          tipoRezagaConfig.produccion;
                        const sc =
                          subtipoRezagaConfig[r.subtipoRezaga] ||
                          subtipoRezagaConfig.hoja;
                        const st =
                          statusConfig[r.status] || statusConfig.pendiente;
                        const TcIcon = tc.icon;
                        const ScIcon = sc.icon;
                        return (
                          <tr
                            key={r.id}
                            className='hover:bg-gray-50 dark:hover:bg-gray-700/30'
                          >
                            <td className='px-3 py-2'>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tc.bg}`}
                              >
                                <TcIcon className='w-3 h-3' />
                                {tc.label}
                              </span>
                            </td>
                            <td className='px-3 py-2'>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                              >
                                <ScIcon className='w-3 h-3' />
                                {sc.label}
                              </span>
                            </td>
                            <td className='px-3 py-2 text-right font-medium text-gray-900 dark:text-white'>
                              {parseFloat(r.cantidadKg || 0).toLocaleString(
                                "es-MX",
                                { minimumFractionDigits: 1 },
                              )}
                            </td>
                            <td className='px-3 py-2 text-gray-600 dark:text-gray-400 max-w-[200px] truncate'>
                              {r.observaciones || "—"}
                            </td>
                            <td className='px-3 py-2'>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${st.bg}`}
                              >
                                {st.label}
                              </span>
                            </td>
                            <td className='px-3 py-2 text-right'>
                              <button
                                onClick={() => onDeleteRezaga(r)}
                                className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg text-red-600'
                                title='Eliminar rezaga'
                                aria-label='Eliminar rezaga'
                              >
                                <Trash2 className='w-4 h-4' />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <RezagaInlineForm
                proceso={proceso}
                onSave={onAddRezaga}
                saving={saving}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

// ---------- Main View ----------
export function RezagaEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    procesosDelDia,
    loadingProcesos,
    fetchRezagas,
    fetchProcesosDelDia,
    createRezaga,
    deleteRezaga,
  } = useRezagaEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [fechaSeleccionada, setFechaSeleccionada] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (temporadaActiva?.id && fechaSeleccionada) {
      fetchProcesosDelDia(fechaSeleccionada);
    }
  }, [
    temporadaActiva?.id,
    empaqueActivo?.id,
    fechaSeleccionada,
    fetchProcesosDelDia,
  ]);

  const handleAddRezaga = useCallback(
    async (data) => {
      setSaving(true);
      try {
        await createRezaga({
          ...data,
          fecha: fechaSeleccionada,
        });
        alert.success("Rezaga registrada");
        fetchProcesosDelDia(fechaSeleccionada);
        fetchRezagas();
      } catch {
        alert.error("Error al registrar rezaga");
      } finally {
        setSaving(false);
      }
    },
    [createRezaga, fechaSeleccionada, fetchProcesosDelDia, fetchRezagas, alert],
  );

  const handleDeleteRezaga = useCallback(
    (r) => {
      const folio = r.folioRezaga || r.proceso?.folioProceso || "—";
      confirmDelete(`Rezaga ${folio}`, async () => {
        await deleteRezaga(r.id);
        alert.success("Rezaga eliminada");
        fetchProcesosDelDia(fechaSeleccionada);
        fetchRezagas();
      });
    },
    [
      confirmDelete,
      deleteRezaga,
      fetchProcesosDelDia,
      fetchRezagas,
      fechaSeleccionada,
      alert,
    ],
  );

  const filteredProcesos = procesosDelDia.filter((p) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const folio = (p.folioProceso || "").toLowerCase();
    const prod = p.productor
      ? `${p.productor.nombre} ${p.productor.apellido || ""}`.toLowerCase()
      : "";
    const variedad = getProcesoVariedad(p).toLowerCase();
    return (
      folio.includes(term) || prod.includes(term) || variedad.includes(term)
    );
  });

  const totalRezagasKg = procesosDelDia.reduce((acc, p) => {
    const rezs = p.rezagasDelDia || [];
    return acc + rezs.reduce((a, r) => a + (parseFloat(r.cantidadKg) || 0), 0);
  }, 0);

  const totalRezagasCount = procesosDelDia.reduce(
    (acc, p) => acc + (p.rezagasDelDia?.length || 0),
    0,
  );

  if (!temporadaActiva)
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada
          </p>
        </Card>
      </div>
    );

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Trash"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Rezaga"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Registro de rezaga por folio procesado
            </p>
          </div>
        </div>
      </div>

      {/* Date selector + stats */}
      <Card className='p-4'>
        <div className='flex flex-col sm:flex-row items-start sm:items-center gap-4'>
          <div className='flex items-center gap-2'>
            <Calendar className='w-5 h-5 text-amber-600' />
            <label
              htmlFor='fechaRezaga'
              className='text-sm font-medium text-gray-700 dark:text-gray-300'
            >
              Fecha:
            </label>
            <input
              id='fechaRezaga'
              type='date'
              value={fechaSeleccionada}
              onChange={(e) => setFechaSeleccionada(e.target.value)}
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>
          <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
            <span>
              <strong className='text-gray-900 dark:text-white'>
                {procesosDelDia.length}
              </strong>{" "}
              folios procesados
            </span>
            <span>
              <strong className='text-gray-900 dark:text-white'>
                {totalRezagasCount}
              </strong>{" "}
              rezagas
            </span>
            <span>
              <strong className='text-amber-600 dark:text-amber-400'>
                {totalRezagasKg.toLocaleString("es-MX", {
                  minimumFractionDigits: 1,
                })}
              </strong>{" "}
              kg total
            </span>
          </div>
          <div className='flex-1' />
          <div className='relative w-full sm:w-64'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Buscar folio, productor...'
              className='w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 text-sm'
            />
          </div>
        </div>
      </Card>

      {/* Procesos list */}
      {loadingProcesos ? (
        <LoadingScreen message='Cargando folios del día...' />
      ) : filteredProcesos.length === 0 ? (
        <Card className='p-12 text-center'>
          <Trash className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search
              ? "Sin resultados para la búsqueda"
              : "No hay folios procesados en esta fecha"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {filteredProcesos.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ProcesoRezagaCard
                proceso={p}
                onAddRezaga={handleAddRezaga}
                onDeleteRezaga={handleDeleteRezaga}
                saving={saving}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RezagaEmpaqueView;

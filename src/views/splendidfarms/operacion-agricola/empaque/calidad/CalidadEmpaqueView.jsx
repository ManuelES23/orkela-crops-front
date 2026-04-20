import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  ClipboardCheck,
  Search,
  X,
  Calendar,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useCalidadEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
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

const resultadoConfig = {
  aprobada: {
    label: "Aprobada",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  condicionada: {
    label: "Condicionada",
    bg: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  },
  rechazada: {
    label: "Rechazada",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const formatProcesoLabel = (p) => {
  const productor = p.productor
    ? `${p.productor.nombre} ${p.productor.apellido || ""}`.trim()
    : "";
  const lote = p.lote?.nombre || "";
  const variedad =
    p.etapa?.variedad?.nombre ||
    p.recepcion?.salidaCampo?.variedad?.nombre ||
    "";
  const parts = [p.folioProceso, productor, lote, variedad].filter(Boolean);
  return parts.join(" · ");
};

const CalidadFormModal = ({
  isOpen,
  onClose,
  calidad,
  onSave,
  procesosEnProceso,
}) => {
  const [formData, setFormData] = useState({
    procesoId: "",
    entityId: "",
    fechaEvaluacion: new Date().toISOString().split("T")[0],
    resultado: "aprobada",
    porcentajeDefectos: "",
    defectosEncontrados: "",
    temperatura: "",
    humedad: "",
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (calidad) {
      setFormData({
        procesoId: calidad.evaluableId || "",
        entityId: calidad.entityId || "",
        fechaEvaluacion: calidad.fechaEvaluacion
          ? String(calidad.fechaEvaluacion).split("T")[0]
          : "",
        resultado: calidad.resultado || "aprobada",
        porcentajeDefectos: calidad.porcentajeDefectos || "",
        defectosEncontrados: calidad.defectosEncontrados || "",
        temperatura: calidad.temperatura || "",
        humedad: calidad.humedad || "",
        observaciones: calidad.observaciones || "",
      });
    } else {
      setFormData({
        procesoId: "",
        entityId: "",
        fechaEvaluacion: new Date().toISOString().split("T")[0],
        resultado: "aprobada",
        porcentajeDefectos: "",
        defectosEncontrados: "",
        temperatura: "",
        humedad: "",
        observaciones: "",
      });
    }
  }, [calidad]);

  const handleProcesoChange = (procesoId) => {
    const proceso = procesosEnProceso.find(
      (p) => String(p.id) === String(procesoId),
    );
    setFormData({ ...formData, procesoId, entityId: proceso?.entityId || "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {calidad ? "Editar Evaluación" : "Nueva Evaluación de Calidad"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>
        <form onSubmit={handleSubmit} className='p-6 space-y-4 overflow-y-auto'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Folio (Proceso en curso) <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.procesoId}
              onChange={(e) => handleProcesoChange(e.target.value)}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
              required
            >
              <option value=''>Seleccionar folio...</option>
              {procesosEnProceso.map((p) => (
                <option key={p.id} value={p.id}>
                  {formatProcesoLabel(p)}
                </option>
              ))}
            </select>
          </div>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fechaEvaluacion}
                onChange={(e) =>
                  setFormData({ ...formData, fechaEvaluacion: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Resultado <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.resultado}
                onChange={(e) =>
                  setFormData({ ...formData, resultado: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
                required
              >
                <option value='aprobada'>Aprobada</option>
                <option value='condicionada'>Condicionada</option>
                <option value='rechazada'>Rechazada</option>
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                % Defectos
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                max='100'
                value={formData.porcentajeDefectos}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    porcentajeDefectos: e.target.value,
                  })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Temperatura (°C)
              </label>
              <input
                type='number'
                step='0.1'
                value={formData.temperatura}
                onChange={(e) =>
                  setFormData({ ...formData, temperatura: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Humedad (%)
              </label>
              <input
                type='number'
                step='0.1'
                min='0'
                max='100'
                value={formData.humedad}
                onChange={(e) =>
                  setFormData({ ...formData, humedad: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
              />
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Defectos Encontrados
            </label>
            <textarea
              value={formData.defectosEncontrados}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  defectosEncontrados: e.target.value,
                })
              }
              rows={3}
              placeholder='Describa los defectos encontrados...'
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <textarea
              value={formData.observaciones}
              onChange={(e) =>
                setFormData({ ...formData, observaciones: e.target.value })
              }
              rows={2}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
            />
          </div>
        </form>
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='px-6 py-2.5 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-emerald-600/20'
          >
            {saving ? "Guardando..." : calidad ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function CalidadEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    evaluaciones,
    procesosEnProceso,
    loading,
    createEvaluacion,
    updateEvaluacion,
    deleteEvaluacion,
  } = useCalidadEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [collapsedDays, setCollapsedDays] = useState({});

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };
  const handleEdit = (c) => {
    setSelected(c);
    setModalOpen(true);
  };
  const handleDelete = (c) => {
    const folio = c.evaluable?.folioProceso || c.folioEvaluacion;
    confirmDelete(`Evaluación ${folio}`, async () => {
      await deleteEvaluacion(c.id);
      alert.success("Evaluación eliminada");
    });
  };
  const handleSave = async (data) => {
    if (selected) {
      await updateEvaluacion(selected.id, data);
      alert.success("Evaluación actualizada");
    } else {
      await createEvaluacion(data);
      alert.success("Evaluación registrada");
    }
    setModalOpen(false);
  };

  const filtered = evaluaciones.filter((c) => {
    const folio = c.evaluable?.folioProceso || c.folioEvaluacion || "";
    const productor = c.evaluable?.productor
      ? `${c.evaluable.productor.nombre} ${c.evaluable.productor.apellido || ""}`
      : "";
    const term = search.toLowerCase();
    return (
      folio.toLowerCase().includes(term) ||
      productor.toLowerCase().includes(term) ||
      c.resultado?.toLowerCase().includes(term) ||
      c.defectosEncontrados?.toLowerCase().includes(term)
    );
  });

  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((c) => {
      const key = c.fechaEvaluacion
        ? String(c.fechaEvaluacion).split("T")[0]
        : "sin-fecha";
      (groups[key] ||= []).push(c);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const formatDiaGrupo = (key) => {
    if (key === "sin-fecha") return "Sin fecha";
    const [y, m, d] = key.split("-");
    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ];
    const meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    const date = new Date(+y, +m - 1, +d);
    return `${dias[date.getDay()]} ${+d} ${meses[+m - 1]} ${y}`;
  };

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
  if (loading && evaluaciones.length === 0)
    return <LoadingScreen message='Cargando evaluaciones...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ClipboardCheck"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Calidad"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {evaluaciones.length} evaluaciones
            </p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' /> Nueva Evaluación
        </button>
      </div>

      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio, productor, resultado...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <ClipboardCheck className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "Sin resultados" : "No hay evaluaciones registradas"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {groupedByDay.map(([dateKey, items]) => {
            const isCollapsed = collapsedDays[dateKey];
            return (
              <Card key={dateKey} className='overflow-hidden'>
                <button
                  onClick={() => toggleDay(dateKey)}
                  className='w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'
                >
                  <div className='flex items-center gap-3'>
                    {isCollapsed ? (
                      <ChevronRight className='w-4 h-4 text-gray-400' />
                    ) : (
                      <ChevronDown className='w-4 h-4 text-gray-400' />
                    )}
                    <span className='font-semibold text-gray-800 dark:text-white text-sm'>
                      {formatDiaGrupo(dateKey)}
                    </span>
                    <span className='text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full'>
                      {items.length} evaluaci\u00f3n
                      {items.length !== 1 ? "es" : ""}
                    </span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                          <thead className='bg-gray-50/50 dark:bg-gray-700/30'>
                            <tr>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Folio
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Productor
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Resultado
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                % Defectos
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Temp.
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Defectos
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {items.map((c) => {
                              const rc =
                                resultadoConfig[c.resultado] ||
                                resultadoConfig.aprobada;
                              const folio =
                                c.evaluable?.folioProceso || c.folioEvaluacion;
                              const productor = c.evaluable?.productor
                                ? `${c.evaluable.productor.nombre} ${c.evaluable.productor.apellido || ""}`.trim()
                                : "\u2014";
                              return (
                                <tr
                                  key={c.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                >
                                  <td className='px-3 py-2.5 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                                    {folio}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                    {productor}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <span
                                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${rc.bg}`}
                                    >
                                      {rc.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                                    {c.porcentajeDefectos != null
                                      ? `${c.porcentajeDefectos}%`
                                      : "\u2014"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300'>
                                    {c.temperatura != null
                                      ? `${c.temperatura}\u00b0C`
                                      : "\u2014"}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-700 dark:text-gray-300 max-w-[200px] truncate'>
                                    {c.defectosEncontrados || "\u2014"}
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <div className='flex items-center justify-center gap-1'>
                                      <button
                                        onClick={() => handleEdit(c)}
                                        className='p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900 rounded-lg text-emerald-600'
                                        title='Editar'
                                      >
                                        <Edit className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => handleDelete(c)}
                                        className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                                        title='Eliminar'
                                      >
                                        <Trash2 className='w-4 h-4' />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}

      <CalidadFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        calidad={selected}
        onSave={handleSave}
        procesosEnProceso={procesosEnProceso}
      />
    </div>
  );
}

export default CalidadEmpaqueView;

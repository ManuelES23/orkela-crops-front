import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Trash, Search, X, Calendar } from "lucide-react";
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

const tipoRezagaConfig = {
  descarte: {
    label: "Descarte",
    bg: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  },
  merma: {
    label: "Merma",
    bg: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  },
  segunda: {
    label: "Segunda",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  basura: {
    label: "Basura",
    bg: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
};

const formatProcesoLabel = (p) => {
  const productor = p.productor
    ? `${p.productor.nombre} ${p.productor.apellido || ""}`.trim()
    : "";
  const lote = p.lote?.nombre || "";
  const variedad = p.etapa?.variedad?.nombre || "";
  const parts = [p.folioProceso, productor, lote, variedad].filter(Boolean);
  return parts.join(" · ");
};

const RezagaFormModal = ({
  isOpen,
  onClose,
  rezaga,
  onSave,
  procesosEnProceso,
}) => {
  const [formData, setFormData] = useState({
    procesoId: "",
    entityId: "",
    tipoRezaga: "descarte",
    fecha: new Date().toISOString().split("T")[0],
    cantidadKg: "",
    motivo: "",
    status: "pendiente",
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (rezaga) {
      setFormData({
        procesoId: rezaga.procesoId || "",
        entityId: rezaga.entityId || "",
        tipoRezaga: rezaga.tipoRezaga || "descarte",
        fecha: rezaga.fecha ? String(rezaga.fecha).split("T")[0] : "",
        cantidadKg: rezaga.cantidadKg || "",
        motivo: rezaga.motivo || "",
        status: rezaga.status || "pendiente",
        observaciones: rezaga.observaciones || "",
      });
    } else {
      setFormData({
        procesoId: "",
        entityId: "",
        tipoRezaga: "descarte",
        fecha: new Date().toISOString().split("T")[0],
        cantidadKg: "",
        motivo: "",
        status: "pendiente",
        observaciones: "",
      });
    }
  }, [rezaga, isOpen]);

  const handleProcesoChange = (procesoId) => {
    const proceso = procesosEnProceso.find(
      (p) => String(p.id) === String(procesoId),
    );
    setFormData({
      ...formData,
      procesoId,
      entityId: proceso?.entityId || "",
    });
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
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {rezaga ? "Editar Rezaga" : "Nueva Rezaga"}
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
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
                Tipo <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.tipoRezaga}
                onChange={(e) =>
                  setFormData({ ...formData, tipoRezaga: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
                required
              >
                <option value='descarte'>Descarte</option>
                <option value='merma'>Merma</option>
                <option value='segunda'>Segunda</option>
                <option value='basura'>Basura</option>
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fecha}
                onChange={(e) =>
                  setFormData({ ...formData, fecha: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Cantidad (kg) <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.cantidadKg}
                onChange={(e) =>
                  setFormData({ ...formData, cantidadKg: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Estado
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
              >
                <option value='pendiente'>Pendiente</option>
                <option value='vendida'>Vendida</option>
                <option value='destruida'>Destruida</option>
              </select>
            </div>
            <div className='md:col-span-2'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Motivo
              </label>
              <input
                type='text'
                value={formData.motivo}
                onChange={(e) =>
                  setFormData({ ...formData, motivo: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
              />
            </div>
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
              rows={3}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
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
            className='px-6 py-2.5 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-amber-600/20'
          >
            {saving ? "Guardando..." : rezaga ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function RezagaEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    rezagas,
    procesosEnProceso,
    loading,
    createRezaga,
    updateRezaga,
    deleteRezaga,
  } = useRezagaEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };
  const handleEdit = (r) => {
    setSelected(r);
    setModalOpen(true);
  };
  const handleDelete = (r) => {
    const folio = r.proceso?.folioProceso || r.folioRezaga;
    confirmDelete(`Rezaga ${folio}`, async () => {
      await deleteRezaga(r.id);
      alert.success("Rezaga eliminada");
    });
  };
  const handleSave = async (data) => {
    if (selected) {
      await updateRezaga(selected.id, data);
      alert.success("Rezaga actualizada");
    } else {
      await createRezaga(data);
      alert.success("Rezaga registrada");
    }
    setModalOpen(false);
  };

  const filtered = rezagas.filter((r) => {
    const folio = r.proceso?.folioProceso || r.folioRezaga || "";
    const productor = r.proceso?.productor
      ? `${r.proceso.productor.nombre} ${r.proceso.productor.apellido || ""}`
      : "";
    const term = search.toLowerCase();
    return (
      folio.toLowerCase().includes(term) ||
      productor.toLowerCase().includes(term) ||
      r.tipoRezaga?.toLowerCase().includes(term) ||
      r.motivo?.toLowerCase().includes(term)
    );
  });

  const totalKg = filtered.reduce(
    (a, r) => a + (parseFloat(r.cantidadKg) || 0),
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
  if (loading && rezagas.length === 0)
    return <LoadingScreen message='Cargando rezaga...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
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
              {rezagas.length} registros ·{" "}
              {totalKg.toLocaleString("es-MX", { minimumFractionDigits: 1 })} kg
            </p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' /> Nueva Rezaga
        </button>
      </div>

      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio, productor, tipo, motivo...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <Trash className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "Sin resultados" : "No hay rezaga registrada"}
          </p>
        </Card>
      ) : (
        <Card className='overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Folio
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Productor
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Tipo
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Fecha
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Cantidad (kg)
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Motivo
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Estado
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {filtered.map((r) => {
                  const sc = statusConfig[r.status] || statusConfig.pendiente;
                  const tc =
                    tipoRezagaConfig[r.tipoRezaga] || tipoRezagaConfig.descarte;
                  const folio = r.proceso?.folioProceso || r.folioRezaga;
                  const productor = r.proceso?.productor
                    ? `${r.proceso.productor.nombre} ${r.proceso.productor.apellido || ""}`.trim()
                    : "—";
                  return (
                    <tr
                      key={r.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='px-4 py-3 font-mono text-sm font-medium text-amber-600 dark:text-amber-400'>
                        {folio}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {productor}
                      </td>
                      <td className='px-4 py-3'>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${tc.bg}`}
                        >
                          {tc.label}
                        </span>
                      </td>
                      <td className='px-4 py-3 text-gray-900 dark:text-white'>
                        {r.fecha ? String(r.fecha).split("T")[0] : "—"}
                      </td>
                      <td className='px-4 py-3 text-right font-medium text-gray-900 dark:text-white'>
                        {parseFloat(r.cantidadKg || 0).toLocaleString("es-MX", {
                          minimumFractionDigits: 1,
                        })}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300 max-w-[200px] truncate'>
                        {r.motivo || "—"}
                      </td>
                      <td className='px-4 py-3'>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                        >
                          {sc.label}
                        </span>
                      </td>
                      <td className='px-4 py-3 text-right'>
                        <div className='flex items-center justify-end gap-1'>
                          <button
                            onClick={() => handleEdit(r)}
                            className='p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900 rounded-lg text-amber-600'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(r)}
                            className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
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
        </Card>
      )}

      <RezagaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        rezaga={selected}
        onSave={handleSave}
        procesosEnProceso={procesosEnProceso}
      />
    </div>
  );
}

export default RezagaEmpaqueView;

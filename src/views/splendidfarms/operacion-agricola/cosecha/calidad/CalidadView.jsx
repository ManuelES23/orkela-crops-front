import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Award,
  Search,
  X,
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { useCalidadCosecha } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

const resultadoConfig = {
  aprobado: {
    label: "Aprobado",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    icon: CheckCircle,
  },
  rechazado: {
    label: "Rechazado",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    icon: XCircle,
  },
  condicional: {
    label: "Condicional",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
    icon: AlertTriangle,
  },
};

const tipoInspeccionLabels = {
  visual: "Visual",
  laboratorio: "Laboratorio",
  campo: "Campo",
};

/* ───── Modal de formulario ───── */
const CalidadFormModal = ({ isOpen, onClose, inspeccion, onSave }) => {
  const [formData, setFormData] = useState({
    fechaInspeccion: "",
    tipoInspeccion: "visual",
    resultado: "aprobado",
    porcentajeCalidad: "",
    loteId: "",
    etapaId: "",
    inspector: "",
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  useState(() => {
    if (inspeccion) {
      setFormData({
        fechaInspeccion: inspeccion.fechaInspeccion
          ? String(inspeccion.fechaInspeccion).split("T")[0]
          : "",
        tipoInspeccion: inspeccion.tipoInspeccion || "visual",
        resultado: inspeccion.resultado || "aprobado",
        porcentajeCalidad: inspeccion.porcentajeCalidad || "",
        loteId: inspeccion.loteId || "",
        etapaId: inspeccion.etapaId || "",
        inspector: inspeccion.inspector || "",
        observaciones: inspeccion.observaciones || "",
      });
    } else {
      setFormData({
        fechaInspeccion: new Date().toISOString().split("T")[0],
        tipoInspeccion: "visual",
        resultado: "aprobado",
        porcentajeCalidad: "",
        loteId: "",
        etapaId: "",
        inspector: "",
        observaciones: "",
      });
    }
  }, [inspeccion]);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-purple-50 to-purple-100 dark:from-gray-800 dark:to-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            {inspeccion
              ? "Editar Inspección"
              : "Nueva Inspección de Calidad"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 overflow-y-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Fecha Inspección <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.fechaInspeccion}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fechaInspeccion: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tipo de Inspección <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.tipoInspeccion}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tipoInspeccion: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              >
                <option value="visual">Visual</option>
                <option value="laboratorio">Laboratorio</option>
                <option value="campo">Campo</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Resultado <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.resultado}
                onChange={(e) =>
                  setFormData({ ...formData, resultado: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              >
                <option value="aprobado">Aprobado</option>
                <option value="rechazado">Rechazado</option>
                <option value="condicional">Condicional</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                % Calidad
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.porcentajeCalidad}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    porcentajeCalidad: e.target.value,
                  })
                }
                placeholder="0.00 - 100.00"
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Inspector
              </label>
              <input
                type="text"
                value={formData.inspector}
                onChange={(e) =>
                  setFormData({ ...formData, inspector: e.target.value })
                }
                placeholder="Nombre del inspector"
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Observaciones
            </label>
            <textarea
              value={formData.observaciones}
              onChange={(e) =>
                setFormData({ ...formData, observaciones: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2.5 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-purple-600/20"
          >
            {saving
              ? "Guardando..."
              : inspeccion
                ? "Actualizar"
                : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ───── Vista principal ───── */
export function CalidadView() {
  const { temporadaActiva } = useTemporadaOA();
  const {
    inspecciones,
    loading,
    createInspeccion,
    updateInspeccion,
    deleteInspeccion,
  } = useCalidadCosecha(temporadaActiva?.id);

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

  const handleEdit = (inspeccion) => {
    setSelected(inspeccion);
    setModalOpen(true);
  };

  const handleDelete = (inspeccion) => {
    confirmDelete(
      `Inspección del ${inspeccion.fechaInspeccion ? String(inspeccion.fechaInspeccion).split("T")[0] : ""}`,
      async () => {
        await deleteInspeccion(inspeccion.id);
        alert.success("Inspección eliminada");
      },
    );
  };

  const handleSave = async (data) => {
    if (selected) {
      await updateInspeccion(selected.id, data);
      alert.success("Inspección actualizada");
    } else {
      await createInspeccion(data);
      alert.success("Inspección registrada");
    }
    setModalOpen(false);
  };

  const filtered = inspecciones.filter(
    (i) =>
      i.inspector?.toLowerCase().includes(search.toLowerCase()) ||
      i.observaciones?.toLowerCase().includes(search.toLowerCase()) ||
      i.tipoInspeccion?.toLowerCase().includes(search.toLowerCase()),
  );

  // Stats
  const aprobadas = inspecciones.filter(
    (i) => i.resultado === "aprobado",
  ).length;
  const rechazadas = inspecciones.filter(
    (i) => i.resultado === "rechazado",
  ).length;
  const condicionales = inspecciones.filter(
    (i) => i.resultado === "condicional",
  ).length;

  if (!temporadaActiva) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-6">
        <Card className="p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50" />
          <p className="text-gray-500 dark:text-gray-400">
            Selecciona una temporada para ver las inspecciones de calidad
          </p>
        </Card>
      </div>
    );
  }

  if (loading && inspecciones.length === 0) {
    return <LoadingScreen message="Cargando inspecciones de calidad..." />;
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/25">
            <DynamicIcon
              name={submodule?.icon || "Award"}
              className="w-8 h-8 text-white"
            />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {submodule?.name || "Calidad"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {inspecciones.length} inspecciones registradas
            </p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl shadow-lg shadow-purple-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          Nueva Inspección
        </button>
      </div>

      {/* Stats */}
      {inspecciones.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {aprobadas}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Aprobadas
              </p>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {rechazadas}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Rechazadas
              </p>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {condicionales}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Condicionales
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Buscador */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por inspector, tipo, observaciones..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </Card>

      {/* Grid de Cards */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Award className="w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50" />
          <p className="text-gray-500 dark:text-gray-400">
            {search
              ? "No se encontraron inspecciones"
              : "No hay inspecciones de calidad registradas"}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((inspeccion) => {
            const rc =
              resultadoConfig[inspeccion.resultado] ||
              resultadoConfig.aprobado;
            const ResultIcon = rc.icon;
            return (
              <motion.div
                key={inspeccion.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-5 hover:shadow-lg transition-shadow group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <ResultIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${rc.bg}`}
                      >
                        {rc.label}
                      </span>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                      <button
                        onClick={() => handleEdit(inspeccion)}
                        className="p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(inspeccion)}
                        className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Fecha:</span>{" "}
                      {inspeccion.fechaInspeccion
                        ? String(inspeccion.fechaInspeccion).split("T")[0]
                        : "—"}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Tipo:</span>{" "}
                      {tipoInspeccionLabels[inspeccion.tipoInspeccion] ||
                        inspeccion.tipoInspeccion}
                    </p>
                    {inspeccion.porcentajeCalidad && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <span className="font-medium">Calidad:</span>{" "}
                          {inspeccion.porcentajeCalidad}%
                        </p>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              parseFloat(inspeccion.porcentajeCalidad) >= 90
                                ? "bg-green-500"
                                : parseFloat(inspeccion.porcentajeCalidad) >= 70
                                  ? "bg-amber-500"
                                  : "bg-red-500"
                            }`}
                            style={{
                              width: `${Math.min(100, parseFloat(inspeccion.porcentajeCalidad))}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                    {inspeccion.inspector && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-medium">Inspector:</span>{" "}
                        {inspeccion.inspector}
                      </p>
                    )}
                    {inspeccion.lote && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-medium">Lote:</span>{" "}
                        {inspeccion.lote.nombre}
                      </p>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <CalidadFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        inspeccion={selected}
        onSave={handleSave}
      />
    </div>
  );
}

export default CalidadView;

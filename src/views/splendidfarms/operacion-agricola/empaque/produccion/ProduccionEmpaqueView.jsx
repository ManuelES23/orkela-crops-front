import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Package,
  Search,
  X,
  Calendar,
  BookOpen,
} from "lucide-react";
import { useProduccionEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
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
  empacado: {
    label: "Empacado",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  en_almacen: {
    label: "En Almacén",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  embarcado: {
    label: "Embarcado",
    bg: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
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

const ProduccionFormModal = ({
  isOpen,
  onClose,
  produccion,
  onSave,
  procesosEnProceso,
  recetasEmpaque = [],
}) => {
  const [formData, setFormData] = useState({
    procesoId: "",
    entityId: "",
    recipeId: "",
    fechaProduccion: new Date().toISOString().split("T")[0],
    turno: "",
    lineaEmpaque: "",
    numeroPallet: "",
    totalCajas: "",
    pesoNetoKg: "",
    tipoEmpaque: "",
    etiqueta: "",
    calibre: "",
    categoria: "",
    status: "empacado",
    observaciones: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (produccion) {
      setFormData({
        procesoId: produccion.procesoId || "",
        entityId: produccion.entityId || "",
        recipeId: produccion.recipeId || "",
        fechaProduccion: produccion.fechaProduccion
          ? String(produccion.fechaProduccion).split("T")[0]
          : "",
        turno: produccion.turno || "",
        lineaEmpaque: produccion.lineaEmpaque || "",
        numeroPallet: produccion.numeroPallet || "",
        totalCajas: produccion.totalCajas || "",
        pesoNetoKg: produccion.pesoNetoKg || "",
        tipoEmpaque: produccion.tipoEmpaque || "",
        etiqueta: produccion.etiqueta || "",
        calibre: produccion.calibre || "",
        categoria: produccion.categoria || "",
        status: produccion.status || "empacado",
        observaciones: produccion.observaciones || "",
      });
    } else {
      setFormData({
        procesoId: "",
        entityId: "",
        recipeId: "",
        fechaProduccion: new Date().toISOString().split("T")[0],
        turno: "",
        lineaEmpaque: "",
        numeroPallet: "",
        totalCajas: "",
        pesoNetoKg: "",
        tipoEmpaque: "",
        etiqueta: "",
        calibre: "",
        categoria: "",
        status: "empacado",
        observaciones: "",
      });
    }
  }, [produccion]);

  const handleProcesoChange = (procesoId) => {
    const proceso = procesosEnProceso.find(
      (p) => String(p.id) === String(procesoId),
    );
    setFormData({ ...formData, procesoId, entityId: proceso?.entityId || "" });
  };

  const handleRecipeChange = (recipeId) => {
    const recipe = recetasEmpaque.find(
      (r) => String(r.id) === String(recipeId),
    );
    if (recipe) {
      setFormData((prev) => ({
        ...prev,
        recipeId,
        tipoEmpaque: recipe.name || prev.tipoEmpaque,
        etiqueta: recipe.description || prev.etiqueta,
      }));
    } else {
      setFormData((prev) => ({ ...prev, recipeId }));
    }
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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {produccion ? "Editar Producción" : "Nueva Producción"}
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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
          {recetasEmpaque.length > 0 && (
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                <BookOpen className='inline w-4 h-4 mr-1 -mt-0.5' />
                Receta de Empaque
              </label>
              <select
                value={formData.recipeId}
                onChange={(e) => handleRecipeChange(e.target.value)}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500'
              >
                <option value=''>Sin receta (manual)</option>
                {recetasEmpaque.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code} — {r.name}
                    {r.variedad ? ` · ${r.variedad.nombre}` : ""}
                  </option>
                ))}
              </select>
              {formData.recipeId && (
                <p className='mt-1 text-xs text-amber-600 dark:text-amber-400'>
                  Al seleccionar una receta se prellenan tipo empaque y etiqueta
                </p>
              )}
            </div>
          )}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fechaProduccion}
                onChange={(e) =>
                  setFormData({ ...formData, fechaProduccion: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Turno
              </label>
              <input
                type='text'
                value={formData.turno}
                onChange={(e) =>
                  setFormData({ ...formData, turno: e.target.value })
                }
                placeholder='Ej: Matutino'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Línea de empaque
              </label>
              <input
                type='text'
                value={formData.lineaEmpaque}
                onChange={(e) =>
                  setFormData({ ...formData, lineaEmpaque: e.target.value })
                }
                placeholder='Ej: Línea 1'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                No. Pallet
              </label>
              <input
                type='text'
                value={formData.numeroPallet}
                onChange={(e) =>
                  setFormData({ ...formData, numeroPallet: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Total Cajas <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                value={formData.totalCajas}
                onChange={(e) =>
                  setFormData({ ...formData, totalCajas: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Peso neto (kg)
              </label>
              <input
                type='number'
                step='0.01'
                value={formData.pesoNetoKg}
                onChange={(e) =>
                  setFormData({ ...formData, pesoNetoKg: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Tipo Empaque
              </label>
              <input
                type='text'
                value={formData.tipoEmpaque}
                onChange={(e) =>
                  setFormData({ ...formData, tipoEmpaque: e.target.value })
                }
                placeholder='Ej: Clamshell, Flat'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Etiqueta
              </label>
              <input
                type='text'
                value={formData.etiqueta}
                onChange={(e) =>
                  setFormData({ ...formData, etiqueta: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Calibre
              </label>
              <input
                type='text'
                value={formData.calibre}
                onChange={(e) =>
                  setFormData({ ...formData, calibre: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Categoría
              </label>
              <input
                type='text'
                value={formData.categoria}
                onChange={(e) =>
                  setFormData({ ...formData, categoria: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
              >
                <option value='empacado'>Empacado</option>
                <option value='en_almacen'>En Almacén</option>
                <option value='embarcado'>Embarcado</option>
              </select>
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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
            className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
          >
            {saving ? "Guardando..." : produccion ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function ProduccionEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const {
    producciones,
    procesosEnProceso,
    recetasEmpaque,
    loading,
    createProduccion,
    updateProduccion,
    deleteProduccion,
  } = useProduccionEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
    temporadaActiva?.cultivo?.id,
  );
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
  const handleEdit = (p) => {
    setSelected(p);
    setModalOpen(true);
  };
  const handleDelete = (p) => {
    const folio = p.proceso?.folioProceso || p.folioProduccion;
    confirmDelete(`Producción ${folio}`, async () => {
      await deleteProduccion(p.id);
      alert.success("Producción eliminada");
    });
  };
  const handleSave = async (data) => {
    if (selected) {
      await updateProduccion(selected.id, data);
      alert.success("Producción actualizada");
    } else {
      await createProduccion(data);
      alert.success("Producción registrada");
    }
    setModalOpen(false);
  };

  const filtered = producciones.filter((p) => {
    const folio = p.proceso?.folioProceso || p.folioProduccion || "";
    const productor = p.proceso?.productor
      ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`
      : "";
    const term = search.toLowerCase();
    return (
      folio.toLowerCase().includes(term) ||
      productor.toLowerCase().includes(term) ||
      p.numeroPallet?.toLowerCase().includes(term) ||
      p.tipoEmpaque?.toLowerCase().includes(term) ||
      p.etiqueta?.toLowerCase().includes(term)
    );
  });

  const totalCajas = filtered.reduce(
    (a, p) => a + (parseInt(p.totalCajas) || 0),
    0,
  );
  const totalPeso = filtered.reduce(
    (a, p) => a + (parseFloat(p.pesoNetoKg) || 0),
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
  if (loading && producciones.length === 0)
    return <LoadingScreen message='Cargando producción...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Package"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Producción"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {producciones.length} registros · {totalCajas.toLocaleString()}{" "}
              cajas ·{" "}
              {totalPeso.toLocaleString("es-MX", { minimumFractionDigits: 0 })}{" "}
              kg
            </p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' /> Nueva Producción
        </button>
      </div>

      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio, productor, pallet, tipo empaque...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <Package className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "Sin resultados" : "No hay producción registrada"}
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
                    Receta
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Fecha
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Pallet
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Tipo Empaque
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Etiqueta
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Cajas
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Peso (kg)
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
                {filtered.map((p) => {
                  const sc = statusConfig[p.status] || statusConfig.empacado;
                  const folio = p.proceso?.folioProceso || p.folioProduccion;
                  const productor = p.proceso?.productor
                    ? `${p.proceso.productor.nombre} ${p.proceso.productor.apellido || ""}`.trim()
                    : "—";
                  return (
                    <tr
                      key={p.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='px-4 py-3 font-mono text-sm font-medium text-blue-600 dark:text-blue-400'>
                        {folio}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {productor}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {p.recipe ? (
                          <span className='inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded text-xs font-medium'>
                            <BookOpen className='w-3 h-3' />
                            {p.recipe.code}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className='px-4 py-3 text-gray-900 dark:text-white'>
                        {p.fechaProduccion
                          ? String(p.fechaProduccion).split("T")[0]
                          : "—"}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {p.numeroPallet || "—"}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {p.tipoEmpaque || "—"}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {p.etiqueta || "—"}
                      </td>
                      <td className='px-4 py-3 text-right font-medium text-gray-900 dark:text-white'>
                        {p.totalCajas}
                      </td>
                      <td className='px-4 py-3 text-right text-gray-700 dark:text-gray-300'>
                        {parseFloat(p.pesoNetoKg || 0).toLocaleString("es-MX", {
                          minimumFractionDigits: 1,
                        })}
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
                            onClick={() => handleEdit(p)}
                            className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(p)}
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

      <ProduccionFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        produccion={selected}
        onSave={handleSave}
        procesosEnProceso={procesosEnProceso}
        recetasEmpaque={recetasEmpaque}
      />
    </div>
  );
}

export default ProduccionEmpaqueView;

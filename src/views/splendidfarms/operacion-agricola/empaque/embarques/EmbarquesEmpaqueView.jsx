import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Truck,
  Search,
  X,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useEmbarquesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useEntidadesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha/useEntidadesEmpaque";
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
  programado: {
    label: "Programado",
    bg: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  cargando: {
    label: "Cargando",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  en_transito: {
    label: "En Tránsito",
    bg: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
  },
  entregado: {
    label: "Entregado",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  cancelado: {
    label: "Cancelado",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

const tipoVentaConfig = {
  exportacion: {
    label: "Exportación",
    bg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
  },
  nacional: {
    label: "Nacional",
    bg: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  },
};

const EmbarqueFormModal = ({
  isOpen,
  onClose,
  embarque,
  onSave,
  entidades,
}) => {
  const [formData, setFormData] = useState({
    entityId: "",
    tipoVenta: "exportacion",
    cliente: "",
    destino: "",
    fechaEmbarque: new Date().toISOString().split("T")[0],
    totalPallets: "",
    totalCajas: "",
    totalPesoKg: "",
    transportista: "",
    vehiculo: "",
    chofer: "",
    numeroContenedor: "",
    sello: "",
    temperatura: "",
    status: "programado",
    observaciones: "",
    detalles: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (embarque) {
      setFormData({
        entityId: embarque.entityId || "",
        tipoVenta: embarque.tipoVenta || "exportacion",
        cliente: embarque.cliente || "",
        destino: embarque.destino || "",
        fechaEmbarque: embarque.fechaEmbarque
          ? String(embarque.fechaEmbarque).split("T")[0]
          : "",
        totalPallets: embarque.totalPallets || "",
        totalCajas: embarque.totalCajas || "",
        totalPesoKg: embarque.totalPesoKg || "",
        transportista: embarque.transportista || "",
        vehiculo: embarque.vehiculo || "",
        chofer: embarque.chofer || "",
        numeroContenedor: embarque.numeroContenedor || "",
        sello: embarque.sello || "",
        temperatura: embarque.temperatura || "",
        status: embarque.status || "programado",
        observaciones: embarque.observaciones || "",
        detalles:
          embarque.detalles?.map((d) => ({
            produccionId: d.produccionId,
            cajas: d.cajas,
            pesoKg: d.pesoKg,
          })) || [],
      });
    } else {
      setFormData({
        entityId: entidades[0]?.id || "",
        tipoVenta: "exportacion",
        cliente: "",
        destino: "",
        fechaEmbarque: new Date().toISOString().split("T")[0],
        totalPallets: "",
        totalCajas: "",
        totalPesoKg: "",
        transportista: "",
        vehiculo: "",
        chofer: "",
        numeroContenedor: "",
        sello: "",
        temperatura: "",
        status: "programado",
        observaciones: "",
        detalles: [],
      });
    }
  }, [embarque, entidades, isOpen]);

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
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-teal-50 to-teal-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {embarque ? "Editar Embarque" : "Nuevo Embarque"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>
        <form onSubmit={handleSubmit} className='p-6 space-y-4 overflow-y-auto'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Planta <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.entityId}
                onChange={(e) =>
                  setFormData({ ...formData, entityId: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
                required
              >
                <option value=''>Seleccionar...</option>
                {entidades.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Tipo Venta <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.tipoVenta}
                onChange={(e) =>
                  setFormData({ ...formData, tipoVenta: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
                required
              >
                <option value='exportacion'>Exportación</option>
                <option value='nacional'>Nacional</option>
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fechaEmbarque}
                onChange={(e) =>
                  setFormData({ ...formData, fechaEmbarque: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Cliente <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={formData.cliente}
                onChange={(e) =>
                  setFormData({ ...formData, cliente: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
                required
              />
            </div>
            <div className='md:col-span-2'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Destino
              </label>
              <input
                type='text'
                value={formData.destino}
                onChange={(e) =>
                  setFormData({ ...formData, destino: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Pallets
              </label>
              <input
                type='number'
                step='1'
                min='0'
                value={formData.totalPallets}
                onChange={(e) =>
                  setFormData({ ...formData, totalPallets: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Total Cajas
              </label>
              <input
                type='number'
                step='1'
                min='0'
                value={formData.totalCajas}
                onChange={(e) =>
                  setFormData({ ...formData, totalCajas: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Peso Total (kg)
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.totalPesoKg}
                onChange={(e) =>
                  setFormData({ ...formData, totalPesoKg: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Transportista
              </label>
              <input
                type='text'
                value={formData.transportista}
                onChange={(e) =>
                  setFormData({ ...formData, transportista: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Vehículo
              </label>
              <input
                type='text'
                value={formData.vehiculo}
                onChange={(e) =>
                  setFormData({ ...formData, vehiculo: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Chofer
              </label>
              <input
                type='text'
                value={formData.chofer}
                onChange={(e) =>
                  setFormData({ ...formData, chofer: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                No. Contenedor
              </label>
              <input
                type='text'
                value={formData.numeroContenedor}
                onChange={(e) =>
                  setFormData({ ...formData, numeroContenedor: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Sello
              </label>
              <input
                type='text'
                value={formData.sello}
                onChange={(e) =>
                  setFormData({ ...formData, sello: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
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
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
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
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
              >
                <option value='programado'>Programado</option>
                <option value='cargando'>Cargando</option>
                <option value='en_transito'>En Tránsito</option>
                <option value='entregado'>Entregado</option>
                <option value='cancelado'>Cancelado</option>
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
              rows={2}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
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
            className='px-6 py-2.5 bg-linear-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-teal-600/20'
          >
            {saving ? "Guardando..." : embarque ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function EmbarquesEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { embarques, loading, createEmbarque, updateEmbarque, deleteEmbarque } =
    useEmbarquesEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { entidades } = useEntidadesEmpaque();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };
  const handleEdit = (e) => {
    setSelected(e);
    setModalOpen(true);
  };
  const handleDelete = (e) => {
    confirmDelete(`Embarque ${e.folioEmbarque}`, async () => {
      await deleteEmbarque(e.id);
      alert.success("Embarque eliminado");
    });
  };
  const handleSave = async (data) => {
    if (selected) {
      await updateEmbarque(selected.id, data);
      alert.success("Embarque actualizado");
    } else {
      await createEmbarque(data);
      alert.success("Embarque registrado");
    }
    setModalOpen(false);
  };

  const filtered = embarques.filter(
    (e) =>
      e.folioEmbarque?.toLowerCase().includes(search.toLowerCase()) ||
      e.cliente?.toLowerCase().includes(search.toLowerCase()) ||
      e.destino?.toLowerCase().includes(search.toLowerCase()) ||
      e.tipoVenta?.toLowerCase().includes(search.toLowerCase()),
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
  if (loading && embarques.length === 0)
    return <LoadingScreen message='Cargando embarques...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-teal-500 to-teal-600 rounded-xl shadow-lg shadow-teal-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Truck"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Embarques"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {embarques.length} embarques
            </p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-xl shadow-lg shadow-teal-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' /> Nuevo Embarque
        </button>
      </div>

      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio, cliente, destino, tipo...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-teal-500'
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <Truck className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "Sin resultados" : "No hay embarques registrados"}
          </p>
        </Card>
      ) : (
        <Card className='overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                  <th className='px-4 py-3 w-8'></th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Folio
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Tipo
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Cliente
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Destino
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Fecha
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Pallets
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Cajas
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
                {filtered.map((e) => {
                  const sc = statusConfig[e.status] || statusConfig.programado;
                  const tc =
                    tipoVentaConfig[e.tipoVenta] || tipoVentaConfig.exportacion;
                  const isExpanded = expandedRow === e.id;
                  return (
                    <>
                      <tr
                        key={e.id}
                        className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                      >
                        <td className='px-4 py-3'>
                          {e.detalles?.length > 0 && (
                            <button
                              onClick={() =>
                                setExpandedRow(isExpanded ? null : e.id)
                              }
                              className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded'
                            >
                              {isExpanded ? (
                                <ChevronUp className='w-4 h-4' />
                              ) : (
                                <ChevronDown className='w-4 h-4' />
                              )}
                            </button>
                          )}
                        </td>
                        <td className='px-4 py-3 font-mono text-sm font-medium text-teal-600 dark:text-teal-400'>
                          {e.folioEmbarque}
                        </td>
                        <td className='px-4 py-3'>
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${tc.bg}`}
                          >
                            {tc.label}
                          </span>
                        </td>
                        <td className='px-4 py-3 text-gray-900 dark:text-white'>
                          {e.cliente}
                        </td>
                        <td className='px-4 py-3 text-gray-700 dark:text-gray-300 max-w-[150px] truncate'>
                          {e.destino || "—"}
                        </td>
                        <td className='px-4 py-3 text-gray-900 dark:text-white'>
                          {e.fechaEmbarque
                            ? String(e.fechaEmbarque).split("T")[0]
                            : "—"}
                        </td>
                        <td className='px-4 py-3 text-right font-medium text-gray-900 dark:text-white'>
                          {e.totalPallets || 0}
                        </td>
                        <td className='px-4 py-3 text-right font-medium text-gray-900 dark:text-white'>
                          {e.totalCajas || 0}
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
                              onClick={() => handleEdit(e)}
                              className='p-1.5 hover:bg-teal-100 dark:hover:bg-teal-900 rounded-lg text-teal-600'
                            >
                              <Edit className='w-4 h-4' />
                            </button>
                            <button
                              onClick={() => handleDelete(e)}
                              className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                            >
                              <Trash2 className='w-4 h-4' />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && e.detalles?.length > 0 && (
                        <tr key={`${e.id}-details`}>
                          <td
                            colSpan={10}
                            className='px-8 py-3 bg-teal-50/50 dark:bg-teal-900/10'
                          >
                            <table className='w-full text-xs'>
                              <thead>
                                <tr className='text-left text-gray-500 dark:text-gray-400'>
                                  <th className='pb-1'>Producción</th>
                                  <th className='pb-1 text-right'>Cajas</th>
                                  <th className='pb-1 text-right'>Peso (kg)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {e.detalles.map((d, i) => (
                                  <tr
                                    key={i}
                                    className='border-t border-teal-100 dark:border-teal-800'
                                  >
                                    <td className='py-1 font-mono'>
                                      {d.produccion?.folioProduccion ||
                                        `ID: ${d.produccionId}`}
                                    </td>
                                    <td className='py-1 text-right'>
                                      {d.cajas}
                                    </td>
                                    <td className='py-1 text-right'>
                                      {parseFloat(d.pesoKg || 0).toLocaleString(
                                        "es-MX",
                                        { minimumFractionDigits: 1 },
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <EmbarqueFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        embarque={selected}
        onSave={handleSave}
        entidades={entidades}
      />
    </div>
  );
}

export default EmbarquesEmpaqueView;

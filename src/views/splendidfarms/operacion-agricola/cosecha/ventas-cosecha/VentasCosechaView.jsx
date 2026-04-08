import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Search,
  X,
  Calendar,
  FileText,
} from "lucide-react";
import { useVentasCosecha } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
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
  facturada: {
    label: "Facturada",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  pagada: {
    label: "Pagada",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  cancelada: {
    label: "Cancelada",
    bg: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

/* ───── Modal de formulario ───── */
const VentaFormModal = ({ isOpen, onClose, venta, onSave }) => {
  const [formData, setFormData] = useState({
    fechaVenta: "",
    cliente: "",
    producto: "",
    cantidad: "",
    unidadMedida: "kg",
    precioUnitario: "",
    total: "",
    moneda: "MXN",
    factura: "",
    observaciones: "",
    status: "pendiente",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (venta) {
      setFormData({
        fechaVenta: venta.fechaVenta
          ? String(venta.fechaVenta).split("T")[0]
          : "",
        cliente: venta.cliente || "",
        producto: venta.producto || "",
        cantidad: venta.cantidad || "",
        unidadMedida: venta.unidadMedida || "kg",
        precioUnitario: venta.precioUnitario || "",
        total: venta.total || "",
        moneda: venta.moneda || "MXN",
        factura: venta.factura || "",
        observaciones: venta.observaciones || "",
        status: venta.status || "pendiente",
      });
    } else {
      setFormData({
        fechaVenta: new Date().toISOString().split("T")[0],
        cliente: "",
        producto: "",
        cantidad: "",
        unidadMedida: "kg",
        precioUnitario: "",
        total: "",
        moneda: "MXN",
        factura: "",
        observaciones: "",
        status: "pendiente",
      });
    }
  }, [venta, isOpen]);

  const calcTotal = (cant, precio) => {
    const c = parseFloat(cant) || 0;
    const p = parseFloat(precio) || 0;
    return (c * p).toFixed(2);
  };

  const handleCantidadChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      cantidad: val,
      total: calcTotal(val, prev.precioUnitario),
    }));
  };

  const handlePrecioChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      precioUnitario: val,
      total: calcTotal(prev.cantidad, val),
    }));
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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {venta ? "Editar Venta" : "Nueva Venta de Cosecha"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-4 overflow-y-auto'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha de Venta <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fechaVenta}
                onChange={(e) =>
                  setFormData({ ...formData, fechaVenta: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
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
                placeholder='Nombre del comprador'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Producto <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={formData.producto}
                onChange={(e) =>
                  setFormData({ ...formData, producto: e.target.value })
                }
                placeholder='Ej: Fresa Premium'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Unidad <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.unidadMedida}
                onChange={(e) =>
                  setFormData({ ...formData, unidadMedida: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
                required
              >
                <option value='kg'>Kilogramos</option>
                <option value='ton'>Toneladas</option>
                <option value='cajas'>Cajas</option>
                <option value='lb'>Libras</option>
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Cantidad <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.cantidad}
                onChange={(e) => handleCantidadChange(e.target.value)}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Precio Unitario <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.precioUnitario}
                onChange={(e) => handlePrecioChange(e.target.value)}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Total
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.total}
                onChange={(e) =>
                  setFormData({ ...formData, total: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 bg-gray-50 dark:bg-gray-600'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Moneda
              </label>
              <select
                value={formData.moneda}
                onChange={(e) =>
                  setFormData({ ...formData, moneda: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
              >
                <option value='MXN'>MXN</option>
                <option value='USD'>USD</option>
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Factura
              </label>
              <input
                type='text'
                value={formData.factura}
                onChange={(e) =>
                  setFormData({ ...formData, factura: e.target.value })
                }
                placeholder='Número de factura'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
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
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
              >
                <option value='pendiente'>Pendiente</option>
                <option value='facturada'>Facturada</option>
                <option value='pagada'>Pagada</option>
                <option value='cancelada'>Cancelada</option>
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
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
            className='px-6 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-green-600/20'
          >
            {saving ? "Guardando..." : venta ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ───── Vista principal ───── */
export function VentasCosechaView() {
  const { temporadaActiva } = useTemporadaOA();
  const { ventas, loading, createVenta, updateVenta, deleteVenta } =
    useVentasCosecha(temporadaActiva?.id);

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

  const handleEdit = (venta) => {
    setSelected(venta);
    setModalOpen(true);
  };

  const handleDelete = (venta) => {
    confirmDelete(`Venta a ${venta.cliente} - ${venta.producto}`, async () => {
      await deleteVenta(venta.id);
      alert.success("Venta eliminada");
    });
  };

  const handleSave = async (data) => {
    if (selected) {
      await updateVenta(selected.id, data);
      alert.success("Venta actualizada");
    } else {
      await createVenta(data);
      alert.success("Venta registrada");
    }
    setModalOpen(false);
  };

  const filtered = ventas.filter(
    (v) =>
      v.cliente?.toLowerCase().includes(search.toLowerCase()) ||
      v.producto?.toLowerCase().includes(search.toLowerCase()) ||
      v.factura?.toLowerCase().includes(search.toLowerCase()),
  );

  const totalVentas = filtered.reduce(
    (acc, v) => acc + (parseFloat(v.total) || 0),
    0,
  );

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada para ver las ventas de cosecha
          </p>
        </Card>
      </div>
    );
  }

  if (loading && ventas.length === 0) {
    return <LoadingScreen message='Cargando ventas de cosecha...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <DynamicIcon
              name={submodule?.icon || "DollarSign"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Ventas de Cosecha"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {ventas.length} ventas · Total: $
              {totalVentas.toLocaleString("es-MX", {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Venta
        </button>
      </div>

      {/* Buscador */}
      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por cliente, producto, factura...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
          />
        </div>
      </Card>

      {/* Tabla */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <DollarSign className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search
              ? "No se encontraron ventas"
              : "No hay ventas de cosecha registradas"}
          </p>
        </Card>
      ) : (
        <Card className='overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Fecha
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Cliente
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Producto
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300'>
                    Cantidad
                  </th>
                  <th className='px-4 py-3 font-medium text-gray-600 dark:text-gray-300 text-right'>
                    Total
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
                {filtered.map((venta) => {
                  const sc =
                    statusConfig[venta.status] || statusConfig.pendiente;
                  return (
                    <tr
                      key={venta.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='px-4 py-3 text-gray-900 dark:text-white'>
                        {venta.fechaVenta
                          ? String(venta.fechaVenta).split("T")[0]
                          : "—"}
                      </td>
                      <td className='px-4 py-3 font-medium text-gray-900 dark:text-white'>
                        {venta.cliente}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {venta.producto}
                      </td>
                      <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                        {venta.cantidad} {venta.unidadMedida}
                      </td>
                      <td className='px-4 py-3 text-right font-medium text-gray-900 dark:text-white'>
                        $
                        {parseFloat(venta.total || 0).toLocaleString("es-MX", {
                          minimumFractionDigits: 2,
                        })}{" "}
                        {venta.moneda}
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
                            onClick={() => handleEdit(venta)}
                            className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(venta)}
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

      <VentaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        venta={selected}
        onSave={handleSave}
      />
    </div>
  );
}

export default VentasCosechaView;

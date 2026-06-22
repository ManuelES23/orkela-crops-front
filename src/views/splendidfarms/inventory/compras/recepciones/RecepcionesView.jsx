import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Package,
  Truck,
  Edit,
  Trash2,
  Check,
  X,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileText,
  CheckCircle,
  XCircle,
  ClipboardList,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { usePurchaseReceipts } from "../../../../../hooks/splendidfarms/inventory/compras/usePurchaseReceipts";
import { usePurchaseOrders } from "../../../../../hooks/splendidfarms/inventory/compras/usePurchaseOrders";
import { useSuppliers } from "../../../../../hooks/splendidfarms/administration/catalogos/useSuppliers";
import { useBranches } from "../../../../../hooks/splendidfarms/administration/organizacion/useBranches";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";

// Status configurations
const STATUS_CONFIG = {
  draft: { label: "Borrador", color: "secondary", icon: FileText },
  pending: { label: "Pendiente", color: "warning", icon: Clock },
  completed: { label: "Completada", color: "success", icon: CheckCircle },
  cancelled: { label: "Cancelada", color: "error", icon: XCircle },
};

const QUALITY_STATUS_CONFIG = {
  pending: { label: "Pendiente", color: "warning" },
  approved: { label: "Aprobado", color: "success" },
  rejected: { label: "Rechazado", color: "error" },
  partial: { label: "Parcial", color: "info" },
};

// ==================== MODAL DE RECEPCIÓN ====================
const ReceiptFormModal = ({
  isOpen,
  onClose,
  receipt,
  orders,
  sucursales,
  suppliers,
  onSave,
}) => {
  const alert = useAlert();
  const [formData, setFormData] = useState({
    purchaseOrderId: "",
    supplierId: "",
    sucursalId: "",
    receiptDate: new Date().toISOString().split("T")[0],
    deliveryNote: "",
    carrier: "",
    vehiclePlate: "",
    driverName: "",
    notes: "",
    details: [],
  });
  const [saving, setSaving] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (receipt) {
      setFormData({
        purchaseOrderId: receipt.purchaseOrderId || "",
        supplierId: receipt.supplierId || "",
        sucursalId: receipt.sucursalId || "",
        receiptDate:
          receipt.receiptDate || new Date().toISOString().split("T")[0],
        deliveryNote: receipt.deliveryNote || "",
        carrier: receipt.carrier || "",
        vehiclePlate: receipt.vehiclePlate || "",
        driverName: receipt.driverName || "",
        notes: receipt.notes || "",
        details: receipt.details || [],
      });
    } else {
      setFormData({
        purchaseOrderId: "",
        supplierId: "",
        sucursalId: "",
        receiptDate: new Date().toISOString().split("T")[0],
        deliveryNote: "",
        carrier: "",
        vehiclePlate: "",
        driverName: "",
        notes: "",
        details: [],
      });
    }
  }, [receipt, isOpen]);

  const handleOrderChange = (orderId) => {
    const order = orders.find((o) => o.id === parseInt(orderId));
    setSelectedOrder(order);

    if (order) {
      // Cargar detalles de la orden pendientes de recibir
      const details = (order.details || []).map((d) => ({
        purchaseOrderDetailId: d.id,
        productId: d.productId,
        productName: d.product?.name || "",
        quantityOrdered: d.quantityOrdered,
        quantityPending: d.quantityOrdered - (d.quantityReceived || 0),
        quantityReceived: d.quantityOrdered - (d.quantityReceived || 0),
        quantityAccepted: d.quantityOrdered - (d.quantityReceived || 0),
        quantityRejected: 0,
        qualityStatus: "pending",
        qualityNotes: "",
        lotNumber: "",
        expiryDate: "",
        unitCost: d.unitPrice,
      }));

      setFormData({
        ...formData,
        purchaseOrderId: orderId,
        supplierId: order.supplierId,
        details,
      });
    }
  };

  const updateDetail = (index, field, value) => {
    const newDetails = [...formData.details];
    newDetails[index][field] = value;

    // Auto-calculate accepted when received changes
    if (field === "quantityReceived") {
      const received = parseFloat(value) || 0;
      const rejected = parseFloat(newDetails[index].quantityRejected) || 0;
      newDetails[index].quantityAccepted = Math.max(0, received - rejected);
    }

    // Auto-calculate accepted when rejected changes
    if (field === "quantityRejected") {
      const received = parseFloat(newDetails[index].quantityReceived) || 0;
      const rejected = parseFloat(value) || 0;
      newDetails[index].quantityAccepted = Math.max(0, received - rejected);

      // Set quality status based on rejection
      if (rejected > 0 && rejected < received) {
        newDetails[index].qualityStatus = "partial";
      } else if (rejected >= received) {
        newDetails[index].qualityStatus = "rejected";
      }
    }

    setFormData({ ...formData, details: newDetails });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.details.length === 0) {
      alert.error("Debe seleccionar una orden con productos");
      return;
    }
    setSaving(true);
    try {
      await onSave(formData);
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
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {receipt ? `Recepción ${receipt.receiptNumber}` : "Nueva Recepción"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Content */}
        <div className='overflow-y-auto flex-1 p-6'>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Datos generales */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              {!receipt && (
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Orden de Compra <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formData.purchaseOrderId}
                    onChange={(e) => handleOrderChange(e.target.value)}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    required
                  >
                    <option value=''>Seleccionar orden</option>
                    {orders
                      .filter((o) =>
                        ["sent", "confirmed", "partial"].includes(o.status),
                      )
                      .map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.orderNumber} -{" "}
                          {o.supplier?.tradeName || o.supplier?.businessName}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Sucursal <span className='text-red-500'>*</span>
                </label>
                <select
                  value={formData.sucursalId}
                  onChange={(e) =>
                    setFormData({ ...formData, sucursalId: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  required
                >
                  <option value=''>Seleccionar sucursal</option>
                  {sucursales?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Fecha de Recepción <span className='text-red-500'>*</span>
                </label>
                <input
                  type='date'
                  value={formData.receiptDate}
                  onChange={(e) =>
                    setFormData({ ...formData, receiptDate: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Remisión / Nota de Entrega
                </label>
                <input
                  type='text'
                  value={formData.deliveryNote}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryNote: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  placeholder='Ej: REM-001234'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Transportista
                </label>
                <input
                  type='text'
                  value={formData.carrier}
                  onChange={(e) =>
                    setFormData({ ...formData, carrier: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  placeholder='Ej: Transportes ABC'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Placa del Vehículo
                </label>
                <input
                  type='text'
                  value={formData.vehiclePlate}
                  onChange={(e) =>
                    setFormData({ ...formData, vehiclePlate: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  placeholder='Ej: ABC-123-A'
                />
              </div>
            </div>

            {/* Productos */}
            <div className='border rounded-lg p-4'>
              <h3 className='font-semibold text-gray-900 dark:text-white mb-4 flex items-center'>
                <Package className='w-5 h-5 mr-2' />
                Productos a Recibir
              </h3>

              {formData.details.length === 0 ? (
                <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
                  <ClipboardList className='w-12 h-12 mx-auto mb-3 opacity-50' />
                  <p>
                    Selecciona una orden de compra para cargar los productos
                  </p>
                </div>
              ) : (
                <div className='overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead className='bg-gray-100 dark:bg-gray-700'>
                      <tr>
                        <th className='px-3 py-2 text-left'>Producto</th>
                        <th className='px-3 py-2 text-right'>Pedido</th>
                        <th className='px-3 py-2 text-right'>Pendiente</th>
                        <th className='px-3 py-2 text-right'>Recibido</th>
                        <th className='px-3 py-2 text-right'>Aceptado</th>
                        <th className='px-3 py-2 text-right'>Rechazado</th>
                        <th className='px-3 py-2 text-center'>Calidad</th>
                        <th className='px-3 py-2 text-left'>Lote</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.details.map((detail, index) => (
                        <tr
                          key={index}
                          className='border-b hover:bg-gray-50 dark:hover:bg-gray-700'
                        >
                          <td className='px-3 py-2 font-medium'>
                            {detail.productName ||
                              `Producto ${detail.productId}`}
                          </td>
                          <td className='px-3 py-2 text-right text-gray-500 dark:text-gray-400'>
                            {detail.quantityOrdered}
                          </td>
                          <td className='px-3 py-2 text-right text-blue-600 font-medium'>
                            {detail.quantityPending}
                          </td>
                          <td className='px-3 py-2 text-right'>
                            <input
                              type='number'
                              value={detail.quantityReceived}
                              onChange={(e) =>
                                updateDetail(
                                  index,
                                  "quantityReceived",
                                  e.target.value,
                                )
                              }
                              className='w-20 px-2 py-1 border rounded text-right'
                              min='0'
                              max={detail.quantityPending}
                              step='0.01'
                            />
                          </td>
                          <td className='px-3 py-2 text-right'>
                            <input
                              type='number'
                              value={detail.quantityAccepted}
                              onChange={(e) =>
                                updateDetail(
                                  index,
                                  "quantityAccepted",
                                  e.target.value,
                                )
                              }
                              className='w-20 px-2 py-1 border rounded text-right bg-green-50'
                              min='0'
                              step='0.01'
                            />
                          </td>
                          <td className='px-3 py-2 text-right'>
                            <input
                              type='number'
                              value={detail.quantityRejected}
                              onChange={(e) =>
                                updateDetail(
                                  index,
                                  "quantityRejected",
                                  e.target.value,
                                )
                              }
                              className='w-20 px-2 py-1 border rounded text-right bg-red-50'
                              min='0'
                              step='0.01'
                            />
                          </td>
                          <td className='px-3 py-2 text-center'>
                            <select
                              value={detail.qualityStatus}
                              onChange={(e) =>
                                updateDetail(
                                  index,
                                  "qualityStatus",
                                  e.target.value,
                                )
                              }
                              className='px-2 py-1 border rounded text-xs'
                            >
                              {Object.entries(QUALITY_STATUS_CONFIG).map(
                                ([key, config]) => (
                                  <option key={key} value={key}>
                                    {config.label}
                                  </option>
                                ),
                              )}
                            </select>
                          </td>
                          <td className='px-3 py-2'>
                            <input
                              type='text'
                              value={detail.lotNumber}
                              onChange={(e) =>
                                updateDetail(index, "lotNumber", e.target.value)
                              }
                              className='w-24 px-2 py-1 border rounded text-sm'
                              placeholder='Lote'
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Notas */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Observaciones
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={3}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                placeholder='Notas adicionales sobre la recepción...'
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className='flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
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
            disabled={saving || formData.details.length === 0}
            className='px-6 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg shadow-lg shadow-green-600/20 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {saving
              ? "Guardando..."
              : receipt
                ? "Actualizar"
                : "Crear Recepción"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ==================== COMPONENTE PRINCIPAL ====================
export const RecepcionesView = () => {
  const {
    receipts,
    loading,
    createReceipt,
    updateReceipt,
    deleteReceipt,
    submitReceipt,
    completeReceipt,
    cancelReceipt,
  } = usePurchaseReceipts();

  const { orders } = usePurchaseOrders();
  const { suppliers } = useSuppliers(false);
  const { branches } = useBranches();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  // Filtrar recepciones
  const filteredReceipts = receipts.filter((receipt) => {
    const matchesSearch =
      searchTerm === "" ||
      receipt.receiptNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.supplier?.businessName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || receipt.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleSave = async (data) => {
    try {
      if (selected) {
        await updateReceipt(selected.id, data);
        alert.success("Recepción actualizada correctamente");
      } else {
        await createReceipt(data);
        alert.success("Recepción creada correctamente");
      }
      setShowModal(false);
      setSelected(null);
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    }
  };

  const handleDelete = async (receipt) => {
    await confirmDelete(`la recepción ${receipt.receiptNumber}`, async () => {
      try {
        await deleteReceipt(receipt.id);
        alert.success("Recepción eliminada");
      } catch (err) {
        alert.error("Error: " + (err.message || "Error desconocido"));
        throw err;
      }
    });
  };

  const handleAction = async (action, receipt) => {
    try {
      switch (action) {
        case "submit":
          await submitReceipt(receipt.id);
          alert.success("Recepción enviada a revisión");
          break;
        case "complete":
          await completeReceipt(receipt.id);
          alert.success("Recepción completada");
          break;
        case "cancel":
          const reason = prompt("Motivo de cancelación:");
          if (reason) {
            await cancelReceipt(receipt.id, reason);
            alert.success("Recepción cancelada");
          }
          break;
      }
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const calculateTotals = (details) => {
    if (!details || details.length === 0)
      return { received: 0, accepted: 0, rejected: 0 };
    return details.reduce(
      (acc, d) => ({
        received: acc.received + (d.quantityReceived || 0),
        accepted: acc.accepted + (d.quantityAccepted || 0),
        rejected: acc.rejected + (d.quantityRejected || 0),
      }),
      { received: 0, accepted: 0, rejected: 0 },
    );
  };

  if (loading) {
    return <LoadingScreen message='Cargando recepciones...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <Truck className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Recepciones de Compra
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {filteredReceipts.length} recepción(es) encontrada(s)
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setSelected(null);
            setShowModal(true);
          }}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Recepción
        </button>
      </div>

      {/* Filtros */}
      <Card className='p-4 mb-6'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1'>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder='Buscar por número o proveedor...'
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500'
          >
            <option value='all'>Todos los estados</option>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>
                {config.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Lista de recepciones */}
      <div className='space-y-3'>
        {filteredReceipts.length === 0 ? (
          <Card className='p-12 text-center'>
            <Truck className='w-16 h-16 mx-auto text-gray-300 mb-4' />
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
              No hay recepciones
            </h3>
            <p className='text-gray-500 dark:text-gray-400 mb-4'>
              {searchTerm
                ? "No se encontraron recepciones con los filtros aplicados"
                : "Comienza registrando una nueva recepción"}
            </p>
          </Card>
        ) : (
          filteredReceipts.map((receipt) => {
            const statusConfig =
              STATUS_CONFIG[receipt.status] || STATUS_CONFIG.draft;
            const StatusIcon = statusConfig.icon;
            const totals = calculateTotals(receipt.details);

            return (
              <motion.div
                key={receipt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className='overflow-hidden'>
                  <div
                    className='p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                    onClick={() =>
                      setExpandedId(
                        expandedId === receipt.id ? null : receipt.id,
                      )
                    }
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-4'>
                        <div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center'>
                          <Truck className='w-6 h-6 text-green-600' />
                        </div>
                        <div>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-semibold text-gray-900 dark:text-white'>
                              {receipt.receiptNumber}
                            </h3>
                            <Badge variant={statusConfig.color}>
                              <StatusIcon className='w-3 h-3 mr-1' />
                              {statusConfig.label}
                            </Badge>
                          </div>
                          <p className='text-sm text-gray-500 dark:text-gray-400'>
                            {receipt.supplier?.tradeName ||
                              receipt.supplier?.businessName}
                            {" • "}
                            {formatDate(receipt.receiptDate)}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-4'>
                        <div className='text-right text-sm'>
                          <div className='flex gap-4'>
                            <span className='text-gray-500 dark:text-gray-400'>
                              Recibido:{" "}
                              <span className='font-medium text-gray-900 dark:text-white'>
                                {totals.received}
                              </span>
                            </span>
                            <span className='text-green-600'>
                              Aceptado:{" "}
                              <span className='font-medium'>
                                {totals.accepted}
                              </span>
                            </span>
                            {totals.rejected > 0 && (
                              <span className='text-red-600'>
                                Rechazado:{" "}
                                <span className='font-medium'>
                                  {totals.rejected}
                                </span>
                              </span>
                            )}
                          </div>
                          <p className='text-xs text-gray-400 mt-1'>
                            Orden: {receipt.purchaseOrder?.orderNumber || "-"}
                          </p>
                        </div>
                        {expandedId === receipt.id ? (
                          <ChevronUp className='w-5 h-5 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-5 h-5 text-gray-400' />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acciones y detalles expandidos */}
                  {expandedId === receipt.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className='border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-4'
                    >
                      {/* Acciones según estado */}
                      <div className='flex flex-wrap gap-2 mb-4'>
                        {receipt.status === "draft" && (
                          <>
                            <Button
                              size='sm'
                              onClick={() => {
                                setSelected(receipt);
                                setShowModal(true);
                              }}
                            >
                              <Edit className='w-4 h-4 mr-1' /> Editar
                            </Button>
                            <Button
                              size='sm'
                              variant='primary'
                              className='bg-green-600'
                              onClick={() => handleAction("submit", receipt)}
                            >
                              <Check className='w-4 h-4 mr-1' /> Enviar a
                              Revisión
                            </Button>
                            <Button
                              size='sm'
                              variant='error'
                              onClick={() => handleDelete(receipt)}
                            >
                              <Trash2 className='w-4 h-4 mr-1' /> Eliminar
                            </Button>
                          </>
                        )}
                        {receipt.status === "pending" && (
                          <>
                            <Button
                              size='sm'
                              variant='success'
                              onClick={() => handleAction("complete", receipt)}
                            >
                              <CheckCircle className='w-4 h-4 mr-1' /> Completar
                            </Button>
                            <Button
                              size='sm'
                              variant='error'
                              onClick={() => handleAction("cancel", receipt)}
                            >
                              <X className='w-4 h-4 mr-1' /> Cancelar
                            </Button>
                          </>
                        )}
                      </div>

                      {/* Info adicional */}
                      <div className='grid grid-cols-1 md:grid-cols-4 gap-4 text-sm'>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>
                            Remisión:
                          </span>
                          <span className='ml-2 font-medium'>
                            {receipt.deliveryNote || "-"}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>
                            Transportista:
                          </span>
                          <span className='ml-2 font-medium'>
                            {receipt.carrier || "-"}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>
                            Sucursal:
                          </span>
                          <span className='ml-2 font-medium'>
                            {receipt.sucursal?.name || "-"}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>
                            Recibido por:
                          </span>
                          <span className='ml-2 font-medium'>
                            {receipt.receivedByUser?.name || "-"}
                          </span>
                        </div>
                      </div>

                      {/* Detalle de productos */}
                      {receipt.details && receipt.details.length > 0 && (
                        <div className='mt-4 pt-4 border-t'>
                          <h4 className='font-medium text-gray-700 dark:text-gray-300 mb-2'>
                            Detalle de Productos
                          </h4>
                          <div className='overflow-x-auto'>
                            <table className='w-full text-sm'>
                              <thead className='bg-gray-100 dark:bg-gray-700'>
                                <tr>
                                  <th className='px-2 py-1 text-left'>
                                    Producto
                                  </th>
                                  <th className='px-2 py-1 text-right'>
                                    Recibido
                                  </th>
                                  <th className='px-2 py-1 text-right'>
                                    Aceptado
                                  </th>
                                  <th className='px-2 py-1 text-right'>
                                    Rechazado
                                  </th>
                                  <th className='px-2 py-1 text-center'>
                                    Calidad
                                  </th>
                                  <th className='px-2 py-1 text-left'>Lote</th>
                                </tr>
                              </thead>
                              <tbody>
                                {receipt.details.map((d, i) => (
                                  <tr key={i} className='border-b'>
                                    <td className='px-2 py-1'>
                                      {d.product?.name || "-"}
                                    </td>
                                    <td className='px-2 py-1 text-right'>
                                      {d.quantityReceived}
                                    </td>
                                    <td className='px-2 py-1 text-right text-green-600'>
                                      {d.quantityAccepted}
                                    </td>
                                    <td className='px-2 py-1 text-right text-red-600'>
                                      {d.quantityRejected || 0}
                                    </td>
                                    <td className='px-2 py-1 text-center'>
                                      <Badge
                                        variant={
                                          QUALITY_STATUS_CONFIG[d.qualityStatus]
                                            ?.color || "secondary"
                                        }
                                        size='sm'
                                      >
                                        {QUALITY_STATUS_CONFIG[d.qualityStatus]
                                          ?.label || d.qualityStatus}
                                      </Badge>
                                    </td>
                                    <td className='px-2 py-1'>
                                      {d.lotNumber || "-"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </Card>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Modal */}
      <ReceiptFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelected(null);
        }}
        receipt={selected}
        orders={orders}
        sucursales={branches}
        suppliers={suppliers}
        onSave={handleSave}
      />
    </div>
  );
};

export default RecepcionesView;

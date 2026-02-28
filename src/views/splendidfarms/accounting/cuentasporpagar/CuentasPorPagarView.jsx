import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  DollarSign,
  CreditCard,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  TrendingUp,
  TrendingDown,
  PieChart,
  Banknote,
  Receipt,
} from "lucide-react";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useAccountsPayable } from "../../../../hooks/splendidfarms/accounting/useAccountsPayable";
import { useSuppliers } from "../../../../hooks/splendidfarms/administration/catalogos/useSuppliers";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../components/sistema";

// Status configurations
const STATUS_CONFIG = {
  pending: { label: "Pendiente", color: "warning", icon: Clock },
  partial: { label: "Pago Parcial", color: "info", icon: TrendingDown },
  paid: { label: "Pagado", color: "success", icon: CheckCircle },
  overdue: { label: "Vencido", color: "error", icon: AlertTriangle },
  cancelled: { label: "Cancelado", color: "secondary", icon: X },
};

// ==================== MODAL DE PAGO ====================
const PaymentFormModal = ({ isOpen, onClose, document, onSave }) => {
  const [formData, setFormData] = useState({
    paymentDate: new Date().toISOString().split("T")[0],
    amount: 0,
    paymentMethod: "transfer",
    referenceNumber: "",
    bankAccount: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (document && isOpen) {
      setFormData({
        paymentDate: new Date().toISOString().split("T")[0],
        amount: document.balance || 0,
        paymentMethod: "transfer",
        referenceNumber: "",
        bankAccount: "",
        notes: "",
      });
    }
  }, [document, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.amount <= 0 || formData.amount > document.balance) {
      alert("El monto debe ser mayor a 0 y no puede exceder el saldo");
      return;
    }
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !document) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>Registrar Pago</h2>
            <p className='text-sm text-gray-600 dark:text-gray-400'>{document.documentNumber}</p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className='p-6 space-y-4'>
          {/* Resumen del documento */}
          <div className='bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-2'>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500 dark:text-gray-400'>Monto Total:</span>
              <span className='font-medium'>
                ${document.totalAmount?.toFixed(2)}
              </span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500 dark:text-gray-400'>Pagado:</span>
              <span className='font-medium text-green-600'>
                ${document.paidAmount?.toFixed(2)}
              </span>
            </div>
            <div className='flex justify-between text-sm font-bold border-t pt-2'>
              <span className='text-gray-700 dark:text-gray-300'>Saldo Pendiente:</span>
              <span className='text-blue-600'>
                ${document.balance?.toFixed(2)}
              </span>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Fecha de Pago <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.paymentDate}
                onChange={(e) =>
                  setFormData({ ...formData, paymentDate: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
                required
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Monto <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
                min='0.01'
                max={document.balance}
                step='0.01'
                placeholder='0.00'
                required
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Método de Pago <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.paymentMethod}
              onChange={(e) =>
                setFormData({ ...formData, paymentMethod: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
              required
            >
              <option value='transfer'>Transferencia Bancaria</option>
              <option value='check'>Cheque</option>
              <option value='cash'>Efectivo</option>
              <option value='credit_card'>Tarjeta de Crédito</option>
              <option value='debit_card'>Tarjeta de Débito</option>
              <option value='other'>Otro</option>
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Número de Referencia
            </label>
            <input
              type='text'
              value={formData.referenceNumber}
              onChange={(e) =>
                setFormData({ ...formData, referenceNumber: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
              placeholder='Ej: TRF-123456, CHQ-001...'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Notas
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={2}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
              placeholder='Observaciones adicionales del pago...'
            />
          </div>

          {/* Footer */}
          <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={
                saving ||
                formData.amount <= 0 ||
                formData.amount > document.balance
              }
              className='px-6 py-2.5 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg shadow-lg shadow-emerald-600/20 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving ? "Procesando..." : "Registrar Pago"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ==================== COMPONENTE PRINCIPAL ====================
export const CuentasPorPagarView = () => {
  const {
    documents,
    summary,
    loading,
    loadDocuments,
    loadSummary,
    registerPayment,
    cancelDocument,
    getOverdue,
    getDueSoon,
    getAgingReport,
    getBalanceBySupplier,
  } = useAccountsPayable();

  const { suppliers, loadSuppliersList } = useSuppliers(false);
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSupplier, setFilterSupplier] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [suppliersList, setSuppliersList] = useState([]);
  const [agingReport, setAgingReport] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      const list = await loadSuppliersList();
      setSuppliersList(list);
      await loadSummary();
      const aging = await getAgingReport();
      setAgingReport(aging);
    };
    loadData();
  }, []);

  // Determinar el estado efectivo (considerar vencidos)
  const getEffectiveStatus = (doc) => {
    if (doc.status === "cancelled") return "cancelled";
    if (doc.status === "paid") return "paid";
    if (new Date(doc.dueDate) < new Date() && doc.balance > 0) return "overdue";
    if (doc.paidAmount > 0 && doc.balance > 0) return "partial";
    return "pending";
  };

  // Filtrar documentos
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      searchTerm === "" ||
      doc.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.supplier?.businessName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const effectiveStatus = getEffectiveStatus(doc);
    const matchesStatus =
      filterStatus === "all" || effectiveStatus === filterStatus;

    const matchesSupplier =
      filterSupplier === "" || doc.supplierId === parseInt(filterSupplier);

    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const handlePayment = async (data) => {
    try {
      await registerPayment(selectedDocument.id, data);
      alert.success("Pago registrado correctamente");
      setShowPaymentModal(false);
      setSelectedDocument(null);
      await loadSummary();
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    }
  };

  const handleCancel = async (doc) => {
    const reason = prompt("Motivo de cancelación:");
    if (reason) {
      try {
        await cancelDocument(doc.id, reason);
        alert.success("Documento cancelado");
        await loadSummary();
      } catch (err) {
        alert.error("Error: " + (err.message || "Error desconocido"));
      }
    }
  };

  const formatCurrency = (value, currency = "MXN") => {
    if (!value && value !== 0) return "$0.00";
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: currency,
    }).format(value);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDaysOverdue = (dueDate) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diff = Math.floor((today - due) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (loading) {
    return <LoadingScreen message='Cargando cuentas por pagar...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <CreditCard className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Cuentas por Pagar
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>Gestión de pagos a proveedores</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center'>
              <DollarSign className='w-6 h-6 text-blue-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Total por Pagar</p>
              <p className='text-xl font-bold text-gray-900 dark:text-white'>
                {formatCurrency(summary?.totalPending || 0)}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center'>
              <AlertTriangle className='w-6 h-6 text-red-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Vencido</p>
              <p className='text-xl font-bold text-red-600'>
                {formatCurrency(summary?.totalOverdue || 0)}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center'>
              <Clock className='w-6 h-6 text-amber-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Próximo a Vencer</p>
              <p className='text-xl font-bold text-amber-600'>
                {formatCurrency(summary?.totalDueSoon || 0)}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center'>
              <CheckCircle className='w-6 h-6 text-green-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Pagado este Mes</p>
              <p className='text-xl font-bold text-green-600'>
                {formatCurrency(summary?.paidThisMonth || 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Aging Report */}
      {agingReport && (
        <Card className='p-4'>
          <h3 className='font-semibold text-gray-900 dark:text-white mb-4 flex items-center'>
            <PieChart className='w-5 h-5 mr-2' />
            Antigüedad de Saldos
          </h3>
          <div className='grid grid-cols-2 md:grid-cols-5 gap-4'>
            <div className='text-center p-3 bg-green-50 rounded-lg'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>Corriente</p>
              <p className='text-lg font-bold text-green-600'>
                {formatCurrency(agingReport.current || 0)}
              </p>
            </div>
            <div className='text-center p-3 bg-yellow-50 rounded-lg'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>1-30 días</p>
              <p className='text-lg font-bold text-yellow-600'>
                {formatCurrency(agingReport.days1to30 || 0)}
              </p>
            </div>
            <div className='text-center p-3 bg-orange-50 rounded-lg'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>31-60 días</p>
              <p className='text-lg font-bold text-orange-600'>
                {formatCurrency(agingReport.days31to60 || 0)}
              </p>
            </div>
            <div className='text-center p-3 bg-red-50 rounded-lg'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>61-90 días</p>
              <p className='text-lg font-bold text-red-600'>
                {formatCurrency(agingReport.days61to90 || 0)}
              </p>
            </div>
            <div className='text-center p-3 bg-red-100 rounded-lg'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>+90 días</p>
              <p className='text-lg font-bold text-red-700'>
                {formatCurrency(agingReport.over90 || 0)}
              </p>
            </div>
          </div>
        </Card>
      )}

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
            className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
          >
            <option value='all'>Todos los estados</option>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>
                {config.label}
              </option>
            ))}
          </select>
          <select
            value={filterSupplier}
            onChange={(e) => setFilterSupplier(e.target.value)}
            className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500'
          >
            <option value=''>Todos los proveedores</option>
            {suppliersList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.tradeName || s.businessName}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Lista de documentos */}
      <div className='space-y-3'>
        {filteredDocuments.length === 0 ? (
          <Card className='p-12 text-center'>
            <Receipt className='w-16 h-16 mx-auto text-gray-300 mb-4' />
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
              No hay documentos
            </h3>
            <p className='text-gray-500 dark:text-gray-400 mb-4'>
              {searchTerm || filterStatus !== "all" || filterSupplier
                ? "No se encontraron documentos con los filtros aplicados"
                : "No hay cuentas por pagar registradas"}
            </p>
          </Card>
        ) : (
          filteredDocuments.map((doc) => {
            const effectiveStatus = getEffectiveStatus(doc);
            const statusConfig =
              STATUS_CONFIG[effectiveStatus] || STATUS_CONFIG.pending;
            const StatusIcon = statusConfig.icon;
            const daysOverdue = getDaysOverdue(doc.dueDate);

            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card
                  className={`overflow-hidden ${effectiveStatus === "overdue" ? "border-l-4 border-l-red-500" : ""}`}
                >
                  <div
                    className='p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                    onClick={() =>
                      setExpandedId(expandedId === doc.id ? null : doc.id)
                    }
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-4'>
                        <div
                          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            effectiveStatus === "overdue"
                              ? "bg-red-100"
                              : effectiveStatus === "paid"
                                ? "bg-green-100"
                                : "bg-emerald-100"
                          }`}
                        >
                          <FileText
                            className={`w-6 h-6 ${
                              effectiveStatus === "overdue"
                                ? "text-red-600"
                                : effectiveStatus === "paid"
                                  ? "text-green-600"
                                  : "text-emerald-600"
                            }`}
                          />
                        </div>
                        <div>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-semibold text-gray-900 dark:text-white'>
                              {doc.documentNumber}
                            </h3>
                            <Badge variant={statusConfig.color}>
                              <StatusIcon className='w-3 h-3 mr-1' />
                              {statusConfig.label}
                            </Badge>
                            {effectiveStatus === "overdue" && (
                              <Badge variant='error' size='sm'>
                                {daysOverdue} días vencido
                              </Badge>
                            )}
                          </div>
                          <p className='text-sm text-gray-500 dark:text-gray-400'>
                            {doc.supplier?.tradeName ||
                              doc.supplier?.businessName}
                            {" • "}
                            Vence: {formatDate(doc.dueDate)}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-4'>
                        <div className='text-right'>
                          <p className='text-sm text-gray-500 dark:text-gray-400'>Saldo</p>
                          <p
                            className={`text-xl font-bold ${
                              effectiveStatus === "overdue"
                                ? "text-red-600"
                                : effectiveStatus === "paid"
                                  ? "text-green-600"
                                  : "text-gray-900 dark:text-white"
                            }`}
                          >
                            {formatCurrency(doc.balance, doc.currencyCode)}
                          </p>
                          {doc.paidAmount > 0 && doc.balance > 0 && (
                            <p className='text-xs text-green-600'>
                              Abonado: {formatCurrency(doc.paidAmount)}
                            </p>
                          )}
                        </div>
                        {expandedId === doc.id ? (
                          <ChevronUp className='w-5 h-5 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-5 h-5 text-gray-400' />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acciones y detalles expandidos */}
                  {expandedId === doc.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className='border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-4'
                    >
                      {/* Acciones */}
                      <div className='flex flex-wrap gap-2 mb-4'>
                        {doc.balance > 0 && doc.status !== "cancelled" && (
                          <Button
                            size='sm'
                            variant='primary'
                            className='bg-emerald-600 hover:bg-emerald-700'
                            onClick={() => {
                              setSelectedDocument(doc);
                              setShowPaymentModal(true);
                            }}
                          >
                            <Banknote className='w-4 h-4 mr-1' /> Registrar Pago
                          </Button>
                        )}
                        {doc.status !== "cancelled" &&
                          doc.status !== "paid" && (
                            <Button
                              size='sm'
                              variant='error'
                              onClick={() => handleCancel(doc)}
                            >
                              <X className='w-4 h-4 mr-1' /> Cancelar
                            </Button>
                          )}
                      </div>

                      {/* Info detallada */}
                      <div className='grid grid-cols-1 md:grid-cols-4 gap-4 text-sm mb-4'>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>Total:</span>
                          <span className='ml-2 font-medium'>
                            {formatCurrency(doc.totalAmount)}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>
                            Fecha Documento:
                          </span>
                          <span className='ml-2 font-medium'>
                            {formatDate(doc.documentDate)}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>Origen:</span>
                          <span className='ml-2 font-medium capitalize'>
                            {doc.sourceType || "-"}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>Referencia:</span>
                          <span className='ml-2 font-medium'>
                            {doc.reference || "-"}
                          </span>
                        </div>
                      </div>

                      {/* Historial de pagos */}
                      {doc.payments && doc.payments.length > 0 && (
                        <div className='border-t pt-4'>
                          <h4 className='font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center'>
                            <CreditCard className='w-4 h-4 mr-2' />
                            Historial de Pagos
                          </h4>
                          <div className='space-y-2'>
                            {doc.payments.map((payment, i) => (
                              <div
                                key={i}
                                className='flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded border'
                              >
                                <div className='flex items-center gap-3'>
                                  <CheckCircle className='w-4 h-4 text-green-500' />
                                  <div>
                                    <p className='text-sm font-medium'>
                                      {formatCurrency(payment.amount)}
                                    </p>
                                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                                      {formatDate(payment.paymentDate)} •{" "}
                                      {payment.paymentMethod}
                                    </p>
                                  </div>
                                </div>
                                <span className='text-xs text-gray-400'>
                                  Ref: {payment.referenceNumber || "-"}
                                </span>
                              </div>
                            ))}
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

      {/* Modal de pago */}
      <PaymentFormModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedDocument(null);
        }}
        document={selectedDocument}
        onSave={handlePayment}
      />
    </div>
  );
};

export default CuentasPorPagarView;

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  Camera,
  Save,
  Lock,
  Bell,
  Palmtree,
  Clock,
  ChevronLeft,
  Check,
  X,
  AlertCircle,
  Loader2,
  FileText,
  CalendarDays,
  CalendarCheck,
  Send,
  ClipboardCheck,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  History,
  ChevronDown,
  ChevronUp,
  Package,
  DollarSign,
  FileDown,
} from "lucide-react";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import {
  useProfile,
  usePrivateChannel,
  usePendingApprovals,
} from "../../hooks/sistema";
import {
  LoadingScreen,
  Button,
  Badge,
  Card,
  Modal,
} from "../../components/sistema";

/**
 * Modal de Detalle de Solicitud
 */
const ItemDetailModal = ({ isOpen, onClose, detail, loading }) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={detail?.typeLabel ?? detail?.type_label ?? "Detalle"}
      size='lg'
    >
      {loading ? (
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='w-8 h-8 text-blue-500 animate-spin' />
        </div>
      ) : detail ? (
        <div className='space-y-6'>
          {/* Info del solicitante */}
          {detail.employee && (
            <div className='flex items-center gap-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4'>
              <div className='w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center overflow-hidden shrink-0'>
                {detail.employee.photo ? (
                  <img
                    src={detail.employee.photo}
                    alt={detail.employee.name}
                    className='w-full h-full object-cover'
                  />
                ) : (
                  <User className='w-7 h-7 text-gray-400' />
                )}
              </div>
              <div>
                <p className='font-semibold text-gray-900 dark:text-white'>
                  {detail.employee.name}
                </p>
                {detail.employee.number && (
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    #{detail.employee.number}
                  </p>
                )}
                <div className='flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400'>
                  {detail.employee.position && (
                    <span className='flex items-center gap-1'>
                      <Briefcase className='w-3 h-3' />
                      {detail.employee.position}
                    </span>
                  )}
                  {detail.employee.department && (
                    <span className='flex items-center gap-1'>
                      <Building2 className='w-3 h-3' />
                      {detail.employee.department}
                    </span>
                  )}
                </div>
                {detail.employee.hireDate && (
                  <p className='text-xs text-gray-400 mt-0.5'>
                    Ingreso: {detail.employee.hireDate}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Estado actual */}
          {detail.status && (
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                detail.status === "pending"
                  ? "bg-yellow-100 text-yellow-700"
                  : detail.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
              }`}
            >
              {detail.status === "pending" && <Clock className='w-3.5 h-3.5' />}
              {detail.status === "approved" && (
                <CheckCircle2 className='w-3.5 h-3.5' />
              )}
              {detail.status === "rejected" && (
                <XCircle className='w-3.5 h-3.5' />
              )}
              {detail.status === "pending"
                ? "Pendiente"
                : detail.status === "approved"
                  ? "Aprobada"
                  : "Rechazada"}
            </div>
          )}

          {/* Detalles del registro */}
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            {(detail.details || []).map((d, idx) => (
              <div
                key={idx}
                className='bg-gray-50 dark:bg-gray-700/50 rounded-lg px-4 py-3'
              >
                <p className='text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider'>
                  {d.label}
                </p>
                <p className='text-sm text-gray-900 dark:text-white mt-1 font-medium'>
                  {d.value || "—"}
                </p>
              </div>
            ))}
          </div>

          {/* Líneas de detalle (OC, movimientos) */}
          {detail.lines && detail.lines.length > 0 && (
            <div>
              <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                <Package className='w-4 h-4' />
                Productos / Artículos
              </h4>
              <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                <table className='w-full text-sm'>
                  <thead className='bg-gray-50 dark:bg-gray-700/50'>
                    <tr>
                      <th className='text-left px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                        Producto
                      </th>
                      <th className='text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                        Cant.
                      </th>
                      <th className='text-center px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                        Unidad
                      </th>
                      {detail.type === "purchase_order" && (
                        <>
                          <th className='text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                            P. Unit.
                          </th>
                          <th className='text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                            Subtotal
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-100'>
                    {detail.lines.map((line, idx) => (
                      <tr
                        key={idx}
                        className='hover:bg-gray-50 dark:hover:bg-gray-700'
                      >
                        <td className='px-3 py-2'>
                          <p className='font-medium text-gray-900 dark:text-white'>
                            {line.product}
                          </p>
                          {line.sku && (
                            <p className='text-xs text-gray-400'>{line.sku}</p>
                          )}
                        </td>
                        <td className='text-right px-3 py-2 font-medium'>
                          {line.quantity}
                        </td>
                        <td className='text-center px-3 py-2 text-gray-500 dark:text-gray-400'>
                          {line.unit}
                        </td>
                        {detail.type === "purchase_order" && (
                          <>
                            <td className='text-right px-3 py-2'>
                              $
                              {Number(
                                line.unitPrice ?? line.unit_price ?? 0,
                              ).toFixed(2)}
                            </td>
                            <td className='text-right px-3 py-2 font-medium'>
                              ${Number(line.subtotal ?? 0).toFixed(2)}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                  {detail.totalAmount != null && (
                    <tfoot className='bg-gray-50 dark:bg-gray-700/50'>
                      <tr>
                        <td
                          colSpan={detail.type === "purchase_order" ? 4 : 3}
                          className='text-right px-3 py-2 font-semibold'
                        >
                          Total:
                        </td>
                        <td className='text-right px-3 py-2 font-bold text-green-700'>
                          $
                          {Number(
                            detail.totalAmount ?? detail.total_amount ?? 0,
                          ).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          )}

          {/* Documento adjunto */}
          {detail.hasDocument && detail.documentUrl && (
            <a
              href={detail.documentUrl ?? detail.document_url}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium'
            >
              <FileDown className='w-4 h-4' />
              Ver documento adjunto
            </a>
          )}

          {/* Motivo de rechazo */}
          {detail.rejectionReason && (
            <div className='bg-red-50 border border-red-200 dark:border-gray-700 rounded-lg p-4'>
              <p className='text-sm font-medium text-red-700 mb-1'>
                Motivo de rechazo
              </p>
              <p className='text-sm text-red-600'>
                {detail.rejectionReason ?? detail.rejection_reason}
              </p>
            </div>
          )}
        </div>
      ) : (
        <p className='text-center text-gray-500 dark:text-gray-400 py-8'>
          No se pudo cargar el detalle
        </p>
      )}
    </Modal>
  );
};

/**
 * Tab de Pendientes por Aprobar
 */
const PendingApprovalsTab = ({
  summary,
  pendingItems,
  history,
  loading,
  detailsLoading,
  historyLoading,
  actionLoading,
  onLoadDetails,
  onLoadHistory,
  onApprove,
  onReject,
  onGetDetail,
  onRefresh,
  alert,
  confirmAction,
}) => {
  const [expandedProcess, setExpandedProcess] = useState(null);
  const [activeSection, setActiveSection] = useState("pending"); // pending | history
  const [detailModal, setDetailModal] = useState({
    open: false,
    data: null,
    loading: false,
  });
  const [rejectModal, setRejectModal] = useState({
    open: false,
    type: null,
    id: null,
    title: "",
  });
  const [rejectionReason, setRejectionReason] = useState("");
  const [receptionModal, setReceptionModal] = useState({
    open: false,
    type: null,
    id: null,
    title: "",
    detail: null,
    quantities: {},
  });

  const buildReceptionQuantities = (detail) => {
    const lines = detail?.lines || [];
    return lines.reduce((acc, line) => {
      const requested = Number(
        line.quantityRequested ?? line.quantity_requested ?? line.quantity ?? 0,
      );
      if (line.id != null) {
        acc[line.id] = Number.isFinite(requested) ? String(requested) : "0";
      }
      return acc;
    }, {});
  };

  const handleExpand = (processCode) => {
    if (expandedProcess === processCode) {
      setExpandedProcess(null);
    } else {
      setExpandedProcess(processCode);
      if (!pendingItems) {
        onLoadDetails(processCode);
      }
    }
  };

  const handleViewDetail = async (type, id) => {
    setDetailModal({ open: true, data: null, loading: true });
    const detail = await onGetDetail(type, id);
    setDetailModal({ open: true, data: detail, loading: false });
  };

  const handleApprove = async (type, id, title) => {
    if (type === "inventory_movement" || type === "inventory_movements") {
      const detail = await onGetDetail(type, id);

      if (!detail) {
        alert.error(
          "No se pudo cargar el detalle de la transferencia. Recarga la página e intenta nuevamente.",
        );
        return;
      }

      if (detail?.canValidateReception ?? detail?.can_validate_reception) {
        setReceptionModal({
          open: true,
          type,
          id,
          title,
          detail,
          quantities: buildReceptionQuantities(detail),
        });
        return;
      }
    }

    const confirmed = await confirmAction({
      title: "Aprobar solicitud",
      message: `¿Estás seguro de aprobar la solicitud de ${title}?`,
      confirmText: "Sí, aprobar",
      cancelText: "Cancelar",
    });

    if (confirmed) {
      const result = await onApprove(type, id);
      if (result.success) {
        alert.success(result.message || "Solicitud aprobada exitosamente");
      } else {
        alert.error(result.message || "Error al aprobar la solicitud");
      }
    }
  };

  const handleReceptionQuantityChange = (lineId, value) => {
    if (value === "") {
      setReceptionModal((prev) => ({
        ...prev,
        quantities: { ...prev.quantities, [lineId]: "" },
      }));
      return;
    }

    const normalized = value.replace(/,/g, ".");
    if (!/^\d*(\.\d{0,4})?$/.test(normalized)) {
      return;
    }

    setReceptionModal((prev) => ({
      ...prev,
      quantities: { ...prev.quantities, [lineId]: normalized },
    }));
  };

  const handleApproveWithReception = async () => {
    const lines = receptionModal.detail?.lines || [];

    if (lines.length === 0) {
      alert.error("No hay líneas para validar recepción");
      return;
    }

    const receivedLines = [];
    let hasPositiveQuantity = false;

    for (const line of lines) {
      if (line.id == null) {
        alert.error("No se pudo identificar una línea de la transferencia");
        return;
      }

      const requested = Number(
        line.quantityRequested ?? line.quantity_requested ?? line.quantity ?? 0,
      );
      const rawValue = receptionModal.quantities[line.id];
      const received =
        rawValue === "" || rawValue == null ? 0 : Number(rawValue);

      if (!Number.isFinite(received) || received < 0) {
        alert.error(`Cantidad recibida inválida para ${line.product}`);
        return;
      }

      if (received > requested) {
        alert.error(
          `La cantidad recibida de ${line.product} no puede ser mayor a la enviada`,
        );
        return;
      }

      if (received > 0) {
        hasPositiveQuantity = true;
      }

      receivedLines.push({
        detailId: line.id,
        quantity: Number(received.toFixed(4)),
      });
    }

    if (!hasPositiveQuantity) {
      alert.error("Debes registrar al menos una cantidad recibida mayor a 0");
      return;
    }

    const confirmed = await confirmAction({
      title: "Aprobar recepción",
      message: `Se aprobará la transferencia de ${receptionModal.title} con las cantidades recibidas capturadas.`,
      confirmText: "Sí, aprobar recepción",
      cancelText: "Cancelar",
    });

    if (!confirmed) {
      return;
    }

    const result = await onApprove(receptionModal.type, receptionModal.id, {
      receivedQuantities: receivedLines,
    });

    if (result.success) {
      alert.success(result.message || "Transferencia validada y aprobada");
      setReceptionModal({
        open: false,
        type: null,
        id: null,
        title: "",
        detail: null,
        quantities: {},
      });
    } else {
      alert.error(result.message || "Error al aprobar la recepción");
    }
  };

  const handleOpenReject = (type, id, title) => {
    setRejectModal({ open: true, type, id, title });
    setRejectionReason("");
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert.error("Debes escribir un motivo de rechazo");
      return;
    }

    const result = await onReject(
      rejectModal.type,
      rejectModal.id,
      rejectionReason,
    );
    if (result.success) {
      alert.success(result.message || "Solicitud rechazada");
      setRejectModal({ open: false, type: null, id: null, title: "" });
      setRejectionReason("");
    } else {
      alert.error(result.message || "Error al rechazar la solicitud");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatRelativeTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffHours < 1) return "Hace unos minutos";
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;
    return formatDate(dateString);
  };

  const MODULE_LABELS = {
    "grupoesplendido/rh": "RH",
    "splendidfarms/inventario": "Inventario",
  };

  const TYPE_ICONS = {
    vacation_requests: Palmtree,
    incidents: AlertCircle,
    purchase_orders: FileText,
    inventory_movements: ClipboardCheck,
  };

  const TYPE_COLORS = {
    vacation_requests: "bg-emerald-100 text-emerald-600",
    incidents: "bg-amber-100 text-amber-600",
    purchase_orders: "bg-blue-100 text-blue-600",
    inventory_movements: "bg-purple-100 text-purple-600",
  };

  const HISTORY_TYPE_ICONS = {
    vacation_request: Palmtree,
    incident: AlertCircle,
    purchase_order: FileText,
    inventory_movement: ClipboardCheck,
  };

  const SCOPE_LABELS = {
    own_department: "Mi departamento",
    child_departments: "Mi área y subdepartamentos",
    enterprise: "Toda la empresa",
  };

  const SCOPE_ICONS = {
    own_department: "bg-blue-50 text-blue-600",
    child_departments: "bg-indigo-50 text-indigo-600",
    enterprise: "bg-emerald-50 text-emerald-600",
  };

  // Cargar historial cuando se cambia a esa sección
  useEffect(() => {
    if (
      activeSection === "history" &&
      history.length === 0 &&
      !historyLoading
    ) {
      onLoadHistory();
    }
  }, [activeSection, history.length, historyLoading, onLoadHistory]);

  return (
    <div className='space-y-6'>
      {/* Header con resumen */}
      <div className='flex items-center justify-between'>
        <div>
          <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
            Aprobaciones
          </h3>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
            Gestiona solicitudes y consulta tu historial
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className='flex items-center gap-2 px-3 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50'
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      {/* Total general */}
      {summary.totalPending > 0 && (
        <div className='bg-linear-to-r from-amber-500 to-orange-500 rounded-xl p-5 text-white'>
          <div className='flex items-center gap-4'>
            <div className='p-3 bg-white/20 rounded-xl'>
              <ShieldCheck className='w-8 h-8' />
            </div>
            <div>
              <p className='text-amber-100 text-sm'>Total de pendientes</p>
              <p className='text-3xl font-bold'>{summary.totalPending}</p>
              {summary.approverInfo && (
                <p className='text-amber-100 text-xs mt-1'>
                  {summary.approverInfo.position ??
                    summary.approverInfo.positionName}{" "}
                  ·{" "}
                  {SCOPE_LABELS[
                    summary.approverInfo.approvalScope ??
                      summary.approverInfo.approval_scope
                  ] ?? "Mi departamento"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs: Pendientes / Historial */}
      <div className='flex border-b border-gray-200 dark:border-gray-700'>
        <button
          onClick={() => setActiveSection("pending")}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeSection === "pending"
              ? "border-amber-500 text-amber-600"
              : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300"
          }`}
        >
          <ClipboardCheck className='w-4 h-4' />
          Pendientes
          {summary.totalPending > 0 && (
            <span className='bg-red-100 text-red-700 text-xs font-bold px-1.5 py-0.5 rounded-full'>
              {summary.totalPending}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSection("history")}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeSection === "history"
              ? "border-blue-500 text-blue-600"
              : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300"
          }`}
        >
          <History className='w-4 h-4' />
          Historial
        </button>
      </div>

      {/* Sección: Pendientes */}
      {activeSection === "pending" && (
        <>
          {summary.processes.length > 0 ? (
            <div className='space-y-4'>
              {summary.processes.map((process) => {
                const Icon = TYPE_ICONS[process.code] || ClipboardCheck;
                const colorClass =
                  TYPE_COLORS[process.code] ||
                  "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400";
                const isExpanded = expandedProcess === process.code;
                const processItems = pendingItems?.processes?.find(
                  (p) => p.code === process.code,
                );

                return (
                  <div
                    key={process.code}
                    className='bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm'
                  >
                    {/* Header del proceso */}
                    <div
                      className='flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                      onClick={() => handleExpand(process.code)}
                    >
                      <div className='flex items-center gap-3'>
                        <div className={`p-2.5 rounded-xl ${colorClass}`}>
                          <Icon className='w-5 h-5' />
                        </div>
                        <div>
                          <h4 className='font-semibold text-gray-900 dark:text-white'>
                            {process.name}
                          </h4>
                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                            {MODULE_LABELS[process.module] || process.module}
                            {process.scope && (
                              <span
                                className={`ml-1.5 ${SCOPE_ICONS[process.scope]?.split(" ")[1] || "text-gray-400"}`}
                              >
                                · {SCOPE_LABELS[process.scope] || process.scope}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-3'>
                        <span className='inline-flex items-center justify-center min-w-7 h-7 px-2 bg-red-100 text-red-700 text-sm font-bold rounded-full'>
                          {process.pendingCount ?? process.pending_count}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className='w-5 h-5 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-5 h-5 text-gray-400' />
                        )}
                      </div>
                    </div>

                    {/* Items expandidos */}
                    {isExpanded && (
                      <div className='border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
                        {detailsLoading && !processItems ? (
                          <div className='flex items-center justify-center py-8'>
                            <Loader2 className='w-6 h-6 text-blue-500 animate-spin' />
                          </div>
                        ) : processItems?.items?.length > 0 ? (
                          <div className='divide-y divide-gray-200 dark:divide-gray-700'>
                            {processItems.items.map((item) => {
                              const isActionLoading =
                                actionLoading?.type === item.type &&
                                actionLoading?.id === item.id;

                              return (
                                <div
                                  key={item.id}
                                  className={`p-4 hover:bg-white dark:hover:bg-gray-700 transition-colors ${isActionLoading ? "opacity-50 pointer-events-none" : ""}`}
                                >
                                  <div className='flex items-start gap-3'>
                                    {/* Avatar */}
                                    <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0 overflow-hidden'>
                                      {item.photo ? (
                                        <img
                                          src={item.photo}
                                          alt={item.title}
                                          className='w-full h-full object-cover'
                                        />
                                      ) : (
                                        <User className='w-5 h-5 text-gray-400' />
                                      )}
                                    </div>
                                    {/* Info */}
                                    <div className='flex-1 min-w-0'>
                                      <p className='font-medium text-gray-900 dark:text-white text-sm'>
                                        {item.title}
                                      </p>
                                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                                        {item.subtitle}
                                        {item.department &&
                                          ` • ${item.department}`}
                                      </p>
                                      <p className='text-xs text-gray-400 mt-0.5'>
                                        {item.description}
                                      </p>
                                      <p className='text-xs text-gray-300 mt-1'>
                                        {formatRelativeTime(item.date)}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Acciones */}
                                  <div className='flex items-center gap-2 mt-3 ml-13'>
                                    <button
                                      onClick={() =>
                                        handleViewDetail(item.type, item.id)
                                      }
                                      className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors'
                                    >
                                      <Eye className='w-3.5 h-3.5' />
                                      Ver detalle
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleApprove(
                                          item.type,
                                          item.id,
                                          item.title,
                                        )
                                      }
                                      disabled={isActionLoading}
                                      className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50'
                                    >
                                      {isActionLoading &&
                                      actionLoading?.action === "approve" ? (
                                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                                      ) : (
                                        <CheckCircle2 className='w-3.5 h-3.5' />
                                      )}
                                      Aprobar
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleOpenReject(
                                          item.type,
                                          item.id,
                                          item.title,
                                        )
                                      }
                                      disabled={isActionLoading}
                                      className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50'
                                    >
                                      {isActionLoading &&
                                      actionLoading?.action === "reject" ? (
                                        <Loader2 className='w-3.5 h-3.5 animate-spin' />
                                      ) : (
                                        <XCircle className='w-3.5 h-3.5' />
                                      )}
                                      Rechazar
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className='text-center py-6 text-gray-500 dark:text-gray-400 text-sm'>
                            No hay detalles disponibles
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : loading ? (
            <div className='flex items-center justify-center py-12'>
              <Loader2 className='w-8 h-8 text-blue-500 animate-spin' />
            </div>
          ) : (
            <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-xl'>
              <Check className='w-16 h-16 text-green-400 mx-auto mb-4' />
              <h4 className='text-lg font-semibold text-gray-800 dark:text-white'>
                ¡Todo al día!
              </h4>
              <p className='text-gray-500 dark:text-gray-400 mt-1'>
                No tienes procesos pendientes por aprobar
              </p>
            </div>
          )}
        </>
      )}

      {/* Sección: Historial */}
      {activeSection === "history" && (
        <div className='space-y-3'>
          {historyLoading ? (
            <div className='flex items-center justify-center py-12'>
              <Loader2 className='w-8 h-8 text-blue-500 animate-spin' />
            </div>
          ) : history.length > 0 ? (
            history.map((item) => {
              const Icon = HISTORY_TYPE_ICONS[item.type] || ClipboardCheck;

              return (
                <div
                  key={`${item.type}-${item.id}`}
                  className='bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-sm transition-shadow cursor-pointer'
                  onClick={() => handleViewDetail(item.type, item.id)}
                >
                  <div className='flex items-start gap-3'>
                    {/* Avatar */}
                    <div className='w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0 overflow-hidden'>
                      {item.photo ? (
                        <img
                          src={item.photo}
                          alt={item.title}
                          className='w-full h-full object-cover'
                        />
                      ) : (
                        <Icon className='w-5 h-5 text-gray-400' />
                      )}
                    </div>
                    {/* Info */}
                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-2'>
                        <p className='font-medium text-gray-900 dark:text-white text-sm truncate'>
                          {item.title}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                            item.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.status === "approved" ? (
                            <CheckCircle2 className='w-3 h-3' />
                          ) : (
                            <XCircle className='w-3 h-3' />
                          )}
                          {item.statusLabel ?? item.status_label}
                        </span>
                      </div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        <span
                          className={`inline-flex items-center gap-1 mr-2 ${
                            TYPE_COLORS[item.type + "s"]?.split(" ")[1] ||
                            TYPE_COLORS[item.type]?.split(" ")[1] ||
                            "text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          {item.typeLabel ?? item.type_label}
                        </span>
                        {item.subtitle}
                        {item.department && ` • ${item.department}`}
                      </p>
                      <p className='text-xs text-gray-400 mt-0.5'>
                        {item.description}
                      </p>
                      {item.rejectionReason && (
                        <p className='text-xs text-red-500 mt-1'>
                          Motivo:{" "}
                          {item.rejectionReason ?? item.rejection_reason}
                        </p>
                      )}
                    </div>
                    {/* Fecha de decisión */}
                    <div className='text-right shrink-0'>
                      <p className='text-xs text-gray-400'>
                        {formatRelativeTime(item.decidedAt ?? item.decided_at)}
                      </p>
                      <Eye className='w-4 h-4 text-gray-300 mt-1 ml-auto' />
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-xl'>
              <History className='w-16 h-16 text-gray-300 mx-auto mb-4' />
              <h4 className='text-lg font-semibold text-gray-600 dark:text-gray-400'>
                Sin historial
              </h4>
              <p className='text-gray-400 mt-1'>
                Aún no has aprobado ni rechazado solicitudes
              </p>
            </div>
          )}
        </div>
      )}

      {/* Modal de detalle */}
      <ItemDetailModal
        isOpen={detailModal.open}
        onClose={() =>
          setDetailModal({ open: false, data: null, loading: false })
        }
        detail={detailModal.data}
        loading={detailModal.loading}
      />

      {/* Modal de rechazo */}
      <Modal
        isOpen={rejectModal.open}
        onClose={() =>
          setRejectModal({ open: false, type: null, id: null, title: "" })
        }
        title='Rechazar solicitud'
        size='md'
      >
        <div className='space-y-4'>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            ¿Estás seguro de rechazar la solicitud de{" "}
            <span className='font-semibold'>{rejectModal.title}</span>?
          </p>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Motivo del rechazo <span className='text-red-500'>*</span>
            </label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={3}
              className='w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500/30 focus:border-red-500 outline-none resize-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
              placeholder='Escribe el motivo del rechazo...'
            />
          </div>
          <div className='flex justify-end gap-3'>
            <button
              onClick={() =>
                setRejectModal({
                  open: false,
                  type: null,
                  id: null,
                  title: "",
                })
              }
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
            >
              Cancelar
            </button>
            <button
              onClick={handleReject}
              disabled={
                !rejectionReason.trim() ||
                (actionLoading?.action === "reject" &&
                  actionLoading?.id === rejectModal.id)
              }
              className='px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2'
            >
              {actionLoading?.action === "reject" &&
              actionLoading?.id === rejectModal.id ? (
                <Loader2 className='w-4 h-4 animate-spin' />
              ) : (
                <XCircle className='w-4 h-4' />
              )}
              Rechazar
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal de recepción para transferencias externas */}
      <Modal
        isOpen={receptionModal.open}
        onClose={() =>
          setReceptionModal({
            open: false,
            type: null,
            id: null,
            title: "",
            detail: null,
            quantities: {},
          })
        }
        title='Validar recepción de transferencia'
        size='lg'
      >
        <div className='space-y-4'>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Captura la cantidad recibida por artículo. La aprobación impactará
            inventario con estos valores.
          </p>

          <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-700/50'>
                <tr>
                  <th className='text-left px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                    Producto
                  </th>
                  <th className='text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                    Enviada
                  </th>
                  <th className='text-right px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                    Recibida
                  </th>
                  <th className='text-center px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400'>
                    Unidad
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                {(receptionModal.detail?.lines || []).map((line) => {
                  const requested = Number(
                    line.quantityRequested ??
                      line.quantity_requested ??
                      line.quantity ??
                      0,
                  );
                  return (
                    <tr
                      key={line.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/40'
                    >
                      <td className='px-3 py-2'>
                        <p className='font-medium text-gray-900 dark:text-white'>
                          {line.product}
                        </p>
                        {line.sku && (
                          <p className='text-xs text-gray-400'>{line.sku}</p>
                        )}
                      </td>
                      <td className='text-right px-3 py-2 font-medium text-gray-700 dark:text-gray-200'>
                        {requested}
                      </td>
                      <td className='px-3 py-2'>
                        <input
                          type='text'
                          inputMode='decimal'
                          value={receptionModal.quantities[line.id] ?? ""}
                          onChange={(e) =>
                            handleReceptionQuantityChange(
                              line.id,
                              e.target.value,
                            )
                          }
                          className='w-28 ml-auto block text-right border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                          placeholder='0'
                        />
                      </td>
                      <td className='text-center px-3 py-2 text-gray-500 dark:text-gray-400'>
                        {line.unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className='flex justify-end gap-3'>
            <button
              onClick={() =>
                setReceptionModal({
                  open: false,
                  type: null,
                  id: null,
                  title: "",
                  detail: null,
                  quantities: {},
                })
              }
              className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
            >
              Cancelar
            </button>
            <button
              onClick={handleApproveWithReception}
              disabled={
                actionLoading?.action === "approve" &&
                actionLoading?.id === receptionModal.id
              }
              className='px-4 py-2 text-sm text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2'
            >
              {actionLoading?.action === "approve" &&
              actionLoading?.id === receptionModal.id ? (
                <Loader2 className='w-4 h-4 animate-spin' />
              ) : (
                <CheckCircle2 className='w-4 h-4' />
              )}
              Aprobar recepción
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

/**
 * Vista de Perfil del Usuario
 * Permite ver/editar información personal, solicitar vacaciones y ver notificaciones
 */
const ProfileView = () => {
  const navigate = useNavigate();
  const alert = useAlert();
  const { confirmDelete, confirm: confirmAction } = useConfirm();
  const fileInputRef = useRef(null);

  const {
    profile,
    loading,
    loadProfile,
    updateProfile,
    changePassword,
    requestVacation,
    cancelVacationRequest,
  } = useProfile();

  const {
    summary: approvalSummary,
    pendingItems,
    history: approvalHistory,
    loading: approvalsLoading,
    detailsLoading,
    historyLoading,
    actionLoading,
    loadDetails: loadApprovalDetails,
    loadHistory: loadApprovalHistory,
    getItemDetail,
    approveItem,
    rejectItem,
    refresh: refreshApprovals,
  } = usePendingApprovals();

  // Leer tab desde URL params
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "info";

  // Estado de pestañas
  const [activeTab, setActiveTab] = useState(initialTab);

  // Estado de edición
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });
  const [newPhoto, setNewPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // Estado de cambio de contraseña
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    password: "",
    passwordConfirmation: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Estado de solicitud de vacaciones
  const [vacationForm, setVacationForm] = useState({
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [requestingVacation, setRequestingVacation] = useState(false);

  // Cargar perfil al montar
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Escuchar eventos de vacaciones del empleado (bidireccional con RH)
  const employeeId = profile?.employee?.id;
  usePrivateChannel(employeeId ? `employee.${employeeId}.vacations` : null, {
    "vacation-request.updated": (event) => {
      console.log("📬 Evento de vacaciones recibido en perfil:", event);
      // Recargar perfil cuando cambia el estado de una solicitud
      loadProfile();

      const messages = {
        approved: "¡Tus vacaciones han sido aprobadas!",
        rejected: "Tu solicitud de vacaciones fue rechazada",
        cancelled: "La solicitud de vacaciones fue cancelada",
      };

      if (event.action && messages[event.action]) {
        if (event.action === "approved") {
          alert.success(messages[event.action]);
        } else if (event.action === "rejected") {
          alert.warning(messages[event.action]);
        } else {
          alert.info(messages[event.action]);
        }
      }
    },
  });

  // Inicializar form cuando se carga el perfil
  useEffect(() => {
    if (profile?.user) {
      setFormData({
        name: profile.user.name || "",
        phone: profile.user.phone || "",
      });
    }
  }, [profile]);

  // Manejar selección de foto
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Guardar cambios de perfil
  const handleSaveProfile = async () => {
    try {
      const data = new FormData();
      data.append("name", formData.name);
      if (formData.phone) data.append("phone", formData.phone);
      if (newPhoto) data.append("photo", newPhoto);

      await updateProfile(data);
      alert.success("Perfil actualizado correctamente");
      setNewPhoto(null);
    } catch (error) {
      alert.error("Error al actualizar el perfil");
    }
  };

  // Cambiar contraseña
  const handleChangePassword = async () => {
    if (passwordForm.password !== passwordForm.passwordConfirmation) {
      alert.error("Las contraseñas no coinciden");
      return;
    }

    if (passwordForm.password.length < 8) {
      alert.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setChangingPassword(true);
    try {
      await changePassword(passwordForm);
      setPasswordForm({
        currentPassword: "",
        password: "",
        passwordConfirmation: "",
      });
    } catch (err) {
      // Error manejado en hook
    } finally {
      setChangingPassword(false);
    }
  };

  // Solicitar vacaciones
  const handleRequestVacation = async () => {
    if (!vacationForm.startDate || !vacationForm.endDate) {
      alert.error("Debes seleccionar las fechas de inicio y fin");
      return;
    }

    setRequestingVacation(true);
    try {
      await requestVacation(vacationForm);
      setVacationForm({
        startDate: "",
        endDate: "",
        reason: "",
      });
    } catch (err) {
      // Error manejado en hook
    } finally {
      setRequestingVacation(false);
    }
  };

  // Cancelar solicitud
  const handleCancelRequest = async (requestId) => {
    const confirmed = await confirmDelete(
      "¿Estás seguro de cancelar esta solicitud de vacaciones?",
      "Cancelar Solicitud",
    );
    if (confirmed) {
      await cancelVacationRequest(requestId);
      alert.success("Solicitud cancelada correctamente");
    }
  };

  // Calcular días entre fechas (excluyendo fines de semana)
  const calculateBusinessDays = (start, end) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    let days = 0;
    const current = new Date(startDate);
    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) days++;
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  if (loading && !profile) {
    return <LoadingScreen message='Cargando perfil...' />;
  }

  const userInfo = profile?.user;
  const employeeInfo = profile?.employee;
  const vacationInfo = profile?.vacation;

  // Obtener foto a mostrar
  const displayPhoto = photoPreview || userInfo?.photo || employeeInfo?.photo;

  const tabs = [
    { id: "info", label: "Información", icon: User },
    ...(approvalSummary.canApprove
      ? [
          {
            id: "approvals",
            label: "Pendientes",
            icon: ClipboardCheck,
            badge: approvalSummary.totalPending,
          },
        ]
      : []),
    {
      id: "vacation",
      label: "Vacaciones",
      icon: Palmtree,
      badge: vacationInfo?.pendingCount,
    },
    { id: "security", label: "Seguridad", icon: Lock },
  ];

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Header */}
      <div className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm'>
        <div className='max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex items-center gap-4'>
            <button
              onClick={() => navigate(-1)}
              className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
            >
              <ChevronLeft className='w-5 h-5 text-gray-600 dark:text-gray-400' />
            </button>
            <div>
              <h1 className='text-xl sm:text-2xl font-bold text-gray-900 dark:text-white'>
                Mi Perfil
              </h1>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Gestiona tu información personal y preferencias
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className='max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
        {/* Tarjeta de perfil principal */}
        <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6'>
          <div className='bg-linear-to-r from-blue-600 to-blue-700 h-32 relative'>
            {employeeInfo?.enterprise && (
              <div className='absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1.5 text-white text-sm flex items-center gap-2'>
                <Building2 className='w-4 h-4' />
                {employeeInfo.enterprise.name}
              </div>
            )}
          </div>

          <div className='px-6 pb-6'>
            <div className='flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-16'>
              {/* Foto de perfil */}
              <div className='relative'>
                <div className='w-32 h-32 rounded-full border-4 border-white bg-gray-200 overflow-hidden shadow-lg'>
                  {displayPhoto ? (
                    <img
                      src={displayPhoto}
                      alt={userInfo?.name}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-full h-full flex items-center justify-center bg-blue-100'>
                      <User className='w-16 h-16 text-blue-400' />
                    </div>
                  )}
                </div>
                {editing && (
                  <>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className='absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors'
                    >
                      <Camera className='w-5 h-5' />
                    </button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='image/*'
                      onChange={handlePhotoSelect}
                      className='hidden'
                    />
                  </>
                )}
              </div>

              {/* Información básica */}
              <div className='flex-1 text-center sm:text-left'>
                {editing ? (
                  <input
                    type='text'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className='text-2xl font-bold text-gray-900 dark:text-white border-b-2 border-blue-500 bg-transparent focus:outline-none w-full sm:w-auto'
                  />
                ) : (
                  <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                    {userInfo?.name || "Usuario"}
                  </h2>
                )}
                <p className='text-gray-500 dark:text-gray-400 flex items-center justify-center sm:justify-start gap-2 mt-1'>
                  <Mail className='w-4 h-4' />
                  {userInfo?.email}
                </p>
                {employeeInfo && (
                  <div className='flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2'>
                    <Badge variant='primary'>
                      <Briefcase className='w-3 h-3 mr-1' />
                      {employeeInfo.position?.name || "Sin puesto"}
                    </Badge>
                    <Badge variant='secondary'>
                      {employeeInfo.department?.name || "Sin departamento"}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Botón editar/guardar */}
              <div className='flex gap-2'>
                {editing ? (
                  <>
                    <Button
                      variant='ghost'
                      onClick={() => {
                        setEditing(false);
                        setNewPhoto(null);
                        setPhotoPreview(null);
                        setFormData({
                          name: userInfo?.name || "",
                          phone: userInfo?.phone || "",
                        });
                      }}
                    >
                      <X className='w-4 h-4 mr-1' />
                      Cancelar
                    </Button>
                    <Button onClick={handleSaveProfile} disabled={loading}>
                      {loading ? (
                        <Loader2 className='w-4 h-4 mr-1 animate-spin' />
                      ) : (
                        <Save className='w-4 h-4 mr-1' />
                      )}
                      Guardar
                    </Button>
                  </>
                ) : (
                  <Button variant='secondary' onClick={() => setEditing(true)}>
                    Editar Perfil
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <div className='border-b border-gray-200 dark:border-gray-700'>
            <nav className='flex -mb-px'>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300 hover:border-gray-300 dark:border-gray-600"
                  }`}
                >
                  <tab.icon className='w-4 h-4' />
                  {tab.label}
                  {tab.badge > 0 && (
                    <span className='ml-1 px-2 py-0.5 text-xs bg-orange-100 text-orange-600 rounded-full'>
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className='p-6'>
            {/* Tab: Información */}
            {activeTab === "info" && (
              <div className='space-y-6'>
                {/* Información del usuario */}
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                    Información de Usuario
                  </h3>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                      <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        Correo electrónico
                      </label>
                      <p className='text-gray-900 dark:text-white font-medium flex items-center gap-2 mt-1'>
                        <Mail className='w-4 h-4 text-gray-400' />
                        {userInfo?.email}
                      </p>
                    </div>
                    <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                      <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        Teléfono
                      </label>
                      {editing ? (
                        <input
                          type='tel'
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder='Sin teléfono'
                          className='w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                      ) : (
                        <p className='text-gray-900 dark:text-white font-medium flex items-center gap-2 mt-1'>
                          <Phone className='w-4 h-4 text-gray-400' />
                          {userInfo?.phone || "No especificado"}
                        </p>
                      )}
                    </div>
                    <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                      <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        Rol
                      </label>
                      <p className='text-gray-900 dark:text-white font-medium mt-1'>
                        {userInfo?.role === "admin"
                          ? "Administrador"
                          : "Usuario"}
                      </p>
                    </div>
                    <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                      <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                        Miembro desde
                      </label>
                      <p className='text-gray-900 dark:text-white font-medium flex items-center gap-2 mt-1'>
                        <Calendar className='w-4 h-4 text-gray-400' />
                        {userInfo?.createdAt
                          ? new Date(userInfo.createdAt).toLocaleDateString(
                              "es-MX",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              },
                            )
                          : "Desconocido"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Información del empleado */}
                {employeeInfo && (
                  <div>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                      Información Laboral
                    </h3>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                        <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                          Número de empleado
                        </label>
                        <p className='text-gray-900 dark:text-white font-medium mt-1'>
                          {employeeInfo.employeeNumber}
                        </p>
                      </div>
                      <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                        <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                          Fecha de ingreso
                        </label>
                        <p className='text-gray-900 dark:text-white font-medium flex items-center gap-2 mt-1'>
                          <Calendar className='w-4 h-4 text-gray-400' />
                          {employeeInfo.hireDate
                            ? new Date(
                                employeeInfo.hireDate + "T00:00:00",
                              ).toLocaleDateString("es-MX")
                            : "No especificado"}
                        </p>
                      </div>
                      <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                        <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                          Tipo de contrato
                        </label>
                        <p className='text-gray-900 dark:text-white font-medium mt-1'>
                          {employeeInfo.contractType === "permanent"
                            ? "Indefinido"
                            : employeeInfo.contractType === "temporary"
                              ? "Temporal"
                              : employeeInfo.contractType || "No especificado"}
                        </p>
                      </div>
                      <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                        <label className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                          Horario
                        </label>
                        <p className='text-gray-900 dark:text-white font-medium flex items-center gap-2 mt-1'>
                          <Clock className='w-4 h-4 text-gray-400' />
                          {employeeInfo.workSchedule?.name || "No asignado"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!employeeInfo && (
                  <div className='text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                    <AlertCircle className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                    <p className='text-gray-600 dark:text-gray-400'>
                      No tienes un perfil de empleado vinculado.
                    </p>
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                      Contacta a tu administrador si crees que esto es un error.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Pendientes por Aprobar */}
            {activeTab === "approvals" && (
              <PendingApprovalsTab
                summary={approvalSummary}
                pendingItems={pendingItems}
                history={approvalHistory}
                loading={approvalsLoading}
                detailsLoading={detailsLoading}
                historyLoading={historyLoading}
                actionLoading={actionLoading}
                onLoadDetails={loadApprovalDetails}
                onLoadHistory={loadApprovalHistory}
                onApprove={approveItem}
                onReject={rejectItem}
                onGetDetail={getItemDetail}
                onRefresh={refreshApprovals}
                alert={alert}
                confirmAction={confirmAction}
              />
            )}

            {/* Tab: Vacaciones */}
            {activeTab === "vacation" && (
              <div className='space-y-6'>
                {employeeInfo ? (
                  <>
                    {/* Info de antigüedad */}
                    {vacationInfo?.balance && (
                      <div className='bg-linear-to-r from-indigo-500 to-purple-600 rounded-xl p-5 text-white'>
                        <div className='flex items-center justify-between flex-wrap gap-4'>
                          <div>
                            <p className='text-indigo-100 text-sm'>
                              Antigüedad
                            </p>
                            <p className='text-2xl font-bold'>
                              {vacationInfo.balance.seniority ||
                                `${vacationInfo.balance.yearsOfService || 0} año(s)`}
                            </p>
                          </div>
                          <div className='text-right'>
                            <p className='text-indigo-100 text-sm'>
                              Fecha de ingreso
                            </p>
                            <p className='font-semibold'>
                              {vacationInfo.balance.hireDate
                                ? new Date(
                                    vacationInfo.balance.hireDate + "T00:00:00",
                                  ).toLocaleDateString("es-MX", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "No registrada"}
                            </p>
                          </div>
                          {vacationInfo.balance.nextAnniversary && (
                            <div className='text-right'>
                              <p className='text-indigo-100 text-sm'>
                                Próximo aniversario
                              </p>
                              <p className='font-semibold'>
                                {new Date(
                                  vacationInfo.balance.nextAnniversary +
                                    "T00:00:00",
                                ).toLocaleDateString("es-MX", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Balance de vacaciones */}
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                        Balance de Vacaciones {new Date().getFullYear()}
                      </h3>
                      {vacationInfo?.balance ? (
                        <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                          <div className='p-4 bg-blue-50 rounded-xl text-center'>
                            <p className='text-3xl font-bold text-blue-600'>
                              {vacationInfo.balance.accumulatedDays || 0}
                            </p>
                            <p className='text-sm text-blue-700'>
                              Días totales (LFT)
                            </p>
                          </div>
                          <div
                            className={`p-4 rounded-xl text-center ${
                              (vacationInfo.balance.availableDays || 0) < 0
                                ? "bg-red-50"
                                : "bg-green-50"
                            }`}
                          >
                            <p
                              className={`text-3xl font-bold ${
                                (vacationInfo.balance.availableDays || 0) < 0
                                  ? "text-red-600"
                                  : "text-green-600"
                              }`}
                            >
                              {vacationInfo.balance.availableDays || 0}
                            </p>
                            <p
                              className={`text-sm ${
                                (vacationInfo.balance.availableDays || 0) < 0
                                  ? "text-red-700"
                                  : "text-green-700"
                              }`}
                            >
                              Disponibles
                            </p>
                          </div>
                          <div className='p-4 bg-orange-50 rounded-xl text-center'>
                            <p className='text-3xl font-bold text-orange-600'>
                              {vacationInfo.balance.pendingDays || 0}
                            </p>
                            <p className='text-sm text-orange-700'>
                              Pendientes
                            </p>
                          </div>
                          <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-center'>
                            <p className='text-3xl font-bold text-gray-600 dark:text-gray-400'>
                              {vacationInfo.balance.usedDays || 0}
                            </p>
                            <p className='text-sm text-gray-700 dark:text-gray-300'>
                              Utilizados
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className='text-center py-6 bg-yellow-50 rounded-lg'>
                          <AlertCircle className='w-8 h-8 text-yellow-500 mx-auto mb-2' />
                          <p className='text-yellow-700'>
                            No tienes un balance de vacaciones configurado para
                            este año.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Formulario de solicitud */}
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                        Solicitar Vacaciones
                      </h3>

                      {/* Fechas bloqueadas */}
                      {vacationInfo?.blockedDates?.length > 0 && (
                        <div className='mb-4 p-4 bg-amber-50 border border-amber-200 dark:border-gray-700 rounded-lg'>
                          <div className='flex items-start gap-2'>
                            <AlertCircle className='w-5 h-5 text-amber-600 shrink-0 mt-0.5' />
                            <div>
                              <p className='font-medium text-amber-800'>
                                Fechas no disponibles:
                              </p>
                              <ul className='mt-2 space-y-1'>
                                {vacationInfo.blockedDates.map((block, idx) => (
                                  <li
                                    key={idx}
                                    className='text-sm text-amber-700 flex items-center gap-2'
                                  >
                                    <span
                                      className={`inline-block w-2 h-2 rounded-full ${
                                        block.status === "approved"
                                          ? "bg-green-500"
                                          : "bg-yellow-500"
                                      }`}
                                    ></span>
                                    {new Date(
                                      block.startDate + "T00:00:00",
                                    ).toLocaleDateString("es-MX", {
                                      day: "numeric",
                                      month: "short",
                                    })}
                                    {" - "}
                                    {new Date(
                                      block.endDate + "T00:00:00",
                                    ).toLocaleDateString("es-MX", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                    <span
                                      className={`text-xs px-2 py-0.5 rounded-full ${
                                        block.status === "approved"
                                          ? "bg-green-100 text-green-700"
                                          : "bg-yellow-100 text-yellow-700"
                                      }`}
                                    >
                                      {block.status === "approved"
                                        ? "Aprobadas"
                                        : "Pendiente"}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className='bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                          <div>
                            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                              Fecha de inicio
                            </label>
                            <input
                              type='date'
                              value={vacationForm.startDate}
                              onChange={(e) =>
                                setVacationForm({
                                  ...vacationForm,
                                  startDate: e.target.value,
                                })
                              }
                              min={new Date().toISOString().split("T")[0]}
                              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                            />
                          </div>
                          <div>
                            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                              Fecha de fin
                            </label>
                            <input
                              type='date'
                              value={vacationForm.endDate}
                              onChange={(e) =>
                                setVacationForm({
                                  ...vacationForm,
                                  endDate: e.target.value,
                                })
                              }
                              min={
                                vacationForm.startDate ||
                                new Date().toISOString().split("T")[0]
                              }
                              className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                            />
                          </div>
                        </div>

                        {vacationForm.startDate && vacationForm.endDate && (
                          <div className='mb-4 p-3 bg-blue-100 rounded-lg flex items-center gap-2'>
                            <CalendarDays className='w-5 h-5 text-blue-600' />
                            <span className='text-blue-700 font-medium'>
                              {calculateBusinessDays(
                                vacationForm.startDate,
                                vacationForm.endDate,
                              )}{" "}
                              días hábiles
                            </span>
                          </div>
                        )}

                        <div className='mb-4'>
                          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                            Motivo (opcional)
                          </label>
                          <textarea
                            value={vacationForm.reason}
                            onChange={(e) =>
                              setVacationForm({
                                ...vacationForm,
                                reason: e.target.value,
                              })
                            }
                            rows={3}
                            placeholder='Describe el motivo de tus vacaciones...'
                            className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none'
                          />
                        </div>

                        <Button
                          onClick={handleRequestVacation}
                          disabled={
                            requestingVacation ||
                            !vacationForm.startDate ||
                            !vacationForm.endDate
                          }
                          className='w-full sm:w-auto'
                        >
                          {requestingVacation ? (
                            <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                          ) : (
                            <Send className='w-4 h-4 mr-2' />
                          )}
                          Enviar Solicitud
                        </Button>
                      </div>
                    </div>

                    {/* Historial de solicitudes */}
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                        Mis Solicitudes
                      </h3>
                      {vacationInfo?.requests?.length > 0 ? (
                        <div className='space-y-3'>
                          {vacationInfo.requests.map((request) => (
                            <div
                              key={request.id}
                              className='flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-sm transition-shadow'
                            >
                              <div className='flex items-center gap-4'>
                                <div
                                  className={`p-2 rounded-lg ${
                                    request.status === "approved"
                                      ? "bg-green-100"
                                      : request.status === "pending"
                                        ? "bg-orange-100"
                                        : request.status === "rejected"
                                          ? "bg-red-100"
                                          : "bg-gray-100 dark:bg-gray-700"
                                  }`}
                                >
                                  {request.status === "approved" ? (
                                    <CalendarCheck className='w-5 h-5 text-green-600' />
                                  ) : request.status === "pending" ? (
                                    <Clock className='w-5 h-5 text-orange-600' />
                                  ) : (
                                    <X className='w-5 h-5 text-red-600' />
                                  )}
                                </div>
                                <div>
                                  <p className='font-medium text-gray-900 dark:text-white'>
                                    {new Date(
                                      request.startDate,
                                    ).toLocaleDateString("es-MX")}{" "}
                                    -{" "}
                                    {new Date(
                                      request.endDate,
                                    ).toLocaleDateString("es-MX")}
                                  </p>
                                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                                    {request.daysRequested} días •{" "}
                                    <span
                                      className={
                                        request.status === "approved"
                                          ? "text-green-600"
                                          : request.status === "pending"
                                            ? "text-orange-600"
                                            : "text-red-600"
                                      }
                                    >
                                      {request.status === "approved"
                                        ? "Aprobada"
                                        : request.status === "pending"
                                          ? "Pendiente"
                                          : request.status === "rejected"
                                            ? "Rechazada"
                                            : "Cancelada"}
                                    </span>
                                  </p>
                                </div>
                              </div>
                              {request.status === "pending" && (
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() =>
                                    handleCancelRequest(request.id)
                                  }
                                  className='text-red-600 hover:text-red-700 hover:bg-red-50'
                                >
                                  Cancelar
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className='text-center py-8 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                          <FileText className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                          <p className='text-gray-600 dark:text-gray-400'>
                            No tienes solicitudes de vacaciones.
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                    <Palmtree className='w-16 h-16 text-gray-400 mx-auto mb-4' />
                    <p className='text-gray-600 dark:text-gray-400 text-lg'>
                      No puedes solicitar vacaciones sin un perfil de empleado
                      vinculado.
                    </p>
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-2'>
                      Contacta a tu administrador para vincular tu cuenta.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Seguridad */}
            {activeTab === "security" && (
              <div className='space-y-6'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                    Cambiar Contraseña
                  </h3>
                  <div className='max-w-md'>
                    <div className='space-y-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                          Contraseña actual
                        </label>
                        <input
                          type='password'
                          value={passwordForm.currentPassword}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              currentPassword: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                          Nueva contraseña
                        </label>
                        <input
                          type='password'
                          value={passwordForm.password}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              password: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                        />
                        <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                          Mínimo 8 caracteres
                        </p>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                          Confirmar nueva contraseña
                        </label>
                        <input
                          type='password'
                          value={passwordForm.passwordConfirmation}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              passwordConfirmation: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                        />
                      </div>
                      <Button
                        onClick={handleChangePassword}
                        disabled={
                          changingPassword ||
                          !passwordForm.currentPassword ||
                          !passwordForm.password ||
                          !passwordForm.passwordConfirmation
                        }
                      >
                        {changingPassword ? (
                          <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                        ) : (
                          <Lock className='w-4 h-4 mr-2' />
                        )}
                        Actualizar Contraseña
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;

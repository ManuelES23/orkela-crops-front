import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Send,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Package,
  ChevronDown,
  ChevronUp,
  Filter,
  Truck,
  AlertTriangle,
  Ban,
  DollarSign,
  Layers,
  X,
} from "lucide-react";
import {
  useEtapas,
  useLotesSimple,
  useRequisicionesCampo,
} from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import RequisicionFormModal from "../../../../../components/splendidfarms/operacion-agricola/RequisicionFormModal";
import GenerarOrdenModal from "../../../../../components/splendidfarms/operacion-agricola/GenerarOrdenModal";

/* ─── helpers ─── */
const formatDate = (d) => {
  if (!d) return "—";
  const dt = new Date(d + (d.includes("T") ? "" : "T00:00:00"));
  return dt.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatMoney = (v) =>
  v != null
    ? `$${Number(v).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`
    : "—";

const STATUS_CONFIG = {
  borrador: {
    label: "Borrador",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    icon: FileText,
  },
  pendiente: {
    label: "Pendiente",
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    icon: Clock,
  },
  aprobada: {
    label: "Aprobada",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    icon: CheckCircle2,
  },
  rechazada: {
    label: "Rechazada",
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    icon: XCircle,
  },
  orden_generada: {
    label: "OC Generada",
    color:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
    icon: Truck,
  },
  completada: {
    label: "Completada",
    color:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    icon: CheckCircle2,
  },
  cancelada: {
    label: "Cancelada",
    color: "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-500",
    icon: Ban,
  },
};

const PRIORIDAD_COLORS = {
  baja: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  media:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  alta: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  urgente: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

/* ═══════════════════════════════
   Vista Detalle Requisición
   ═══════════════════════════════ */
const DetalleRequisicion = ({
  requisicion,
  onClose,
  onEdit,
  onSubmit,
  onApprove,
  onReject,
  onCancel,
  onGenerarOrden,
}) => {
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);
  const st = STATUS_CONFIG[requisicion.status] || STATUS_CONFIG.borrador;
  const StIcon = st.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className='overflow-hidden shadow-lg'>
        {/* Header */}
        <div className='p-5 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-750'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
                <ShoppingCart className='w-5 h-5 text-orange-500' />
                {requisicion.numeroRequisicion}
              </h3>
              <div className='flex items-center gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400'>
                <span>{formatDate(requisicion.fechaSolicitud)}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}
                >
                  <StIcon className='w-3 h-3 inline mr-1' />
                  {st.label}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORIDAD_COLORS[requisicion.prioridad] || ""}`}
                >
                  {requisicion.prioridadLabel}
                </span>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              {/* Acciones */}
              {requisicion.isEditable && (
                <button
                  onClick={() => onEdit(requisicion)}
                  className='p-2 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg'
                  title='Editar'
                >
                  <Pencil className='w-4 h-4' />
                </button>
              )}
              {requisicion.status === "borrador" && (
                <button
                  onClick={() => onSubmit(requisicion.id)}
                  className='px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1'
                >
                  <Send className='w-3.5 h-3.5' /> Enviar
                </button>
              )}
              {requisicion.status === "pendiente" && (
                <>
                  <button
                    onClick={() => onApprove(requisicion.id)}
                    className='px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1'
                  >
                    <CheckCircle2 className='w-3.5 h-3.5' /> Aprobar
                  </button>
                  <button
                    onClick={() => setShowRejectInput(true)}
                    className='px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-1'
                  >
                    <XCircle className='w-3.5 h-3.5' /> Rechazar
                  </button>
                </>
              )}
              {requisicion.status === "aprobada" && (
                <button
                  onClick={() => onGenerarOrden(requisicion)}
                  className='px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-1'
                >
                  <Truck className='w-3.5 h-3.5' /> Generar OC
                </button>
              )}
              {!["completada", "cancelada"].includes(requisicion.status) && (
                <button
                  onClick={() => onCancel(requisicion.id)}
                  className='p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
                  title='Cancelar'
                >
                  <Ban className='w-4 h-4' />
                </button>
              )}
              <button
                onClick={onClose}
                className='p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
              >
                <X className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>

        {/* Reject input */}
        {showRejectInput && (
          <div className='p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 flex items-center gap-3'>
            <input
              type='text'
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder='Motivo del rechazo...'
              className='flex-1 px-3 py-2 border border-red-300 dark:border-red-700 dark:bg-gray-800 dark:text-white rounded-lg text-sm'
            />
            <button
              onClick={() => {
                onReject(requisicion.id, rejectReason);
                setShowRejectInput(false);
              }}
              disabled={!rejectReason.trim()}
              className='px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium disabled:opacity-50'
            >
              Confirmar
            </button>
            <button
              onClick={() => setShowRejectInput(false)}
              className='p-2 text-gray-500 hover:bg-red-100 rounded-lg'
            >
              <X className='w-4 h-4' />
            </button>
          </div>
        )}

        {/* Info */}
        <div className='p-5 space-y-4'>
          {requisicion.justificacion && (
            <div>
              <span className='text-xs text-gray-500 font-medium uppercase'>
                Justificación
              </span>
              <p className='text-sm text-gray-700 dark:text-gray-300 mt-1'>
                {requisicion.justificacion}
              </p>
            </div>
          )}
          {requisicion.notasRechazo && (
            <div className='p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800'>
              <span className='text-xs text-red-600 font-medium uppercase'>
                Motivo de Rechazo
              </span>
              <p className='text-sm text-red-700 dark:text-red-300 mt-1'>
                {requisicion.notasRechazo}
              </p>
            </div>
          )}

          {/* Solicitante + Aprobador */}
          <div className='flex gap-6 text-sm'>
            <div>
              <span className='text-gray-500'>Solicitante:</span>
              <span className='ml-1 font-medium text-gray-800 dark:text-white'>
                {requisicion.solicitante?.name || "—"}
              </span>
            </div>
            {requisicion.aprobadoPor && (
              <div>
                <span className='text-gray-500'>Aprobado por:</span>
                <span className='ml-1 font-medium text-gray-800 dark:text-white'>
                  {requisicion.aprobadoPor.name}
                </span>
              </div>
            )}
            {requisicion.purchaseOrder && (
              <div>
                <span className='text-gray-500'>OC:</span>
                <span className='ml-1 font-medium text-indigo-600'>
                  {requisicion.purchaseOrder.orderNumber}
                </span>
              </div>
            )}
          </div>

          {/* Detalles */}
          <div>
            <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-2'>
              <Package className='w-4 h-4 text-orange-500' />
              Productos ({requisicion.detalles?.length || 0})
            </h4>
            <div className='space-y-2'>
              {(requisicion.detalles || []).map((d, idx) => (
                <div
                  key={idx}
                  className='p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg'
                >
                  <div className='flex items-center justify-between'>
                    <span className='text-sm font-medium text-gray-800 dark:text-white'>
                      {d.nombreProducto || d.product?.name || "Producto"}
                    </span>
                    <span className='text-sm font-bold text-green-600'>
                      {formatMoney(d.subtotalEstimado)}
                    </span>
                  </div>
                  <div className='flex items-center gap-3 mt-1 text-xs text-gray-500'>
                    <span>
                      {d.cantidad} {d.unit?.abbreviation || ""}
                    </span>
                    {d.precioEstimado && (
                      <span>@ {formatMoney(d.precioEstimado)}</span>
                    )}
                    {(d.etapa || d.lote) && (
                      <span className='text-orange-500'>
                        <Layers className='w-3 h-3 inline mr-0.5' />
                        {d.etapa?.lote?.nombre || d.lote?.nombre || ""}{" "}
                        {d.etapa ? `— ${d.etapa.nombre}` : ""}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {/* Total */}
            <div className='flex justify-end mt-3 pt-3 border-t border-gray-200 dark:border-gray-700'>
              <span className='text-sm text-gray-500'>Total Estimado:</span>
              <span className='ml-2 text-lg font-bold text-green-600'>
                {formatMoney(requisicion.totalEstimado)}
              </span>
            </div>
          </div>

          {requisicion.observaciones && (
            <div>
              <span className='text-xs text-gray-500 font-medium uppercase'>
                Observaciones
              </span>
              <p className='text-sm text-gray-700 dark:text-gray-300 mt-1'>
                {requisicion.observaciones}
              </p>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

/* ═══════════════════════════════
   VISTA PRINCIPAL REQUISICIONES
   ═══════════════════════════════ */
export function RequisicionesView() {
  const { temporadaActiva } = useTemporadaOA();
  const alert = useAlert();
  const { confirmDelete, confirmAction } = useConfirm();
  const { submodule } = useWorkspace();
  const { etapas } = useEtapas();
  const { lotes } = useLotesSimple();
  const {
    requisiciones,
    loading,
    fetchRequisiciones,
    createRequisicion,
    updateRequisicion,
    deleteRequisicion,
    submitRequisicion,
    approveRequisicion,
    rejectRequisicion,
    cancelRequisicion,
    generarOrden,
    fetchSuppliers,
  } = useRequisicionesCampo();

  // State
  const [filterStatus, setFilterStatus] = useState("");
  const [selected, setSelected] = useState(null); // requisicion detalle
  const [showForm, setShowForm] = useState(false);
  const [editReq, setEditReq] = useState(null);
  const [showOrdenModal, setShowOrdenModal] = useState(false);
  const [ordenRequisicion, setOrdenRequisicion] = useState(null);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);

  // Fetch on temporada change
  useEffect(() => {
    if (temporadaActiva?.id) {
      fetchRequisiciones({ status: filterStatus || undefined });
    }
  }, [temporadaActiva?.id, filterStatus]);

  // filter counts
  const statusCounts = useMemo(() => {
    const counts = {};
    (requisiciones || []).forEach((r) => {
      counts[r.status] = (counts[r.status] || 0) + 1;
    });
    return counts;
  }, [requisiciones]);

  // Handlers
  const handleSave = async (payload, id) => {
    try {
      if (id) {
        await updateRequisicion(id, payload);
        alert.success("Requisición actualizada");
      } else {
        await createRequisicion(payload);
        alert.success("Requisición creada");
      }
      fetchRequisiciones({ status: filterStatus || undefined });
    } catch (err) {
      alert.error(err.message || "Error al guardar");
      throw err;
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirmDelete("¿Eliminar esta requisición en borrador?");
    if (!ok) return;
    try {
      await deleteRequisicion(id);
      alert.success("Requisición eliminada");
      setSelected(null);
      fetchRequisiciones({ status: filterStatus || undefined });
    } catch (err) {
      alert.error(err.message || "Error al eliminar");
    }
  };

  const handleSubmit = async (id) => {
    const ok = await confirmAction({
      title: "Enviar Requisición",
      message:
        "¿Enviar esta requisición para aprobación? Ya no se podrá editar.",
      confirmText: "Sí, enviar",
    });
    if (!ok) return;
    try {
      await submitRequisicion(id);
      alert.success("Requisición enviada a aprobación");
      fetchRequisiciones({ status: filterStatus || undefined });
      setSelected(null);
    } catch (err) {
      alert.error(err.message || "Error al enviar");
    }
  };

  const handleApprove = async (id) => {
    const ok = await confirmAction({
      title: "Aprobar Requisición",
      message: "¿Aprobar esta requisición de campo?",
      confirmText: "Sí, aprobar",
    });
    if (!ok) return;
    try {
      await approveRequisicion(id);
      alert.success("Requisición aprobada");
      fetchRequisiciones({ status: filterStatus || undefined });
      setSelected(null);
    } catch (err) {
      alert.error(err.message || "Error al aprobar");
    }
  };

  const handleReject = async (id, reason) => {
    try {
      await rejectRequisicion(id, reason);
      alert.success("Requisición rechazada");
      fetchRequisiciones({ status: filterStatus || undefined });
      setSelected(null);
    } catch (err) {
      alert.error(err.message || "Error al rechazar");
    }
  };

  const handleCancel = async (id) => {
    const ok = await confirmAction({
      title: "Cancelar Requisición",
      message: "¿Cancelar esta requisición? Esta acción no se puede deshacer.",
      confirmText: "Sí, cancelar",
    });
    if (!ok) return;
    try {
      await cancelRequisicion(id);
      alert.success("Requisición cancelada");
      fetchRequisiciones({ status: filterStatus || undefined });
      setSelected(null);
    } catch (err) {
      alert.error(err.message || "Error al cancelar");
    }
  };

  const handleGenerarOrden = (req) => {
    setOrdenRequisicion(req);
    setLoadingSuppliers(true);
    fetchSuppliers()
      .then((data) => setSuppliers(data || []))
      .catch(() => setSuppliers([]))
      .finally(() => setLoadingSuppliers(false));
    setShowOrdenModal(true);
  };

  const handleDoGenerarOrden = async (id, payload) => {
    try {
      await generarOrden(id, payload);
      alert.success("Orden de compra generada exitosamente");
      fetchRequisiciones({ status: filterStatus || undefined });
      setSelected(null);
    } catch (err) {
      alert.error(err.message || "Error al generar orden de compra");
      throw err;
    }
  };

  if (loading && (!requisiciones || requisiciones.length === 0)) {
    return <LoadingScreen message='Cargando requisiciones...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl shadow-lg shadow-orange-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ShoppingCart"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Requisiciones"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Solicitudes de insumos y órdenes de compra
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditReq(null);
            setShowForm(true);
          }}
          className='flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white rounded-xl font-medium shadow-lg shadow-orange-600/20 transition-all hover:shadow-xl hover:shadow-orange-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Requisición
        </button>
      </div>

      {/* Filtros de estado */}
      <Card className='p-4'>
        <div className='flex flex-wrap gap-2'>
          <button
            onClick={() => setFilterStatus("")}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
              !filterStatus
                ? "bg-orange-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            Todos {requisiciones?.length ? `(${requisiciones.length})` : ""}
          </button>
          {Object.entries(STATUS_CONFIG).map(([key, conf]) => {
            const count = statusCounts[key] || 0;
            if (count === 0 && filterStatus !== key) return null;
            return (
              <button
                key={key}
                onClick={() => setFilterStatus(filterStatus === key ? "" : key)}
                className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors flex items-center gap-1 ${
                  filterStatus === key
                    ? `${conf.color} ring-2 ring-offset-1`
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
                }`}
              >
                <conf.icon className='w-3.5 h-3.5' />
                {conf.label} ({count})
              </button>
            );
          })}
        </div>{" "}
      </Card>
      {/* Detalle seleccionado */}
      {selected && (
        <DetalleRequisicion
          requisicion={selected}
          onClose={() => setSelected(null)}
          onEdit={(r) => {
            setEditReq(r);
            setShowForm(true);
          }}
          onSubmit={handleSubmit}
          onApprove={handleApprove}
          onReject={handleReject}
          onCancel={handleCancel}
          onGenerarOrden={handleGenerarOrden}
        />
      )}

      {/* Listado */}
      {(!requisiciones || requisiciones.length === 0) && !loading ? (
        <Card className='p-12 text-center'>
          <ShoppingCart className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            No hay requisiciones
          </p>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
            Crea una nueva requisición para solicitar insumos de campo.
          </p>
          <button
            onClick={() => {
              setEditReq(null);
              setShowForm(true);
            }}
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-medium transition-colors'
          >
            <Plus className='w-4 h-4' />
            Crear primera requisición
          </button>
        </Card>
      ) : (
        <div className='space-y-3'>
          <AnimatePresence>
            {(requisiciones || []).map((req) => {
              const st = STATUS_CONFIG[req.status] || STATUS_CONFIG.borrador;
              const StIcon = st.icon;
              const isSelected = selected?.id === req.id;
              return (
                <motion.div
                  key={req.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <Card
                    onClick={() => setSelected(isSelected ? null : req)}
                    className={`p-4 cursor-pointer transition-all hover:shadow-lg group ${
                      isSelected
                        ? "ring-2 ring-orange-400/50 border-orange-400 bg-orange-50/50 dark:bg-orange-900/10"
                        : "hover:border-orange-300 dark:hover:border-orange-700"
                    }`}
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3 min-w-0'>
                        <div className={`p-2.5 rounded-lg ${st.color}`}>
                          <StIcon className='w-4 h-4' />
                        </div>
                        <div className='min-w-0'>
                          <div className='flex items-center gap-2 flex-wrap'>
                            <span className='text-sm font-bold text-gray-800 dark:text-white'>
                              {req.numeroRequisicion}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}
                            >
                              {st.label}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORIDAD_COLORS[req.prioridad] || ""}`}
                            >
                              {req.prioridadLabel}
                            </span>
                          </div>
                          <div className='flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1'>
                            <span>{formatDate(req.fechaSolicitud)}</span>
                            <span>
                              {req.detallesCount || req.detalles?.length || 0}{" "}
                              productos
                            </span>
                            {req.solicitante && (
                              <span>por {req.solicitante.name}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className='flex items-center gap-3 shrink-0'>
                        <span className='text-sm font-bold text-green-600'>
                          {formatMoney(req.totalEstimado)}
                        </span>
                        {/* Quick actions */}
                        <div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                          {req.isEditable && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditReq(req);
                                setShowForm(true);
                              }}
                              className='p-1.5 text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-lg'
                              title='Editar'
                            >
                              <Pencil className='w-3.5 h-3.5' />
                            </button>
                          )}
                          {req.status === "borrador" && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSubmit(req.id);
                                }}
                                className='p-1.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg'
                                title='Enviar'
                              >
                                <Send className='w-3.5 h-3.5' />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(req.id);
                                }}
                                className='p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg'
                                title='Eliminar'
                              >
                                <Trash2 className='w-3.5 h-3.5' />
                              </button>
                            </>
                          )}
                          {req.status === "aprobada" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleGenerarOrden(req);
                              }}
                              className='p-1.5 text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg'
                              title='Generar OC'
                            >
                              <Truck className='w-3.5 h-3.5' />
                            </button>
                          )}
                        </div>
                        {req.purchaseOrder && (
                          <span className='text-xs text-indigo-500 font-medium px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg'>
                            {req.purchaseOrder.orderNumber}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Modals */}
      <RequisicionFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditReq(null);
        }}
        requisicion={editReq}
        onSave={handleSave}
        etapas={etapas}
        lotes={lotes}
      />

      <GenerarOrdenModal
        isOpen={showOrdenModal}
        onClose={() => {
          setShowOrdenModal(false);
          setOrdenRequisicion(null);
        }}
        requisicion={ordenRequisicion}
        suppliers={suppliers}
        loadingSuppliers={loadingSuppliers}
        onGenerar={handleDoGenerarOrden}
      />
    </div>
  );
}

export default RequisicionesView;

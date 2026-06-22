import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import Select from "react-select";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ArrowLeftRight,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  FileDown,
  MapPin,
  X,
} from "lucide-react";
import {
  useInventoryMovements,
  useMovementTypes,
} from "../../../../../hooks/splendidfarms/inventory/operaciones";
import { useProducts } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  Button,
  DynamicIcon,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";

const TransferenciaFormModal = ({
  isOpen,
  onClose,
  movement,
  products,
  movementTypes,
  accessibleEntities,
  ownEntities,
  onSave,
}) => {
  const alert = useAlert();
  const [formData, setFormData] = useState({
    movementTypeId: "",
    sourceEntityType: "warehouse",
    sourceEntityId: "",
    destinationEntityType: "warehouse",
    destinationEntityId: "",
    referenceNumber: "",
    movementDate: new Date().toISOString().split("T")[0],
    description: "",
    details: [],
  });
  const [newDetail, setNewDetail] = useState({
    productId: "",
    quantity: "",
    lotNumber: "",
  });
  const [saving, setSaving] = useState(false);

  const getProductOptionLabel = (product) => {
    const brandName =
      product?.brand?.name || product?.brandName || product?.marca || "";
    return `${product.code} - ${product.name}${brandName ? ` (${brandName})` : ""}`;
  };

  const productOptions = useMemo(
    () =>
      products
        .filter((p) => p.trackInventory)
        .map((product) => ({
          value: String(product.id),
          label: getProductOptionLabel(product),
          raw: product,
        })),
    [products],
  );

  // Obtener tipos de transferencia (memoizado para evitar re-renders infinitos)
  const transferTypes = useMemo(
    () => movementTypes.filter((t) => t.code === "TRANSFERENCIA"),
    [movementTypes],
  );

  useEffect(() => {
    if (movement) {
      setFormData({
        movementTypeId: movement.movementTypeId || "",
        sourceEntityType: movement.sourceEntityType || "warehouse",
        sourceEntityId: movement.sourceEntityId || "",
        destinationEntityType: movement.destinationEntityType || "warehouse",
        destinationEntityId: movement.destinationEntityId || "",
        referenceNumber: movement.referenceNumber || "",
        movementDate:
          movement.movementDate?.split("T")[0] ||
          new Date().toISOString().split("T")[0],
        description: movement.description || "",
        details: movement.details || [],
      });
    } else {
      const defaultType = transferTypes[0];
      setFormData((prev) => ({
        ...prev,
        movementTypeId: defaultType?.id || "",
        sourceEntityType: "warehouse",
        sourceEntityId: "",
        destinationEntityType: "warehouse",
        destinationEntityId: "",
        referenceNumber: "",
        movementDate: new Date().toISOString().split("T")[0],
        description: "",
        details: [],
      }));
    }
  }, [movement, transferTypes]);

  const handleAddDetail = () => {
    const quantity = Number.parseFloat(newDetail.quantity);

    if (!newDetail.productId || Number.isNaN(quantity) || quantity <= 0) return;

    const product = products.find((p) => p.id == newDetail.productId);
    setFormData({
      ...formData,
      details: [
        ...formData.details,
        {
          ...newDetail,
          quantity,
          productName: product?.name,
          productCode: product?.code,
        },
      ],
    });
    setNewDetail({
      productId: "",
      quantity: "",
      lotNumber: "",
    });
  };

  const handleRemoveDetail = (index) => {
    setFormData({
      ...formData,
      details: formData.details.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.details.length === 0) {
      alert.error("Debe agregar al menos un artículo");
      return;
    }
    if (!formData.sourceEntityId || !formData.destinationEntityId) {
      alert.error("Debe seleccionar origen y destino");
      return;
    }
    if (formData.sourceEntityId === formData.destinationEntityId) {
      alert.error("El origen y destino deben ser diferentes");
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
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Encabezado */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-purple-50 to-purple-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {movement ? "Editar Transferencia" : "Nueva Transferencia"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Contenido con scroll */}
        <div className='overflow-y-auto flex-1 p-6'>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Encabezado */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Tipo *
                </label>
                <select
                  value={formData.movementTypeId}
                  onChange={(e) =>
                    setFormData({ ...formData, movementTypeId: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                  required
                >
                  <option value=''>-- Seleccionar --</option>
                  {transferTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  No. Referencia
                </label>
                <input
                  type='text'
                  value={formData.referenceNumber}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      referenceNumber: e.target.value,
                    })
                  }
                  placeholder='Ej: TRF-001'
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Fecha *
                </label>
                <input
                  type='date'
                  value={formData.movementDate}
                  onChange={(e) =>
                    setFormData({ ...formData, movementDate: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                  required
                />
              </div>
            </div>

            {/* Origen y Destino */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='p-4 border-2 border-dashed border-red-200 dark:border-gray-700 rounded-lg'>
                <div className='flex items-center gap-2 mb-3'>
                  <MapPin className='w-4 h-4 text-red-500' />
                  <h4 className='font-medium text-red-700'>Origen</h4>
                </div>
                <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Entidad origen
                </label>
                <select
                  value={formData.sourceEntityId}
                  onChange={(e) =>
                    setFormData({ ...formData, sourceEntityId: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  required
                >
                  <option value=''>-- Seleccionar ubicación --</option>
                  {(ownEntities ?? accessibleEntities).map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className='p-4 border-2 border-dashed border-green-200 dark:border-gray-700 rounded-lg'>
                <div className='flex items-center gap-2 mb-3'>
                  <MapPin className='w-4 h-4 text-green-500' />
                  <h4 className='font-medium text-green-700'>Destino</h4>
                </div>
                <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Entidad destino
                </label>
                <select
                  value={formData.destinationEntityId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      destinationEntityId: e.target.value,
                    })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  required
                >
                  <option value=''>-- Seleccionar ubicación --</option>
                  {accessibleEntities.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                      {!e.isOwn ? ` — ${e.ownerEnterprise} (vinculada)` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Agregar detalle */}
            <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
              <h4 className='font-medium text-gray-900 dark:text-white mb-3'>
                Agregar artículo
              </h4>
              <div className='grid grid-cols-1 md:grid-cols-4 gap-3'>
                <div className='md:col-span-2'>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Artículo
                  </label>
                  <Select
                    value={
                      productOptions.find(
                        (option) =>
                          option.value === String(newDetail.productId),
                      ) || null
                    }
                    onChange={(option) =>
                      setNewDetail({
                        ...newDetail,
                        productId: option?.value || "",
                      })
                    }
                    options={productOptions}
                    placeholder='Seleccionar artículo...'
                    isSearchable
                    isClearable
                    className='text-sm'
                    menuPortalTarget={document.body}
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    }}
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Cantidad
                  </label>
                  <input
                    type='number'
                    min='0.01'
                    step='0.01'
                    value={newDetail.quantity}
                    onChange={(e) =>
                      setNewDetail({
                        ...newDetail,
                        quantity: e.target.value === "" ? "" : e.target.value,
                      })
                    }
                    placeholder='Cantidad'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Acción
                  </label>
                  <button
                    type='button'
                    onClick={handleAddDetail}
                    disabled={!newDetail.productId}
                    className='w-full px-3 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    <Plus className='w-4 h-4 mx-auto' />
                  </button>
                </div>
              </div>
            </div>

            {/* Lista de detalles */}
            {formData.details.length > 0 && (
              <div className='border rounded-lg overflow-hidden'>
                <table className='w-full text-sm'>
                  <thead className='bg-gray-100 dark:bg-gray-700'>
                    <tr>
                      <th className='px-4 py-2 text-left'>Código</th>
                      <th className='px-4 py-2 text-left'>Artículo</th>
                      <th className='px-4 py-2 text-right'>Cantidad</th>
                      <th className='px-4 py-2 text-center'>Lote</th>
                      <th className='px-4 py-2 w-12'></th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.details.map((detail, index) => (
                      <tr key={index} className='border-t'>
                        <td className='px-4 py-2 font-mono'>
                          {detail.productCode}
                        </td>
                        <td className='px-4 py-2'>{detail.productName}</td>
                        <td className='px-4 py-2 text-right'>
                          {detail.quantity}
                        </td>
                        <td className='px-4 py-2 text-center'>
                          {detail.lotNumber || "-"}
                        </td>
                        <td className='px-4 py-2'>
                          <button
                            type='button'
                            onClick={() => handleRemoveDetail(index)}
                            className='text-red-600 hover:text-red-800'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Descripción */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Descripción
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={2}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent'
              />
            </div>
          </form>
        </div>

        {/* Pie con botones */}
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
            className='px-6 py-2.5 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-purple-600/20'
          >
            {saving
              ? "Guardando..."
              : movement
                ? "Actualizar"
                : "Crear Transferencia"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function TransferenciasView() {
  const {
    movements,
    accessibleEntities,
    loading,
    fetchMovements,
    fetchMovement,
    fetchAccessibleEntities,
    createMovement,
    updateMovement,
    deleteMovement,
    approveMovement,
    cancelMovement,
    downloadMovementPdf,
    ownEntities,
  } = useInventoryMovements();
  const { movementTypes, loading: loadingTypes } = useMovementTypes();
  const { products } = useProducts();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete, confirm } = useConfirm();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    status: "",
  });
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [receiveModal, setReceiveModal] = useState({
    open: false,
    loading: false,
    movement: null,
    detail: null,
    quantities: {},
  });

  // Obtener tipo de transferencia (memoizado)
  const transferTypes = useMemo(
    () => movementTypes.filter((t) => t.code === "TRANSFERENCIA"),
    [movementTypes],
  );
  const transferTypeIds = useMemo(
    () => transferTypes.map((t) => t.id),
    [transferTypes],
  );

  // Cargar entidades accesibles al montar
  useEffect(() => {
    fetchAccessibleEntities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cargar movimientos cuando tengamos los tipos de transferencia
  useEffect(() => {
    if (transferTypeIds.length > 0) {
      fetchMovements({ movementTypeIds: transferTypeIds }).finally(() => {
        setInitialLoadDone(true);
      });
    } else if (!loadingTypes && movementTypes.length > 0) {
      // Si ya cargaron los tipos pero no hay tipo transferencia, marcar como listo
      setInitialLoadDone(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transferTypeIds.length, loadingTypes]);

  const handleCreate = () => {
    setSelectedMovement(null);
    setModalOpen(true);
  };

  const handleEdit = (movement) => {
    setSelectedMovement(movement);
    setModalOpen(true);
  };

  const handleDelete = (movement) => {
    confirmDelete(`transferencia ${movement.movementNumber}`, async () => {
      await deleteMovement(movement.id);
    });
  };

  const handleApprove = async (movement) => {
    const confirmed = await confirm({
      title: "Aprobar transferencia",
      message: "¿Aprobar esta transferencia? Se actualizará el stock.",
      confirmText: "Aprobar",
      cancelText: "Cancelar",
      type: "warning",
    });

    if (confirmed) {
      await approveMovement(movement.id);
    }
  };

  const handleOpenReceive = async (movement) => {
    try {
      setReceiveModal({
        open: true,
        loading: true,
        movement,
        detail: null,
        quantities: {},
      });

      const detail = await fetchMovement(movement.id);
      const lines = detail?.details || [];
      const quantities = lines.reduce((acc, line) => {
        const requested = Number(
          line.quantity ?? line.baseQuantity ?? line.base_quantity ?? 0,
        );
        acc[line.id] = Number.isFinite(requested) ? String(requested) : "0";
        return acc;
      }, {});

      setReceiveModal({
        open: true,
        loading: false,
        movement,
        detail,
        quantities,
      });
    } catch (error) {
      setReceiveModal({
        open: false,
        loading: false,
        movement: null,
        detail: null,
        quantities: {},
      });
      alert.error(
        error?.message || "No se pudo cargar la transferencia para recepción",
      );
    }
  };

  const handleReceiveQuantityChange = (lineId, value) => {
    if (value === "") {
      setReceiveModal((prev) => ({
        ...prev,
        quantities: { ...prev.quantities, [lineId]: "" },
      }));
      return;
    }

    const normalized = value.replace(/,/g, ".");
    if (!/^\d*(\.\d{0,4})?$/.test(normalized)) {
      return;
    }

    setReceiveModal((prev) => ({
      ...prev,
      quantities: { ...prev.quantities, [lineId]: normalized },
    }));
  };

  const closeReceiveModal = () => {
    setReceiveModal({
      open: false,
      loading: false,
      movement: null,
      detail: null,
      quantities: {},
    });
  };

  const handleApproveReception = async () => {
    const lines = receiveModal.detail?.details || [];
    if (lines.length === 0) {
      alert.error("Esta transferencia no tiene artículos para recibir");
      return;
    }

    const receivedLines = [];
    let hasPositive = false;

    for (const line of lines) {
      const requested = Number(
        line.quantity ?? line.baseQuantity ?? line.base_quantity ?? 0,
      );
      const rawValue = receiveModal.quantities[line.id];
      const received =
        rawValue === "" || rawValue == null ? 0 : Number(rawValue);

      if (!Number.isFinite(received) || received < 0) {
        alert.error(
          `Cantidad inválida para ${line.product?.name || "artículo"}`,
        );
        return;
      }

      if (received > requested) {
        alert.error(
          `La cantidad recibida de ${line.product?.name || "artículo"} no puede ser mayor a la enviada`,
        );
        return;
      }

      if (received > 0) {
        hasPositive = true;
      }

      receivedLines.push({
        detailId: line.id,
        quantity: Number(received.toFixed(4)),
      });
    }

    if (!hasPositive) {
      alert.error("Debes capturar al menos una cantidad recibida mayor a 0");
      return;
    }

    try {
      await approveMovement(receiveModal.movement.id, {
        receivedQuantities: receivedLines,
      });
      closeReceiveModal();
      fetchMovements({ movementTypeIds: transferTypeIds });
    } catch (error) {
      alert.error(error?.message || "No se pudo aprobar la recepción");
    }
  };

  const handleCancel = async (movement) => {
    const confirmed = await confirm({
      title: "Cancelar transferencia",
      message: "¿Cancelar esta transferencia?",
      confirmText: "Cancelar transferencia",
      cancelText: "Volver",
      type: "danger",
    });

    if (confirmed) {
      await cancelMovement(movement.id);
    }
  };

  const handleSave = async (data) => {
    if (selectedMovement) {
      await updateMovement(selectedMovement.id, data);
    } else {
      await createMovement(data);
    }
    setModalOpen(false);
    fetchMovements({ movementTypeIds: transferTypeIds });
  };

  const handleDownloadPdf = async (movement) => {
    try {
      await downloadMovementPdf(movement.id);
    } catch (error) {
      alert.error(error?.message || "No se pudo generar el PDF del movimiento");
    }
  };

  // Filtrar solo transferencias
  const filteredMovements = movements.filter((m) => {
    const isTransfer = transferTypeIds.includes(m.movementTypeId);
    if (!isTransfer) return false;

    const matchesSearch =
      m.movementNumber?.toLowerCase().includes(search.toLowerCase()) ||
      m.referenceNumber?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = !filters.status || m.status === filters.status;

    return matchesSearch && matchesStatus;
  });

  // Helper para nombre de entidad
  const getEntityName = (entityId) => {
    if (!entityId) return "—";
    // Intentar desde accessibleEntities
    const entity = accessibleEntities.find((e) => e.id == entityId);
    if (entity) return entity.name;
    // Intentar desde datos del movimiento (sourceEntity/destinationEntity del backend)
    return `Entidad #${entityId}`;
  };

  const requiresExternalApproval = (movement) =>
    Boolean(
      movement?.metadata?.requiresExternalValidation ??
      movement?.metadata?.requires_external_validation,
    );

  const getStatusBadge = (movement) => {
    const status = movement.status;
    const badges = {
      draft: { color: "gray", icon: FileText, text: "Borrador" },
      pending: {
        color: "yellow",
        icon: Clock,
        text: requiresExternalApproval(movement)
          ? "Pendiente validacion externa"
          : "Pendiente",
      },
      approved: { color: "green", icon: CheckCircle, text: "Completado" },
      cancelled: { color: "red", icon: XCircle, text: "Cancelado" },
    };
    const badge = badges[status] || badges.draft;
    const Icon = badge.icon;
    return (
      <Badge color={badge.color} className='flex items-center gap-1'>
        <Icon className='w-3 h-3' />
        {badge.text}
      </Badge>
    );
  };

  if (!initialLoadDone || (loading && movements.length === 0)) {
    return <LoadingScreen message='Cargando transferencias...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ArrowLeftRight"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Transferencias"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Movimientos entre ubicaciones/almacenes
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl shadow-lg shadow-purple-600/20 transition-all hover:shadow-xl hover:shadow-purple-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Transferencia
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por número...'
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estados</option>
            <option value='draft'>Borrador</option>
            <option value='pending'>Pendiente</option>
            <option value='approved'>Completado</option>
            <option value='cancelled'>Cancelado</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th className='px-4 py-3 text-left'>Número</th>
                <th className='px-4 py-3 text-left'>Origen</th>
                <th className='px-4 py-3 text-center'>→</th>
                <th className='px-4 py-3 text-left'>Destino</th>
                <th className='px-4 py-3 text-center'>Fecha</th>
                <th className='px-4 py-3 text-center'>Artículos</th>
                <th className='px-4 py-3 text-center'>Estado</th>
                <th className='px-4 py-3 text-right'>Acciones</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {filteredMovements.map((movement) => (
                <motion.tr
                  key={movement.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='hover:bg-gray-50 dark:hover:bg-gray-700'
                >
                  <td className='px-4 py-3 font-mono font-medium'>
                    {movement.movementNumber}
                  </td>
                  <td className='px-4 py-3 text-red-600'>
                    <div className='flex items-center gap-1'>
                      <MapPin className='w-3 h-3' />
                      {movement.sourceEntity?.name ||
                        getEntityName(movement.sourceEntityId)}
                    </div>
                  </td>
                  <td className='px-4 py-3 text-center text-gray-400'>
                    <ArrowLeftRight className='w-4 h-4 inline' />
                  </td>
                  <td className='px-4 py-3 text-green-600'>
                    <div className='flex items-center gap-1'>
                      <MapPin className='w-3 h-3' />
                      {movement.destinationEntity?.name ||
                        getEntityName(movement.destinationEntityId)}
                    </div>
                  </td>
                  <td className='px-4 py-3 text-center'>
                    {movement.movementDate
                      ? new Date(movement.movementDate).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className='px-4 py-3 text-center'>
                    <Badge color='gray'>
                      {movement.detailsCount ??
                        movement.details_count ??
                        movement.details?.length ??
                        0}
                    </Badge>
                  </td>
                  <td className='px-4 py-3 text-center'>
                    {getStatusBadge(movement)}
                  </td>
                  <td className='px-4 py-3'>
                    <div className='flex justify-end gap-2'>
                      <button
                        onClick={() => handleDownloadPdf(movement)}
                        className='p-1.5 text-indigo-600 hover:bg-indigo-50 rounded'
                        title='Descargar PDF'
                      >
                        <FileDown className='w-4 h-4' />
                      </button>
                      {movement.status === "draft" && (
                        <>
                          <button
                            onClick={() => handleEdit(movement)}
                            className='p-1.5 text-blue-600 hover:bg-blue-50 rounded'
                            title='Editar'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(movement)}
                            className='p-1.5 text-red-600 hover:bg-red-50 rounded'
                            title='Eliminar'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </>
                      )}
                      {(movement.status === "draft" ||
                        (movement.status === "pending" &&
                          !requiresExternalApproval(movement))) && (
                        <button
                          onClick={() => handleApprove(movement)}
                          className='p-1.5 text-green-600 hover:bg-green-50 rounded'
                          title='Aprobar'
                        >
                          <CheckCircle className='w-4 h-4' />
                        </button>
                      )}
                      {movement.status === "pending" &&
                        requiresExternalApproval(movement) && (
                          <button
                            onClick={() => handleOpenReceive(movement)}
                            className='p-1.5 text-blue-600 hover:bg-blue-50 rounded'
                            title='Recibir y validar'
                          >
                            <CheckCircle className='w-4 h-4' />
                          </button>
                        )}
                      {movement.status !== "cancelled" &&
                        movement.status !== "approved" && (
                          <button
                            onClick={() => handleCancel(movement)}
                            className='p-1.5 text-red-600 hover:bg-red-50 rounded'
                            title='Cancelar'
                          >
                            <XCircle className='w-4 h-4' />
                          </button>
                        )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredMovements.length === 0 && (
          <div className='p-12 text-center'>
            <ArrowLeftRight className='w-16 h-16 mx-auto mb-4 text-gray-300' />
            <p className='text-gray-500 dark:text-gray-400'>
              No hay transferencias registradas
            </p>
          </div>
        )}
      </Card>

      {/* Modal */}
      <TransferenciaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        movement={selectedMovement}
        products={products}
        movementTypes={movementTypes}
        accessibleEntities={accessibleEntities}
        ownEntities={ownEntities}
        onSave={handleSave}
      />

      {receiveModal.open && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col'
          >
            <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-cyan-100 dark:from-gray-800 dark:to-gray-700'>
              <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
                Recibir Transferencia
              </h2>
              <button
                onClick={closeReceiveModal}
                className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200'
              >
                <X className='w-6 h-6' />
              </button>
            </div>

            <div className='overflow-y-auto flex-1 p-6 space-y-4'>
              <div className='text-sm text-gray-600 dark:text-gray-400'>
                <span className='font-semibold'>Referencia:</span>{" "}
                {receiveModal.movement?.movementNumber ||
                  receiveModal.movement?.referenceNumber ||
                  `MOV-${receiveModal.movement?.id}`}
              </div>

              {receiveModal.loading ? (
                <div className='py-10'>
                  <LoadingScreen message='Cargando detalle de transferencia...' />
                </div>
              ) : (
                <div className='border rounded-lg overflow-hidden'>
                  <table className='w-full text-sm'>
                    <thead className='bg-gray-100 dark:bg-gray-700'>
                      <tr>
                        <th className='px-4 py-2 text-left'>Artículo</th>
                        <th className='px-4 py-2 text-right'>Enviado</th>
                        <th className='px-4 py-2 text-right'>Recibido</th>
                        <th className='px-4 py-2 text-center'>Unidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(receiveModal.detail?.details || []).map((line) => {
                        const requested = Number(
                          line.quantity ??
                            line.baseQuantity ??
                            line.base_quantity ??
                            0,
                        );
                        return (
                          <tr key={line.id} className='border-t'>
                            <td className='px-4 py-2'>
                              <div className='font-medium text-gray-900 dark:text-white'>
                                {line.product?.name || "N/D"}
                              </div>
                              <div className='text-xs text-gray-500'>
                                {line.product?.code || line.product?.sku || ""}
                              </div>
                            </td>
                            <td className='px-4 py-2 text-right font-medium'>
                              {requested}
                            </td>
                            <td className='px-4 py-2 text-right'>
                              <input
                                type='text'
                                inputMode='decimal'
                                value={receiveModal.quantities[line.id] ?? ""}
                                onChange={(e) =>
                                  handleReceiveQuantityChange(
                                    line.id,
                                    e.target.value,
                                  )
                                }
                                className='w-28 ml-auto block text-right border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                                placeholder='0'
                              />
                            </td>
                            <td className='px-4 py-2 text-center'>
                              {line.unit?.abbreviation ||
                                line.unit?.name ||
                                "-"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
              <Button variant='secondary' onClick={closeReceiveModal}>
                Cancelar
              </Button>
              <Button onClick={handleApproveReception}>
                Recibir y Aprobar
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default TransferenciasView;

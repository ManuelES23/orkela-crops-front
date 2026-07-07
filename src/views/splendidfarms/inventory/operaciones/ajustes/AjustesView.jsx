import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import Select from "react-select";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Settings2,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  FileDown,
  ArrowDownLeft,
  ArrowUpRight,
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
  PdfPreviewModal,
  DynamicIcon,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";
import { formatNumber, formatMoney } from "../../../../../utils/numberFormat";

const AjusteFormModal = ({
  isOpen,
  onClose,
  movement,
  products,
  movementTypes,
  entities,
  onSave,
}) => {
  const alert = useAlert();
  const [formData, setFormData] = useState({
    movementTypeId: "",
    entityId: "",
    referenceNumber: "",
    movementDate: new Date().toISOString().split("T")[0],
    description: "",
    details: [],
  });
  const [newDetail, setNewDetail] = useState({
    productId: "",
    quantity: "",
    unitCost: "",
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

  const productsById = useMemo(
    () => new Map(products.map((product) => [Number(product.id), product])),
    [products],
  );

  const getDetailProduct = (detail) => {
    if (detail?.product) return detail.product;
    const productId = Number(detail?.productId ?? detail?.product_id ?? 0);
    return productsById.get(productId);
  };

  const getDetailBrand = (detail) => {
    const product = getDetailProduct(detail);
    return (
      detail?.productBrand ||
      detail?.product_brand ||
      product?.brand?.name ||
      product?.brandName ||
      product?.marca ||
      "-"
    );
  };

  const getDetailCategory = (detail) => {
    const product = getDetailProduct(detail);
    return (
      detail?.productCategory ||
      detail?.product_category ||
      product?.category?.name ||
      "-"
    );
  };

  const getDetailUnit = (detail) => {
    const product = getDetailProduct(detail);
    return (
      detail?.unitAbbreviation ||
      detail?.unit_abbreviation ||
      detail?.unitName ||
      detail?.unit_name ||
      detail?.unit?.abbreviation ||
      detail?.unit?.name ||
      product?.unit?.abbreviation ||
      product?.unit?.name ||
      "-"
    );
  };

  // Obtener tipos de ajuste (positivo y negativo) - memoizado para evitar re-renders infinitos
  const adjustmentTypes = useMemo(
    () =>
      movementTypes.filter(
        (t) => t.code === "AJUSTE_POSITIVO" || t.code === "AJUSTE_NEGATIVO",
      ),
    [movementTypes],
  );

  useEffect(() => {
    if (movement) {
      const movementType = movementTypes.find(
        (t) => t.id == movement.movementTypeId,
      );
      const isIn = movementType?.direction === "in";

      setFormData({
        movementTypeId: movement.movementTypeId || "",
        entityId: isIn
          ? movement.destinationEntityId || movement.destinationEntity?.id || ""
          : movement.sourceEntityId || movement.sourceEntity?.id || "",
        referenceNumber: movement.referenceNumber || "",
        movementDate:
          movement.movementDate?.split("T")[0] ||
          new Date().toISOString().split("T")[0],
        description: movement.description || "",
        details: movement.details || [],
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        movementTypeId: adjustmentTypes[0]?.id || "",
        entityId: entities[0]?.id || "",
        referenceNumber: "",
        movementDate: new Date().toISOString().split("T")[0],
        description: "",
        details: [],
      }));
    }
  }, [movement, adjustmentTypes, movementTypes, entities]);

  const selectedType = movementTypes.find(
    (t) => t.id == formData.movementTypeId,
  );
  const isPositive = selectedType?.direction === "in";

  const handleAddDetail = () => {
    const quantity = Number.parseFloat(newDetail.quantity);
    const unitCostParsed =
      newDetail.unitCost === "" ? 0 : Number.parseFloat(newDetail.unitCost);
    const unitCost = Number.isNaN(unitCostParsed) ? 0 : unitCostParsed;

    if (!newDetail.productId || Number.isNaN(quantity) || quantity <= 0) return;

    const product = products.find((p) => p.id == newDetail.productId);
    setFormData({
      ...formData,
      details: [
        ...formData.details,
        {
          productId: newDetail.productId,
          lotNumber: newDetail.lotNumber,
          quantity,
          productName: product?.name,
          productCode: product?.code,
          productBrand:
            product?.brand?.name || product?.brandName || product?.marca || "-",
          productCategory: product?.category?.name || "-",
          unitAbbreviation:
            product?.unit?.abbreviation || product?.unit?.name || "-",
          unitCost:
            newDetail.unitCost === "" ? product?.costPrice || 0 : unitCost,
        },
      ],
    });
    setNewDetail({
      productId: "",
      quantity: "",
      unitCost: "",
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
    if (!formData.entityId) {
      alert.error("Debe seleccionar una entidad");
      return;
    }
    if (formData.details.length === 0) {
      alert.error("Debe agregar al menos un artículo");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...formData };

      if (isPositive) {
        payload.destinationEntityId = formData.entityId;
        payload.destinationEntityType = "entity";
      } else {
        payload.sourceEntityId = formData.entityId;
        payload.sourceEntityType = "entity";
      }

      delete payload.entityId;
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  const totalValue = formData.details.reduce(
    (sum, d) => sum + d.quantity * (d.unitCost || 0),
    0,
  );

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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {movement ? "Editar Ajuste" : "Nuevo Ajuste de Inventario"}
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
            {/* Tipo de ajuste */}
            <div
              className={`p-4 rounded-lg border-2 ${isPositive ? "border-green-200 dark:border-gray-700 bg-green-50" : "border-red-200 dark:border-gray-700 bg-red-50"}`}
            >
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Tipo de ajuste *
              </label>
              <div className='flex gap-4'>
                {adjustmentTypes.map((type) => (
                  <label
                    key={type.id}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${
                    formData.movementTypeId == type.id
                      ? type.direction === "in"
                        ? "border-green-500 bg-green-100"
                        : "border-red-500 bg-red-100"
                      : "border-gray-200 dark:border-gray-600 hover:border-gray-300"
                  }`}
                  >
                    <input
                      type='radio'
                      name='movementTypeId'
                      value={type.id}
                      checked={formData.movementTypeId == type.id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          movementTypeId: e.target.value,
                        })
                      }
                      className='sr-only'
                    />
                    {type.direction === "in" ? (
                      <ArrowDownLeft className='w-5 h-5 text-green-600' />
                    ) : (
                      <ArrowUpRight className='w-5 h-5 text-red-600' />
                    )}
                    <span className='font-medium'>{type.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Encabezado */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Entidad {isPositive ? "destino" : "origen"}{" "}
                  <span className='text-red-500'>*</span>
                </label>
                <select
                  value={formData.entityId}
                  onChange={(e) =>
                    setFormData({ ...formData, entityId: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  required
                >
                  <option value=''>-- Seleccionar entidad --</option>
                  {entities.map((entity) => (
                    <option key={entity.id} value={entity.id}>
                      {entity.code ? `${entity.code} - ` : ""}
                      {entity.name}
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
                  placeholder='Ej: AJ-001'
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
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
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  required
                />
              </div>
            </div>

            {/* Agregar detalle */}
            <div className='p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
              <h4 className='font-medium text-gray-900 dark:text-white mb-3'>
                Agregar artículo
              </h4>
              <div className='grid grid-cols-1 md:grid-cols-5 gap-3'>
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
                    onChange={(option) => {
                      const product = option?.raw;
                      setNewDetail({
                        ...newDetail,
                        productId: option?.value || "",
                        unitCost: product?.costPrice ?? "",
                      });
                    }}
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
                    Costo unitario
                  </label>
                  <input
                    type='number'
                    min='0'
                    step='0.01'
                    value={newDetail.unitCost}
                    onChange={(e) =>
                      setNewDetail({
                        ...newDetail,
                        unitCost: e.target.value === "" ? "" : e.target.value,
                      })
                    }
                    placeholder='Costo unit.'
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
                    className='w-full px-3 py-2 bg-amber-100 text-amber-700 hover:bg-amber-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed'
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
                      <th className='px-4 py-2 text-left'>Marca</th>
                      <th className='px-4 py-2 text-left'>Categoría</th>
                      <th className='px-4 py-2 text-right'>Cantidad</th>
                      <th className='px-4 py-2 text-center'>Unidad</th>
                      <th className='px-4 py-2 text-right'>Costo unit.</th>
                      <th className='px-4 py-2 text-right'>Total</th>
                      <th className='px-4 py-2 w-12'></th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.details.map((detail, index) => (
                      <tr key={index} className='border-t'>
                        <td className='px-4 py-2 font-mono'>
                          {detail.productCode ||
                            getDetailProduct(detail)?.code ||
                            "-"}
                        </td>
                        <td className='px-4 py-2'>
                          {detail.productName ||
                            getDetailProduct(detail)?.name ||
                            "-"}
                        </td>
                        <td className='px-4 py-2'>{getDetailBrand(detail)}</td>
                        <td className='px-4 py-2'>
                          {getDetailCategory(detail)}
                        </td>
                        <td className='px-4 py-2 text-right'>
                          {formatNumber(detail.quantity)}
                        </td>
                        <td className='px-4 py-2 text-center'>
                          {getDetailUnit(detail)}
                        </td>
                        <td className='px-4 py-2 text-right'>
                          {formatMoney(detail.unitCost)}
                        </td>
                        <td className='px-4 py-2 text-right font-medium'>
                          {formatMoney(detail.quantity * detail.unitCost)}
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
                  <tfoot className='bg-gray-50 dark:bg-gray-700/50'>
                    <tr>
                      <td
                        colSpan='7'
                        className='px-4 py-2 text-right font-medium'
                      >
                        Total:
                      </td>
                      <td
                        className={`px-4 py-2 text-right font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}
                      >
                        {isPositive ? "+" : "-"}
                        {formatMoney(totalValue)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {/* Motivo del ajuste */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Motivo del ajuste *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
                placeholder='Describa el motivo del ajuste (conteo físico, pérdida, daño, etc.)'
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                required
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
            className='px-6 py-2.5 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-amber-600/20'
          >
            {saving ? "Guardando..." : movement ? "Actualizar" : "Crear Ajuste"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function AjustesView() {
  const {
    movements,
    ownEntities,
    loading,
    fetchMovements,
    fetchAccessibleEntities,
    createMovement,
    updateMovement,
    deleteMovement,
    approveMovement,
    cancelMovement,
    previewMovementPdf,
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
    adjustmentType: "", // 'positive' | 'negative'
  });
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(null);

  // Obtener tipos de ajuste (memoizado)
  const adjustmentTypes = useMemo(
    () =>
      movementTypes.filter(
        (t) => t.code === "AJUSTE_POSITIVO" || t.code === "AJUSTE_NEGATIVO",
      ),
    [movementTypes],
  );
  const adjustmentTypeIds = useMemo(
    () => adjustmentTypes.map((t) => t.id),
    [adjustmentTypes],
  );

  // Cargar movimientos cuando tengamos los tipos de ajuste
  useEffect(() => {
    fetchAccessibleEntities();
  }, [fetchAccessibleEntities]);

  // Cargar movimientos cuando tengamos los tipos de ajuste
  useEffect(() => {
    if (adjustmentTypeIds.length > 0) {
      fetchMovements({ movementTypeIds: adjustmentTypeIds }).finally(() => {
        setInitialLoadDone(true);
      });
    } else if (!loadingTypes && movementTypes.length > 0) {
      setInitialLoadDone(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adjustmentTypeIds.length, loadingTypes]);

  const handleCreate = () => {
    setSelectedMovement(null);
    setModalOpen(true);
  };

  const handleEdit = (movement) => {
    setSelectedMovement(movement);
    setModalOpen(true);
  };

  const handleDelete = (movement) => {
    confirmDelete(`ajuste ${movement.movementNumber}`, async () => {
      try {
        await deleteMovement(movement.id);
        alert.success("Ajuste eliminado correctamente");
      } catch (error) {
        alert.error(error?.message || "No se pudo eliminar el ajuste");
      }
    });
  };

  const handleApprove = async (movement) => {
    const confirmed = await confirm({
      title: "Aprobar ajuste",
      message: "¿Aprobar este ajuste? Se actualizará el stock.",
      confirmText: "Aprobar",
      cancelText: "Cancelar",
      type: "warning",
    });

    if (confirmed) {
      try {
        await approveMovement(movement.id);
        alert.success("Ajuste aprobado correctamente");
      } catch (error) {
        alert.error(error?.message || "No se pudo aprobar el ajuste");
      }
    }
  };

  const handleCancel = async (movement) => {
    const confirmed = await confirm({
      title: "Cancelar ajuste",
      message: "¿Cancelar este ajuste?",
      confirmText: "Cancelar ajuste",
      cancelText: "Volver",
      type: "danger",
    });

    if (confirmed) {
      try {
        await cancelMovement(movement.id);
        alert.success("Ajuste cancelado correctamente");
      } catch (error) {
        alert.error(error?.message || "No se pudo cancelar el ajuste");
      }
    }
  };

  const handleSave = async (data) => {
    try {
      if (selectedMovement) {
        await updateMovement(selectedMovement.id, data);
        alert.success("Ajuste actualizado correctamente");
      } else {
        await createMovement(data);
        alert.success("Ajuste creado correctamente");
      }

      setModalOpen(false);
      fetchMovements({ movementTypeIds: adjustmentTypeIds });
    } catch (error) {
      alert.error(error?.message || "No se pudo guardar el ajuste");
    }
  };

  const closePdfPreview = () => {
    if (pdfPreview?.url) {
      URL.revokeObjectURL(pdfPreview.url);
    }
    setPdfPreview(null);
  };

  const handleOpenPdfPreview = async (movement) => {
    try {
      if (pdfPreview?.url) {
        URL.revokeObjectURL(pdfPreview.url);
      }

      setPdfPreview({
        open: true,
        loading: true,
        url: null,
        fileName: `movimiento-${movement.id}.pdf`,
        title: `Ajuste ${movement.movementNumber || movement.id}`,
        label:
          movement.referenceNumber ||
          movement.movementNumber ||
          "PDF de ajuste",
      });

      const result = await previewMovementPdf(movement.id);
      setPdfPreview((prev) => ({
        ...(prev || {}),
        open: true,
        loading: false,
        url: result.url,
        fileName: result.fileName,
      }));
    } catch (error) {
      setPdfPreview(null);
      alert.error(error?.message || "No se pudo generar el PDF del movimiento");
    }
  };

  // Filtrar ajustes
  const filteredMovements = movements.filter((m) => {
    const isAdjustment = adjustmentTypeIds.includes(m.movementTypeId);
    if (!isAdjustment) return false;

    const matchesSearch =
      m.movementNumber?.toLowerCase().includes(search.toLowerCase()) ||
      m.referenceNumber?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = !filters.status || m.status === filters.status;

    const type = movementTypes.find((t) => t.id === m.movementTypeId);
    const matchesType =
      !filters.adjustmentType ||
      (filters.adjustmentType === "positive" && type?.direction === "in") ||
      (filters.adjustmentType === "negative" && type?.direction === "out");

    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status) => {
    const badges = {
      draft: { color: "gray", icon: FileText, text: "Borrador" },
      pending: { color: "yellow", icon: Clock, text: "Pendiente" },
      approved: { color: "green", icon: CheckCircle, text: "Aplicado" },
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
    return <LoadingScreen message='Cargando ajustes...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Settings2"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Ajustes de Inventario"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Correcciones por conteo físico, pérdidas, daños
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all hover:shadow-xl hover:shadow-amber-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Ajuste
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
            value={filters.adjustmentType}
            onChange={(e) =>
              setFilters({ ...filters, adjustmentType: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los tipos</option>
            <option value='positive'>Ajuste positivo (+)</option>
            <option value='negative'>Ajuste negativo (-)</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estados</option>
            <option value='draft'>Borrador</option>
            <option value='pending'>Pendiente</option>
            <option value='approved'>Aplicado</option>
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
                <th className='px-4 py-3 text-left'>Tipo</th>
                <th className='px-4 py-3 text-center'>Fecha</th>
                <th className='px-4 py-3 text-right'>Valor</th>
                <th className='px-4 py-3 text-left'>Motivo</th>
                <th className='px-4 py-3 text-center'>Estado</th>
                <th className='px-4 py-3 text-right'>Acciones</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {filteredMovements.map((movement) => {
                const type = movementTypes.find(
                  (t) => t.id === movement.movementTypeId,
                );
                const isPositive = type?.direction === "in";

                return (
                  <motion.tr
                    key={movement.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700'
                  >
                    <td className='px-4 py-3 font-mono font-medium'>
                      {movement.movementNumber}
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-2'>
                        {isPositive ? (
                          <ArrowDownLeft className='w-4 h-4 text-green-600' />
                        ) : (
                          <ArrowUpRight className='w-4 h-4 text-red-600' />
                        )}
                        {type?.name}
                      </div>
                    </td>
                    <td className='px-4 py-3 text-center'>
                      {movement.movementDate
                        ? new Date(movement.movementDate).toLocaleDateString()
                        : "-"}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}
                    >
                      {isPositive ? "+" : "-"}
                      {formatMoney(movement.totalValue || 0)}
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400 truncate max-w-[200px]'>
                      {movement.description || "-"}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      {getStatusBadge(movement.status)}
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleOpenPdfPreview(movement)}
                          className='p-1.5 text-indigo-600 hover:bg-indigo-50 rounded'
                          title='Vista previa PDF'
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
                          movement.status === "pending") && (
                          <button
                            onClick={() => handleApprove(movement)}
                            className='p-1.5 text-green-600 hover:bg-green-50 rounded'
                            title='Aprobar'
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
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredMovements.length === 0 && (
          <div className='p-12 text-center'>
            <Settings2 className='w-16 h-16 mx-auto mb-4 text-gray-300' />
            <p className='text-gray-500 dark:text-gray-400'>
              No hay ajustes registrados
            </p>
          </div>
        )}
      </Card>

      {/* Modal */}
      <AjusteFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        movement={selectedMovement}
        products={products}
        movementTypes={movementTypes}
        entities={ownEntities}
        onSave={handleSave}
      />

      <PdfPreviewModal
        isOpen={Boolean(pdfPreview)}
        preview={pdfPreview}
        onClose={closePdfPreview}
        onDownload={() => {
          if (!pdfPreview?.url) return;
          const link = document.createElement("a");
          link.href = pdfPreview.url;
          link.download = pdfPreview.fileName || "movimiento.pdf";
          document.body.appendChild(link);
          link.click();
          link.remove();
        }}
        onPrint={() => {
          if (!pdfPreview?.url) return;
          const windowRef = window.open(pdfPreview.url, "_blank");
          if (!windowRef) alert.error("Habilita popups para imprimir el PDF");
        }}
        title='Vista previa de ajuste'
      />
    </div>
  );
}

export default AjustesView;

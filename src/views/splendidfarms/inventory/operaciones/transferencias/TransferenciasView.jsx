import { Fragment, useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import Select from "react-select";
import {
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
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
  RefreshCw,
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
  Modal,
  PdfPreviewModal,
  DynamicIcon,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";
import { formatNumber } from "../../../../../utils/numberFormat";

const TransferenciaFormModal = ({
  isOpen,
  onClose,
  movement,
  products,
  movementTypes,
  accessibleEntities,
  ownEntities,
  fetchEntityStock,
  fetchNextFolio,
  onSave,
}) => {
  const alert = useAlert();
  const [formData, setFormData] = useState({
    documentNumber: "",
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
  const [folioLoading, setFolioLoading] = useState(false);
  const [newDetail, setNewDetail] = useState({
    productId: "",
    quantity: "",
    lotNumber: "",
  });
  const [saving, setSaving] = useState(false);
  const [loadingStock, setLoadingStock] = useState(false);
  const [stockByProduct, setStockByProduct] = useState({});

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

  const autoFolio = useCallback(async () => {
    if (!fetchNextFolio) return;
    setFolioLoading(true);
    try {
      const folio = await fetchNextFolio("transfer");
      if (folio) setFormData((prev) => ({ ...prev, documentNumber: folio }));
    } finally {
      setFolioLoading(false);
    }
  }, [fetchNextFolio]);

  // Obtener tipos de transferencia (memoizado para evitar re-renders infinitos)
  const transferTypes = useMemo(
    () => movementTypes.filter((t) => t.code === "TRANSFERENCIA"),
    [movementTypes],
  );

  useEffect(() => {
    if (!isOpen) return;
    if (movement) {
      setFormData({
        documentNumber:
          movement.documentNumber || movement.movementNumber || "",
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
      setFormData({
        documentNumber: "",
        movementTypeId: defaultType?.id || "",
        sourceEntityType: "warehouse",
        sourceEntityId: "",
        destinationEntityType: "warehouse",
        destinationEntityId: "",
        referenceNumber: "",
        movementDate: new Date().toISOString().split("T")[0],
        description: "",
        details: [],
      });
      setNewDetail({ productId: "", quantity: "", lotNumber: "" });
      setStockByProduct({});
      // Obtener siguiente folio automáticamente al abrir el modal de creación
      autoFolio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, movement, transferTypes]);

  useEffect(() => {
    // Al cambiar origen, reiniciar cache para reflejar existencias del nuevo almacén.
    setStockByProduct({});
  }, [formData.sourceEntityId]);

  useEffect(() => {
    const loadSourceStock = async () => {
      const sourceEntityId = Number(formData.sourceEntityId);
      const productId = Number(newDetail.productId);

      if (!sourceEntityId || !productId || !fetchEntityStock) {
        return;
      }

      // Evita consultas repetidas para el mismo producto dentro del mismo origen.
      if (stockByProduct[productId] != null) {
        return;
      }

      setLoadingStock(true);
      try {
        const stockRows = await fetchEntityStock(sourceEntityId, {
          product_id: productId,
        });

        const totalAvailable = (stockRows || []).reduce(
          (sum, row) => sum + Number(row.quantity || 0),
          0,
        );

        setStockByProduct((prev) => ({
          ...prev,
          [productId]: Number(totalAvailable.toFixed(4)),
        }));
      } catch {
        setStockByProduct((prev) => ({
          ...prev,
          [productId]: 0,
        }));
      } finally {
        setLoadingStock(false);
      }
    };

    loadSourceStock();
  }, [
    fetchEntityStock,
    formData.sourceEntityId,
    newDetail.productId,
    stockByProduct,
  ]);

  const selectedProductId = Number(newDetail.productId || 0);
  const availableStock = selectedProductId
    ? Number(stockByProduct[selectedProductId] ?? 0)
    : 0;
  const committedQuantity = selectedProductId
    ? formData.details
        .filter(
          (d) => Number(d.productId || d.product_id) === selectedProductId,
        )
        .reduce((sum, d) => sum + Number(d.quantity || 0), 0)
    : 0;
  const remainingBeforeInput = Math.max(availableStock - committedQuantity, 0);
  const capturedQuantity = Number(newDetail.quantity || 0);
  const remainingAfterInput = remainingBeforeInput - capturedQuantity;

  const handleAddDetail = () => {
    const quantity = Number.parseFloat(newDetail.quantity);

    if (!newDetail.productId || Number.isNaN(quantity) || quantity <= 0) return;

    if (!formData.sourceEntityId) {
      alert.error(
        "Selecciona primero el almacén origen para validar existencias",
      );
      return;
    }

    if (quantity > remainingBeforeInput) {
      alert.error(
        `Cantidad excedida. Disponible: ${formatNumber(remainingBeforeInput)}. Capturada: ${formatNumber(quantity)}`,
      );
      return;
    }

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
          productBrand:
            product?.brand?.name || product?.brandName || product?.marca || "-",
          productCategory: product?.category?.name || "-",
          unitAbbreviation:
            product?.unit?.abbreviation || product?.unit?.name || "-",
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
              {/* Folio */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Folio
                </label>
                <div className='flex gap-2'>
                  <input
                    type='text'
                    value={formData.documentNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        documentNumber: e.target.value,
                      })
                    }
                    placeholder={
                      folioLoading
                        ? "Generando..."
                        : "Ej: transfer-202507-00001"
                    }
                    className='flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm'
                  />
                  {!movement && (
                    <button
                      type='button'
                      onClick={autoFolio}
                      disabled={folioLoading}
                      title='Regenerar folio'
                      className='p-2.5 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-purple-50 dark:hover:bg-gray-700 text-purple-600 dark:text-purple-400 disabled:opacity-50'
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${folioLoading ? "animate-spin" : ""}`}
                      />
                    </button>
                  )}
                </div>
                <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                  {movement
                    ? "Folio asignado"
                    : "Auto-generado · puedes modificarlo"}
                </p>
              </div>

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
                    isDisabled={!formData.sourceEntityId}
                    className='text-sm'
                    menuPortalTarget={document.body}
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    }}
                  />
                  {!formData.sourceEntityId && (
                    <p className='mt-1 text-xs text-amber-600 dark:text-amber-400'>
                      Selecciona un almacén origen para consultar existencias.
                    </p>
                  )}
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
                  {newDetail.productId && formData.sourceEntityId && (
                    <div className='mt-1 text-xs'>
                      {loadingStock ? (
                        <span className='text-gray-500 dark:text-gray-400'>
                          Consultando existencias...
                        </span>
                      ) : (
                        <>
                          <span className='text-gray-600 dark:text-gray-300'>
                            Disponible: {formatNumber(remainingBeforeInput)}
                          </span>
                          <span
                            className={`ml-2 ${
                              remainingAfterInput < 0
                                ? "text-red-600 dark:text-red-400 font-semibold"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            Resto: {formatNumber(remainingAfterInput)}
                          </span>
                        </>
                      )}
                    </div>
                  )}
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
                      <th className='px-4 py-2 text-left'>Marca</th>
                      <th className='px-4 py-2 text-left'>Categoría</th>
                      <th className='px-4 py-2 text-right'>Cantidad</th>
                      <th className='px-4 py-2 text-center'>Unidad</th>
                      <th className='px-4 py-2 text-center'>Lote</th>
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
    previewMovementPdf,
    cancelMovement,
    ownEntities,
    fetchEntityStock,
    fetchNextFolio,
  } = useInventoryMovements();
  const { movementTypes, loading: loadingTypes } = useMovementTypes();
  const { products } = useProducts();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete, confirm } = useConfirm();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [search, setSearch] = useState("");
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const [receiveModal, setReceiveModal] = useState({
    open: false,
    loading: false,
    movement: null,
    detail: null,
    quantities: {},
  });
  const [pdfPreview, setPdfPreview] = useState(null);
  const [cancelModal, setCancelModal] = useState({
    open: false,
    movement: null,
    reason: "",
    loading: false,
  });
  const [activeTab, setActiveTab] = useState("pending");
  const [tabPages, setTabPages] = useState({});
  const TAB_PAGE_SIZE = 10;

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
    if (!loadingTypes) {
      fetchMovements({
        direction: "transfer",
        per_page: 500,
        include_details: true,
      }).finally(() => {
        setInitialLoadDone(true);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingTypes]);

  const handleCreate = () => {
    setSelectedMovement(null);
    setModalOpen(true);
  };

  const handleEdit = (movement) => {
    setSelectedMovement(movement);
    setModalOpen(true);
  };

  const handleDelete = (movement) => {
    confirmDelete(
      `transferencia ${movement.documentNumber || movement.id}`,
      async () => {
        try {
          await deleteMovement(movement.id);
          alert.success("Transferencia eliminada correctamente");
        } catch (error) {
          alert.error(error?.message || "No se pudo eliminar la transferencia");
        }
      },
    );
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
      try {
        await approveMovement(movement.id);
        alert.success("Transferencia aprobada correctamente");
      } catch (error) {
        alert.error(error?.message || "No se pudo aprobar la transferencia");
      }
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
      alert.success("Recepción de transferencia realizada correctamente");
      closeReceiveModal();
      fetchMovements({
        direction: "transfer",
        per_page: 500,
        include_details: true,
      });
    } catch (error) {
      alert.error(error?.message || "No se pudo aprobar la recepción");
    }
  };

  const handleCancel = (movement) => {
    setCancelModal({ open: true, movement, reason: "", loading: false });
  };

  const handleConfirmCancel = async () => {
    if (!cancelModal.movement) return;
    setCancelModal((prev) => ({ ...prev, loading: true }));
    try {
      await cancelMovement(cancelModal.movement.id, cancelModal.reason);
      alert.success("Transferencia cancelada correctamente");
      setCancelModal({
        open: false,
        movement: null,
        reason: "",
        loading: false,
      });
    } catch (error) {
      alert.error(error?.message || "No se pudo cancelar la transferencia");
      setCancelModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleSave = async (data) => {
    try {
      if (selectedMovement) {
        await updateMovement(selectedMovement.id, data);
        alert.success("Transferencia actualizada correctamente");
      } else {
        await createMovement(data);
        alert.success("Transferencia creada correctamente");
      }

      setModalOpen(false);
      fetchMovements({
        direction: "transfer",
        per_page: 500,
        include_details: true,
      });
    } catch (error) {
      alert.error(error?.message || "No se pudo guardar la transferencia");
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
        title: `Transferencia ${movement.documentNumber || movement.id}`,
        label:
          movement.referenceNumber ||
          movement.documentNumber ||
          "PDF de transferencia",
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

  const toggleRowDetails = (movementId) => {
    setExpandedRows((prev) => ({
      ...prev,
      [movementId]: !prev[movementId],
    }));
  };

  // Filtrar solo transferencias
  const filteredMovements = movements.filter((m) => {
    const isTransfer = transferTypeIds.includes(m.movementTypeId);
    if (!isTransfer) return false;

    const matchesSearch =
      !search ||
      m.documentNumber?.toLowerCase().includes(search.toLowerCase()) ||
      m.referenceNumber?.toLowerCase().includes(search.toLowerCase());

    return matchesSearch;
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

  const getEntityEnterprise = (entityId, metadataKey = null) => {
    if (metadataKey) {
      const metadataEnterprise = receiveModal.movement?.metadata?.[metadataKey];
      if (metadataEnterprise) return metadataEnterprise;
    }

    const entity = accessibleEntities.find(
      (e) => Number(e.id) === Number(entityId),
    );
    if (entity?.ownerEnterprise) return entity.ownerEnterprise;

    return "Empresa no identificada";
  };

  const getMovementEnterprise = (movement, entityId, metadataKey = null) => {
    if (metadataKey) {
      // fetchAPI convierte snake_case → camelCase; buscar ambas variantes
      const camelKey = metadataKey.replace(/_([a-z])/g, (_, l) =>
        l.toUpperCase(),
      );
      const metadataEnterprise =
        movement?.metadata?.[camelKey] ?? movement?.metadata?.[metadataKey];
      if (metadataEnterprise) return metadataEnterprise;
    }

    const entity = accessibleEntities.find(
      (e) => Number(e.id) === Number(entityId),
    );
    if (entity?.ownerEnterprise) return entity.ownerEnterprise;

    return "Empresa no identificada";
  };

  const ownEntityIdSet = useMemo(
    () => new Set((ownEntities ?? []).map((entity) => Number(entity.id))),
    [ownEntities],
  );

  const getTransferRole = (movement) => {
    const sourceOwn = ownEntityIdSet.has(Number(movement.sourceEntityId));
    const destinationOwn = ownEntityIdSet.has(
      Number(movement.destinationEntityId),
    );

    if (sourceOwn && !destinationOwn) {
      return { color: "red", text: "Enviando" };
    }
    if (!sourceOwn && destinationOwn) {
      return { color: "emerald", text: "Recibiendo" };
    }
    if (sourceOwn && destinationOwn) {
      return { color: "blue", text: "Interna" };
    }

    return { color: "gray", text: "Externa" };
  };

  const statusGroups = useMemo(() => {
    const sections = [
      { key: "pending", title: "Pendientes" },
      { key: "draft", title: "Borradores" },
      { key: "approved", title: "Completadas" },
      { key: "cancelled", title: "Canceladas" },
    ];

    return sections
      .map((section) => ({
        ...section,
        movements: filteredMovements.filter(
          (movement) => movement.status === section.key,
        ),
      }))
      .filter((section) => section.movements.length > 0);
  }, [filteredMovements]);

  const productsById = useMemo(
    () => new Map(products.map((product) => [Number(product.id), product])),
    [products],
  );

  const getReceiveLineProduct = (line) => {
    if (line?.product) return line.product;
    const productId = Number(line?.productId ?? line?.product_id ?? 0);
    return productsById.get(productId);
  };

  const getReceiveLineBrand = (line) => {
    const product = getReceiveLineProduct(line);
    return (
      line?.productBrand ||
      line?.product_brand ||
      product?.brand?.name ||
      product?.brandName ||
      product?.marca ||
      "-"
    );
  };

  const getReceiveLineCategory = (line) => {
    const product = getReceiveLineProduct(line);
    return (
      line?.productCategory ||
      line?.product_category ||
      product?.category?.name ||
      "-"
    );
  };

  const getReceiveLineUnit = (line) => {
    const product = getReceiveLineProduct(line);
    return (
      line?.unitAbbreviation ||
      line?.unit_abbreviation ||
      line?.unitName ||
      line?.unit_name ||
      line?.unit?.abbreviation ||
      line?.unit?.name ||
      line?.product?.unit?.abbreviation ||
      line?.product?.unit?.name ||
      product?.unit?.abbreviation ||
      product?.unit?.name ||
      "-"
    );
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

  const tabConfig = [
    {
      key: "pending",
      label: "Pendientes",
      icon: Clock,
      activeClass: "border-yellow-500 text-yellow-700 dark:text-yellow-300",
      badge: {
        active:
          "bg-yellow-100 dark:bg-yellow-800/50 text-yellow-800 dark:text-yellow-200",
        inactive:
          "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
      },
    },
    {
      key: "draft",
      label: "Borradores",
      icon: FileText,
      activeClass: "border-gray-500 text-gray-700 dark:text-gray-200",
      badge: {
        active: "bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200",
        inactive:
          "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
      },
    },
    {
      key: "approved",
      label: "Completadas",
      icon: CheckCircle,
      activeClass: "border-emerald-500 text-emerald-700 dark:text-emerald-300",
      badge: {
        active:
          "bg-emerald-100 dark:bg-emerald-800/50 text-emerald-800 dark:text-emerald-200",
        inactive:
          "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
      },
    },
    {
      key: "cancelled",
      label: "Canceladas",
      icon: XCircle,
      activeClass: "border-red-500 text-red-700 dark:text-red-300",
      badge: {
        active: "bg-red-100 dark:bg-red-800/50 text-red-800 dark:text-red-200",
        inactive:
          "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
      },
    },
  ];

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
        </div>
      </Card>

      {/* Tabs por estado */}
      {(() => {
        const tabMovements = filteredMovements.filter(
          (m) => m.status === activeTab,
        );
        const currentPage = tabPages[activeTab] ?? 1;
        const totalPages = Math.max(
          1,
          Math.ceil(tabMovements.length / TAB_PAGE_SIZE),
        );
        const safePage = Math.min(currentPage, totalPages);
        const pageMovements = tabMovements.slice(
          (safePage - 1) * TAB_PAGE_SIZE,
          safePage * TAB_PAGE_SIZE,
        );
        const setPage = (page) =>
          setTabPages((prev) => ({ ...prev, [activeTab]: page }));

        return (
          <Card className='overflow-hidden'>
            {/* Tab headers */}
            <div className='flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto'>
              {tabConfig.map(
                ({ key, label, icon: Icon, activeClass, badge }) => {
                  const count = filteredMovements.filter(
                    (m) => m.status === key,
                  ).length;
                  const isActive = activeTab === key;
                  return (
                    <button
                      key={key}
                      type='button'
                      onClick={() => setActiveTab(key)}
                      className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                        isActive
                          ? activeClass
                          : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      }`}
                    >
                      <Icon className='w-4 h-4' />
                      {label}
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          isActive ? badge.active : badge.inactive
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                },
              )}
            </div>

            {/* Contenido del tab */}
            {tabMovements.length === 0 ? (
              <div className='p-12 text-center'>
                <ArrowLeftRight className='w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600' />
                <p className='text-gray-500 dark:text-gray-400 text-sm'>
                  No hay transferencias en este estado
                  {search ? " que coincidan con la búsqueda" : ""}
                </p>
              </div>
            ) : (
              <>
                <div className='overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead className='bg-gray-50 dark:bg-gray-700/50'>
                      <tr>
                        <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Número
                        </th>
                        <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Rol
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Quién envía
                        </th>
                        <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Detalle
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Origen
                        </th>
                        <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          →
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Destino
                        </th>
                        <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Fecha
                        </th>
                        <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Artículos
                        </th>
                        <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400'>
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                      {pageMovements.map((movement) => {
                        const role = getTransferRole(movement);
                        const details = movement.details ?? [];
                        const isExpanded = Boolean(expandedRows[movement.id]);

                        return (
                          <Fragment key={movement.id}>
                            <motion.tr
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className='hover:bg-gray-50 dark:hover:bg-gray-700/50'
                            >
                              <td className='px-4 py-3 font-mono font-medium text-gray-900 dark:text-white'>
                                {movement.documentNumber || movement.id}
                              </td>
                              <td className='px-4 py-3 text-center'>
                                <Badge color={role.color}>{role.text}</Badge>
                              </td>
                              <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                                {movement.createdBy?.name || "-"}
                              </td>
                              <td className='px-4 py-3 text-center'>
                                <button
                                  type='button'
                                  onClick={() => toggleRowDetails(movement.id)}
                                  className='inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-200'
                                  title='Ver detalle de artículos'
                                >
                                  {isExpanded ? (
                                    <ChevronDown className='w-4 h-4' />
                                  ) : (
                                    <ChevronRight className='w-4 h-4' />
                                  )}
                                  {details.length}
                                </button>
                              </td>
                              <td className='px-4 py-3 text-red-600 dark:text-red-400'>
                                <div className='flex items-center gap-1'>
                                  <MapPin className='w-3 h-3' />
                                  {movement.sourceEntity?.name ||
                                    getEntityName(movement.sourceEntityId)}
                                </div>
                                <div className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                                  {getMovementEnterprise(
                                    movement,
                                    movement.sourceEntityId,
                                    "source_owner_enterprise_name",
                                  )}
                                </div>
                              </td>
                              <td className='px-4 py-3 text-center text-gray-400'>
                                <ArrowLeftRight className='w-4 h-4 inline' />
                              </td>
                              <td className='px-4 py-3 text-emerald-600 dark:text-emerald-400'>
                                <div className='flex items-center gap-1'>
                                  <MapPin className='w-3 h-3' />
                                  {movement.destinationEntity?.name ||
                                    getEntityName(movement.destinationEntityId)}
                                </div>
                                <div className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                                  {getMovementEnterprise(
                                    movement,
                                    movement.destinationEntityId,
                                    "destination_owner_enterprise_name",
                                  )}
                                </div>
                              </td>
                              <td className='px-4 py-3 text-center text-sm text-gray-600 dark:text-gray-400'>
                                {movement.movementDate
                                  ? new Date(
                                      movement.movementDate,
                                    ).toLocaleDateString()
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
                              <td className='px-4 py-3'>
                                <div className='flex justify-end gap-1'>
                                  <button
                                    onClick={() =>
                                      handleOpenPdfPreview(movement)
                                    }
                                    className='p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded'
                                    title='Vista previa PDF'
                                  >
                                    <FileDown className='w-4 h-4' />
                                  </button>
                                  {(movement.status === "draft" ||
                                    movement.status === "pending") && (
                                    <>
                                      <button
                                        onClick={() => handleEdit(movement)}
                                        className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded'
                                        title='Editar'
                                      >
                                        <Edit className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => handleDelete(movement)}
                                        className='p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded'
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
                                      className='p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded'
                                      title='Aprobar'
                                    >
                                      <CheckCircle className='w-4 h-4' />
                                    </button>
                                  )}
                                  {movement.status === "pending" &&
                                    requiresExternalApproval(movement) &&
                                    ownEntityIdSet.has(
                                      Number(movement.destinationEntityId),
                                    ) && (
                                      <button
                                        onClick={() =>
                                          handleOpenReceive(movement)
                                        }
                                        className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded'
                                        title='Recibir y validar'
                                      >
                                        <CheckCircle className='w-4 h-4' />
                                      </button>
                                    )}
                                  {movement.status !== "cancelled" &&
                                    movement.status !== "approved" && (
                                      <button
                                        onClick={() => handleCancel(movement)}
                                        className='p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded'
                                        title='Cancelar'
                                      >
                                        <XCircle className='w-4 h-4' />
                                      </button>
                                    )}
                                </div>
                              </td>
                            </motion.tr>
                            {isExpanded && (
                              <tr className='bg-gray-50 dark:bg-gray-800/60'>
                                <td colSpan={10} className='px-6 py-4'>
                                  {details.length === 0 ? (
                                    <div className='text-sm text-gray-500 dark:text-gray-400'>
                                      Esta transferencia no tiene detalle de
                                      artículos.
                                    </div>
                                  ) : (
                                    <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                                      <table className='w-full text-xs md:text-sm'>
                                        <thead className='bg-gray-100 dark:bg-gray-700/70'>
                                          <tr>
                                            <th className='px-4 py-2 text-left'>
                                              Código
                                            </th>
                                            <th className='px-4 py-2 text-left'>
                                              Artículo
                                            </th>
                                            <th className='px-4 py-2 text-right'>
                                              Cantidad
                                            </th>
                                            <th className='px-4 py-2 text-center'>
                                              Unidad
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                                          {details.map((detail) => {
                                            const quantity = Number(
                                              detail.quantity ??
                                                detail.baseQuantity ??
                                                detail.base_quantity ??
                                                0,
                                            );
                                            return (
                                              <tr key={detail.id}>
                                                <td className='px-4 py-2 font-mono'>
                                                  {detail.product?.code || "-"}
                                                </td>
                                                <td className='px-4 py-2'>
                                                  {detail.product?.name ||
                                                    "Artículo"}
                                                </td>
                                                <td className='px-4 py-2 text-right font-medium'>
                                                  {quantity}
                                                </td>
                                                <td className='px-4 py-2 text-center'>
                                                  {detail.unit?.abbreviation ||
                                                    detail.unit?.name ||
                                                    "-"}
                                                </td>
                                              </tr>
                                            );
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Paginación */}
                {totalPages > 1 && (
                  <div className='flex items-center justify-between px-5 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/40'>
                    <span className='text-sm text-gray-600 dark:text-gray-400'>
                      Página {safePage} de {totalPages} ·{" "}
                      <span className='font-medium'>{tabMovements.length}</span>{" "}
                      registros
                    </span>
                    <div className='flex items-center gap-1'>
                      <button
                        type='button'
                        onClick={() => setPage(1)}
                        disabled={safePage === 1}
                        className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-gray-600 dark:text-gray-400'
                        title='Primera página'
                      >
                        <ChevronLeft className='w-4 h-4' />
                      </button>
                      <button
                        type='button'
                        onClick={() => setPage(safePage - 1)}
                        disabled={safePage === 1}
                        className='px-3 py-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-sm text-gray-600 dark:text-gray-400'
                      >
                        Anterior
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(
                          (p) =>
                            p === 1 ||
                            p === totalPages ||
                            Math.abs(p - safePage) <= 1,
                        )
                        .reduce((acc, p, idx, arr) => {
                          if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((p, idx) =>
                          p === "..." ? (
                            <span
                              key={`ellipsis-${idx}`}
                              className='px-2 text-gray-400'
                            >
                              …
                            </span>
                          ) : (
                            <button
                              key={p}
                              type='button'
                              onClick={() => setPage(p)}
                              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                                p === safePage
                                  ? "bg-purple-600 text-white"
                                  : "hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                              }`}
                            >
                              {p}
                            </button>
                          ),
                        )}
                      <button
                        type='button'
                        onClick={() => setPage(safePage + 1)}
                        disabled={safePage === totalPages}
                        className='px-3 py-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-sm text-gray-600 dark:text-gray-400'
                      >
                        Siguiente
                      </button>
                      <button
                        type='button'
                        onClick={() => setPage(totalPages)}
                        disabled={safePage === totalPages}
                        className='p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-gray-600 dark:text-gray-400'
                        title='Última página'
                      >
                        <ChevronRight className='w-4 h-4' />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>
        );
      })()}

      {/* Modal */}
      <TransferenciaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        movement={selectedMovement}
        products={products}
        movementTypes={movementTypes}
        accessibleEntities={accessibleEntities}
        ownEntities={ownEntities}
        fetchEntityStock={fetchEntityStock}
        fetchNextFolio={fetchNextFolio}
        onSave={handleSave}
      />

      <Modal
        isOpen={receiveModal.open}
        onClose={closeReceiveModal}
        title='Recibir Transferencia'
        size='xl'
      >
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 p-3'>
              <div className='text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                Quién envía
              </div>
              <div className='text-sm font-medium text-gray-900 dark:text-white'>
                {receiveModal.movement?.createdBy?.name || "-"}
              </div>
              <div className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                {getMovementEnterprise(
                  receiveModal.movement,
                  receiveModal.movement?.sourceEntityId,
                  "source_owner_enterprise_name",
                )}
              </div>
            </div>
            <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 p-3'>
              <div className='text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400'>
                Almacén origen
              </div>
              <div className='text-sm font-medium text-gray-900 dark:text-white'>
                {receiveModal.movement?.sourceEntity?.name ||
                  getEntityName(receiveModal.movement?.sourceEntityId)}
              </div>
              <div className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Empresa:{" "}
                {getEntityEnterprise(
                  receiveModal.movement?.sourceEntityId,
                  "source_owner_enterprise_name",
                )}
              </div>
            </div>
            <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-emerald-50 dark:bg-emerald-900/20 p-3'>
              <div className='text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-300'>
                Almacén de recepción
              </div>
              <div className='text-sm font-semibold text-emerald-700 dark:text-emerald-200'>
                {receiveModal.movement?.destinationEntity?.name ||
                  getEntityName(receiveModal.movement?.destinationEntityId)}
              </div>
              <div className='text-xs text-emerald-700 dark:text-emerald-300 mt-1'>
                Empresa:{" "}
                {getEntityEnterprise(
                  receiveModal.movement?.destinationEntityId,
                  "destination_owner_enterprise_name",
                )}
              </div>
            </div>
          </div>

          <div className='text-sm text-gray-600 dark:text-gray-400'>
            <span className='font-semibold'>Referencia:</span>{" "}
            {receiveModal.movement?.documentNumber ||
              receiveModal.movement?.referenceNumber ||
              `MOV-${receiveModal.movement?.id}`}
          </div>

          {receiveModal.loading ? (
            <div className='py-10'>
              <LoadingScreen message='Cargando detalle de transferencia...' />
            </div>
          ) : (
            <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
              <table className='w-full text-sm'>
                <thead className='bg-gray-100 dark:bg-gray-700'>
                  <tr>
                    <th className='px-4 py-2 text-left'>Artículo</th>
                    <th className='px-4 py-2 text-left'>Marca</th>
                    <th className='px-4 py-2 text-left'>Categoría</th>
                    <th className='px-4 py-2 text-right'>Enviado</th>
                    <th className='px-4 py-2 text-right'>Recibido</th>
                    <th className='px-4 py-2 text-center'>Unidad</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {(receiveModal.detail?.details || []).map((line) => {
                    const requested = Number(
                      line.quantity ??
                        line.baseQuantity ??
                        line.base_quantity ??
                        0,
                    );

                    return (
                      <tr key={line.id}>
                        <td className='px-4 py-2'>
                          <div className='font-medium text-gray-900 dark:text-white'>
                            {line.product?.name ||
                              getReceiveLineProduct(line)?.name ||
                              "N/D"}
                          </div>
                          <div className='text-xs text-gray-500'>
                            {line.product?.code ||
                              line.product?.sku ||
                              getReceiveLineProduct(line)?.code ||
                              ""}
                          </div>
                        </td>
                        <td className='px-4 py-2'>
                          {getReceiveLineBrand(line)}
                        </td>
                        <td className='px-4 py-2'>
                          {getReceiveLineCategory(line)}
                        </td>
                        <td className='px-4 py-2 text-right font-medium'>
                          {formatNumber(requested)}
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
                          {getReceiveLineUnit(line)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className='flex items-center justify-end gap-3 pt-2'>
            <Button variant='secondary' onClick={closeReceiveModal}>
              Cancelar
            </Button>
            <Button onClick={handleApproveReception}>Recibir y Aprobar</Button>
          </div>
        </div>
      </Modal>

      {/* Modal de motivo de cancelación */}
      <Modal
        isOpen={cancelModal.open}
        onClose={() =>
          !cancelModal.loading &&
          setCancelModal({
            open: false,
            movement: null,
            reason: "",
            loading: false,
          })
        }
        title='Cancelar transferencia'
        size='sm'
      >
        <div className='space-y-4'>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            ¿Estás seguro de cancelar la transferencia{" "}
            <span className='font-semibold text-gray-900 dark:text-white'>
              {cancelModal.movement?.documentNumber || cancelModal.movement?.id}
            </span>
            ? Esta acción revertirá el stock si ya fue aprobada.
          </p>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Motivo de cancelación
            </label>
            <textarea
              rows={3}
              className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none'
              placeholder='Ingresa el motivo...'
              value={cancelModal.reason}
              onChange={(e) =>
                setCancelModal((prev) => ({ ...prev, reason: e.target.value }))
              }
            />
          </div>
          <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <Button
              variant='ghost'
              onClick={() =>
                setCancelModal({
                  open: false,
                  movement: null,
                  reason: "",
                  loading: false,
                })
              }
              disabled={cancelModal.loading}
            >
              Volver
            </Button>
            <Button
              variant='danger'
              onClick={handleConfirmCancel}
              disabled={cancelModal.loading}
            >
              {cancelModal.loading ? "Cancelando..." : "Cancelar transferencia"}
            </Button>
          </div>
        </div>
      </Modal>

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
        title='Vista previa de transferencia'
      />
    </div>
  );
}

export default TransferenciasView;

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ShoppingCart,
  Send,
  Check,
  X,
  Clock,
  Package,
  PackagePlus,
  AlertCircle,
  Copy,
  Eye,
  FileText,
  ChevronDown,
  ChevronUp,
  Truck,
  UserPlus,
  Download,
} from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { usePurchaseOrders } from "../../../../../hooks/splendidfarms/inventory/compras/usePurchaseOrders";
import { useSuppliers } from "../../../../../hooks/splendidfarms/administration/catalogos/useSuppliers";
import { useProducts } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";
import PurchaseOrderPDF from "../../../../../components/splendidfarms/inventory/compras/PurchaseOrderPDF";

// Status configurations
const STATUS_CONFIG = {
  draft: { label: "Borrador", color: "secondary", icon: FileText },
  pending: { label: "Pendiente", color: "warning", icon: Clock },
  approved: { label: "Aprobada", color: "success", icon: Check },
  sent: { label: "Enviada", color: "primary", icon: Send },
  confirmed: { label: "Confirmada", color: "info", icon: Package },
  partial: { label: "Parcial", color: "warning", icon: Truck },
  completed: { label: "Completada", color: "success", icon: Check },
  cancelled: { label: "Cancelada", color: "error", icon: X },
};

// ==================== MODAL DE PROVEEDOR RÁPIDO ====================
const QuickSupplierModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    businessName: "",
    tradeName: "",
    taxId: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        businessName: "",
        tradeName: "",
        taxId: "",
        phone: "",
        email: "",
        notes: "Pre-registro desde Orden de Compra",
      });
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.businessName.trim()) return;

    setSaving(true);
    try {
      await onSave({
        ...formData,
        isActive: true,
        supplierType: "national",
        hasCredit: false, // Por defecto sin crédito
        paymentTerms: 0,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center'>
              <UserPlus className='w-5 h-5 text-white' />
            </div>
            <div>
              <h2 className='text-lg font-bold text-gray-800 dark:text-white'>
                Nuevo Proveedor
              </h2>
              <p className='text-xs text-gray-500 dark:text-gray-400'>Pre-registro rápido</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className='p-5 space-y-4'>
          <div className='bg-amber-50 border border-amber-200 dark:border-gray-700 rounded-lg p-3 text-sm text-amber-800'>
            <p className='font-medium'>💡 Pre-registro rápido</p>
            <p className='text-xs mt-1'>
              Puedes completar los datos del proveedor después en el catálogo de
              Proveedores.
            </p>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Razón Social <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={formData.businessName}
              onChange={(e) =>
                setFormData({ ...formData, businessName: e.target.value })
              }
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm'
              placeholder='Ej: Distribuidora Agrícola S.A. de C.V.'
              required
              autoFocus
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Nombre Comercial
            </label>
            <input
              type='text'
              value={formData.tradeName}
              onChange={(e) =>
                setFormData({ ...formData, tradeName: e.target.value })
              }
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm'
              placeholder='Ej: Agro Distribuidora'
            />
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                RFC / Tax ID
              </label>
              <input
                type='text'
                value={formData.taxId}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    taxId: e.target.value.toUpperCase(),
                  })
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm uppercase'
                placeholder='Ej: ABC123456XYZ'
                maxLength={13}
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                Teléfono
              </label>
              <input
                type='tel'
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm'
                placeholder='(33) 1234-5678'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Email
            </label>
            <input
              type='email'
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm'
              placeholder='contacto@proveedor.com'
            />
          </div>

          {/* Footer */}
          <div className='flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving || !formData.businessName.trim()}
              className='px-4 py-2 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg shadow-lg shadow-green-600/20 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving ? "Guardando..." : "Crear y Seleccionar"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ==================== MODAL DE PRODUCTO RÁPIDO ====================
const QuickProductModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    sku: "",
    description: "",
    productType: "product",
    costPrice: "",
    salePrice: "",
    trackInventory: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: "",
        code: "",
        sku: "",
        description: "",
        productType: "product",
        costPrice: "",
        salePrice: "",
        trackInventory: true,
      });
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setSaving(true);
    try {
      await onSave({
        ...formData,
        isActive: true,
        costPrice: formData.costPrice ? parseFloat(formData.costPrice) : null,
        salePrice: formData.salePrice ? parseFloat(formData.salePrice) : null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-purple-50 to-purple-100 dark:from-gray-800 dark:to-gray-700'>
          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center'>
              <PackagePlus className='w-5 h-5 text-white' />
            </div>
            <div>
              <h2 className='text-lg font-bold text-gray-800 dark:text-white'>
                Nuevo Producto
              </h2>
              <p className='text-xs text-gray-500 dark:text-gray-400'>Pre-registro rápido</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className='p-5 space-y-4'>
          <div className='bg-amber-50 border border-amber-200 dark:border-gray-700 rounded-lg p-3 text-sm text-amber-800'>
            <p className='font-medium'>💡 Pre-registro rápido</p>
            <p className='text-xs mt-1'>
              Puedes completar los datos del producto después en el catálogo de
              Artículos.
            </p>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Nombre del Producto <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm'
              placeholder='Ej: Fertilizante NPK 10-10-10'
              required
              autoFocus
            />
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                Código
              </label>
              <input
                type='text'
                value={formData.code}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    code: e.target.value.toUpperCase(),
                  })
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm uppercase'
                placeholder='Auto-generado'
              />
              <p className='text-xs text-gray-400 mt-1'>
                Dejar vacío para auto-generar
              </p>
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                SKU
              </label>
              <input
                type='text'
                value={formData.sku}
                onChange={(e) =>
                  setFormData({ ...formData, sku: e.target.value })
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm'
                placeholder='Opcional'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Tipo de Producto
            </label>
            <select
              value={formData.productType}
              onChange={(e) =>
                setFormData({ ...formData, productType: e.target.value })
              }
              className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm'
            >
              <option value='product'>Producto</option>
              <option value='raw_material'>Materia Prima</option>
              <option value='consumable'>Consumible</option>
              <option value='finished_good'>Producto Terminado</option>
              <option value='service'>Servicio</option>
            </select>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                Precio de Costo
              </label>
              <input
                type='number'
                value={formData.costPrice}
                onChange={(e) =>
                  setFormData({ ...formData, costPrice: e.target.value })
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm'
                placeholder='$0.00'
                min='0'
                step='0.01'
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                Precio de Venta{" "}
                <span className='text-gray-400 font-normal'>(opcional)</span>
              </label>
              <input
                type='number'
                value={formData.salePrice}
                onChange={(e) =>
                  setFormData({ ...formData, salePrice: e.target.value })
                }
                className='w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm'
                placeholder='Dejar vacío si no aplica'
                min='0'
                step='0.01'
              />
            </div>
          </div>

          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              id='trackInventory'
              checked={formData.trackInventory}
              onChange={(e) =>
                setFormData({ ...formData, trackInventory: e.target.checked })
              }
              className='w-4 h-4 text-purple-600 border-gray-300 dark:border-gray-600 rounded focus:ring-purple-500'
            />
            <label htmlFor='trackInventory' className='text-sm text-gray-700 dark:text-gray-300'>
              Controlar inventario de este producto
            </label>
          </div>

          {/* Footer */}
          <div className='flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving || !formData.name.trim()}
              className='px-4 py-2 bg-linear-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg shadow-lg shadow-purple-600/20 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {saving ? "Guardando..." : "Crear y Usar"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ==================== MODAL DE ORDEN ====================
const OrderFormModal = ({
  isOpen,
  onClose,
  order,
  suppliers,
  products,
  onSave,
  onCreateSupplier,
  onCreateProduct,
}) => {
  const [formData, setFormData] = useState({
    supplierId: "",
    orderDate: new Date().toISOString().split("T")[0],
    expectedDate: "",
    expiryDate: "",
    currencyCode: "MXN",
    paymentConditions: "",
    shippingAddress: "",
    shippingMethod: "",
    deliveryInstructions: "",
    notes: "",
    internalNotes: "",
    // Campos de autorización para documento
    requestedBy: "",
    departmentHead: "",
    authorizedByName: "",
    details: [],
  });
  const [saving, setSaving] = useState(false);
  const [showQuickSupplier, setShowQuickSupplier] = useState(false);
  const [showQuickProduct, setShowQuickProduct] = useState(false);
  const [newDetail, setNewDetail] = useState({
    productId: "",
    quantityOrdered: "",
    unitPrice: "",
    discountPercent: "",
    taxRate: 16,
    notes: "",
  });

  // Obtener info del proveedor seleccionado
  const selectedSupplier = suppliers.find(
    (s) => s.id === parseInt(formData.supplierId),
  );

  useEffect(() => {
    if (order) {
      setFormData({
        supplierId: order.supplier_id || order.supplierId || "",
        orderDate:
          order.order_date ||
          order.orderDate ||
          new Date().toISOString().split("T")[0],
        expectedDate: order.expected_date || order.expectedDate || "",
        expiryDate: order.expiry_date || order.expiryDate || "",
        currencyCode: order.currency_code || order.currencyCode || "MXN",
        paymentConditions:
          order.payment_conditions || order.paymentConditions || "",
        shippingAddress: order.shipping_address || order.shippingAddress || "",
        shippingMethod: order.shipping_method || order.shippingMethod || "",
        deliveryInstructions:
          order.delivery_instructions || order.deliveryInstructions || "",
        notes: order.notes || "",
        internalNotes: order.internal_notes || order.internalNotes || "",
        requestedBy: order.requested_by || order.requestedBy || "",
        departmentHead: order.department_head || order.departmentHead || "",
        authorizedByName:
          order.authorized_by_name || order.authorizedByName || "",
        details: (order.details || []).map((d) => ({
          id: d.id,
          productId: d.product_id || d.productId,
          productName: d.product?.name || d.productName || "",
          quantityOrdered: d.quantity_ordered || d.quantityOrdered || 0,
          unitPrice: d.unit_price || d.unitPrice || 0,
          discountPercent: d.discount_percent || d.discountPercent || 0,
          taxRate: d.tax_rate || d.taxRate || 0,
          lineTotal: d.line_total || d.lineTotal || 0,
          notes: d.notes || "",
        })),
      });
    } else {
      setFormData({
        supplierId: "",
        orderDate: new Date().toISOString().split("T")[0],
        expectedDate: "",
        expiryDate: "",
        currencyCode: "MXN",
        paymentConditions: "",
        shippingAddress: "",
        shippingMethod: "",
        deliveryInstructions: "",
        notes: "",
        internalNotes: "",
        requestedBy: "",
        departmentHead: "",
        authorizedByName: "",
        details: [],
      });
    }
  }, [order, isOpen]);

  const handleSupplierChange = (supplierId) => {
    setFormData({
      ...formData,
      supplierId,
    });
  };

  // Handler para cuando se crea un proveedor rápido
  const handleQuickSupplierCreated = async (supplierData) => {
    const newSupplier = await onCreateSupplier(supplierData);
    if (newSupplier) {
      // Seleccionar automáticamente el nuevo proveedor
      setFormData({
        ...formData,
        supplierId: newSupplier.id,
      });
      setShowQuickSupplier(false);
    }
  };

  // Handler para cuando se crea un producto rápido
  const handleQuickProductCreated = async (productData) => {
    const newProduct = await onCreateProduct(productData);
    if (newProduct) {
      // Pre-seleccionar el nuevo producto en el formulario de detalle
      const costPrice = newProduct.cost_price || newProduct.costPrice;
      setNewDetail({
        ...newDetail,
        productId: newProduct.id,
        unitPrice: costPrice || "",
      });
      setShowQuickProduct(false);
    }
  };

  const addDetail = () => {
    const qty = parseFloat(newDetail.quantityOrdered) || 0;
    const price = parseFloat(newDetail.unitPrice) || 0;

    if (!newDetail.productId || qty <= 0 || price <= 0) return;

    const product = products.find(
      (p) => p.id === parseInt(newDetail.productId),
    );

    const detailToAdd = {
      productId: parseInt(newDetail.productId),
      productName: product?.name || "",
      quantityOrdered: qty,
      unitPrice: price,
      discountPercent: parseFloat(newDetail.discountPercent) || 0,
      taxRate: parseFloat(newDetail.taxRate) || 0,
      notes: newDetail.notes || "",
      lineTotal: calculateLineTotal({
        quantityOrdered: qty,
        unitPrice: price,
        discountPercent: parseFloat(newDetail.discountPercent) || 0,
        taxRate: parseFloat(newDetail.taxRate) || 0,
      }),
    };

    setFormData({
      ...formData,
      details: [...formData.details, detailToAdd],
    });

    setNewDetail({
      productId: "",
      quantityOrdered: "",
      unitPrice: "",
      discountPercent: "",
      taxRate: 16,
      notes: "",
    });
  };

  const removeDetail = (index) => {
    setFormData({
      ...formData,
      details: formData.details.filter((_, i) => i !== index),
    });
  };

  const calculateLineTotal = (detail) => {
    const qty = parseFloat(detail.quantityOrdered) || 0;
    const price = parseFloat(detail.unitPrice) || 0;
    const disc = parseFloat(detail.discountPercent) || 0;
    const tax = parseFloat(detail.taxRate) || 0;

    const subtotal = qty * price;
    const discount = subtotal * (disc / 100);
    const afterDiscount = subtotal - discount;
    const taxAmount = afterDiscount * (tax / 100);
    return afterDiscount + taxAmount;
  };

  const calculateTotals = () => {
    const subtotal = formData.details.reduce(
      (sum, d) =>
        sum +
        (parseFloat(d.quantityOrdered) || 0) * (parseFloat(d.unitPrice) || 0),
      0,
    );
    const discount = formData.details.reduce(
      (sum, d) =>
        sum +
        (parseFloat(d.quantityOrdered) || 0) *
          (parseFloat(d.unitPrice) || 0) *
          ((parseFloat(d.discountPercent) || 0) / 100),
      0,
    );
    const tax = formData.details.reduce((sum, d) => {
      const lineSubtotal =
        (parseFloat(d.quantityOrdered) || 0) * (parseFloat(d.unitPrice) || 0);
      const lineDiscount =
        lineSubtotal * ((parseFloat(d.discountPercent) || 0) / 100);
      return (
        sum +
        (lineSubtotal - lineDiscount) * ((parseFloat(d.taxRate) || 0) / 100)
      );
    }, 0);
    return { subtotal, discount, tax, total: subtotal - discount + tax };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.details.length === 0) {
      alert("Debe agregar al menos un producto");
      return;
    }
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const totals = calculateTotals();

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {order ? `Orden ${order.orderNumber}` : "Nueva Orden de Compra"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Content */}
        <div className='overflow-y-auto flex-1 p-6'>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Datos generales */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Proveedor <span className='text-red-500'>*</span>
                </label>
                <div className='flex gap-2'>
                  <select
                    value={formData.supplierId}
                    onChange={(e) => handleSupplierChange(e.target.value)}
                    className='flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                    disabled={order && order.status !== "draft"}
                  >
                    <option value=''>Seleccionar proveedor</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.trade_name || s.business_name}
                      </option>
                    ))}
                  </select>
                  {(!order || order.status === "draft") && (
                    <button
                      type='button'
                      onClick={() => setShowQuickSupplier(true)}
                      className='px-3 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-1 shrink-0'
                      title='Nuevo proveedor rápido'
                    >
                      <UserPlus className='w-4 h-4' />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Fecha de Orden <span className='text-red-500'>*</span>
                </label>
                <input
                  type='date'
                  value={formData.orderDate}
                  onChange={(e) =>
                    setFormData({ ...formData, orderDate: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Fecha Esperada de Entrega
                </label>
                <input
                  type='date'
                  value={formData.expectedDate}
                  onChange={(e) =>
                    setFormData({ ...formData, expectedDate: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Días de Crédito
                </label>
                <div className='w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300'>
                  {selectedSupplier ? (
                    selectedSupplier.has_credit ? (
                      <span className='font-medium'>
                        {selectedSupplier.payment_terms || 0} días
                      </span>
                    ) : (
                      <span className='text-gray-500 dark:text-gray-400'>
                        Sin crédito (contado)
                      </span>
                    )
                  ) : (
                    <span className='text-gray-400'>Seleccione proveedor</span>
                  )}
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Moneda
                </label>
                <select
                  value={formData.currencyCode}
                  onChange={(e) =>
                    setFormData({ ...formData, currencyCode: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                >
                  <option value='MXN'>MXN</option>
                  <option value='USD'>USD</option>
                  <option value='EUR'>EUR</option>
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Método de Envío
                </label>
                <input
                  type='text'
                  value={formData.shippingMethod}
                  onChange={(e) =>
                    setFormData({ ...formData, shippingMethod: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Ej: Terrestre, Aéreo'
                />
              </div>
            </div>

            {/* Campos de autorización para documento */}
            <div className='border rounded-lg p-4 bg-blue-50/30'>
              <h3 className='font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                <FileText className='w-5 h-5 text-blue-600' />
                Autorización del Documento
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Solicitado por <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={formData.requestedBy}
                    onChange={(e) =>
                      setFormData({ ...formData, requestedBy: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    placeholder='Nombre del solicitante'
                    required
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Jefe de Área/Departamento{" "}
                    <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={formData.departmentHead}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        departmentHead: e.target.value,
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    placeholder='Nombre del jefe de área'
                    required
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Autorizado por <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={formData.authorizedByName}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        authorizedByName: e.target.value,
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    placeholder='Nombre del autorizador'
                    required
                  />
                </div>
              </div>
            </div>

            {/* Productos */}
            <div className='border rounded-lg p-4'>
              <h3 className='font-semibold text-gray-900 dark:text-white mb-4'>Productos</h3>

              {/* Agregar producto */}
              {(!order || order.status === "draft") && (
                <div className='mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                  <div className='flex flex-wrap gap-2 items-end'>
                    {/* Producto */}
                    <div className='flex-1 min-w-[200px]'>
                      <label className='block text-xs text-gray-500 dark:text-gray-400 mb-1'>
                        Producto
                      </label>
                      <div className='flex gap-1'>
                        <select
                          value={newDetail.productId}
                          onChange={(e) =>
                            setNewDetail({
                              ...newDetail,
                              productId: e.target.value,
                            })
                          }
                          className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                        >
                          <option value=''>Seleccionar...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type='button'
                          onClick={() => setShowQuickProduct(true)}
                          className='px-2.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors'
                          title='Nuevo producto rápido'
                        >
                          <PackagePlus className='w-4 h-4' />
                        </button>
                      </div>
                    </div>
                    {/* Cantidad */}
                    <div className='w-24'>
                      <label className='block text-xs text-gray-500 dark:text-gray-400 mb-1'>
                        Cantidad
                      </label>
                      <input
                        type='number'
                        value={newDetail.quantityOrdered}
                        onChange={(e) =>
                          setNewDetail({
                            ...newDetail,
                            quantityOrdered: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                        placeholder='0'
                        min='1'
                        step='1'
                      />
                    </div>
                    {/* Precio */}
                    <div className='w-28'>
                      <label className='block text-xs text-gray-500 dark:text-gray-400 mb-1'>
                        Precio Unit.
                      </label>
                      <input
                        type='number'
                        value={newDetail.unitPrice}
                        onChange={(e) =>
                          setNewDetail({
                            ...newDetail,
                            unitPrice: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                        placeholder='0.00'
                        min='0'
                        step='0.01'
                      />
                    </div>
                    {/* Descuento */}
                    <div className='w-20'>
                      <label className='block text-xs text-gray-500 dark:text-gray-400 mb-1'>
                        Desc %
                      </label>
                      <input
                        type='number'
                        value={newDetail.discountPercent}
                        onChange={(e) =>
                          setNewDetail({
                            ...newDetail,
                            discountPercent: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                        placeholder='0'
                        min='0'
                        max='100'
                        step='1'
                      />
                    </div>
                    {/* IVA */}
                    <div className='w-20'>
                      <label className='block text-xs text-gray-500 dark:text-gray-400 mb-1'>
                        IVA %
                      </label>
                      <input
                        type='number'
                        value={newDetail.taxRate}
                        onChange={(e) =>
                          setNewDetail({
                            ...newDetail,
                            taxRate: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm'
                        placeholder='16'
                        min='0'
                        max='100'
                        step='1'
                      />
                    </div>
                    {/* Botón agregar */}
                    <div>
                      <label className='block text-xs text-transparent mb-1'>
                        .
                      </label>
                      <Button
                        type='button'
                        onClick={addDetail}
                        className='bg-blue-600 hover:bg-blue-700 text-white px-4'
                        disabled={!newDetail.productId}
                      >
                        <Plus className='w-4 h-4' />
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Lista de productos */}
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead className='bg-gray-100 dark:bg-gray-700'>
                    <tr>
                      <th className='px-3 py-2 text-left'>Producto</th>
                      <th className='px-3 py-2 text-right'>Cantidad</th>
                      <th className='px-3 py-2 text-right'>Precio</th>
                      <th className='px-3 py-2 text-right'>Desc%</th>
                      <th className='px-3 py-2 text-right'>IVA%</th>
                      <th className='px-3 py-2 text-right'>Total</th>
                      {(!order || order.status === "draft") && (
                        <th className='px-3 py-2'></th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {formData.details.map((detail, index) => {
                      const product = products.find(
                        (p) => p.id === detail.productId,
                      );
                      const unitPrice = parseFloat(detail.unitPrice) || 0;
                      const discountPercent =
                        parseFloat(detail.discountPercent) || 0;
                      const taxRate = parseFloat(detail.taxRate) || 0;
                      return (
                        <tr key={index} className='border-b'>
                          <td className='px-3 py-2'>
                            {detail.productName || product?.name || "N/A"}
                          </td>
                          <td className='px-3 py-2 text-right'>
                            {detail.quantityOrdered}
                          </td>
                          <td className='px-3 py-2 text-right'>
                            ${unitPrice.toFixed(2)}
                          </td>
                          <td className='px-3 py-2 text-right'>
                            {discountPercent}%
                          </td>
                          <td className='px-3 py-2 text-right'>{taxRate}%</td>
                          <td className='px-3 py-2 text-right font-medium'>
                            ${calculateLineTotal(detail).toFixed(2)}
                          </td>
                          {(!order || order.status === "draft") && (
                            <td className='px-3 py-2'>
                              <button
                                type='button'
                                onClick={() => removeDetail(index)}
                                className='text-red-500 hover:text-red-700'
                              >
                                <X className='w-4 h-4' />
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Totales */}
              <div className='mt-4 pt-4 border-t flex justify-end'>
                <div className='w-64 space-y-2 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-gray-500 dark:text-gray-400'>Subtotal:</span>
                    <span>${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-gray-500 dark:text-gray-400'>Descuento:</span>
                    <span className='text-red-600'>
                      -${totals.discount.toFixed(2)}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-gray-500 dark:text-gray-400'>IVA:</span>
                    <span>${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className='flex justify-between font-bold text-lg pt-2 border-t'>
                    <span>Total:</span>
                    <span className='text-blue-600'>
                      ${totals.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notas */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Notas (visibles para proveedor)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Instrucciones o comentarios para el proveedor...'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Notas Internas
                </label>
                <textarea
                  value={formData.internalNotes}
                  onChange={(e) =>
                    setFormData({ ...formData, internalNotes: e.target.value })
                  }
                  rows={3}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Notas internas (no visibles al proveedor)...'
                />
              </div>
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
            disabled={
              saving || formData.details.length === 0 || !formData.supplierId
            }
            className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg shadow-lg shadow-blue-600/20 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {saving ? "Guardando..." : order ? "Actualizar" : "Crear Orden"}
          </button>
        </div>
      </motion.div>

      {/* Modal de Proveedor Rápido */}
      <AnimatePresence>
        {showQuickSupplier && (
          <QuickSupplierModal
            isOpen={showQuickSupplier}
            onClose={() => setShowQuickSupplier(false)}
            onSave={handleQuickSupplierCreated}
          />
        )}
      </AnimatePresence>

      {/* Modal de Producto Rápido */}
      <AnimatePresence>
        {showQuickProduct && (
          <QuickProductModal
            isOpen={showQuickProduct}
            onClose={() => setShowQuickProduct(false)}
            onSave={handleQuickProductCreated}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ==================== COMPONENTE PRINCIPAL ====================
export const OrdenesCompraView = () => {
  const {
    orders,
    loading,
    createOrder,
    updateOrder,
    deleteOrder,
    submitOrder,
    approveOrder,
    rejectOrder,
    sendOrder,
    cancelOrder,
    duplicateOrder,
  } = usePurchaseOrders();

  const {
    suppliers,
    loadSuppliersList,
    createSupplier,
    loading: loadingSuppliers,
  } = useSuppliers(false);
  const { products, createProduct, fetchProducts } = useProducts();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [suppliersList, setSuppliersList] = useState([]);

  // Cargar proveedores al montar el componente
  useEffect(() => {
    const loadData = async () => {
      try {
        const list = await loadSuppliersList();
        console.log("📦 Proveedores cargados:", list?.length || 0);
        setSuppliersList(list || []);
      } catch (err) {
        console.error("Error cargando proveedores:", err);
      }
    };
    loadData();
  }, [loadSuppliersList]);

  // Recargar lista de proveedores
  const reloadSuppliers = async () => {
    try {
      const list = await loadSuppliersList();
      setSuppliersList(list || []);
      return list;
    } catch (err) {
      console.error("Error recargando proveedores:", err);
      return [];
    }
  };

  // Crear proveedor rápido desde el modal de orden
  const handleCreateQuickSupplier = async (supplierData) => {
    try {
      const newSupplier = await createSupplier(supplierData);
      alert.success(
        `Proveedor "${newSupplier.business_name || newSupplier.trade_name}" creado correctamente`,
      );
      // Actualizar la lista de proveedores
      await reloadSuppliers();
      return newSupplier;
    } catch (err) {
      alert.error(
        "Error al crear proveedor: " + (err.message || "Error desconocido"),
      );
      throw err;
    }
  };

  // Crear producto rápido desde el modal de orden
  const handleCreateQuickProduct = async (productData) => {
    try {
      const result = await createProduct(productData);
      const newProduct = result.data || result;
      alert.success(`Producto "${newProduct.name}" creado correctamente`);
      // Recargar la lista de productos
      await fetchProducts();
      return newProduct;
    } catch (err) {
      alert.error(
        "Error al crear producto: " + (err.message || "Error desconocido"),
      );
      throw err;
    }
  };

  // Filtrar órdenes
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      searchTerm === "" ||
      order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.supplier?.business_name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || order.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleSave = async (data) => {
    try {
      if (selected) {
        await updateOrder(selected.id, data);
        alert.success("Orden actualizada correctamente");
      } else {
        await createOrder(data);
        alert.success("Orden creada correctamente");
      }
      setShowModal(false);
      setSelected(null);
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    }
  };

  const handleDelete = async (order) => {
    await confirmDelete(`la orden ${order.orderNumber}`, async () => {
      try {
        await deleteOrder(order.id);
        alert.success("Orden eliminada");
      } catch (err) {
        alert.error("Error: " + (err.message || "Error desconocido"));
        throw err;
      }
    });
  };

  const handleAction = async (action, order, reason = null) => {
    try {
      switch (action) {
        case "submit":
          await submitOrder(order.id);
          alert.success("Orden enviada a aprobación");
          break;
        case "approve":
          await approveOrder(order.id);
          alert.success("Orden aprobada");
          break;
        case "reject":
          const rejectReason = prompt("Motivo del rechazo:");
          if (rejectReason) {
            await rejectOrder(order.id, rejectReason);
            alert.success("Orden rechazada");
          }
          break;
        case "send":
          await sendOrder(order.id);
          alert.success("Orden enviada al proveedor");
          break;
        case "cancel":
          const cancelReason = prompt("Motivo de cancelación:");
          if (cancelReason) {
            await cancelOrder(order.id, cancelReason);
            alert.success("Orden cancelada");
          }
          break;
        case "duplicate":
          await duplicateOrder(order.id);
          alert.success("Orden duplicada");
          break;
      }
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    }
  };

  // Generar y descargar PDF
  const handleDownloadPDF = async (order) => {
    try {
      alert.info("Generando PDF...");

      // Información de la empresa (puedes obtenerla de un contexto o config)
      const companyInfo = {
        name: "SPLENDID FARMS",
        address: "Dirección de la empresa",
        phone: "Tel: (000) 000-0000",
        email: "contacto@splendidfarms.com",
      };

      // Generar el blob del PDF
      const blob = await pdf(
        <PurchaseOrderPDF order={order} companyInfo={companyInfo} />,
      ).toBlob();

      // Crear link de descarga
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${order.order_number || order.orderNumber || "orden"}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert.success("PDF descargado correctamente");
    } catch (err) {
      console.error("Error al generar PDF:", err);
      alert.error(
        "Error al generar el PDF: " + (err.message || "Error desconocido"),
      );
    }
  };

  const formatCurrency = (value, currency = "MXN") => {
    if (!value) return "$0.00";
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

  if (loading) {
    return <LoadingScreen message='Cargando órdenes de compra...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <ShoppingCart className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Órdenes de Compra
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {filteredOrders.length} orden(es) encontrada(s)
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setSelected(null);
            setShowModal(true);
          }}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Orden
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
            className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500'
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

      {/* Lista de órdenes */}
      <div className='space-y-3'>
        {filteredOrders.length === 0 ? (
          <Card className='p-12 text-center'>
            <ShoppingCart className='w-16 h-16 mx-auto text-gray-300 mb-4' />
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
              No hay órdenes de compra
            </h3>
            <p className='text-gray-500 dark:text-gray-400 mb-4'>
              {searchTerm
                ? "No se encontraron órdenes con los filtros aplicados"
                : "Comienza creando tu primera orden de compra"}
            </p>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const statusConfig =
              STATUS_CONFIG[order.status] || STATUS_CONFIG.draft;
            const StatusIcon = statusConfig.icon;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className='overflow-hidden'>
                  <div
                    className='p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                    onClick={() =>
                      setExpandedId(expandedId === order.id ? null : order.id)
                    }
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-4'>
                        <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center'>
                          <ShoppingCart className='w-6 h-6 text-blue-600' />
                        </div>
                        <div>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-semibold text-gray-900 dark:text-white'>
                              {order.order_number || order.orderNumber}
                            </h3>
                            <Badge variant={statusConfig.color}>
                              <StatusIcon className='w-3 h-3 mr-1' />
                              {statusConfig.label}
                            </Badge>
                          </div>
                          <p className='text-sm text-gray-500 dark:text-gray-400'>
                            {order.supplier?.trade_name ||
                              order.supplier?.business_name}
                            {" • "}
                            {formatDate(order.order_date)}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-4'>
                        <div className='text-right'>
                          <p className='text-lg font-bold text-gray-900 dark:text-white'>
                            {formatCurrency(
                              order.total_amount || order.totalAmount,
                              order.currency_code || order.currencyCode,
                            )}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                            {order.details?.length || 0} producto(s)
                          </p>
                        </div>
                        {expandedId === order.id ? (
                          <ChevronUp className='w-5 h-5 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-5 h-5 text-gray-400' />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acciones y detalles expandidos */}
                  {expandedId === order.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className='border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-4'
                    >
                      {/* Acciones según estado */}
                      <div className='flex flex-wrap gap-2 mb-4'>
                        {order.status === "draft" && (
                          <>
                            <Button
                              size='sm'
                              onClick={() => {
                                setSelected(order);
                                setShowModal(true);
                              }}
                            >
                              <Edit className='w-4 h-4 mr-1' /> Editar
                            </Button>
                            <Button
                              size='sm'
                              variant='primary'
                              className='bg-blue-600'
                              onClick={() => handleAction("submit", order)}
                            >
                              <Send className='w-4 h-4 mr-1' /> Enviar a
                              Aprobación
                            </Button>
                            <Button
                              size='sm'
                              variant='error'
                              onClick={() => handleDelete(order)}
                            >
                              <Trash2 className='w-4 h-4 mr-1' /> Eliminar
                            </Button>
                          </>
                        )}
                        {order.status === "pending" && (
                          <>
                            <Button
                              size='sm'
                              variant='success'
                              onClick={() => handleAction("approve", order)}
                            >
                              <Check className='w-4 h-4 mr-1' /> Aprobar
                            </Button>
                            <Button
                              size='sm'
                              variant='error'
                              onClick={() => handleAction("reject", order)}
                            >
                              <X className='w-4 h-4 mr-1' /> Rechazar
                            </Button>
                          </>
                        )}
                        {order.status === "approved" && (
                          <Button
                            size='sm'
                            variant='primary'
                            className='bg-blue-600'
                            onClick={() => handleAction("send", order)}
                          >
                            <Send className='w-4 h-4 mr-1' /> Enviar a Proveedor
                          </Button>
                        )}
                        {["draft", "pending", "approved", "sent"].includes(
                          order.status,
                        ) && (
                          <Button
                            size='sm'
                            variant='secondary'
                            onClick={() => handleAction("cancel", order)}
                          >
                            <X className='w-4 h-4 mr-1' /> Cancelar
                          </Button>
                        )}
                        <Button
                          size='sm'
                          variant='secondary'
                          onClick={() => handleAction("duplicate", order)}
                        >
                          <Copy className='w-4 h-4 mr-1' /> Duplicar
                        </Button>
                        <Button
                          size='sm'
                          variant='primary'
                          className='bg-red-600 hover:bg-red-700'
                          onClick={() => handleDownloadPDF(order)}
                        >
                          <Download className='w-4 h-4 mr-1' /> PDF
                        </Button>
                      </div>

                      {/* Info adicional */}
                      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4'>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>Fecha esperada:</span>
                          <span className='ml-2 font-medium'>
                            {formatDate(
                              order.expected_date || order.expectedDate,
                            )}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>Días crédito:</span>
                          <span className='ml-2 font-medium'>
                            {order.payment_terms ?? order.paymentTerms ?? 0}
                          </span>
                        </div>
                        <div>
                          <span className='text-gray-500 dark:text-gray-400'>Creado por:</span>
                          <span className='ml-2 font-medium'>
                            {order.created_by_user?.name ||
                              order.createdByUser?.name ||
                              "-"}
                          </span>
                        </div>
                      </div>

                      {/* Información de autorización */}
                      {(order.requested_by ||
                        order.department_head ||
                        order.authorized_by_name) && (
                        <div className='border-t border-gray-200 dark:border-gray-700 pt-4 mt-2'>
                          <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                            <FileText className='w-4 h-4 text-blue-600' />
                            Autorización del Documento
                          </h4>
                          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 text-sm'>
                            <div>
                              <span className='text-gray-500 dark:text-gray-400'>
                                Solicitado por:
                              </span>
                              <span className='ml-2 font-medium'>
                                {order.requested_by || "-"}
                              </span>
                            </div>
                            <div>
                              <span className='text-gray-500 dark:text-gray-400'>
                                Jefe de Área:
                              </span>
                              <span className='ml-2 font-medium'>
                                {order.department_head || "-"}
                              </span>
                            </div>
                            <div>
                              <span className='text-gray-500 dark:text-gray-400'>
                                Autorizado por:
                              </span>
                              <span className='ml-2 font-medium'>
                                {order.authorized_by_name || "-"}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Detalle de productos */}
                      {order.details && order.details.length > 0 && (
                        <div className='border-t border-gray-200 dark:border-gray-700 pt-4 mt-2'>
                          <h4 className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                            <Package className='w-4 h-4 text-blue-600' />
                            Productos ({order.details.length})
                          </h4>
                          <div className='overflow-x-auto'>
                            <table className='w-full text-sm'>
                              <thead className='bg-gray-100 dark:bg-gray-700'>
                                <tr>
                                  <th className='px-3 py-2 text-left'>
                                    Producto
                                  </th>
                                  <th className='px-3 py-2 text-right'>
                                    Cantidad
                                  </th>
                                  <th className='px-3 py-2 text-right'>
                                    Precio
                                  </th>
                                  <th className='px-3 py-2 text-right'>
                                    Total
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {order.details.map((detail, idx) => (
                                  <tr
                                    key={detail.id || idx}
                                    className='border-b border-gray-100 dark:border-gray-700'
                                  >
                                    <td className='px-3 py-2'>
                                      {detail.product?.name ||
                                        detail.productName ||
                                        "Producto"}
                                    </td>
                                    <td className='px-3 py-2 text-right'>
                                      {detail.quantity_ordered ||
                                        detail.quantityOrdered}
                                    </td>
                                    <td className='px-3 py-2 text-right'>
                                      {formatCurrency(
                                        detail.unit_price || detail.unitPrice,
                                      )}
                                    </td>
                                    <td className='px-3 py-2 text-right font-medium'>
                                      {formatCurrency(
                                        detail.line_total || detail.lineTotal,
                                      )}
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
      <OrderFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelected(null);
        }}
        order={selected}
        suppliers={suppliersList.length > 0 ? suppliersList : suppliers}
        products={products}
        onSave={handleSave}
        onCreateSupplier={handleCreateQuickSupplier}
        onCreateProduct={handleCreateQuickProduct}
      />
    </div>
  );
};

export default OrdenesCompraView;

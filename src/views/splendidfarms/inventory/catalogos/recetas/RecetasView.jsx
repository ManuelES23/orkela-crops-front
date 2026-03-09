import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ChefHat,
  Package,
  X,
  Eye,
  Calculator,
} from "lucide-react";
import {
  useRecipes,
  useProducts,
  useProductCategories,
  useUnitsOfMeasure,
} from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

// ── Constantes ──────────────────────────────────────────────

const STATUS_CONFIG = {
  draft: { label: "Borrador", variant: "default", color: "gray" },
  active: { label: "Activa", variant: "success", color: "green" },
  inactive: { label: "Inactiva", variant: "warning", color: "yellow" },
  archived: { label: "Archivada", variant: "danger", color: "red" },
};

// ── Modal de formulario de Receta ───────────────────────────

const RecipeFormModal = ({
  isOpen,
  onClose,
  recipe,
  categories,
  products,
  units,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    outputProductId: "",
    outputQuantity: 1,
    outputUnitId: "",
    status: "draft",
    version: "1.0",
    notes: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (recipe) {
      setFormData({
        name: recipe.name || "",
        description: recipe.description || "",
        categoryId: recipe.categoryId || recipe.category?.id || "",
        outputProductId:
          recipe.outputProductId || recipe.outputProduct?.id || "",
        outputQuantity: recipe.outputQuantity || 1,
        outputUnitId: recipe.outputUnitId || recipe.outputUnit?.id || "",
        status: recipe.status || "draft",
        version: recipe.version || "1.0",
        notes: recipe.notes || "",
        isActive: recipe.isActive ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        categoryId: "",
        outputProductId: "",
        outputQuantity: 1,
        outputUnitId: "",
        status: "draft",
        version: "1.0",
        notes: "",
        isActive: true,
      });
    }
  }, [recipe]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  // Productos terminados (finished_good / product)
  const outputProducts = products.filter(
    (p) =>
      p.productType === "finished_good" ||
      p.productType === "product" ||
      !p.productType,
  );

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Encabezado */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-orange-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {recipe ? "Editar Receta" : "Nueva Receta"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Contenido con scroll */}
        <div className='overflow-y-auto flex-1 p-6'>
          <form onSubmit={handleSubmit} className='space-y-5'>
            {/* Nombre */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Nombre de la receta <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                placeholder='Ej: Caja Elote Premium 20lb'
                required
              />
            </div>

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
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                rows={3}
                placeholder='Descripción de la receta de empaque...'
              />
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              {/* Categoría */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Categoría
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                >
                  <option value=''>Sin categoría</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Estado
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                >
                  {Object.entries(STATUS_CONFIG).map(([value, cfg]) => (
                    <option key={value} value={value}>
                      {cfg.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Producto de salida */}
            <div className='p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800'>
              <h3 className='text-sm font-semibold text-amber-800 dark:text-amber-300 mb-3'>
                Producto terminado (salida)
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div className='md:col-span-1'>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Producto
                  </label>
                  <select
                    value={formData.outputProductId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        outputProductId: e.target.value,
                      })
                    }
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  >
                    <option value=''>Seleccionar...</option>
                    {outputProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} - {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Cantidad producida
                  </label>
                  <input
                    type='number'
                    step='0.0001'
                    min='0.0001'
                    value={formData.outputQuantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        outputQuantity: e.target.value,
                      })
                    }
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  />
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Unidad
                  </label>
                  <select
                    value={formData.outputUnitId}
                    onChange={(e) =>
                      setFormData({ ...formData, outputUnitId: e.target.value })
                    }
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  >
                    <option value=''>Seleccionar...</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.abbreviation})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              {/* Versión */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Versión
                </label>
                <input
                  type='text'
                  value={formData.version}
                  onChange={(e) =>
                    setFormData({ ...formData, version: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  placeholder='1.0'
                />
              </div>

              {/* Activa */}
              <div className='flex items-end'>
                <label className='flex items-center gap-2 cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className='w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500'
                  />
                  <span className='text-sm text-gray-700 dark:text-gray-300'>
                    Receta activa
                  </span>
                </label>
              </div>
            </div>

            {/* Notas */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Notas
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                rows={2}
                placeholder='Notas adicionales...'
              />
            </div>
          </form>
        </div>

        {/* Footer */}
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
            disabled={saving || !formData.name}
            className='px-6 py-2.5 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-amber-600/20'
          >
            {saving ? "Guardando..." : recipe ? "Actualizar" : "Crear Receta"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Modal de detalle de Receta (con ingredientes) ───────────

const RecipeDetailModal = ({
  isOpen,
  onClose,
  recipe,
  products,
  units,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onRecalculate,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    productId: "",
    quantity: "",
    unitId: "",
    wastePercentage: 0,
    costPerUnit: "",
    isOptional: false,
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const resetNewItem = () => {
    setNewItem({
      productId: "",
      quantity: "",
      unitId: "",
      wastePercentage: 0,
      costPerUnit: "",
      isOptional: false,
      notes: "",
    });
    setShowAddForm(false);
  };

  const handleAddItem = async () => {
    if (!newItem.productId || !newItem.quantity) return;
    setSaving(true);
    try {
      await onAddItem(recipe.id, newItem);
      alert.success("Ingrediente agregado");
      resetNewItem();
    } catch (err) {
      alert.error(err.message || "Error al agregar ingrediente");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateItem = async (itemId, data) => {
    setSaving(true);
    try {
      await onUpdateItem(recipe.id, itemId, data);
      alert.success("Ingrediente actualizado");
      setEditingItem(null);
    } catch (err) {
      alert.error(err.message || "Error al actualizar");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    const confirmed = await confirmDelete(
      "¿Eliminar este ingrediente de la receta?",
    );
    if (!confirmed) return;
    try {
      await onDeleteItem(recipe.id, itemId);
      alert.success("Ingrediente eliminado");
    } catch (err) {
      alert.error(err.message || "Error al eliminar");
    }
  };

  // Productos disponibles (excluir los que ya están en la receta)
  const existingProductIds = (recipe?.items || []).map(
    (i) => i.product?.id || i.productId,
  );
  const availableProducts = products.filter(
    (p) => !existingProductIds.includes(p.id),
  );

  // Auto-fill cost cuando se selecciona producto
  const handleProductSelect = (productId) => {
    const product = products.find((p) => p.id === parseInt(productId));
    setNewItem({
      ...newItem,
      productId,
      costPerUnit: product?.costPrice || "",
      unitId: product?.unitId || product?.unit?.id || "",
    });
  };

  if (!isOpen || !recipe) return null;

  const statusCfg = STATUS_CONFIG[recipe.status] || STATUS_CONFIG.draft;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-orange-100 dark:from-gray-800 dark:to-gray-700'>
          <div>
            <div className='flex items-center gap-3'>
              <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
                {recipe.name}
              </h2>
              <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
            </div>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
              {recipe.code} • Versión {recipe.version}
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Content */}
        <div className='overflow-y-auto flex-1 p-6 space-y-6'>
          {/* Info de salida */}
          {recipe.outputProduct && (
            <div className='p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800'>
              <h3 className='text-sm font-semibold text-amber-800 dark:text-amber-300 mb-2'>
                Producto terminado
              </h3>
              <div className='flex items-center gap-4 text-sm text-gray-700 dark:text-gray-300'>
                <span className='font-medium'>
                  {recipe.outputProduct.code} - {recipe.outputProduct.name}
                </span>
                <span>
                  Cantidad: {recipe.outputQuantity}{" "}
                  {recipe.outputUnit?.abbreviation || ""}
                </span>
              </div>
            </div>
          )}

          {/* Resumen de costos */}
          <div className='grid grid-cols-3 gap-4'>
            <div className='p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                Ingredientes
              </p>
              <p className='text-xl font-bold text-gray-800 dark:text-white'>
                {recipe.items?.length || recipe.itemsCount || 0}
              </p>
            </div>
            <div className='p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                Costo estimado
              </p>
              <p className='text-xl font-bold text-green-600 dark:text-green-400'>
                ${parseFloat(recipe.estimatedCost || 0).toFixed(2)}
              </p>
            </div>
            <div className='p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center'>
              <p className='text-xs text-gray-500 dark:text-gray-400'>
                Costo por unidad
              </p>
              <p className='text-xl font-bold text-blue-600 dark:text-blue-400'>
                $
                {recipe.outputQuantity > 0
                  ? (
                      parseFloat(recipe.estimatedCost || 0) /
                      parseFloat(recipe.outputQuantity || 1)
                    ).toFixed(2)
                  : "0.00"}
              </p>
            </div>
          </div>

          {/* Lista de ingredientes */}
          <div>
            <div className='flex items-center justify-between mb-3'>
              <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>
                Ingredientes
              </h3>
              <div className='flex gap-2'>
                <button
                  onClick={() => onRecalculate(recipe.id)}
                  className='flex items-center gap-1 px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
                >
                  <Calculator className='w-3.5 h-3.5' />
                  Recalcular
                </button>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className='flex items-center gap-1 px-3 py-1.5 text-xs bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors'
                >
                  <Plus className='w-3.5 h-3.5' />
                  Agregar
                </button>
              </div>
            </div>

            {/* Form para agregar item */}
            <AnimatePresence>
              {showAddForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className='mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800'
                >
                  <div className='grid grid-cols-12 gap-3'>
                    <div className='col-span-4'>
                      <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                        Producto *
                      </label>
                      <select
                        value={newItem.productId}
                        onChange={(e) => handleProductSelect(e.target.value)}
                        className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
                      >
                        <option value=''>Seleccionar...</option>
                        {availableProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.code} - {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className='col-span-2'>
                      <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                        Cantidad *
                      </label>
                      <input
                        type='number'
                        step='0.0001'
                        min='0.0001'
                        value={newItem.quantity}
                        onChange={(e) =>
                          setNewItem({ ...newItem, quantity: e.target.value })
                        }
                        className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
                      />
                    </div>
                    <div className='col-span-2'>
                      <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                        Unidad
                      </label>
                      <select
                        value={newItem.unitId}
                        onChange={(e) =>
                          setNewItem({ ...newItem, unitId: e.target.value })
                        }
                        className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
                      >
                        <option value=''>-</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.abbreviation}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className='col-span-2'>
                      <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                        Costo unit.
                      </label>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        value={newItem.costPerUnit}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            costPerUnit: e.target.value,
                          })
                        }
                        className='w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg'
                      />
                    </div>
                    <div className='col-span-2 flex items-end gap-2'>
                      <button
                        onClick={handleAddItem}
                        disabled={
                          saving || !newItem.productId || !newItem.quantity
                        }
                        className='flex-1 px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors'
                      >
                        {saving ? "..." : "Agregar"}
                      </button>
                      <button
                        onClick={resetNewItem}
                        className='px-2 py-1.5 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                      >
                        <X className='w-4 h-4' />
                      </button>
                    </div>
                  </div>
                  <div className='mt-2 flex items-center gap-4'>
                    <label className='flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400'>
                      <span>Merma %</span>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        max='100'
                        value={newItem.wastePercentage}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            wastePercentage: e.target.value,
                          })
                        }
                        className='w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded'
                      />
                    </label>
                    <label className='flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400'>
                      <input
                        type='checkbox'
                        checked={newItem.isOptional}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            isOptional: e.target.checked,
                          })
                        }
                        className='rounded border-gray-300 text-amber-600'
                      />
                      Opcional
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tabla de items */}
            <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
              <table className='w-full'>
                <thead className='bg-gray-50 dark:bg-gray-700/50'>
                  <tr>
                    <th className='px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Producto
                    </th>
                    <th className='px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Cantidad
                    </th>
                    <th className='px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Unidad
                    </th>
                    <th className='px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Merma %
                    </th>
                    <th className='px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Costo Unit.
                    </th>
                    <th className='px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Subtotal
                    </th>
                    <th className='px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase'>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {(recipe.items || []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'
                      >
                        No hay ingredientes. Haz clic en "Agregar" para
                        comenzar.
                      </td>
                    </tr>
                  ) : (
                    recipe.items.map((item) => {
                      const qty = parseFloat(item.quantity || 0);
                      const waste = parseFloat(item.wastePercentage || 0);
                      const cost = parseFloat(item.costPerUnit || 0);
                      const subtotal = qty * (1 + waste / 100) * cost;

                      return (
                        <tr
                          key={item.id}
                          className='hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                        >
                          <td className='px-4 py-2.5'>
                            <div className='flex items-center gap-2'>
                              <Package className='w-4 h-4 text-gray-400' />
                              <div>
                                <p className='text-sm font-medium text-gray-800 dark:text-white'>
                                  {item.product?.name || "—"}
                                </p>
                                <p className='text-xs text-gray-500 dark:text-gray-400'>
                                  {item.product?.code || ""}
                                  {item.isOptional && (
                                    <span className='ml-1 text-amber-600 dark:text-amber-400'>
                                      (opcional)
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className='px-4 py-2.5 text-right text-sm text-gray-700 dark:text-gray-300'>
                            {qty}
                          </td>
                          <td className='px-4 py-2.5 text-center text-sm text-gray-500 dark:text-gray-400'>
                            {item.unit?.abbreviation || "—"}
                          </td>
                          <td className='px-4 py-2.5 text-right text-sm text-gray-500 dark:text-gray-400'>
                            {waste > 0 ? `${waste}%` : "—"}
                          </td>
                          <td className='px-4 py-2.5 text-right text-sm text-gray-700 dark:text-gray-300'>
                            ${cost.toFixed(2)}
                          </td>
                          <td className='px-4 py-2.5 text-right text-sm font-medium text-gray-800 dark:text-white'>
                            ${subtotal.toFixed(2)}
                          </td>
                          <td className='px-4 py-2.5 text-center'>
                            <div className='flex items-center justify-center gap-1'>
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className='p-1 text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors'
                                title='Eliminar'
                              >
                                <Trash2 className='w-4 h-4' />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {(recipe.items || []).length > 0 && (
                  <tfoot className='bg-gray-50 dark:bg-gray-700/50'>
                    <tr>
                      <td
                        colSpan={5}
                        className='px-4 py-2.5 text-right text-sm font-semibold text-gray-700 dark:text-gray-300'
                      >
                        Total estimado:
                      </td>
                      <td className='px-4 py-2.5 text-right text-sm font-bold text-green-600 dark:text-green-400'>
                        ${parseFloat(recipe.estimatedCost || 0).toFixed(2)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Notas */}
            {recipe.notes && (
              <div className='mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                <p className='text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                  Notas:
                </p>
                <p className='text-sm text-gray-700 dark:text-gray-300'>
                  {recipe.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            onClick={onClose}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium'
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Vista principal ─────────────────────────────────────────

const RecetasView = () => {
  const {
    recipes,
    loading,
    fetchRecipes,
    fetchRecipe,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    addItem,
    updateItem,
    deleteItem,
    recalculateCost,
  } = useRecipes();

  const { products } = useProducts();
  const { categories } = useProductCategories();
  const { units } = useUnitsOfMeasure();

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [detailRecipe, setDetailRecipe] = useState(null);

  // Filtrar recetas
  const filtered = recipes.filter((r) => {
    const matchSearch =
      !search ||
      r.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.code?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreate = () => {
    setSelectedRecipe(null);
    setIsFormOpen(true);
  };

  const handleEdit = (recipe) => {
    setSelectedRecipe(recipe);
    setIsFormOpen(true);
  };

  const handleView = async (recipe) => {
    try {
      const full = await fetchRecipe(recipe.id);
      setDetailRecipe(full);
      setIsDetailOpen(true);
    } catch {
      alert.error("Error al cargar detalle de la receta");
    }
  };

  const handleSave = async (formData) => {
    try {
      if (selectedRecipe) {
        await updateRecipe(selectedRecipe.id, formData);
        alert.success("Receta actualizada correctamente");
      } else {
        await createRecipe(formData);
        alert.success("Receta creada correctamente");
      }
      setIsFormOpen(false);
      fetchRecipes();
    } catch (err) {
      alert.error(err.message || "Error al guardar la receta");
      throw err;
    }
  };

  const handleDelete = async (recipe) => {
    const confirmed = await confirmDelete(
      `¿Eliminar la receta "${recipe.name}"?`,
    );
    if (!confirmed) return;
    try {
      await deleteRecipe(recipe.id);
      alert.success("Receta eliminada correctamente");
    } catch (err) {
      alert.error(err.message || "Error al eliminar la receta");
    }
  };

  // Handler para recalcular y refrescar el detalle
  const handleRecalculate = async (recipeId) => {
    try {
      await recalculateCost(recipeId);
      const full = await fetchRecipe(recipeId);
      setDetailRecipe(full);
      fetchRecipes();
      alert.success("Costo recalculado");
    } catch {
      alert.error("Error al recalcular");
    }
  };

  // Handlers para items que refrescan el detalle
  const handleAddItem = async (recipeId, itemData) => {
    await addItem(recipeId, itemData);
    const full = await fetchRecipe(recipeId);
    setDetailRecipe(full);
    fetchRecipes();
  };

  const handleUpdateItem = async (recipeId, itemId, itemData) => {
    await updateItem(recipeId, itemId, itemData);
    const full = await fetchRecipe(recipeId);
    setDetailRecipe(full);
    fetchRecipes();
  };

  const handleDeleteItem = async (recipeId, itemId) => {
    await deleteItem(recipeId, itemId);
    const full = await fetchRecipe(recipeId);
    setDetailRecipe(full);
    fetchRecipes();
  };

  if (loading && recipes.length === 0) {
    return <LoadingScreen message='Cargando recetas...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ChefHat"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Recetas"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {recipes.length} recetas registradas
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all hover:shadow-xl hover:shadow-amber-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Receta
        </button>
      </div>

      {/* Filtros */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar recetas por nombre o código...'
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estados</option>
            {Object.entries(STATUS_CONFIG).map(([value, cfg]) => (
              <option key={value} value={value}>
                {cfg.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Grid de recetas */}
      {filtered.length === 0 ? (
        <Card>
          <div className='p-12 text-center'>
            <ChefHat className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || statusFilter
                ? "No se encontraron recetas con esos filtros"
                : "No hay recetas creadas"}
            </h3>
            <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
              {!search &&
                !statusFilter &&
                "Crea tu primera receta de producción"}
            </p>
            {!search && !statusFilter && (
              <button
                onClick={handleCreate}
                className='mt-4 flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nueva Receta
              </button>
            )}
          </div>
        </Card>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {filtered.map((recipe) => {
            const statusCfg =
              STATUS_CONFIG[recipe.status] || STATUS_CONFIG.draft;
            return (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow group'
              >
                {/* Card header */}
                <div className='p-4 border-b border-gray-100 dark:border-gray-700'>
                  <div className='flex items-start justify-between'>
                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-2 mb-1'>
                        <ChefHat className='w-4 h-4 text-amber-500 shrink-0' />
                        <h3 className='font-semibold text-gray-800 dark:text-white truncate'>
                          {recipe.name}
                        </h3>
                      </div>
                      <p className='text-xs text-gray-500 dark:text-gray-400'>
                        {recipe.code} • v{recipe.version}
                      </p>
                    </div>
                    <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                  </div>
                  {recipe.description && (
                    <p className='text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2'>
                      {recipe.description}
                    </p>
                  )}
                </div>

                {/* Card body */}
                <div className='p-4 space-y-2'>
                  {recipe.outputProduct && (
                    <div className='flex items-center gap-2 text-sm'>
                      <Package className='w-4 h-4 text-gray-400' />
                      <span className='text-gray-600 dark:text-gray-400'>
                        Produce:
                      </span>
                      <span className='font-medium text-gray-800 dark:text-gray-200 truncate'>
                        {recipe.outputProduct.name}
                      </span>
                    </div>
                  )}
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-gray-500 dark:text-gray-400'>
                      {recipe.itemsCount || 0} ingredientes
                    </span>
                    {recipe.estimatedCost > 0 && (
                      <span className='font-semibold text-green-600 dark:text-green-400'>
                        ${parseFloat(recipe.estimatedCost).toFixed(2)}
                      </span>
                    )}
                  </div>
                  {recipe.category && (
                    <div className='text-xs text-gray-500 dark:text-gray-400'>
                      Categoría: {recipe.category.name}
                    </div>
                  )}
                </div>

                {/* Card footer */}
                <div className='px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity'>
                  <button
                    onClick={() => handleView(recipe)}
                    className='p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                    title='Ver detalle'
                  >
                    <Eye className='w-4 h-4' />
                  </button>
                  <button
                    onClick={() => handleEdit(recipe)}
                    className='p-2 text-gray-500 hover:text-amber-600 dark:text-gray-400 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors'
                    title='Editar'
                  >
                    <Edit className='w-4 h-4' />
                  </button>
                  <button
                    onClick={() => handleDelete(recipe)}
                    className='p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                    title='Eliminar'
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modales */}
      <RecipeFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        recipe={selectedRecipe}
        categories={categories}
        products={products}
        units={units}
        onSave={handleSave}
      />

      <RecipeDetailModal
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailRecipe(null);
        }}
        recipe={detailRecipe}
        products={products}
        units={units}
        onAddItem={handleAddItem}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
        onRecalculate={handleRecalculate}
      />
    </div>
  );
};

export default RecetasView;

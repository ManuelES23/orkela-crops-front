import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Package, X, Download, Check } from "lucide-react";
import {
  useProducts,
  useProductCategories,
  useUnitsOfMeasure,
  useBrands,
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
  Modal,
} from "../../../../../components/sistema";
import { formatMoney } from "../../../../../utils/numberFormat";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const ProductFormModal = ({
  isOpen,
  onClose,
  product,
  categories,
  units,
  brands,
  onSave,
  onCreateBrand,
}) => {
  const [showBrandInput, setShowBrandInput] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [creatingBrand, setCreatingBrand] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    brandId: "",
    description: "",
    categoryId: "",
    unitId: "",
    productType: "product",
    trackInventory: true,
    trackLots: false,
    trackSerials: false,
    trackExpiry: false,
    minStock: 0,
    maxStock: "",
    reorderPoint: "",
    costPrice: 0,
    salePrice: 0,
    costMethod: "average",
    isForSale: false,
    isActive: true,
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        brandId: product.brandId || product.brand?.id || "",
        description: product.description || "",
        categoryId: product.categoryId || "",
        unitId: product.unitId || "",
        productType: product.productType || "product",
        trackInventory: product.trackInventory ?? true,
        trackLots: product.trackLots ?? false,
        trackSerials: product.trackSerials ?? false,
        trackExpiry: product.trackExpiry ?? false,
        minStock: product.minStock || 0,
        maxStock: product.maxStock || "",
        reorderPoint: product.reorderPoint || "",
        costPrice: product.costPrice || 0,
        salePrice: product.salePrice || 0,
        costMethod: product.costMethod || "average",
        isForSale: product.isForSale ?? false,
        isActive: product.isActive ?? true,
      });
      setImagePreview(
        product.image ? `${API_URL}/storage/${product.image}` : null,
      );
    } else {
      setFormData({
        name: "",
        brandId: "",
        description: "",
        categoryId: "",
        unitId: "",
        productType: "product",
        trackInventory: true,
        trackLots: false,
        trackSerials: false,
        trackExpiry: false,
        minStock: 0,
        maxStock: "",
        reorderPoint: "",
        costPrice: 0,
        salePrice: 0,
        costMethod: "average",
        isForSale: false,
        isActive: true,
      });
      setImagePreview(null);
      setImage(null);
    }
  }, [product]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          const snakeKey = key.replace(
            /[A-Z]/g,
            (letter) => `_${letter.toLowerCase()}`,
          );
          // FormData convierte bool a "true"/"false" que Laravel rechaza; usar 1/0
          data.append(
            snakeKey,
            typeof value === "boolean" ? (value ? "1" : "0") : value,
          );
        }
      });

      if (image) {
        data.append("image", image);
      }

      await onSave(data);
    } finally {
      setSaving(false);
    }
  };

  const productTypes = [
    { value: "product", label: "Producto terminado" },
    { value: "raw_material", label: "Materia prima" },
    { value: "finished_good", label: "Producto elaborado" },
    { value: "consumable", label: "Consumible" },
    { value: "service", label: "Servicio" },
  ];

  const costMethods = [
    { value: "average", label: "Promedio ponderado" },
    { value: "fifo", label: "FIFO (Primero en entrar)" },
    { value: "lifo", label: "LIFO (Último en entrar)" },
    { value: "specific", label: "Identificación específica" },
  ];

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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {product ? "Editar Artículo" : "Nuevo Artículo"}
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
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              {/* Columna izquierda */}
              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Nombre <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Marca
                  </label>
                  {showBrandInput ? (
                    <div className='flex gap-2'>
                      <input
                        type='text'
                        value={newBrandName}
                        onChange={(e) => setNewBrandName(e.target.value)}
                        placeholder='Nombre de la marca'
                        className='flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                        autoFocus
                        onKeyDown={async (e) => {
                          if (e.key === "Enter" && newBrandName.trim()) {
                            e.preventDefault();
                            setCreatingBrand(true);
                            try {
                              const result = await onCreateBrand({
                                name: newBrandName.trim(),
                              });
                              if (result?.data) {
                                setFormData((prev) => ({
                                  ...prev,
                                  brandId: result.data.id,
                                }));
                              }
                              setNewBrandName("");
                              setShowBrandInput(false);
                            } finally {
                              setCreatingBrand(false);
                            }
                          } else if (e.key === "Escape") {
                            setShowBrandInput(false);
                            setNewBrandName("");
                          }
                        }}
                      />
                      <button
                        type='button'
                        disabled={!newBrandName.trim() || creatingBrand}
                        onClick={async () => {
                          if (!newBrandName.trim()) return;
                          setCreatingBrand(true);
                          try {
                            const result = await onCreateBrand({
                              name: newBrandName.trim(),
                            });
                            if (result?.data) {
                              setFormData((prev) => ({
                                ...prev,
                                brandId: result.data.id,
                              }));
                            }
                            setNewBrandName("");
                            setShowBrandInput(false);
                          } finally {
                            setCreatingBrand(false);
                          }
                        }}
                        className='px-3 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium'
                      >
                        {creatingBrand ? "..." : "Crear"}
                      </button>
                      <button
                        type='button'
                        onClick={() => {
                          setShowBrandInput(false);
                          setNewBrandName("");
                        }}
                        className='px-3 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm'
                      >
                        <X className='w-4 h-4' />
                      </button>
                    </div>
                  ) : (
                    <div className='flex gap-2'>
                      <select
                        value={formData.brandId}
                        onChange={(e) =>
                          setFormData({ ...formData, brandId: e.target.value })
                        }
                        className='flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                      >
                        <option value=''>-- Sin marca --</option>
                        {brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type='button'
                        onClick={() => setShowBrandInput(true)}
                        className='px-3 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium'
                        title='Agregar marca'
                      >
                        <Plus className='w-4 h-4' />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Categoría
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  >
                    <option value=''>-- Sin categoría --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.code} - {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Unidad de medida
                    </label>
                    <select
                      value={formData.unitId}
                      onChange={(e) =>
                        setFormData({ ...formData, unitId: e.target.value })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    >
                      <option value=''>-- Seleccionar --</option>
                      {units.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name} ({unit.abbreviation})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Tipo
                    </label>
                    <select
                      value={formData.productType}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          productType: e.target.value,
                        })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    >
                      {productTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Descripción
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-emerald-500'
                  />
                </div>
              </div>

              {/* Columna derecha */}
              <div className='space-y-4'>
                {/* Imagen */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Imagen
                  </label>
                  <div className='flex items-center gap-4'>
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt='Preview'
                        className='w-20 h-20 object-cover rounded-lg border'
                      />
                    )}
                    <input
                      type='file'
                      accept='image/*'
                      onChange={handleImageChange}
                      className='flex-1 text-sm'
                    />
                  </div>
                </div>

                {/* Control de inventario */}
                <div className='space-y-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg'>
                  <p className='font-medium text-sm text-gray-700 dark:text-gray-300'>
                    Control de inventario
                  </p>
                  <div className='grid grid-cols-2 gap-2'>
                    <label className='flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={formData.trackInventory}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            trackInventory: e.target.checked,
                          })
                        }
                        className='rounded text-emerald-600'
                      />
                      <span className='text-sm'>Controla stock</span>
                    </label>
                    <label className='flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={formData.trackLots}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            trackLots: e.target.checked,
                          })
                        }
                        className='rounded text-emerald-600'
                      />
                      <span className='text-sm'>Por lotes</span>
                    </label>
                    <label className='flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={formData.trackSerials}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            trackSerials: e.target.checked,
                          })
                        }
                        className='rounded text-emerald-600'
                      />
                      <span className='text-sm'>Por serie</span>
                    </label>
                    <label className='flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={formData.trackExpiry}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            trackExpiry: e.target.checked,
                          })
                        }
                        className='rounded text-emerald-600'
                      />
                      <span className='text-sm'>Por vencimiento</span>
                    </label>
                  </div>
                </div>

                {/* Stock mínimo/máximo */}
                <div className='grid grid-cols-3 gap-3'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Stock mín.
                    </label>
                    <input
                      type='number'
                      step='1'
                      min='0'
                      value={formData.minStock}
                      onChange={(e) =>
                        setFormData({ ...formData, minStock: e.target.value })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Stock máx.
                    </label>
                    <input
                      type='number'
                      step='1'
                      min='0'
                      value={formData.maxStock}
                      onChange={(e) =>
                        setFormData({ ...formData, maxStock: e.target.value })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Punto reorden
                    </label>
                    <input
                      type='number'
                      step='1'
                      min='0'
                      value={formData.reorderPoint}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          reorderPoint: e.target.value,
                        })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    />
                  </div>
                </div>

                {/* Precios y costos */}
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Costo
                    </label>
                    <input
                      type='number'
                      step='0.01'
                      min='0'
                      value={formData.costPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, costPrice: e.target.value })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Método costo
                    </label>
                    <select
                      value={formData.costMethod}
                      onChange={(e) =>
                        setFormData({ ...formData, costMethod: e.target.value })
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-emerald-500'
                    >
                      {costMethods.map((method) => (
                        <option key={method.value} value={method.value}>
                          {method.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Compra / Venta */}
                <div className='space-y-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg'>
                  <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={formData.isForSale}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isForSale: e.target.checked,
                          ...(!e.target.checked && { salePrice: 0 }),
                        })
                      }
                      className='rounded text-emerald-600'
                    />
                    <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                      Artículo de compra / venta
                    </span>
                  </label>
                  {formData.isForSale && (
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Precio de venta
                      </label>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        value={formData.salePrice}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            salePrice: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                             focus:ring-2 focus:ring-emerald-500'
                      />
                    </div>
                  )}
                </div>

                <div className='flex items-center gap-2'>
                  <input
                    type='checkbox'
                    id='isActive'
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className='rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500'
                  />
                  <label
                    htmlFor='isActive'
                    className='text-sm text-gray-700 dark:text-gray-300'
                  >
                    Artículo activo
                  </label>
                </div>
              </div>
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
            className='px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
          >
            {saving ? "Guardando..." : product ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Modal de importación de productos desde otras empresas ────────────
const ImportProductsModal = ({ isOpen, onClose, onImport, fetchAvailable }) => {
  const [available, setAvailable] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelected([]);
      setSearch("");
      loadAvailable();
    }
  }, [isOpen]);

  const loadAvailable = async () => {
    try {
      setLoading(true);
      const data = await fetchAvailable();
      setAvailable(data || []);
    } catch {
      setAvailable([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    const filtered = filteredAvailable.map((p) => p.id);
    const allSelected = filtered.every((id) => selected.includes(id));
    setSelected(
      allSelected
        ? selected.filter((id) => !filtered.includes(id))
        : [...new Set([...selected, ...filtered])],
    );
  };

  const handleImport = async () => {
    if (selected.length === 0) return;
    try {
      setImporting(true);
      await onImport(selected);
      onClose();
    } finally {
      setImporting(false);
    }
  };

  const filteredAvailable = available.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.code?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='Importar Artículos'
      size='lg'
    >
      <div className='space-y-4'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          Selecciona los artículos de otras empresas que deseas usar en esta
          empresa.
        </p>

        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder='Buscar por nombre, código o SKU...'
        />

        {loading ? (
          <div className='flex justify-center py-8'>
            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600' />
          </div>
        ) : filteredAvailable.length === 0 ? (
          <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
            <Package className='w-12 h-12 mx-auto mb-2 opacity-50' />
            <p>No hay artículos disponibles para importar</p>
          </div>
        ) : (
          <>
            <div className='flex items-center justify-between text-sm text-gray-500 dark:text-gray-400'>
              <button
                type='button'
                onClick={toggleAll}
                className='text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium'
              >
                {filteredAvailable.every((p) => selected.includes(p.id))
                  ? "Deseleccionar todos"
                  : "Seleccionar todos"}
              </button>
              <span>{selected.length} seleccionados</span>
            </div>

            <div className='max-h-[400px] overflow-y-auto border dark:border-gray-700 rounded-lg divide-y dark:divide-gray-700'>
              {filteredAvailable.map((product) => (
                <label
                  key={product.id}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                    selected.includes(product.id)
                      ? "bg-blue-50 dark:bg-blue-900/20"
                      : ""
                  }`}
                >
                  <input
                    type='checkbox'
                    checked={selected.includes(product.id)}
                    onChange={() => toggleSelect(product.id)}
                    className='rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                  />
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2'>
                      <span className='font-medium text-gray-900 dark:text-white truncate'>
                        {product.name}
                      </span>
                      <span className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                        {product.code}
                      </span>
                    </div>
                    {product.usedBy && product.usedBy.length > 0 && (
                      <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                        Usado por: {product.usedBy.join(", ")}
                      </p>
                    )}
                  </div>
                  <span className='text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded'>
                    {product.category?.name || "Sin categoría"}
                  </span>
                </label>
              ))}
            </div>
          </>
        )}

        <div className='flex justify-end gap-3 pt-2'>
          <button
            type='button'
            onClick={onClose}
            className='px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors'
          >
            Cancelar
          </button>
          <button
            type='button'
            onClick={handleImport}
            disabled={selected.length === 0 || importing}
            className='flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors'
          >
            <Check className='w-4 h-4' />
            {importing
              ? "Importando..."
              : `Importar ${selected.length > 0 ? `(${selected.length})` : ""}`}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export function ProductsView() {
  const {
    products,
    pagination,
    loading,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    fetchAvailableImports,
    importProducts,
    enterpriseSlug,
  } = useProducts();
  const { categories } = useProductCategories();
  const { units } = useUnitsOfMeasure();
  const { brands: brandsList, createBrand } = useBrands();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    categoryId: "",
    productType: "",
    activeOnly: true,
  });

  // Recargar productos cuando cambie el filtro activeOnly
  useEffect(() => {
    fetchProducts({ activeOnly: filters.activeOnly });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.activeOnly]);

  const handleCreate = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const handleDelete = (product) => {
    confirmDelete(product.name, async () => {
      await deleteProduct(product.id);
    });
  };

  const handleSave = async (data) => {
    if (selectedProduct) {
      await updateProduct(selectedProduct.id, data);
    } else {
      await createProduct(data);
    }
    setModalOpen(false);
  };

  const handleCreateBrand = async (brandData) => {
    return await createBrand(brandData);
  };

  const handleImportProducts = async (productIds) => {
    const result = await importProducts(productIds);
    if (result) {
      alert.success(
        `${result.imported ?? productIds.length} artículo(s) importados correctamente`,
      );
      fetchProducts({ activeOnly: filters.activeOnly });
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(search.toLowerCase()) ||
      product.code?.toLowerCase().includes(search.toLowerCase()) ||
      product.sku?.toLowerCase().includes(search.toLowerCase()) ||
      product.brand?.name?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      !filters.categoryId || product.categoryId == filters.categoryId;
    const matchesType =
      !filters.productType || product.productType === filters.productType;

    return matchesSearch && matchesCategory && matchesType;
  });

  if (loading && products.length === 0) {
    return <LoadingScreen message='Cargando artículos...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Package"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Artículos"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {products.length} artículos registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          <button
            onClick={() => setImportModalOpen(true)}
            className='flex items-center gap-2 px-5 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
          >
            <Download className='w-5 h-5' />
            Importar
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Artículo
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por nombre, código o SKU...'
            />
          </div>

          <select
            value={filters.categoryId}
            onChange={(e) =>
              setFilters({ ...filters, categoryId: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={filters.productType}
            onChange={(e) =>
              setFilters({ ...filters, productType: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los tipos</option>
            <option value='product'>Producto</option>
            <option value='raw_material'>Materia prima</option>
            <option value='consumable'>Consumible</option>
            <option value='service'>Servicio</option>
          </select>

          <label className='flex items-center gap-2 text-sm'>
            <input
              type='checkbox'
              checked={filters.activeOnly}
              onChange={(e) =>
                setFilters({ ...filters, activeOnly: e.target.checked })
              }
              className='rounded text-emerald-600'
            />
            Solo activos
          </label>
        </div>
      </Card>

      {/* Products Table */}
      {filteredProducts.length === 0 ? (
        <Card className='p-12 text-center'>
          <Package className='w-16 h-16 mx-auto mb-4 text-gray-300' />
          <p className='text-gray-500 dark:text-gray-400 mb-4'>
            No hay artículos que mostrar
          </p>
          <Button onClick={handleCreate} variant='secondary'>
            Crear primer artículo
          </Button>
        </Card>
      ) : (
        <Card className='overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700'>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Artículo
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Marca
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Categoría
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Tipo
                  </th>
                  <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Unidad
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Costo
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Precio venta
                  </th>
                  <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Estado
                  </th>
                  <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {filteredProducts.map((product) => {
                  const typeLabels = {
                    product: "Producto",
                    raw_material: "Materia prima",
                    finished_good: "Elaborado",
                    consumable: "Consumible",
                    service: "Servicio",
                  };
                  return (
                    <tr
                      key={product.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='px-4 py-3'>
                        <div className='flex items-center gap-3'>
                          <div className='w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden shrink-0'>
                            {product.image ? (
                              <img
                                src={`${API_URL}/storage/${product.image}`}
                                alt={product.name}
                                className='w-full h-full object-cover'
                              />
                            ) : (
                              <Package className='w-5 h-5 text-gray-400' />
                            )}
                          </div>
                          <div className='min-w-0'>
                            <p className='font-medium text-gray-900 dark:text-white truncate'>
                              {product.name}
                            </p>
                            <p className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                              {product.code}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className='px-4 py-3 text-gray-600 dark:text-gray-400'>
                        {product.brand?.name || "—"}
                      </td>
                      <td className='px-4 py-3 text-gray-600 dark:text-gray-400'>
                        {product.category?.name || "—"}
                      </td>
                      <td className='px-4 py-3 text-gray-600 dark:text-gray-400'>
                        {typeLabels[product.productType] || product.productType}
                      </td>
                      <td className='px-4 py-3 text-center text-gray-600 dark:text-gray-400'>
                        {product.unit?.abbreviation || "—"}
                      </td>
                      <td className='px-4 py-3 text-right font-medium text-gray-700 dark:text-gray-300'>
                        {formatMoney(product.costPrice || 0)}
                      </td>
                      <td className='px-4 py-3 text-right'>
                        {product.isForSale ? (
                          <span className='font-medium text-emerald-600 dark:text-emerald-400'>
                            {formatMoney(product.salePrice || 0)}
                          </span>
                        ) : (
                          <span className='text-gray-400'>—</span>
                        )}
                      </td>
                      <td className='px-4 py-3 text-center'>
                        <Badge color={product.isActive ? "green" : "gray"}>
                          {product.isActive ? "Activo" : "Inactivo"}
                        </Badge>
                      </td>
                      <td className='px-4 py-3'>
                        <div className='flex items-center justify-center gap-1'>
                          <button
                            onClick={() => handleEdit(product)}
                            className='p-1.5 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                            title='Editar'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            className='p-1.5 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                            title='Eliminar'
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

      {/* Modal */}
      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        product={selectedProduct}
        categories={categories}
        units={units}
        brands={brandsList}
        onSave={handleSave}
        onCreateBrand={handleCreateBrand}
      />

      <ImportProductsModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportProducts}
        fetchAvailable={fetchAvailableImports}
      />
    </div>
  );
}

export default ProductsView;

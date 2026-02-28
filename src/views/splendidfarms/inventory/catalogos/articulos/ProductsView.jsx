import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Filter,
  Eye,
  Archive,
  BarChart3,
  X,
} from "lucide-react";
import {
  useProducts,
  useProductCategories,
  useUnitsOfMeasure,
} from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const ProductFormModal = ({
  isOpen,
  onClose,
  product,
  categories,
  units,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    name: "",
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
    isActive: true,
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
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
        isActive: product.isActive ?? true,
      });
      setImagePreview(
        product.image ? `${API_URL}/storage/${product.image}` : null,
      );
    } else {
      setFormData({
        name: "",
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
        if (value !== "" && value !== null) {
          // Convertir camelCase a snake_case
          const snakeKey = key.replace(
            /[A-Z]/g,
            (letter) => `_${letter.toLowerCase()}`,
          );
          data.append(snakeKey, value);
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
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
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
                <div className='grid grid-cols-3 gap-3'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Costo
                    </label>
                    <input
                      type='number'
                      step='0.01'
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
                      Precio venta
                    </label>
                    <input
                      type='number'
                      step='0.01'
                      value={formData.salePrice}
                      onChange={(e) =>
                        setFormData({ ...formData, salePrice: e.target.value })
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
                  <label htmlFor='isActive' className='text-sm text-gray-700 dark:text-gray-300'>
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

export function ProductsView() {
  const {
    products,
    pagination,
    loading,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProducts();
  const { categories } = useProductCategories();
  const { units } = useUnitsOfMeasure();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();

  const [modalOpen, setModalOpen] = useState(false);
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

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(search.toLowerCase()) ||
      product.code?.toLowerCase().includes(search.toLowerCase()) ||
      product.sku?.toLowerCase().includes(search.toLowerCase());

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

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Artículo
        </button>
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

      {/* Products Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
        {filteredProducts.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className='overflow-hidden hover:shadow-lg transition-shadow'>
              {/* Image */}
              <div className='h-40 bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
                {product.image ? (
                  <img
                    src={`${API_URL}/storage/${product.image}`}
                    alt={product.name}
                    className='w-full h-full object-cover'
                  />
                ) : (
                  <Package className='w-16 h-16 text-gray-300' />
                )}
              </div>

              {/* Content */}
              <div className='p-4'>
                <div className='flex items-start justify-between mb-2'>
                  <div>
                    <p className='font-mono text-xs text-gray-500 dark:text-gray-400'>
                      {product.code}
                    </p>
                    <h3 className='font-semibold text-gray-900 dark:text-white line-clamp-1'>
                      {product.name}
                    </h3>
                  </div>
                  <Badge color={product.isActive ? "green" : "gray"}>
                    {product.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </div>

                {product.category && (
                  <p className='text-xs text-gray-500 dark:text-gray-400 mb-2'>
                    {product.category.name}
                  </p>
                )}

                <div className='flex items-center justify-between text-sm'>
                  <span className='text-gray-500 dark:text-gray-400'>
                    {product.unit?.abbreviation || "-"}
                  </span>
                  <span className='font-medium text-emerald-600'>
                    ${Number(product.salePrice || 0).toFixed(2)}
                  </span>
                </div>

                {/* Actions */}
                <div className='flex gap-2 mt-4 pt-4 border-t'>
                  <button
                    onClick={() => handleEdit(product)}
                    className='flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 
                             dark:bg-blue-900/30 dark:text-blue-400 rounded-lg transition-colors'
                  >
                    <Edit className='w-4 h-4 inline mr-1' />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(product)}
                    className='px-3 py-2 text-sm bg-red-50 text-red-600 hover:bg-red-100 
                             dark:bg-red-900/30 dark:text-red-400 rounded-lg transition-colors'
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card className='p-12 text-center'>
          <Package className='w-16 h-16 mx-auto mb-4 text-gray-300' />
          <p className='text-gray-500 dark:text-gray-400 mb-4'>No hay artículos que mostrar</p>
          <Button onClick={handleCreate} variant='secondary'>
            Crear primer artículo
          </Button>
        </Card>
      )}

      {/* Modal */}
      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        product={selectedProduct}
        categories={categories}
        units={units}
        onSave={handleSave}
      />
    </div>
  );
}

export default ProductsView;

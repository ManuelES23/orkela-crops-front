import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  FolderTree,
  ChevronRight,
  ChevronDown,
  Layers,
  X,
} from "lucide-react";
import { useProductCategories } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  Button,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
  commonAppIcons,
} from "../../../../../components/sistema";

const CategoryFormModal = ({ isOpen, onClose, category, onSave }) => {
  const { categories } = useProductCategories();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    parentId: "",
    icon: "Folder",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearchTerm, setIconSearchTerm] = useState("");
  const [selectedIconCategory, setSelectedIconCategory] = useState("all");

  const iconCategories = useMemo(() => {
    const cats = new Set(commonAppIcons.map((icon) => icon.category));
    return ["all", ...Array.from(cats)];
  }, []);

  const categoryNames = {
    all: "Todos",
    business: "Negocios",
    commerce: "Comercio",
    logistics: "Logística",
    inventory: "Inventario",
    actions: "Acciones",
    arrows: "Flechas",
    agriculture: "Agricultura",
    people: "Personas",
    files: "Archivos",
    communication: "Comunicación",
    location: "Ubicación",
    time: "Tiempo",
    tools: "Herramientas",
    tech: "Tecnología",
    security: "Seguridad",
    media: "Multimedia",
    health: "Salud",
    food: "Alimentos",
    education: "Educación",
    transport: "Transporte",
    nature: "Naturaleza",
    misc: "Varios",
  };

  const filteredIcons = useMemo(() => {
    return commonAppIcons.filter((icon) => {
      const matchesSearch =
        icon.label.toLowerCase().includes(iconSearchTerm.toLowerCase()) ||
        icon.name.toLowerCase().includes(iconSearchTerm.toLowerCase());
      const matchesCategory =
        selectedIconCategory === "all" ||
        icon.category === selectedIconCategory;
      return matchesSearch && matchesCategory;
    });
  }, [iconSearchTerm, selectedIconCategory]);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        description: category.description || "",
        parentId: category.parentId || "",
        icon: category.icon || "Folder",
        isActive: category.isActive ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        parentId: "",
        icon: "Folder",
        isActive: true,
      });
    }
  }, [category]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const availableParents = categories.filter((c) => c.id !== category?.id);

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Encabezado */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {category ? "Editar Categoría" : "Nueva Categoría"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Contenido */}
        <form
          onSubmit={handleSubmit}
          className='p-6 space-y-5 overflow-y-auto flex-1'
        >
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
              required
              autoFocus
            />
          </div>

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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Categoría Padre
            </label>
            <select
              value={formData.parentId}
              onChange={(e) =>
                setFormData({ ...formData, parentId: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
            >
              <option value=''>-- Sin categoría padre --</option>
              {availableParents.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.code} - {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Ícono
            </label>
            <button
              type='button'
              onClick={() => setShowIconPicker(!showIconPicker)}
              className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              <div className='p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg'>
                <DynamicIcon
                  name={formData.icon || "Folder"}
                  className='w-5 h-5 text-emerald-600 dark:text-emerald-400'
                />
              </div>
              <span className='text-gray-700 dark:text-gray-300 flex-1 text-left'>
                {formData.icon || "Seleccionar icono"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  showIconPicker ? "rotate-180" : ""
                }`}
              />
            </button>

            {showIconPicker && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden'
              >
                {/* Búsqueda */}
                <div className='p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
                  <div className='relative'>
                    <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                    <input
                      type='text'
                      placeholder='Buscar icono...'
                      value={iconSearchTerm}
                      onChange={(e) => setIconSearchTerm(e.target.value)}
                      className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm dark:bg-gray-700 dark:text-white'
                    />
                  </div>
                </div>

                {/* Filtros por categoría */}
                <div className='p-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'>
                  <div className='flex gap-1.5 overflow-x-auto pb-1'>
                    {iconCategories.map((cat) => (
                      <button
                        key={cat}
                        type='button'
                        onClick={() => setSelectedIconCategory(cat)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                          selectedIconCategory === cat
                            ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                      >
                        {categoryNames[cat] || cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid de iconos */}
                <div
                  className='p-3 overflow-y-auto'
                  style={{ maxHeight: "240px" }}
                >
                  {filteredIcons.length > 0 ? (
                    <div className='grid grid-cols-7 gap-1.5'>
                      {filteredIcons.map((icon) => (
                        <button
                          key={icon.name}
                          type='button'
                          onClick={() => {
                            setFormData({ ...formData, icon: icon.name });
                            setShowIconPicker(false);
                          }}
                          className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${
                            formData.icon === icon.name
                              ? "bg-emerald-100 ring-2 ring-emerald-500 dark:bg-emerald-900/30"
                              : "hover:bg-gray-100 dark:hover:bg-gray-700"
                          }`}
                          title={icon.label}
                        >
                          <DynamicIcon
                            name={icon.name}
                            className='w-5 h-5 text-gray-700 dark:text-gray-300'
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className='text-center py-6 text-gray-500 dark:text-gray-400'>
                      <p className='text-sm'>No se encontraron iconos</p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className='p-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
                  <p className='text-xs text-gray-500 dark:text-gray-400 text-center'>
                    {filteredIcons.length} de {commonAppIcons.length} iconos
                  </p>
                </div>
              </motion.div>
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
              className='rounded border-gray-300 dark:border-gray-600 text-emerald-600 focus:ring-emerald-500'
            />
            <label
              htmlFor='isActive'
              className='text-sm text-gray-700 dark:text-gray-300'
            >
              Categoría activa
            </label>
          </div>
        </form>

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
            className='px-6 py-2.5 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-emerald-600/20'
          >
            {saving ? "Guardando..." : category ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const CategoryTreeItem = ({ category, level = 0, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = category.allChildren && category.allChildren.length > 0;

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-2 px-3 hover:bg-gray-50 dark:hover:bg-gray-700 
                   rounded-lg group transition-colors`}
        style={{ paddingLeft: `${level * 20 + 12}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className='p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded'
          >
            {isExpanded ? (
              <ChevronDown className='w-4 h-4' />
            ) : (
              <ChevronRight className='w-4 h-4' />
            )}
          </button>
        ) : (
          <span className='w-6' />
        )}

        <DynamicIcon
          name={category.icon || "Folder"}
          className='w-5 h-5 text-emerald-600'
        />

        <div className='flex-1'>
          <span className='text-sm font-medium text-gray-900 dark:text-white'>
            {category.name}
          </span>
          <span className='ml-2 text-xs text-gray-500 dark:text-gray-400'>
            {category.code}
          </span>
        </div>

        <span className='text-xs text-gray-400'>
          {category.productsCount || 0} productos
        </span>

        <div className='opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity'>
          <button
            onClick={() => onEdit(category)}
            className='p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded text-blue-600'
          >
            <Edit className='w-4 h-4' />
          </button>
          <button
            onClick={() => onDelete(category)}
            className='p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-600'
          >
            <Trash2 className='w-4 h-4' />
          </button>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {category.allChildren.map((child) => (
            <CategoryTreeItem
              key={child.id}
              category={child}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export function ProductCategoriesView() {
  const {
    categories,
    categoryTree,
    loading,
    fetchCategoryTree,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useProductCategories();

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("tree"); // tree | list

  // Los datos se cargan automáticamente en el hook

  const handleCreate = () => {
    setSelectedCategory(null);
    setModalOpen(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setModalOpen(true);
  };

  const handleDelete = (category) => {
    confirmDelete(category.name, async () => {
      await deleteCategory(category.id);
      fetchCategoryTree();
    });
  };

  const handleSave = async (data) => {
    if (selectedCategory) {
      await updateCategory(selectedCategory.id, data);
    } else {
      await createCategory(data);
    }
    setModalOpen(false);
    fetchCategoryTree();
  };

  const filteredCategories = categories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(search.toLowerCase()) ||
      cat.code.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading && categories.length === 0) {
    return <LoadingScreen message='Cargando categorías...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "FolderTree"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Categorías de Productos"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {categories.length} categorías registradas
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:shadow-xl hover:shadow-emerald-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Categoría
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex items-center gap-4'>
          <div className='flex-1'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar categorías...'
            />
          </div>

          <div className='flex border border-gray-200 dark:border-gray-700 rounded-lg'>
            <button
              onClick={() => setViewMode("tree")}
              className={`px-3 py-2 rounded-l-lg transition-colors ${
                viewMode === "tree"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <FolderTree className='w-4 h-4' />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-2 rounded-r-lg transition-colors ${
                viewMode === "list"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <Layers className='w-4 h-4' />
            </button>
          </div>
        </div>
      </Card>

      {/* Content */}
      <Card>
        {viewMode === "tree" ? (
          <div className='py-2'>
            {categoryTree.length === 0 ? (
              <div className='text-center py-12 text-gray-500 dark:text-gray-400'>
                <FolderTree className='w-12 h-12 mx-auto mb-4 opacity-50' />
                <p>No hay categorías registradas</p>
                <Button
                  onClick={handleCreate}
                  variant='secondary'
                  className='mt-4'
                >
                  Crear primera categoría
                </Button>
              </div>
            ) : (
              categoryTree.map((category) => (
                <CategoryTreeItem
                  key={category.id}
                  category={category}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Código
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Nombre
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Padre
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Productos
                  </th>
                  <th className='text-center py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Estado
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <motion.tr
                    key={category.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <span className='font-mono text-sm'>{category.code}</span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <DynamicIcon
                          name={category.icon || "Folder"}
                          className='w-4 h-4 text-emerald-600'
                        />
                        <span>{category.name}</span>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-500 dark:text-gray-400'>
                      {category.parent?.name || "-"}
                    </td>
                    <td className='py-3 px-4 text-sm'>
                      {category.productsCount || 0}
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          category.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {category.isActive ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleEdit(category)}
                          className='p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded text-blue-600'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className='p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-600'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal */}
      <CategoryFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        category={selectedCategory}
        onSave={handleSave}
      />
    </div>
  );
}

export default ProductCategoriesView;

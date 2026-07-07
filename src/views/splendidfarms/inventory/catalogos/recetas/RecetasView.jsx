import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Select from "react-select";
import {
  Plus,
  Edit,
  Trash2,
  ChefHat,
  Package,
  X,
  Eye,
  Calculator,
  Layers,
  Star,
  Ruler,
  Leaf,
  Tag,
  ChevronDown,
  ChevronRight,
  Sprout,
  FolderOpen,
  Lock,
  Copy,
} from "lucide-react";
import {
  useRecipes,
  useProducts,
  useProductCategories,
  useUnitsOfMeasure,
} from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { useVariedades } from "../../../../../hooks/splendidfarms/administration/agricola/variedades/useVariedades";
import { useCalibres } from "../../../../../hooks/splendidfarms/administration/agricola/calibres/useCalibres";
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
import { formatDecimal, formatMoney } from "../../../../../utils/numberFormat";

// ── Constantes ──────────────────────────────────────────────

const STATUS_CONFIG = {
  draft: { label: "Borrador", variant: "default", color: "gray" },
  active: { label: "Activa", variant: "success", color: "green" },
  inactive: { label: "Inactiva", variant: "warning", color: "yellow" },
  archived: { label: "Archivada", variant: "danger", color: "red" },
};

const RECIPE_TYPE_CONFIG = {
  campo_agricola: {
    label: "Campo Agrícola",
    bg: "#dcfce7",
    text: "#15803d",
    darkBg: "rgba(34,197,94,0.15)",
    darkText: "#86efac",
  },
  empaque: {
    label: "Empaque",
    bg: "#dbeafe",
    text: "#1d4ed8",
    darkBg: "rgba(59,130,246,0.15)",
    darkText: "#93c5fd",
  },
  producto_terminado: {
    label: "Producto Terminado",
    bg: "#f3e8ff",
    text: "#7e22ce",
    darkBg: "rgba(168,85,247,0.15)",
    darkText: "#c4b5fd",
  },
  otro: {
    label: "Otro",
    bg: "#f3f4f6",
    text: "#374151",
    darkBg: "rgba(156,163,175,0.15)",
    darkText: "#d1d5db",
  },
};

// ── Estilos para react-select (dark mode compatible) ────────

const getReactSelectStyles = (isDark) => ({
  control: (base, state) => ({
    ...base,
    backgroundColor: isDark ? "#374151" : "#fff",
    borderColor: state.isFocused ? "#f59e0b" : isDark ? "#4b5563" : "#d1d5db",
    borderRadius: "0.5rem",
    minHeight: "38px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(245,158,11,0.3)" : "none",
    "&:hover": { borderColor: "#f59e0b" },
    fontSize: "0.875rem",
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: isDark ? "#1f2937" : "#fff",
    border: `1px solid ${isDark ? "#4b5563" : "#d1d5db"}`,
    borderRadius: "0.5rem",
    zIndex: 9999,
    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 9999,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#f59e0b"
      : state.isFocused
        ? isDark
          ? "#374151"
          : "#f3f4f6"
        : "transparent",
    color: state.isSelected ? "#fff" : isDark ? "#d1d5db" : "#374151",
    fontSize: "0.875rem",
    cursor: "pointer",
    "&:active": { backgroundColor: "#d97706" },
  }),
  singleValue: (base) => ({
    ...base,
    color: isDark ? "#f3f4f6" : "#374151",
    fontSize: "0.875rem",
  }),
  placeholder: (base) => ({
    ...base,
    color: isDark ? "#6b7280" : "#9ca3af",
    fontSize: "0.875rem",
  }),
  input: (base) => ({
    ...base,
    color: isDark ? "#f3f4f6" : "#374151",
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: isDark ? "#6b7280" : "#9ca3af",
    fontSize: "0.875rem",
  }),
});

// Hook para detectar dark mode
const useIsDark = () => {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);
  return isDark;
};

// Formateador de opciones de producto para react-select
const formatProductOption = ({ label, code, brand, unit }) => (
  <div className='flex items-center justify-between gap-2'>
    <div className='flex items-center gap-2 min-w-0'>
      <span className='font-mono text-xs text-gray-400 dark:text-gray-500 shrink-0'>
        {code}
      </span>
      <span className='truncate'>{label}</span>
    </div>
    <div className='flex items-center gap-2 shrink-0'>
      {brand && (
        <span className='text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300'>
          {brand}
        </span>
      )}
      {unit && (
        <span className='text-xs text-gray-400 dark:text-gray-500'>{unit}</span>
      )}
    </div>
  </div>
);

const productToOption = (p) => ({
  value: p.id,
  label: p.name,
  code: p.code,
  brand: p.brand?.name || "",
  unit: p.unit?.abbreviation || p.unit?.name || "",
});

// ── Modal de formulario de Receta ───────────────────────────

const RecipeFormModal = ({
  isOpen,
  onClose,
  recipe,
  isTemplate,
  categories,
  products,
  units,
  cultivos,
  variedades,
  calibresList,
  onLoadVariedades,
  onLoadCalibres,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    recipeType: "",
    description: "",
    categoryId: "",
    cultivoId: "",
    variedadId: "",
    outputQuantity: 1,
    outputUnitId: "",
    pesoPieza: "",
    status: "draft",
    version: "1.0",
    notes: "",
    isActive: true,
  });
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState({
    productId: "",
    quantity: "",
    wastePercentage: 0,
    costPerUnit: "",
    isOptional: false,
    soloInterno: false,
  });
  const [saving, setSaving] = useState(false);
  const [groups, setGroups] = useState({});
  const [newGroupName, setNewGroupName] = useState("");
  const [addingToGroup, setAddingToGroup] = useState(null);
  const [newGroupItem, setNewGroupItem] = useState({
    productId: "",
    quantity: "",
    costPerUnit: "",
    wastePercentage: 0,
    soloInterno: false,
  });
  const [recipeCalibres, setRecipeCalibres] = useState([]);
  const [localCalibres, setLocalCalibres] = useState([]);
  const [loadingCalibres, setLoadingCalibres] = useState(false);
  const alert = useAlert();
  const isDark = useIsDark();
  const selectStyles = getReactSelectStyles(isDark);

  // Usar localCalibres (cargados directamente) o calibresList del padre como fallback
  const effectiveCalibres =
    localCalibres.length > 0 ? localCalibres : calibresList;

  useEffect(() => {
    if (recipe) {
      const cId = recipe.cultivoId || recipe.cultivo?.id || "";
      const vId = recipe.variedadId || recipe.variedad?.id || "";
      setFormData({
        name: recipe.name || "",
        recipeType: recipe.recipeType || "",
        description: recipe.description || "",
        categoryId: recipe.categoryId || recipe.category?.id || "",
        cultivoId: cId,
        variedadId: vId,
        outputQuantity: recipe.outputQuantity || 1,
        outputUnitId: recipe.outputUnitId || recipe.outputUnit?.id || "",
        pesoPieza: recipe.pesoPieza || "",
        status: recipe.status || "draft",
        version: recipe.version || "1.0",
        notes: recipe.notes || "",
        isActive: recipe.isActive ?? true,
      });
      // Cargar variedades y calibres para el cultivo/variedad guardados
      if (cId) {
        onLoadVariedades?.({ cultivo_id: cId });
        if (vId) {
          setLoadingCalibres(true);
          onLoadCalibres?.({ cultivo_id: cId, variedad_id: vId })
            .then((data) => setLocalCalibres(data || []))
            .catch(() => {})
            .finally(() => setLoadingCalibres(false));
        }
      }
      setIngredients(
        (recipe.items || [])
          .filter((item) => !item.groupKey)
          .map((item) => ({
            id: item.id,
            productId: item.product?.id || item.productId,
            product: item.product,
            quantity: item.quantity,
            unitId: item.unitId || item.unit?.id || "",
            wastePercentage: item.wastePercentage || 0,
            costPerUnit: item.costPerUnit || "",
            isOptional: item.isOptional || false,
            soloInterno: item.soloInterno || false,
          })),
      );
      // Cargar grupos intercambiables
      const groupedItems = {};
      (recipe.items || [])
        .filter((item) => item.groupKey)
        .forEach((item) => {
          if (!groupedItems[item.groupKey]) groupedItems[item.groupKey] = [];
          groupedItems[item.groupKey].push({
            id: item.id,
            productId: item.product?.id || item.productId,
            product: item.product,
            quantity: item.quantity,
            unitId: item.unitId || item.unit?.id || "",
            wastePercentage: item.wastePercentage || 0,
            costPerUnit: item.costPerUnit || "",
            isDefault: item.isDefault ?? false,
            soloInterno: item.soloInterno || false,
            calibreId: item.calibreId || "",
            calibre: item.calibre || null,
          });
        });
      setGroups(groupedItems);
      // Hidratar calibres y PLUs
      setRecipeCalibres(
        (recipe.recipeCalibres || []).map((rc) => ({
          calibreId: rc.calibreId || rc.calibre?.id,
          calibre: rc.calibre || null,
          plus: (rc.plus || []).map((p) => ({
            productId: p.productId || p.product?.id,
            product: p.product || null,
            isOrganic: p.isOrganic ?? false,
            notes: p.notes || "",
          })),
        })),
      );
    } else {
      setFormData({
        name: "",
        recipeType: "",
        description: "",
        categoryId: "",
        cultivoId: "",
        variedadId: "",
        outputQuantity: 1,
        outputUnitId: "",
        pesoPieza: "",
        status: "draft",
        version: "1.0",
        notes: "",
        isActive: true,
      });
      setIngredients([]);
      setGroups({});
      setRecipeCalibres([]);
      setLocalCalibres([]);
      setLoadingCalibres(false);
    }
  }, [recipe]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fixedItems = ingredients.map((item) => ({
        productId: item.productId || item.product?.id,
        quantity: Number(item.quantity || 0),
        unitId: item.unitId || item.product?.unit?.id || null,
        wastePercentage: Number(item.wastePercentage || 0),
        costPerUnit: Number(item.costPerUnit || 0),
        isOptional: !!item.isOptional,
        soloInterno: !!item.soloInterno,
      }));

      const groupedItems = Object.entries(groups).flatMap(([groupKey, items]) =>
        items.map((item) => ({
          productId: item.productId || item.product?.id,
          quantity: Number(item.quantity || 0),
          unitId: item.unitId || item.product?.unit?.id || null,
          wastePercentage: Number(item.wastePercentage || 0),
          costPerUnit: Number(item.costPerUnit || 0),
          isOptional: !!item.isOptional,
          groupKey,
          isDefault: !!item.isDefault,
          soloInterno: !!item.soloInterno,
          calibreId: item.calibreId || null,
        })),
      );

      const payload = {
        ...formData,
        outputQuantity: Number(formData.outputQuantity || 1),
        pesoPieza:
          formData.pesoPieza === "" ? null : Number(formData.pesoPieza),
        items: [...fixedItems, ...groupedItems],
        calibres: recipeCalibres.map((rc) => ({
          calibreId: rc.calibreId || rc.calibre?.id,
          plus: (rc.plus || []).map((p) => ({
            productId: p.productId || p.product?.id,
            isOrganic: !!p.isOrganic,
            notes: p.notes || "",
          })),
        })),
      };

      await onSave(payload);
      onClose();
    } catch (err) {
      alert.error(err.message || "Error al guardar la receta");
    } finally {
      setSaving(false);
    }
  };

  // ── Manejo de ingredientes ──

  const handleSelectIngredient = (opt) => {
    if (!opt) {
      setNewIngredient({ ...newIngredient, productId: "", costPerUnit: "" });
      return;
    }
    const product = products.find((p) => p.id === parseInt(opt.value));
    setNewIngredient({
      ...newIngredient,
      productId: String(opt.value),
      costPerUnit: product?.costPrice || "",
    });
  };

  const handleAddIngredient = () => {
    if (!newIngredient.productId || !newIngredient.quantity) return;
    const product = products.find(
      (p) => String(p.id) === String(newIngredient.productId),
    );
    setIngredients((prev) => [
      ...prev,
      {
        productId: newIngredient.productId,
        product: product,
        quantity: newIngredient.quantity,
        unitId: product?.unitId || product?.unit?.id || "",
        wastePercentage: newIngredient.wastePercentage || 0,
        costPerUnit: newIngredient.costPerUnit || "",
        isOptional: newIngredient.isOptional || false,
        soloInterno: newIngredient.soloInterno || false,
      },
    ]);
    setNewIngredient({
      productId: "",
      quantity: "",
      wastePercentage: 0,
      costPerUnit: "",
      isOptional: false,
      soloInterno: false,
    });
  };

  const handleRemoveIngredient = (index) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Manejo de grupos intercambiables ──

  const findGroupKeyByName = (groupName, sourceGroups = groups) => {
    const target = String(groupName || "")
      .trim()
      .toLowerCase();
    if (!target) return null;
    return (
      Object.keys(sourceGroups).find(
        (key) =>
          String(key || "")
            .trim()
            .toLowerCase() === target,
      ) || null
    );
  };

  const selectedCategoryIsPallet = useMemo(() => {
    if (!formData.categoryId) return false;

    const selectedCategory = categories.find(
      (category) => String(category.id) === String(formData.categoryId),
    );

    if (!selectedCategory?.name) return false;

    const normalizedName = String(selectedCategory.name)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

    return normalizedName.includes("pallet");
  }, [formData.categoryId, categories]);

  const shouldAutoCajaGroup =
    formData.recipeType === "empaque" && selectedCategoryIsPallet;

  useEffect(() => {
    if (!shouldAutoCajaGroup) return;

    setGroups((prev) => {
      const existingCajaKey = findGroupKeyByName("caja", prev);
      if (existingCajaKey) {
        if (existingCajaKey === "Caja") return prev;
        const { [existingCajaKey]: existingItems = [], ...rest } = prev;
        return {
          ...rest,
          Caja: existingItems,
        };
      }

      return {
        ...prev,
        Caja: [],
      };
    });
  }, [shouldAutoCajaGroup]);

  useEffect(() => {
    if (shouldAutoCajaGroup) return;

    setGroups((prev) => {
      const existingCajaKey = findGroupKeyByName("caja", prev);
      if (!existingCajaKey) return prev;

      const cajaItems = prev[existingCajaKey] || [];
      if (cajaItems.length > 0) return prev;

      const next = { ...prev };
      delete next[existingCajaKey];
      return next;
    });
  }, [shouldAutoCajaGroup]);

  const handleCreateGroup = () => {
    const name = newGroupName.trim();
    if (!name || findGroupKeyByName(name)) return;
    setGroups((prev) => ({ ...prev, [name]: [] }));
    setNewGroupName("");
  };

  const handleDeleteGroup = (groupKey) => {
    if (shouldAutoCajaGroup && findGroupKeyByName("caja") === groupKey) {
      return;
    }

    setGroups((prev) => {
      const next = { ...prev };
      delete next[groupKey];
      return next;
    });
  };

  const handleSelectGroupItem = (opt) => {
    if (!opt) {
      setNewGroupItem((prev) => ({ ...prev, productId: "", costPerUnit: "" }));
      return;
    }
    const product = products.find((p) => p.id === parseInt(opt.value));
    setNewGroupItem((prev) => ({
      ...prev,
      productId: String(opt.value),
      costPerUnit: product?.costPrice || "",
    }));
  };

  const handleAddGroupItem = (groupKey) => {
    if (!newGroupItem.productId || !newGroupItem.quantity) return;
    const product = products.find(
      (p) => String(p.id) === String(newGroupItem.productId),
    );
    const isFirst = !groups[groupKey] || groups[groupKey].length === 0;
    setGroups((prev) => ({
      ...prev,
      [groupKey]: [
        ...(prev[groupKey] || []),
        {
          productId: newGroupItem.productId,
          product,
          quantity: newGroupItem.quantity,
          unitId: product?.unitId || product?.unit?.id || "",
          wastePercentage: newGroupItem.wastePercentage || 0,
          costPerUnit: newGroupItem.costPerUnit || "",
          isDefault: isFirst,
          soloInterno: newGroupItem.soloInterno || false,
          calibreId: "",
        },
      ],
    }));
    setNewGroupItem({
      productId: "",
      quantity: "",
      costPerUnit: "",
      wastePercentage: 0,
      soloInterno: false,
    });
    setAddingToGroup(null);
  };

  const handleRemoveGroupItem = (groupKey, index) => {
    setGroups((prev) => {
      const items = prev[groupKey].filter((_, i) => i !== index);
      // Si eliminamos el default, marcar el primero como default
      if (items.length > 0 && !items.some((it) => it.isDefault)) {
        items[0].isDefault = true;
      }
      return { ...prev, [groupKey]: items };
    });
  };

  const handleSetGroupDefault = (groupKey, index) => {
    setGroups((prev) => ({
      ...prev,
      [groupKey]: prev[groupKey].map((item, i) => ({
        ...item,
        isDefault: i === index,
      })),
    }));
  };

  // Helper: obtener IDs de una categoría y todos sus hijos
  const getCategoryTreeIds = (categoryName, exact = false) => {
    const normalize = (s) => (s || "").toLowerCase().trim();
    const target = normalize(categoryName);
    const root = categories.find((c) =>
      exact ? normalize(c.name) === target : normalize(c.name).includes(target),
    );
    if (!root) return [];
    const ids = [root.id];
    const addChildren = (parentId) => {
      categories.forEach((c) => {
        if (String(c.parentId) === String(parentId)) {
          ids.push(c.id);
          addChildren(c.id);
        }
      });
    };
    addChildren(root.id);
    return ids.map(String);
  };

  // Producto terminado: categoría exacta "Producto Terminado" (ya no se usa para seleccionar, el backend lo auto-crea)
  // Insumos: categoría "Consumibles producto terminado" y sus hijos
  const insumosCategoryIds = getCategoryTreeIds(
    "consumibles producto terminado",
    true,
  );

  // Productos ya usados (excluir del select de fijos)
  const usedProductIds = ingredients.map((i) =>
    String(i.productId || i.product?.id),
  );
  // Ingredientes fijos: solo productos de categorías bajo "Consumibles producto terminado"
  const availableProducts = products.filter(
    (p) =>
      !usedProductIds.includes(String(p.id)) &&
      p.category &&
      insumosCategoryIds.includes(String(p.category.id)),
  );

  // Productos disponibles para grupos (excluir los ya usados en ese grupo)
  const getAvailableGroupProducts = (groupKey) => {
    const groupProductIds = (groups[groupKey] || []).map((i) =>
      String(i.productId || i.product?.id),
    );
    return products.filter(
      (p) =>
        !groupProductIds.includes(String(p.id)) &&
        p.category &&
        insumosCategoryIds.includes(String(p.category.id)),
    );
  };

  // Producto seleccionado en el buscador de ingredientes
  const selectedNewProduct = newIngredient.productId
    ? products.find((p) => String(p.id) === String(newIngredient.productId))
    : null;

  // Costo total estimado (fijos + default de cada grupo)
  const estimatedTotal =
    ingredients.reduce((sum, ing) => {
      const qty = parseFloat(ing.quantity || 0);
      const waste = parseFloat(ing.wastePercentage || 0);
      const cost = parseFloat(ing.costPerUnit || 0);
      return sum + qty * (1 + waste / 100) * cost;
    }, 0) +
    Object.values(groups).reduce((sum, items) => {
      const defaultItem = items.find((it) => it.isDefault);
      if (!defaultItem) return sum;
      const qty = parseFloat(defaultItem.quantity || 0);
      const waste = parseFloat(defaultItem.wastePercentage || 0);
      const cost = parseFloat(defaultItem.costPerUnit || 0);
      return sum + qty * (1 + waste / 100) * cost;
    }, 0);

  // IDs de productos ya usados (fijos + todos los de grupos)
  const allUsedProductIds = [
    ...ingredients.map((i) => String(i.productId || i.product?.id)),
    ...Object.values(groups)
      .flat()
      .map((i) => String(i.productId || i.product?.id)),
  ];

  const totalItemCount =
    ingredients.length +
    Object.values(groups).reduce((n, items) => n + items.length, 0);
  const groupCount = Object.keys(groups).length;

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] overflow-hidden flex flex-col'
      >
        {/* ── Header ── */}
        <div className='relative px-6 py-5 bg-linear-to-r from-amber-500 to-orange-500 dark:from-amber-700 dark:to-orange-700'>
          <button
            onClick={onClose}
            className='absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white'
          >
            <X className='w-5 h-5' />
          </button>
          <div className='flex items-center gap-3'>
            <ChefHat className='w-6 h-6 text-white/80' />
            <h2 className='text-xl font-bold text-white'>
              {isTemplate
                ? "Nueva Receta desde Plantilla"
                : recipe
                  ? "Editar Receta"
                  : "Nueva Receta"}
            </h2>
          </div>
          <p className='text-sm text-white/70 mt-0.5 ml-9'>
            Define los artículos del inventario que conforman el producto
            terminado para empaque o venta
          </p>
        </div>

        {/* ── Contenido ── */}
        <div className='overflow-y-auto flex-1'>
          <form onSubmit={handleSubmit}>
            {/* Sección: Información general + Producto terminado */}
            <div className='px-6 py-5 space-y-4 border-b border-gray-100 dark:border-gray-800'>
              <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500'>
                Información general
              </h3>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                  Nombre de la receta <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm'
                  placeholder='Ej: Caja Elote Premium 20lb'
                  required
                />
              </div>

              <div className='grid grid-cols-2 md:grid-cols-6 gap-3'>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Categoría
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: e.target.value })
                    }
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  >
                    <option value=''>Sin categoría</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Cultivo
                  </label>
                  <select
                    value={formData.cultivoId}
                    onChange={(e) => {
                      const newCultivoId = e.target.value;
                      setFormData({
                        ...formData,
                        cultivoId: newCultivoId,
                        variedadId: "",
                      });
                      setRecipeCalibres([]);
                      setLocalCalibres([]);
                      if (newCultivoId) {
                        onLoadVariedades?.({ cultivo_id: newCultivoId });
                      }
                    }}
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  >
                    <option value=''>Sin cultivo</option>
                    {cultivos.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Variedad
                  </label>
                  <select
                    value={formData.variedadId}
                    onChange={(e) => {
                      const newVarId = e.target.value;
                      setFormData({ ...formData, variedadId: newVarId });
                      setRecipeCalibres([]);
                      setLocalCalibres([]);
                      if (newVarId && formData.cultivoId) {
                        setLoadingCalibres(true);
                        onLoadCalibres?.({
                          cultivo_id: formData.cultivoId,
                          variedad_id: newVarId,
                        })
                          .then((data) => setLocalCalibres(data || []))
                          .catch(() => {})
                          .finally(() => setLoadingCalibres(false));
                      }
                    }}
                    disabled={!formData.cultivoId}
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent disabled:opacity-40 disabled:cursor-not-allowed'
                  >
                    <option value=''>Sin variedad</option>
                    {variedades.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Tipo de receta
                  </label>
                  <select
                    value={formData.recipeType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        recipeType: e.target.value,
                      })
                    }
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  >
                    <option value=''>Sin clasificar</option>
                    {Object.entries(RECIPE_TYPE_CONFIG).map(([value, cfg]) => (
                      <option key={value} value={value}>
                        {cfg.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Versión
                  </label>
                  <input
                    type='text'
                    value={formData.version}
                    onChange={(e) =>
                      setFormData({ ...formData, version: e.target.value })
                    }
                    className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                    placeholder='1.0'
                  />
                </div>
              </div>

              {/* Producto de salida: cantidad y unidad */}
              <div className='mt-2 p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/30'>
                <div className='flex items-center gap-2 mb-3'>
                  <Package className='w-3.5 h-3.5 text-amber-600 dark:text-amber-400' />
                  <span className='text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400'>
                    Producto de salida
                  </span>
                </div>
                <p className='text-xs text-amber-600/80 dark:text-amber-400/70 mb-2'>
                  El artículo terminado se creará automáticamente con el nombre
                  de la receta
                </p>
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Cantidad de salida
                    </label>
                    <input
                      type='number'
                      step='0.01'
                      min='0.01'
                      value={formData.outputQuantity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          outputQuantity: e.target.value,
                        })
                      }
                      placeholder='Cantidad'
                      className='w-full px-3 py-2 text-sm border border-amber-200 dark:border-amber-800/50 bg-white dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Unidad de medida
                    </label>
                    <select
                      value={formData.outputUnitId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          outputUnitId: e.target.value,
                        })
                      }
                      className='w-full px-3 py-2 text-sm border border-amber-200 dark:border-amber-800/50 bg-white dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                    >
                      <option value=''>Seleccionar unidad...</option>
                      {units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.abbreviation})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className='mt-3'>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Peso por pieza/caja (kg)
                  </label>
                  <input
                    type='number'
                    step='0.01'
                    min='0'
                    value={formData.pesoPieza}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pesoPieza: e.target.value,
                      })
                    }
                    placeholder='Ej: 4.01 (peso en kg por caja)'
                    className='w-full px-3 py-2 text-sm border border-amber-200 dark:border-amber-800/50 bg-white dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                  />
                  {formData.pesoPieza > 0 && formData.outputQuantity > 0 && (
                    <p className='mt-1 text-xs text-amber-600 dark:text-amber-400'>
                      Peso total estimado:{" "}
                      {formatDecimal(
                        parseFloat(formData.pesoPieza) *
                          parseFloat(formData.outputQuantity),
                        2,
                      )}{" "}
                      kg
                    </p>
                  )}
                </div>
              </div>

              {/* Descripción y Notas compactos */}
              <div>
                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                  Descripción / Notas
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className='w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm'
                  rows={2}
                  placeholder='Descripción de la receta...'
                />
              </div>

              <label className='flex items-center gap-2 cursor-pointer'>
                <input
                  type='checkbox'
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      isActive: e.target.checked,
                    })
                  }
                  className='w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Receta activa
                </span>
              </label>
            </div>

            {/* ═══ Sección principal: Agregar artículos ═══ */}
            <div className='px-6 py-5 space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <Calculator className='w-4 h-4 text-green-600 dark:text-green-400' />
                  <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500'>
                    Artículos de la receta
                  </h3>
                  <span className='px-1.5 py-0.5 text-xs font-medium rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'>
                    {ingredients.length}
                  </span>
                </div>
                {ingredients.length > 0 && (
                  <span className='text-sm font-semibold text-green-600 dark:text-green-400'>
                    Total: {formatMoney(estimatedTotal)}
                  </span>
                )}
              </div>

              {/* ── Formulario agregar artículo (siempre visible) ── */}
              <div className='rounded-xl border-2 border-dashed border-green-300 dark:border-green-700 bg-green-50/40 dark:bg-green-950/10 p-4 space-y-3'>
                <div className='flex items-center gap-2 mb-1'>
                  <Plus className='w-4 h-4 text-green-600 dark:text-green-400' />
                  <span className='text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider'>
                    Agregar artículo
                  </span>
                </div>

                {/* Select de producto */}
                <Select
                  options={availableProducts.map(productToOption)}
                  value={
                    newIngredient.productId
                      ? availableProducts
                          .map(productToOption)
                          .find(
                            (o) =>
                              String(o.value) ===
                              String(newIngredient.productId),
                          ) || null
                      : null
                  }
                  onChange={handleSelectIngredient}
                  formatOptionLabel={formatProductOption}
                  placeholder='Buscar artículo del inventario por código, nombre o marca...'
                  isClearable
                  isSearchable
                  noOptionsMessage={() => "Sin artículos disponibles"}
                  styles={selectStyles}
                  menuPortalTarget={document.body}
                  menuPosition='fixed'
                  filterOption={(option, input) => {
                    if (!input) return true;
                    const term = input.toLowerCase();
                    return (
                      option.data.label?.toLowerCase().includes(term) ||
                      option.data.code?.toLowerCase().includes(term) ||
                      option.data.brand?.toLowerCase().includes(term)
                    );
                  }}
                />

                {/* Info del artículo seleccionado */}
                {selectedNewProduct && (
                  <div className='flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-gray-800 rounded-lg border border-green-200 dark:border-green-800 text-xs'>
                    <Package className='w-3.5 h-3.5 text-green-500 shrink-0' />
                    <span className='font-medium text-gray-800 dark:text-white truncate'>
                      {selectedNewProduct.name}
                    </span>
                    {selectedNewProduct.brand?.name && (
                      <span className='px-1 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 shrink-0'>
                        {selectedNewProduct.brand.name}
                      </span>
                    )}
                    <span className='ml-auto text-gray-500 dark:text-gray-400 shrink-0'>
                      Unidad:{" "}
                      <span className='font-medium text-gray-700 dark:text-gray-300'>
                        {selectedNewProduct.unit?.abbreviation ||
                          selectedNewProduct.unit?.name ||
                          "—"}
                      </span>
                    </span>
                  </div>
                )}

                {/* Campos de cantidad, costo, merma + botón agregar (siempre visibles) */}
                <div className='flex items-end gap-3'>
                  <div className='flex-1'>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Cantidad <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='number'
                      step='0.01'
                      min='0.01'
                      value={newIngredient.quantity}
                      onChange={(e) =>
                        setNewIngredient({
                          ...newIngredient,
                          quantity: e.target.value,
                        })
                      }
                      placeholder='0.00'
                      disabled={!newIngredient.productId}
                      className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-40 disabled:cursor-not-allowed'
                    />
                  </div>
                  <div className='flex-1'>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Costo unitario
                    </label>
                    <div className='relative'>
                      <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400'>
                        $
                      </span>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        value={newIngredient.costPerUnit}
                        onChange={(e) =>
                          setNewIngredient({
                            ...newIngredient,
                            costPerUnit: e.target.value,
                          })
                        }
                        placeholder='0.00'
                        disabled={!newIngredient.productId}
                        className='w-full pl-7 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-40 disabled:cursor-not-allowed'
                      />
                    </div>
                  </div>
                  <div className='w-20'>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Merma %
                    </label>
                    <input
                      type='number'
                      step='0.01'
                      min='0'
                      max='100'
                      value={newIngredient.wastePercentage}
                      onChange={(e) =>
                        setNewIngredient({
                          ...newIngredient,
                          wastePercentage: e.target.value,
                        })
                      }
                      placeholder='0'
                      disabled={!newIngredient.productId}
                      className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:opacity-40 disabled:cursor-not-allowed'
                    />
                  </div>
                  <label className='flex items-center gap-1.5 pb-2 cursor-pointer shrink-0'>
                    <input
                      type='checkbox'
                      checked={newIngredient.isOptional}
                      onChange={(e) =>
                        setNewIngredient({
                          ...newIngredient,
                          isOptional: e.target.checked,
                        })
                      }
                      disabled={!newIngredient.productId}
                      className='w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 disabled:opacity-40'
                    />
                    <span className='text-xs text-gray-600 dark:text-gray-400'>
                      Opcional
                    </span>
                  </label>
                  <label
                    className='flex items-center gap-1.5 pb-2 cursor-pointer shrink-0'
                    title='Solo se consume en empaques internos'
                  >
                    <input
                      type='checkbox'
                      checked={newIngredient.soloInterno}
                      onChange={(e) =>
                        setNewIngredient({
                          ...newIngredient,
                          soloInterno: e.target.checked,
                        })
                      }
                      disabled={!newIngredient.productId}
                      className='w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 disabled:opacity-40'
                    />
                    <span className='text-xs text-gray-600 dark:text-gray-400'>
                      Solo interno
                    </span>
                  </label>
                  <button
                    type='button'
                    onClick={handleAddIngredient}
                    disabled={
                      !newIngredient.productId || !newIngredient.quantity
                    }
                    className='flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0'
                  >
                    <Plus className='w-4 h-4' />
                    <span className='hidden sm:inline'>Agregar</span>
                  </button>
                </div>
              </div>

              {/* ── Lista de artículos agregados ── */}
              {ingredients.length > 0 && (
                <div className='space-y-1.5'>
                  {ingredients.map((ing, idx) => {
                    const product =
                      ing.product ||
                      products.find(
                        (p) => String(p.id) === String(ing.productId),
                      );
                    const qty = parseFloat(ing.quantity || 0);
                    const waste = parseFloat(ing.wastePercentage || 0);
                    const cost = parseFloat(ing.costPerUnit || 0);
                    const subtotal = qty * (1 + waste / 100) * cost;
                    const unitLabel =
                      product?.unit?.abbreviation || product?.unit?.name || "";

                    return (
                      <motion.div
                        key={`${ing.productId}-${idx}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className='group flex items-center gap-3 px-3 py-2.5 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-700 transition-all'
                      >
                        <div className='w-6 h-6 flex items-center justify-center bg-green-100 dark:bg-green-900/30 rounded-full shrink-0'>
                          <span className='text-xs font-bold text-green-700 dark:text-green-400'>
                            {idx + 1}
                          </span>
                        </div>
                        <div className='flex-1 min-w-0'>
                          <div className='flex items-center gap-1.5'>
                            <span className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                              {product?.name || "—"}
                            </span>
                            {product?.brand?.name && (
                              <span className='text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 shrink-0'>
                                {product.brand.name}
                              </span>
                            )}
                            {ing.isOptional && (
                              <span className='text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300 shrink-0'>
                                Opcional
                              </span>
                            )}
                            {ing.soloInterno && (
                              <span className='text-xs px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300 shrink-0 flex items-center gap-0.5'>
                                <Lock className='w-3 h-3' />
                                Interno
                              </span>
                            )}
                          </div>
                          <p className='text-xs text-gray-400 dark:text-gray-500'>
                            {product?.code}
                          </p>
                        </div>
                        <div className='hidden md:flex items-center gap-4 shrink-0 text-xs'>
                          <span className='text-gray-700 dark:text-gray-300 font-medium'>
                            {qty}{" "}
                            <span className='text-gray-400'>{unitLabel}</span>
                          </span>
                          {waste > 0 && (
                            <span className='text-orange-500'>
                              {waste}% merma
                            </span>
                          )}
                          <span className='text-gray-500 dark:text-gray-400'>
                            {formatMoney(cost)} c/u
                          </span>
                          <span className='font-semibold text-green-600 dark:text-green-400'>
                            {formatMoney(subtotal)}
                          </span>
                        </div>
                        <div className='md:hidden text-right shrink-0'>
                          <p className='text-xs font-semibold text-green-600 dark:text-green-400'>
                            {formatMoney(subtotal)}
                          </p>
                          <p className='text-xs text-gray-400'>
                            {qty} {unitLabel}
                          </p>
                        </div>
                        <button
                          type='button'
                          onClick={() => handleRemoveIngredient(idx)}
                          className='p-1 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded opacity-0 group-hover:opacity-100 transition-all shrink-0'
                          title='Quitar'
                        >
                          <Trash2 className='w-3.5 h-3.5' />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {ingredients.length === 0 && groupCount === 0 && (
                <div className='py-4 text-center'>
                  <p className='text-sm text-gray-400 dark:text-gray-500'>
                    Aún no has agregado artículos. Selecciona un producto arriba
                    y presiona{" "}
                    <span className='font-semibold text-green-600 dark:text-green-400'>
                      Agregar
                    </span>
                    .
                  </p>
                </div>
              )}

              {/* ═══ Sección: Grupos intercambiables ═══ */}
              <div className='mt-6 space-y-4'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Layers className='w-4 h-4 text-purple-600 dark:text-purple-400' />
                    <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500'>
                      Grupos intercambiables
                    </h3>
                    {groupCount > 0 && (
                      <span className='px-1.5 py-0.5 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300'>
                        {groupCount}
                      </span>
                    )}
                  </div>
                </div>

                <p className='text-xs text-gray-400 dark:text-gray-500'>
                  Crea grupos de ingredientes alternativos. Por ejemplo, un
                  grupo "Caja" con distintas marcas, o un grupo "PLU" con
                  distintas etiquetas. Solo el artículo marcado como
                  predeterminado se usa para el costeo.
                </p>

                {/* Crear nuevo grupo */}
                <div className='flex gap-2'>
                  <input
                    type='text'
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder='Nombre del grupo (ej: Caja, PLU, Etiqueta...)'
                    className='flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleCreateGroup();
                      }
                    }}
                  />
                  <button
                    type='button'
                    onClick={handleCreateGroup}
                    disabled={
                      !newGroupName.trim() || !!findGroupKeyByName(newGroupName)
                    }
                    className='flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0'
                  >
                    <Plus className='w-4 h-4' />
                    Crear Grupo
                  </button>
                </div>

                {/* Lista de grupos */}
                {Object.entries(groups).map(([groupKey, items]) => (
                  <div
                    key={groupKey}
                    className='rounded-xl border border-purple-200 dark:border-purple-800/50 bg-purple-50/30 dark:bg-purple-950/10 overflow-hidden'
                  >
                    {/* Header del grupo */}
                    <div className='flex items-center justify-between px-4 py-2.5 bg-purple-100/60 dark:bg-purple-900/20 border-b border-purple-200 dark:border-purple-800/50'>
                      <div className='flex items-center gap-2'>
                        <Layers className='w-4 h-4 text-purple-600 dark:text-purple-400' />
                        <span className='text-sm font-semibold text-purple-800 dark:text-purple-300'>
                          {groupKey}
                        </span>
                        <span className='text-xs text-purple-500 dark:text-purple-400'>
                          ({items.length} alternativa
                          {items.length !== 1 ? "s" : ""})
                        </span>
                      </div>
                      <div className='flex items-center gap-1'>
                        <button
                          type='button'
                          onClick={() =>
                            setAddingToGroup(
                              addingToGroup === groupKey ? null : groupKey,
                            )
                          }
                          className='flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-purple-700 dark:text-purple-300 hover:bg-purple-200/60 dark:hover:bg-purple-800/40 rounded-lg transition-colors'
                        >
                          <Plus className='w-3.5 h-3.5' />
                          Alternativa
                        </button>
                        <button
                          type='button'
                          onClick={() => handleDeleteGroup(groupKey)}
                          disabled={
                            shouldAutoCajaGroup &&
                            findGroupKeyByName("caja") === groupKey
                          }
                          className='p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed'
                          title={
                            shouldAutoCajaGroup &&
                            findGroupKeyByName("caja") === groupKey
                              ? "Grupo Caja requerido para recetas de empaque tipo pallet"
                              : "Eliminar grupo"
                          }
                        >
                          <Trash2 className='w-3.5 h-3.5' />
                        </button>
                      </div>
                    </div>

                    {/* Form para agregar alternativa */}
                    {addingToGroup === groupKey && (
                      <div className='p-3 border-b border-purple-200 dark:border-purple-800/50 bg-white/50 dark:bg-gray-900/50 space-y-2'>
                        <Select
                          options={getAvailableGroupProducts(groupKey).map(
                            productToOption,
                          )}
                          value={
                            newGroupItem.productId
                              ? getAvailableGroupProducts(groupKey)
                                  .map(productToOption)
                                  .find(
                                    (o) =>
                                      String(o.value) ===
                                      String(newGroupItem.productId),
                                  ) || null
                              : null
                          }
                          onChange={handleSelectGroupItem}
                          formatOptionLabel={formatProductOption}
                          placeholder='Buscar artículo alternativo...'
                          isClearable
                          isSearchable
                          noOptionsMessage={() => "Sin artículos disponibles"}
                          styles={selectStyles}
                          menuPortalTarget={document.body}
                          menuPosition='fixed'
                          filterOption={(option, input) => {
                            if (!input) return true;
                            const term = input.toLowerCase();
                            return (
                              option.data.label?.toLowerCase().includes(term) ||
                              option.data.code?.toLowerCase().includes(term) ||
                              option.data.brand?.toLowerCase().includes(term)
                            );
                          }}
                        />
                        <div className='flex items-end gap-3'>
                          <div className='flex-1'>
                            <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                              Cantidad <span className='text-red-500'>*</span>
                            </label>
                            <input
                              type='number'
                              step='0.01'
                              min='0.01'
                              value={newGroupItem.quantity}
                              onChange={(e) =>
                                setNewGroupItem({
                                  ...newGroupItem,
                                  quantity: e.target.value,
                                })
                              }
                              placeholder='0.00'
                              disabled={!newGroupItem.productId}
                              className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-40'
                            />
                          </div>
                          <div className='flex-1'>
                            <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                              Costo unitario
                            </label>
                            <div className='relative'>
                              <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400'>
                                $
                              </span>
                              <input
                                type='number'
                                step='0.01'
                                min='0'
                                value={newGroupItem.costPerUnit}
                                onChange={(e) =>
                                  setNewGroupItem({
                                    ...newGroupItem,
                                    costPerUnit: e.target.value,
                                  })
                                }
                                placeholder='0.00'
                                disabled={!newGroupItem.productId}
                                className='w-full pl-7 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-40'
                              />
                            </div>
                          </div>
                          <label
                            className='flex items-center gap-1.5 pb-2 cursor-pointer shrink-0'
                            title='Solo se consume en empaques internos'
                          >
                            <input
                              type='checkbox'
                              checked={newGroupItem.soloInterno}
                              onChange={(e) =>
                                setNewGroupItem({
                                  ...newGroupItem,
                                  soloInterno: e.target.checked,
                                })
                              }
                              disabled={!newGroupItem.productId}
                              className='w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 disabled:opacity-40'
                            />
                            <span className='text-xs text-gray-600 dark:text-gray-400'>
                              Solo interno
                            </span>
                          </label>
                          <button
                            type='button'
                            onClick={() => handleAddGroupItem(groupKey)}
                            disabled={
                              !newGroupItem.productId || !newGroupItem.quantity
                            }
                            className='flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0'
                          >
                            <Plus className='w-4 h-4' />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Lista de alternativas */}
                    {items.length > 0 ? (
                      <div className='divide-y divide-purple-100 dark:divide-purple-900/30'>
                        {items.map((item, idx) => {
                          const product =
                            item.product ||
                            products.find(
                              (p) => String(p.id) === String(item.productId),
                            );
                          const qty = parseFloat(item.quantity || 0);
                          const cost = parseFloat(item.costPerUnit || 0);
                          const unitLabel =
                            product?.unit?.abbreviation ||
                            product?.unit?.name ||
                            "";
                          return (
                            <div
                              key={`${groupKey}-${item.productId}-${idx}`}
                              className={`flex items-center gap-3 px-4 py-2.5 ${item.isDefault ? "bg-purple-50/80 dark:bg-purple-900/15" : ""}`}
                            >
                              {/* Radio default */}
                              <button
                                type='button'
                                onClick={() =>
                                  handleSetGroupDefault(groupKey, idx)
                                }
                                className='shrink-0'
                                title={
                                  item.isDefault
                                    ? "Predeterminado"
                                    : "Marcar como predeterminado"
                                }
                              >
                                <Star
                                  className={`w-4 h-4 ${item.isDefault ? "text-amber-500 fill-amber-500" : "text-gray-300 dark:text-gray-600 hover:text-amber-400"} transition-colors`}
                                />
                              </button>
                              {/* Info */}
                              <div className='flex-1 min-w-0'>
                                <div className='flex items-center gap-1.5'>
                                  <span className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                                    {product?.name || "—"}
                                  </span>
                                  {product?.brand?.name && (
                                    <span className='text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 shrink-0'>
                                      {product.brand.name}
                                    </span>
                                  )}
                                  {item.isDefault && (
                                    <span className='text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300 shrink-0'>
                                      Default
                                    </span>
                                  )}
                                  {item.soloInterno && (
                                    <span className='text-xs px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300 shrink-0 flex items-center gap-0.5'>
                                      <Lock className='w-3 h-3' />
                                      Interno
                                    </span>
                                  )}
                                </div>
                                <p className='text-xs text-gray-400 dark:text-gray-500'>
                                  {product?.code}
                                </p>
                              </div>
                              {/* Metrics */}
                              <div className='hidden md:flex items-center gap-3 shrink-0 text-xs'>
                                <span className='text-gray-700 dark:text-gray-300 font-medium'>
                                  {qty}{" "}
                                  <span className='text-gray-400'>
                                    {unitLabel}
                                  </span>
                                </span>
                                <span className='text-gray-500 dark:text-gray-400'>
                                  {formatMoney(cost)} c/u
                                </span>
                              </div>
                              {/* Remove */}
                              <button
                                type='button'
                                onClick={() =>
                                  handleRemoveGroupItem(groupKey, idx)
                                }
                                className='p-1 text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors shrink-0'
                                title='Quitar'
                              >
                                <Trash2 className='w-3.5 h-3.5' />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className='px-4 py-3 text-center'>
                        <p className='text-xs text-gray-400 dark:text-gray-500'>
                          Grupo vacío. Haz clic en "Alternativa" para agregar
                          opciones.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {/* ═══ Sección: Calibres y PLU ═══ */}
              {formData.variedadId && (
                <div className='mt-6 space-y-4'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <Ruler className='w-4 h-4 text-teal-600 dark:text-teal-400' />
                      <h3 className='text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500'>
                        Calibres y PLU
                      </h3>
                      {recipeCalibres.length > 0 && (
                        <span className='px-1.5 py-0.5 text-xs font-medium rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300'>
                          {recipeCalibres.length}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className='text-xs text-gray-400 dark:text-gray-500'>
                    Asigna los calibres disponibles para esta receta y asocia
                    productos PLU (etiquetas) a cada calibre. Marca si es
                    orgánico o convencional.
                  </p>

                  {/* Lista de calibres disponibles */}
                  {loadingCalibres ? (
                    <div className='py-3 text-center text-xs text-teal-500 dark:text-teal-400 border border-dashed border-teal-300 dark:border-teal-700 rounded-lg'>
                      Cargando calibres...
                    </div>
                  ) : effectiveCalibres.length === 0 ? (
                    <div className='py-3 text-center text-xs text-gray-400 dark:text-gray-500 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg'>
                      No hay calibres registrados para este cultivo/variedad
                    </div>
                  ) : (
                    <div className='space-y-2'>
                      {effectiveCalibres.map((cal) => {
                        const isAssigned = recipeCalibres.some(
                          (rc) => String(rc.calibreId) === String(cal.id),
                        );
                        const assignedCalibre = recipeCalibres.find(
                          (rc) => String(rc.calibreId) === String(cal.id),
                        );

                        return (
                          <div
                            key={cal.id}
                            className={`rounded-xl border transition-all ${isAssigned ? "border-teal-300 dark:border-teal-700 bg-teal-50/30 dark:bg-teal-950/10" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"}`}
                          >
                            {/* Header del calibre */}
                            <div className='flex items-center justify-between px-4 py-2.5'>
                              <div className='flex items-center gap-3'>
                                <label className='flex items-center gap-2 cursor-pointer'>
                                  <input
                                    type='checkbox'
                                    checked={isAssigned}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setRecipeCalibres((prev) => [
                                          ...prev,
                                          {
                                            calibreId: cal.id,
                                            calibre: cal,
                                            plus: [],
                                          },
                                        ]);
                                      } else {
                                        setRecipeCalibres((prev) =>
                                          prev.filter(
                                            (rc) =>
                                              String(rc.calibreId) !==
                                              String(cal.id),
                                          ),
                                        );
                                      }
                                    }}
                                    className='w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500'
                                  />
                                  <Ruler className='w-3.5 h-3.5 text-teal-600 dark:text-teal-400' />
                                  <span className='text-sm font-medium text-gray-800 dark:text-white'>
                                    {cal.nombre}
                                  </span>
                                </label>
                                <span className='px-2 py-0.5 text-xs font-mono font-semibold rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'>
                                  {cal.valor}
                                </span>
                              </div>
                              {isAssigned &&
                                assignedCalibre?.plus?.length > 0 && (
                                  <span className='text-xs text-teal-600 dark:text-teal-400'>
                                    {assignedCalibre.plus.length} PLU
                                    {assignedCalibre.plus.length > 1 ? "s" : ""}
                                  </span>
                                )}
                            </div>

                            {/* Sección PLU (solo si está asignado) */}
                            {isAssigned && (
                              <div className='border-t border-teal-200 dark:border-teal-800/50 px-4 py-3 space-y-2'>
                                <div className='flex items-center gap-2 mb-2'>
                                  <Tag className='w-3.5 h-3.5 text-teal-500 dark:text-teal-400' />
                                  <span className='text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider'>
                                    Productos PLU
                                  </span>
                                </div>

                                {/* PLU items existentes */}
                                {assignedCalibre?.plus?.map((plu, pluIdx) => {
                                  const pluProduct =
                                    plu.product ||
                                    products.find(
                                      (p) =>
                                        String(p.id) === String(plu.productId),
                                    );
                                  return (
                                    <div
                                      key={`plu-${cal.id}-${pluIdx}`}
                                      className='flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700'
                                    >
                                      <Package className='w-3.5 h-3.5 text-gray-400 shrink-0' />
                                      <span className='text-sm text-gray-800 dark:text-white truncate flex-1'>
                                        {pluProduct?.name || "—"}
                                      </span>
                                      {pluProduct?.pluNumber && (
                                        <span className='text-xs font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'>
                                          PLU {pluProduct.pluNumber}
                                        </span>
                                      )}
                                      <button
                                        type='button'
                                        onClick={() => {
                                          setRecipeCalibres((prev) =>
                                            prev.map((rc) => {
                                              if (
                                                String(rc.calibreId) !==
                                                String(cal.id)
                                              )
                                                return rc;
                                              return {
                                                ...rc,
                                                plus: [
                                                  ...(rc.plus || []).slice(
                                                    0,
                                                    pluIdx,
                                                  ),
                                                  ...(rc.plus || []).slice(
                                                    pluIdx + 1,
                                                  ),
                                                ],
                                              };
                                            }),
                                          );
                                        }}
                                        className={`px-2 py-0.5 text-xs font-medium rounded-full transition-colors ${plu.isOrganic ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 hover:bg-green-200" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200"}`}
                                        title='Click para eliminar PLU'
                                      >
                                        {plu.isOrganic ? (
                                          <span className='flex items-center gap-1'>
                                            <Leaf className='w-3 h-3' />
                                            Orgánico
                                          </span>
                                        ) : (
                                          "Convencional"
                                        )}
                                      </button>
                                      <label className='flex items-center gap-1 cursor-pointer shrink-0'>
                                        <input
                                          type='checkbox'
                                          checked={plu.isOrganic}
                                          onChange={(e) => {
                                            setRecipeCalibres((prev) =>
                                              prev.map((rc) => {
                                                if (
                                                  String(rc.calibreId) !==
                                                  String(cal.id)
                                                )
                                                  return rc;
                                                return {
                                                  ...rc,
                                                  plus: rc.plus.map((p, i) =>
                                                    i === pluIdx
                                                      ? {
                                                          ...p,
                                                          isOrganic:
                                                            e.target.checked,
                                                        }
                                                      : p,
                                                  ),
                                                };
                                              }),
                                            );
                                          }}
                                          className='w-3.5 h-3.5 rounded border-gray-300 text-green-600 focus:ring-green-500'
                                        />
                                        <Leaf className='w-3 h-3 text-green-500' />
                                      </label>
                                      <button
                                        type='button'
                                        onClick={() => {
                                          setRecipeCalibres((prev) =>
                                            prev.map((rc) => {
                                              if (
                                                String(rc.calibreId) !==
                                                String(cal.id)
                                              )
                                                return rc;
                                              return {
                                                ...rc,
                                                plus: rc.plus.filter(
                                                  (_, i) => i !== pluIdx,
                                                ),
                                              };
                                            }),
                                          );
                                        }}
                                        className='p-1 text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors shrink-0'
                                        title='Quitar PLU'
                                      >
                                        <Trash2 className='w-3 h-3' />
                                      </button>
                                    </div>
                                  );
                                })}

                                {/* Select para agregar PLU */}
                                <Select
                                  options={products
                                    .filter((p) => {
                                      const usedIds = (
                                        assignedCalibre?.plus || []
                                      ).map((pl) => String(pl.productId));
                                      return !usedIds.includes(String(p.id));
                                    })
                                    .map(productToOption)}
                                  value={null}
                                  onChange={(opt) => {
                                    if (!opt) return;
                                    const product = products.find(
                                      (p) => p.id === parseInt(opt.value),
                                    );
                                    setRecipeCalibres((prev) =>
                                      prev.map((rc) => {
                                        if (
                                          String(rc.calibreId) !==
                                          String(cal.id)
                                        )
                                          return rc;
                                        return {
                                          ...rc,
                                          plus: [
                                            ...(rc.plus || []),
                                            {
                                              productId: String(opt.value),
                                              product,
                                              isOrganic: false,
                                              notes: "",
                                            },
                                          ],
                                        };
                                      }),
                                    );
                                  }}
                                  formatOptionLabel={formatProductOption}
                                  placeholder='Buscar producto PLU para agregar...'
                                  isClearable
                                  isSearchable
                                  noOptionsMessage={() =>
                                    "Sin productos disponibles"
                                  }
                                  styles={selectStyles}
                                  menuPortalTarget={document.body}
                                  menuPosition='fixed'
                                  filterOption={(option, input) => {
                                    if (!input) return true;
                                    const term = input.toLowerCase();
                                    return (
                                      option.data.label
                                        ?.toLowerCase()
                                        .includes(term) ||
                                      option.data.code
                                        ?.toLowerCase()
                                        .includes(term) ||
                                      option.data.brand
                                        ?.toLowerCase()
                                        .includes(term)
                                    );
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* ── Footer ── */}
        <div className='flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
          <div className='text-sm text-gray-500 dark:text-gray-400'>
            {totalItemCount > 0 && (
              <span>
                {totalItemCount} artículo
                {totalItemCount > 1 ? "s" : ""}
                {groupCount > 0 &&
                  ` (${groupCount} grupo${groupCount > 1 ? "s" : ""})`}{" "}
                • Costo estimado:{" "}
                <span className='font-semibold text-green-600 dark:text-green-400'>
                  {formatMoney(estimatedTotal)}
                </span>
              </span>
            )}
          </div>
          <div className='flex gap-3'>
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
  const isDark = useIsDark();
  const selectStyles = getReactSelectStyles(isDark);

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
    if (!productId) {
      setNewItem({ ...newItem, productId: "", costPerUnit: "", unitId: "" });
      return;
    }
    const product = products.find((p) => p.id === parseInt(productId));
    setNewItem({
      ...newItem,
      productId,
      costPerUnit: product?.costPrice || "",
      unitId: product?.unitId || product?.unit?.id || "",
    });
  };

  // Obtener info del producto seleccionado en el form
  const selectedNewProduct = newItem.productId
    ? products.find((p) => p.id === parseInt(newItem.productId))
    : null;

  if (!isOpen || !recipe) return null;

  const statusCfg = STATUS_CONFIG[recipe.status] || STATUS_CONFIG.draft;
  const items = recipe.items || [];
  const totalCost = parseFloat(recipe.estimatedCost || 0);
  const costPerUnit =
    recipe.outputQuantity > 0
      ? totalCost / parseFloat(recipe.outputQuantity || 1)
      : 0;

  // Separar ingredientes fijos vs grupos
  const fixedItems = items.filter((i) => !i.groupKey);
  const groupMap = {};
  items
    .filter((i) => i.groupKey)
    .forEach((i) => {
      if (!groupMap[i.groupKey]) groupMap[i.groupKey] = [];
      groupMap[i.groupKey].push(i);
    });
  const groupKeys = Object.keys(groupMap);

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col'
      >
        {/* ── Header ── */}
        <div className='relative px-6 py-5 bg-linear-to-r from-amber-500 to-orange-500 dark:from-amber-700 dark:to-orange-700'>
          <button
            onClick={onClose}
            className='absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white'
          >
            <X className='w-5 h-5' />
          </button>
          <div className='flex items-center gap-3 mb-1'>
            <ChefHat className='w-6 h-6 text-white/80' />
            <h2 className='text-xl font-bold text-white'>{recipe.name}</h2>
          </div>
          <div className='flex items-center gap-2 mt-1.5 flex-wrap'>
            <span className='px-2 py-0.5 text-xs font-medium rounded-full bg-white/20 text-white'>
              {recipe.code}
            </span>
            <span className='px-2 py-0.5 text-xs font-medium rounded-full bg-white/20 text-white'>
              v{recipe.version}
            </span>
            <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
            {recipe.recipeType && RECIPE_TYPE_CONFIG[recipe.recipeType] && (
              <span
                className='px-2 py-0.5 text-xs font-medium rounded-full'
                style={{
                  backgroundColor: RECIPE_TYPE_CONFIG[recipe.recipeType].bg,
                  color: RECIPE_TYPE_CONFIG[recipe.recipeType].text,
                }}
              >
                {RECIPE_TYPE_CONFIG[recipe.recipeType].label}
              </span>
            )}
          </div>
        </div>

        {/* ── Content ── */}
        <div className='overflow-y-auto flex-1'>
          {/* Producto terminado + resumen costos */}
          <div className='px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700'>
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              {/* Producto terminado */}
              <div className='md:col-span-2 flex items-center gap-3'>
                <div className='p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg'>
                  <Package className='w-5 h-5 text-amber-600 dark:text-amber-400' />
                </div>
                <div className='min-w-0'>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Producto terminado
                  </p>
                  {recipe.outputProduct ? (
                    <p className='text-sm font-semibold text-gray-800 dark:text-white truncate'>
                      {recipe.outputProduct.name}
                      <span className='ml-1 text-xs font-normal text-gray-500 dark:text-gray-400'>
                        × {recipe.outputQuantity}{" "}
                        {recipe.outputUnit?.abbreviation || ""}
                      </span>
                    </p>
                  ) : (
                    <p className='text-sm text-gray-400 dark:text-gray-500 italic'>
                      No definido
                    </p>
                  )}
                </div>
              </div>
              {/* Métricas */}
              <div className='text-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Costo total
                </p>
                <p className='text-lg font-bold text-green-600 dark:text-green-400'>
                  {formatMoney(totalCost)}
                </p>
              </div>
              <div className='text-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700'>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Costo unitario
                </p>
                <p className='text-lg font-bold text-blue-600 dark:text-blue-400'>
                  {formatMoney(costPerUnit)}
                </p>
              </div>
            </div>
          </div>

          <div className='px-6 py-5 space-y-4'>
            {/* Título sección + acciones */}
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <h3 className='text-lg font-semibold text-gray-800 dark:text-white'>
                  Ingredientes
                </h3>
                <span className='px-2 py-0.5 text-xs font-medium rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'>
                  {fixedItems.length}
                </span>
                {groupKeys.length > 0 && (
                  <span className='px-2 py-0.5 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300'>
                    {groupKeys.length} grupo{groupKeys.length > 1 ? "s" : ""}
                  </span>
                )}
              </div>
              <div className='flex gap-2'>
                <button
                  onClick={() => onRecalculate(recipe.id)}
                  className='flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                >
                  <Calculator className='w-3.5 h-3.5' />
                  Recalcular
                </button>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className='flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors shadow-sm'
                >
                  <Plus className='w-3.5 h-3.5' />
                  Agregar
                </button>
              </div>
            </div>

            {/* ── Form agregar ingrediente ── */}
            <AnimatePresence>
              {showAddForm && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className='rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-900/10 overflow-hidden'
                >
                  <div className='flex items-center justify-between px-4 py-2.5 bg-amber-100/60 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800'>
                    <div className='flex items-center gap-2'>
                      <Plus className='w-4 h-4 text-amber-600 dark:text-amber-400' />
                      <span className='text-sm font-semibold text-amber-800 dark:text-amber-300'>
                        Nuevo ingrediente
                      </span>
                    </div>
                    <button
                      onClick={resetNewItem}
                      className='p-1 hover:bg-amber-200 dark:hover:bg-amber-800/40 rounded-lg transition-colors text-gray-500 dark:text-gray-400'
                    >
                      <X className='w-4 h-4' />
                    </button>
                  </div>

                  <div className='p-4 space-y-3'>
                    {/* Producto select - ancho completo */}
                    <Select
                      options={availableProducts.map(productToOption)}
                      value={
                        newItem.productId
                          ? availableProducts
                              .map(productToOption)
                              .find(
                                (o) =>
                                  String(o.value) === String(newItem.productId),
                              ) || null
                          : null
                      }
                      onChange={(opt) =>
                        handleProductSelect(opt ? String(opt.value) : "")
                      }
                      formatOptionLabel={formatProductOption}
                      placeholder='Buscar artículo por código, nombre o marca...'
                      isClearable
                      isSearchable
                      noOptionsMessage={() => "Sin resultados"}
                      styles={selectStyles}
                      menuPortalTarget={document.body}
                      menuPosition='fixed'
                      filterOption={(option, input) => {
                        if (!input) return true;
                        const term = input.toLowerCase();
                        return (
                          option.data.label?.toLowerCase().includes(term) ||
                          option.data.code?.toLowerCase().includes(term) ||
                          option.data.brand?.toLowerCase().includes(term)
                        );
                      }}
                    />

                    {/* Info del producto seleccionado */}
                    <AnimatePresence>
                      {selectedNewProduct && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className='flex items-center gap-3 px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700'
                        >
                          <Package className='w-4 h-4 text-amber-500 shrink-0' />
                          <span className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                            {selectedNewProduct.name}
                          </span>
                          {selectedNewProduct.brand?.name && (
                            <span className='text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 shrink-0'>
                              {selectedNewProduct.brand.name}
                            </span>
                          )}
                          <span className='ml-auto text-xs text-gray-500 dark:text-gray-400 shrink-0'>
                            Unidad:{" "}
                            <span className='font-medium text-gray-700 dark:text-gray-300'>
                              {selectedNewProduct.unit?.abbreviation ||
                                selectedNewProduct.unit?.name ||
                                "—"}
                            </span>
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Campos numéricos */}
                    <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                      <div>
                        <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                          Cantidad <span className='text-red-500'>*</span>
                        </label>
                        <input
                          type='number'
                          step='0.01'
                          min='0.01'
                          value={newItem.quantity}
                          onChange={(e) =>
                            setNewItem({ ...newItem, quantity: e.target.value })
                          }
                          placeholder='0.00'
                          className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                        />
                      </div>
                      <div>
                        <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                          Costo unitario
                        </label>
                        <div className='relative'>
                          <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400'>
                            $
                          </span>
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
                            placeholder='0.00'
                            className='w-full pl-7 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                          />
                        </div>
                      </div>
                      <div>
                        <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                          Merma %
                        </label>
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
                          placeholder='0'
                          className='w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                        />
                      </div>
                      <div className='flex items-end'>
                        <label className='flex items-center gap-2 pb-2 cursor-pointer'>
                          <input
                            type='checkbox'
                            checked={newItem.isOptional}
                            onChange={(e) =>
                              setNewItem({
                                ...newItem,
                                isOptional: e.target.checked,
                              })
                            }
                            className='w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500'
                          />
                          <span className='text-sm text-gray-700 dark:text-gray-300'>
                            Opcional
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className='flex justify-end'>
                      <button
                        onClick={handleAddItem}
                        disabled={
                          saving || !newItem.productId || !newItem.quantity
                        }
                        className='flex items-center gap-2 px-5 py-2 text-sm font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm'
                      >
                        <Plus className='w-4 h-4' />
                        {saving ? "Agregando..." : "Agregar"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Lista de ingredientes como cards ── */}
            {fixedItems.length === 0 && groupKeys.length === 0 ? (
              <div className='py-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl'>
                <Package className='w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
                <p className='text-gray-500 dark:text-gray-400 font-medium'>
                  Sin ingredientes
                </p>
                <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
                  Haz clic en "Agregar" para comenzar a construir tu receta
                </p>
              </div>
            ) : (
              <div className='space-y-2'>
                {fixedItems.map((item, idx) => {
                  const qty = parseFloat(item.quantity || 0);
                  const waste = parseFloat(item.wastePercentage || 0);
                  const cost = parseFloat(item.costPerUnit || 0);
                  const subtotal = qty * (1 + waste / 100) * cost;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className='group flex items-center gap-4 px-4 py-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-sm transition-all'
                    >
                      {/* Icono + info producto */}
                      <div className='flex items-center gap-3 flex-1 min-w-0'>
                        <div className='p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg shrink-0'>
                          <Package className='w-4 h-4 text-gray-500 dark:text-gray-400' />
                        </div>
                        <div className='min-w-0'>
                          <div className='flex items-center gap-2'>
                            <p className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                              {item.product?.name || "—"}
                            </p>
                            {item.product?.brand?.name && (
                              <span className='text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 shrink-0'>
                                {item.product.brand.name}
                              </span>
                            )}
                            {item.isOptional && (
                              <span className='text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300 shrink-0'>
                                Opcional
                              </span>
                            )}
                          </div>
                          <p className='text-xs text-gray-400 dark:text-gray-500'>
                            {item.product?.code || ""}
                          </p>
                        </div>
                      </div>

                      {/* Métricas inline */}
                      <div className='hidden md:flex items-center gap-6 shrink-0 text-sm'>
                        <div className='text-center min-w-[60px]'>
                          <p className='text-xs text-gray-400 dark:text-gray-500'>
                            Cant.
                          </p>
                          <p className='font-medium text-gray-800 dark:text-white'>
                            {qty}{" "}
                            <span className='text-xs text-gray-400 dark:text-gray-500'>
                              {item.unit?.abbreviation || ""}
                            </span>
                          </p>
                        </div>
                        {waste > 0 && (
                          <div className='text-center min-w-[50px]'>
                            <p className='text-xs text-gray-400 dark:text-gray-500'>
                              Merma
                            </p>
                            <p className='font-medium text-orange-500'>
                              {waste}%
                            </p>
                          </div>
                        )}
                        <div className='text-center min-w-[70px]'>
                          <p className='text-xs text-gray-400 dark:text-gray-500'>
                            C. Unit.
                          </p>
                          <p className='font-medium text-gray-700 dark:text-gray-300'>
                            {formatMoney(cost)}
                          </p>
                        </div>
                        <div className='text-center min-w-20'>
                          <p className='text-xs text-gray-400 dark:text-gray-500'>
                            Subtotal
                          </p>
                          <p className='font-semibold text-green-600 dark:text-green-400'>
                            {formatMoney(subtotal)}
                          </p>
                        </div>
                      </div>

                      {/* Métricas mobile */}
                      <div className='md:hidden text-right shrink-0'>
                        <p className='text-sm font-semibold text-green-600 dark:text-green-400'>
                          {formatMoney(subtotal)}
                        </p>
                        <p className='text-xs text-gray-400 dark:text-gray-500'>
                          {qty} {item.unit?.abbreviation || ""} × $
                          {formatDecimal(cost, 2)}
                        </p>
                      </div>

                      {/* Botón eliminar */}
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className='p-1.5 text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0'
                        title='Eliminar'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </motion.div>
                  );
                })}

                {/* Total */}
                <div className='flex items-center justify-end gap-4 px-4 py-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700'>
                  <span className='text-sm font-medium text-gray-600 dark:text-gray-400'>
                    Costo total estimado:
                  </span>
                  <span className='text-lg font-bold text-green-600 dark:text-green-400'>
                    {formatMoney(totalCost)}
                  </span>
                </div>
              </div>
            )}

            {/* ── Grupos intercambiables ── */}
            {groupKeys.length > 0 && (
              <div className='mt-4 space-y-3'>
                <div className='flex items-center gap-2'>
                  <Layers className='w-4 h-4 text-purple-600 dark:text-purple-400' />
                  <h4 className='text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500'>
                    Grupos intercambiables
                  </h4>
                </div>

                {groupKeys.map((gk) => (
                  <div
                    key={gk}
                    className='rounded-xl border border-purple-200 dark:border-purple-800/50 bg-purple-50/30 dark:bg-purple-950/10 overflow-hidden'
                  >
                    <div className='flex items-center gap-2 px-4 py-2 bg-purple-100/60 dark:bg-purple-900/20 border-b border-purple-200 dark:border-purple-800/50'>
                      <Layers className='w-4 h-4 text-purple-600 dark:text-purple-400' />
                      <span className='text-sm font-semibold text-purple-800 dark:text-purple-300'>
                        {gk}
                      </span>
                      <span className='text-xs text-purple-500 dark:text-purple-400'>
                        ({groupMap[gk].length} alternativa
                        {groupMap[gk].length !== 1 ? "s" : ""})
                      </span>
                    </div>
                    <div className='divide-y divide-purple-100 dark:divide-purple-900/30'>
                      {groupMap[gk].map((item, idx) => {
                        const qty = parseFloat(item.quantity || 0);
                        const cost = parseFloat(item.costPerUnit || 0);
                        const unitLabel =
                          item.unit?.abbreviation ||
                          item.product?.unit?.abbreviation ||
                          "";
                        return (
                          <div
                            key={item.id || idx}
                            className={`flex items-center gap-3 px-4 py-2.5 ${item.isDefault ? "bg-purple-50/80 dark:bg-purple-900/15" : ""}`}
                          >
                            <Star
                              className={`w-4 h-4 shrink-0 ${item.isDefault ? "text-amber-500 fill-amber-500" : "text-gray-300 dark:text-gray-600"}`}
                            />
                            <div className='flex-1 min-w-0'>
                              <div className='flex items-center gap-1.5'>
                                <span className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                                  {item.product?.name || "—"}
                                </span>
                                {item.product?.brand?.name && (
                                  <span className='text-xs px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 shrink-0'>
                                    {item.product.brand.name}
                                  </span>
                                )}
                                {item.isDefault && (
                                  <span className='text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300 shrink-0'>
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className='text-xs text-gray-400 dark:text-gray-500'>
                                {item.product?.code}
                              </p>
                            </div>
                            <div className='hidden md:flex items-center gap-3 shrink-0 text-xs'>
                              <span className='text-gray-700 dark:text-gray-300 font-medium'>
                                {qty}{" "}
                                <span className='text-gray-400'>
                                  {unitLabel}
                                </span>
                              </span>
                              <span className='text-gray-500 dark:text-gray-400'>
                                {formatMoney(cost)} c/u
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className='p-1 text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors shrink-0 opacity-0 group-hover:opacity-100'
                              title='Eliminar'
                            >
                              <Trash2 className='w-3.5 h-3.5' />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── Calibres y PLU ── */}
            {recipe.recipeCalibres && recipe.recipeCalibres.length > 0 && (
              <div className='mt-4 space-y-3'>
                <div className='flex items-center gap-2'>
                  <Ruler className='w-4 h-4 text-teal-600 dark:text-teal-400' />
                  <h4 className='text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500'>
                    Calibres y PLU
                  </h4>
                  <span className='px-1.5 py-0.5 text-xs font-medium rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300'>
                    {recipe.recipeCalibres.length}
                  </span>
                </div>

                {recipe.recipeCalibres.map((rc, rcIdx) => (
                  <div
                    key={rc.id || rcIdx}
                    className='rounded-xl border border-teal-200 dark:border-teal-800/50 bg-teal-50/30 dark:bg-teal-950/10 overflow-hidden'
                  >
                    <div className='flex items-center gap-2 px-4 py-2 bg-teal-100/60 dark:bg-teal-900/20 border-b border-teal-200 dark:border-teal-800/50'>
                      <Ruler className='w-4 h-4 text-teal-600 dark:text-teal-400' />
                      <span className='text-sm font-semibold text-teal-800 dark:text-teal-300'>
                        {rc.calibre?.nombre || "Calibre"}
                      </span>
                      <span className='px-2 py-0.5 text-xs font-mono font-semibold rounded-full bg-teal-200/60 dark:bg-teal-800/40 text-teal-700 dark:text-teal-300'>
                        {rc.calibre?.valor}
                      </span>
                      {rc.plus && rc.plus.length > 0 && (
                        <span className='text-xs text-teal-500 dark:text-teal-400'>
                          ({rc.plus.length} PLU{rc.plus.length > 1 ? "s" : ""})
                        </span>
                      )}
                    </div>
                    {rc.plus && rc.plus.length > 0 && (
                      <div className='divide-y divide-teal-100 dark:divide-teal-900/30'>
                        {rc.plus.map((plu, pluIdx) => (
                          <div
                            key={plu.id || pluIdx}
                            className='flex items-center gap-3 px-4 py-2.5'
                          >
                            <Tag className='w-3.5 h-3.5 text-teal-500 dark:text-teal-400 shrink-0' />
                            <div className='flex-1 min-w-0'>
                              <div className='flex items-center gap-1.5'>
                                <span className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                                  {plu.product?.name || "—"}
                                </span>
                                {plu.product?.pluNumber && (
                                  <span className='text-xs font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 shrink-0'>
                                    PLU {plu.product.pluNumber}
                                  </span>
                                )}
                              </div>
                              <p className='text-xs text-gray-400 dark:text-gray-500'>
                                {plu.product?.code}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 text-xs font-medium rounded-full shrink-0 ${plu.isOrganic ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"}`}
                            >
                              {plu.isOrganic ? (
                                <span className='flex items-center gap-1'>
                                  <Leaf className='w-3 h-3' />
                                  Orgánico
                                </span>
                              ) : (
                                "Convencional"
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Variedad info */}
            {recipe.variedad && (
              <div className='p-3 bg-teal-50/50 dark:bg-teal-900/10 rounded-xl border border-teal-200/50 dark:border-teal-800/30'>
                <p className='text-xs font-medium text-teal-600 dark:text-teal-400'>
                  Variedad:{" "}
                  <span className='font-semibold text-teal-800 dark:text-teal-300'>
                    {recipe.variedad.nombre}
                  </span>
                </p>
              </div>
            )}

            {/* Notas */}
            {recipe.notes && (
              <div className='p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700'>
                <p className='text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                  Notas
                </p>
                <p className='text-sm text-gray-700 dark:text-gray-300'>
                  {recipe.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className='flex items-center justify-end px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'>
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

// ── Componente de tarjeta de receta ─────────────────────────

const RecipeCard = ({ recipe, onView, onEdit, onDelete, onUseTemplate }) => {
  const statusCfg = STATUS_CONFIG[recipe.status] || STATUS_CONFIG.draft;
  const typeCfg = recipe.recipeType
    ? RECIPE_TYPE_CONFIG[recipe.recipeType]
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-amber-300 dark:hover:border-amber-600 transition-all group'
    >
      {/* Top color bar */}
      <div
        className={`h-1 rounded-t-xl ${
          recipe.status === "active"
            ? "bg-green-500"
            : recipe.status === "inactive"
              ? "bg-yellow-500"
              : recipe.status === "archived"
                ? "bg-red-400"
                : "bg-gray-300 dark:bg-gray-600"
        }`}
      />

      <div className='p-4'>
        {/* Header: name + badges */}
        <div className='flex items-start justify-between gap-2 mb-2'>
          <div className='flex-1 min-w-0'>
            <h3 className='font-semibold text-gray-900 dark:text-white truncate text-sm leading-tight'>
              {recipe.name}
            </h3>
            <p className='text-xs text-gray-400 dark:text-gray-500 mt-0.5'>
              {recipe.code} • v{recipe.version}
            </p>
          </div>
          <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
        </div>

        {/* Type badge */}
        {typeCfg && (
          <span
            className='inline-block mb-2 px-2 py-0.5 text-[10px] font-semibold rounded-full uppercase tracking-wide'
            style={{ backgroundColor: typeCfg.bg, color: typeCfg.text }}
          >
            {typeCfg.label}
          </span>
        )}

        {recipe.description && (
          <p className='text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3'>
            {recipe.description}
          </p>
        )}

        {/* Stats row */}
        <div className='grid grid-cols-2 gap-2 mb-3'>
          <div className='flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400'>
            <Layers className='w-3.5 h-3.5 text-amber-500' />
            <span>{recipe.itemsCount || 0} ingredientes</span>
          </div>
          {recipe.estimatedCost > 0 && (
            <div className='flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400 justify-end'>
              <Calculator className='w-3.5 h-3.5' />
              <span>{formatMoney(parseFloat(recipe.estimatedCost))}</span>
            </div>
          )}
        </div>

        {/* Output product */}
        {recipe.outputProduct && (
          <div className='flex items-center gap-2 px-2.5 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-lg mb-2'>
            <Package className='w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0' />
            <span className='text-xs font-medium text-amber-800 dark:text-amber-300 truncate'>
              {recipe.outputProduct.name}
            </span>
            {recipe.outputProduct.code && (
              <span className='text-[10px] text-amber-600/60 dark:text-amber-400/60 ml-auto shrink-0'>
                {recipe.outputProduct.code}
              </span>
            )}
          </div>
        )}

        {/* Meta info */}
        <div className='flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-400 dark:text-gray-500'>
          {recipe.category && (
            <span className='flex items-center gap-1'>
              <Tag className='w-3 h-3' /> {recipe.category.name}
            </span>
          )}
          {recipe.cultivo && (
            <span className='flex items-center gap-1'>
              <Sprout className='w-3 h-3 text-green-500' />{" "}
              {recipe.cultivo.nombre}
            </span>
          )}
          {recipe.variedad && (
            <span className='flex items-center gap-1'>
              <Leaf className='w-3 h-3 text-teal-500' />{" "}
              {recipe.variedad.nombre}
            </span>
          )}
        </div>
      </div>

      {/* Footer actions */}
      <div className='px-4 py-2.5 border-t border-gray-100 dark:border-gray-700/50 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
        <button
          onClick={() => onView(recipe)}
          className='p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
          title='Ver detalle'
        >
          <Eye className='w-4 h-4' />
        </button>
        <button
          onClick={() => onUseTemplate?.(recipe)}
          className='p-1.5 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors'
          title='Usar como plantilla'
        >
          <Copy className='w-4 h-4' />
        </button>
        <button
          onClick={() => onEdit(recipe)}
          className='p-1.5 text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors'
          title='Editar'
        >
          <Edit className='w-4 h-4' />
        </button>
        <button
          onClick={() => onDelete(recipe)}
          className='p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
          title='Eliminar'
        >
          <Trash2 className='w-4 h-4' />
        </button>
      </div>
    </motion.div>
  );
};

// ── Grid agrupado por Cultivo / Variedad ────────────────────

const RecipeGroupedGrid = ({
  recipes,
  onView,
  onEdit,
  onDelete,
  onUseTemplate,
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const toggleGroup = (key) =>
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  // Agrupar recetas: cultivo > variedad
  const groups = useMemo(() => {
    const map = {};

    recipes.forEach((recipe) => {
      const cultivoName = recipe.cultivo?.nombre || null;
      const variedadName = recipe.variedad?.nombre || null;

      let groupKey, groupLabel;
      if (cultivoName && variedadName) {
        groupKey = `${cultivoName}__${variedadName}`;
        groupLabel = `${cultivoName} — ${variedadName}`;
      } else if (cultivoName) {
        groupKey = `${cultivoName}__sin_variedad`;
        groupLabel = cultivoName;
      } else {
        groupKey = "__sin_clasificar";
        groupLabel = "Sin clasificar";
      }

      if (!map[groupKey]) {
        map[groupKey] = {
          key: groupKey,
          label: groupLabel,
          cultivo: cultivoName,
          variedad: variedadName,
          recipes: [],
        };
      }
      map[groupKey].recipes.push(recipe);
    });

    // Ordenar: con cultivo+variedad primero, luego solo cultivo, sin clasificar al final
    return Object.values(map).sort((a, b) => {
      if (a.key === "__sin_clasificar") return 1;
      if (b.key === "__sin_clasificar") return -1;
      return a.label.localeCompare(b.label);
    });
  }, [recipes]);

  // Si solo hay un grupo, no mostrar headers
  const singleGroup = groups.length === 1;

  return (
    <div className='space-y-6'>
      {groups.map((group) => {
        const isCollapsed = collapsedGroups[group.key];

        return (
          <div key={group.key}>
            {/* Group header */}
            {!singleGroup && (
              <button
                onClick={() => toggleGroup(group.key)}
                className='w-full flex items-center gap-3 mb-3 group/header'
              >
                <div className='flex items-center gap-2'>
                  {isCollapsed ? (
                    <ChevronRight className='w-4 h-4 text-gray-400' />
                  ) : (
                    <ChevronDown className='w-4 h-4 text-gray-400' />
                  )}
                  {group.key === "__sin_clasificar" ? (
                    <FolderOpen className='w-4 h-4 text-gray-400' />
                  ) : (
                    <Sprout className='w-4 h-4 text-green-500' />
                  )}
                  <span className='font-semibold text-gray-700 dark:text-gray-200 text-sm'>
                    {group.label}
                  </span>
                </div>
                <span className='text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full'>
                  {group.recipes.length}
                </span>
                <div className='flex-1 border-t border-gray-200 dark:border-gray-700' />
              </button>
            )}

            {/* Cards grid */}
            {!isCollapsed && (
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
                {group.recipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onUseTemplate={onUseTemplate}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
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
  const { cultivos } = useCultivos();
  const { variedades, cargarVariedades } = useVariedades();
  const { calibres: calibresList, cargarCalibresList } = useCalibres();

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cultivoFilter, setCultivoFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [templateRecipe, setTemplateRecipe] = useState(null);
  const [detailRecipe, setDetailRecipe] = useState(null);

  // Filtrar recetas
  const filtered = recipes.filter((r) => {
    const matchSearch =
      !search ||
      r.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.code?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || r.status === statusFilter;
    const matchCultivo =
      !cultivoFilter ||
      String(r.cultivoId || r.cultivo?.id || "") === cultivoFilter;
    const matchType = !typeFilter || r.recipeType === typeFilter;
    return matchSearch && matchStatus && matchCultivo && matchType;
  });

  const handleCreate = () => {
    setSelectedRecipe(null);
    setTemplateRecipe(null);
    setIsFormOpen(true);
  };

  const handleEdit = async (recipe) => {
    try {
      const full = await fetchRecipe(recipe.id);
      setSelectedRecipe(full);
      setTemplateRecipe(null);
      setIsFormOpen(true);
    } catch {
      alert.error("Error al cargar la receta para editar");
    }
  };

  const handleUseTemplate = async (recipe) => {
    try {
      const full = await fetchRecipe(recipe.id);
      // Pass as template: pre-fill form data but create a NEW recipe
      setSelectedRecipe(null);
      setTemplateRecipe({
        ...full,
        name: `${full.name} (copia)`,
        status: "draft",
        version: "1.0",
      });
      setIsFormOpen(true);
    } catch {
      alert.error("Error al cargar la receta como plantilla");
    }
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

  const handleSave = async (recipeData) => {
    try {
      if (selectedRecipe) {
        await updateRecipe(selectedRecipe.id, recipeData);
        alert.success("Receta actualizada correctamente");
      } else {
        await createRecipe(recipeData);
        alert.success("Receta creada correctamente");
      }

      setIsFormOpen(false);
      fetchRecipes();
    } catch (err) {
      alert.error(err.message || "Error al guardar la receta");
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
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los tipos</option>
            {Object.entries(RECIPE_TYPE_CONFIG).map(([value, cfg]) => (
              <option key={value} value={value}>
                {cfg.label}
              </option>
            ))}
          </select>
          <select
            value={cultivoFilter}
            onChange={(e) => setCultivoFilter(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los cultivos</option>
            {cultivos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Grid de recetas agrupadas */}
      {filtered.length === 0 ? (
        <Card>
          <div className='p-12 text-center'>
            <ChefHat className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || statusFilter || cultivoFilter || typeFilter
                ? "No se encontraron recetas con esos filtros"
                : "No hay recetas creadas"}
            </h3>
            <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
              {!search &&
                !statusFilter &&
                !cultivoFilter &&
                !typeFilter &&
                "Crea tu primera receta de producción"}
            </p>
            {!search && !statusFilter && !cultivoFilter && !typeFilter && (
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
        <RecipeGroupedGrid
          recipes={filtered}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onUseTemplate={handleUseTemplate}
        />
      )}

      {/* Modales */}
      <RecipeFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setTemplateRecipe(null);
        }}
        recipe={selectedRecipe || templateRecipe}
        isTemplate={!!templateRecipe}
        categories={categories}
        products={products}
        units={units}
        cultivos={cultivos}
        variedades={variedades}
        calibresList={calibresList}
        onLoadVariedades={cargarVariedades}
        onLoadCalibres={cargarCalibresList}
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

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  X,
  Truck,
  FolderTree,
  ChevronRight,
  ChevronDown,
  Sprout,
  Package,
  Building2,
  Tag,
  Layers,
  MapPin,
  ClipboardList,
  Receipt,
  CheckCircle2,
  DollarSign,
  Info,
  Hash,
  Gauge,
  ImagePlus,
  Check,
  ListChecks,
} from "lucide-react";
import {
  useFixedAssets,
  useAssetCategories,
  useUnitsOfMeasure,
  useBrands,
} from "../../../../../hooks/splendidfarms/inventory/catalogos";
import {
  useBranches,
  useEntities,
  useEntityTypes,
} from "../../../../../hooks/splendidfarms/administration/organizacion";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  Badge,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
  ImageUpload,
  SearchableSelect,
} from "../../../../../components/sistema";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const STATUS_OPTIONS = [
  { value: "en_uso", label: "En uso", tone: "success", dot: "bg-green-500" },
  {
    value: "en_mantenimiento",
    label: "En mantenimiento",
    tone: "warning",
    dot: "bg-yellow-500",
  },
  {
    value: "disponible",
    label: "Disponible",
    tone: "primary",
    dot: "bg-blue-500",
  },
  {
    value: "resguardo",
    label: "En resguardo",
    tone: "default",
    dot: "bg-gray-400",
  },
  {
    value: "fuera_de_servicio",
    label: "Fuera de servicio",
    tone: "purple",
    dot: "bg-purple-500",
  },
  { value: "baja", label: "Baja", tone: "danger", dot: "bg-red-500" },
];

// Radio "Ubicación": deriva qué entidades mostrar según el tipo de entidad
// (los códigos ya existen en el catálogo Tipos de Entidades de Administración).
const LOCATION_OPTIONS = [
  {
    code: "CAMPO",
    label: "Campo",
    caption: "Maquinaria y equipo agrícola",
    icon: Sprout,
  },
  {
    code: "EMPAQUE",
    label: "Empaque",
    caption: "Plantas y líneas de proceso",
    icon: Package,
  },
  {
    code: "OFICINA",
    label: "Oficina",
    caption: "Equipo administrativo",
    icon: Building2,
  },
];

const ASSET_ICONS = [
  "Truck",
  "Car",
  "Tractor",
  "Wrench",
  "Laptop",
  "Printer",
  "Monitor",
  "Package",
  "Building2",
  "Warehouse",
  "Boxes",
  "Forklift",
];

// Paleta por sección del formulario. Se listan las clases completas (no
// interpoladas) para que Tailwind las detecte al compilar.
const SECTION_COLORS = {
  blue: {
    badge: "bg-blue-100 dark:bg-blue-900/30",
    icon: "text-blue-600 dark:text-blue-400",
    border: "border-blue-100 dark:border-blue-900/40",
    bg: "bg-blue-50/40 dark:bg-blue-950/10",
    ring: "focus:ring-blue-500",
  },
  amber: {
    badge: "bg-amber-100 dark:bg-amber-900/30",
    icon: "text-amber-600 dark:text-amber-400",
    border: "border-amber-100 dark:border-amber-900/40",
    bg: "bg-amber-50/40 dark:bg-amber-950/10",
    ring: "focus:ring-amber-500",
  },
  emerald: {
    badge: "bg-emerald-100 dark:bg-emerald-900/30",
    icon: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-100 dark:border-emerald-900/40",
    bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
    ring: "focus:ring-emerald-500",
  },
  purple: {
    badge: "bg-purple-100 dark:bg-purple-900/30",
    icon: "text-purple-600 dark:text-purple-400",
    border: "border-purple-100 dark:border-purple-900/40",
    bg: "bg-purple-50/40 dark:bg-purple-950/10",
    ring: "focus:ring-purple-500",
  },
  cyan: {
    badge: "bg-cyan-100 dark:bg-cyan-900/30",
    icon: "text-cyan-600 dark:text-cyan-400",
    border: "border-cyan-100 dark:border-cyan-900/40",
    bg: "bg-cyan-50/40 dark:bg-cyan-950/10",
    ring: "focus:ring-cyan-500",
  },
  rose: {
    badge: "bg-rose-100 dark:bg-rose-900/30",
    icon: "text-rose-600 dark:text-rose-400",
    border: "border-rose-100 dark:border-rose-900/40",
    bg: "bg-rose-50/40 dark:bg-rose-950/10",
    ring: "focus:ring-rose-500",
  },
};

const statusBadge = (status) => {
  const found = STATUS_OPTIONS.find((s) => s.value === status);
  return found || { label: status, tone: "default", dot: "bg-gray-400" };
};

// Estilo base reutilizado por inputs/selects/textareas del formulario
const fieldClass =
  "w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:border-transparent transition-shadow placeholder:text-gray-400 dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed";

// Misma variante, sin "w-full": para usar cuando el input vive dentro de una
// fila flex (junto a otro input o botones) y su ancho debe controlarlo el
// contenedor (flex-1 / w-1/3 / etc.), no el propio campo.
const fieldClassInline = fieldClass.replace("w-full ", "");

const SectionHeader = ({ icon: Icon, title, description, color }) => {
  const c = SECTION_COLORS[color];
  return (
    <div className='flex items-start gap-3 mb-4'>
      <div className={`p-2 rounded-lg shrink-0 ${c.badge}`}>
        <Icon className={`w-5 h-5 ${c.icon}`} />
      </div>
      <div>
        <h3 className='text-sm font-semibold text-gray-800 dark:text-white'>
          {title}
        </h3>
        {description && (
          <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
            {description}
          </p>
        )}
      </div>
    </div>
  );
};

const FieldHint = ({ children }) => (
  <p className='flex items-start gap-1 text-xs text-gray-400 dark:text-gray-500 mt-1.5'>
    <Info className='w-3.5 h-3.5 shrink-0 mt-0.5' />
    <span>{children}</span>
  </p>
);

/* ──────────────────────────────────────────────────────────────────────
 * Tipos de Activo (Tipo / Subtipo) — catálogo jerárquico
 * ────────────────────────────────────────────────────────────────────── */

const TipoActivoFormModal = ({ isOpen, onClose, category, onSave }) => {
  const { parentCategories } = useAssetCategories();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    parentId: "",
    icon: "Package",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        description: category.description || "",
        parentId: category.parentId || "",
        icon: category.icon || "Package",
        isActive: category.isActive ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        parentId: "",
        icon: "Package",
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

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700'>
          <div className='flex items-center gap-3'>
            <div className='p-2 rounded-lg bg-amber-200/60 dark:bg-amber-900/40'>
              <DynamicIcon
                name={formData.icon || "Package"}
                className='w-5 h-5 text-amber-700 dark:text-amber-300'
              />
            </div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              {category ? "Editar Tipo de Activo" : "Nuevo Tipo de Activo"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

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
              placeholder='Ej. Vehículos, Equipos de oficina...'
              className={`${fieldClass} focus:ring-amber-500`}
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
              placeholder='Breve descripción de qué activos agrupa este tipo...'
              className={`${fieldClass} focus:ring-amber-500`}
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Es subtipo de
            </label>
            <SearchableSelect
              value={formData.parentId}
              onChange={(value) =>
                setFormData({ ...formData, parentId: value })
              }
              options={parentCategories
                .filter((c) => c.id !== category?.id)
                .map((cat) => ({
                  value: cat.id,
                  label: `${cat.code} - ${cat.name}`,
                }))}
              placeholder='Buscar tipo de activo padre...'
              accent='#d97706'
              noOptionsMessage='No hay otros tipos de activo'
            />
            <FieldHint>
              Déjalo vacío para crear un Tipo de Activo; selecciona uno para
              crear un Subtipo dentro de él (ej. Vehículos → Camionetas).
            </FieldHint>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Ícono
            </label>
            <div className='grid grid-cols-6 gap-2'>
              {ASSET_ICONS.map((icon) => (
                <button
                  key={icon}
                  type='button'
                  onClick={() => setFormData({ ...formData, icon })}
                  title={icon}
                  className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${
                    formData.icon === icon
                      ? "bg-amber-100 ring-2 ring-amber-500 dark:bg-amber-900/30"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  <DynamicIcon
                    name={icon}
                    className='w-5 h-5 text-gray-700 dark:text-gray-300'
                  />
                </button>
              ))}
            </div>
          </div>

          <label className='flex items-center gap-2 cursor-pointer'>
            <input
              type='checkbox'
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className='rounded border-gray-300 dark:border-gray-600 text-amber-600 focus:ring-amber-500'
            />
            <span className='text-sm text-gray-700 dark:text-gray-300'>
              Activo
            </span>
          </label>
        </form>

        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='px-6 py-2.5 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-amber-600/20'
          >
            {saving ? "Guardando..." : category ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const TipoActivoTreeItem = ({ category, level = 0, onEdit, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = category.allChildren && category.allChildren.length > 0;
  const assetsCount =
    (category.assetsAsCategoryCount || 0) +
    (category.assetsAsSubcategoryCount || 0);

  return (
    <div>
      <div
        className='flex items-center gap-2 py-2 px-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg group transition-colors'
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
          name={category.icon || "Package"}
          className='w-5 h-5 text-amber-600'
        />

        <div className='flex-1'>
          <span className='text-sm font-medium text-gray-900 dark:text-white'>
            {category.name}
          </span>
          <span className='ml-2 text-xs text-gray-500 dark:text-gray-400'>
            {category.code}
          </span>
        </div>

        <span className='text-xs text-gray-400'>{assetsCount} activos</span>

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
            <TipoActivoTreeItem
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

const TiposActivoTab = () => {
  const {
    categoryTree,
    categories,
    loading,
    fetchCategoryTree,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useAssetCategories();
  const { confirmDelete } = useConfirm();
  const { showAlert } = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const handleSave = async (data) => {
    try {
      const result = selected
        ? await updateCategory(selected.id, data)
        : await createCategory(data);
      showAlert?.(
        result?.message ||
          (selected
            ? "Tipo de activo actualizado exitosamente"
            : "Tipo de activo creado exitosamente"),
        "success",
      );
      setModalOpen(false);
      fetchCategoryTree();
    } catch (err) {
      showAlert?.(
        err.message || "No se pudo guardar el tipo de activo",
        "error",
      );
    }
  };

  const handleDelete = (category) => {
    confirmDelete(category.name, async () => {
      try {
        const result = await deleteCategory(category.id);
        showAlert?.(
          result?.message || "Tipo de activo eliminado exitosamente",
          "success",
        );
        fetchCategoryTree();
      } catch (err) {
        showAlert?.(
          err.message || "No se pudo eliminar el tipo de activo",
          "error",
        );
      }
    });
  };

  if (loading && categories.length === 0) {
    return <LoadingScreen message='Cargando tipos de activo...' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          Clasifica tus activos fijos por Tipo (ej. Vehículos, Equipos de
          oficina) y Subtipo (ej. Camionetas, Laptops).
        </p>
        <button
          onClick={() => {
            setSelected(null);
            setModalOpen(true);
          }}
          className='flex items-center gap-2 px-4 py-2 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg shadow-lg shadow-amber-600/20 transition-all text-sm font-medium'
        >
          <Plus className='w-4 h-4' />
          Nuevo Tipo/Subtipo
        </button>
      </div>

      <Card className='py-2'>
        {categoryTree.length === 0 ? (
          <div className='text-center py-12 text-gray-500 dark:text-gray-400'>
            <FolderTree className='w-12 h-12 mx-auto mb-4 opacity-50' />
            <p>Aún no hay tipos de activo registrados</p>
          </div>
        ) : (
          categoryTree.map((category) => (
            <TipoActivoTreeItem
              key={category.id}
              category={category}
              onEdit={(c) => {
                setSelected(c);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))
        )}
      </Card>

      <TipoActivoFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        category={selected}
        onSave={handleSave}
      />
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────
 * Activos Fijos — formulario
 * ────────────────────────────────────────────────────────────────────── */

const EMPTY_FORM = {
  name: "",
  serialNumber: "",
  model: "",
  year: "",
  brandId: "",
  categoryId: "",
  subcategoryId: "",
  locationType: "",
  branchId: "",
  entityId: "",
  areaId: "",
  status: "en_uso",
  usefulLifeYears: "",
  performanceUnitId: "",
  description: "",
  observations: "",
  purchaseDate: "",
  invoiceNumber: "",
  purchaseValue: "",
  isActive: true,
};

const REQUIRED_FIELDS = ["name", "categoryId", "branchId", "entityId"];

const FixedAssetFormModal = ({ isOpen, onClose, asset, onSave, nextCode }) => {
  const { parentCategories, subcategoriesOf, createCategory, fetchCharacteristics } =
    useAssetCategories();
  const { units } = useUnitsOfMeasure();
  const { brands, createBrand } = useBrands();
  const { branches } = useBranches();
  const { entityTypes } = useEntityTypes();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showBrandInput, setShowBrandInput] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [creatingBrand, setCreatingBrand] = useState(false);
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [showSubcategoryInput, setShowSubcategoryInput] = useState(false);
  const [newSubcategoryName, setNewSubcategoryName] = useState("");
  const [creatingSubcategory, setCreatingSubcategory] = useState(false);
  const [characteristicRows, setCharacteristicRows] = useState([]);
  const [loadingCharacteristics, setLoadingCharacteristics] = useState(false);

  useEffect(() => {
    if (asset) {
      const inferredLocation =
        LOCATION_OPTIONS.find(
          (loc) => loc.code === asset.entity?.entityType?.code,
        )?.code || "";

      setFormData({
        name: asset.name || "",
        serialNumber: asset.serialNumber || "",
        model: asset.model || "",
        year: asset.year || "",
        brandId: asset.brandId || asset.brand?.id || "",
        categoryId: asset.categoryId || asset.category?.id || "",
        subcategoryId: asset.subcategoryId || asset.subcategory?.id || "",
        locationType: inferredLocation,
        branchId: asset.branchId || asset.branch?.id || "",
        entityId: asset.entityId || asset.entity?.id || "",
        areaId: asset.areaId || asset.area?.id || "",
        status: asset.status || "en_uso",
        usefulLifeYears: asset.usefulLifeYears || "",
        performanceUnitId:
          asset.performanceUnitId || asset.performanceUnit?.id || "",
        description: asset.description || "",
        observations: asset.observations || "",
        purchaseDate: asset.purchaseDate
          ? String(asset.purchaseDate).slice(0, 10)
          : "",
        invoiceNumber: asset.invoiceNumber || "",
        purchaseValue: asset.purchaseValue || "",
        isActive: asset.isActive ?? true,
      });
      setImagePreview(
        asset.image ? `${API_URL}/storage/${asset.image}` : null,
      );
      setImage(null);
    } else {
      setFormData(EMPTY_FORM);
      setImagePreview(null);
      setImage(null);
    }
    setShowBrandInput(false);
    setNewBrandName("");
    setShowCategoryInput(false);
    setNewCategoryName("");
    setShowSubcategoryInput(false);
    setNewSubcategoryName("");
  }, [asset, isOpen]);

  // Características: se sugieren según el Subtipo (o Tipo si no hay
  // subtipo) seleccionado. Ninguna es obligatoria; el usuario decide cuáles
  // llenar. Se conservan también características "libres" que el activo ya
  // tenía guardadas aunque no estén en el catálogo de la categoría actual.
  const resolvedCategoryId = formData.subcategoryId || formData.categoryId;

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const loadCharacteristics = async () => {
      if (!resolvedCategoryId) {
        setCharacteristicRows([]);
        return;
      }

      setLoadingCharacteristics(true);
      const defs = await fetchCharacteristics(resolvedCategoryId);
      if (cancelled) return;

      const existing = asset?.characteristics || [];

      const rows = defs.map((def) => {
        const match =
          existing.find((c) => String(c.definitionId) === String(def.id)) ||
          existing.find((c) => c.name === def.name);
        return {
          definitionId: def.id,
          name: def.name,
          value: match?.value || "",
          fromDefinition: true,
        };
      });

      // Características ya guardadas en el activo que no están (o ya no
      // están) en el catálogo de esta categoría: se muestran igual, libres.
      const extra = existing
        .filter(
          (c) =>
            !defs.some(
              (d) =>
                String(d.id) === String(c.definitionId) || d.name === c.name,
            ),
        )
        .map((c) => ({
          definitionId: c.definitionId || null,
          name: c.name,
          value: c.value || "",
          fromDefinition: false,
        }));

      setCharacteristicRows([...rows, ...extra]);
      setLoadingCharacteristics(false);
    };

    loadCharacteristics();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedCategoryId, isOpen, asset]);

  const updateCharacteristicValue = (index, value) => {
    setCharacteristicRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, value } : row)),
    );
  };

  const updateCharacteristicName = (index, name) => {
    setCharacteristicRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, name } : row)),
    );
  };

  const addCustomCharacteristic = () => {
    setCharacteristicRows((prev) => [
      ...prev,
      { definitionId: null, name: "", value: "", fromDefinition: false },
    ]);
  };

  const removeCharacteristicRow = (index) => {
    setCharacteristicRows((prev) => prev.filter((_, i) => i !== index));
  };

  // Tipo de entidad seleccionado vía radio -> id real para filtrar entidades
  const selectedEntityType = useMemo(
    () => entityTypes.find((t) => t.code === formData.locationType),
    [entityTypes, formData.locationType],
  );

  const { entities } = useEntities({
    branchId: formData.branchId || undefined,
    entityTypeId: selectedEntityType?.id || undefined,
    activeOnly: true,
  });

  const selectedBranch = branches.find(
    (b) => String(b.id) === String(formData.branchId),
  );
  const selectedEntity = entities.find(
    (e) => String(e.id) === String(formData.entityId),
  );
  const selectedArea = (selectedEntity?.areas || []).find(
    (a) => String(a.id) === String(formData.areaId),
  );
  const availableAreas = selectedEntity?.areas || [];
  const subcategoryOptions = subcategoriesOf(formData.categoryId);
  const selectedCategory = parentCategories.find(
    (c) => String(c.id) === String(formData.categoryId),
  );

  const locationTrail = [
    selectedBranch?.name,
    selectedEntity?.name,
    selectedArea?.name,
  ].filter(Boolean);

  const filledRequired = REQUIRED_FIELDS.filter((f) => formData[f]).length;
  const currentStatus = statusBadge(formData.status);

  const handleCreateBrand = async () => {
    if (!newBrandName.trim()) return;
    setCreatingBrand(true);
    try {
      const result = await createBrand({ name: newBrandName.trim() });
      if (result?.data) {
        setFormData((prev) => ({ ...prev, brandId: result.data.id }));
      }
      showAlert?.(
        result?.message || `Marca "${newBrandName.trim()}" creada`,
        "success",
      );
      setNewBrandName("");
      setShowBrandInput(false);
    } catch (err) {
      showAlert?.(err.message || "No se pudo crear la marca", "error");
    } finally {
      setCreatingBrand(false);
    }
  };

  // Crea un nuevo Tipo de Activo (raíz) y lo deja seleccionado
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    setCreatingCategory(true);
    try {
      const result = await createCategory({
        name: newCategoryName.trim(),
        icon: "Package",
      });
      if (result?.data) {
        setFormData((prev) => ({
          ...prev,
          categoryId: result.data.id,
          subcategoryId: "",
        }));
      }
      showAlert?.(
        result?.message || `Tipo de activo "${newCategoryName.trim()}" creado`,
        "success",
      );
      setNewCategoryName("");
      setShowCategoryInput(false);
    } catch (err) {
      showAlert?.(err.message || "No se pudo crear el tipo de activo", "error");
    } finally {
      setCreatingCategory(false);
    }
  };

  // Crea un nuevo Subtipo de Activo, relacionado automáticamente con el
  // Tipo de Activo que esté seleccionado en este momento (parentId).
  const handleCreateSubcategory = async () => {
    if (!newSubcategoryName.trim() || !formData.categoryId) return;
    setCreatingSubcategory(true);
    try {
      const result = await createCategory({
        name: newSubcategoryName.trim(),
        parentId: formData.categoryId,
        icon: selectedCategory?.icon || "Package",
      });
      if (result?.data) {
        setFormData((prev) => ({ ...prev, subcategoryId: result.data.id }));
      }
      showAlert?.(
        result?.message ||
          `Subtipo "${newSubcategoryName.trim()}" creado y relacionado con "${selectedCategory?.name}"`,
        "success",
      );
      setNewSubcategoryName("");
      setShowSubcategoryInput(false);
    } catch (err) {
      showAlert?.(err.message || "No se pudo crear el subtipo", "error");
    } finally {
      setCreatingSubcategory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      const { locationType: _locationType, ...payload } = formData;

      Object.entries(payload).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          const snakeKey = key.replace(
            /[A-Z]/g,
            (letter) => `_${letter.toLowerCase()}`,
          );
          data.append(
            snakeKey,
            typeof value === "boolean" ? (value ? "1" : "0") : value,
          );
        }
      });

      if (image) {
        data.append("image", image);
      }

      // Solo se envían las características a las que sí se les puso valor;
      // dejar una en blanco equivale a "no aplica para este activo". El
      // backend siempre sincroniza contra lo recibido (incluso si no se
      // manda ninguna), así que dejar la lista vacía sí las quita todas.
      characteristicRows
        .filter((row) => row.name.trim() !== "" && row.value.trim() !== "")
        .forEach((row, i) => {
          data.append(`characteristics[${i}][name]`, row.name.trim());
          data.append(`characteristics[${i}][value]`, row.value.trim());
          if (row.definitionId) {
            data.append(`characteristics[${i}][definition_id]`, row.definitionId);
          }
        });

      await onSave(data);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col'
      >
        {/* Encabezado con mini-preview en vivo */}
        <div className='p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-blue-50 via-blue-50 to-indigo-100 dark:from-gray-800 dark:via-gray-800 dark:to-gray-700'>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex items-center gap-4 min-w-0'>
              <div className='relative shrink-0'>
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt=''
                    className='w-14 h-14 rounded-xl object-cover border-2 border-white dark:border-gray-600 shadow-md'
                  />
                ) : (
                  <div className='w-14 h-14 rounded-xl bg-white/70 dark:bg-gray-700 border-2 border-white dark:border-gray-600 shadow-md flex items-center justify-center'>
                    <DynamicIcon
                      name={selectedCategory?.icon || "ImagePlus"}
                      className='w-6 h-6 text-blue-400 dark:text-blue-300'
                    />
                  </div>
                )}
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${currentStatus.dot}`}
                  title={currentStatus.label}
                />
              </div>
              <div className='min-w-0'>
                <h2 className='text-xl font-bold text-gray-800 dark:text-white truncate'>
                  {formData.name || (asset ? "Editar Activo Fijo" : "Nuevo Activo Fijo")}
                </h2>
                <div className='flex items-center flex-wrap gap-2 mt-1'>
                  <span className='inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full bg-white/70 dark:bg-gray-700 text-gray-600 dark:text-gray-300'>
                    <Hash className='w-3 h-3' />
                    {asset?.code || nextCode || "se generará automáticamente"}
                  </span>
                  <Badge variant={currentStatus.tone} size='sm'>
                    {currentStatus.label}
                  </Badge>
                  {locationTrail.length > 0 && (
                    <span className='inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400'>
                      <MapPin className='w-3 h-3' />
                      {locationTrail.join(" · ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-300 shrink-0'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Progreso de campos obligatorios */}
          <div className='mt-4 flex items-center gap-3'>
            <div className='flex-1 h-1.5 rounded-full bg-white/60 dark:bg-gray-700 overflow-hidden'>
              <motion.div
                className='h-full bg-linear-to-r from-blue-500 to-indigo-500 rounded-full'
                animate={{
                  width: `${(filledRequired / REQUIRED_FIELDS.length) * 100}%`,
                }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <span className='text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0'>
              {filledRequired}/{REQUIRED_FIELDS.length} campos obligatorios
            </span>
          </div>
        </div>

        <div className='overflow-y-auto flex-1 p-6 space-y-6 bg-gray-50/50 dark:bg-gray-900/20'>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Identificación */}
            <section
              className={`rounded-xl border p-5 bg-white dark:bg-gray-800 ${SECTION_COLORS.blue.border}`}
            >
              <SectionHeader
                icon={Tag}
                color='blue'
                title='Identificación'
                description='Datos básicos para reconocer el activo de un vistazo.'
              />
              <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                <div className='md:col-span-1'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    <span className='inline-flex items-center gap-1.5'>
                      <ImagePlus className='w-4 h-4 text-gray-400' />
                      Fotografía
                    </span>
                  </label>
                  <ImageUpload
                    value={imagePreview}
                    onChange={(file) => {
                      setImage(file);
                      setImagePreview(URL.createObjectURL(file));
                    }}
                    maxSize={2}
                  />
                  <FieldHint>JPG, PNG o WEBP · máx. 2MB</FieldHint>
                </div>

                <div className='md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div className='sm:col-span-2'>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Nombre <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='text'
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder='Ej. Camioneta Ford F-150, Laptop Dell Latitude...'
                      className={`${fieldClass} ${SECTION_COLORS.blue.ring}`}
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Número de serie
                    </label>
                    <input
                      type='text'
                      value={formData.serialNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          serialNumber: e.target.value,
                        })
                      }
                      placeholder='Ej. 1FTFW1E5XNFA12345'
                      className={`${fieldClass} ${SECTION_COLORS.blue.ring} font-mono`}
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Modelo
                    </label>
                    <input
                      type='text'
                      value={formData.model}
                      onChange={(e) =>
                        setFormData({ ...formData, model: e.target.value })
                      }
                      placeholder='Ej. F-150 XLT 4x4'
                      className={`${fieldClass} ${SECTION_COLORS.blue.ring}`}
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Año
                    </label>
                    <input
                      type='number'
                      value={formData.year}
                      onChange={(e) =>
                        setFormData({ ...formData, year: e.target.value })
                      }
                      placeholder={String(new Date().getFullYear())}
                      min='1900'
                      max={new Date().getFullYear() + 1}
                      className={`${fieldClass} ${SECTION_COLORS.blue.ring}`}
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
                          className={`flex-1 ${fieldClassInline} ${SECTION_COLORS.blue.ring}`}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCreateBrand();
                            } else if (e.key === "Escape") {
                              setShowBrandInput(false);
                              setNewBrandName("");
                            }
                          }}
                        />
                        <button
                          type='button'
                          disabled={!newBrandName.trim() || creatingBrand}
                          onClick={handleCreateBrand}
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
                        <div className='flex-1'>
                          <SearchableSelect
                            value={formData.brandId}
                            onChange={(value) =>
                              setFormData({ ...formData, brandId: value })
                            }
                            options={brands.map((brand) => ({
                              value: brand.id,
                              label: brand.name,
                            }))}
                            placeholder='Buscar marca...'
                            noOptionsMessage='Sin marcas registradas'
                          />
                        </div>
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
                </div>
              </div>
            </section>

            {/* Clasificación */}
            <section
              className={`rounded-xl border p-5 bg-white dark:bg-gray-800 ${SECTION_COLORS.amber.border}`}
            >
              <SectionHeader
                icon={Layers}
                color='amber'
                title='Clasificación'
                description='¿Qué tipo de activo es? Puedes crear tipos y subtipos nuevos aquí mismo.'
              />
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Tipo de Activo <span className='text-red-500'>*</span>
                  </label>
                  {showCategoryInput ? (
                    <div className='flex gap-2'>
                      <input
                        type='text'
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder='Ej. Vehículos, Equipos de oficina'
                        className={`flex-1 ${fieldClassInline} ${SECTION_COLORS.amber.ring}`}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleCreateCategory();
                          } else if (e.key === "Escape") {
                            setShowCategoryInput(false);
                            setNewCategoryName("");
                          }
                        }}
                      />
                      <button
                        type='button'
                        disabled={!newCategoryName.trim() || creatingCategory}
                        onClick={handleCreateCategory}
                        className='px-3 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 text-sm font-medium'
                      >
                        {creatingCategory ? "..." : "Crear"}
                      </button>
                      <button
                        type='button'
                        onClick={() => {
                          setShowCategoryInput(false);
                          setNewCategoryName("");
                        }}
                        className='px-3 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm'
                      >
                        <X className='w-4 h-4' />
                      </button>
                    </div>
                  ) : (
                    <div className='flex items-center gap-2'>
                      {selectedCategory && (
                        <div
                          className={`p-2 rounded-lg shrink-0 ${SECTION_COLORS.amber.badge}`}
                        >
                          <DynamicIcon
                            name={selectedCategory.icon || "Package"}
                            className={`w-4 h-4 ${SECTION_COLORS.amber.icon}`}
                          />
                        </div>
                      )}
                      <div className='flex-1'>
                        <SearchableSelect
                          value={formData.categoryId}
                          onChange={(value) =>
                            setFormData({
                              ...formData,
                              categoryId: value,
                              subcategoryId: "",
                            })
                          }
                          options={parentCategories.map((cat) => ({
                            value: cat.id,
                            label: cat.name,
                          }))}
                          placeholder='Buscar tipo de activo...'
                          accent='#d97706'
                          noOptionsMessage='Sin tipos de activo registrados'
                        />
                      </div>
                      <button
                        type='button'
                        onClick={() => setShowCategoryInput(true)}
                        className='p-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 shrink-0'
                        title='Nuevo tipo de activo'
                      >
                        <Plus className='w-4 h-4' />
                      </button>
                    </div>
                  )}
                  {parentCategories.length === 0 && !showCategoryInput && (
                    <FieldHint>
                      Aún no hay tipos de activo. Usa el botón "+" para crear
                      el primero.
                    </FieldHint>
                  )}
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Subtipo de Activo
                  </label>
                  {showSubcategoryInput ? (
                    <div className='flex gap-2'>
                      <input
                        type='text'
                        value={newSubcategoryName}
                        onChange={(e) =>
                          setNewSubcategoryName(e.target.value)
                        }
                        placeholder='Ej. Camionetas, Laptops'
                        className={`flex-1 ${fieldClassInline} ${SECTION_COLORS.amber.ring}`}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleCreateSubcategory();
                          } else if (e.key === "Escape") {
                            setShowSubcategoryInput(false);
                            setNewSubcategoryName("");
                          }
                        }}
                      />
                      <button
                        type='button'
                        disabled={
                          !newSubcategoryName.trim() || creatingSubcategory
                        }
                        onClick={handleCreateSubcategory}
                        className='px-3 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 text-sm font-medium'
                      >
                        {creatingSubcategory ? "..." : "Crear"}
                      </button>
                      <button
                        type='button'
                        onClick={() => {
                          setShowSubcategoryInput(false);
                          setNewSubcategoryName("");
                        }}
                        className='px-3 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm'
                      >
                        <X className='w-4 h-4' />
                      </button>
                    </div>
                  ) : (
                    <div className='flex items-center gap-2'>
                      <div className='flex-1'>
                        <SearchableSelect
                          value={formData.subcategoryId}
                          onChange={(value) =>
                            setFormData({ ...formData, subcategoryId: value })
                          }
                          options={subcategoryOptions.map((sub) => ({
                            value: sub.id,
                            label: sub.name,
                          }))}
                          isDisabled={!formData.categoryId}
                          placeholder={
                            formData.categoryId
                              ? "Buscar subtipo... (ej. Camionetas, Laptops)"
                              : "Elige primero un tipo de activo"
                          }
                          accent='#d97706'
                          noOptionsMessage='Este tipo no tiene subtipos'
                        />
                      </div>
                      <button
                        type='button'
                        disabled={!formData.categoryId}
                        onClick={() => setShowSubcategoryInput(true)}
                        className='p-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed shrink-0'
                        title={
                          formData.categoryId
                            ? "Nuevo subtipo de activo"
                            : "Elige primero un tipo de activo"
                        }
                      >
                        <Plus className='w-4 h-4' />
                      </button>
                    </div>
                  )}
                  {formData.categoryId && !showSubcategoryInput && (
                    <FieldHint>
                      Se relacionará automáticamente con "
                      {selectedCategory?.name}".
                    </FieldHint>
                  )}
                </div>
              </div>
            </section>

            {/* Características */}
            {resolvedCategoryId && (
              <section
                className={`rounded-xl border p-5 bg-white dark:bg-gray-800 ${SECTION_COLORS.rose.border}`}
              >
                <SectionHeader
                  icon={ListChecks}
                  color='rose'
                  title='Características'
                  description='Opcionales: llena solo las que apliquen a este activo. Se sugieren según el tipo/subtipo elegido.'
                />

                {loadingCharacteristics ? (
                  <p className='text-sm text-gray-400 dark:text-gray-500'>
                    Cargando características sugeridas...
                  </p>
                ) : (
                  <div className='space-y-3'>
                    {characteristicRows.length === 0 && (
                      <p className='text-sm text-gray-400 dark:text-gray-500'>
                        Este tipo de activo no tiene características
                        sugeridas todavía. Puedes agregar una personalizada.
                      </p>
                    )}

                    {characteristicRows.map((row, index) => (
                      <div key={index} className='flex items-center gap-2'>
                        {row.fromDefinition ? (
                          <div className='w-1/3 min-w-0 shrink-0 flex items-center'>
                            <span className='text-sm text-gray-600 dark:text-gray-300 truncate'>
                              {row.name}
                            </span>
                          </div>
                        ) : (
                          <input
                            type='text'
                            value={row.name}
                            onChange={(e) =>
                              updateCharacteristicName(index, e.target.value)
                            }
                            placeholder='Nombre (ej. Voltaje)'
                            className={`w-1/3 min-w-0 shrink-0 ${fieldClassInline} ${SECTION_COLORS.rose.ring}`}
                          />
                        )}
                        <input
                          type='text'
                          value={row.value}
                          onChange={(e) =>
                            updateCharacteristicValue(index, e.target.value)
                          }
                          placeholder={
                            row.fromDefinition
                              ? "Valor (opcional)"
                              : "Valor"
                          }
                          className={`flex-1 min-w-0 ${fieldClassInline} ${SECTION_COLORS.rose.ring}`}
                        />
                        <button
                          type='button'
                          onClick={() => removeCharacteristicRow(index)}
                          className='p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg shrink-0'
                          title='Quitar'
                        >
                          <X className='w-4 h-4' />
                        </button>
                      </div>
                    ))}

                    <button
                      type='button'
                      onClick={addCustomCharacteristic}
                      className='flex items-center gap-1.5 text-sm font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 mt-1'
                    >
                      <Plus className='w-4 h-4' />
                      Agregar característica personalizada
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Ubicación */}
            <section
              className={`rounded-xl border p-5 bg-white dark:bg-gray-800 ${SECTION_COLORS.emerald.border}`}
            >
              <SectionHeader
                icon={MapPin}
                color='emerald'
                title='Ubicación'
                description='Dónde vive físicamente este activo dentro de la empresa.'
              />

              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Sucursal <span className='text-red-500'>*</span>
                  </label>
                  <SearchableSelect
                    value={formData.branchId}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        branchId: value,
                        entityId: "",
                        areaId: "",
                      })
                    }
                    options={branches.map((branch) => ({
                      value: branch.id,
                      label: branch.name,
                    }))}
                    placeholder='Buscar sucursal...'
                    accent='#059669'
                    noOptionsMessage='Sin sucursales registradas'
                  />
                </div>

                <div className='sm:col-span-2'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    ¿En dónde se ubica?
                  </label>
                  <div className='grid grid-cols-3 gap-2'>
                    {LOCATION_OPTIONS.map(
                      ({ code, label, caption, icon: Icon }) => {
                        const active = formData.locationType === code;
                        return (
                          <label
                            key={code}
                            className={`relative flex flex-col items-center text-center gap-1 px-3 py-3 border-2 rounded-xl cursor-pointer transition-all ${
                              active
                                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                                : "border-gray-200 dark:border-gray-600 hover:border-emerald-200 dark:hover:border-emerald-800 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                            }`}
                          >
                            <input
                              type='radio'
                              name='locationType'
                              value={code}
                              checked={active}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  locationType: e.target.value,
                                  entityId: "",
                                  areaId: "",
                                })
                              }
                              className='sr-only'
                            />
                            {active && (
                              <CheckCircle2 className='w-4 h-4 text-emerald-600 absolute top-1.5 right-1.5' />
                            )}
                            <Icon
                              className={`w-5 h-5 ${
                                active
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-gray-400"
                              }`}
                            />
                            <span
                              className={`text-xs font-semibold ${
                                active
                                  ? "text-emerald-700 dark:text-emerald-300"
                                  : "text-gray-600 dark:text-gray-300"
                              }`}
                            >
                              {label}
                            </span>
                            <span className='text-[10px] leading-tight text-gray-400 dark:text-gray-500 hidden sm:block'>
                              {caption}
                            </span>
                          </label>
                        );
                      },
                    )}
                  </div>
                </div>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Entidad <span className='text-red-500'>*</span>
                  </label>
                  <SearchableSelect
                    value={formData.entityId}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        entityId: value,
                        areaId: "",
                      })
                    }
                    options={entities.map((entity) => ({
                      value: entity.id,
                      label: entity.name,
                    }))}
                    isDisabled={!formData.branchId}
                    placeholder={
                      formData.branchId
                        ? "Buscar entidad..."
                        : "Elige primero una sucursal"
                    }
                    accent='#059669'
                    noOptionsMessage='Sin entidades disponibles'
                  />
                  {formData.branchId && entities.length === 0 && (
                    <FieldHint>
                      No hay entidades{" "}
                      {formData.locationType
                        ? `de tipo "${
                            LOCATION_OPTIONS.find(
                              (l) => l.code === formData.locationType,
                            )?.label
                          }" `
                        : ""}
                      en esta sucursal.
                    </FieldHint>
                  )}
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Área{" "}
                    <span className='text-gray-400 font-normal'>
                      (opcional)
                    </span>
                  </label>
                  <SearchableSelect
                    value={formData.areaId}
                    onChange={(value) =>
                      setFormData({ ...formData, areaId: value })
                    }
                    options={availableAreas.map((area) => ({
                      value: area.id,
                      label: area.name,
                    }))}
                    isDisabled={!formData.entityId}
                    placeholder={
                      formData.entityId
                        ? "Buscar área... (opcional)"
                        : "Elige primero una entidad"
                    }
                    accent='#059669'
                    noOptionsMessage='Sin áreas registradas'
                  />
                </div>
              </div>

              {locationTrail.length > 0 && (
                <div className='mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2'>
                  <MapPin className='w-3.5 h-3.5 shrink-0' />
                  {locationTrail.map((part, i) => (
                    <span key={i} className='flex items-center gap-1.5'>
                      {i > 0 && (
                        <ChevronRight className='w-3 h-3 opacity-50' />
                      )}
                      {part}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Datos generales */}
            <section
              className={`rounded-xl border p-5 bg-white dark:bg-gray-800 ${SECTION_COLORS.purple.border}`}
            >
              <SectionHeader
                icon={ClipboardList}
                color='purple'
                title='Datos generales'
                description='Estado operativo y vida útil estimada del activo.'
              />
              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Estado
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {STATUS_OPTIONS.map((opt) => {
                      const active = formData.status === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type='button'
                          onClick={() =>
                            setFormData({ ...formData, status: opt.value })
                          }
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                            active
                              ? "border-purple-400 bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300"
                              : "border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${opt.dot}`}
                          />
                          {opt.label}
                          {active && <Check className='w-3.5 h-3.5' />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      <span className='inline-flex items-center gap-1.5'>
                        <Gauge className='w-4 h-4 text-gray-400' />
                        Vida útil estimada
                      </span>
                    </label>
                    <div className='relative'>
                      <input
                        type='number'
                        min='0'
                        value={formData.usefulLifeYears}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            usefulLifeYears: e.target.value,
                          })
                        }
                        placeholder='Ej. 5'
                        className={`${fieldClass} ${SECTION_COLORS.purple.ring} pr-14`}
                      />
                      <span className='absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400'>
                        años
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Unidad de rendimiento
                    </label>
                    <SearchableSelect
                      value={formData.performanceUnitId}
                      onChange={(value) =>
                        setFormData({
                          ...formData,
                          performanceUnitId: value,
                        })
                      }
                      options={units.map((unit) => ({
                        value: unit.id,
                        label: `${unit.name} (${unit.abbreviation})`,
                      }))}
                      placeholder='Buscar unidad... (ej. Horas, Km)'
                      accent='#7c3aed'
                      noOptionsMessage='Sin unidades registradas'
                    />
                    <FieldHint>
                      Para medir uso, ej. horas de motor o kilómetros
                      recorridos.
                    </FieldHint>
                  </div>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Descripción
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      placeholder='Características principales del activo...'
                      className={`${fieldClass} ${SECTION_COLORS.purple.ring} resize-none`}
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                      Observaciones
                    </label>
                    <textarea
                      value={formData.observations}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          observations: e.target.value,
                        })
                      }
                      rows={3}
                      placeholder='Notas de mantenimiento, condiciones especiales...'
                      className={`${fieldClass} ${SECTION_COLORS.purple.ring} resize-none`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Datos de compra */}
            <section
              className={`rounded-xl border p-5 bg-white dark:bg-gray-800 ${SECTION_COLORS.cyan.border}`}
            >
              <SectionHeader
                icon={Receipt}
                color='cyan'
                title='Datos de compra'
                description='Información opcional para trazabilidad contable.'
              />
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Fecha de compra
                  </label>
                  <input
                    type='date'
                    value={formData.purchaseDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        purchaseDate: e.target.value,
                      })
                    }
                    className={`${fieldClass} ${SECTION_COLORS.cyan.ring}`}
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Factura
                  </label>
                  <input
                    type='text'
                    value={formData.invoiceNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        invoiceNumber: e.target.value,
                      })
                    }
                    placeholder='Ej. F-2026-00123'
                    className={`${fieldClass} ${SECTION_COLORS.cyan.ring}`}
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Valor de compra
                  </label>
                  <div className='relative'>
                    <DollarSign className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                    <input
                      type='number'
                      step='0.01'
                      min='0'
                      value={formData.purchaseValue}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          purchaseValue: e.target.value,
                        })
                      }
                      placeholder='0.00'
                      className={`${fieldClass} ${SECTION_COLORS.cyan.ring} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </section>

            <label className='flex items-center gap-2 cursor-pointer px-1'>
              <input
                type='checkbox'
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className='rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300'>
                Registro activo
              </span>
            </label>
          </form>
        </div>

        <div className='flex items-center justify-between gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <span className='text-xs text-gray-400 dark:text-gray-500 hidden sm:block'>
            <span className='text-red-500'>*</span> Campos obligatorios
          </span>
          <div className='flex items-center gap-3'>
            <button
              type='button'
              onClick={onClose}
              disabled={saving}
              className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 font-medium disabled:opacity-50'
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className='flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium disabled:opacity-50 shadow-lg shadow-blue-600/20'
            >
              {saving ? (
                "Guardando..."
              ) : (
                <>
                  <CheckCircle2 className='w-4 h-4' />
                  {asset ? "Actualizar" : "Crear activo"}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────
 * Vista principal
 * ────────────────────────────────────────────────────────────────────── */

const ActivosTab = () => {
  const {
    assets,
    loading,
    createAsset,
    updateAsset,
    deleteAsset,
    fetchNextCode,
  } = useFixedAssets();
  const { confirmDelete } = useConfirm();
  const { showAlert } = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [nextCode, setNextCode] = useState("");
  const [search, setSearch] = useState("");

  const handleCreate = async () => {
    setSelected(null);
    setNextCode(await fetchNextCode());
    setModalOpen(true);
  };

  const handleEdit = (asset) => {
    setSelected(asset);
    setModalOpen(true);
  };

  const handleDelete = (asset) => {
    confirmDelete(asset.name, async () => {
      try {
        const result = await deleteAsset(asset.id);
        showAlert?.(
          result?.message || "Activo fijo eliminado exitosamente",
          "success",
        );
      } catch (err) {
        showAlert?.(err.message || "No se pudo eliminar el activo", "error");
      }
    });
  };

  const handleSave = async (data) => {
    try {
      const result = selected
        ? await updateAsset(selected.id, data)
        : await createAsset(data);
      showAlert?.(
        result?.message ||
          (selected
            ? "Activo fijo actualizado exitosamente"
            : "Activo fijo creado exitosamente"),
        "success",
      );
      setModalOpen(false);
    } catch (err) {
      showAlert?.(err.message || "No se pudo guardar el activo fijo", "error");
    }
  };

  const filtered = assets.filter((a) => {
    const term = search.toLowerCase();
    return (
      a.name?.toLowerCase().includes(term) ||
      a.code?.toLowerCase().includes(term) ||
      a.serialNumber?.toLowerCase().includes(term) ||
      a.model?.toLowerCase().includes(term)
    );
  });

  if (loading && assets.length === 0) {
    return <LoadingScreen message='Cargando activos fijos...' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex-1'>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder='Buscar por nombre, código, serie, modelo...'
          />
        </div>
        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Activo Fijo
        </button>
      </div>

      <Card>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead>
              <tr className='border-b border-gray-200 dark:border-gray-700'>
                <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                  Activo
                </th>
                <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                  Tipo
                </th>
                <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                  Ubicación
                </th>
                <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                  Estado
                </th>
                <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className='text-center py-12 text-gray-500 dark:text-gray-400'
                  >
                    <Truck className='w-10 h-10 mx-auto mb-3 opacity-50' />
                    No hay activos fijos registrados
                  </td>
                </tr>
              ) : (
                filtered.map((asset) => {
                  const badge = statusBadge(asset.status);
                  return (
                    <motion.tr
                      key={asset.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='py-3 px-4'>
                        <div className='flex items-center gap-3'>
                          {asset.image ? (
                            <img
                              src={`${API_URL}/storage/${asset.image}`}
                              alt={asset.name}
                              className='w-10 h-10 rounded-lg object-cover border border-gray-200 dark:border-gray-700'
                            />
                          ) : (
                            <div className='w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
                              <DynamicIcon
                                name={asset.category?.icon || "Package"}
                                className='w-5 h-5 text-gray-400'
                              />
                            </div>
                          )}
                          <div>
                            <div className='font-medium text-gray-900 dark:text-white'>
                              {asset.name}
                            </div>
                            <div className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                              {asset.code}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-600 dark:text-gray-300'>
                        {asset.category?.name}
                        {asset.subcategory && (
                          <span className='text-gray-400'>
                            {" "}
                            / {asset.subcategory.name}
                          </span>
                        )}
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-600 dark:text-gray-300'>
                        <div>{asset.entity?.name || "—"}</div>
                        <div className='text-xs text-gray-400'>
                          {asset.branch?.name}
                          {asset.area?.name ? ` · ${asset.area.name}` : ""}
                        </div>
                      </td>
                      <td className='py-3 px-4'>
                        <Badge variant={badge.tone}>{badge.label}</Badge>
                      </td>
                      <td className='py-3 px-4'>
                        <div className='flex justify-end gap-2'>
                          <button
                            onClick={() => handleEdit(asset)}
                            className='p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded text-blue-600'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(asset)}
                            className='p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-600'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <FixedAssetFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        asset={selected}
        nextCode={nextCode}
        onSave={handleSave}
      />
    </div>
  );
};

/**
 * Encabezado de página compartido por los dos submódulos
 * (Activos Fijos y Tipos de Activos Fijos son módulos hermanos, cada uno
 * con su propia entrada en el menú, ya no pestañas de una sola vista).
 */
const AssetsPageHeader = ({ icon, fallbackTitle, description }) => {
  const { submodule } = useWorkspace();
  return (
    <div className='flex items-center gap-4'>
      <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
        <DynamicIcon
          name={submodule?.icon || icon}
          className='w-8 h-8 text-white'
        />
      </div>
      <div>
        <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
          {submodule?.name || fallbackTitle}
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-1'>{description}</p>
      </div>
    </div>
  );
};

export function FixedAssetsView() {
  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <AssetsPageHeader
        icon='Truck'
        fallbackTitle='Activos Fijos'
        description='Vehículos, maquinaria y equipo de oficina de la empresa'
      />
      <ActivosTab />
    </div>
  );
}

export function AssetCategoriesView() {
  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <AssetsPageHeader
        icon='Layers'
        fallbackTitle='Tipos de Activos Fijos'
        description='Catálogo de tipos y subtipos usados para clasificar los Activos Fijos'
      />
      <TiposActivoTab />
    </div>
  );
}

export default FixedAssetsView;

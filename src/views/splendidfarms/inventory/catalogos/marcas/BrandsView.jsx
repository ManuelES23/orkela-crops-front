import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  X,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useBrands } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

// ── Modal de formulario ─────────────────────────────────────

const BrandFormModal = ({ isOpen, onClose, brand, onSave }) => {
  const [formData, setFormData] = useState({
    name: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (brand) {
      setFormData({
        name: brand.name || "",
        isActive: brand.isActive ?? true,
      });
    } else {
      setFormData({ name: "", isActive: true });
    }
  }, [brand]);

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
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col'
      >
        {/* Encabezado */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-violet-50 to-violet-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {brand ? "Editar Marca" : "Nueva Marca"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Contenido */}
        <form onSubmit={handleSubmit} className='p-6 space-y-5'>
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
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              placeholder='Nombre de la marca'
              required
              autoFocus
            />
          </div>

          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              id='isActive'
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className='rounded border-gray-300 dark:border-gray-600 text-violet-600 focus:ring-violet-500'
            />
            <label
              htmlFor='isActive'
              className='text-sm text-gray-700 dark:text-gray-300'
            >
              Marca activa
            </label>
          </div>
        </form>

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
            disabled={saving || !formData.name.trim()}
            className='px-6 py-2.5 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-violet-600/20'
          >
            {saving ? "Guardando..." : brand ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Vista principal ─────────────────────────────────────────

export function BrandsView() {
  const {
    brands,
    loading,
    fetchBrands,
    createBrand,
    updateBrand,
    deleteBrand,
  } = useBrands();

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const handleCreate = () => {
    setSelectedBrand(null);
    setModalOpen(true);
  };

  const handleEdit = (brand) => {
    setSelectedBrand(brand);
    setModalOpen(true);
  };

  const handleDelete = async (brand) => {
    const confirmed = await confirmDelete(
      `¿Eliminar la marca "${brand.name}"?`,
    );
    if (!confirmed) return;
    try {
      await deleteBrand(brand.id);
      alert.success("Marca eliminada correctamente");
    } catch (err) {
      alert.error(err.message || "Error al eliminar la marca");
    }
  };

  const handleSave = async (data) => {
    try {
      if (selectedBrand) {
        await updateBrand(selectedBrand.id, data);
        alert.success("Marca actualizada correctamente");
      } else {
        await createBrand(data);
        alert.success("Marca creada correctamente");
      }
      setModalOpen(false);
    } catch (err) {
      alert.error(err.message || "Error al guardar la marca");
      throw err;
    }
  };

  const filtered = brands.filter((b) => {
    const matchSearch =
      !search ||
      b.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.code?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      !statusFilter ||
      (statusFilter === "active" && b.isActive) ||
      (statusFilter === "inactive" && !b.isActive);
    return matchSearch && matchStatus;
  });

  if (loading && brands.length === 0) {
    return <LoadingScreen message='Cargando marcas...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-violet-500 to-violet-600 rounded-xl shadow-lg shadow-violet-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Tag"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Marcas"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {brands.length} marcas registradas
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-xl shadow-lg shadow-violet-600/20 transition-all hover:shadow-xl hover:shadow-violet-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Marca
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar marcas...'
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estados</option>
            <option value='active'>Activas</option>
            <option value='inactive'>Inactivas</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card>
        {filtered.length === 0 ? (
          <div className='p-12 text-center'>
            <Tag className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || statusFilter
                ? "No se encontraron marcas con esos filtros"
                : "No hay marcas registradas"}
            </h3>
            {!search && !statusFilter && (
              <button
                onClick={handleCreate}
                className='mt-4 flex items-center gap-2 px-6 py-3 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-xl shadow-lg shadow-violet-600/20 transition-all mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nueva Marca
              </button>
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
                  <th className='text-center py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Estado
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((brand) => (
                  <motion.tr
                    key={brand.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <span className='font-mono text-sm text-gray-700 dark:text-gray-300'>
                        {brand.code}
                      </span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <Tag className='w-4 h-4 text-violet-500' />
                        <span className='font-medium text-gray-900 dark:text-white'>
                          {brand.name}
                        </span>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                          brand.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                        }`}
                      >
                        {brand.isActive ? (
                          <ToggleRight className='w-3 h-3' />
                        ) : (
                          <ToggleLeft className='w-3 h-3' />
                        )}
                        {brand.isActive ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleEdit(brand)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(brand)}
                          className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                          title='Eliminar'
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
      <BrandFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        brand={selectedBrand}
        onSave={handleSave}
      />
    </div>
  );
}

export default BrandsView;

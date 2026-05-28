import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Users, Phone, X, BadgeCheck } from "lucide-react";
import { useProductoresSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";

/* ───── Modal de formulario ───── */
const ProductorFormModal = ({ isOpen, onClose, productor, onSave }) => {
  const [formData, setFormData] = useState({
    tipo: "externo",
    nombre: "",
    apellido: "",
    telefono: "",
    maquila: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (productor) {
      setFormData({
        tipo: productor.tipo || "externo",
        nombre: productor.nombre || "",
        apellido: productor.apellido || "",
        telefono: productor.telefono || "",
        maquila: productor.maquila ?? false,
      });
    } else {
      setFormData({
        tipo: "externo",
        nombre: "",
        apellido: "",
        telefono: "",
        maquila: false,
      });
    }
  }, [productor]);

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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-amber-50 to-amber-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {productor ? "Editar Productor" : "Nuevo Productor"}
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
              Tipo <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.tipo}
              onChange={(e) =>
                setFormData({ ...formData, tipo: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              required
            >
              <option value='interno'>Interno</option>
              <option value='externo'>Externo</option>
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Nombre <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              required
              autoFocus
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Apellido <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={formData.apellido}
              onChange={(e) =>
                setFormData({ ...formData, apellido: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Teléfono
            </label>
            <input
              type='text'
              value={formData.telefono}
              onChange={(e) =>
                setFormData({ ...formData, telefono: e.target.value })
              }
              placeholder='Ej: 667-123-4567'
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent'
            />
          </div>

          <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4'>
            <label
              htmlFor='maquila'
              className='flex items-start gap-3 cursor-pointer'
            >
              <input
                type='checkbox'
                id='maquila'
                checked={formData.maquila ?? false}
                onChange={(e) =>
                  setFormData({ ...formData, maquila: e.target.checked })
                }
                className='mt-1 w-4 h-4 text-amber-600 rounded focus:ring-amber-500'
              />
              <div>
                <div className='flex items-center gap-2'>
                  <BadgeCheck className='w-4 h-4 text-amber-600' />
                  <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                    Productor de maquila
                  </span>
                </div>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                  Marcar si este productor trabaja bajo esquema de maquila.
                </p>
              </div>
            </label>
          </div>
        </form>

        {/* Pie */}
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
            {saving ? "Guardando..." : productor ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ───── Vista principal ───── */
export function ProductoresView() {
  const {
    productores,
    loading,
    fetchProductores,
    createProductor,
    updateProductor,
    deleteProductor,
  } = useProductoresSimple();

  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const handleEdit = (productor) => {
    setSelected(productor);
    setModalOpen(true);
  };

  const handleDelete = (productor) => {
    confirmDelete(`${productor.nombre} ${productor.apellido}`, async () => {
      await deleteProductor(productor.id);
      alert.success("Productor eliminado");
    });
  };

  const handleSave = async (data) => {
    if (selected) {
      await updateProductor(selected.id, data);
      alert.success("Productor actualizado");
    } else {
      await createProductor(data);
      alert.success(
        "Productor registrado. Complete los datos en Administración.",
      );
    }
    setModalOpen(false);
  };

  const filtered = productores.filter(
    (p) =>
      p.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      p.apellido?.toLowerCase().includes(search.toLowerCase()) ||
      p.telefono?.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading && productores.length === 0) {
    return <LoadingScreen message='Cargando productores...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Users"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Productores"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {productores.length} productores registrados
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all hover:shadow-xl hover:shadow-amber-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Productor
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder='Buscar productores...'
        />
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <Users className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search
              ? "No se encontraron productores"
              : "No hay productores registrados"}
          </p>
        </Card>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {filtered.map((productor) => (
            <motion.div
              key={productor.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className='p-5 hover:shadow-lg transition-shadow group'>
                <div className='flex items-start justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg'>
                      <Users className='w-5 h-5 text-amber-600 dark:text-amber-400' />
                    </div>
                    <div>
                      <h3 className='font-semibold text-gray-900 dark:text-white'>
                        {productor.nombre} {productor.apellido}
                      </h3>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          productor.tipo === "interno"
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                            : "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                        }`}
                      >
                        {productor.tipo === "interno" ? "Interno" : "Externo"}
                      </span>
                      {productor.maquila && (
                        <span className='inline-block mt-1 ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'>
                          Maquila
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity'>
                    <button
                      onClick={() => handleEdit(productor)}
                      className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600'
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDelete(productor)}
                      className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>

                {productor.telefono && (
                  <div className='flex items-center gap-2 mt-3 text-sm text-gray-500 dark:text-gray-400'>
                    <Phone className='w-4 h-4' />
                    {productor.telefono}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <ProductorFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        productor={selected}
        onSave={handleSave}
      />
    </div>
  );
}

export default ProductoresView;

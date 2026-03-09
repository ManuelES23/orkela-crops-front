import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, MapPin, Map, X } from "lucide-react";
import { useZonasCultivoSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
// Zonas de cultivo son un catálogo global, no filtrar por temporada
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
const ZonaFormModal = ({ isOpen, onClose, zona, onSave }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    ubicacion: "",
    descripcion: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (zona) {
      setFormData({
        nombre: zona.nombre || "",
        ubicacion: zona.ubicacion || "",
        descripcion: zona.descripcion || "",
      });
    } else {
      setFormData({ nombre: "", ubicacion: "", descripcion: "" });
    }
  }, [zona]);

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
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {zona ? "Editar Zona" : "Nueva Zona de Cultivo"}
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
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
              required
              autoFocus
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Ubicación
            </label>
            <input
              type='text'
              value={formData.ubicacion}
              onChange={(e) =>
                setFormData({ ...formData, ubicacion: e.target.value })
              }
              placeholder='Ej: Km 5, Carretera Los Mochis'
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) =>
                setFormData({ ...formData, descripcion: e.target.value })
              }
              rows={3}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
            />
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
            className='px-6 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-green-600/20'
          >
            {saving ? "Guardando..." : zona ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ───── Vista principal ───── */
export function ZonasCultivoView() {
  const { zonas, loading, fetchZonas, createZona, updateZona, deleteZona } =
    useZonasCultivoSimple({ global: true });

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

  const handleEdit = (zona) => {
    setSelected(zona);
    setModalOpen(true);
  };

  const handleDelete = (zona) => {
    confirmDelete(zona.nombre, async () => {
      await deleteZona(zona.id);
      alert.success("Zona de cultivo eliminada");
    });
  };

  const handleSave = async (data) => {
    if (selected) {
      await updateZona(selected.id, data);
      alert.success("Zona actualizada");
    } else {
      await createZona(data);
      alert.success("Zona registrada. Complete los datos en Administración.");
    }
    setModalOpen(false);
  };

  const filtered = zonas.filter(
    (z) =>
      z.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      z.ubicacion?.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading && zonas.length === 0) {
    return <LoadingScreen message='Cargando zonas de cultivo...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Map"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Zonas de Cultivo"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {zonas.length} zonas registradas
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Zona
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder='Buscar zonas de cultivo...'
        />
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <Map className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "No se encontraron zonas" : "No hay zonas registradas"}
          </p>
        </Card>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {filtered.map((zona) => (
            <motion.div
              key={zona.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className='p-5 hover:shadow-lg transition-shadow group'>
                <div className='flex items-start justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-green-100 dark:bg-green-900/40 rounded-lg'>
                      <Map className='w-5 h-5 text-green-600 dark:text-green-400' />
                    </div>
                    <div>
                      <h3 className='font-semibold text-gray-900 dark:text-white'>
                        {zona.nombre}
                      </h3>
                      {zona.lotesCount !== undefined && (
                        <span className='text-xs text-gray-500 dark:text-gray-400'>
                          {zona.lotesCount} lotes
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity'>
                    <button
                      onClick={() => handleEdit(zona)}
                      className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600'
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDelete(zona)}
                      className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>

                {zona.ubicacion && (
                  <div className='flex items-center gap-2 mt-3 text-sm text-gray-500 dark:text-gray-400'>
                    <MapPin className='w-4 h-4' />
                    {zona.ubicacion}
                  </div>
                )}

                {zona.descripcion && (
                  <p className='mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-2'>
                    {zona.descripcion}
                  </p>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <ZonaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        zona={selected}
        onSave={handleSave}
      />
    </div>
  );
}

export default ZonasCultivoView;

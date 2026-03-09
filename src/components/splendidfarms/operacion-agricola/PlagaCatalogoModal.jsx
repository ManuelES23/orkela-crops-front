import { useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Pencil, Trash2, Bug } from "lucide-react";

const TIPOS = [
  { value: "insecto", label: "Insecto" },
  { value: "hongo", label: "Hongo" },
  { value: "bacteria", label: "Bacteria" },
  { value: "maleza", label: "Maleza" },
  { value: "virus", label: "Virus" },
  { value: "nematodo", label: "Nematodo" },
  { value: "otro", label: "Otro" },
];

const TIPO_COLORS = {
  insecto:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hongo:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  bacteria: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  maleza:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  virus: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  nematodo:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  otro: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400",
};

export default function PlagaCatalogoModal({
  isOpen,
  onClose,
  plagas,
  loading,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [form, setForm] = useState({
    nombre: "",
    nombreCientifico: "",
    tipo: "insecto",
    descripcion: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm({
      nombre: "",
      nombreCientifico: "",
      tipo: "insecto",
      descripcion: "",
    });
    setEditingId(null);
  };

  const startEdit = (item) => {
    setForm({
      nombre: item.nombre,
      nombreCientifico: item.nombreCientifico || "",
      tipo: item.tipo,
      descripcion: item.descripcion || "",
    });
    setEditingId(item.id);
  };

  const handleSave = async () => {
    if (!form.nombre.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await onUpdate(editingId, form);
      } else {
        await onCreate(form);
      }
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar esta plaga?")) return;
    await onDelete(id);
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden'
      >
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700'>
          <h2 className='text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <Bug className='w-5 h-5 text-red-500' />
            Catálogo de Plagas
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='p-5 space-y-4 max-h-[60vh] overflow-y-auto'>
          {/* Formulario inline */}
          <div className='p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-3'>
            <div className='flex gap-2'>
              <input
                type='text'
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder='Nombre de la plaga'
                className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className='w-32 px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              >
                {TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type='text'
              value={form.nombreCientifico}
              onChange={(e) =>
                setForm({ ...form, nombreCientifico: e.target.value })
              }
              placeholder='Nombre científico (opcional)'
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm italic'
            />
            <div className='flex gap-2'>
              <button
                onClick={handleSave}
                disabled={saving || !form.nombre.trim()}
                className='flex items-center gap-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg font-medium disabled:opacity-50'
              >
                {editingId ? (
                  <Pencil className='w-3.5 h-3.5' />
                ) : (
                  <Plus className='w-3.5 h-3.5' />
                )}
                {editingId ? "Actualizar" : "Agregar"}
              </button>
              {editingId && (
                <button
                  onClick={resetForm}
                  className='px-4 py-2 text-sm text-gray-500 hover:text-gray-700'
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>

          {/* Lista */}
          <div className='space-y-1.5'>
            {plagas.map((item) => (
              <div
                key={item.id}
                className='flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group'
              >
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${TIPO_COLORS[item.tipo] || TIPO_COLORS.otro}`}
                >
                  {item.tipo}
                </span>
                <div className='flex-1 min-w-0'>
                  <span className='text-sm font-medium text-gray-800 dark:text-white'>
                    {item.nombre}
                  </span>
                  {item.nombreCientifico && (
                    <span className='ml-2 text-xs text-gray-400 italic'>
                      {item.nombreCientifico}
                    </span>
                  )}
                </div>
                <div className='flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                  <button
                    onClick={() => startEdit(item)}
                    className='p-1 text-gray-400 hover:text-blue-600'
                  >
                    <Pencil className='w-3.5 h-3.5' />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className='p-1 text-gray-400 hover:text-red-600'
                  >
                    <Trash2 className='w-3.5 h-3.5' />
                  </button>
                </div>
              </div>
            ))}
            {plagas.length === 0 && !loading && (
              <p className='text-center text-sm text-gray-400 py-6'>
                No hay plagas registradas. Agrega la primera.
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

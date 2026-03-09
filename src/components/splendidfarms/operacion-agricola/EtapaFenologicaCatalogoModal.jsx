import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Pencil, Trash2, Leaf } from "lucide-react";

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
  "#ec4899",
  "#14b8a6",
  "#6366f1",
];

export default function EtapaFenologicaCatalogoModal({
  isOpen,
  onClose,
  etapasFenologicas,
  loading,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    color: "#10b981",
    orden: 0,
  });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm({
      nombre: "",
      descripcion: "",
      color: "#10b981",
      orden: etapasFenologicas.length,
    });
    setEditingId(null);
  };

  const startEdit = (item) => {
    setForm({
      nombre: item.nombre,
      descripcion: item.descripcion || "",
      color: item.color || "#10b981",
      orden: item.orden,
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
    if (!window.confirm("¿Eliminar esta etapa fenológica?")) return;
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
            <Leaf className='w-5 h-5 text-green-600' />
            Etapas Fenológicas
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
                placeholder='Nombre de la fase'
                className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
              <input
                type='number'
                value={form.orden}
                onChange={(e) =>
                  setForm({ ...form, orden: parseInt(e.target.value) || 0 })
                }
                placeholder='Orden'
                min='0'
                className='w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
              />
            </div>
            <div className='flex gap-2 items-end'>
              <div className='flex-1'>
                <input
                  type='text'
                  value={form.descripcion}
                  onChange={(e) =>
                    setForm({ ...form, descripcion: e.target.value })
                  }
                  placeholder='Descripción (opcional)'
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                />
              </div>
              <div className='flex gap-1'>
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type='button'
                    onClick={() => setForm({ ...form, color: c })}
                    className={`w-6 h-6 rounded-full transition-transform ${form.color === c ? "ring-2 ring-offset-1 ring-gray-500 scale-110" : ""}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className='flex gap-2'>
              <button
                onClick={handleSave}
                disabled={saving || !form.nombre.trim()}
                className='flex items-center gap-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium disabled:opacity-50'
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
            {etapasFenologicas.map((item) => (
              <div
                key={item.id}
                className='flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group'
              >
                <div
                  className='w-3 h-3 rounded-full shrink-0'
                  style={{ backgroundColor: item.color || "#6b7280" }}
                />
                <span className='text-sm text-gray-400 font-mono w-6'>
                  {item.orden}
                </span>
                <span className='flex-1 text-sm font-medium text-gray-800 dark:text-white'>
                  {item.nombre}
                </span>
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
            {etapasFenologicas.length === 0 && !loading && (
              <p className='text-center text-sm text-gray-400 py-6'>
                No hay etapas fenológicas. Agrega la primera.
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

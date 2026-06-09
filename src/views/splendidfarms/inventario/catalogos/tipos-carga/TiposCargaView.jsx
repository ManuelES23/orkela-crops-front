import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  BoxSelect,
  X,
  Weight,
  Sprout,
  ChevronDown,
} from "lucide-react";
import { useTiposCarga } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { Badge } from "../../../../../components/sistema";

/* ─── FORMULARIO MODAL ─── */
const TipoCargaFormModal = ({
  isOpen,
  onClose,
  tipoCarga,
  cultivos,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    nombre: "",
    cultivoId: "",
    categoriaCaja: "campo",
    pesoEstimadoKg: "",
    descripcion: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tipoCarga) {
      setFormData({
        nombre: tipoCarga.nombre || "",
        cultivoId: tipoCarga.cultivoId || tipoCarga.cultivo?.id || "",
        categoriaCaja:
          tipoCarga.categoriaCaja || tipoCarga.categoria_caja || "campo",
        pesoEstimadoKg: tipoCarga.pesoEstimadoKg || "",
        descripcion: tipoCarga.descripcion || "",
        isActive: tipoCarga.isActive ?? true,
      });
    } else {
      setFormData({
        nombre: "",
        cultivoId: "",
        categoriaCaja: "campo",
        pesoEstimadoKg: "",
        descripcion: "",
        isActive: true,
      });
    }
  }, [tipoCarga, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch {
      // error handled by hook
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const selectedCultivo = cultivos.find(
    (c) => String(c.id) === String(formData.cultivoId),
  );

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden'
      >
        {/* Header con gradient */}
        <div className='relative px-6 py-5 bg-linear-to-r from-amber-500 to-orange-500 dark:from-amber-700 dark:to-orange-700'>
          <button
            onClick={onClose}
            className='absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white'
          >
            <X className='w-5 h-5' />
          </button>
          <div className='flex items-center gap-3'>
            <BoxSelect className='w-6 h-6 text-white/80' />
            <h2 className='text-xl font-bold text-white'>
              {tipoCarga ? "Editar Tipo de Carga" : "Nuevo Tipo de Carga"}
            </h2>
          </div>
          <p className='text-sm text-white/70 mt-1'>
            Define el contenedor y su peso estimado por cultivo
          </p>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-5'>
          {/* Nombre */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Nombre <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow'
              required
              autoFocus
              placeholder='Ej: Bin, Caja, Tarima...'
            />
          </div>

          {/* Cultivo */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Cultivo <span className='text-red-500'>*</span>
            </label>
            <div className='relative'>
              <select
                value={formData.cultivoId}
                onChange={(e) =>
                  setFormData({ ...formData, cultivoId: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent appearance-none transition-shadow'
                required
              >
                <option value=''>-- Seleccionar cultivo --</option>
                {cultivos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              <ChevronDown className='absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
            </div>
          </div>

          {/* Categoria de caja */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Categoria de caja <span className='text-red-500'>*</span>
            </label>
            <div className='relative'>
              <select
                value={formData.categoriaCaja}
                onChange={(e) =>
                  setFormData({ ...formData, categoriaCaja: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent appearance-none transition-shadow'
                required
              >
                <option value='campo'>Campo</option>
                <option value='empaque'>Empaque</option>
                <option value='hidrotermico'>Hidrotermico</option>
              </select>
              <ChevronDown className='absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
            </div>
          </div>

          {/* Peso estimado */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Peso Estimado <span className='text-red-500'>*</span>
            </label>
            <div className='relative'>
              <Weight className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='number'
                step='0.01'
                min='0.01'
                value={formData.pesoEstimadoKg}
                onChange={(e) =>
                  setFormData({ ...formData, pesoEstimadoKg: e.target.value })
                }
                className='w-full pl-10 pr-12 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow'
                required
                placeholder='290.00'
              />
              <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400'>
                kg
              </span>
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) =>
                setFormData({ ...formData, descripcion: e.target.value })
              }
              rows={2}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow resize-none'
              placeholder='Descripción opcional...'
            />
          </div>

          {/* Activo */}
          <label className='flex items-center gap-3 cursor-pointer'>
            <input
              type='checkbox'
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className='w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-gray-300'
            />
            <span className='text-sm text-gray-700 dark:text-gray-300'>
              Tipo de carga activo
            </span>
          </label>

          {/* Vista previa */}
          {formData.nombre && formData.pesoEstimadoKg && (
            <div className='p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 rounded-xl'>
              <p className='text-xs font-medium text-amber-600 dark:text-amber-400 mb-1'>
                Vista previa
              </p>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg'>
                  <BoxSelect className='w-5 h-5 text-amber-600 dark:text-amber-400' />
                </div>
                <div>
                  <span className='text-sm font-semibold text-gray-800 dark:text-white'>
                    {formData.nombre}
                  </span>
                  {selectedCultivo && (
                    <span className='text-xs text-gray-500 dark:text-gray-400 ml-2'>
                      ({selectedCultivo.nombre})
                    </span>
                  )}
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Categoria: {formData.categoriaCaja}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    {Number(formData.pesoEstimadoKg).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    kg estimados
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className='flex items-center justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium text-sm'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium text-sm'
            >
              {saving ? (
                <>
                  <div className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                  Guardando...
                </>
              ) : tipoCarga ? (
                "Actualizar"
              ) : (
                "Crear"
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ─── VISTA PRINCIPAL ─── */
const TiposCargaView = () => {
  const {
    tiposCarga,
    loading,
    fetchTiposCarga,
    createTipoCarga,
    updateTipoCarga,
    deleteTipoCarga,
  } = useTiposCarga();
  const { cultivos } = useCultivos();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const [search, setSearch] = useState("");
  const [filterCultivo, setFilterCultivo] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetchTiposCarga(filterCultivo || null);
  }, [filterCultivo]);

  const filtered = tiposCarga.filter((tc) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      tc.nombre?.toLowerCase().includes(s) ||
      tc.descripcion?.toLowerCase().includes(s) ||
      tc.cultivo?.nombre?.toLowerCase().includes(s)
    );
  });

  const handleSave = async (formData) => {
    if (editing) {
      await updateTipoCarga(editing.id, formData);
      alert.success("Tipo de carga actualizado");
    } else {
      await createTipoCarga(formData);
      alert.success("Tipo de carga creado");
    }
    setEditing(null);
  };

  const handleDelete = async (tc) => {
    const ok = await confirmDelete(
      `¿Eliminar el tipo de carga "${tc.nombre}"? Esta acción no se puede deshacer.`,
    );
    if (!ok) return;
    try {
      await deleteTipoCarga(tc.id);
      alert.success("Tipo de carga eliminado");
    } catch (err) {
      alert.error(err.message || "No se pudo eliminar");
    }
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (tc) => {
    setEditing(tc);
    setModalOpen(true);
  };

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* ── Header ── */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-orange-500 rounded-xl shadow-lg shadow-amber-500/25'>
            <BoxSelect className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Tipos de Carga
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {filtered.length} tipo{filtered.length !== 1 ? "s" : ""} de carga
              registrado{filtered.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <button
          onClick={openCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-600/30 transition-all hover:-translate-y-0.5 font-medium'
        >
          <Plus className='w-5 h-5' />
          Nuevo Tipo
        </button>
      </div>

      {/* ── Filtros ── */}
      <div className='flex flex-col sm:flex-row gap-3'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
          <input
            type='text'
            placeholder='Buscar por nombre o descripción...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm shadow-sm'
          />
        </div>
        <div className='relative'>
          <select
            value={filterCultivo}
            onChange={(e) => setFilterCultivo(e.target.value)}
            className='px-4 py-2.5 pr-9 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm shadow-sm appearance-none min-w-[180px]'
          >
            <option value=''>Todos los cultivos</option>
            {cultivos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
          <ChevronDown className='absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
        </div>
      </div>

      {/* ── Lista ── */}
      {loading ? (
        <div className='flex items-center justify-center py-16'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500' />
        </div>
      ) : filtered.length === 0 ? (
        <div className='py-16 text-center bg-linear-to-br from-amber-50/50 to-orange-50/50 dark:from-gray-800/50 dark:to-gray-800/30 rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-800/50'>
          <div className='inline-block p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-lg mb-5'>
            <BoxSelect className='w-12 h-12 text-amber-400' />
          </div>
          <h3 className='text-lg font-bold text-gray-800 dark:text-white mb-2'>
            {search || filterCultivo ? "Sin resultados" : "Sin tipos de carga"}
          </h3>
          <p className='text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto'>
            {search || filterCultivo
              ? "Intenta con otros filtros de búsqueda"
              : "Comienza creando el primer tipo de carga para tus cultivos"}
          </p>
          {!search && !filterCultivo && (
            <button
              onClick={openCreate}
              className='mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl shadow-lg shadow-amber-500/25 transition-all font-medium text-sm'
            >
              <Plus className='w-4 h-4' />
              Crear Primer Tipo
            </button>
          )}
        </div>
      ) : (
        <div className='space-y-2'>
          {filtered.map((tc, idx) => (
            <motion.div
              key={tc.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className='group flex items-center gap-4 px-4 py-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-sm transition-all'
            >
              {/* Icono */}
              <div className='p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg shrink-0 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30 transition-colors'>
                <BoxSelect className='w-5 h-5 text-amber-600 dark:text-amber-400' />
              </div>

              {/* Info principal */}
              <div className='flex-1 min-w-0'>
                <div className='flex items-center gap-2'>
                  <p className='text-sm font-semibold text-gray-800 dark:text-white truncate'>
                    {tc.nombre}
                  </p>
                  {!tc.isActive && <Badge variant='default'>Inactivo</Badge>}
                </div>
                <div className='flex items-center gap-3 mt-0.5'>
                  {tc.cultivo?.nombre && (
                    <span className='inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400'>
                      <Sprout className='w-3 h-3' />
                      {tc.cultivo.nombre}
                    </span>
                  )}
                  {tc.descripcion && (
                    <span className='text-xs text-gray-400 dark:text-gray-500 truncate max-w-xs'>
                      {tc.descripcion}
                    </span>
                  )}
                </div>
              </div>

              {/* Peso */}
              <div className='hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-700/50 rounded-lg shrink-0'>
                <Weight className='w-3.5 h-3.5 text-amber-500' />
                <span className='text-sm font-semibold text-gray-700 dark:text-gray-200 tabular-nums'>
                  {Number(tc.pesoEstimadoKg).toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className='text-xs text-gray-400'>kg</span>
              </div>

              {/* Peso mobile */}
              <div className='sm:hidden text-right shrink-0'>
                <p className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
                  {Number(tc.pesoEstimadoKg).toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  kg
                </p>
              </div>

              {/* Acciones */}
              <div className='flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity'>
                <button
                  onClick={() => openEdit(tc)}
                  className='p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-4 h-4' />
                </button>
                <button
                  onClick={() => handleDelete(tc)}
                  className='p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                  title='Eliminar'
                >
                  <Trash2 className='w-4 h-4' />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <TipoCargaFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        tipoCarga={editing}
        cultivos={cultivos}
        onSave={handleSave}
      />
    </div>
  );
};

export default TiposCargaView;

import { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  LandPlot,
  Layers,
  X,
  Map,
  MapPin,
  Ruler,
  Edit3,
  Loader2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useLotesSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
import { useZonasCultivoSimple } from "../../../../../hooks/splendidfarms/operacion-agricola/agricola";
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

// Lazy load del mapa para mejor rendimiento (reutiliza el de Administration)
const LoteMapSelector = lazy(() =>
  import("../../../../../components/splendidfarms/administration/agricola/lotes/LoteMapSelector").then(
    (m) => ({ default: m.LoteMapSelector }),
  ),
);

/* ───── Modal de formulario ───── */
const LoteFormModal = ({
  isOpen,
  onClose,
  lote,
  onSave,
  zonas,
  productores,
}) => {
  const [formData, setFormData] = useState({
    nombre: "",
    zonaCultivoId: "",
    productorId: "",
    superficie: "",
    descripcion: "",
    coordenadas: [],
    centroLat: null,
    centroLng: null,
    superficieCalculada: null,
  });
  const [saving, setSaving] = useState(false);
  const [mostrarMapa, setMostrarMapa] = useState(false);

  useEffect(() => {
    if (lote) {
      const tieneCoordenadas = lote.coordenadas && lote.coordenadas.length >= 3;
      setFormData({
        nombre: lote.nombre || "",
        zonaCultivoId: lote.zonaCultivoId || lote.zonaCultivo?.id || "",
        productorId: lote.productorId || lote.productor?.id || "",
        superficie: lote.superficie || "",
        descripcion: lote.descripcion || "",
        coordenadas: lote.coordenadas || [],
        centroLat: lote.centroLat || null,
        centroLng: lote.centroLng || null,
        superficieCalculada: lote.superficieCalculada || null,
      });
      if (tieneCoordenadas) setMostrarMapa(true);
    } else {
      setFormData({
        nombre: "",
        zonaCultivoId: "",
        productorId: "",
        superficie: "",
        descripcion: "",
        coordenadas: [],
        centroLat: null,
        centroLng: null,
        superficieCalculada: null,
      });
      setMostrarMapa(false);
    }
  }, [lote]);

  const handleChange = (campo, valor) => {
    setFormData((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleMapChange = (datos) => {
    setFormData((prev) => ({
      ...prev,
      coordenadas: datos.coordenadas,
      centroLat: datos.centroLat,
      centroLng: datos.centroLng,
      superficieCalculada: datos.superficieCalculada,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Preparar datos: usar superficie calculada del mapa si existe
      const dataToSend = { ...formData };
      if (
        dataToSend.coordenadas &&
        dataToSend.coordenadas.length >= 3 &&
        dataToSend.superficieCalculada
      ) {
        dataToSend.superficie = dataToSend.superficieCalculada;
      }
      await onSave(dataToSend);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const tieneUbicacion =
    formData.coordenadas && formData.coordenadas.length >= 3;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[95vh] ${
            mostrarMapa ? "max-w-4xl" : "max-w-lg"
          }`}
        >
          {/* Encabezado */}
          <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-teal-500 to-teal-600 shrink-0'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <LandPlot className='w-5 h-5 text-white' />
              </div>
              <h2 className='text-xl font-semibold text-white'>
                {lote ? "Editar Lote" : "Nuevo Lote"}
              </h2>
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors'
            >
              <X className='w-5 h-5 text-white' />
            </button>
          </div>

          {/* Contenido */}
          <form
            onSubmit={handleSubmit}
            className='flex flex-col flex-1 overflow-hidden'
          >
            <div className='p-6 space-y-5 overflow-y-auto flex-1'>
              {/* Nombre */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Nombre <span className='text-red-500'>*</span>
                </label>
                <input
                  type='text'
                  value={formData.nombre}
                  onChange={(e) => handleChange("nombre", e.target.value)}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all'
                  required
                  autoFocus
                />
              </div>

              {/* Zona + Productor en grid */}
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Zona de Cultivo
                  </label>
                  <select
                    value={formData.zonaCultivoId}
                    onChange={(e) =>
                      handleChange("zonaCultivoId", e.target.value || null)
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all'
                  >
                    <option value=''>Sin zona asignada</option>
                    {zonas.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Productor <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formData.productorId}
                    onChange={(e) =>
                      handleChange("productorId", e.target.value)
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all'
                    required
                  >
                    <option value=''>-- Seleccionar --</option>
                    {productores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} {p.apellido}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Superficie */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-xl p-4'>
                <div className='flex items-center gap-2 mb-3'>
                  <Ruler className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                  <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                    Superficie del Lote
                  </span>
                </div>

                {tieneUbicacion ? (
                  <div className='p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2 text-green-800 dark:text-green-300'>
                        <MapPin className='w-4 h-4' />
                        <span className='font-medium'>Calculada del mapa:</span>
                      </div>
                      <span className='text-lg font-bold text-green-700 dark:text-green-400'>
                        {Number(formData.superficieCalculada || 0).toFixed(4)}{" "}
                        ha
                      </span>
                    </div>
                    <p className='text-xs text-green-600 dark:text-green-400 mt-1'>
                      La superficie se calcula automáticamente del polígono
                      dibujado
                    </p>
                  </div>
                ) : (
                  <div>
                    <input
                      type='number'
                      step='0.0001'
                      min='0'
                      value={formData.superficie}
                      onChange={(e) =>
                        handleChange("superficie", e.target.value)
                      }
                      className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all'
                      placeholder='0.00'
                    />
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1'>
                      <Edit3 className='w-3 h-3' />
                      Ingresa en hectáreas. Si dibujas el lote en el mapa, se
                      calculará automáticamente.
                    </p>
                  </div>
                )}
              </div>

              {/* Descripción */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => handleChange("descripcion", e.target.value)}
                  rows={2}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all resize-none'
                  placeholder='Descripción del lote...'
                />
              </div>

              {/* Sección de Ubicación en Mapa */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden'>
                <button
                  type='button'
                  onClick={() => setMostrarMapa(!mostrarMapa)}
                  className={`w-full flex items-center justify-between p-4 transition-colors ${
                    mostrarMapa
                      ? "bg-green-50 dark:bg-green-900/20"
                      : "bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50"
                  }`}
                >
                  <div className='flex items-center gap-3'>
                    <div
                      className={`p-2 rounded-lg ${
                        mostrarMapa ? "bg-green-600" : "bg-gray-400"
                      }`}
                    >
                      <Map className='w-5 h-5 text-white' />
                    </div>
                    <div className='text-left'>
                      <p className='font-medium text-gray-900 dark:text-white'>
                        Ubicación en Mapa
                        {tieneUbicacion && (
                          <span className='ml-2 text-green-600 text-sm'>
                            ✓ Definida
                          </span>
                        )}
                      </p>
                      <p className='text-sm text-gray-500 dark:text-gray-400'>
                        {tieneUbicacion
                          ? `${formData.coordenadas.length} puntos · ${Number(formData.superficieCalculada || 0).toFixed(2)} ha`
                          : "Dibuja el perímetro del lote en el mapa"}
                      </p>
                    </div>
                  </div>
                  {mostrarMapa ? (
                    <ChevronUp className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                  ) : (
                    <ChevronDown className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                  )}
                </button>

                <AnimatePresence>
                  {mostrarMapa && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='p-4 border-t border-gray-200 dark:border-gray-700'>
                        <Suspense
                          fallback={
                            <div className='h-[400px] bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center'>
                              <Loader2 className='w-8 h-8 text-gray-400 animate-spin' />
                            </div>
                          }
                        >
                          <LoteMapSelector
                            coordenadas={formData.coordenadas || []}
                            centroLat={formData.centroLat}
                            centroLng={formData.centroLng}
                            onChange={handleMapChange}
                          />
                        </Suspense>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Pie - fijo al final */}
            <div className='flex gap-3 p-6 pt-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 shrink-0'>
              <button
                type='button'
                onClick={onClose}
                disabled={saving}
                className='flex-1 px-4 py-3 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-white dark:hover:bg-gray-700 transition-colors font-medium disabled:opacity-50'
              >
                Cancelar
              </button>
              <button
                type='submit'
                disabled={saving}
                className='flex-1 px-4 py-3 bg-linear-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-xl transition-all font-medium shadow-lg shadow-teal-500/25 disabled:opacity-50 flex items-center justify-center gap-2'
              >
                {saving ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    Guardando...
                  </>
                ) : lote ? (
                  "Guardar Cambios"
                ) : (
                  "Crear Lote"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

/* ───── Vista principal ───── */
export function LotesView() {
  const { lotes, loading, fetchLotes, createLote, updateLote, deleteLote } =
    useLotesSimple();

  const { zonas } = useZonasCultivoSimple({ global: true });
  const { productores } = useProductoresSimple();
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

  const handleEdit = (lote) => {
    setSelected(lote);
    setModalOpen(true);
  };

  const handleDelete = (lote) => {
    confirmDelete(lote.nombre, async () => {
      await deleteLote(lote.id);
      alert.success("Lote eliminado");
    });
  };

  const handleSave = async (data) => {
    if (selected) {
      await updateLote(selected.id, data);
      alert.success("Lote actualizado");
    } else {
      await createLote(data);
      alert.success("Lote registrado");
    }
    setModalOpen(false);
  };

  const filtered = lotes.filter(
    (l) =>
      l.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      l.productor?.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      l.zonaCultivo?.nombre?.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading && lotes.length === 0) {
    return <LoadingScreen message='Cargando lotes...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-teal-500 to-teal-600 rounded-xl shadow-lg shadow-teal-500/25'>
            <DynamicIcon
              name={submodule?.icon || "LandPlot"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Lotes"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {lotes.length} lotes registrados
            </p>
          </div>
        </div>

        <button
          onClick={handleCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white rounded-xl shadow-lg shadow-teal-600/20 transition-all hover:shadow-xl hover:shadow-teal-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Lote
        </button>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder='Buscar lotes...'
        />
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <LandPlot className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "No se encontraron lotes" : "No hay lotes registrados"}
          </p>
        </Card>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {filtered.map((lote) => (
            <motion.div
              key={lote.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className='p-5 hover:shadow-lg transition-shadow group'>
                <div className='flex items-start justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-teal-100 dark:bg-teal-900/40 rounded-lg'>
                      <LandPlot className='w-5 h-5 text-teal-600 dark:text-teal-400' />
                    </div>
                    <div>
                      <h3 className='font-semibold text-gray-900 dark:text-white'>
                        {lote.nombre}
                      </h3>
                      {parseFloat(lote.superficie) > 0 ? (
                        <span className='text-xs font-medium text-teal-600 dark:text-teal-400'>
                          {Number(lote.superficie).toFixed(2)} ha
                        </span>
                      ) : (
                        <span className='text-xs text-gray-400 dark:text-gray-500 italic'>
                          Sin superficie
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity'>
                    <button
                      onClick={() => handleEdit(lote)}
                      className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600'
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDelete(lote)}
                      className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>

                <div className='mt-3 space-y-1.5 text-sm text-gray-500 dark:text-gray-400'>
                  {lote.productor && (
                    <p>
                      <span className='font-medium text-gray-700 dark:text-gray-300'>
                        Productor:
                      </span>{" "}
                      {lote.productor.nombre} {lote.productor.apellido}
                    </p>
                  )}
                  {lote.zonaCultivo && (
                    <p>
                      <span className='font-medium text-gray-700 dark:text-gray-300'>
                        Zona:
                      </span>{" "}
                      {lote.zonaCultivo.nombre}
                    </p>
                  )}
                  {lote.etapas && (
                    <div className='flex items-center gap-1.5 pt-1'>
                      <Layers className='w-4 h-4' />
                      <span>{lote.etapas.length} etapas</span>
                    </div>
                  )}
                  {lote.coordenadas && lote.coordenadas.length >= 3 && (
                    <div className='flex items-center gap-1.5 pt-1 text-green-600 dark:text-green-400'>
                      <MapPin className='w-4 h-4' />
                      <span>Ubicación definida</span>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <LoteFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        lote={selected}
        onSave={handleSave}
        zonas={zonas}
        productores={productores}
      />
    </div>
  );
}

export default LotesView;

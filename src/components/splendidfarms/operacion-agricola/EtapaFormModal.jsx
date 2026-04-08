import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, AlertTriangle } from "lucide-react";
import { useCatalogosOA } from "../../../hooks/splendidfarms/operacion-agricola/agricola";

const EtapaFormModal = ({
  isOpen,
  onClose,
  etapa,
  onSave,
  lotes,
  getSuperficieDisponible,
  preselectedLoteId = null,
  cultivoId = null,
  allEtapas = [],
}) => {
  const [formData, setFormData] = useState({
    loteId: "",
    nombre: "",
    superficie: "",
    variedadId: "",
    tipoVariedadId: "",
    fechaSiembraEstimada: "",
    fechaCosechaEstimada: "",
    descripcion: "",
    orden: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [disponible, setDisponible] = useState(null);
  const [loadingDisp, setLoadingDisp] = useState(false);
  const [superficieTouched, setSuperficieTouched] = useState(false);
  const [duplicateError, setDuplicateError] = useState("");

  const {
    variedades,
    tiposVariedad,
    loadingVariedades,
    loadingTipos,
    fetchVariedades,
    fetchTiposVariedad,
  } = useCatalogosOA();

  // Cargar variedades cuando hay cultivoId
  useEffect(() => {
    if (cultivoId) {
      fetchVariedades(cultivoId);
    }
  }, [cultivoId, fetchVariedades]);

  // Reset form cuando cambia etapa o se abre/cierra
  useEffect(() => {
    if (etapa) {
      setFormData({
        loteId: etapa.loteId || etapa.lote?.id || "",
        nombre: etapa.nombre || "",
        superficie: etapa.superficie || "",
        variedadId: etapa.variedadId || etapa.variedad?.id || "",
        tipoVariedadId: etapa.tipoVariedadId || etapa.tipoVariedad?.id || "",
        fechaSiembraEstimada: etapa.fechaSiembraEstimada
          ? etapa.fechaSiembraEstimada.split("T")[0]
          : "",
        fechaCosechaEstimada: etapa.fechaCosechaEstimada
          ? etapa.fechaCosechaEstimada.split("T")[0]
          : "",
        descripcion: etapa.descripcion || "",
        orden: etapa.orden || "",
        isActive: etapa.isActive ?? true,
      });
      // Cargar tipos si hay variedad
      if (etapa.variedadId || etapa.variedad?.id) {
        fetchTiposVariedad(etapa.variedadId || etapa.variedad?.id);
      }
      setSuperficieTouched(false);
    } else {
      // Auto-generate name and order for new etapa
      const initLoteId = preselectedLoteId || "";
      const { nombre: autoNombre, orden: autoOrden } =
        getAutoNameAndOrder(initLoteId);
      setFormData({
        loteId: initLoteId,
        nombre: autoNombre,
        superficie: "",
        variedadId: "",
        tipoVariedadId: "",
        fechaSiembraEstimada: "",
        fechaCosechaEstimada: "",
        descripcion: "",
        orden: autoOrden,
        isActive: true,
      });
      setDisponible(null);
      setSuperficieTouched(false);
      setDuplicateError("");
    }
  }, [etapa, preselectedLoteId, fetchTiposVariedad, allEtapas, lotes]);

  // Helper: calculate next etapa number and auto-name for a given lote
  const getAutoNameAndOrder = (loteId) => {
    if (!loteId) return { nombre: "", orden: "" };
    const loteObj = lotes.find((l) => String(l.id) === String(loteId));
    const loteNombre = loteObj?.nombre || "Lote";
    const loteEtapas = allEtapas.filter(
      (e) => String(e.loteId || e.lote?.id) === String(loteId),
    );
    const maxOrden = loteEtapas.reduce(
      (max, e) => Math.max(max, parseInt(e.orden) || 0),
      0,
    );
    // Next = max between (highest orden) and (count of etapas), then +1
    const nextOrden = Math.max(maxOrden, loteEtapas.length) + 1;
    return {
      nombre: `${loteNombre} - Etapa ${nextOrden}`,
      orden: String(nextOrden),
    };
  };

  // When lote changes in create mode, auto-generate name/order
  const handleLoteChange = (newLoteId) => {
    if (!etapa) {
      const { nombre, orden } = getAutoNameAndOrder(newLoteId);
      setFormData((prev) => ({
        ...prev,
        loteId: newLoteId,
        nombre,
        orden,
      }));
      setDuplicateError("");
    } else {
      setFormData((prev) => ({ ...prev, loteId: newLoteId }));
    }
  };

  // Validate duplicate name
  const validateName = (nombre) => {
    if (!nombre || !formData.loteId) {
      setDuplicateError("");
      return;
    }
    const loteEtapas = allEtapas.filter(
      (e) => String(e.loteId || e.lote?.id) === String(formData.loteId),
    );
    const duplicate = loteEtapas.find(
      (e) =>
        e.nombre.toLowerCase().trim() === nombre.toLowerCase().trim() &&
        (!etapa || e.id !== etapa.id),
    );
    setDuplicateError(
      duplicate ? "Ya existe una etapa con este nombre en el lote" : "",
    );
  };

  // Cargar superficie disponible cuando cambia el lote
  useEffect(() => {
    const loadDisponible = async () => {
      if (!formData.loteId) {
        setDisponible(null);
        return;
      }
      setLoadingDisp(true);
      try {
        const data = await getSuperficieDisponible(
          formData.loteId,
          etapa?.id || null,
        );
        setDisponible(data);
      } catch {
        setDisponible(null);
      } finally {
        setLoadingDisp(false);
      }
    };
    loadDisponible();
  }, [formData.loteId, etapa?.id, getSuperficieDisponible]);

  // Cuando cambia variedad, cargar tipos y resetear tipo seleccionado
  const handleVariedadChange = (variedadId) => {
    setFormData((prev) => ({
      ...prev,
      variedadId,
      tipoVariedadId: "",
    }));
    if (variedadId) {
      fetchTiposVariedad(variedadId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      disponible &&
      parseFloat(formData.superficie) > disponible.superficieDisponible
    ) {
      return;
    }
    if (duplicateError) return;
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const exceedsLimit =
    disponible &&
    formData.superficie &&
    (etapa ? superficieTouched : true) &&
    parseFloat(formData.superficie) > disponible.superficieDisponible;

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col'
      >
        {/* Encabezado */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-violet-50 to-violet-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {etapa ? "Editar Etapa" : "Nueva Etapa"}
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
          className='p-6 space-y-5 max-h-[70vh] overflow-y-auto'
        >
          {/* Lote */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Lote <span className='text-red-500'>*</span>
            </label>
            <select
              value={formData.loteId}
              onChange={(e) => handleLoteChange(e.target.value)}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              required
              disabled={!!preselectedLoteId}
            >
              <option value=''>-- Seleccionar lote --</option>
              {lotes.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                  {l.superficie
                    ? ` (${Number(l.superficie).toFixed(2)} ha)`
                    : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Info superficie disponible */}
          {formData.loteId && disponible && (
            <div className='p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg text-sm'>
              <div className='flex justify-between text-gray-700 dark:text-gray-300'>
                <span>Superficie total del lote:</span>
                <span className='font-semibold'>
                  {Number(disponible.superficieTotal).toFixed(2)} ha
                </span>
              </div>
              <div className='flex justify-between text-gray-700 dark:text-gray-300'>
                <span>Superficie asignada:</span>
                <span className='font-semibold'>
                  {Number(disponible.superficieAsignada).toFixed(2)} ha
                </span>
              </div>
              <div className='flex justify-between text-violet-700 dark:text-violet-300 font-medium border-t border-violet-200 dark:border-violet-800 pt-1 mt-1'>
                <span>Disponible:</span>
                <span>
                  {Number(disponible.superficieDisponible).toFixed(2)} ha
                </span>
              </div>
            </div>
          )}

          {loadingDisp && formData.loteId && (
            <p className='text-sm text-gray-500'>
              Calculando superficie disponible...
            </p>
          )}

          {/* Nombre */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Nombre <span className='text-red-500'>*</span>
            </label>
            <input
              type='text'
              value={formData.nombre}
              onChange={(e) => {
                setFormData({ ...formData, nombre: e.target.value });
                validateName(e.target.value);
              }}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                duplicateError
                  ? "border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/20"
                  : "border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500"
              }`}
              required
              autoFocus
            />
            {duplicateError && (
              <p className='mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1'>
                <AlertTriangle className='w-4 h-4' />
                {duplicateError}
              </p>
            )}
          </div>

          {/* Superficie */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Superficie (ha) <span className='text-red-500'>*</span>
            </label>
            <input
              type='number'
              step='0.01'
              min='0.01'
              max={disponible?.superficieDisponible || undefined}
              value={formData.superficie}
              onChange={(e) => {
                setSuperficieTouched(true);
                setFormData({ ...formData, superficie: e.target.value });
              }}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent ${
                exceedsLimit
                  ? "border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/20"
                  : "border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-violet-500"
              }`}
              required
            />
            {exceedsLimit && (
              <p className='mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1'>
                <AlertTriangle className='w-4 h-4' />
                Excede la superficie disponible (
                {disponible.superficieDisponible} ha)
              </p>
            )}
          </div>

          {/* Variedad y Tipo (cascada) */}
          {cultivoId && (
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Variedad
                </label>
                <select
                  value={formData.variedadId}
                  onChange={(e) => handleVariedadChange(e.target.value)}
                  disabled={loadingVariedades}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent disabled:opacity-50'
                >
                  <option value=''>-- Sin variedad --</option>
                  {variedades.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nombre}
                    </option>
                  ))}
                </select>
                {loadingVariedades && (
                  <p className='mt-1 text-xs text-gray-400'>Cargando...</p>
                )}
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Tipo de Variedad
                </label>
                <select
                  value={formData.tipoVariedadId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tipoVariedadId: e.target.value,
                    })
                  }
                  disabled={!formData.variedadId || loadingTipos}
                  className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent disabled:opacity-50'
                >
                  <option value=''>-- Sin tipo --</option>
                  {tiposVariedad.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
                {loadingTipos && (
                  <p className='mt-1 text-xs text-gray-400'>Cargando...</p>
                )}
              </div>
            </div>
          )}

          {/* Fechas estimadas */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Fecha Siembra Estimada
              </label>
              <input
                type='date'
                value={formData.fechaSiembraEstimada}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fechaSiembraEstimada: e.target.value,
                  })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Fecha Cosecha Estimada
              </label>
              <input
                type='date'
                value={formData.fechaCosechaEstimada}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fechaCosechaEstimada: e.target.value,
                  })
                }
                min={formData.fechaSiembraEstimada || undefined}
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
              />
            </div>
          </div>

          {/* Orden */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Orden
            </label>
            <input
              type='number'
              min='1'
              step='1'
              value={formData.orden}
              onChange={(e) =>
                setFormData({ ...formData, orden: e.target.value })
              }
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
            />
            <p className='mt-1 text-xs text-gray-400'>
              Se asigna automáticamente, pero puedes cambiarlo
            </p>
          </div>

          {/* Descripción */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) =>
                setFormData({ ...formData, descripcion: e.target.value })
              }
              rows={2}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent'
            />
          </div>

          {/* Activa */}
          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              id='etapaIsActive'
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className='rounded border-gray-300 dark:border-gray-600 text-violet-600 focus:ring-violet-500'
            />
            <label
              htmlFor='etapaIsActive'
              className='text-sm text-gray-700 dark:text-gray-300'
            >
              Etapa activa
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
            disabled={saving || exceedsLimit}
            className='px-6 py-2.5 bg-linear-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-violet-600/20'
          >
            {saving ? "Guardando..." : etapa ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default EtapaFormModal;

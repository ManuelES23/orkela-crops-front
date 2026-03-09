import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Camera,
  Upload,
  Bot,
  Send,
  Loader2,
  Bug,
  Leaf,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Sparkles,
  ChevronDown,
  ChevronUp,
  History,
  Image as ImageIcon,
  Microscope,
  FlaskConical,
  Sprout,
  RefreshCw,
  Info,
} from "lucide-react";
import { useDiagnosticoIA } from "../../../hooks/splendidfarms/operacion-agricola/agricola";

/* ─── helpers ─── */
const URGENCIA_CONFIG = {
  bajo: {
    label: "Bajo",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    icon: CheckCircle2,
  },
  medio: {
    label: "Medio",
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    icon: AlertTriangle,
  },
  alto: {
    label: "Alto",
    color:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    icon: AlertTriangle,
  },
  critico: {
    label: "Crítico",
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    icon: Shield,
  },
};

const SEVERIDAD_COLORS = {
  baja: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
  media: "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20",
  alta: "text-orange-600 bg-orange-50 dark:bg-orange-900/20",
  critica: "text-red-600 bg-red-50 dark:bg-red-900/20",
};

const TIPO_REC_ICONS = {
  preventiva: Shield,
  curativa: FlaskConical,
  nutricional: Sprout,
  manejo: Leaf,
};

/* ─── Resultado del diagnóstico ─── */
const DiagnosticoResultado = ({ data }) => {
  const [expandedSections, setExpandedSections] = useState({
    plagas: true,
    enfermedades: true,
    recomendaciones: true,
  });

  const toggleSection = (key) =>
    setExpandedSections((p) => ({ ...p, [key]: !p[key] }));

  const urgConf = URGENCIA_CONFIG[data.nivelUrgencia] || URGENCIA_CONFIG.bajo;
  const UrgIcon = urgConf.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className='space-y-4'
    >
      {/* Resumen */}
      <div className='p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700'>
        <div className='flex items-start gap-3 mb-3'>
          <div className='p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg shrink-0'>
            <Microscope className='w-5 h-5 text-white' />
          </div>
          <div className='flex-1'>
            <div className='flex items-center gap-2 mb-1'>
              <h4 className='font-semibold text-gray-800 dark:text-white'>
                Diagnóstico
              </h4>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${urgConf.color}`}
              >
                <UrgIcon className='w-3 h-3 inline mr-1' />
                Urgencia: {urgConf.label}
              </span>
              {data.confianza && (
                <span className='text-xs text-gray-400'>
                  {data.confianza}% confianza
                </span>
              )}
            </div>
            <p className='text-sm text-gray-700 dark:text-gray-300 leading-relaxed'>
              {data.diagnostico}
            </p>
          </div>
        </div>

        {/* Estado fenológico */}
        {data.estadoFenologico && (
          <div className='flex items-center gap-2 mt-3 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg'>
            <Sprout className='w-4 h-4 text-green-600' />
            <span className='text-sm text-green-700 dark:text-green-400 font-medium'>
              Estado fenológico: {data.estadoFenologico}
            </span>
          </div>
        )}
      </div>

      {/* Plagas */}
      {data.plagasDetectadas?.length > 0 && (
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <button
            onClick={() => toggleSection("plagas")}
            className='w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30'
          >
            <div className='flex items-center gap-2'>
              <Bug className='w-4 h-4 text-red-500' />
              <span className='font-medium text-gray-800 dark:text-white'>
                Plagas Detectadas ({data.plagasDetectadas.length})
              </span>
            </div>
            {expandedSections.plagas ? (
              <ChevronUp className='w-4 h-4 text-gray-400' />
            ) : (
              <ChevronDown className='w-4 h-4 text-gray-400' />
            )}
          </button>
          <AnimatePresence>
            {expandedSections.plagas && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className='overflow-hidden'
              >
                <div className='px-4 pb-4 space-y-2'>
                  {data.plagasDetectadas.map((p, idx) => (
                    <div
                      key={idx}
                      className='p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg'
                    >
                      <div className='flex items-center justify-between'>
                        <span className='font-medium text-gray-800 dark:text-white text-sm'>
                          {p.nombre}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${SEVERIDAD_COLORS[p.severidad] || ""}`}
                        >
                          {p.severidad}
                        </span>
                      </div>
                      {p.nombreCientifico && (
                        <p className='text-xs italic text-gray-400 mt-0.5'>
                          {p.nombreCientifico}
                        </p>
                      )}
                      <p className='text-xs text-gray-600 dark:text-gray-400 mt-1'>
                        {p.descripcion}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Enfermedades */}
      {data.enfermedadesDetectadas?.length > 0 && (
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <button
            onClick={() => toggleSection("enfermedades")}
            className='w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30'
          >
            <div className='flex items-center gap-2'>
              <AlertTriangle className='w-4 h-4 text-amber-500' />
              <span className='font-medium text-gray-800 dark:text-white'>
                Enfermedades ({data.enfermedadesDetectadas.length})
              </span>
            </div>
            {expandedSections.enfermedades ? (
              <ChevronUp className='w-4 h-4 text-gray-400' />
            ) : (
              <ChevronDown className='w-4 h-4 text-gray-400' />
            )}
          </button>
          <AnimatePresence>
            {expandedSections.enfermedades && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className='overflow-hidden'
              >
                <div className='px-4 pb-4 space-y-2'>
                  {data.enfermedadesDetectadas.map((e, idx) => (
                    <div
                      key={idx}
                      className='p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg'
                    >
                      <div className='flex items-center justify-between'>
                        <span className='font-medium text-gray-800 dark:text-white text-sm'>
                          {e.nombre}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${SEVERIDAD_COLORS[e.severidad] || ""}`}
                        >
                          {e.severidad}
                        </span>
                      </div>
                      {e.agenteCausal && (
                        <p className='text-xs italic text-gray-400 mt-0.5'>
                          Agente: {e.agenteCausal}
                        </p>
                      )}
                      <p className='text-xs text-gray-600 dark:text-gray-400 mt-1'>
                        {e.descripcion}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Recomendaciones */}
      {data.recomendaciones?.length > 0 && (
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <button
            onClick={() => toggleSection("recomendaciones")}
            className='w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30'
          >
            <div className='flex items-center gap-2'>
              <FlaskConical className='w-4 h-4 text-indigo-500' />
              <span className='font-medium text-gray-800 dark:text-white'>
                Recomendaciones ({data.recomendaciones.length})
              </span>
            </div>
            {expandedSections.recomendaciones ? (
              <ChevronUp className='w-4 h-4 text-gray-400' />
            ) : (
              <ChevronDown className='w-4 h-4 text-gray-400' />
            )}
          </button>
          <AnimatePresence>
            {expandedSections.recomendaciones && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className='overflow-hidden'
              >
                <div className='px-4 pb-4 space-y-2'>
                  {data.recomendaciones.map((r, idx) => {
                    const RIcon = TIPO_REC_ICONS[r.tipo] || FlaskConical;
                    return (
                      <div
                        key={idx}
                        className='p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg'
                      >
                        <div className='flex items-center gap-2 mb-1'>
                          <RIcon className='w-3.5 h-3.5 text-indigo-500' />
                          <span className='text-xs font-medium text-indigo-600 capitalize'>
                            {r.tipo}
                          </span>
                          {r.urgencia && (
                            <span className='text-xs text-gray-400 capitalize'>
                              • {r.urgencia?.replace(/_/g, " ")}
                            </span>
                          )}
                        </div>
                        <p className='text-sm text-gray-700 dark:text-gray-300'>
                          {r.accion}
                        </p>
                        {r.productoSugerido && (
                          <p className='text-xs text-green-600 mt-1'>
                            Producto sugerido: {r.productoSugerido}
                          </p>
                        )}
                        {r.notas && (
                          <p className='text-xs text-gray-400 mt-1'>
                            {r.notas}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};

/* ═══════════════════════════════════
   MODAL PRINCIPAL — DIAGNÓSTICO BOT
   ═══════════════════════════════════ */
export default function DiagnosticoBotModal({
  isOpen,
  onClose,
  etapas = [],
  visitaCampoId = null,
}) {
  const {
    diagnostico,
    historial,
    loading,
    loadingHistorial,
    error,
    analizar,
    fetchHistorial,
    limpiar,
  } = useDiagnosticoIA();

  const [tab, setTab] = useState("analizar"); // analizar | historial
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [etapaId, setEtapaId] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [showHistorialDetail, setShowHistorialDetail] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const resultsRef = useRef(null);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setImageFile(null);
      setImagePreview(null);
      setEtapaId("");
      setObservaciones("");
      setShowHistorialDetail(null);
      limpiar();
    }
  }, [isOpen, limpiar]);

  // Load history when tab changes
  useEffect(() => {
    if (tab === "historial" && isOpen) {
      fetchHistorial();
    }
  }, [tab, isOpen, fetchHistorial]);

  // Scroll to results when diagnosis arrives
  useEffect(() => {
    if (diagnostico && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [diagnostico]);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  }, []);

  const handleAnalizar = async () => {
    if (!imageFile) return;
    await analizar(imageFile, {
      visitaCampoId,
      etapaId: etapaId || undefined,
      observaciones: observaciones || undefined,
    });
  };

  const handleNuevoAnalisis = () => {
    setImageFile(null);
    setImagePreview(null);
    setObservaciones("");
    limpiar();
  };

  if (!isOpen) return null;

  const TABS = [
    { key: "analizar", label: "Analizar", icon: Sparkles },
    { key: "historial", label: "Historial", icon: History },
  ];

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto'>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", damping: 25 }}
        className='bg-gray-50 dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl my-4 overflow-hidden border border-gray-200 dark:border-gray-700'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600'>
          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center'>
              <Bot className='w-6 h-6 text-white' />
            </div>
            <div>
              <h2 className='text-lg font-bold text-white flex items-center gap-2'>
                AgroBot IA
                <Sparkles className='w-4 h-4 text-yellow-300' />
              </h2>
              <p className='text-sm text-white/70'>
                Diagnóstico inteligente de cultivos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/20 rounded-lg text-white/80 transition-colors'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Tabs */}
        <div className='flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 mx-5 mt-4 rounded-xl'>
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.key
                  ? "bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
              }`}
            >
              <t.icon className='w-4 h-4' />
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className='max-h-[70vh] overflow-y-auto p-5 space-y-4'>
          {tab === "analizar" ? (
            <>
              {/* Upload Zone */}
              {!imagePreview ? (
                <div className='border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-8 text-center hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors'>
                  <div className='w-16 h-16 mx-auto mb-4 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center'>
                    <Camera className='w-8 h-8 text-emerald-600' />
                  </div>
                  <h3 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1'>
                    Toma o sube una foto del cultivo
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400 mb-4'>
                    La IA analizará la imagen y te dará un diagnóstico completo
                  </p>
                  <div className='flex flex-col sm:flex-row gap-3 justify-center'>
                    <button
                      onClick={() => cameraInputRef.current?.click()}
                      className='flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-lg shadow-emerald-600/20 transition-all'
                    >
                      <Camera className='w-4 h-4' />
                      Tomar Foto
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className='flex items-center justify-center gap-2 px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-all'
                    >
                      <Upload className='w-4 h-4' />
                      Subir Imagen
                    </button>
                  </div>
                  <input
                    ref={cameraInputRef}
                    type='file'
                    accept='image/*'
                    capture='environment'
                    className='hidden'
                    onChange={handleImageChange}
                  />
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='image/jpeg,image/png,image/webp'
                    className='hidden'
                    onChange={handleImageChange}
                  />
                </div>
              ) : (
                /* Image Preview */
                <div className='relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700'>
                  <img
                    src={imagePreview}
                    alt='Cultivo'
                    className='w-full max-h-64 object-cover'
                  />
                  {!loading && !diagnostico && (
                    <button
                      onClick={handleNuevoAnalisis}
                      className='absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg text-sm'
                    >
                      <X className='w-4 h-4' />
                    </button>
                  )}
                  {diagnostico && (
                    <div className='absolute bottom-2 right-2'>
                      <span className='px-3 py-1 bg-green-600 text-white text-xs rounded-full font-medium'>
                        Analizado
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Context Options */}
              {imagePreview && !diagnostico && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='space-y-3'
                >
                  <div className='p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 flex items-start gap-2'>
                    <Info className='w-4 h-4 text-blue-500 mt-0.5 shrink-0' />
                    <p className='text-xs text-blue-700 dark:text-blue-300'>
                      Selecciona la etapa para que la IA tenga contexto del
                      cultivo, variedad y lote. Esto mejora el diagnóstico.
                    </p>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Etapa / Lote (para contexto)
                      </label>
                      <select
                        value={etapaId}
                        onChange={(e) => setEtapaId(e.target.value)}
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                      >
                        <option value=''>Sin contexto específico</option>
                        {etapas.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.lote?.nombre || ""} — {e.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Observaciones
                      </label>
                      <input
                        type='text'
                        value={observaciones}
                        onChange={(e) => setObservaciones(e.target.value)}
                        placeholder='Ej: Manchas en hojas nuevas...'
                        className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleAnalizar}
                    className='w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-medium text-base shadow-lg shadow-emerald-600/20 transition-all'
                  >
                    <Sparkles className='w-5 h-5' />
                    Analizar con IA
                  </button>
                </motion.div>
              )}

              {/* Loading */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='flex flex-col items-center justify-center py-8'
                >
                  <div className='relative'>
                    <div className='w-16 h-16 rounded-full border-4 border-emerald-200 dark:border-emerald-900/50' />
                    <Loader2 className='w-16 h-16 text-emerald-600 animate-spin absolute inset-0' />
                  </div>
                  <p className='mt-4 text-sm font-medium text-gray-700 dark:text-gray-300'>
                    Analizando imagen con IA...
                  </p>
                  <p className='text-xs text-gray-400 mt-1'>
                    Esto puede tomar unos segundos
                  </p>
                </motion.div>
              )}

              {/* Error */}
              {error && !loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800'
                >
                  <div className='flex items-start gap-3'>
                    <AlertTriangle className='w-5 h-5 text-red-500 shrink-0 mt-0.5' />
                    <div>
                      <p className='text-sm font-medium text-red-700 dark:text-red-400'>
                        Error en el análisis
                      </p>
                      <p className='text-xs text-red-600 dark:text-red-300 mt-1'>
                        {error}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleNuevoAnalisis}
                    className='mt-3 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700'
                  >
                    <RefreshCw className='w-3.5 h-3.5' />
                    Intentar de nuevo
                  </button>
                </motion.div>
              )}

              {/* Resultado */}
              {diagnostico && !loading && (
                <div ref={resultsRef}>
                  <DiagnosticoResultado data={diagnostico} />
                  <button
                    onClick={handleNuevoAnalisis}
                    className='mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all'
                  >
                    <Camera className='w-4 h-4' />
                    Nuevo Análisis
                  </button>
                </div>
              )}
            </>
          ) : (
            /* ─── Tab: Historial ─── */
            <>
              {loadingHistorial ? (
                <div className='flex items-center justify-center py-12'>
                  <Loader2 className='w-8 h-8 text-emerald-500 animate-spin' />
                </div>
              ) : !historial?.length ? (
                <div className='text-center py-12 text-gray-500'>
                  <History className='w-12 h-12 mx-auto mb-3 opacity-30' />
                  <p className='font-medium'>Sin diagnósticos previos</p>
                  <p className='text-sm'>
                    Los análisis realizados aparecerán aquí.
                  </p>
                </div>
              ) : (
                <div className='space-y-3'>
                  {historial.map((d) => {
                    const urgConf =
                      URGENCIA_CONFIG[d.nivelUrgencia] || URGENCIA_CONFIG.bajo;
                    const isExpanded = showHistorialDetail?.id === d.id;
                    return (
                      <div
                        key={d.id}
                        className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'
                      >
                        <button
                          onClick={() =>
                            setShowHistorialDetail(isExpanded ? null : d)
                          }
                          className='w-full p-3 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/30'
                        >
                          {d.imagenUrl ? (
                            <img
                              src={d.imagenUrl}
                              alt='Cultivo'
                              className='w-12 h-12 rounded-lg object-cover shrink-0'
                            />
                          ) : (
                            <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center shrink-0'>
                              <ImageIcon className='w-5 h-5 text-gray-400' />
                            </div>
                          )}
                          <div className='flex-1 min-w-0'>
                            <p className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                              {d.diagnostico?.substring(0, 80) ||
                                "Procesando..."}
                              {d.diagnostico?.length > 80 ? "..." : ""}
                            </p>
                            <div className='flex items-center gap-2 mt-0.5 text-xs text-gray-400'>
                              <span>
                                {new Date(d.createdAt).toLocaleDateString(
                                  "es-MX",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </span>
                              {d.etapa && (
                                <span className='text-green-500'>
                                  {d.etapa.lote?.nombre || ""} —{" "}
                                  {d.etapa.nombre}
                                </span>
                              )}
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-xs ${urgConf.color}`}
                              >
                                {urgConf.label}
                              </span>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className='w-4 h-4 text-gray-400 shrink-0' />
                          ) : (
                            <ChevronDown className='w-4 h-4 text-gray-400 shrink-0' />
                          )}
                        </button>
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className='overflow-hidden border-t border-gray-100 dark:border-gray-700'
                            >
                              <div className='p-4'>
                                {d.imagenUrl && (
                                  <img
                                    src={d.imagenUrl}
                                    alt='Cultivo'
                                    className='w-full max-h-48 object-cover rounded-lg mb-4'
                                  />
                                )}
                                <DiagnosticoResultado data={d} />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className='px-5 py-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between'>
          <div className='flex items-center gap-2 text-xs text-gray-400'>
            <Sparkles className='w-3.5 h-3.5' />
            Powered by GPT-4o Vision
          </div>
          <button
            onClick={onClose}
            className='px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors'
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </div>
  );
}

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Bug,
  FlaskConical,
  Camera,
  Sprout,
  Leaf,
  Search,
} from "lucide-react";
import { useCatalogosOA } from "../../../hooks/splendidfarms/operacion-agricola/agricola";

const SEVERIDADES = [
  { value: "baja", label: "Baja", color: "bg-blue-100 text-blue-700" },
  { value: "media", label: "Media", color: "bg-yellow-100 text-yellow-700" },
  { value: "alta", label: "Alta", color: "bg-orange-100 text-orange-700" },
  { value: "critica", label: "Crítica", color: "bg-red-100 text-red-700" },
];

const PRIORIDADES = [
  { value: "baja", label: "Baja" },
  { value: "media", label: "Media" },
  { value: "alta", label: "Alta" },
  { value: "urgente", label: "Urgente" },
];

/* ───── Sección plegable genérica ───── */
const CollapsibleSection = ({
  title,
  icon: Icon,
  count,
  children,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className='border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden'>
      <button
        type='button'
        onClick={() => setOpen(!open)}
        className='flex items-center justify-between w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700/50 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600/50 transition-colors'
      >
        <span className='flex items-center gap-2'>
          <Icon className='w-4 h-4' />
          {title}
          {count > 0 && (
            <span className='px-1.5 py-0.5 text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 rounded-full'>
              {count}
            </span>
          )}
        </span>
        {open ? (
          <ChevronUp className='w-4 h-4' />
        ) : (
          <ChevronDown className='w-4 h-4' />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className='overflow-hidden'
          >
            <div className='p-4 space-y-3'>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ───── Buscador de productos con dropdown ───── */
const ProductSearch = ({ value, onChange, productos, onSearch, loading }) => {
  const [searchText, setSearchText] = useState(value?.name || "");
  const [showDropdown, setShowDropdown] = useState(false);
  const ref = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (text) => {
    setSearchText(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (text.length >= 2) {
        onSearch(text);
        setShowDropdown(true);
      } else {
        setShowDropdown(false);
      }
    }, 300);
  };

  const handleSelect = (product) => {
    onChange(product);
    setSearchText(product.name);
    setShowDropdown(false);
  };

  return (
    <div ref={ref} className='relative'>
      <div className='relative'>
        <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
        <input
          type='text'
          value={searchText}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => searchText.length >= 2 && setShowDropdown(true)}
          placeholder='Buscar producto...'
          className='w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
        />
      </div>
      {showDropdown && (
        <div className='absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-48 overflow-y-auto'>
          {loading ? (
            <div className='p-3 text-sm text-gray-500 text-center'>
              Buscando...
            </div>
          ) : productos.length === 0 ? (
            <div className='p-3 text-sm text-gray-500 text-center'>
              Sin resultados
            </div>
          ) : (
            productos.map((p) => (
              <button
                key={p.id}
                type='button'
                onClick={() => handleSelect(p)}
                className='block w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-gray-600 transition-colors'
              >
                <span className='font-medium text-gray-800 dark:text-white'>
                  {p.name}
                </span>
                <span className='ml-2 text-xs text-gray-400'>{p.code}</span>
                {p.unit && (
                  <span className='ml-1 text-xs text-gray-400'>
                    ({p.unit.abbreviation})
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ───── Detalle de etapa individual ───── */
const EtapaDetalleForm = ({
  detalle,
  index,
  onUpdate,
  etapasFenologicas,
  plagasCatalogo,
  productos,
  unidades,
  onSearchProductos,
  loadingProductos,
  etapaInfo,
}) => {
  const [expanded, setExpanded] = useState(true);

  const updateField = (field, value) => {
    onUpdate(index, { ...detalle, [field]: value });
  };

  const addPlaga = () => {
    const newPlagas = [
      ...(detalle.plagas || []),
      {
        plagaId: "",
        severidad: "baja",
        areaAfectadaPorcentaje: "",
        observaciones: "",
      },
    ];
    updateField("plagas", newPlagas);
  };

  const updatePlaga = (pIdx, field, value) => {
    const newPlagas = [...(detalle.plagas || [])];
    newPlagas[pIdx] = { ...newPlagas[pIdx], [field]: value };
    updateField("plagas", newPlagas);
  };

  const removePlaga = (pIdx) => {
    updateField(
      "plagas",
      (detalle.plagas || []).filter((_, i) => i !== pIdx),
    );
  };

  const addRecomendacion = () => {
    const newRecs = [
      ...(detalle.recomendaciones || []),
      {
        productId: null,
        nombreProducto: "",
        dosis: "",
        unitId: "",
        metodoAplicacion: "",
        prioridad: "media",
        observaciones: "",
      },
    ];
    updateField("recomendaciones", newRecs);
  };

  const updateRecomendacion = (rIdx, field, value) => {
    const newRecs = [...(detalle.recomendaciones || [])];
    newRecs[rIdx] = { ...newRecs[rIdx], [field]: value };
    updateField("recomendaciones", newRecs);
  };

  const removeRecomendacion = (rIdx) => {
    updateField(
      "recomendaciones",
      (detalle.recomendaciones || []).filter((_, i) => i !== rIdx),
    );
  };

  return (
    <div className='border border-indigo-200 dark:border-indigo-800 rounded-xl overflow-hidden'>
      {/* Header del accordion */}
      <button
        type='button'
        onClick={() => setExpanded(!expanded)}
        className='flex items-center justify-between w-full px-4 py-3 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors'
      >
        <div className='flex items-center gap-2'>
          <Leaf className='w-4 h-4 text-indigo-600 dark:text-indigo-400' />
          <span className='font-semibold text-gray-900 dark:text-white text-sm'>
            {etapaInfo?.nombre || "Etapa"}
          </span>
          <span className='text-xs text-gray-500 font-mono'>
            {etapaInfo?.codigo}
          </span>
          <span className='text-xs text-indigo-600 dark:text-indigo-400'>
            {etapaInfo?.lote?.nombre}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className='w-4 h-4 text-gray-500' />
        ) : (
          <ChevronDown className='w-4 h-4 text-gray-500' />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className='overflow-hidden'
          >
            <div className='p-4 space-y-4'>
              {/* Fila 1: Fenología + Población */}
              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Etapa Fenológica
                  </label>
                  <select
                    value={detalle.etapaFenologicaId || ""}
                    onChange={(e) =>
                      updateField("etapaFenologicaId", e.target.value || null)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                  >
                    <option value=''>Sin definir</option>
                    {etapasFenologicas.map((ef) => (
                      <option key={ef.id} value={ef.id}>
                        {ef.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                    Población (plantas/ha)
                  </label>
                  <input
                    type='number'
                    value={detalle.poblacionPlantasHa || ""}
                    onChange={(e) =>
                      updateField(
                        "poblacionPlantasHa",
                        e.target.value ? parseInt(e.target.value) : null,
                      )
                    }
                    placeholder='Ej: 65000'
                    min='0'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                  />
                </div>
              </div>

              {/* Fila 2: Fechas siembra real / cosecha proyectada */}
              {!etapaInfo?.fechaSiembraReal && (
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Fecha Siembra Real
                    </label>
                    <input
                      type='date'
                      value={detalle.fechaSiembraReal || ""}
                      onChange={(e) =>
                        updateField("fechaSiembraReal", e.target.value || null)
                      }
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                      Cosecha Proyectada
                    </label>
                    <input
                      type='date'
                      value={detalle.fechaCosechaProyectada || ""}
                      onChange={(e) =>
                        updateField(
                          "fechaCosechaProyectada",
                          e.target.value || null,
                        )
                      }
                      min={detalle.fechaSiembraReal || undefined}
                      className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm'
                    />
                  </div>
                </div>
              )}

              {/* Observaciones */}
              <div>
                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                  Observaciones
                </label>
                <textarea
                  value={detalle.observaciones || ""}
                  onChange={(e) => updateField("observaciones", e.target.value)}
                  rows={2}
                  placeholder='Observaciones de campo sobre esta etapa...'
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm resize-none'
                />
              </div>

              {/* ── Sección Plagas ── */}
              <CollapsibleSection
                title='Plagas'
                icon={Bug}
                count={(detalle.plagas || []).length}
              >
                {(detalle.plagas || []).map((plaga, pIdx) => (
                  <div
                    key={pIdx}
                    className='flex items-start gap-2 p-3 bg-red-50/50 dark:bg-red-900/10 rounded-lg'
                  >
                    <div className='flex-1 grid grid-cols-3 gap-2'>
                      <select
                        value={plaga.plagaId || ""}
                        onChange={(e) =>
                          updatePlaga(pIdx, "plagaId", e.target.value)
                        }
                        className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                      >
                        <option value=''>Seleccionar plaga</option>
                        {plagasCatalogo.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre} ({p.tipo})
                          </option>
                        ))}
                      </select>
                      <select
                        value={plaga.severidad}
                        onChange={(e) =>
                          updatePlaga(pIdx, "severidad", e.target.value)
                        }
                        className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                      >
                        {SEVERIDADES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type='number'
                        value={plaga.areaAfectadaPorcentaje || ""}
                        onChange={(e) =>
                          updatePlaga(
                            pIdx,
                            "areaAfectadaPorcentaje",
                            e.target.value,
                          )
                        }
                        placeholder='% área'
                        min='0'
                        max='100'
                        step='0.01'
                        className='px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                      />
                    </div>
                    <button
                      type='button'
                      onClick={() => removePlaga(pIdx)}
                      className='p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                ))}
                <button
                  type='button'
                  onClick={addPlaga}
                  className='flex items-center gap-1 text-sm text-red-600 dark:text-red-400 hover:text-red-700 font-medium'
                >
                  <Plus className='w-4 h-4' /> Agregar plaga
                </button>
              </CollapsibleSection>

              {/* ── Sección Recomendaciones ── */}
              <CollapsibleSection
                title='Recomendaciones'
                icon={FlaskConical}
                count={(detalle.recomendaciones || []).length}
              >
                {(detalle.recomendaciones || []).map((rec, rIdx) => (
                  <div
                    key={rIdx}
                    className='p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg space-y-2'
                  >
                    <div className='flex items-start gap-2'>
                      <div className='flex-1 grid grid-cols-2 gap-2'>
                        <div className='col-span-2'>
                          <ProductSearch
                            value={
                              rec.productId
                                ? {
                                    id: rec.productId,
                                    name: rec.nombreProducto,
                                  }
                                : null
                            }
                            onChange={(product) => {
                              updateRecomendacion(
                                rIdx,
                                "productId",
                                product.id,
                              );
                              updateRecomendacion(
                                rIdx,
                                "nombreProducto",
                                product.name,
                              );
                              if (product.unit) {
                                // Set unit from product default on next tick
                                setTimeout(
                                  () =>
                                    updateRecomendacion(
                                      rIdx,
                                      "unitId",
                                      product.unit.id,
                                    ),
                                  0,
                                );
                              }
                            }}
                            productos={productos}
                            onSearch={onSearchProductos}
                            loading={loadingProductos}
                          />
                        </div>
                        <div className='col-span-2'>
                          <input
                            type='text'
                            value={rec.nombreProducto || ""}
                            onChange={(e) =>
                              updateRecomendacion(
                                rIdx,
                                "nombreProducto",
                                e.target.value,
                              )
                            }
                            placeholder='Nombre del producto'
                            className='w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                          />
                        </div>
                        <div className='flex gap-2'>
                          <input
                            type='number'
                            value={rec.dosis || ""}
                            onChange={(e) =>
                              updateRecomendacion(rIdx, "dosis", e.target.value)
                            }
                            placeholder='Dosis'
                            min='0'
                            step='0.01'
                            className='flex-1 px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                          />
                          <select
                            value={rec.unitId || ""}
                            onChange={(e) =>
                              updateRecomendacion(
                                rIdx,
                                "unitId",
                                e.target.value,
                              )
                            }
                            className='w-24 px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                          >
                            <option value=''>Unidad</option>
                            {unidades.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.abbreviation}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className='flex gap-2'>
                          <input
                            type='text'
                            value={rec.metodoAplicacion || ""}
                            onChange={(e) =>
                              updateRecomendacion(
                                rIdx,
                                "metodoAplicacion",
                                e.target.value,
                              )
                            }
                            placeholder='Método aplicación'
                            className='flex-1 px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                          />
                          <select
                            value={rec.prioridad}
                            onChange={(e) =>
                              updateRecomendacion(
                                rIdx,
                                "prioridad",
                                e.target.value,
                              )
                            }
                            className='w-24 px-2 py-1.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded text-sm'
                          >
                            {PRIORIDADES.map((p) => (
                              <option key={p.value} value={p.value}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <button
                        type='button'
                        onClick={() => removeRecomendacion(rIdx)}
                        className='p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors mt-1'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type='button'
                  onClick={addRecomendacion}
                  className='flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium'
                >
                  <Plus className='w-4 h-4' /> Agregar recomendación
                </button>
              </CollapsibleSection>

              {/* Recomendaciones generales */}
              <div>
                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                  Recomendaciones Generales
                </label>
                <textarea
                  value={detalle.recomendacionesGenerales || ""}
                  onChange={(e) =>
                    updateField("recomendacionesGenerales", e.target.value)
                  }
                  rows={2}
                  placeholder='Recomendaciones adicionales para esta etapa...'
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm resize-none'
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ───── Modal de selección de etapas ───── */
const EtapaSelector = ({ etapas, selected, onToggle, lotes }) => {
  // Agrupar etapas por lote
  const grouped = {};
  etapas.forEach((etapa) => {
    const loteId = etapa.lote?.id || etapa.loteId;
    if (!grouped[loteId]) {
      const lote = lotes.find((l) => l.id === loteId) || etapa.lote;
      grouped[loteId] = { lote, etapas: [] };
    }
    grouped[loteId].etapas.push(etapa);
  });

  return (
    <div className='space-y-3'>
      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
        Etapas a visitar <span className='text-red-500'>*</span>
      </label>
      <div className='max-h-52 overflow-y-auto space-y-2 border border-gray-200 dark:border-gray-600 rounded-lg p-3'>
        {Object.values(grouped).map(({ lote, etapas: loteEtapas }) => (
          <div key={lote?.id} className='space-y-1'>
            <p className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
              {lote?.nombre || "Sin lote"}
            </p>
            <div className='grid grid-cols-2 gap-1'>
              {loteEtapas.map((etapa) => {
                const isSelected = selected.includes(etapa.id);
                return (
                  <button
                    key={etapa.id}
                    type='button'
                    onClick={() => onToggle(etapa.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all text-left ${
                      isSelected
                        ? "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-300 dark:ring-indigo-700"
                        : "bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600/50"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-600"
                          : "border-gray-300 dark:border-gray-500"
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className='w-3 h-3 text-white'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'
                          strokeWidth={3}
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            d='M5 13l4 4L19 7'
                          />
                        </svg>
                      )}
                    </div>
                    <span className='truncate'>{etapa.nombre}</span>
                    <span className='text-xs text-gray-400 ml-auto'>
                      {etapa.superficie} ha
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {Object.keys(grouped).length === 0 && (
          <p className='text-sm text-gray-400 text-center py-4'>
            No hay etapas en la temporada
          </p>
        )}
      </div>
      {selected.length > 0 && (
        <p className='text-xs text-indigo-600 dark:text-indigo-400'>
          {selected.length} etapa(s) seleccionada(s)
        </p>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   MODAL PRINCIPAL
   ───────────────────────────────────────────── */
export default function VisitaCampoFormModal({
  isOpen,
  onClose,
  visita, // null = crear, object = editar
  onSave,
  etapas = [],
  lotes = [],
  cultivoId,
}) {
  const {
    etapasFenologicas,
    plagasCatalogo,
    productos,
    unidades,
    loadingProductos,
    fetchEtapasFenologicas,
    fetchPlagasCatalogo,
    fetchProductos,
    fetchUnidades,
  } = useCatalogosOA();

  const [fechaVisita, setFechaVisita] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [observacionesGenerales, setObservacionesGenerales] = useState("");
  const [selectedEtapaIds, setSelectedEtapaIds] = useState([]);
  const [detalles, setDetalles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState({}); // { etapaId: File[] }

  // Cargar catálogos al abrir
  useEffect(() => {
    if (isOpen) {
      if (cultivoId) fetchEtapasFenologicas(cultivoId);
      fetchPlagasCatalogo();
      fetchUnidades();
    }
  }, [
    isOpen,
    cultivoId,
    fetchEtapasFenologicas,
    fetchPlagasCatalogo,
    fetchUnidades,
  ]);

  // Cargar datos si es edición
  useEffect(() => {
    if (isOpen && visita) {
      setFechaVisita(
        visita.fechaVisita?.split("T")[0] || visita.fechaVisita || "",
      );
      setObservacionesGenerales(visita.observacionesGenerales || "");
      const ids = (visita.detalles || []).map((d) => d.etapaId || d.etapa?.id);
      setSelectedEtapaIds(ids);
      setDetalles(
        (visita.detalles || []).map((d) => ({
          etapaId: d.etapaId || d.etapa?.id,
          etapaFenologicaId:
            d.etapaFenologicaId || d.etapaFenologica?.id || null,
          poblacionPlantasHa: d.poblacionPlantasHa || null,
          fechaSiembraReal:
            d.fechaSiembraReal?.split("T")[0] || d.fechaSiembraReal || null,
          fechaCosechaProyectada:
            d.fechaCosechaProyectada?.split("T")[0] ||
            d.fechaCosechaProyectada ||
            null,
          observaciones: d.observaciones || "",
          recomendacionesGenerales: d.recomendacionesGenerales || "",
          plagas: (d.plagas || []).map((p) => ({
            plagaId: p.plagaId || p.plaga?.id || "",
            severidad: p.severidad || "baja",
            areaAfectadaPorcentaje: p.areaAfectadaPorcentaje || "",
            observaciones: p.observaciones || "",
          })),
          recomendaciones: (d.recomendaciones || []).map((r) => ({
            productId: r.productId || r.product?.id || null,
            nombreProducto: r.nombreProducto || r.product?.name || "",
            dosis: r.dosis || "",
            unitId: r.unitId || r.unit?.id || "",
            metodoAplicacion: r.metodoAplicacion || "",
            prioridad: r.prioridad || "media",
            observaciones: r.observaciones || "",
          })),
        })),
      );
    } else if (isOpen) {
      // Reset para crear
      setFechaVisita(new Date().toISOString().split("T")[0]);
      setObservacionesGenerales("");
      setSelectedEtapaIds([]);
      setDetalles([]);
      setPendingPhotos({});
    }
  }, [isOpen, visita]);

  // Cuando cambian las etapas seleccionadas, sincronizar detalles
  useEffect(() => {
    setDetalles((prev) => {
      const existing = new Map(prev.map((d) => [d.etapaId, d]));
      return selectedEtapaIds.map(
        (etapaId) =>
          existing.get(etapaId) || {
            etapaId,
            etapaFenologicaId: null,
            poblacionPlantasHa: null,
            fechaSiembraReal: null,
            fechaCosechaProyectada: null,
            observaciones: "",
            recomendacionesGenerales: "",
            plagas: [],
            recomendaciones: [],
          },
      );
    });
  }, [selectedEtapaIds]);

  const toggleEtapa = (etapaId) => {
    setSelectedEtapaIds((prev) =>
      prev.includes(etapaId)
        ? prev.filter((id) => id !== etapaId)
        : [...prev, etapaId],
    );
  };

  const updateDetalle = (index, newDetalle) => {
    setDetalles((prev) => {
      const updated = [...prev];
      updated[index] = newDetalle;
      return updated;
    });
  };

  const handlePhotoChange = (etapaId, files) => {
    setPendingPhotos((prev) => ({
      ...prev,
      [etapaId]: [...(prev[etapaId] || []), ...Array.from(files)],
    }));
  };

  const removePhoto = (etapaId, fileIndex) => {
    setPendingPhotos((prev) => ({
      ...prev,
      [etapaId]: (prev[etapaId] || []).filter((_, i) => i !== fileIndex),
    }));
  };

  const handleSubmit = async (status = "borrador") => {
    if (selectedEtapaIds.length === 0) return;
    setSaving(true);
    try {
      const payload = {
        fechaVisita,
        observacionesGenerales,
        status,
        detalles: detalles.map((d) => ({
          etapaId: d.etapaId,
          etapaFenologicaId: d.etapaFenologicaId || null,
          poblacionPlantasHa: d.poblacionPlantasHa || null,
          fechaSiembraReal: d.fechaSiembraReal || null,
          fechaCosechaProyectada: d.fechaCosechaProyectada || null,
          observaciones: d.observaciones || null,
          recomendacionesGenerales: d.recomendacionesGenerales || null,
          plagas: (d.plagas || [])
            .filter((p) => p.plagaId)
            .map((p) => ({
              plagaId: p.plagaId,
              severidad: p.severidad,
              areaAfectadaPorcentaje: p.areaAfectadaPorcentaje || null,
              observaciones: p.observaciones || null,
            })),
          recomendaciones: (d.recomendaciones || [])
            .filter((r) => r.nombreProducto && r.dosis)
            .map((r) => ({
              productId: r.productId || null,
              nombreProducto: r.nombreProducto,
              dosis: r.dosis,
              unitId: r.unitId || null,
              metodoAplicacion: r.metodoAplicacion || null,
              prioridad: r.prioridad,
              observaciones: r.observaciones || null,
            })),
        })),
      };

      const result = await onSave(payload, visita?.id);

      // Subir fotos pendientes si hay
      if (result?.data?.id) {
        const savedDetalles = result.data.detalles || [];
        for (const detalle of savedDetalles) {
          const photos = pendingPhotos[detalle.etapaId];
          if (photos && photos.length > 0) {
            // uploadFotos será llamado por el parent
            if (result.uploadFotos) {
              await result.uploadFotos(result.data.id, detalle.id, photos);
            }
          }
        }
      }

      onClose();
    } catch (err) {
      console.error("Error guardando visita:", err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto'>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl my-4 overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-50 to-cyan-50 dark:from-gray-800 dark:to-gray-750'>
          <div>
            <h2 className='text-xl font-bold text-gray-800 dark:text-white'>
              {visita ? "Editar Visita de Campo" : "Nueva Visita de Campo"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
              Registro de observaciones por etapa
            </p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className='max-h-[70vh] overflow-y-auto p-5 space-y-5'>
          {/* Cabecera de la visita */}
          <div className='grid grid-cols-1 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha de Visita <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={fechaVisita}
                onChange={(e) => setFechaVisita(e.target.value)}
                required
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
              />
            </div>
          </div>

          {/* Selector de etapas */}
          <EtapaSelector
            etapas={etapas}
            selected={selectedEtapaIds}
            onToggle={toggleEtapa}
            lotes={lotes}
          />

          {/* Detalles por etapa seleccionada */}
          {detalles.length > 0 && (
            <div className='space-y-3'>
              <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <Sprout className='w-4 h-4 text-green-600' />
                Observaciones por Etapa
              </h3>
              {detalles.map((detalle, idx) => {
                const etapaInfo = etapas.find((e) => e.id === detalle.etapaId);
                return (
                  <EtapaDetalleForm
                    key={detalle.etapaId}
                    detalle={detalle}
                    index={idx}
                    onUpdate={updateDetalle}
                    etapasFenologicas={etapasFenologicas}
                    plagasCatalogo={plagasCatalogo}
                    productos={productos}
                    unidades={unidades}
                    onSearchProductos={fetchProductos}
                    loadingProductos={loadingProductos}
                    etapaInfo={etapaInfo}
                  />
                );
              })}
            </div>
          )}

          {/* Fotos por etapa */}
          {detalles.length > 0 && (
            <CollapsibleSection
              title='Fotos de Evidencia'
              icon={Camera}
              count={Object.values(pendingPhotos).flat().length}
            >
              {detalles.map((detalle) => {
                const etapaInfo = etapas.find((e) => e.id === detalle.etapaId);
                const photos = pendingPhotos[detalle.etapaId] || [];
                return (
                  <div key={detalle.etapaId} className='space-y-2'>
                    <p className='text-xs font-medium text-gray-600 dark:text-gray-400'>
                      {etapaInfo?.nombre} — {etapaInfo?.lote?.nombre}
                    </p>
                    <div className='flex flex-wrap gap-2'>
                      {photos.map((file, fIdx) => (
                        <div
                          key={fIdx}
                          className='relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 group'
                        >
                          <img
                            src={URL.createObjectURL(file)}
                            alt=''
                            className='w-full h-full object-cover'
                          />
                          <button
                            type='button'
                            onClick={() => removePhoto(detalle.etapaId, fIdx)}
                            className='absolute top-0.5 right-0.5 p-0.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity'
                          >
                            <X className='w-3 h-3' />
                          </button>
                        </div>
                      ))}
                      <label className='w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors'>
                        <Upload className='w-5 h-5 text-gray-400' />
                        <span className='text-[10px] text-gray-400 mt-0.5'>
                          Subir
                        </span>
                        <input
                          type='file'
                          accept='image/jpeg,image/jpg,image/png,image/webp'
                          multiple
                          className='hidden'
                          onChange={(e) =>
                            handlePhotoChange(detalle.etapaId, e.target.files)
                          }
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </CollapsibleSection>
          )}

          {/* Observaciones generales */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones Generales de la Visita
            </label>
            <textarea
              value={observacionesGenerales}
              onChange={(e) => setObservacionesGenerales(e.target.value)}
              rows={3}
              placeholder='Observaciones adicionales sobre la visita en general...'
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none'
            />
          </div>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-between p-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-5 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={() => handleSubmit("borrador")}
              disabled={saving || selectedEtapaIds.length === 0}
              className='px-5 py-2.5 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-all font-medium disabled:opacity-50'
            >
              {saving ? "Guardando..." : "Guardar Borrador"}
            </button>
            <button
              type='button'
              onClick={() => handleSubmit("completada")}
              disabled={saving || selectedEtapaIds.length === 0}
              className='px-5 py-2.5 bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-indigo-600/20'
            >
              {saving ? "Guardando..." : "Completar Visita"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

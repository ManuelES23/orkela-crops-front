import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Grid3x3,
  Search,
  AlertCircle,
  Loader2,
  User,
  Ruler,
  MapPin,
  Info,
  ChevronDown,
  Check,
  AlertTriangle,
} from "lucide-react";

/**
 * Modal para seleccionar y asignar lote a temporada
 * Los lotes vienen de los productores asignados a la temporada
 * El cultivo ya está definido por la temporada
 * Usa un select con buscador para manejar grandes listas
 */
export const LoteSeleccionModal = ({
  abierto,
  alCerrar,
  alAsignar,
  productoresAsignados = [],
  lotesYaAsignados = [],
  temporada = null,
  cargando = false,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [loteSeleccionado, setLoteSeleccionado] = useState(null);
  const [superficieSembrada, setSuperficieSembrada] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [dropdownAbierto, setDropdownAbierto] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Obtener superficie máxima del lote
  const obtenerSuperficieMaxima = (lote) => {
    if (!lote) return 0;
    const superficie =
      lote.superficie_efectiva ||
      lote.superficieEfectiva ||
      lote.superficie_calculada ||
      lote.superficieCalculada ||
      lote.superficie ||
      0;
    return parseFloat(superficie) || 0;
  };

  // Obtener todos los lotes de los productores asignados
  const lotesDeProductores = useMemo(() => {
    const lotes = [];
    productoresAsignados.forEach((productor) => {
      if (productor.lotes && Array.isArray(productor.lotes)) {
        productor.lotes.forEach((lote) => {
          lotes.push({
            ...lote,
            productor: {
              id: productor.id,
              nombre: productor.nombre,
              apellido: productor.apellido,
            },
          });
        });
      }
    });
    return lotes;
  }, [productoresAsignados]);

  // Filtrar lotes disponibles (excluir ya asignados)
  const lotesDisponibles = useMemo(() => {
    return lotesDeProductores.filter(
      (lote) => !lotesYaAsignados.some((l) => l.id === lote.id),
    );
  }, [lotesDeProductores, lotesYaAsignados]);

  // Filtrar por búsqueda
  const lotesFiltrados = useMemo(() => {
    if (!busqueda) return lotesDisponibles;
    const busquedaLower = busqueda.toLowerCase();
    return lotesDisponibles.filter(
      (lote) =>
        lote.nombre?.toLowerCase().includes(busquedaLower) ||
        lote.codigo?.toLowerCase().includes(busquedaLower) ||
        lote.productor?.nombre?.toLowerCase().includes(busquedaLower) ||
        lote.zona_cultivo?.nombre?.toLowerCase().includes(busquedaLower) ||
        lote.zonaCultivo?.nombre?.toLowerCase().includes(busquedaLower) ||
        String(lote.numero_lote).includes(busquedaLower),
    );
  }, [lotesDisponibles, busqueda]);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownAbierto(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const manejarSeleccionLote = (lote) => {
    setLoteSeleccionado(lote);
    const supMax = obtenerSuperficieMaxima(lote);
    setSuperficieSembrada(supMax > 0 ? supMax.toString() : "");
    setDropdownAbierto(false);
    setBusqueda("");
    setError("");
  };

  const validarSuperficie = (valor) => {
    const num = parseFloat(valor);
    const maxSuperficie = obtenerSuperficieMaxima(loteSeleccionado);

    if (isNaN(num) || num <= 0) {
      setError("La superficie debe ser mayor a 0");
      return false;
    }
    if (maxSuperficie > 0 && num > maxSuperficie) {
      setError(`La superficie no puede exceder ${maxSuperficie.toFixed(2)} ha`);
      return false;
    }
    setError("");
    return true;
  };

  const manejarCambioSuperficie = (valor) => {
    setSuperficieSembrada(valor);
    if (valor) {
      validarSuperficie(valor);
    } else {
      setError("");
    }
  };

  const usarTodaSuperficie = () => {
    const maxSuperficie = obtenerSuperficieMaxima(loteSeleccionado);
    if (maxSuperficie > 0) {
      setSuperficieSembrada(maxSuperficie.toString());
      setError("");
    }
  };

  const manejarEnviar = async (e) => {
    e.preventDefault();
    if (!loteSeleccionado || !superficieSembrada || guardando) {
      if (!guardando) setError("Selecciona un lote y especifica la superficie");
      return;
    }

    if (!validarSuperficie(superficieSembrada)) return;

    setGuardando(true);
    try {
      await alAsignar({
        loteId: loteSeleccionado.id,
        cultivoId: temporada?.cultivo_id || temporada?.cultivoId,
        superficieSembrada: parseFloat(superficieSembrada),
        notas,
      });
      limpiarFormulario();
    } catch (err) {
      setError(err.message || "Error al asignar lote");
    } finally {
      setGuardando(false);
    }
  };

  const limpiarFormulario = () => {
    setLoteSeleccionado(null);
    setSuperficieSembrada("");
    setNotas("");
    setBusqueda("");
    setError("");
    setDropdownAbierto(false);
  };

  useEffect(() => {
    if (!abierto) {
      limpiarFormulario();
    }
  }, [abierto]);

  if (!abierto) return null;

  const maxSuperficie = obtenerSuperficieMaxima(loteSeleccionado);
  const totalLotesDisponibles = lotesDisponibles.length;

  // Formatear texto del lote para mostrar
  const formatearLote = (lote) => {
    const superficie = obtenerSuperficieMaxima(lote);
    const productorNombre = lote.productor
      ? `${lote.productor.nombre} ${lote.productor.apellido || ""}`.trim()
      : "";
    return {
      nombre: lote.nombre,
      numero: lote.numero_lote,
      productor: productorNombre,
      zona: lote.zona_cultivo?.nombre || lote.zonaCultivo?.nombre || "",
      superficie: superficie > 0 ? `${superficie.toFixed(2)} ha` : null,
      sinSuperficie: superficie <= 0,
    };
  };

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden max-h-[90vh] min-h-[600px] flex flex-col'
        >
          {/* Header */}
          <div className='flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700 bg-linear-to-r from-purple-500 to-purple-600'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <Grid3x3 className='w-5 h-5 text-white' />
              </div>
              <div>
                <h3 className='text-lg font-semibold text-white'>
                  Asignar Lote
                </h3>
                {temporada?.cultivo && (
                  <p className='text-purple-100 text-sm'>
                    {temporada.cultivo.nombre || temporada.cultivo}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={alCerrar}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors'
            >
              <X className='w-5 h-5 text-white' />
            </button>
          </div>

          {/* Content */}
          <div className='p-5 overflow-y-auto flex-1'>
            {productoresAsignados.length === 0 ? (
              <div className='p-4 bg-amber-50 border border-amber-200 dark:border-gray-700 rounded-xl'>
                <div className='flex items-start gap-3'>
                  <AlertCircle className='w-5 h-5 text-amber-600 mt-0.5 shrink-0' />
                  <div>
                    <p className='font-medium text-amber-800'>
                      No hay productores asignados
                    </p>
                    <p className='text-sm text-amber-600 mt-1'>
                      Primero debes asignar productores a esta temporada.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={manejarEnviar} className='space-y-4'>
                {/* Select con buscador de Lotes */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Seleccionar Lote <span className='text-red-500'>*</span>
                    <span className='text-xs text-gray-400 ml-2'>
                      ({totalLotesDisponibles} disponibles)
                    </span>
                  </label>

                  <div className='relative' ref={dropdownRef}>
                    {/* Input/Button del select */}
                    <button
                      type='button'
                      onClick={() => {
                        setDropdownAbierto(!dropdownAbierto);
                        setTimeout(() => inputRef.current?.focus(), 100);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 text-left bg-white dark:bg-gray-800 border rounded-xl transition-all ${
                        dropdownAbierto
                          ? "border-purple-500 ring-2 ring-purple-500/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      {loteSeleccionado ? (
                        <div className='flex-1 min-w-0'>
                          <div className='flex items-center gap-2'>
                            <span className='font-medium text-gray-900 dark:text-white truncate'>
                              {loteSeleccionado.nombre}
                            </span>
                            {loteSeleccionado.numero_lote && (
                              <span className='text-xs text-gray-500 dark:text-gray-400'>
                                #{loteSeleccionado.numero_lote}
                              </span>
                            )}
                            {obtenerSuperficieMaxima(loteSeleccionado) <= 0 && (
                              <AlertTriangle className='w-4 h-4 text-amber-500' />
                            )}
                          </div>
                          <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                            {formatearLote(loteSeleccionado).productor}
                            {formatearLote(loteSeleccionado).superficie &&
                              ` • ${formatearLote(loteSeleccionado).superficie}`}
                          </p>
                        </div>
                      ) : (
                        <span className='text-gray-400'>
                          Buscar y seleccionar lote...
                        </span>
                      )}
                      <ChevronDown
                        className={`w-5 h-5 text-gray-400 transition-transform ${dropdownAbierto ? "rotate-180" : ""}`}
                      />
                    </button>

                    {/* Dropdown */}
                    <AnimatePresence>
                      {dropdownAbierto && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className='absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden'
                        >
                          {/* Buscador */}
                          <div className='p-2 border-b border-gray-100 dark:border-gray-700'>
                            <div className='relative'>
                              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                              <input
                                ref={inputRef}
                                type='text'
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder='Buscar por nombre, productor, zona...'
                                className='w-full pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none'
                                autoComplete='off'
                              />
                            </div>
                          </div>

                          {/* Lista de opciones */}
                          <div className='max-h-60 overflow-y-auto'>
                            {lotesFiltrados.length === 0 ? (
                              <div className='p-4 text-center text-gray-500 dark:text-gray-400 text-sm'>
                                {busqueda
                                  ? "No se encontraron lotes"
                                  : "No hay lotes disponibles"}
                              </div>
                            ) : (
                              lotesFiltrados.map((lote) => {
                                const info = formatearLote(lote);
                                const isSelected =
                                  loteSeleccionado?.id === lote.id;
                                return (
                                  <button
                                    key={lote.id}
                                    type='button'
                                    onClick={() => manejarSeleccionLote(lote)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                                      isSelected ? "bg-purple-50" : ""
                                    }`}
                                  >
                                    <div className='flex-1 min-w-0'>
                                      <div className='flex items-center gap-2'>
                                        <span className='font-medium text-gray-900 dark:text-white truncate'>
                                          {info.nombre}
                                        </span>
                                        {info.numero && (
                                          <span className='text-xs text-gray-500 dark:text-gray-400'>
                                            #{info.numero}
                                          </span>
                                        )}
                                        {info.sinSuperficie && (
                                          <AlertTriangle className='w-3.5 h-3.5 text-amber-500 shrink-0' />
                                        )}
                                      </div>
                                      <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
                                        <span className='flex items-center gap-1 truncate'>
                                          <User className='w-3 h-3 shrink-0' />
                                          {info.productor || "Sin productor"}
                                        </span>
                                        {info.zona && (
                                          <span className='flex items-center gap-1 truncate'>
                                            <MapPin className='w-3 h-3 shrink-0' />
                                            {info.zona}
                                          </span>
                                        )}
                                        <span
                                          className={`flex items-center gap-1 shrink-0 ${info.sinSuperficie ? "text-amber-600" : ""}`}
                                        >
                                          <Ruler className='w-3 h-3' />
                                          {info.superficie || "Sin superficie"}
                                        </span>
                                      </div>
                                    </div>
                                    {isSelected && (
                                      <Check className='w-4 h-4 text-purple-600 shrink-0' />
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Campos adicionales - solo si hay lote seleccionado */}
                {loteSeleccionado && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className='space-y-4'
                  >
                    {/* Aviso para lotes sin superficie */}
                    {maxSuperficie <= 0 && (
                      <div className='p-3 bg-amber-50 border border-amber-200 dark:border-gray-700 rounded-xl'>
                        <div className='flex items-start gap-2'>
                          <AlertTriangle className='w-4 h-4 text-amber-600 mt-0.5 shrink-0' />
                          <p className='text-sm text-amber-700'>
                            Este lote no tiene superficie registrada. Ingresa la
                            superficie a sembrar.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Superficie */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                        Superficie a sembrar (ha){" "}
                        <span className='text-red-500'>*</span>
                        {maxSuperficie > 0 && (
                          <span className='text-xs text-gray-400 ml-2'>
                            Máx: {maxSuperficie.toFixed(2)} ha
                          </span>
                        )}
                      </label>
                      <div className='relative'>
                        <input
                          type='number'
                          step='0.0001'
                          min='0.0001'
                          max={maxSuperficie > 0 ? maxSuperficie : undefined}
                          value={superficieSembrada}
                          onChange={(e) =>
                            manejarCambioSuperficie(e.target.value)
                          }
                          placeholder={
                            maxSuperficie > 0 ? "0.00" : "Ingresa las hectáreas"
                          }
                          className={`w-full px-4 py-3 pr-16 bg-white dark:bg-gray-700 dark:text-white border dark:border-gray-600 rounded-xl focus:ring-2 focus:border-transparent outline-none transition-all ${
                            error && error.includes("superficie")
                              ? "border-red-300 focus:ring-red-500"
                              : "border-gray-200 dark:border-gray-700 focus:ring-purple-500"
                          }`}
                        />
                        {maxSuperficie > 0 && (
                          <button
                            type='button'
                            onClick={usarTodaSuperficie}
                            className='absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded transition-colors'
                          >
                            Toda
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Notas */}
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                        Notas{" "}
                        <span className='text-xs text-gray-400'>
                          (opcional)
                        </span>
                      </label>
                      <input
                        type='text'
                        value={notas}
                        onChange={(e) => setNotas(e.target.value)}
                        placeholder='Ej: Variedad Kent, siembra temprana...'
                        className='w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all'
                      />
                    </div>

                    {/* Error */}
                    {error && (
                      <div className='flex items-center gap-2 p-3 bg-red-50 border border-red-200 dark:border-gray-700 rounded-xl'>
                        <AlertCircle className='w-4 h-4 text-red-500 shrink-0' />
                        <p className='text-sm text-red-600'>{error}</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Botones */}
                <div className='flex gap-3 pt-2'>
                  <button
                    type='button'
                    onClick={alCerrar}
                    disabled={guardando}
                    className='flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors disabled:opacity-50'
                  >
                    Cancelar
                  </button>
                  <button
                    type='submit'
                    disabled={
                      !loteSeleccionado ||
                      !superficieSembrada ||
                      !!error ||
                      cargando ||
                      guardando
                    }
                    className='flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
                  >
                    {guardando ? (
                      <>
                        <Loader2 className='w-4 h-4 animate-spin' />
                        Asignando...
                      </>
                    ) : (
                      "Asignar Lote"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

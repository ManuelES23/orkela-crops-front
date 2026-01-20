import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Grid3x3,
  Search,
  AlertCircle,
  Calendar,
  Sprout,
  Loader2,
} from "lucide-react";

/**
 * Modal para seleccionar y asignar lote con cultivo a temporada
 */
export const LoteSeleccionModal = ({
  abierto,
  alCerrar,
  alAsignar,
  lotesDisponibles = [],
  lotesYaAsignados = [],
  cultivosDisponibles = [],
  cargando = false,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [loteSeleccionado, setLoteSeleccionado] = useState(null);
  const [cultivoId, setCultivoId] = useState("");
  const [superficieSembrada, setSuperficieSembrada] = useState("");
  const [fechaSiembra, setFechaSiembra] = useState("");
  const [fechaCosechaEstimada, setFechaCosechaEstimada] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Filtrar lotes disponibles (excluir ya asignados)
  const lotesFiltrados = lotesDisponibles
    .filter((lote) => !lotesYaAsignados.some((l) => l.id === lote.id))
    .filter(
      (lote) =>
        lote.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
        lote.zonaCultivo?.nombre
          ?.toLowerCase()
          .includes(busqueda.toLowerCase()) ||
        lote.zonaCultivo?.productor?.nombre
          ?.toLowerCase()
          .includes(busqueda.toLowerCase()),
    );

  const manejarSeleccionLote = (lote) => {
    setLoteSeleccionado(lote);
    setSuperficieSembrada(lote.superficieTotal || "");
    setError("");
  };

  const validarSuperficie = (valor) => {
    const num = parseFloat(valor);
    if (isNaN(num) || num <= 0) {
      setError("La superficie debe ser mayor a 0");
      return false;
    }
    if (
      loteSeleccionado &&
      num > parseFloat(loteSeleccionado.superficieTotal)
    ) {
      setError(
        `La superficie no puede exceder ${loteSeleccionado.superficieTotal} ha`,
      );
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

  const validarFechas = () => {
    if (fechaSiembra && fechaCosechaEstimada) {
      const siembra = new Date(fechaSiembra);
      const cosecha = new Date(fechaCosechaEstimada);
      if (cosecha < siembra) {
        setError("La fecha de cosecha debe ser posterior a la siembra");
        return false;
      }
    }
    return true;
  };

  const manejarEnviar = async (e) => {
    e.preventDefault();
    if (
      !loteSeleccionado ||
      !cultivoId ||
      !superficieSembrada ||
      !fechaSiembra ||
      guardando
    ) {
      if (!guardando) setError("Completa todos los campos requeridos");
      return;
    }

    if (!validarSuperficie(superficieSembrada)) return;
    if (!validarFechas()) return;

    setGuardando(true);
    try {
      await alAsignar({
        loteId: loteSeleccionado.id,
        cultivoId: parseInt(cultivoId),
        superficieSembrada: parseFloat(superficieSembrada),
        fechaSiembra,
        fechaCosechaEstimada: fechaCosechaEstimada || null,
        notas,
      });
      limpiarFormulario();
    } finally {
      setGuardando(false);
    }
  };

  const limpiarFormulario = () => {
    setLoteSeleccionado(null);
    setCultivoId("");
    setSuperficieSembrada("");
    setFechaSiembra("");
    setFechaCosechaEstimada("");
    setNotas("");
    setBusqueda("");
    setError("");
  };

  useEffect(() => {
    if (!abierto) {
      limpiarFormulario();
    }
  }, [abierto]);

  if (!abierto) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className='w-full max-w-3xl bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col'
        >
          {/* Header */}
          <div className='flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-purple-500 to-purple-600'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-white/20 rounded-lg'>
                <Grid3x3 className='w-5 h-5 text-white' />
              </div>
              <h3 className='text-xl font-semibold text-white'>
                Asignar Lote con Cultivo a Temporada
              </h3>
            </div>
            <button
              onClick={alCerrar}
              className='p-2 hover:bg-white/20 rounded-lg transition-colors'
            >
              <X className='w-5 h-5 text-white' />
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={manejarEnviar}
            className='p-6 space-y-5 overflow-y-auto flex-1'
          >
            {/* Búsqueda */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Buscar Lote
              </label>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <input
                  type='text'
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder='Buscar por lote, zona o productor...'
                  className='w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all'
                />
              </div>
            </div>

            {/* Lista de Lotes */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Seleccionar Lote <span className='text-red-500'>*</span>
              </label>
              <div className='max-h-48 overflow-y-auto space-y-2 border border-gray-200 rounded-xl p-3 bg-gray-50'>
                {lotesFiltrados.length === 0 ? (
                  <div className='text-center py-8 text-gray-500'>
                    {busqueda
                      ? "No se encontraron lotes"
                      : "Todos los lotes ya están asignados"}
                  </div>
                ) : (
                  lotesFiltrados.map((lote) => (
                    <motion.button
                      key={lote.id}
                      type='button'
                      onClick={() => manejarSeleccionLote(lote)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                        loteSeleccionado?.id === lote.id
                          ? "border-purple-500 bg-purple-50"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <p className='font-medium text-gray-900 mb-1'>
                            {lote.nombre}
                          </p>
                          <div className='space-y-0.5 text-sm'>
                            {lote.zonaCultivo && (
                              <>
                                <p className='text-gray-600'>
                                  🗺️ {lote.zonaCultivo.nombre}
                                </p>
                                {lote.zonaCultivo.productor && (
                                  <p className='text-gray-500'>
                                    👤 {lote.zonaCultivo.productor.nombre}
                                  </p>
                                )}
                              </>
                            )}
                            <p className='text-gray-600'>
                              📏{" "}
                              <span className='font-medium'>
                                {lote.superficieTotal} ha
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))
                )}
              </div>
            </div>

            {/* Formulario de Asignación */}
            {loteSeleccionado && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className='space-y-4 pt-4 border-t border-gray-200'
              >
                {/* Cultivo */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    <Sprout className='w-4 h-4 inline mr-1' />
                    Cultivo a Sembrar <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={cultivoId}
                    onChange={(e) => setCultivoId(e.target.value)}
                    className='w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all'
                  >
                    <option value=''>Selecciona un cultivo</option>
                    {cultivosDisponibles.map((cultivo) => (
                      <option key={cultivo.id} value={cultivo.id}>
                        {cultivo.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  {/* Superficie Sembrada */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Superficie a Sembrar (ha){" "}
                      <span className='text-red-500'>*</span>
                    </label>
                    <div className='relative'>
                      <input
                        type='number'
                        step='0.01'
                        min='0.01'
                        max={loteSeleccionado.superficieTotal}
                        value={superficieSembrada}
                        onChange={(e) =>
                          manejarCambioSuperficie(e.target.value)
                        }
                        placeholder='0.00'
                        className={`w-full px-4 py-2.5 bg-gray-50 border rounded-xl focus:ring-2 focus:border-transparent outline-none transition-all ${
                          error
                            ? "border-red-300 focus:ring-red-500"
                            : "border-gray-200 focus:ring-purple-500"
                        }`}
                      />
                      <span className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm'>
                        ha
                      </span>
                    </div>
                    <p className='text-xs text-gray-500 mt-1'>
                      Máx: {loteSeleccionado.superficieTotal} ha
                    </p>
                  </div>

                  {/* Fecha Siembra */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      <Calendar className='w-4 h-4 inline mr-1' />
                      Fecha de Siembra <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='date'
                      value={fechaSiembra}
                      onChange={(e) => {
                        setFechaSiembra(e.target.value);
                        if (fechaCosechaEstimada) {
                          validarFechas();
                        }
                      }}
                      className='w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all'
                    />
                  </div>
                </div>

                {/* Fecha Cosecha Estimada */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    <Calendar className='w-4 h-4 inline mr-1' />
                    Fecha Cosecha Estimada (Opcional)
                  </label>
                  <input
                    type='date'
                    value={fechaCosechaEstimada}
                    onChange={(e) => {
                      setFechaCosechaEstimada(e.target.value);
                      validarFechas();
                    }}
                    min={fechaSiembra}
                    className='w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all'
                  />
                </div>

                {/* Notas */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Notas (Opcional)
                  </label>
                  <textarea
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    rows={2}
                    placeholder='Ej: Variedad Kent, siembra temprana...'
                    className='w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none'
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className='flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm'>
                    <AlertCircle className='w-4 h-4 flex-shrink-0' />
                    {error}
                  </div>
                )}
              </motion.div>
            )}

            {/* Botones */}
            <div className='flex gap-3 pt-4 border-t border-gray-100'>
              <button
                type='button'
                onClick={alCerrar}
                disabled={guardando}
                className='flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors disabled:opacity-50'
              >
                Cancelar
              </button>
              <button
                type='submit'
                disabled={
                  !loteSeleccionado ||
                  !cultivoId ||
                  !superficieSembrada ||
                  !fechaSiembra ||
                  error ||
                  cargando ||
                  guardando
                }
                className='flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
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
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

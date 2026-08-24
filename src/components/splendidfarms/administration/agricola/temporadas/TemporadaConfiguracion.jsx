import React, { useState, useEffect, useCallback } from "react";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  User,
  Grid3x3,
  Plus,
  Trash2,
  BarChart3,
  X,
  Sprout,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { ProductorSeleccionModal, LoteSeleccionModal } from ".";

/**
 * Componente para gestionar asignaciones temporales de una temporada
 *
 * Permite asignar/desasignar:
 * - Productores
 * - Zonas de cultivo
 * - Lotes (con cultivo específico)
 */
export const TemporadaConfiguracion = ({
  temporada: temporadaProp,
  onClose,
}) => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  // Hook de temporadas para operaciones específicas
  const {
    obtenerTemporada,
    obtenerResumen,
    obtenerProductores,
    asignarProductor,
    desasignarProductor,
    obtenerLotes,
    asignarLote,
    desasignarLote,
  } = useTemporadas();

  // Estado de carga inicial
  const [cargandoInicial, setCargandoInicial] = useState(true);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(null);

  // Estados de datos
  const [temporada, setTemporada] = useState(null);
  const [resumen, setResumen] = useState(null);
  const [productoresAsignados, setProductoresAsignados] = useState([]);
  const [lotesAsignados, setLotesAsignados] = useState([]);
  const [productoresDisponibles, setProductoresDisponibles] = useState([]);
  const [lotesDisponibles, setLotesDisponibles] = useState([]);
  const [cultivos, setCultivos] = useState([]);

  // Modales
  const [showProductorModal, setShowProductorModal] = useState(false);
  const [showLoteModal, setShowLoteModal] = useState(false);

  // Helper para headers de autenticación
  const getHeaders = useCallback(() => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    console.log("Token obtenido:", token ? "Existe" : "No existe");
    if (!token) {
      console.warn("No hay token de autenticación disponible");
    }
    return {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "temporadas",
    };
  }, []);

  // Función para cargar datos disponibles (productores, zonas, lotes, cultivos)
  const cargarDatosDisponibles = useCallback(async () => {
    const headers = getHeaders();
    console.log("Headers para fetch:", headers);

    const [prodsRes, lotesRes, cultsRes] = await Promise.all([
      fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores`,
        {
          headers,
        },
      ),
      fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/lotes`,
        {
          headers,
        },
      ),
      fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/cultivos`,
        {
          headers,
        },
      ),
    ]);

    console.log("Respuestas:", {
      productores: prodsRes.status,
      lotes: lotesRes.status,
      cultivos: cultsRes.status,
    });

    if (!prodsRes.ok || !lotesRes.ok || !cultsRes.ok) {
      // Ver el error específico
      const errorRes = !prodsRes.ok
        ? prodsRes
        : !lotesRes.ok
          ? lotesRes
          : cultsRes;
      const errorData = await errorRes.json().catch(() => ({}));
      console.error("Error response:", errorData);
      throw new Error(errorData.message || "Error al cargar datos disponibles");
    }

    const [prodsData, lotesData, cultsData] = await Promise.all([
      prodsRes.json(),
      lotesRes.json(),
      cultsRes.json(),
    ]);

    return {
      productores: prodsData.data || [],
      lotes: lotesData.data || [],
      cultivos: cultsData.data || [],
    };
  }, [getHeaders]);

  // Cargar todos los datos al montar
  useEffect(() => {
    if (!temporadaProp?.id) return;

    // Verificar que existe el token antes de cargar
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    console.log(
      "Token disponible:",
      token ? `${token.substring(0, 20)}...` : "NO HAY TOKEN",
    );

    if (!token) {
      setErrorCarga(
        "No hay sesión activa. Por favor, inicia sesión nuevamente.",
      );
      setCargandoInicial(false);
      return;
    }

    const cargarTodo = async () => {
      setCargandoInicial(true);
      setErrorCarga(null);

      try {
        console.log(
          "Iniciando carga de datos para temporada:",
          temporadaProp.id,
        );

        // Cargar datos de temporada y disponibles en paralelo
        const [tempData, resumenData, prodsAsig, lotesAsig, disponibles] =
          await Promise.all([
            obtenerTemporada(temporadaProp.id),
            obtenerResumen(temporadaProp.id),
            obtenerProductores(temporadaProp.id),
            obtenerLotes(temporadaProp.id),
            cargarDatosDisponibles(),
          ]);

        console.log("Datos cargados exitosamente");
        setTemporada(tempData);
        setResumen(resumenData);
        setProductoresAsignados(prodsAsig || []);
        setLotesAsignados(lotesAsig || []);
        setProductoresDisponibles(disponibles.productores);
        setLotesDisponibles(disponibles.lotes);
        setCultivos(disponibles.cultivos);
      } catch (error) {
        console.error("Error al cargar datos:", error);

        // Verificar si es error de autenticación
        if (
          error.message?.includes("Unauthenticated") ||
          error.message?.includes("401")
        ) {
          setErrorCarga(
            "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.",
          );
        } else {
          setErrorCarga(
            error.message || "Error al cargar los datos de la temporada",
          );
        }
      } finally {
        setCargandoInicial(false);
      }
    };

    cargarTodo();
  }, [temporadaProp?.id]);

  // Función para recargar solo los datos asignados (después de asignar/desasignar)
  const recargarAsignados = async () => {
    try {
      console.log("Recargando datos asignados...");
      const [prodsAsig, lotesAsig, resumenData] = await Promise.all([
        obtenerProductores(temporadaProp.id),
        obtenerLotes(temporadaProp.id),
        obtenerResumen(temporadaProp.id),
      ]);
      console.log("Lotes asignados recargados:", lotesAsig);
      setProductoresAsignados(prodsAsig || []);
      setLotesAsignados(lotesAsig || []);
      setResumen(resumenData);
    } catch (error) {
      console.error("Error al recargar datos:", error);
    }
  };

  // Handlers para productores
  const handleAsignarProductor = async (productorId, notas) => {
    try {
      await asignarProductor(temporadaProp.id, {
        productor_id: productorId,
        notas,
      });
      alert.success("Productor asignado exitosamente");
      await recargarAsignados();
      setShowProductorModal(false);
    } catch (error) {
      alert.error(error.message);
    }
  };

  const handleDesasignarProductor = async (productorId, nombre) => {
    confirmDelete(nombre, async () => {
      try {
        await desasignarProductor(temporadaProp.id, productorId);
        alert.success("Productor desasignado");
        await recargarAsignados();
      } catch (error) {
        alert.error(error.message);
      }
    });
  };

  // Handlers para lotes
  const handleAsignarLote = async (data) => {
    try {
      // Convertir a snake_case para el backend
      const payload = {
        lote_id: data.loteId,
        cultivo_id: data.cultivoId,
        superficie_sembrada: data.superficieSembrada,
        notas: data.notas || null,
      };
      await asignarLote(temporadaProp.id, payload);
      // Cerrar modal primero
      setShowLoteModal(false);
      // Mostrar mensaje de éxito
      alert.success("Lote asignado exitosamente");
      // Recargar datos
      await recargarAsignados();
    } catch (error) {
      alert.error(error.message || "Error al asignar lote");
      throw error; // Re-throw para que el modal sepa que falló
    }
  };

  const handleDesasignarLote = async (loteId, nombre) => {
    confirmDelete(nombre, async () => {
      try {
        await desasignarLote(temporadaProp.id, loteId);
        alert.success("Lote desasignado");
        await recargarAsignados();
      } catch (error) {
        alert.error(error.message);
      }
    });
  };

  // Pantalla de carga inicial
  if (cargandoInicial) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50'
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className='bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl max-w-md w-full mx-4'
        >
          <div className='flex flex-col items-center gap-4'>
            <div className='relative'>
              <div className='w-16 h-16 border-4 border-green-100 rounded-full'></div>
              <div className='absolute inset-0 w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin'></div>
            </div>
            <div className='text-center'>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-1'>
                Cargando configuración
              </h3>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Obteniendo datos de la temporada{" "}
                <span className='font-medium text-green-600'>
                  {temporadaProp?.nombre}
                </span>
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Pantalla de error
  if (errorCarga) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50'
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className='bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl max-w-md w-full mx-4'
        >
          <div className='flex flex-col items-center gap-4'>
            <div className='w-16 h-16 bg-red-100 rounded-full flex items-center justify-center'>
              <AlertCircle className='w-8 h-8 text-red-500' />
            </div>
            <div className='text-center'>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-1'>
                Error al cargar
              </h3>
              <p className='text-sm text-gray-500 dark:text-gray-400 mb-4'>{errorCarga}</p>
            </div>
            <div className='flex gap-3'>
              <button
                onClick={onClose}
                className='px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-lg transition-colors'
              >
                Cerrar
              </button>
              <button
                onClick={() => window.location.reload()}
                className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
              >
                Reintentar
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4'
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className='bg-white rounded-3xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Header del Modal con gradiente */}
        <div className='bg-linear-to-r from-green-600 to-emerald-600 p-6'>
          <div className='flex items-center justify-between text-white'>
            <div className='flex-1'>
              <div className='flex items-center gap-3 mb-2'>
                <div className='p-2 bg-white/20 rounded-lg backdrop-blur-sm'>
                  <Calendar className='w-6 h-6' />
                </div>
                <div>
                  <h1 className='text-2xl font-bold'>
                    Configuración de Temporada
                  </h1>
                  <p className='text-green-50 text-sm mt-1'>
                    {(temporada || temporadaProp)?.nombre} ·{" "}
                    {(temporada || temporadaProp)?.folioTemporada ||
                      (temporada || temporadaProp)?.folio_temporada}
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className='p-2 hover:bg-white/20 rounded-xl transition-colors'
            >
              <X className='w-6 h-6' />
            </button>
          </div>
        </div>

        {/* Contenido scrolleable */}
        <div className='flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-700/50'>
          <div className='p-6 space-y-6'>
            {/* Información de la Temporada */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6'>
              <div className='flex items-start justify-between'>
                <div>
                  <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                    {(temporada || temporadaProp)?.nombre}
                  </h1>
                  <div className='flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400'>
                    <span className='flex items-center gap-1'>
                      <Calendar className='w-4 h-4' />
                      {(temporada || temporadaProp)?.fechaInicio} -{" "}
                      {(temporada || temporadaProp)?.fechaFin}
                    </span>
                    <span className='flex items-center gap-1'>
                      <MapPin className='w-4 h-4' />
                      {(temporada || temporadaProp)?.locacion}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    (temporada || temporadaProp)?.estado === "abierta"
                      ? "bg-green-100 text-green-800 ring-2 ring-green-200"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white ring-2 ring-gray-200"
                  }`}
                >
                  {(temporada || temporadaProp)?.estado}
                </span>
              </div>
            </div>

            {/* Resumen con diseño mejorado */}
            {resumen && (
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className='bg-white dark:bg-gray-800 rounded-xl p-5 border-2 border-blue-100 hover:border-blue-300 transition-all hover:shadow-lg group'
                >
                  <div className='flex items-center gap-3'>
                    <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform'>
                      <User className='w-6 h-6 text-white' />
                    </div>
                    <div>
                      <p className='text-xs font-medium text-blue-600 uppercase tracking-wide'>
                        Productores
                      </p>
                      <p className='text-3xl font-bold text-gray-900 dark:text-white'>
                        {resumen.productoresActivos}
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className='bg-white dark:bg-gray-800 rounded-xl p-5 border-2 border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg group'
                >
                  <div className='flex items-center gap-3'>
                    <div className='p-3 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/25 group-hover:scale-110 transition-transform'>
                      <Grid3x3 className='w-6 h-6 text-white' />
                    </div>
                    <div>
                      <p className='text-xs font-medium text-purple-600 uppercase tracking-wide'>
                        Lotes
                      </p>
                      <p className='text-3xl font-bold text-gray-900 dark:text-white'>
                        {resumen.lotesActivos}
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className='bg-white dark:bg-gray-800 rounded-xl p-5 border-2 border-orange-100 hover:border-orange-300 transition-all hover:shadow-lg group'
                >
                  <div className='flex items-center gap-3'>
                    <div className='p-3 bg-linear-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/25 group-hover:scale-110 transition-transform'>
                      <BarChart3 className='w-6 h-6 text-white' />
                    </div>
                    <div>
                      <p className='text-xs font-medium text-orange-600 uppercase tracking-wide'>
                        Superficie
                      </p>
                      <p className='text-3xl font-bold text-gray-900 dark:text-white'>
                        {resumen.superficieTotalSembrada?.toFixed(1) || 0}
                        <span className='text-sm font-normal text-gray-500 dark:text-gray-400 ml-1'>
                          ha
                        </span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Productores */}
            <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
              <div className='bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700 border-b border-blue-200 dark:border-gray-700 p-5 flex items-center justify-between'>
                <h2 className='text-lg font-bold text-blue-900 flex items-center gap-2'>
                  <div className='p-2 bg-blue-500 rounded-lg shadow-lg shadow-blue-500/25'>
                    <User className='w-5 h-5 text-white' />
                  </div>
                  Productores Asignados
                </h2>
                <button
                  onClick={() => setShowProductorModal(true)}
                  className='flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-600/25 transition-all hover:shadow-xl hover:-translate-y-0.5 font-medium'
                >
                  <Plus className='w-4 h-4' />
                  Asignar
                </button>
              </div>

              <div className='p-5 space-y-3'>
                {productoresAsignados.map((prod, index) => (
                  <motion.div
                    key={prod.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className='flex items-center justify-between p-4 bg-linear-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:shadow-md transition-all group'
                  >
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-1'>
                        <div className='w-2 h-2 bg-blue-500 rounded-full group-hover:scale-125 transition-transform'></div>
                        <p className='font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors'>
                          {prod.nombre}
                        </p>
                        {prod.tipo === "interno" && (
                          <span className='px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-200 dark:border-gray-700'>
                            Interno
                          </span>
                        )}
                      </div>
                      {prod.notas && (
                        <p className='text-sm text-gray-600 dark:text-gray-400 ml-4'>
                          {prod.notas}
                        </p>
                      )}
                      {prod.ubicacion && (
                        <p className='text-xs text-gray-500 dark:text-gray-400 ml-4 mt-1'>
                          <MapPin className='w-3 h-3 inline mr-1' />
                          {prod.ubicacion}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() =>
                        handleDesasignarProductor(prod.id, prod.nombre)
                      }
                      className='p-2 hover:bg-red-50 rounded-lg transition-colors group-hover:scale-105'
                    >
                      <Trash2 className='w-4 h-4 text-red-500 hover:text-red-700' />
                    </button>
                  </motion.div>
                ))}
                {productoresAsignados.length === 0 && (
                  <div className='text-center py-12 bg-linear-to-br from-blue-50 to-blue-100/50 rounded-xl border-2 border-dashed border-blue-200 dark:border-gray-700'>
                    <User className='w-12 h-12 text-blue-300 mx-auto mb-3' />
                    <p className='text-gray-600 dark:text-gray-400 font-medium'>
                      No hay productores asignados
                    </p>
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                      Haz clic en \"Asignar\" para comenzar
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Lotes */}
            <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
              <div className='bg-linear-to-r from-purple-50 to-purple-100 dark:from-gray-800 dark:to-gray-700 border-b border-purple-200 dark:border-gray-700 p-5 flex items-center justify-between'>
                <h2 className='text-lg font-bold text-purple-900 flex items-center gap-2'>
                  <div className='p-2 bg-purple-500 rounded-lg shadow-lg shadow-purple-500/25'>
                    <Grid3x3 className='w-5 h-5 text-white' />
                  </div>
                  Lotes Asignados
                </h2>
                <button
                  onClick={() => setShowLoteModal(true)}
                  disabled={productoresAsignados.length === 0}
                  className='flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl shadow-lg shadow-purple-600/25 transition-all hover:shadow-xl hover:-translate-y-0.5 font-medium'
                >
                  <Plus className='w-4 h-4' />
                  Asignar
                </button>
              </div>

              <div className='p-5 space-y-3'>
                {lotesAsignados.map((lote) => (
                  <motion.div
                    key={lote.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg'
                  >
                    <div className='flex-1'>
                      <div className='flex items-center gap-2'>
                        {lote.numeroLote && (
                          <span className='px-2 py-0.5 text-xs bg-purple-600 text-white rounded-full font-mono font-bold'>
                            #{lote.numeroLote}
                          </span>
                        )}
                        <p className='font-medium text-gray-900 dark:text-white'>
                          {lote.nombre}
                        </p>
                        {lote.cultivo && (
                          <span className='inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 rounded-md text-xs font-medium ring-1 ring-purple-200'>
                            <Sprout className='w-3 h-3' />
                            {lote.cultivo.nombre}
                          </span>
                        )}
                      </div>
                      <div className='mt-1 space-y-0.5 text-sm text-gray-600 dark:text-gray-400'>
                        <div className='flex items-center gap-4'>
                          <span>
                            📏 {lote.superficieSembrada} ha
                            {(lote.superficieEfectiva || lote.superficie) && (
                              <span className='text-gray-400'>
                                {" "}
                                de {lote.superficieEfectiva ||
                                  lote.superficie}{" "}
                                ha
                              </span>
                            )}
                          </span>
                        </div>
                        {lote.productor && (
                          <p className='text-gray-500 dark:text-gray-400 flex items-center gap-1'>
                            <User className='w-3 h-3' />
                            {lote.productor.nombre}{" "}
                            {lote.productor.apellido || ""}
                          </p>
                        )}
                        {lote.notas && (
                          <p className='text-gray-500 dark:text-gray-400 italic'>
                            📝 {lote.notas}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDesasignarLote(lote.id, lote.nombre)}
                      className='p-2 hover:bg-red-50 rounded-lg transition-colors'
                    >
                      <Trash2 className='w-4 h-4 text-red-600' />
                    </button>
                  </motion.div>
                ))}
                {lotesAsignados.length === 0 && (
                  <div className='text-center py-12 bg-linear-to-br from-purple-50 to-purple-100/50 rounded-xl border-2 border-dashed border-purple-200 dark:border-gray-700'>
                    <Grid3x3 className='w-12 h-12 text-purple-300 mx-auto mb-3' />
                    <p className='text-gray-600 dark:text-gray-400 font-medium'>
                      No hay lotes asignados
                    </p>
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                      Asigna productores primero para poder agregar lotes
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modales */}
        <ProductorSeleccionModal
          abierto={showProductorModal}
          alCerrar={() => setShowProductorModal(false)}
          alAsignar={handleAsignarProductor}
          productoresDisponibles={productoresDisponibles}
          productoresYaAsignados={productoresAsignados}
          cultivoId={temporada?.cultivo_id}
          cargando={cargando}
        />

        <LoteSeleccionModal
          abierto={showLoteModal}
          alCerrar={() => setShowLoteModal(false)}
          alAsignar={handleAsignarLote}
          productoresAsignados={productoresAsignados}
          lotesYaAsignados={lotesAsignados}
          temporada={temporada}
          cargando={cargando}
        />
      </motion.div>
    </motion.div>
  );
};

export default TemporadaConfiguracion;

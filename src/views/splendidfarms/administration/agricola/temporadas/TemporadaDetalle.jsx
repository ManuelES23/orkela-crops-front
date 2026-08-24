import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { useAuth } from "../../../../../contexts/AuthContext";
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
  ArrowLeft,
  Sprout,
  Loader2,
  AlertCircle,
  TrendingUp,
  Clock,
  CheckCircle2,
  Target,
  Layers,
  Edit,
  RefreshCw,
  Ruler,
} from "lucide-react";
import {
  ProductorSeleccionModal,
  LoteSeleccionModal,
} from "../../../../../components/splendidfarms/administration/agricola/temporadas";

/**
 * Vista de detalle de temporada
 * Página completa para configurar una temporada con indicadores y gestión
 */
export const TemporadaDetalle = () => {
  const { temporadaId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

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

  // Función para cargar datos disponibles
  const cargarDatosDisponibles = useCallback(async () => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      throw new Error("No hay sesión activa");
    }

    const headers = getHeaders();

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

    if (!prodsRes.ok || !lotesRes.ok || !cultsRes.ok) {
      const errorRes = !prodsRes.ok
        ? prodsRes
        : !lotesRes.ok
          ? lotesRes
          : cultsRes;
      const errorData = await errorRes.json().catch(() => ({}));

      // Si es error 401, lanzar error específico de autenticación
      if (errorRes.status === 401) {
        throw new Error("Unauthenticated");
      }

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
    if (!temporadaId) return;

    // Verificar autenticación primero
    if (!isAuthenticated) {
      setErrorCarga("No hay sesión activa. Redirigiendo al login...");
      setCargandoInicial(false);
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
      return;
    }

    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      setErrorCarga(
        "No hay sesión activa. Por favor, inicia sesión nuevamente.",
      );
      setCargandoInicial(false);
      navigate("/login", { replace: true });
      return;
    }

    const cargarTodo = async () => {
      setCargandoInicial(true);
      setErrorCarga(null);

      try {
        const [tempData, resumenData, prodsAsig, lotesAsig, disponibles] =
          await Promise.all([
            obtenerTemporada(temporadaId),
            obtenerResumen(temporadaId),
            obtenerProductores(temporadaId),
            obtenerLotes(temporadaId),
            cargarDatosDisponibles(),
          ]);

        setTemporada(tempData);
        setResumen(resumenData);
        setProductoresAsignados(prodsAsig || []);
        setLotesAsignados(lotesAsig || []);
        setProductoresDisponibles(disponibles.productores);
        setLotesDisponibles(disponibles.lotes);
        setCultivos(disponibles.cultivos);
      } catch (error) {
        console.error("Error al cargar datos:", error);
        if (
          error.message?.includes("Unauthenticated") ||
          error.message?.includes("401") ||
          error.message?.includes("No hay sesión activa")
        ) {
          // Limpiar sesión inmediatamente
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER);
          localStorage.removeItem(STORAGE_KEYS.CURRENT_ENTERPRISE);
          localStorage.removeItem(STORAGE_KEYS.CURRENT_APPLICATION);

          setErrorCarga("Tu sesión ha expirado. Redirigiendo al login...");

          // Redirigir inmediatamente
          navigate("/login", { replace: true });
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
  }, [
    temporadaId,
    isAuthenticated,
    obtenerTemporada,
    obtenerResumen,
    obtenerProductores,
    obtenerLotes,
    cargarDatosDisponibles,
    navigate,
  ]);

  // Función para recargar solo los datos asignados
  const recargarAsignados = async () => {
    try {
      const [prodsAsig, lotesAsig, resumenData] = await Promise.all([
        obtenerProductores(temporadaId),
        obtenerLotes(temporadaId),
        obtenerResumen(temporadaId),
      ]);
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
      await asignarProductor(temporadaId, {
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
        await desasignarProductor(temporadaId, productorId);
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
      const payload = {
        lote_id: data.loteId,
        cultivo_id: data.cultivoId,
        superficie_sembrada: data.superficieSembrada,
        notas: data.notas || null,
      };
      await asignarLote(temporadaId, payload);
      setShowLoteModal(false);
      alert.success("Lote asignado exitosamente");
      await recargarAsignados();
    } catch (error) {
      alert.error(error.message || "Error al asignar lote");
      throw error;
    }
  };

  const handleDesasignarLote = async (loteId, nombre) => {
    confirmDelete(nombre, async () => {
      try {
        await desasignarLote(temporadaId, loteId);
        alert.success("Lote desasignado");
        await recargarAsignados();
      } catch (error) {
        alert.error(error.message);
      }
    });
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "-";
    const fechaConZona =
      fecha.includes("T") && !fecha.includes("Z") && !fecha.includes("+")
        ? `${fecha}Z`
        : fecha;
    return new Date(fechaConZona).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Pantalla de carga inicial
  if (cargandoInicial) {
    return (
      <div className='flex items-center justify-center py-20'>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className='bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl max-w-md w-full mx-4'
        >
          <div className='flex flex-col items-center gap-4'>
            <div className='relative'>
              <div className='w-16 h-16 border-4 border-green-100 rounded-full'></div>
              <div className='absolute inset-0 w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin'></div>
            </div>
            <div className='text-center'>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-1'>
                Cargando temporada
              </h3>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Obteniendo datos de configuración...
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Pantalla de error
  if (errorCarga) {
    return (
      <div className='flex items-center justify-center py-20'>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className='bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl max-w-md w-full mx-4'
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
                onClick={() => navigate(-1)}
                className='px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-lg transition-colors'
              >
                Volver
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
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 sm:px-6 py-6 space-y-6'>
      {/* Header con navegación */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <button
            onClick={() => navigate(-1)}
            className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
          >
            <ArrowLeft className='w-5 h-5 text-gray-600 dark:text-gray-400' />
          </button>
          <div>
            <h1 className='text-xl sm:text-2xl font-bold text-gray-900 dark:text-white'>
              {temporada?.nombre}
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {temporada?.folioTemporada || temporada?.folio_temporada}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <span
            className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold ${
              temporada?.estado === "abierta"
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
            }`}
          >
            {temporada?.estado === "abierta" ? "Abierta" : "Cerrada"}
          </span>
          <button
            onClick={recargarAsignados}
            className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
            title='Actualizar datos'
          >
            <RefreshCw className='w-5 h-5 text-gray-600 dark:text-gray-400' />
          </button>
        </div>
      </div>

      {/* Información de la temporada */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
      >
        <div className='bg-linear-to-r from-green-600 to-emerald-600 p-6 text-white'>
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
            <div className='flex items-center gap-4'>
              {temporada?.cultivo?.imagenUrl && (
                <img
                  src={temporada.cultivo.imagenUrl}
                  alt={temporada.cultivo.nombre}
                  className='w-16 h-16 object-contain bg-white/20 rounded-xl p-2'
                />
              )}
              <div>
                <h2 className='text-2xl sm:text-3xl font-bold'>
                  {temporada?.nombre}
                </h2>
                <div className='flex flex-wrap items-center gap-3 mt-2 text-green-100 text-sm'>
                  <span className='flex items-center gap-1'>
                    <MapPin className='w-4 h-4' />
                    {temporada?.locacion}
                  </span>
                  <span className='flex items-center gap-1'>
                    <Calendar className='w-4 h-4' />
                    {temporada?.añoInicio || temporada?.año_inicio}
                    {temporada?.añoFin !== temporada?.añoInicio &&
                      `-${temporada?.añoFin || temporada?.año_fin}`}
                  </span>
                </div>
              </div>
            </div>
            {temporada?.cultivo && (
              <div className='flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2'>
                <Sprout className='w-5 h-5' />
                <span className='font-semibold'>
                  {temporada.cultivo.nombre}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Fechas */}
        <div className='p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700'>
          <div className='grid grid-cols-2 sm:grid-cols-4 gap-4 text-center'>
            <div>
              <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                Inicio
              </p>
              <p className='font-semibold text-gray-900 dark:text-white text-sm sm:text-base'>
                {formatearFecha(
                  temporada?.fechaInicio || temporada?.fecha_inicio,
                )}
              </p>
            </div>
            <div>
              <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                Fin Estimado
              </p>
              <p className='font-semibold text-gray-900 dark:text-white text-sm sm:text-base'>
                {formatearFecha(temporada?.fechaFin || temporada?.fecha_fin)}
              </p>
            </div>
            <div>
              <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                Cierre Real
              </p>
              <p className='font-semibold text-gray-900 dark:text-white text-sm sm:text-base'>
                {temporada?.fechaCierreReal
                  ? formatearFecha(temporada.fechaCierreReal)
                  : "-"}
              </p>
            </div>
            <div>
              <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                Creado por
              </p>
              <p className='font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate'>
                {temporada?.usuario?.name || "-"}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPIs / Indicadores */}
      {resumen && (
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className='bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:shadow-lg transition-all group'
          >
            <div className='flex items-center gap-3'>
              <div className='p-2.5 sm:p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform'>
                <User className='w-5 h-5 sm:w-6 sm:h-6 text-white' />
              </div>
              <div className='min-w-0'>
                <p className='text-xs font-medium text-blue-600 uppercase tracking-wide truncate'>
                  Productores
                </p>
                <p className='text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white'>
                  {resumen.productoresActivos}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className='bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-gray-700 hover:border-purple-300 hover:shadow-lg transition-all group'
          >
            <div className='flex items-center gap-3'>
              <div className='p-2.5 sm:p-3 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/25 group-hover:scale-110 transition-transform'>
                <Grid3x3 className='w-5 h-5 sm:w-6 sm:h-6 text-white' />
              </div>
              <div className='min-w-0'>
                <p className='text-xs font-medium text-purple-600 uppercase tracking-wide truncate'>
                  Lotes
                </p>
                <p className='text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white'>
                  {resumen.lotesActivos}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className='bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:shadow-lg transition-all group'
          >
            <div className='flex items-center gap-3'>
              <div className='p-2.5 sm:p-3 bg-linear-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/25 group-hover:scale-110 transition-transform'>
                <BarChart3 className='w-5 h-5 sm:w-6 sm:h-6 text-white' />
              </div>
              <div className='min-w-0'>
                <p className='text-xs font-medium text-orange-600 uppercase tracking-wide truncate'>
                  Superficie
                </p>
                <p className='text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white'>
                  {resumen.superficieTotalSembrada?.toFixed(1) || 0}
                  <span className='text-sm font-normal text-gray-500 dark:text-gray-400 ml-1'>
                    ha
                  </span>
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className='bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-gray-700 hover:border-green-300 hover:shadow-lg transition-all group'
          >
            <div className='flex items-center gap-3'>
              <div className='p-2.5 sm:p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25 group-hover:scale-110 transition-transform'>
                <Target className='w-5 h-5 sm:w-6 sm:h-6 text-white' />
              </div>
              <div className='min-w-0'>
                <p className='text-xs font-medium text-green-600 uppercase tracking-wide truncate'>
                  Rendimiento Est.
                </p>
                <p className='text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white'>
                  -
                  <span className='text-sm font-normal text-gray-500 dark:text-gray-400 ml-1'>
                    ton
                  </span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Secciones de configuración en 2 columnas */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Productores */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
        >
          <div className='bg-linear-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700 border-b border-blue-200 dark:border-gray-700 p-4 sm:p-5 flex items-center justify-between'>
            <h2 className='text-base sm:text-lg font-bold text-blue-900 flex items-center gap-2'>
              <div className='p-2 bg-blue-500 rounded-lg shadow-lg shadow-blue-500/25'>
                <User className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
              </div>
              <span className='hidden sm:inline'>Productores Asignados</span>
              <span className='sm:hidden'>Productores</span>
              <span className='ml-1 px-2 py-0.5 bg-blue-200 text-blue-800 text-xs rounded-full'>
                {productoresAsignados.length}
              </span>
            </h2>
            <button
              onClick={() => setShowProductorModal(true)}
              className='flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg sm:rounded-xl shadow-lg shadow-blue-600/25 transition-all hover:shadow-xl hover:-translate-y-0.5 font-medium text-sm'
            >
              <Plus className='w-4 h-4' />
              <span className='hidden sm:inline'>Asignar</span>
            </button>
          </div>

          <div className='p-4 sm:p-5 space-y-3 max-h-[400px] overflow-y-auto'>
            {productoresAsignados.map((prod, index) => (
              <motion.div
                key={prod.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className='flex items-center justify-between p-3 sm:p-4 bg-linear-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:shadow-md transition-all group'
              >
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-1'>
                    <div className='w-2 h-2 bg-blue-500 rounded-full group-hover:scale-125 transition-transform shrink-0'></div>
                    <p className='font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors truncate'>
                      {prod.nombre}
                    </p>
                    {prod.tipo === "interno" && (
                      <span className='px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-200 dark:border-gray-700 shrink-0'>
                        Interno
                      </span>
                    )}
                  </div>
                  {prod.ubicacion && (
                    <p className='text-xs text-gray-500 dark:text-gray-400 ml-4 truncate'>
                      <MapPin className='w-3 h-3 inline mr-1' />
                      {prod.ubicacion}
                    </p>
                  )}
                </div>
                <button
                  onClick={() =>
                    handleDesasignarProductor(prod.id, prod.nombre)
                  }
                  className='p-2 hover:bg-red-50 rounded-lg transition-colors shrink-0'
                >
                  <Trash2 className='w-4 h-4 text-red-500 hover:text-red-700' />
                </button>
              </motion.div>
            ))}
            {productoresAsignados.length === 0 && (
              <div className='text-center py-10 bg-linear-to-br from-blue-50 to-blue-100/50 rounded-xl border-2 border-dashed border-blue-200 dark:border-gray-700'>
                <User className='w-10 h-10 text-blue-300 mx-auto mb-3' />
                <p className='text-gray-600 dark:text-gray-400 font-medium'>
                  No hay productores asignados
                </p>
                <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                  Haz clic en "Asignar" para comenzar
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Lotes */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
        >
          <div className='bg-linear-to-r from-purple-50 to-purple-100 dark:from-gray-800 dark:to-gray-700 border-b border-purple-200 dark:border-gray-700 p-4 sm:p-5 flex items-center justify-between'>
            <h2 className='text-base sm:text-lg font-bold text-purple-900 flex items-center gap-2'>
              <div className='p-2 bg-purple-500 rounded-lg shadow-lg shadow-purple-500/25'>
                <Grid3x3 className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
              </div>
              <span className='hidden sm:inline'>Lotes Asignados</span>
              <span className='sm:hidden'>Lotes</span>
              <span className='ml-1 px-2 py-0.5 bg-purple-200 text-purple-800 text-xs rounded-full'>
                {lotesAsignados.length}
              </span>
            </h2>
            <button
              onClick={() => setShowLoteModal(true)}
              disabled={productoresAsignados.length === 0}
              className='flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg sm:rounded-xl shadow-lg shadow-purple-600/25 transition-all hover:shadow-xl hover:-translate-y-0.5 font-medium text-sm'
            >
              <Plus className='w-4 h-4' />
              <span className='hidden sm:inline'>Asignar</span>
            </button>
          </div>

          <div className='p-4 sm:p-5 space-y-3 max-h-[400px] overflow-y-auto'>
            {lotesAsignados.map((lote, index) => (
              <motion.div
                key={lote.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className='flex items-start justify-between p-3 sm:p-4 bg-linear-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-purple-300 hover:shadow-md transition-all group'
              >
                <div className='flex-1 min-w-0'>
                  <div className='flex flex-wrap items-center gap-2 mb-1'>
                    {lote.numeroLote && (
                      <span className='px-2 py-0.5 text-xs bg-purple-600 text-white rounded-full font-mono font-bold shrink-0'>
                        #{lote.numeroLote}
                      </span>
                    )}
                    <p className='font-medium text-gray-900 dark:text-white truncate'>
                      {lote.nombre}
                    </p>
                    {lote.cultivo && (
                      <span className='inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-800 rounded-md text-xs font-medium shrink-0'>
                        <Sprout className='w-3 h-3' />
                        {lote.cultivo.nombre}
                      </span>
                    )}
                  </div>
                  <div className='mt-1 space-y-0.5 text-xs sm:text-sm text-gray-600 dark:text-gray-400'>
                    <div className='flex items-center gap-2 sm:gap-4 flex-wrap'>
                      {(lote.superficieSembrada ||
                        lote.superficie_sembrada) && (
                        <span className='flex items-center gap-1'>
                          <Ruler className='w-3 h-3 shrink-0' />
                          <strong className='text-purple-700'>
                            {parseFloat(
                              lote.superficieSembrada ||
                                lote.superficie_sembrada,
                            ).toFixed(2)}{" "}
                            ha
                          </strong>
                          {(lote.superficieEfectiva ||
                            lote.superficie_efectiva ||
                            lote.superficie) && (
                            <span className='text-gray-400'>
                              {" "}
                              de{" "}
                              {parseFloat(
                                lote.superficieEfectiva ||
                                  lote.superficie_efectiva ||
                                  lote.superficie,
                              ).toFixed(2)}{" "}
                              ha ha
                            </span>
                          )}
                        </span>
                      )}
                      {lote.zonaCultivo?.nombre && (
                        <span className='flex items-center gap-1 truncate'>
                          <MapPin className='w-3 h-3 shrink-0' />
                          {lote.zonaCultivo.nombre}
                        </span>
                      )}
                    </div>
                    {lote.productor && (
                      <p className='text-gray-500 dark:text-gray-400 flex items-center gap-1 truncate'>
                        <User className='w-3 h-3 shrink-0' />
                        {lote.productor.nombre} {lote.productor.apellido || ""}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDesasignarLote(lote.id, lote.nombre)}
                  className='p-2 hover:bg-red-50 rounded-lg transition-colors shrink-0'
                >
                  <Trash2 className='w-4 h-4 text-red-600' />
                </button>
              </motion.div>
            ))}
            {lotesAsignados.length === 0 && (
              <div className='text-center py-10 bg-linear-to-br from-purple-50 to-purple-100/50 rounded-xl border-2 border-dashed border-purple-200 dark:border-gray-700'>
                <Grid3x3 className='w-10 h-10 text-purple-300 mx-auto mb-3' />
                <p className='text-gray-600 dark:text-gray-400 font-medium'>
                  No hay lotes asignados
                </p>
                <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                  {productoresAsignados.length === 0
                    ? "Asigna productores primero"
                    : 'Haz clic en "Asignar" para agregar lotes'}
                </p>
              </div>
            )}
          </div>
        </motion.div>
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
    </div>
  );
};

export default TemporadaDetalle;

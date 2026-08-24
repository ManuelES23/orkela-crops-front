import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  Lock,
  CheckCircle,
  Settings,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { DynamicIcon } from "../../../../../components/sistema";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { TemporadaFormModal } from "../../../../../components/splendidfarms/administration/agricola/temporadas/TemporadaFormModal";

/**
 * Vista de Temporadas
 * Gestión de temporadas agrícolas por cultivo y locación
 */
export const TemporadaView = () => {
  const navigate = useNavigate();
  const {
    temporadas,
    cargando,
    cargarTemporadas,
    crearTemporada,
    actualizarTemporada,
    eliminarTemporada,
    cerrarTemporada,
  } = useTemporadas();
  const { cultivos } = useCultivos();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [temporadaSeleccionada, setTemporadaSeleccionada] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    cultivo_id: "",
    locacion: "",
    fecha_inicio: "",
    fecha_fin: "",
  });

  useEffect(() => {
    cargarTemporadas();
  }, [cargarTemporadas]);

  useEffect(() => {
    cargarTemporadas();
  }, [cargarTemporadas]);

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await crearTemporada(formulario);
      alert.success("Temporada creada exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear la temporada: " + (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarActualizar = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await actualizarTemporada(temporadaSeleccionada.id, formulario);
      alert.success("Temporada actualizada exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar la temporada: " +
          (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (temporada) => {
    await confirmDelete(temporada.nombre, async () => {
      try {
        await eliminarTemporada(temporada.id);
        alert.success("Temporada eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la temporada: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const manejarCerrar = async (temporada) => {
    if (temporada.estado === "cerrada") {
      alert.warning("Esta temporada ya está cerrada");
      return;
    }

    await confirmDelete(
      `¿Cerrar temporada "${temporada.nombre}"?`,
      async () => {
        try {
          await cerrarTemporada(temporada.id);
          alert.success("Temporada cerrada exitosamente");
        } catch (err) {
          alert.error(
            "Error al cerrar la temporada: " +
              (err.message || "Error desconocido"),
          );
          throw err;
        }
      },
      {
        title: "Cerrar Temporada",
        confirmText: "Cerrar",
        description:
          "Esta acción registrará la fecha de cierre real. ¿Deseas continuar?",
      },
    );
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setTemporadaSeleccionada(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (temporada) => {
    setFormulario({
      cultivo_id: temporada.cultivo_id || "",
      locacion: temporada.locacion || "",
      fecha_inicio: temporada.fecha_inicio || "",
      fecha_fin: temporada.fecha_fin || "",
    });
    setTemporadaSeleccionada(temporada);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      cultivo_id: "",
      locacion: "",
      fecha_inicio: "",
      fecha_fin: "",
    });
    setTemporadaSeleccionada(null);
  };

  const abrirConfiguracion = (temporada) => {
    // Navegar a la página de detalle/configuración
    navigate(
      `/${getCurrentEnterpriseSlug()}/administration/agricola/temporadas/${temporada.id}`,
    );
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "-";
    // Agregar 'Z' si la fecha no tiene información de zona horaria
    const fechaConZona =
      fecha.includes("T") && !fecha.includes("Z") && !fecha.includes("+")
        ? `${fecha}Z`
        : fecha;
    return new Date(fechaConZona).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const obtenerColorEstado = (estado) => {
    const colores = {
      abierta: "bg-green-100 text-green-700 border-green-200 dark:border-gray-700",
      cerrada: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700",
    };
    return colores[estado] || colores.abierta;
  };

  if (cargando) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-green-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Calendar"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>Temporadas</h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {temporadas?.length || 0} temporadas registradas
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Temporada
        </button>
      </div>

      {/* Lista de temporadas */}
      {temporadas && temporadas.length > 0 ? (
        <div className='grid grid-cols-1 gap-4'>
          {temporadas.map((temporada, index) => (
            <motion.div
              key={temporada.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-green-300 transition-all overflow-hidden group'
            >
              <div className='flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4'>
                {/* Header móvil: ID + Cultivo + Estado */}
                <div className='flex items-center gap-3 w-full sm:w-auto'>
                  {/* ID Badge */}
                  <div className='shrink-0'>
                    <div className='w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-700 group-hover:border-green-200 dark:border-gray-700 transition-colors'>
                      <span className='text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-green-600 transition-colors'>
                        #{temporada.id}
                      </span>
                    </div>
                  </div>

                  {/* Imagen del cultivo */}
                  <div className='shrink-0'>
                    <div className='w-12 h-12 sm:w-16 sm:h-16 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:scale-105 transition-transform'>
                      {temporada.cultivo?.imagen_url ? (
                        <img
                          src={temporada.cultivo.imagen_url}
                          alt={temporada.cultivo.nombre}
                          className='w-8 h-8 sm:w-10 sm:h-10 object-contain'
                          onError={(e) => {
                            e.target.parentElement.innerHTML =
                              '<svg class="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                          }}
                        />
                      ) : (
                        <Calendar className='w-6 h-6 sm:w-8 sm:h-8 text-white' />
                      )}
                    </div>
                  </div>

                  {/* Badges de estado (visible en móvil junto al header) */}
                  <div className='flex items-center gap-2 ml-auto sm:hidden'>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-lg border ${obtenerColorEstado(
                        temporada.estado,
                      )}`}
                    >
                      {temporada.estado === "abierta" ? "Abierta" : "Cerrada"}
                    </span>
                  </div>
                </div>

                {/* Información principal */}
                <div className='flex-1 min-w-0 w-full sm:w-auto'>
                  <div className='flex flex-wrap items-center gap-2 mb-1'>
                    <h3 className='text-base sm:text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors truncate'>
                      {temporada.nombre}
                    </h3>
                    <span className='px-2 py-0.5 sm:px-2.5 sm:py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-lg border border-green-200 dark:border-gray-700'>
                      {temporada.folio_temporada}
                    </span>
                    <span
                      className={`hidden sm:inline-block px-2.5 py-1 text-xs font-semibold rounded-lg border ${obtenerColorEstado(
                        temporada.estado,
                      )}`}
                    >
                      {temporada.estado === "abierta" ? "Abierta" : "Cerrada"}
                    </span>
                  </div>

                  <div className='flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400'>
                    <div className='flex items-center gap-1'>
                      <MapPin className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400' />
                      <span className='font-medium'>{temporada.locacion}</span>
                    </div>

                    <div className='flex items-center gap-1'>
                      <Calendar className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400' />
                      <span>
                        {formatearFecha(temporada.fecha_inicio)} -{" "}
                        {formatearFecha(temporada.fecha_fin)}
                      </span>
                      <span className='text-xs text-gray-500 dark:text-gray-400'>
                        (proyectado)
                      </span>
                    </div>

                    {temporada.año_inicio !== temporada.año_fin && (
                      <span className='px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded'>
                        {temporada.año_inicio}-{temporada.año_fin}
                      </span>
                    )}
                  </div>

                  {temporada.fecha_cierre_real && (
                    <p className='text-xs text-gray-700 dark:text-gray-300 mt-1 font-medium'>
                      Cerrada el: {formatearFecha(temporada.fecha_cierre_real)}
                    </p>
                  )}

                  {temporada.usuario && (
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Registrado por: {temporada.usuario.name}
                    </p>
                  )}
                </div>

                {/* Acciones */}
                <div className='flex items-center gap-1 sm:gap-2 mt-3 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700 w-full sm:w-auto justify-end sm:shrink-0'>
                  <button
                    onClick={() => abrirConfiguracion(temporada)}
                    className='flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-200 dark:border-gray-700 font-medium text-xs sm:text-sm'
                    title='Ver detalle y configurar temporada'
                  >
                    <Settings className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
                    <span className='sm:inline'>Configurar</span>
                  </button>
                  {temporada.estado === "abierta" && (
                    <button
                      onClick={() => manejarCerrar(temporada)}
                      className='flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors border border-transparent hover:border-orange-200 font-medium text-xs sm:text-sm'
                      title='Cerrar temporada'
                    >
                      <Lock className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
                      <span className='hidden sm:inline'>Cerrar</span>
                    </button>
                  )}
                  {temporada.estado === "cerrada" && (
                    <div className='flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 text-gray-500 dark:text-gray-400 text-xs sm:text-sm'>
                      <CheckCircle className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
                      <span className='hidden sm:inline'>Cerrada</span>
                    </div>
                  )}
                  <button
                    onClick={() => abrirModalEditar(temporada)}
                    className='flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-xs sm:text-sm'
                    disabled={temporada.estado === "cerrada"}
                  >
                    <Edit className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => manejarEliminar(temporada)}
                    className='flex items-center justify-center p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                  >
                    <Trash2 className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className='text-center py-20 bg-linear-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-dashed border-green-300'>
          <div className='inline-block p-6 bg-white dark:bg-gray-700 rounded-full shadow-lg mb-6'>
            <DynamicIcon
              name={submodule?.icon || "Calendar"}
              className='w-16 h-16 text-green-600'
            />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay temporadas registradas
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza agregando las temporadas de tus cultivos por locación y año
          </p>
          <button
            onClick={abrirModalCrear}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/30 transition-all hover:shadow-xl hover:shadow-green-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primera Temporada
          </button>
        </div>
      )}

      {/* Modal de formulario */}
      <TemporadaFormModal
        isOpen={mostrarModal}
        onClose={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        onSave={temporadaSeleccionada ? manejarActualizar : manejarCrear}
        temporada={temporadaSeleccionada}
        formulario={formulario}
        setFormulario={setFormulario}
        cultivos={cultivos}
        guardando={guardando}
      />
    </div>
  );
};

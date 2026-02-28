import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Calendar } from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { CicloAgricolaFormModal } from "../../../../../components/splendidfarms/administration/agricola/ciclos-agricolas/CicloAgricolaFormModal";
import { useCiclosAgricolas } from "../../../../../hooks/splendidfarms/administration/agricola/ciclos-agricolas/useCiclosAgricolas";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";

/**
 * Vista de Ciclos Agrícolas
 * Gestión de ciclos agrícolas por año
 */
const CicloAgricolaView = () => {
  const { ciclos, cargando, crearCiclo, actualizarCiclo, eliminarCiclo } =
    useCiclosAgricolas();
  const { cultivos } = useCultivos();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [cicloSeleccionado, setCicloSeleccionado] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    cultivo_id: "",
    periodo: "",
    año: new Date().getFullYear(),
    fecha_inicio: "",
    fecha_fin: "",
    estado: "planificado",
  });

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await crearCiclo(formulario);
      alert.success("Ciclo agrícola creado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear el ciclo: " + (err.message || "Error desconocido"),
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
      await actualizarCiclo(cicloSeleccionado.id, formulario);
      alert.success("Ciclo agrícola actualizado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar el ciclo: " + (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (ciclo) => {
    await confirmDelete(ciclo.nombre, async () => {
      try {
        await eliminarCiclo(ciclo.id);
        alert.success("Ciclo agrícola eliminado exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar el ciclo: " + (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setCicloSeleccionado(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (ciclo) => {
    setFormulario({
      cultivo_id: ciclo.cultivo_id || "",
      periodo: ciclo.periodo || "",
      año: ciclo.año || new Date().getFullYear(),
      fecha_inicio: ciclo.fecha_inicio || "",
      fecha_fin: ciclo.fecha_fin || "",
      estado: ciclo.estado || "planificado",
    });
    setCicloSeleccionado(ciclo);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      cultivo_id: "",
      periodo: "",
      año: new Date().getFullYear(),
      fecha_inicio: "",
      fecha_fin: "",
      estado: "planificado",
    });
    setCicloSeleccionado(null);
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
      planificado: "bg-blue-100 text-blue-700 border-blue-200 dark:border-gray-700",
      activo: "bg-green-100 text-green-700 border-green-200 dark:border-gray-700",
      finalizado: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700",
      cancelado: "bg-red-100 text-red-700 border-red-200 dark:border-gray-700",
    };
    return colores[estado] || colores.planificado;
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
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Ciclos Agrícolas
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {ciclos?.length || 0} ciclos registrados
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Ciclo
        </button>
      </div>

      {/* Lista de ciclos */}
      {ciclos && ciclos.length > 0 ? (
        <div className='space-y-3'>
          {ciclos.map((ciclo, index) => (
            <motion.div
              key={ciclo.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-green-300 transition-all overflow-hidden group'
            >
              <div className='flex items-center gap-4 p-4'>
                {/* ID Badge */}
                <div className='shrink-0'>
                  <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-700 group-hover:border-green-200 dark:border-gray-700 transition-colors'>
                    <span className='text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-green-600 transition-colors'>
                      #{ciclo.id}
                    </span>
                  </div>
                </div>

                {/* Icono del ciclo */}
                <div className='shrink-0'>
                  <div className='w-16 h-16 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:scale-105 transition-transform'>
                    {ciclo.cultivo?.imagen_url ? (
                      <img
                        src={ciclo.cultivo.imagen_url}
                        alt={ciclo.cultivo.nombre}
                        className='w-10 h-10 object-contain'
                        onError={(e) => {
                          e.target.parentElement.innerHTML =
                            '<svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                        }}
                      />
                    ) : (
                      <Calendar className='w-8 h-8 text-white' />
                    )}
                  </div>
                </div>

                {/* Información principal */}
                <div className='flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4'>
                  {/* Nombre y año */}
                  <div>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors truncate'>
                      {ciclo.nombre}
                    </h3>
                    <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
                      Año {ciclo.año}
                    </p>
                  </div>

                  {/* Cultivo */}
                  <div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>Cultivo</p>
                    <p className='text-sm font-medium text-gray-700 dark:text-gray-300 truncate'>
                      {ciclo.cultivo?.nombre || "Sin cultivo"}
                    </p>
                  </div>

                  {/* Fechas */}
                  <div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>Período</p>
                    <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                      {formatearFecha(ciclo.fecha_inicio)} -{" "}
                      {formatearFecha(ciclo.fecha_fin)}
                    </p>
                  </div>

                  {/* Estado */}
                  <div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>Estado</p>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${obtenerColorEstado(
                        ciclo.estado,
                      )}`}
                    >
                      {ciclo.estado.charAt(0).toUpperCase() +
                        ciclo.estado.slice(1)}
                    </span>
                  </div>

                  {/* Usuario */}
                  <div>
                    <p className='text-xs text-gray-500 dark:text-gray-400 mb-1'>Registrado por</p>
                    <p className='text-sm font-medium text-gray-700 dark:text-gray-300 truncate'>
                      {ciclo.usuario?.name || "Usuario"}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400'>
                      {formatearFecha(ciclo.created_at)}
                    </p>
                  </div>
                </div>

                {/* Acciones */}
                <div className='shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => abrirModalEditar(ciclo)}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-sm'
                  >
                    <Edit className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => manejarEliminar(ciclo)}
                    className='flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                  >
                    <Trash2 className='w-4 h-4' />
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
            No hay ciclos agrícolas registrados
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza creando tu primer ciclo agrícola para organizar tu
            producción
          </p>
          <button
            onClick={abrirModalCrear}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/30 transition-all hover:shadow-xl hover:shadow-green-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primer Ciclo
          </button>
        </div>
      )}

      {/* Modal de formulario */}
      <CicloAgricolaFormModal
        abierto={mostrarModal}
        alCerrar={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        alEnviar={cicloSeleccionado ? manejarActualizar : manejarCrear}
        formulario={formulario}
        setFormulario={setFormulario}
        cultivos={cultivos}
        editando={!!cicloSeleccionado}
        guardando={guardando}
      />
    </div>
  );
};

export default CicloAgricolaView;

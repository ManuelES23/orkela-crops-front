import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Sprout } from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { CultivoFormModal } from "../../../../../components/splendidfarms/administration/agricola/cultivos/CultivoFormModal";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";

/**
 * Vista de Cultivos
 * Gestión del catálogo de cultivos agrícolas
 */
const CultivoView = () => {
  const {
    cultivos,
    cargando,
    crearCultivo,
    actualizarCultivo,
    eliminarCultivo,
  } = useCultivos();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [cultivoSeleccionado, setCultivoSeleccionado] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    nombre: "",
    imagen_url: "",
    imagenFile: null,
  });

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await crearCultivo(formulario);
      alert.success("Cultivo creado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear el cultivo: " + (err.message || "Error desconocido"),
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
      await actualizarCultivo(cultivoSeleccionado.id, formulario);
      alert.success("Cultivo actualizado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar el cultivo: " +
          (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (cultivo) => {
    await confirmDelete(cultivo.nombre, async () => {
      try {
        await eliminarCultivo(cultivo.id);
        alert.success("Cultivo eliminado exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar el cultivo: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setCultivoSeleccionado(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (cultivo) => {
    setFormulario({
      nombre: cultivo.nombre || "",
      imagen_url: cultivo.imagen_url || "",
      imagenFile: null,
    });
    setCultivoSeleccionado(cultivo);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      nombre: "",
      imagen_url: "",
      imagenFile: null,
    });
    setCultivoSeleccionado(null);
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
              name={submodule?.icon || "Sprout"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Catálogo de Cultivos
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {cultivos?.length || 0} cultivos registrados
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Cultivo
        </button>
      </div>

      {/* Lista de cultivos */}
      {cultivos && cultivos.length > 0 ? (
        <div className='space-y-3'>
          {cultivos.map((cultivo, index) => (
            <motion.div
              key={cultivo.id}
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
                      #{cultivo.id}
                    </span>
                  </div>
                </div>

                {/* Icono del cultivo */}
                <div className='shrink-0'>
                  <div className='w-16 h-16 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:scale-105 transition-transform'>
                    {cultivo.imagen_url ? (
                      <img
                        src={cultivo.imagen_url}
                        alt={cultivo.nombre}
                        className='w-10 h-10 object-contain'
                        onError={(e) => {
                          e.target.parentElement.innerHTML =
                            '<svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                        }}
                      />
                    ) : (
                      <Sprout className='w-8 h-8 text-white' />
                    )}
                  </div>
                </div>

                {/* Nombre del cultivo */}
                <div className='flex-1 min-w-0'>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors truncate'>
                    {cultivo.nombre}
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400 mt-0.5'>
                    Cultivo agrícola
                  </p>
                </div>

                {/* Acciones */}
                <div className='shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => abrirModalEditar(cultivo)}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-sm'
                  >
                    <Edit className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => manejarEliminar(cultivo)}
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
              name={submodule?.icon || "Sprout"}
              className='w-16 h-16 text-green-600'
            />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay cultivos registrados
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza agregando los cultivos que manejas en tu operación agrícola
          </p>
          <button
            onClick={abrirModalCrear}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/30 transition-all hover:shadow-xl hover:shadow-green-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primer Cultivo
          </button>
        </div>
      )}

      {/* Modal de formulario */}
      <CultivoFormModal
        abierto={mostrarModal}
        alCerrar={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        alEnviar={cultivoSeleccionado ? manejarActualizar : manejarCrear}
        formulario={formulario}
        setFormulario={setFormulario}
        editando={!!cultivoSeleccionado}
        guardando={guardando}
      />
    </div>
  );
};

export default CultivoView;

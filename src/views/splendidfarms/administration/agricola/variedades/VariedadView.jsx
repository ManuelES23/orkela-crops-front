import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Sprout } from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useVariedades } from "../../../../../hooks/splendidfarms/administration/agricola/variedades/useVariedades";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { VariedadFormModal } from "../../../../../components/splendidfarms/administration/agricola/variedades/VariedadFormModal";

/**
 * Vista de Variedades de Cultivos
 * Gestión de variedades y subtipos por cultivo
 */
export const VariedadView = () => {
  const {
    variedades,
    cargando,
    cargarVariedades,
    crearVariedad,
    actualizarVariedad,
    eliminarVariedad,
  } = useVariedades();
  const { cultivos } = useCultivos();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [variedadSeleccionada, setVariedadSeleccionada] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    cultivo_id: "",
    nombre: "",
    descripcion: "",
  });

  useEffect(() => {
    cargarVariedades();
  }, [cargarVariedades]);

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await crearVariedad(formulario);
      alert.success("Variedad creada exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear la variedad: " + (err.message || "Error desconocido"),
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
      await actualizarVariedad(variedadSeleccionada.id, formulario);
      alert.success("Variedad actualizada exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar la variedad: " +
          (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (variedad) => {
    await confirmDelete(variedad.nombre, async () => {
      try {
        await eliminarVariedad(variedad.id);
        alert.success("Variedad eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la variedad: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setVariedadSeleccionada(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (variedad) => {
    setFormulario({
      cultivo_id: variedad.cultivo_id || "",
      nombre: variedad.nombre || "",
      descripcion: variedad.descripcion || "",
    });
    setVariedadSeleccionada(variedad);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      cultivo_id: "",
      nombre: "",
      descripcion: "",
    });
    setVariedadSeleccionada(null);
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
              name={submodule?.icon || "Leaf"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Variedades de Cultivos
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {variedades?.length || 0} variedades registradas
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Variedad
        </button>
      </div>

      {/* Lista de variedades */}
      {variedades && variedades.length > 0 ? (
        <div className='space-y-3'>
          {variedades.map((variedad, index) => (
            <motion.div
              key={variedad.id}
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
                      #{variedad.id}
                    </span>
                  </div>
                </div>

                {/* Icono del cultivo */}
                <div className='shrink-0'>
                  <div className='w-16 h-16 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:scale-105 transition-transform'>
                    {variedad.cultivo?.imagen_url ? (
                      <img
                        src={variedad.cultivo.imagen_url}
                        alt={variedad.cultivo.nombre}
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

                {/* Información principal */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-1 flex-wrap'>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors'>
                      {variedad.nombre}
                    </h3>
                  </div>

                  <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
                    <div className='flex items-center gap-1.5'>
                      <Sprout className='w-4 h-4 text-gray-400' />
                      <span className='font-medium'>
                        {variedad.cultivo?.nombre}
                      </span>
                    </div>

                    {variedad.descripcion && (
                      <span className='text-gray-500 dark:text-gray-400 truncate max-w-md'>
                        {variedad.descripcion}
                      </span>
                    )}
                  </div>

                  {variedad.usuario && (
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      Registrado por: {variedad.usuario.name}
                    </p>
                  )}
                </div>

                {/* Acciones */}
                <div className='shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => abrirModalEditar(variedad)}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-sm'
                  >
                    <Edit className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => manejarEliminar(variedad)}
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
              name={submodule?.icon || "Leaf"}
              className='w-16 h-16 text-green-600'
            />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay variedades registradas
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza agregando las variedades de tus cultivos con sus
            características específicas
          </p>
          <button
            onClick={abrirModalCrear}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/30 transition-all hover:shadow-xl hover:shadow-green-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primera Variedad
          </button>
        </div>
      )}

      {/* Modal de formulario */}
      <VariedadFormModal
        isOpen={mostrarModal}
        onClose={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        onSave={variedadSeleccionada ? manejarActualizar : manejarCrear}
        variedad={variedadSeleccionada}
        formulario={formulario}
        setFormulario={setFormulario}
        cultivos={cultivos}
        guardando={guardando}
      />
    </div>
  );
};

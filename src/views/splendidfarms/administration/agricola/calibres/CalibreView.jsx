import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Ruler, Sprout, Leaf } from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useCalibres } from "../../../../../hooks/splendidfarms/administration/agricola/calibres/useCalibres";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { useVariedades } from "../../../../../hooks/splendidfarms/administration/agricola/variedades/useVariedades";
import { CalibreFormModal } from "../../../../../components/splendidfarms/administration/agricola/calibres/CalibreFormModal";

export const CalibreView = () => {
  const {
    calibres,
    cargando,
    cargarCalibres,
    crearCalibre,
    actualizarCalibre,
    eliminarCalibre,
  } = useCalibres();
  const { cultivos, recargar: recargarCultivos } = useCultivos();
  const { variedades, cargarVariedades } = useVariedades();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [calibreSeleccionado, setCalibreSeleccionado] = useState(null);
  const [filtroCultivo, setFiltroCultivo] = useState("");
  const [filtroVariedad, setFiltroVariedad] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    cultivo_id: "",
    variedad_id: "",
    nombre: "",
    valor: "",
    descripcion: "",
    is_active: true,
    order: 0,
  });

  useEffect(() => {
    cargarCalibres();
    recargarCultivos();
    cargarVariedades();
  }, []);

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const datos = {
        ...formulario,
        variedad_id: formulario.variedad_id || null,
      };
      await crearCalibre(datos);
      alert.success("Calibre creado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear el calibre: " + (err.message || "Error desconocido"),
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
      const datos = {
        ...formulario,
        variedad_id: formulario.variedad_id || null,
      };
      await actualizarCalibre(calibreSeleccionado.id, datos);
      alert.success("Calibre actualizado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar el calibre: " +
          (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (calibre) => {
    await confirmDelete(calibre.nombre, async () => {
      try {
        await eliminarCalibre(calibre.id);
        alert.success("Calibre eliminado exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar el calibre: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setCalibreSeleccionado(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (calibre) => {
    setFormulario({
      cultivo_id: calibre.cultivo_id || "",
      variedad_id: calibre.variedad_id || "",
      nombre: calibre.nombre || "",
      valor: calibre.valor || "",
      descripcion: calibre.descripcion || "",
      is_active: calibre.is_active ?? true,
      order: calibre.order || 0,
    });
    setCalibreSeleccionado(calibre);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      cultivo_id: "",
      variedad_id: "",
      nombre: "",
      valor: "",
      descripcion: "",
      is_active: true,
      order: 0,
    });
    setCalibreSeleccionado(null);
  };

  const manejarFiltroCultivo = (e) => {
    const cultivoId = e.target.value;
    setFiltroCultivo(cultivoId);
    setFiltroVariedad("");
    cargarCalibres(cultivoId ? { cultivo_id: cultivoId } : {});
  };

  const manejarFiltroVariedad = (e) => {
    const variedadId = e.target.value;
    setFiltroVariedad(variedadId);
    const filtros = {};
    if (filtroCultivo) filtros.cultivo_id = filtroCultivo;
    if (variedadId) filtros.variedad_id = variedadId;
    cargarCalibres(filtros);
  };

  const variedadesFiltradas = filtroCultivo
    ? variedades?.filter((v) => v.cultivo_id === parseInt(filtroCultivo))
    : variedades;

  const calibresFiltrados = calibres;

  if (cargando && calibres.length === 0) {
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
              name={submodule?.icon || "Ruler"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Calibres
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {calibresFiltrados?.length || 0} calibres registrados
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Calibre
        </button>
      </div>

      {/* Filtros */}
      <div className='flex flex-col md:flex-row gap-4 mb-6'>
        <div className='flex-1'>
          <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
            Filtrar por Cultivo
          </label>
          <select
            value={filtroCultivo}
            onChange={manejarFiltroCultivo}
            className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
          >
            <option value=''>Todos los cultivos</option>
            {cultivos?.map((cultivo) => (
              <option key={cultivo.id} value={cultivo.id}>
                {cultivo.nombre}
              </option>
            ))}
          </select>
        </div>
        {filtroCultivo && (
          <div className='flex-1'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
              Filtrar por Variedad
            </label>
            <select
              value={filtroVariedad}
              onChange={manejarFiltroVariedad}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
            >
              <option value=''>Todas las variedades</option>
              {variedadesFiltradas?.map((variedad) => (
                <option key={variedad.id} value={variedad.id}>
                  {variedad.nombre}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Lista */}
      {calibresFiltrados && calibresFiltrados.length > 0 ? (
        <div className='space-y-3'>
          {calibresFiltrados.map((calibre, index) => (
            <motion.div
              key={calibre.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-green-300 transition-all overflow-hidden group'
            >
              <div className='flex items-center gap-4 p-4'>
                {/* ID Badge */}
                <div className='shrink-0'>
                  <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-700 group-hover:border-green-200 transition-colors'>
                    <span className='text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-green-600 transition-colors'>
                      #{calibre.id}
                    </span>
                  </div>
                </div>

                {/* Icono */}
                <div className='shrink-0'>
                  <div className='w-16 h-16 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:scale-105 transition-transform'>
                    <Ruler className='w-8 h-8 text-white' />
                  </div>
                </div>

                {/* Info */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-1 flex-wrap'>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors'>
                      {calibre.nombre}
                    </h3>
                    <span className='px-2.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-bold'>
                      {calibre.valor}
                    </span>
                    {!calibre.is_active && (
                      <span className='px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 rounded-full text-xs'>
                        Inactivo
                      </span>
                    )}
                  </div>

                  <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
                    <div className='flex items-center gap-1.5'>
                      <Sprout className='w-4 h-4 text-gray-400' />
                      <span className='font-medium'>
                        {calibre.cultivo?.nombre}
                      </span>
                    </div>
                    {calibre.variedad && (
                      <div className='flex items-center gap-1.5'>
                        <Leaf className='w-4 h-4 text-gray-400' />
                        <span>{calibre.variedad.nombre}</span>
                      </div>
                    )}
                    {calibre.descripcion && (
                      <span className='text-gray-500 dark:text-gray-400 truncate max-w-md'>
                        {calibre.descripcion}
                      </span>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                <div className='shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => abrirModalEditar(calibre)}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-sm'
                  >
                    <Edit className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => manejarEliminar(calibre)}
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
              name={submodule?.icon || "Ruler"}
              className='w-16 h-16 text-green-600'
            />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay calibres registrados
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza agregando los calibres (clasificaciones de tamaño) para tus
            cultivos y variedades
          </p>
          <button
            onClick={abrirModalCrear}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/30 transition-all hover:shadow-xl hover:shadow-green-600/40 font-semibold'
          >
            <Plus className='w-5 h-5' />
            Crear Primer Calibre
          </button>
        </div>
      )}

      {/* Modal */}
      <CalibreFormModal
        isOpen={mostrarModal}
        onClose={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        onSave={calibreSeleccionado ? manejarActualizar : manejarCrear}
        calibre={calibreSeleccionado}
        formulario={formulario}
        setFormulario={setFormulario}
        cultivos={cultivos}
        variedades={variedades}
        guardando={guardando}
      />
    </div>
  );
};

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, MapPin } from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { ZonaCultivoFormModal } from "../../../../../components/splendidfarms/administration/agricola/zonas-cultivo/ZonaCultivoFormModal";
import { useZonasCultivo } from "../../../../../hooks/splendidfarms/administration/agricola/zonas-cultivo/useZonasCultivo";

/**
 * Vista de Zonas de Cultivo
 * Gestión del catálogo de zonas de cultivo por productor
 */
const ZonaCultivoView = () => {
  const { zonas, cargando, crearZona, actualizarZona, eliminarZona } =
    useZonasCultivo();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [zonaSeleccionada, setZonaSeleccionada] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    nombre: "",
    ubicacion: "",
    descripcion: "",
    is_active: true,
  });

  const zonasFiltradas = zonas.filter((z) => {
    const termino = busqueda.toLowerCase();
    return (
      z.nombre?.toLowerCase().includes(termino) ||
      z.ubicacion?.toLowerCase().includes(termino)
    );
  });

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await crearZona(formulario);
      alert.success("Zona de cultivo creada exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear la zona: " + (err.message || "Error desconocido"),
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
      await actualizarZona(zonaSeleccionada.id, formulario);
      alert.success("Zona de cultivo actualizada exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar la zona: " + (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (zona) => {
    await confirmDelete(zona.nombre, async () => {
      try {
        await eliminarZona(zona.id);
        alert.success("Zona de cultivo eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la zona: " + (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setZonaSeleccionada(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (zona) => {
    setFormulario({
      nombre: zona.nombre || "",
      ubicacion: zona.ubicacion || "",
      descripcion: zona.descripcion || "",
      is_active: zona.is_active ?? true,
    });
    setZonaSeleccionada(zona);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      nombre: "",
      ubicacion: "",
      descripcion: "",
      is_active: true,
    });
    setZonaSeleccionada(null);
  };

  if (cargando) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "MapPin"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Zonas de Cultivo
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {zonas?.length || 0} zonas registradas
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:shadow-xl hover:shadow-emerald-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nueva Zona
        </button>
      </div>

      {/* Filtros */}
      <div className='mb-6'>
        <input
          type='text'
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder='Buscar por nombre o ubicación...'
          className='w-full md:w-96 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent'
        />
      </div>

      {/* Lista de zonas */}
      {zonasFiltradas && zonasFiltradas.length > 0 ? (
        <div className='space-y-3'>
          {zonasFiltradas.map((zona, index) => (
            <motion.div
              key={zona.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-emerald-200 dark:border-gray-700 hover:shadow-lg hover:shadow-emerald-500/5 transition-all ${
                !zona.is_active ? "opacity-60" : ""
              }`}
            >
              <div className='flex items-center gap-4'>
                <div className='w-12 h-12 rounded-xl bg-linear-to-br from-emerald-100 to-emerald-200 flex items-center justify-center'>
                  <MapPin className='w-6 h-6 text-emerald-600' />
                </div>
                <div>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-semibold text-gray-900 dark:text-white'>
                      {zona.nombre}
                    </h3>
                    {!zona.is_active && (
                      <span className='px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full'>
                        Inactiva
                      </span>
                    )}
                  </div>
                  <div className='flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400'>
                    {zona.ubicacion && (
                      <span className='flex items-center gap-1'>
                        <MapPin className='w-3 h-3' />
                        {zona.ubicacion}
                      </span>
                    )}
                    {zona.lotes?.length > 0 && (
                      <span className='text-emerald-600'>
                        {zona.lotes.length} lotes
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className='flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity'>
                <button
                  onClick={() => abrirModalEditar(zona)}
                  className='p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-5 h-5' />
                </button>
                <button
                  onClick={() => manejarEliminar(zona)}
                  className='p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                  title='Eliminar'
                >
                  <Trash2 className='w-5 h-5' />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className='text-center py-16'>
          <div className='w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
            <MapPin className='w-10 h-10 text-gray-400' />
          </div>
          <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            {busqueda ? "Sin resultados" : "No hay zonas"}
          </h3>
          <p className='text-gray-500 dark:text-gray-400 mb-6'>
            {busqueda
              ? "No se encontraron zonas que coincidan con tu búsqueda"
              : "Comienza agregando tu primera zona de cultivo"}
          </p>
          {!busqueda && (
            <button
              onClick={abrirModalCrear}
              className='inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors'
            >
              <Plus className='w-5 h-5' />
              Agregar Zona
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      <ZonaCultivoFormModal
        abierto={mostrarModal}
        alCerrar={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        alEnviar={zonaSeleccionada ? manejarActualizar : manejarCrear}
        formulario={formulario}
        setFormulario={setFormulario}
        editando={!!zonaSeleccionada}
        guardando={guardando}
      />
    </div>
  );
};

export default ZonaCultivoView;

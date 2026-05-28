import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Building2,
  Users,
  Leaf,
} from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { ProductorFormModal } from "../../../../../components/splendidfarms/administration/agricola/productores/ProductorFormModal";
import { useProductores } from "../../../../../hooks/splendidfarms/administration/agricola/productores/useProductores";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";

/**
 * Vista de Productores
 * Gestión del catálogo de productores agrícolas
 */
const ProductorView = () => {
  const {
    productores,
    cargando,
    crearProductor,
    actualizarProductor,
    eliminarProductor,
    sincronizarCultivos,
    sincronizarTemporadas,
  } = useProductores();
  const { cultivos: cultivosDisponibles } = useCultivos();
  const { temporadas: temporadasDisponibles } = useTemporadas();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [productorSeleccionado, setProductorSeleccionado] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [formulario, setFormulario] = useState({
    tipo: "externo",
    nombre: "",
    apellido: "",
    telefono: "",
    email: "",
    direccion: "",
    rfc: "",
    notas: "",
    maquila: false,
    is_active: true,
    cultivoIds: [],
    temporadaIds: [],
  });

  const productoresFiltrados = productores.filter((p) => {
    const termino = busqueda.toLowerCase();
    const coincideBusqueda =
      p.nombre?.toLowerCase().includes(termino) ||
      p.apellido?.toLowerCase().includes(termino) ||
      p.telefono?.toLowerCase().includes(termino) ||
      p.email?.toLowerCase().includes(termino) ||
      p.rfc?.toLowerCase().includes(termino);

    const coincideTipo = !filtroTipo || p.tipo === filtroTipo;

    return coincideBusqueda && coincideTipo;
  });

  // Contadores por tipo
  const internos = productores.filter((p) => p.tipo === "interno").length;
  const externos = productores.filter((p) => p.tipo === "externo").length;

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const { cultivoIds, temporadaIds, ...datosProductor } = formulario;
      const nuevoProductor = await crearProductor(datosProductor);

      // Si hay cultivos seleccionados, sincronizarlos
      if (cultivoIds && cultivoIds.length > 0) {
        await sincronizarCultivos(nuevoProductor.id, cultivoIds);
      }

      if (temporadaIds && temporadaIds.length > 0) {
        await sincronizarTemporadas(nuevoProductor.id, temporadaIds);
      }

      alert.success("Productor creado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear el productor: " + (err.message || "Error desconocido"),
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
      const { cultivoIds, temporadaIds, ...datosProductor } = formulario;
      await actualizarProductor(productorSeleccionado.id, datosProductor);

      // Sincronizar cultivos (incluso si es array vacío, para quitar todos)
      await sincronizarCultivos(productorSeleccionado.id, cultivoIds || []);
      await sincronizarTemporadas(productorSeleccionado.id, temporadaIds || []);

      alert.success("Productor actualizado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar el productor: " +
          (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (productor) => {
    const nombreCompleto = `${productor.nombre} ${
      productor.apellido || ""
    }`.trim();
    await confirmDelete(nombreCompleto, async () => {
      try {
        await eliminarProductor(productor.id);
        alert.success("Productor eliminado exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar el productor: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setProductorSeleccionado(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (productor) => {
    // Obtener IDs de cultivos del productor
    const cultivoIds = productor.cultivos
      ? productor.cultivos.map((c) => c.id)
      : [];
    const temporadaIds = productor.temporadas
      ? productor.temporadas.map((temporada) => temporada.id)
      : [];

    setFormulario({
      tipo: productor.tipo || "externo",
      nombre: productor.nombre || "",
      apellido: productor.apellido || "",
      telefono: productor.telefono || "",
      email: productor.email || "",
      direccion: productor.direccion || "",
      rfc: productor.rfc || "",
      notas: productor.notas || "",
      maquila: productor.maquila ?? false,
      is_active: productor.is_active ?? true,
      cultivoIds,
      temporadaIds,
    });
    setProductorSeleccionado(productor);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      tipo: "externo",
      nombre: "",
      apellido: "",
      telefono: "",
      email: "",
      direccion: "",
      rfc: "",
      notas: "",
      maquila: false,
      is_active: true,
      cultivoIds: [],
      temporadaIds: [],
    });
    setProductorSeleccionado(null);
  };

  if (cargando) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "User"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Catálogo de Productores
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {productores?.length || 0} productores ({internos} propios,{" "}
              {externos} externos)
            </p>
          </div>
        </div>

        <button
          onClick={abrirModalCrear}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Productor
        </button>
      </div>

      {/* Búsqueda y Filtros */}
      <div className='flex flex-col md:flex-row gap-4 mb-6'>
        <input
          type='text'
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder='Buscar por nombre, teléfono, email o RFC...'
          className='flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent'
        />
        <div className='flex gap-2'>
          <button
            onClick={() => setFiltroTipo("")}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              filtroTipo === ""
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFiltroTipo("interno")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
              filtroTipo === "interno"
                ? "bg-emerald-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
            }`}
          >
            <Building2 className='w-4 h-4' />
            Propios ({internos})
          </button>
          <button
            onClick={() => setFiltroTipo("externo")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
              filtroTipo === "externo"
                ? "bg-amber-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
            }`}
          >
            <Users className='w-4 h-4' />
            Externos ({externos})
          </button>
        </div>
      </div>

      {/* Lista de productores */}
      {productoresFiltrados && productoresFiltrados.length > 0 ? (
        <div className='space-y-3'>
          {productoresFiltrados.map((productor, index) => (
            <motion.div
              key={productor.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5 transition-all ${
                !productor.is_active ? "opacity-60" : ""
              }`}
            >
              <div className='flex items-center gap-4'>
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    productor.tipo === "interno"
                      ? "bg-linear-to-br from-emerald-100 to-emerald-200"
                      : "bg-linear-to-br from-blue-100 to-blue-200"
                  }`}
                >
                  {productor.tipo === "interno" ? (
                    <Building2 className='w-6 h-6 text-emerald-600' />
                  ) : (
                    <User className='w-6 h-6 text-blue-600' />
                  )}
                </div>
                <div>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-semibold text-gray-900 dark:text-white'>
                      {productor.nombre} {productor.apellido}
                    </h3>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                        productor.tipo === "interno"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {productor.tipo === "interno" ? "Propio" : "Externo"}
                    </span>
                    {productor.maquila && (
                      <span className='px-2 py-0.5 text-xs rounded-full font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'>
                        Maquila
                      </span>
                    )}
                    {!productor.is_active && (
                      <span className='px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full'>
                        Inactivo
                      </span>
                    )}
                  </div>
                  <div className='flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400'>
                    {productor.telefono && (
                      <span className='flex items-center gap-1'>
                        <Phone className='w-3 h-3' />
                        {productor.telefono}
                      </span>
                    )}
                    {productor.email && (
                      <span className='flex items-center gap-1'>
                        <Mail className='w-3 h-3' />
                        {productor.email}
                      </span>
                    )}
                    {productor.rfc && (
                      <span className='flex items-center gap-1'>
                        <FileText className='w-3 h-3' />
                        {productor.rfc}
                      </span>
                    )}
                    {productor.direccion && (
                      <span className='flex items-center gap-1'>
                        <MapPin className='w-3 h-3' />
                        {productor.direccion}
                      </span>
                    )}
                  </div>
                  {/* Cultivos asignados */}
                  {productor.cultivos && productor.cultivos.length > 0 && (
                    <div className='flex flex-wrap items-center gap-1.5 mt-2'>
                      <Leaf className='w-3 h-3 text-emerald-500' />
                      {productor.cultivos.map((cultivo) => (
                        <span
                          key={cultivo.id}
                          className='px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 dark:border-gray-700'
                        >
                          {cultivo.nombre}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className='flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity'>
                <button
                  onClick={() => abrirModalEditar(productor)}
                  className='p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-5 h-5' />
                </button>
                <button
                  onClick={() => manejarEliminar(productor)}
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
            <User className='w-10 h-10 text-gray-400' />
          </div>
          <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            {busqueda ? "Sin resultados" : "No hay productores"}
          </h3>
          <p className='text-gray-500 dark:text-gray-400 mb-6'>
            {busqueda
              ? "No se encontraron productores que coincidan con tu búsqueda"
              : "Comienza agregando tu primer productor"}
          </p>
          {!busqueda && (
            <button
              onClick={abrirModalCrear}
              className='inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors'
            >
              <Plus className='w-5 h-5' />
              Agregar Productor
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      <ProductorFormModal
        abierto={mostrarModal}
        alCerrar={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        alEnviar={productorSeleccionado ? manejarActualizar : manejarCrear}
        formulario={formulario}
        setFormulario={setFormulario}
        editando={!!productorSeleccionado}
        cultivosDisponibles={cultivosDisponibles}
        temporadasDisponibles={temporadasDisponibles}
        guardando={guardando}
      />
    </div>
  );
};

export default ProductorView;

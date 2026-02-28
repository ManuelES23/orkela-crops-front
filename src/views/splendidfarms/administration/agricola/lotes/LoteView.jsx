import React, { useState, lazy, Suspense } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Grid3X3,
  Ruler,
  Droplets,
  Mountain,
  User,
  Map,
  List,
  Loader2,
  MapPin,
  MapPinned,
} from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { LoteFormModal } from "../../../../../components/splendidfarms/administration/agricola/lotes/LoteFormModal";
import { useLotes } from "../../../../../hooks/splendidfarms/administration/agricola/lotes/useLotes";
import { useProductores } from "../../../../../hooks/splendidfarms/administration/agricola/productores/useProductores";
import { useZonasCultivo } from "../../../../../hooks/splendidfarms/administration/agricola/zonas-cultivo/useZonasCultivo";

// Lazy load del mapa para mejor rendimiento
const LotesMapView = lazy(() =>
  import("../../../../../components/splendidfarms/administration/agricola/lotes/LotesMapView").then(
    (m) => ({
      default: m.LotesMapView,
    }),
  ),
);

/**
 * Vista de Lotes
 * Gestión del catálogo de lotes por productor
 */
const LoteView = () => {
  const { lotes, cargando, crearLote, actualizarLote, eliminarLote } =
    useLotes();
  const { productores } = useProductores();
  const { zonas: zonasCultivo } = useZonasCultivo();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [loteSeleccionado, setLoteSeleccionado] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroProductor, setFiltroProductor] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [vistaActiva, setVistaActiva] = useState("lista"); // "lista" | "mapa"
  const [formulario, setFormulario] = useState({
    productor_id: "",
    zona_cultivo_id: "",
    nombre: "",
    codigo: "",
    superficie: "",
    coordenadas: [],
    centro_lat: null,
    centro_lng: null,
    superficie_calculada: null,
    tipo_suelo: "",
    sistema_riego: "",
    descripcion: "",
    is_active: true,
  });

  const lotesFiltrados = lotes.filter((l) => {
    const termino = busqueda.toLowerCase();
    const nombreProductor = l.productor
      ? `${l.productor.nombre} ${l.productor.apellido || ""}`.toLowerCase()
      : "";
    const coincideBusqueda =
      l.nombre?.toLowerCase().includes(termino) ||
      l.codigo?.toLowerCase().includes(termino) ||
      nombreProductor.includes(termino) ||
      String(l.numero_lote || "").includes(termino);

    const coincideProductor =
      !filtroProductor || l.productor_id == filtroProductor;

    return coincideBusqueda && coincideProductor;
  });

  const manejarCrear = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await crearLote(formulario);
      alert.success("Lote creado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al crear el lote: " + (err.message || "Error desconocido"),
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
      await actualizarLote(loteSeleccionado.id, formulario);
      alert.success("Lote actualizado exitosamente");
      setMostrarModal(false);
      reiniciarFormulario();
    } catch (err) {
      alert.error(
        "Error al actualizar el lote: " + (err.message || "Error desconocido"),
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (lote) => {
    await confirmDelete(lote.nombre, async () => {
      try {
        await eliminarLote(lote.id);
        alert.success("Lote eliminado exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar el lote: " + (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const abrirModalCrear = () => {
    reiniciarFormulario();
    setLoteSeleccionado(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (lote) => {
    setFormulario({
      productor_id: lote.productor_id || "",
      zona_cultivo_id: lote.zona_cultivo_id || "",
      nombre: lote.nombre || "",
      codigo: lote.codigo || "",
      superficie: lote.superficie || "",
      coordenadas: lote.coordenadas || [],
      centro_lat: lote.centro_lat || null,
      centro_lng: lote.centro_lng || null,
      superficie_calculada: lote.superficie_calculada || null,
      tipo_suelo: lote.tipo_suelo || "",
      sistema_riego: lote.sistema_riego || "",
      descripcion: lote.descripcion || "",
      is_active: lote.is_active ?? true,
    });
    setLoteSeleccionado(lote);
    setMostrarModal(true);
  };

  const reiniciarFormulario = () => {
    setFormulario({
      productor_id: "",
      zona_cultivo_id: "",
      nombre: "",
      codigo: "",
      superficie: "",
      coordenadas: [],
      centro_lat: null,
      centro_lng: null,
      superficie_calculada: null,
      tipo_suelo: "",
      sistema_riego: "",
      descripcion: "",
      is_active: true,
    });
    setLoteSeleccionado(null);
  };

  // Handler para click en lote desde el mapa
  const handleLoteClickMapa = (lote) => {
    abrirModalEditar(lote);
  };

  // Contar lotes con ubicación
  const lotesConUbicacion = lotes.filter(
    (l) => l.coordenadas && l.coordenadas.length >= 3,
  ).length;

  if (cargando) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Grid3X3"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              Catálogo de Lotes
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {lotes?.length || 0} lotes registrados
              {lotesConUbicacion > 0 && (
                <span className='ml-2 text-green-600'>
                  · {lotesConUbicacion} con ubicación
                </span>
              )}
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          {/* Toggle Vista */}
          <div className='flex items-center bg-gray-100 dark:bg-gray-700 rounded-xl p-1'>
            <button
              onClick={() => setVistaActiva("lista")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                vistaActiva === "lista"
                  ? "bg-white dark:bg-gray-700 text-amber-700 dark:text-amber-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white"
              }`}
            >
              <List className='w-4 h-4' />
              <span className='text-sm font-medium'>Lista</span>
            </button>
            <button
              onClick={() => setVistaActiva("mapa")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                vistaActiva === "mapa"
                  ? "bg-white dark:bg-gray-700 text-green-700 dark:text-green-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white"
              }`}
            >
              <Map className='w-4 h-4' />
              <span className='text-sm font-medium'>Mapa</span>
            </button>
          </div>

          <button
            onClick={abrirModalCrear}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl shadow-lg shadow-amber-600/20 transition-all hover:shadow-xl hover:shadow-amber-600/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Lote
          </button>
        </div>
      </div>

      {/* Filtros - solo en vista lista */}
      {vistaActiva === "lista" && (
        <div className='flex flex-col md:flex-row gap-4 mb-6'>
          <input
            type='text'
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder='Buscar por nombre, código, número o productor...'
            className='flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent'
          />
          <select
            value={filtroProductor}
            onChange={(e) => setFiltroProductor(e.target.value)}
            className='px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent'
          >
            <option value=''>Todos los productores</option>
            {productores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido || ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Vista de Mapa */}
      {vistaActiva === "mapa" && (
        <Suspense
          fallback={
            <div className='h-[500px] bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center'>
              <Loader2 className='w-8 h-8 text-gray-400 animate-spin' />
            </div>
          }
        >
          <LotesMapView
            lotes={lotes}
            onLoteClick={handleLoteClickMapa}
            selectedLoteId={loteSeleccionado?.id}
          />
        </Suspense>
      )}

      {/* Lista de lotes */}
      {vistaActiva === "lista" &&
      lotesFiltrados &&
      lotesFiltrados.length > 0 ? (
        <div className='space-y-3'>
          {lotesFiltrados.map((lote, index) => (
            <motion.div
              key={lote.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`group flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-amber-200 dark:border-gray-700 hover:shadow-lg hover:shadow-amber-500/5 transition-all ${
                !lote.is_active ? "opacity-60" : ""
              }`}
            >
              <div className='flex items-center gap-4'>
                <div className='w-12 h-12 rounded-xl bg-linear-to-br from-amber-100 to-amber-200 flex items-center justify-center'>
                  <Grid3X3 className='w-6 h-6 text-amber-600' />
                </div>
                <div>
                  <div className='flex items-center gap-2'>
                    <span className='px-2 py-0.5 text-xs bg-amber-600 text-white rounded-full font-mono font-bold'>
                      #{lote.numero_lote || "—"}
                    </span>
                    <h3 className='font-semibold text-gray-900 dark:text-white'>
                      {lote.nombre}
                    </h3>
                    {lote.codigo && (
                      <span className='px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-full font-mono'>
                        {lote.codigo}
                      </span>
                    )}
                    {lote.coordenadas && lote.coordenadas.length >= 3 && (
                      <span className='flex items-center gap-1 px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full'>
                        <MapPin className='w-3 h-3' />
                        Ubicación
                      </span>
                    )}
                    {!lote.is_active && (
                      <span className='px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full'>
                        Inactivo
                      </span>
                    )}
                  </div>
                  <div className='flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400'>
                    {lote.productor && (
                      <span className='flex items-center gap-1'>
                        <User className='w-3 h-3' />
                        {lote.productor?.nombre}{" "}
                        {lote.productor?.apellido || ""}
                      </span>
                    )}
                    {lote.superficie_efectiva ? (
                      <span
                        className='flex items-center gap-1'
                        title={
                          lote.fuente_superficie === "mapa"
                            ? "Calculada del mapa"
                            : "Ingresada manualmente"
                        }
                      >
                        <Ruler className='w-3 h-3' />
                        {Number(lote.superficie_efectiva).toFixed(2)} ha
                        {lote.fuente_superficie === "mapa" && (
                          <MapPin className='w-3 h-3 text-green-500' />
                        )}
                      </span>
                    ) : (
                      <span className='flex items-center gap-1 text-gray-400 italic'>
                        <Ruler className='w-3 h-3' />
                        Sin superficie
                      </span>
                    )}
                    {lote.tipo_suelo && (
                      <span className='flex items-center gap-1'>
                        <Mountain className='w-3 h-3' />
                        {lote.tipo_suelo}
                      </span>
                    )}
                    {lote.sistema_riego && (
                      <span className='flex items-center gap-1'>
                        <Droplets className='w-3 h-3' />
                        {lote.sistema_riego}
                      </span>
                    )}
                    {lote.zona_cultivo && (
                      <span className='flex items-center gap-1'>
                        <MapPinned className='w-3 h-3' />
                        {lote.zona_cultivo.nombre}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className='flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity'>
                <button
                  onClick={() => abrirModalEditar(lote)}
                  className='p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-5 h-5' />
                </button>
                <button
                  onClick={() => manejarEliminar(lote)}
                  className='p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                  title='Eliminar'
                >
                  <Trash2 className='w-5 h-5' />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : vistaActiva === "lista" ? (
        <div className='text-center py-16'>
          <div className='w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
            <Grid3X3 className='w-10 h-10 text-gray-400' />
          </div>
          <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            {busqueda || filtroProductor ? "Sin resultados" : "No hay lotes"}
          </h3>
          <p className='text-gray-500 dark:text-gray-400 mb-6'>
            {busqueda || filtroProductor
              ? "No se encontraron lotes que coincidan con tu búsqueda"
              : "Comienza agregando tu primer lote"}
          </p>
          {!busqueda && !filtroProductor && (
            <button
              onClick={abrirModalCrear}
              className='inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors'
            >
              <Plus className='w-5 h-5' />
              Agregar Lote
            </button>
          )}
        </div>
      ) : null}

      {/* Modal */}
      <LoteFormModal
        abierto={mostrarModal}
        alCerrar={() => {
          setMostrarModal(false);
          reiniciarFormulario();
        }}
        alEnviar={loteSeleccionado ? manejarActualizar : manejarCrear}
        formulario={formulario}
        setFormulario={setFormulario}
        productores={productores}
        zonasCultivo={zonasCultivo}
        editando={!!loteSeleccionado}
        guardando={guardando}
        numeroLote={loteSeleccionado?.numero_lote}
      />
    </div>
  );
};

export default LoteView;

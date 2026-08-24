import React, { useEffect, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Handshake,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Calendar,
  Search,
  X,
  Eye,
  Package,
} from "lucide-react";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useConveniosCompra } from "../../../../../hooks/splendidfarms/administration/agricola/convenios-compra/useConveniosCompra";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { useVariedades } from "../../../../../hooks/splendidfarms/administration/agricola/variedades/useVariedades";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { ConvenioFormModal } from "./ConvenioFormModal";

const STATUS_COLORS = {
  borrador: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  activo:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  suspendido:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  finalizado: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

const MODALIDAD_LABELS = {
  compra_directa: "Compra Directa",
  consignacion: "Consignación",
};

export const ConveniosCompraView = () => {
  const {
    convenios,
    cargando,
    cargarConvenios,
    crearConvenio,
    actualizarConvenio,
    eliminarConvenio,
    agregarPrecio,
    actualizarPrecio,
    eliminarPrecio,
  } = useConveniosCompra();
  const { cultivos, recargar: recargarCultivos } = useCultivos();
  const { variedades, cargarVariedades } = useVariedades();
  const { temporadas, cargarTemporadas } = useTemporadas();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [convenioSeleccionado, setConvenioSeleccionado] = useState(null);
  const [expandido, setExpandido] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroModalidad, setFiltroModalidad] = useState("");
  const [filtroTemporada, setFiltroTemporada] = useState("");
  const [tiposCargaCatalogo, setTiposCargaCatalogo] = useState([]);

  const cargarTiposCarga = useCallback(async (cultivoId) => {
    if (!cultivoId) return;
    try {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const resp = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/inventario/catalogos/tipos-carga?cultivo_id=${cultivoId}&is_active=true`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );
      const json = await resp.json();
      setTiposCargaCatalogo(json.data || []);
    } catch {
      setTiposCargaCatalogo([]);
    }
  }, []);

  useEffect(() => {
    cargarConvenios();
    recargarCultivos();
    cargarVariedades();
    cargarTemporadas();
  }, []);

  // Filtrar convenios
  const conveniosFiltrados = useMemo(() => {
    return convenios.filter((c) => {
      if (filtroStatus && c.status !== filtroStatus) return false;
      if (filtroModalidad && c.modalidad !== filtroModalidad) return false;
      if (filtroTemporada && String(c.temporada_id) !== filtroTemporada)
        return false;
      if (busqueda) {
        const term = busqueda.toLowerCase();
        const prodNombre =
          `${c.productor?.nombre || ""} ${c.productor?.apellido || ""}`.toLowerCase();
        const cultivoNombre = (c.cultivo?.nombre || "").toLowerCase();
        const folio = (c.folio_convenio || "").toLowerCase();
        return (
          prodNombre.includes(term) ||
          cultivoNombre.includes(term) ||
          folio.includes(term)
        );
      }
      return true;
    });
  }, [convenios, filtroStatus, filtroModalidad, filtroTemporada, busqueda]);

  const handleCrear = () => {
    setConvenioSeleccionado(null);
    setMostrarModal(true);
  };

  const handleEditar = (convenio) => {
    setConvenioSeleccionado(convenio);
    setMostrarModal(true);
  };

  const handleEliminar = async (convenio) => {
    await confirmDelete(convenio.folio_convenio, async () => {
      try {
        await eliminarConvenio(convenio.id);
        alert.success("Convenio eliminado exitosamente");
        if (expandido === convenio.id) setExpandido(null);
      } catch (err) {
        alert.error(err.message || "Error al eliminar convenio");
      }
    });
  };

  const handleGuardar = async (datos) => {
    try {
      if (convenioSeleccionado) {
        await actualizarConvenio(convenioSeleccionado.id, datos);
        alert.success("Convenio actualizado exitosamente");
      } else {
        await crearConvenio(datos);
        alert.success("Convenio creado exitosamente");
      }
      setMostrarModal(false);
      setConvenioSeleccionado(null);
    } catch (err) {
      alert.error(err.message || "Error al guardar convenio");
      throw err;
    }
  };

  // ─── Precios inline ────────────────────────────

  const [mostrarPrecioForm, setMostrarPrecioForm] = useState(null);
  const [precioForm, setPrecioForm] = useState({});
  const [precioEditId, setPrecioEditId] = useState(null);

  const iniciarNuevoPrecio = (convenioId) => {
    const conv = convenios.find((c) => c.id === convenioId);
    if (conv?.cultivo_id) cargarTiposCarga(conv.cultivo_id);
    setPrecioEditId(null);
    setPrecioForm({
      tipo_carga_id: "",
      precio_unitario: "",
      precio_caja_empacada: "",
      porcentaje_productor: "",
      vigencia_inicio: new Date().toISOString().split("T")[0],
      vigencia_fin: "",
      notas: "",
    });
    setMostrarPrecioForm(convenioId);
  };

  const iniciarEditarPrecio = (convenioId, precio) => {
    const conv = convenios.find((c) => c.id === convenioId);
    if (conv?.cultivo_id) cargarTiposCarga(conv.cultivo_id);
    setPrecioEditId(precio.id);
    setPrecioForm({
      tipo_carga_id: precio.tipo_carga_id || "",
      precio_unitario: precio.precio_unitario || "",
      precio_caja_empacada: precio.precio_caja_empacada || "",
      porcentaje_productor: precio.porcentaje_productor || "",
      vigencia_inicio: precio.vigencia_inicio?.split("T")[0] || "",
      vigencia_fin: precio.vigencia_fin?.split("T")[0] || "",
      is_active: precio.is_active !== false,
      notas: precio.notas || "",
    });
    setMostrarPrecioForm(convenioId);
  };

  const handleGuardarPrecio = async (convenioId) => {
    try {
      const datos = {
        ...precioForm,
        tipo_carga_id: precioForm.tipo_carga_id || null,
        precio_unitario: precioForm.precio_unitario || null,
        precio_caja_empacada: precioForm.precio_caja_empacada || null,
        porcentaje_productor: precioForm.porcentaje_productor || null,
        vigencia_fin: precioForm.vigencia_fin || null,
      };
      if (precioEditId) {
        await actualizarPrecio(convenioId, precioEditId, datos);
        alert.success("Precio actualizado");
      } else {
        await agregarPrecio(convenioId, datos);
        alert.success("Precio agregado");
      }
      setMostrarPrecioForm(null);
      setPrecioEditId(null);
      cargarConvenios();
    } catch (err) {
      alert.error(err.message || "Error al guardar precio");
    }
  };

  const handleEliminarPrecio = async (convenioId, precioId) => {
    await confirmDelete("este precio", async () => {
      try {
        await eliminarPrecio(convenioId, precioId);
        alert.success("Precio eliminado");
        cargarConvenios();
      } catch (err) {
        alert.error(err.message || "Error al eliminar precio");
      }
    });
  };

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Handshake className='h-7 w-7 text-emerald-600' />
              Convenios de Compra
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
              Gestión de convenios con productores por cultivo y variedad
            </p>
          </div>
          <button
            onClick={handleCrear}
            className='flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors'
          >
            <Plus className='h-4 w-4' />
            Nuevo Convenio
          </button>
        </div>

        {/* Filtros */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3'>
          <div className='relative lg:col-span-2'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
            <input
              type='text'
              placeholder='Buscar por folio, productor o cultivo...'
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            />
            {busqueda && (
              <button
                onClick={() => setBusqueda("")}
                className='absolute right-3 top-1/2 -translate-y-1/2'
              >
                <X className='h-4 w-4 text-gray-400' />
              </button>
            )}
          </div>
          <select
            value={filtroTemporada}
            onChange={(e) => setFiltroTemporada(e.target.value)}
            className='rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
          >
            <option value=''>Todas las temporadas</option>
            {temporadas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
          <select
            value={filtroModalidad}
            onChange={(e) => setFiltroModalidad(e.target.value)}
            className='rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
          >
            <option value=''>Todas las modalidades</option>
            <option value='compra_directa'>Compra Directa</option>
            <option value='consignacion'>Consignación</option>
          </select>
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className='rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
          >
            <option value=''>Todos los estados</option>
            <option value='borrador'>Borrador</option>
            <option value='activo'>Activo</option>
            <option value='suspendido'>Suspendido</option>
            <option value='finalizado'>Finalizado</option>
          </select>
        </div>

        {/* Tabla / Lista */}
        {cargando ? (
          <div className='flex justify-center py-12'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent' />
          </div>
        ) : conveniosFiltrados.length === 0 ? (
          <div className='rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-600'>
            <Handshake className='mx-auto h-12 w-12 text-gray-300 dark:text-gray-600' />
            <p className='mt-3 text-gray-500 dark:text-gray-400'>
              No se encontraron convenios
            </p>
          </div>
        ) : (
          <div className='space-y-3'>
            {conveniosFiltrados.map((convenio) => (
              <motion.div
                key={convenio.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className='rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden'
              >
                {/* Row principal */}
                <div className='flex items-center gap-4 px-5 py-4'>
                  <button
                    onClick={() =>
                      setExpandido(
                        expandido === convenio.id ? null : convenio.id,
                      )
                    }
                    className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  >
                    {expandido === convenio.id ? (
                      <ChevronUp className='h-5 w-5' />
                    ) : (
                      <ChevronDown className='h-5 w-5' />
                    )}
                  </button>

                  <div className='min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-6 gap-2 items-center'>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Folio</span>
                      <p className='font-mono text-sm font-semibold text-gray-800 dark:text-white'>
                        {convenio.folio_convenio}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Productor</span>
                      <p className='text-sm text-gray-700 dark:text-gray-300 truncate'>
                        {convenio.productor?.nombre}{" "}
                        {convenio.productor?.apellido}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>
                        Cultivo / Variedad
                      </span>
                      <p className='text-sm text-gray-700 dark:text-gray-300 truncate'>
                        {convenio.cultivo?.nombre}
                        {convenio.variedad
                          ? ` — ${convenio.variedad.nombre}`
                          : ""}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Modalidad</span>
                      <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        {MODALIDAD_LABELS[convenio.modalidad]}
                        {(convenio.calculo_por_kilos ||
                          convenio.calculoPorKilos) && (
                          <span className='ml-1 inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300'>
                            Kilos
                          </span>
                        )}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Vigencia</span>
                      <p className='text-sm text-gray-700 dark:text-gray-300'>
                        {convenio.fecha_inicio?.split("T")[0]}
                        {convenio.fecha_fin
                          ? ` → ${convenio.fecha_fin.split("T")[0]}`
                          : " →"}
                      </p>
                    </div>
                    <div className='sm:col-span-1 flex items-center gap-2'>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[convenio.status]}`}
                      >
                        {convenio.status}
                      </span>
                      <span className='text-xs text-gray-400'>
                        {convenio.precios_count ||
                          convenio.precios?.length ||
                          0}{" "}
                        precios
                      </span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className='flex gap-1'>
                    <button
                      onClick={() => handleEditar(convenio)}
                      className='rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-gray-700'
                      title='Editar'
                    >
                      <Edit className='h-4 w-4' />
                    </button>
                    <button
                      onClick={() => handleEliminar(convenio)}
                      className='rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-700'
                      title='Eliminar'
                    >
                      <Trash2 className='h-4 w-4' />
                    </button>
                  </div>
                </div>

                {/* Panel expandido: precios */}
                <AnimatePresence>
                  {expandido === convenio.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className='border-t border-gray-200 dark:border-gray-700'
                    >
                      <div className='px-5 py-4 bg-gray-50 dark:bg-gray-800/50'>
                        <div className='flex items-center justify-between mb-3'>
                          <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                            <DollarSign className='h-4 w-4' />
                            Historial de Precios
                          </h4>
                          <button
                            onClick={() => iniciarNuevoPrecio(convenio.id)}
                            className='flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700'
                          >
                            <Plus className='h-3 w-3' />
                            Agregar Precio
                          </button>
                        </div>

                        {/* Form inline precio */}
                        {mostrarPrecioForm === convenio.id && (
                          <div className='mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20'>
                            <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                              {/* Tipo de Carga */}
                              <div>
                                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                  <Package className='inline h-3 w-3 mr-1' />
                                  Tipo de Carga
                                  {convenio.modalidad === "compra_directa" && (
                                    <span className='text-red-500 ml-0.5'>
                                      *
                                    </span>
                                  )}
                                </label>
                                <select
                                  value={precioForm.tipo_carga_id}
                                  onChange={(e) =>
                                    setPrecioForm((p) => ({
                                      ...p,
                                      tipo_carga_id: e.target.value,
                                    }))
                                  }
                                  className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                  required={
                                    convenio.modalidad === "compra_directa"
                                  }
                                >
                                  <option value=''>
                                    {convenio.modalidad === "compra_directa"
                                      ? "— Seleccionar tipo de carga —"
                                      : "— General (sin tipo) —"}
                                  </option>
                                  {tiposCargaCatalogo.map((tc) => (
                                    <option key={tc.id} value={tc.id}>
                                      {tc.nombre}
                                      {tc.peso_estimado_kg
                                        ? ` (${tc.peso_estimado_kg} kg)`
                                        : ""}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {convenio.modalidad === "compra_directa" ? (
                                <>
                                  <div>
                                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                      {(() => {
                                        const tc = tiposCargaCatalogo.find(
                                          (t) =>
                                            String(t.id) ===
                                            String(precioForm.tipo_carga_id),
                                        );
                                        return tc
                                          ? `Precio por ${tc.nombre}`
                                          : "Precio por unidad";
                                      })()}
                                      <span className='text-red-500 ml-0.5'>
                                        *
                                      </span>
                                    </label>
                                    <input
                                      type='number'
                                      step='0.01'
                                      min='0'
                                      value={precioForm.precio_unitario}
                                      onChange={(e) =>
                                        setPrecioForm((p) => ({
                                          ...p,
                                          precio_unitario: e.target.value,
                                        }))
                                      }
                                      className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                      placeholder='$ 0.00'
                                    />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div>
                                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                      Precio/Caja Empacada
                                    </label>
                                    <input
                                      type='number'
                                      step='0.01'
                                      min='0'
                                      value={precioForm.precio_caja_empacada}
                                      onChange={(e) =>
                                        setPrecioForm((p) => ({
                                          ...p,
                                          precio_caja_empacada: e.target.value,
                                        }))
                                      }
                                      className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                      placeholder='$ 0.00'
                                    />
                                  </div>
                                  <div>
                                    <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                      % Productor
                                    </label>
                                    <input
                                      type='number'
                                      step='0.01'
                                      min='0'
                                      max='100'
                                      value={precioForm.porcentaje_productor}
                                      onChange={(e) =>
                                        setPrecioForm((p) => ({
                                          ...p,
                                          porcentaje_productor: e.target.value,
                                        }))
                                      }
                                      className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                      placeholder='0.00 %'
                                    />
                                  </div>
                                </>
                              )}
                              <div>
                                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                  Vigencia Inicio
                                </label>
                                <input
                                  type='date'
                                  value={precioForm.vigencia_inicio}
                                  onChange={(e) =>
                                    setPrecioForm((p) => ({
                                      ...p,
                                      vigencia_inicio: e.target.value,
                                    }))
                                  }
                                  className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                />
                              </div>
                              <div>
                                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                  Vigencia Fin
                                </label>
                                <input
                                  type='date'
                                  value={precioForm.vigencia_fin}
                                  onChange={(e) =>
                                    setPrecioForm((p) => ({
                                      ...p,
                                      vigencia_fin: e.target.value,
                                    }))
                                  }
                                  className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                />
                              </div>
                              <div>
                                <label className='block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1'>
                                  Notas
                                </label>
                                <input
                                  type='text'
                                  value={precioForm.notas || ""}
                                  onChange={(e) =>
                                    setPrecioForm((p) => ({
                                      ...p,
                                      notas: e.target.value,
                                    }))
                                  }
                                  className='w-full rounded border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                                  placeholder='Notas del precio...'
                                />
                              </div>
                            </div>
                            <div className='flex gap-2 mt-3 justify-end'>
                              <button
                                onClick={() => {
                                  setMostrarPrecioForm(null);
                                  setPrecioEditId(null);
                                }}
                                className='rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-600 dark:text-gray-300'
                              >
                                Cancelar
                              </button>
                              <button
                                onClick={() => {
                                  if (
                                    convenio.modalidad === "compra_directa" &&
                                    !precioForm.tipo_carga_id
                                  ) {
                                    alert.error(
                                      "Selecciona un tipo de carga para compra directa",
                                    );
                                    return;
                                  }
                                  handleGuardarPrecio(convenio.id);
                                }}
                                className='rounded-lg bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700'
                              >
                                {precioEditId ? "Actualizar" : "Agregar"}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Lista de precios */}
                        {(convenio.precios || []).length === 0 ? (
                          <p className='text-sm text-gray-400 italic'>
                            Sin precios registrados
                          </p>
                        ) : (
                          <div className='overflow-x-auto'>
                            <table className='w-full text-sm'>
                              <thead>
                                <tr className='text-xs text-gray-500 dark:text-gray-400 border-b dark:border-gray-700'>
                                  {convenio.modalidad === "compra_directa" ? (
                                    <>
                                      <th className='text-left py-2 px-2'>
                                        Tipo de Carga
                                      </th>
                                      <th className='text-left py-2 px-2'>
                                        Precio
                                      </th>
                                    </>
                                  ) : (
                                    <>
                                      <th className='text-left py-2 px-2'>
                                        $/Caja
                                      </th>
                                      <th className='text-left py-2 px-2'>
                                        % Prod.
                                      </th>
                                    </>
                                  )}
                                  {convenio.modalidad !== "compra_directa" && (
                                    <th className='text-left py-2 px-2'>
                                      Tipo Carga
                                    </th>
                                  )}
                                  <th className='text-left py-2 px-2'>
                                    Vigencia
                                  </th>
                                  <th className='text-left py-2 px-2'>
                                    Estado
                                  </th>
                                  <th className='text-left py-2 px-2'>Notas</th>
                                  <th className='text-right py-2 px-2'>
                                    Acciones
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {convenio.precios.map((precio) => (
                                  <tr
                                    key={precio.id}
                                    className='border-b border-gray-100 dark:border-gray-700/50'
                                  >
                                    {convenio.modalidad === "compra_directa" ? (
                                      <>
                                        <td className='py-2 px-2 font-medium text-gray-800 dark:text-white'>
                                          <span className='inline-flex items-center gap-1.5'>
                                            <Package className='h-3.5 w-3.5 text-blue-500' />
                                            {precio.tipo_carga?.nombre ||
                                              "General"}
                                          </span>
                                        </td>
                                        <td className='py-2 px-2 font-medium text-emerald-700 dark:text-emerald-400'>
                                          $
                                          {Number(
                                            precio.precio_unitario || 0,
                                          ).toFixed(2)}
                                          {precio.tipo_carga?.nombre && (
                                            <span className='text-xs text-gray-400 ml-1'>
                                              / {precio.tipo_carga.nombre}
                                            </span>
                                          )}
                                        </td>
                                      </>
                                    ) : (
                                      <>
                                        <td className='py-2 px-2 font-medium text-gray-800 dark:text-white'>
                                          $
                                          {Number(
                                            precio.precio_caja_empacada || 0,
                                          ).toFixed(2)}
                                        </td>
                                        <td className='py-2 px-2 text-gray-600 dark:text-gray-400'>
                                          {precio.porcentaje_productor
                                            ? `${precio.porcentaje_productor}%`
                                            : "—"}
                                        </td>
                                      </>
                                    )}
                                    <td className='py-2 px-2 text-gray-600 dark:text-gray-400'>
                                      {precio.vigencia_inicio?.split("T")[0]}
                                      {precio.vigencia_fin
                                        ? ` → ${precio.vigencia_fin.split("T")[0]}`
                                        : " →"}
                                    </td>
                                    <td className='py-2 px-2'>
                                      <span
                                        className={`inline-flex rounded-full px-2 py-0.5 text-xs ${
                                          precio.is_active
                                            ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                                            : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                                        }`}
                                      >
                                        {precio.is_active
                                          ? "Activo"
                                          : "Inactivo"}
                                      </span>
                                    </td>
                                    <td className='py-2 px-2 text-gray-500 dark:text-gray-400 text-xs max-w-[120px] truncate'>
                                      {precio.notas || "—"}
                                    </td>
                                    <td className='py-2 px-2 text-right'>
                                      <div className='flex gap-1 justify-end'>
                                        <button
                                          onClick={() =>
                                            iniciarEditarPrecio(
                                              convenio.id,
                                              precio,
                                            )
                                          }
                                          className='p-1 text-gray-400 hover:text-blue-600'
                                          title='Editar precio'
                                        >
                                          <Edit className='h-3.5 w-3.5' />
                                        </button>
                                        <button
                                          onClick={() =>
                                            handleEliminarPrecio(
                                              convenio.id,
                                              precio.id,
                                            )
                                          }
                                          className='p-1 text-gray-400 hover:text-red-600'
                                          title='Eliminar precio'
                                        >
                                          <Trash2 className='h-3.5 w-3.5' />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Notas del convenio */}
                        {(convenio.notas || convenio.porcentaje_rezaga > 0) && (
                          <div className='mt-3 flex flex-wrap gap-4'>
                            {convenio.porcentaje_rezaga > 0 && (
                              <span className='text-xs font-medium text-amber-600 dark:text-amber-400'>
                                Rezaga: {convenio.porcentaje_rezaga}%
                              </span>
                            )}
                            {convenio.notas && (
                              <span className='text-xs text-gray-500 dark:text-gray-400 italic'>
                                {convenio.notas}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* Contador */}
        <div className='text-xs text-gray-400 text-right'>
          {conveniosFiltrados.length} de {convenios.length} convenios
        </div>

        {/* Modal form */}
        {mostrarModal && (
          <ConvenioFormModal
            convenio={convenioSeleccionado}
            cultivos={cultivos}
            variedades={variedades}
            temporadas={temporadas}
            onGuardar={handleGuardar}
            onCerrar={() => {
              setMostrarModal(false);
              setConvenioSeleccionado(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default ConveniosCompraView;

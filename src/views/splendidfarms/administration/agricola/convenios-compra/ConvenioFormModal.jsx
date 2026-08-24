import React, { useState, useEffect, useMemo, useCallback } from "react";
import { X, Handshake, Loader2, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { API_URL, STORAGE_KEYS } from "../../../../../config/api.config";
import { getCurrentEnterpriseSlug } from "../../../../../services/api";

export const ConvenioFormModal = ({
  convenio,
  cultivos = [],
  variedades = [],
  temporadas = [],
  onGuardar,
  onCerrar,
}) => {
  const esEdicion = !!convenio;
  const [guardando, setGuardando] = useState(false);
  const { obtenerProductores } = useTemporadas();
  const [productoresTemporada, setProductoresTemporada] = useState([]);
  const [cargandoProductores, setCargandoProductores] = useState(false);

  const esTipoCargaPorKilos = useCallback((tipoCarga) => {
    const nombre = String(tipoCarga?.nombre || "").toLowerCase();
    return nombre.includes("kilo") || nombre.includes("kg");
  }, []);

  const [form, setForm] = useState({
    temporada_id: convenio?.temporada_id || "",
    productor_id: convenio?.productor_id || "",
    variedad_id: convenio?.variedad_id || "",
    modalidad: convenio?.modalidad || "compra_directa",
    calculo_por_kilos: esEdicion
      ? convenio?.calculo_por_kilos || convenio?.calculoPorKilos || false
      : false,
    status: convenio?.status || "borrador",
    fecha_inicio:
      convenio?.fecha_inicio?.split("T")[0] ||
      new Date().toISOString().split("T")[0],
    fecha_fin: convenio?.fecha_fin?.split("T")[0] || "",
    porcentaje_rezaga: convenio?.porcentaje_rezaga || "",
    notas: convenio?.notas || "",
  });

  // ─── Tipos de carga & precios ─────────────────────
  const [tiposCargaCatalogo, setTiposCargaCatalogo] = useState([]);
  const [cargandoTipos, setCargandoTipos] = useState(false);
  const [precios, setPrecios] = useState(
    esEdicion && convenio?.precios?.length
      ? [
          {
            id: convenio.precios[0]?.id,
            tipo_carga_id: convenio.precios[0]?.tipo_carga_id || "",
            precio_unitario: convenio.precios[0]?.precio_unitario || "",
            precio_caja_empacada:
              convenio.precios[0]?.precio_caja_empacada || "",
            porcentaje_productor:
              convenio.precios[0]?.porcentaje_productor || "",
            vigencia_inicio:
              convenio.precios[0]?.vigencia_inicio?.split("T")[0] ||
              new Date().toISOString().split("T")[0],
            vigencia_fin:
              convenio.precios[0]?.vigencia_fin?.split("T")[0] || "",
            notas: convenio.precios[0]?.notas || "",
          },
        ]
      : [
          {
            tipo_carga_id: "",
            precio_unitario: "",
            precio_caja_empacada: "",
            porcentaje_productor: "",
            vigencia_inicio:
              convenio?.fecha_inicio?.split("T")[0] ||
              new Date().toISOString().split("T")[0],
            vigencia_fin: convenio?.fecha_fin?.split("T")[0] || "",
            notas: "",
          },
        ],
  );

  const cargarTiposCarga = useCallback(async (cId) => {
    if (!cId) {
      setTiposCargaCatalogo([]);
      return;
    }
    try {
      setCargandoTipos(true);
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const resp = await fetch(
        `${API_URL}/${getCurrentEnterpriseSlug()}/inventario/catalogos/tipos-carga?cultivo_id=${cId}&is_active=true`,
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
    } finally {
      setCargandoTipos(false);
    }
  }, []);

  const actualizarPrecio = (index, field, value) => {
    setPrecios((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    );
  };

  const tipoCargaSeleccionado = useMemo(
    () =>
      tiposCargaCatalogo.find(
        (t) => String(t.id) === String(precios[0]?.tipo_carga_id || ""),
      ) || null,
    [tiposCargaCatalogo, precios],
  );

  // Cultivo auto-filled from temporada
  const cultivoDeTemporada = useMemo(() => {
    if (!form.temporada_id) return null;
    const temp = temporadas.find(
      (t) => String(t.id) === String(form.temporada_id),
    );
    if (!temp) return null;
    // Try nested cultivo first, then lookup from cultivos list
    if (temp.cultivo) return temp.cultivo;
    const c = cultivos.find(
      (c) => String(c.id) === String(temp.cultivoId || temp.cultivo_id),
    );
    return c || null;
  }, [form.temporada_id, temporadas, cultivos]);

  const cultivoId = cultivoDeTemporada?.id || "";

  // Cargar tipos de carga cuando cambia el cultivo
  useEffect(() => {
    cargarTiposCarga(cultivoId);
  }, [cultivoId, cargarTiposCarga]);

  const variedadesFiltradas = useMemo(() => {
    if (!cultivoId) return [];
    return variedades.filter(
      (v) => String(v.cultivo_id || v.cultivoId) === String(cultivoId),
    );
  }, [variedades, cultivoId]);

  // Load productores when temporada changes
  useEffect(() => {
    if (!form.temporada_id) {
      setProductoresTemporada([]);
      return;
    }
    let cancelled = false;
    setCargandoProductores(true);
    obtenerProductores(form.temporada_id)
      .then((result) => {
        if (!cancelled) {
          setProductoresTemporada(result.data || result || []);
        }
      })
      .catch(() => {
        if (!cancelled) setProductoresTemporada([]);
      })
      .finally(() => {
        if (!cancelled) setCargandoProductores(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form.temporada_id]);

  // On initial load in edit mode, load productores for current temporada
  useEffect(() => {
    if (
      esEdicion &&
      convenio?.temporada_id &&
      productoresTemporada.length === 0
    ) {
      setCargandoProductores(true);
      obtenerProductores(convenio.temporada_id)
        .then((result) => setProductoresTemporada(result.data || result || []))
        .catch(() => {})
        .finally(() => setCargandoProductores(false));
    }
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "temporada_id") {
        updated.productor_id = "";
        updated.variedad_id = "";
      }
      return updated;
    });
  };

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      calculo_por_kilos: esTipoCargaPorKilos(tipoCargaSeleccionado),
    }));
  }, [tipoCargaSeleccionado, esTipoCargaPorKilos]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const payload = {
        ...form,
        calculo_por_kilos: esTipoCargaPorKilos(tipoCargaSeleccionado),
        variedad_id: form.variedad_id || null,
        fecha_fin: form.fecha_fin || null,
        porcentaje_rezaga: form.porcentaje_rezaga || 0,
      };
      // Solo enviar precios al crear (no en edición, ahí se manejan inline)
      if (
        !esEdicion &&
        form.modalidad === "compra_directa" &&
        precios.length > 0
      ) {
        const precio = precios[0] || {};
        payload.precios = [
          {
            tipo_carga_id: precio.tipo_carga_id || null,
            precio_unitario: precio.precio_unitario || null,
            precio_caja_empacada: precio.precio_caja_empacada || null,
            porcentaje_productor: precio.porcentaje_productor || null,
            vigencia_inicio: form.fecha_inicio,
            vigencia_fin: form.fecha_fin || null,
            notas: precio.notas || null,
          },
        ];
      }
      await onGuardar(payload);
    } catch {
      // error handled by parent
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-800 max-h-[90vh] overflow-y-auto'
      >
        {/* Header */}
        <div className='flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700'>
          <h3 className='text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2'>
            <Handshake className='h-5 w-5 text-emerald-600' />
            {esEdicion ? "Editar Convenio" : "Nuevo Convenio"}
          </h3>
          <button
            onClick={onCerrar}
            className='rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-4'>
          {/* Temporada */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Temporada *
            </label>
            <select
              value={form.temporada_id}
              onChange={(e) => handleChange("temporada_id", e.target.value)}
              required
              className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>Seleccionar temporada</option>
              {temporadas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Productor (filtered by temporada) */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Productor *
            </label>
            {cargandoProductores ? (
              <div className='flex items-center gap-2 py-2 text-sm text-gray-400'>
                <Loader2 className='h-4 w-4 animate-spin' />
                Cargando productores...
              </div>
            ) : (
              <select
                value={form.productor_id}
                onChange={(e) => handleChange("productor_id", e.target.value)}
                required
                disabled={!form.temporada_id}
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white disabled:opacity-50'
              >
                <option value=''>
                  {form.temporada_id
                    ? "Seleccionar productor"
                    : "Selecciona una temporada primero"}
                </option>
                {productoresTemporada
                  .filter((p) => p.is_active !== false)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} {p.apellido}
                      {p.tipo === "externo" ? " (Externo)" : ""}
                    </option>
                  ))}
              </select>
            )}
          </div>

          {/* Cultivo (auto-filled from temporada) */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Cultivo
            </label>
            <div className='w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 dark:border-gray-600 dark:bg-gray-700/50 dark:text-gray-400'>
              {cultivoDeTemporada
                ? cultivoDeTemporada.nombre
                : "Se asigna automáticamente al seleccionar temporada"}
            </div>
          </div>

          {/* Variedad */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Variedad <span className='text-xs text-gray-400'>(Opcional)</span>
            </label>
            <select
              value={form.variedad_id}
              onChange={(e) => handleChange("variedad_id", e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              disabled={!cultivoId}
            >
              <option value=''>Todas las variedades</option>
              {variedadesFiltradas.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Modalidad */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Modalidad *
            </label>
            <div className='flex gap-4'>
              <label className='flex items-center gap-2 cursor-pointer'>
                <input
                  type='radio'
                  name='modalidad'
                  value='compra_directa'
                  checked={form.modalidad === "compra_directa"}
                  onChange={(e) => handleChange("modalidad", e.target.value)}
                  className='text-emerald-600'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Compra Directa
                </span>
              </label>
              <label className='flex items-center gap-2 cursor-pointer'>
                <input
                  type='radio'
                  name='modalidad'
                  value='consignacion'
                  checked={form.modalidad === "consignacion"}
                  onChange={(e) => handleChange("modalidad", e.target.value)}
                  className='text-emerald-600'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Consignación
                </span>
              </label>
            </div>
          </div>

          {/* ─── Precios por Tipo de Carga ─────────────────── */}
          {cultivoId && form.modalidad === "compra_directa" && (
            <div className='border-t border-gray-200 dark:border-gray-700 pt-4'>
              <div className='mb-3'>
                <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <DollarSign className='h-4 w-4 text-emerald-500' />
                  Precios por Tipo de Carga
                  <span className='text-xs text-gray-400 font-normal'>
                    (requerido)
                  </span>
                </h4>
              </div>
              <p className='mb-2 text-xs text-gray-500 dark:text-gray-400'>
                La vigencia del precio se toma de Fecha Inicio y Fecha Fin del
                convenio.
              </p>

              {cargandoTipos ? (
                <div className='flex items-center gap-2 py-2 text-sm text-gray-400'>
                  <Loader2 className='h-4 w-4 animate-spin' />
                  Cargando tipos de carga...
                </div>
              ) : precios.length === 0 ? (
                <p className='text-xs text-gray-400 italic py-2'>
                  Captura el tipo de carga y el precio para compra directa
                </p>
              ) : (
                (() => {
                  const precio = precios[0];
                  const tcSeleccionado = tiposCargaCatalogo.find(
                    (t) => String(t.id) === String(precio?.tipo_carga_id),
                  );

                  return (
                    <div className='rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-600 dark:bg-gray-700/50'>
                      <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
                        <div>
                          <label className='block text-xs text-gray-500 dark:text-gray-400 mb-0.5'>
                            Tipo de Carga
                            <span className='text-red-500 ml-0.5'>*</span>
                          </label>
                          <select
                            value={precio?.tipo_carga_id || ""}
                            onChange={(e) =>
                              actualizarPrecio(
                                0,
                                "tipo_carga_id",
                                e.target.value,
                              )
                            }
                            required={form.modalidad === "compra_directa"}
                            className='w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                          >
                            <option value=''>— Seleccionar —</option>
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

                        <div>
                          <label className='block text-xs text-gray-500 dark:text-gray-400 mb-0.5'>
                            {tcSeleccionado
                              ? `Precio por ${tcSeleccionado.nombre}`
                              : "Precio por unidad"}
                            <span className='text-red-500 ml-0.5'>*</span>
                          </label>
                          <input
                            type='number'
                            step='0.01'
                            min='0'
                            value={precio?.precio_unitario || ""}
                            onChange={(e) =>
                              actualizarPrecio(
                                0,
                                "precio_unitario",
                                e.target.value,
                              )
                            }
                            required={form.modalidad === "compra_directa"}
                            className='w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                            placeholder='$ 0.00'
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* Status (solo en edición) */}
          {esEdicion && (
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Estado
              </label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              >
                <option value='borrador'>Borrador</option>
                <option value='activo'>Activo</option>
                <option value='suspendido'>Suspendido</option>
                <option value='finalizado'>Finalizado</option>
              </select>
            </div>
          )}

          {/* Fechas */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha Inicio *
              </label>
              <input
                type='date'
                value={form.fecha_inicio}
                onChange={(e) => handleChange("fecha_inicio", e.target.value)}
                required
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha Fin
              </label>
              <input
                type='date'
                value={form.fecha_fin}
                onChange={(e) => handleChange("fecha_fin", e.target.value)}
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              />
            </div>
          </div>

          {/* Porcentaje Rezaga */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              % Rezaga Aceptada{" "}
              <span className='text-xs text-gray-400'>
                (Descuento por merma)
              </span>
            </label>
            <div className='relative'>
              <input
                type='number'
                step='0.01'
                min='0'
                max='100'
                value={form.porcentaje_rezaga}
                onChange={(e) =>
                  handleChange("porcentaje_rezaga", e.target.value)
                }
                className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 pr-8 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
                placeholder='0.00'
              />
              <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400'>
                %
              </span>
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Notas
            </label>
            <textarea
              value={form.notas}
              onChange={(e) => handleChange("notas", e.target.value)}
              rows={2}
              className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              placeholder='Observaciones del convenio...'
            />
          </div>

          {/* Acciones */}
          <div className='flex gap-3 justify-end pt-2'>
            <button
              type='button'
              onClick={onCerrar}
              className='rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={guardando}
              className='rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50'
            >
              {guardando
                ? "Guardando..."
                : esEdicion
                  ? "Actualizar"
                  : "Crear Convenio"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ConvenioFormModal;

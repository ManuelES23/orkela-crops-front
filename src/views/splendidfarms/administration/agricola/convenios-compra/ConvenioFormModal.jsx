import React, { useState, useEffect, useMemo } from "react";
import { X, Handshake, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";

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
  const [form, setForm] = useState({
    temporada_id: convenio?.temporada_id || "",
    productor_id: convenio?.productor_id || "",
    variedad_id: convenio?.variedad_id || "",
    modalidad: convenio?.modalidad || "compra_directa",
    status: convenio?.status || "borrador",
    fecha_inicio:
      convenio?.fecha_inicio?.split("T")[0] ||
      new Date().toISOString().split("T")[0],
    fecha_fin: convenio?.fecha_fin?.split("T")[0] || "",
    porcentaje_rezaga: convenio?.porcentaje_rezaga || "",
    notas: convenio?.notas || "",
  });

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      await onGuardar({
        ...form,
        variedad_id: form.variedad_id || null,
        fecha_fin: form.fecha_fin || null,
        porcentaje_rezaga: form.porcentaje_rezaga || 0,
      });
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
              rows={3}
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

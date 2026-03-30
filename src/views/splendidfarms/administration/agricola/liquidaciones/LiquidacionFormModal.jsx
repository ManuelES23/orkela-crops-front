import React, { useState, useMemo } from "react";
import { X, Receipt, Calculator, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export const LiquidacionFormModal = ({
  liquidacion,
  convenios = [],
  temporadas = [],
  onGuardar,
  onCerrar,
}) => {
  const esEdicion = !!liquidacion;
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    convenio_compra_id: liquidacion?.convenio_compra_id || "",
    periodo_inicio:
      liquidacion?.periodo_inicio?.split("T")[0] ||
      new Date().toISOString().split("T")[0],
    periodo_fin: liquidacion?.periodo_fin?.split("T")[0] || "",
    monto_ajustado:
      liquidacion?.monto_ajustado !== null &&
      liquidacion?.monto_ajustado !== undefined
        ? liquidacion.monto_ajustado
        : "",
    motivo_ajuste: liquidacion?.motivo_ajuste || "",
    notas: liquidacion?.notas || "",
    status: liquidacion?.status || "borrador",
  });

  const convenioSeleccionado = useMemo(() => {
    if (!form.convenio_compra_id) return null;
    return convenios.find(
      (c) => String(c.id) === String(form.convenio_compra_id),
    );
  }, [convenios, form.convenio_compra_id]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const datos = {
        ...form,
        monto_ajustado:
          form.monto_ajustado !== "" ? parseFloat(form.monto_ajustado) : null,
        motivo_ajuste: form.monto_ajustado !== "" ? form.motivo_ajuste : null,
      };
      await onGuardar(datos);
    } catch {
      // handled by parent
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='w-full max-w-lg rounded-2xl bg-white shadow-2xl dark:bg-gray-800'
      >
        {/* Header */}
        <div className='flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700'>
          <h3 className='text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2'>
            <Receipt className='h-5 w-5 text-purple-600' />
            {esEdicion ? "Editar Liquidación" : "Nueva Liquidación"}
          </h3>
          <button
            onClick={onCerrar}
            className='rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='px-6 py-5 space-y-4'>
          {/* Convenio select */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Convenio de Consignación *
            </label>
            <select
              value={form.convenio_compra_id}
              onChange={(e) =>
                handleChange("convenio_compra_id", e.target.value)
              }
              required
              disabled={esEdicion}
              className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white disabled:opacity-60'
            >
              <option value=''>Seleccionar convenio...</option>
              {convenios.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.folio_convenio} — {c.productor?.nombre}{" "}
                  {c.productor?.apellido} ({c.cultivo?.nombre}
                  {c.variedad ? ` / ${c.variedad.nombre}` : ""})
                </option>
              ))}
            </select>
            {convenios.length === 0 && (
              <p className='mt-1 text-xs text-amber-500 flex items-center gap-1'>
                <AlertTriangle className='h-3 w-3' />
                No hay convenios de consignación activos
              </p>
            )}
          </div>

          {/* Período */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Período Inicio *
              </label>
              <input
                type='date'
                value={form.periodo_inicio}
                onChange={(e) => handleChange("periodo_inicio", e.target.value)}
                required
                className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Período Fin *
              </label>
              <input
                type='date'
                value={form.periodo_fin}
                onChange={(e) => handleChange("periodo_fin", e.target.value)}
                required
                className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              />
            </div>
          </div>

          {/* Info: cálculo automático */}
          {!esEdicion && (
            <div className='rounded-lg bg-purple-50 border border-purple-200 p-3 dark:bg-purple-900/20 dark:border-purple-800'>
              <p className='text-xs text-purple-700 dark:text-purple-300 flex items-center gap-1'>
                <Calculator className='h-3.5 w-3.5' />
                El sistema calculará automáticamente el monto a partir de las
                salidas de campo del convenio en este período.
              </p>
            </div>
          )}

          {/* Monto ajustado (opcional) */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Monto Ajustado (manual)
              <span className='ml-1 text-xs font-normal text-gray-400'>
                opcional
              </span>
            </label>
            <input
              type='number'
              step='0.01'
              min='0'
              value={form.monto_ajustado}
              onChange={(e) => handleChange("monto_ajustado", e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              placeholder='Dejar vacío para usar el monto calculado'
            />
          </div>

          {/* Motivo ajuste */}
          {form.monto_ajustado !== "" && (
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Motivo del ajuste *
              </label>
              <textarea
                value={form.motivo_ajuste}
                onChange={(e) => handleChange("motivo_ajuste", e.target.value)}
                required
                rows={2}
                className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white resize-none'
                placeholder='Explique el motivo del ajuste...'
              />
            </div>
          )}

          {/* Status (solo edición) */}
          {esEdicion && (
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Estado
              </label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              >
                <option value='borrador'>Borrador</option>
                <option value='revisada'>Revisada</option>
                <option value='aprobada'>Aprobada</option>
                <option value='cancelada'>Cancelada</option>
              </select>
            </div>
          )}

          {/* Notas */}
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Notas
            </label>
            <textarea
              value={form.notas}
              onChange={(e) => handleChange("notas", e.target.value)}
              rows={2}
              className='w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white resize-none'
              placeholder='Notas adicionales...'
            />
          </div>

          {/* Botones */}
          <div className='flex justify-end gap-3 pt-2'>
            <button
              type='button'
              onClick={onCerrar}
              className='rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={guardando}
              className='flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50'
            >
              {guardando ? (
                <>
                  <div className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                  {esEdicion ? "Actualizando..." : "Generando..."}
                </>
              ) : esEdicion ? (
                "Actualizar"
              ) : (
                <>
                  <Calculator className='h-4 w-4' />
                  Generar Liquidación
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

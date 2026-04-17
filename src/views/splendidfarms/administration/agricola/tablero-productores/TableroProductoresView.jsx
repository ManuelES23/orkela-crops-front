import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Search,
  Users,
  Package,
  DollarSign,
  TrendingDown,
  FileText,
  X,
  Loader2,
  Scale,
  Truck,
  Box,
  AlertTriangle,
  Percent,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useTableroProductores } from "../../../../../hooks/splendidfarms/administration/agricola/tablero-productores/useTableroProductores";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";

const formatMoney = (v) => {
  const num = parseFloat(v);
  if (isNaN(num)) return "$0.00";
  return (
    "$" +
    num.toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

const formatNum = (v, decimals = 2) => {
  const num = parseFloat(v);
  if (isNaN(num)) return "0";
  return num.toLocaleString("es-MX", { maximumFractionDigits: decimals });
};

const MODALIDAD_LABELS = {
  compra_directa: "Compra Directa",
  consignacion: "Consignación",
};

export const TableroProductoresView = () => {
  const {
    datos,
    detalleProductor,
    cargando,
    cargarTablero,
    cargarDetalleProductor,
  } = useTableroProductores();
  const { temporadas, cargarTemporadas } = useTemporadas();
  const alert = useAlert();

  const [temporadaId, setTemporadaId] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [expandido, setExpandido] = useState(null);
  const [expandidoConvenio, setExpandidoConvenio] = useState(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(null);

  useEffect(() => {
    cargarTemporadas();
  }, []);

  const handleBuscar = useCallback(() => {
    if (!temporadaId) {
      alert.error("Selecciona una temporada");
      return;
    }
    cargarTablero({
      temporada_id: temporadaId,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
    });
  }, [temporadaId, fechaInicio, fechaFin]);

  useEffect(() => {
    if (temporadaId) handleBuscar();
  }, [temporadaId]);

  const handleVerDetalle = async (productorId) => {
    const result = await cargarDetalleProductor(productorId, {
      temporada_id: temporadaId,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
    });
    if (result) setMostrarDetalle(productorId);
  };

  // Filter productores by search
  const productoresFiltrados = (datos?.productores || []).filter((p) => {
    if (!busqueda) return true;
    const term = busqueda.toLowerCase();
    const nombre =
      `${p.productor?.nombre || ""} ${p.productor?.apellido || ""}`.toLowerCase();
    return nombre.includes(term);
  });

  const resumen = datos?.resumen;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='space-y-6'>
        {/* Header */}
        <div>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <BarChart3 className='h-7 w-7 text-indigo-600' />
            Tablero de Productores
          </h2>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
            Resumen de compras por productor según convenios activos
          </p>
        </div>

        {/* Filtros */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Temporada *
            </label>
            <select
              value={temporadaId}
              onChange={(e) => setTemporadaId(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            >
              <option value=''>Seleccionar temporada</option>
              {temporadas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Fecha Inicio
            </label>
            <input
              type='date'
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            />
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Fecha Fin
            </label>
            <input
              type='date'
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            />
          </div>
          <div className='flex items-end'>
            <button
              onClick={handleBuscar}
              disabled={!temporadaId || cargando}
              className='w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50'
            >
              {cargando ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <Search className='h-4 w-4' />
              )}
              Consultar
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {resumen && (
          <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
            <div className='rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='rounded-lg bg-blue-100 dark:bg-blue-900/30 p-2'>
                  <Users className='h-5 w-5 text-blue-600 dark:text-blue-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Productores
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {resumen.total_productores}
                  </p>
                </div>
              </div>
            </div>
            <div className='rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='rounded-lg bg-emerald-100 dark:bg-emerald-900/30 p-2'>
                  <Package className='h-5 w-5 text-emerald-600 dark:text-emerald-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Total Salidas
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {resumen.total_salidas}
                  </p>
                </div>
              </div>
            </div>
            <div className='rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='rounded-lg bg-purple-100 dark:bg-purple-900/30 p-2'>
                  <DollarSign className='h-5 w-5 text-purple-600 dark:text-purple-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Monto Bruto
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {formatMoney(resumen.monto_total_bruto)}
                  </p>
                </div>
              </div>
            </div>
            <div className='rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex items-center gap-3'>
                <div className='rounded-lg bg-amber-100 dark:bg-amber-900/30 p-2'>
                  <TrendingDown className='h-5 w-5 text-amber-600 dark:text-amber-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Monto Neto
                  </p>
                  <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
                    {formatMoney(resumen.monto_total_neto)}
                  </p>
                  {resumen.descuento_rezaga_total > 0 && (
                    <p className='text-xs text-amber-500'>
                      Rezaga: -{formatMoney(resumen.descuento_rezaga_total)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search in results */}
        {datos && (
          <div className='relative max-w-sm'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
            <input
              type='text'
              placeholder='Buscar productor...'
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
        )}

        {/* Loading */}
        {cargando && (
          <div className='flex justify-center py-12'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-indigo-400 border-t-transparent' />
          </div>
        )}

        {/* No temporada selected */}
        {!temporadaId && !cargando && (
          <div className='rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-600'>
            <BarChart3 className='mx-auto h-12 w-12 text-gray-300 dark:text-gray-600' />
            <p className='mt-3 text-gray-500 dark:text-gray-400'>
              Selecciona una temporada para ver el tablero
            </p>
          </div>
        )}

        {/* Productores List */}
        {!cargando && productoresFiltrados.length > 0 && (
          <div className='space-y-3'>
            {productoresFiltrados.map((item) => (
              <motion.div
                key={item.productor?.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className='rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden'
              >
                {/* Row principal */}
                <div className='flex items-center gap-4 px-5 py-4'>
                  <button
                    onClick={() =>
                      setExpandido(
                        expandido === item.productor?.id
                          ? null
                          : item.productor?.id,
                      )
                    }
                    className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  >
                    {expandido === item.productor?.id ? (
                      <ChevronUp className='h-5 w-5' />
                    ) : (
                      <ChevronDown className='h-5 w-5' />
                    )}
                  </button>

                  <div className='min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-5 gap-2 items-center'>
                    <div className='sm:col-span-2'>
                      <span className='text-xs text-gray-400'>Productor</span>
                      <p className='font-semibold text-gray-800 dark:text-white truncate'>
                        {item.productor?.nombre} {item.productor?.apellido}
                      </p>
                      <span
                        className={`inline-flex text-xs rounded-full px-2 py-0.5 ${
                          item.productor?.tipo === "externo"
                            ? "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                            : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                        }`}
                      >
                        {item.productor?.tipo === "externo"
                          ? "Externo"
                          : "Interno"}
                      </span>
                    </div>
                    <div>
                      <span className='text-xs text-gray-400'>Salidas</span>
                      <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        {item.totales?.total_salidas || 0}
                      </p>
                    </div>
                    <div>
                      <span className='text-xs text-gray-400'>Monto Bruto</span>
                      <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        {formatMoney(item.totales?.monto_bruto)}
                      </p>
                    </div>
                    <div>
                      <span className='text-xs text-gray-400'>Monto Neto</span>
                      <p className='text-sm font-bold text-emerald-600 dark:text-emerald-400'>
                        {formatMoney(item.totales?.monto_neto)}
                      </p>
                      {item.totales?.descuento_rezaga > 0 && (
                        <span className='text-xs text-amber-500'>
                          -{formatMoney(item.totales?.descuento_rezaga)} rezaga
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleVerDetalle(item.productor?.id)}
                    className='rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-gray-700'
                    title='Ver reporte detallado'
                  >
                    <FileText className='h-4 w-4' />
                  </button>
                </div>

                {/* Expanded: convenios breakdown */}
                <AnimatePresence>
                  {expandido === item.productor?.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className='border-t border-gray-200 dark:border-gray-700'
                    >
                      <div className='px-5 py-4 bg-gray-50 dark:bg-gray-800/50 space-y-3'>
                        {(item.convenios || []).map((conv, idx) => (
                          <div
                            key={idx}
                            className='rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 overflow-hidden'
                          >
                            <div
                              className='flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600/30'
                              onClick={() =>
                                setExpandidoConvenio(
                                  expandidoConvenio ===
                                    `${item.productor?.id}-${idx}`
                                    ? null
                                    : `${item.productor?.id}-${idx}`,
                                )
                              }
                            >
                              {expandidoConvenio ===
                              `${item.productor?.id}-${idx}` ? (
                                <ChevronUp className='h-4 w-4 text-gray-400' />
                              ) : (
                                <ChevronDown className='h-4 w-4 text-gray-400' />
                              )}
                              <div className='flex-1 grid grid-cols-2 sm:grid-cols-5 gap-2 text-sm'>
                                <div>
                                  <span className='text-xs text-gray-400'>
                                    Folio
                                  </span>
                                  <p className='font-mono font-medium text-gray-800 dark:text-white'>
                                    {conv.convenio?.folio_convenio}
                                  </p>
                                </div>
                                <div>
                                  <span className='text-xs text-gray-400'>
                                    Cultivo
                                  </span>
                                  <p className='text-gray-700 dark:text-gray-300'>
                                    {conv.cultivo}
                                    {conv.variedad ? ` — ${conv.variedad}` : ""}
                                  </p>
                                </div>
                                <div>
                                  <span className='text-xs text-gray-400'>
                                    Modalidad
                                  </span>
                                  <p className='text-gray-700 dark:text-gray-300'>
                                    {MODALIDAD_LABELS[
                                      conv.convenio?.modalidad
                                    ] || conv.convenio?.modalidad}
                                  </p>
                                </div>
                                <div>
                                  <span className='text-xs text-gray-400'>
                                    Salidas
                                  </span>
                                  <p className='text-gray-700 dark:text-gray-300'>
                                    {conv.total_salidas}
                                  </p>
                                </div>
                                <div>
                                  <span className='text-xs text-gray-400'>
                                    Neto
                                  </span>
                                  <p className='font-medium text-emerald-600 dark:text-emerald-400'>
                                    {formatMoney(conv.monto_neto)}
                                  </p>
                                  {conv.descuento_rezaga > 0 && (
                                    <span className='text-xs text-amber-500'>
                                      Rezaga {conv.convenio?.porcentaje_rezaga}%
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Salidas detail */}
                            <AnimatePresence>
                              {expandidoConvenio ===
                                `${item.productor?.id}-${idx}` && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className='border-t border-gray-100 dark:border-gray-600'
                                >
                                  <div className='px-4 py-3 bg-gray-50 dark:bg-gray-800/30'>
                                    {(conv.salidas || []).length > 0 ? (
                                      <div className='overflow-x-auto'>
                                        <table className='w-full text-sm'>
                                          <thead>
                                            <tr className='text-xs text-gray-500 dark:text-gray-400 border-b dark:border-gray-600'>
                                              <th className='text-left py-2 px-2'>
                                                Folio
                                              </th>
                                              <th className='text-left py-2 px-2'>
                                                Fecha
                                              </th>
                                              <th className='text-left py-2 px-2'>
                                                Tipo Carga
                                              </th>
                                              <th className='text-right py-2 px-2'>
                                                Cantidad
                                              </th>
                                              <th className='text-right py-2 px-2'>
                                                Peso (kg)
                                              </th>
                                              <th className='text-right py-2 px-2'>
                                                Precio Unit.
                                              </th>
                                              <th className='text-right py-2 px-2'>
                                                Subtotal
                                              </th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {conv.salidas.map((s, si) => (
                                              <tr
                                                key={si}
                                                className='border-b border-gray-100 dark:border-gray-700/50'
                                              >
                                                <td className='py-1.5 px-2 font-mono text-xs text-gray-700 dark:text-gray-300'>
                                                  {s.folio_salida}
                                                </td>
                                                <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                                  {s.fecha}
                                                </td>
                                                <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                                  {s.tipo_carga || "—"}
                                                </td>
                                                <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                                  {s.cantidad}
                                                </td>
                                                <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                                  {parseFloat(
                                                    s.peso_neto_kg || 0,
                                                  ).toLocaleString("es-MX", {
                                                    maximumFractionDigits: 2,
                                                  })}
                                                </td>
                                                <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                                  {formatMoney(
                                                    s.precio_unitario,
                                                  )}
                                                </td>
                                                <td className='py-1.5 px-2 text-right font-medium text-gray-800 dark:text-white'>
                                                  {formatMoney(s.subtotal)}
                                                </td>
                                              </tr>
                                            ))}
                                          </tbody>
                                          <tfoot>
                                            <tr className='border-t border-gray-300 dark:border-gray-600 font-medium'>
                                              <td
                                                colSpan={3}
                                                className='py-2 px-2 text-gray-600 dark:text-gray-300'
                                              >
                                                Totales
                                              </td>
                                              <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                                {conv.total_cantidad}
                                              </td>
                                              <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                                {parseFloat(
                                                  conv.total_kilos || 0,
                                                ).toLocaleString("es-MX", {
                                                  maximumFractionDigits: 2,
                                                })}{" "}
                                                kg
                                              </td>
                                              <td className='py-2 px-2'></td>
                                              <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                                {formatMoney(conv.monto_bruto)}
                                              </td>
                                            </tr>
                                            {conv.descuento_rezaga > 0 && (
                                              <tr className='text-amber-600 dark:text-amber-400'>
                                                <td
                                                  colSpan={6}
                                                  className='py-1 px-2 text-right text-xs'
                                                >
                                                  Descuento Rezaga (
                                                  {
                                                    conv.convenio
                                                      ?.porcentaje_rezaga
                                                  }
                                                  %)
                                                </td>
                                                <td className='py-1 px-2 text-right text-xs'>
                                                  -
                                                  {formatMoney(
                                                    conv.descuento_rezaga,
                                                  )}
                                                </td>
                                              </tr>
                                            )}
                                            <tr className='text-emerald-600 dark:text-emerald-400 font-bold'>
                                              <td
                                                colSpan={6}
                                                className='py-1 px-2 text-right'
                                              >
                                                Neto
                                              </td>
                                              <td className='py-1 px-2 text-right'>
                                                {formatMoney(conv.monto_neto)}
                                              </td>
                                            </tr>
                                          </tfoot>
                                        </table>
                                      </div>
                                    ) : (
                                      <p className='text-sm text-gray-400 italic'>
                                        Sin salidas en este período
                                      </p>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty state after search */}
        {!cargando &&
          temporadaId &&
          datos &&
          productoresFiltrados.length === 0 && (
            <div className='rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-600'>
              <Users className='mx-auto h-12 w-12 text-gray-300 dark:text-gray-600' />
              <p className='mt-3 text-gray-500 dark:text-gray-400'>
                No se encontraron productores con convenios activos
              </p>
            </div>
          )}

        {/* Detalle Modal — Estado de Cuenta */}
        {mostrarDetalle && detalleProductor && (
          <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className='w-full max-w-7xl rounded-xl bg-white shadow-xl dark:bg-gray-800 max-h-[90vh] overflow-y-auto'
            >
              <div className='flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2'>
                    <FileText className='h-5 w-5 text-indigo-600' />
                    Estado de Cuenta
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    {detalleProductor.productor?.nombre}{" "}
                    {detalleProductor.productor?.apellido}
                    {detalleProductor.productor?.rfc && (
                      <span className='ml-2 font-mono text-xs'>
                        RFC: {detalleProductor.productor.rfc}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setMostrarDetalle(null)}
                  className='rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  aria-label='Cerrar'
                >
                  <X className='h-5 w-5' />
                </button>
              </div>

              <div className='p-6 space-y-6'>
                {/* Resumen general */}
                <div className='grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3'>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-center'>
                    <p className='text-xs text-gray-400'>Salidas</p>
                    <p className='text-lg font-bold text-gray-800 dark:text-white'>
                      {detalleProductor.totales?.total_salidas}
                    </p>
                  </div>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-center'>
                    <p className='text-xs text-gray-400'>Kg Salidos</p>
                    <p className='text-lg font-bold text-gray-800 dark:text-white'>
                      {formatNum(detalleProductor.totales?.total_kilos)}
                    </p>
                  </div>
                  <div className='rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <Scale className='h-3 w-3 text-blue-500' />
                      <p className='text-xs text-gray-400'>Recibido</p>
                    </div>
                    <p className='text-lg font-bold text-blue-600 dark:text-blue-400'>
                      {formatNum(detalleProductor.totales?.total_recibido_kg)}{" "}
                      <span className='text-xs font-normal'>kg</span>
                    </p>
                  </div>
                  <div className='rounded-lg bg-indigo-50 dark:bg-indigo-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <Box className='h-3 w-3 text-indigo-500' />
                      <p className='text-xs text-gray-400'>Producido</p>
                    </div>
                    <p className='text-lg font-bold text-indigo-600 dark:text-indigo-400'>
                      {detalleProductor.totales?.total_producido_kg != null ? (
                        <>
                          {formatNum(
                            detalleProductor.totales.total_producido_kg,
                          )}{" "}
                          <span className='text-xs font-normal'>kg</span>
                        </>
                      ) : (
                        <>
                          {formatNum(
                            detalleProductor.totales?.total_producido_cajas,
                            0,
                          )}{" "}
                          <span className='text-xs font-normal'>cajas</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className='rounded-lg bg-cyan-50 dark:bg-cyan-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <Truck className='h-3 w-3 text-cyan-500' />
                      <p className='text-xs text-gray-400'>Embarcado</p>
                    </div>
                    <p className='text-lg font-bold text-cyan-600 dark:text-cyan-400'>
                      {formatNum(
                        detalleProductor.totales?.total_embarcado_cajas,
                        0,
                      )}{" "}
                      <span className='text-xs font-normal'>cajas</span>
                    </p>
                  </div>
                  <div className='rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <AlertTriangle className='h-3 w-3 text-amber-500' />
                      <p className='text-xs text-gray-400'>Rezaga</p>
                    </div>
                    <p className='text-lg font-bold text-amber-600 dark:text-amber-400'>
                      {formatNum(detalleProductor.totales?.total_rezaga_kg)}{" "}
                      <span className='text-xs font-normal'>kg</span>
                    </p>
                  </div>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-center'>
                    <p className='text-xs text-gray-400'>Monto Bruto</p>
                    <p className='text-lg font-bold text-gray-800 dark:text-white'>
                      {formatMoney(detalleProductor.totales?.monto_bruto)}
                    </p>
                  </div>
                  <div className='rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-3 text-center'>
                    <p className='text-xs text-gray-400'>A Pagar</p>
                    <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
                      {formatMoney(detalleProductor.totales?.monto_neto)}
                    </p>
                    {detalleProductor.totales?.descuento_rezaga > 0 && (
                      <p className='text-xs text-amber-500'>
                        -
                        {formatMoney(
                          detalleProductor.totales?.descuento_rezaga,
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Convenios con salidas detalladas */}
                {(detalleProductor.convenios || []).map((conv, idx) => (
                  <div
                    key={idx}
                    className='rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden'
                  >
                    {/* Convenio header */}
                    <div className='bg-gray-50 dark:bg-gray-700 px-4 py-3 flex flex-wrap gap-3 justify-between items-center'>
                      <div className='flex flex-wrap items-center gap-x-4 gap-y-1'>
                        <span className='font-mono font-medium text-sm text-gray-800 dark:text-white'>
                          {conv.convenio?.folio_convenio}
                        </span>
                        <span className='text-xs text-gray-500 dark:text-gray-400'>
                          {conv.cultivo}
                          {conv.variedad ? ` — ${conv.variedad}` : ""}
                        </span>
                        <span
                          className={`text-xs rounded-full px-2 py-0.5 ${
                            conv.convenio?.modalidad === "compra_directa"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                              : "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
                          }`}
                        >
                          {MODALIDAD_LABELS[conv.convenio?.modalidad]}
                        </span>
                        {conv.convenio?.calculo_por_kilos && (
                          <span className='text-xs rounded-full px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'>
                            <Scale className='h-3 w-3 inline mr-0.5' />
                            Kilos
                          </span>
                        )}
                        <span className='text-xs text-gray-400 flex items-center gap-1'>
                          <Percent className='h-3 w-3' />
                          Rezaga acordada: {conv.convenio?.porcentaje_rezaga}%
                        </span>
                      </div>
                      <span className='font-bold text-emerald-600 dark:text-emerald-400'>
                        {formatMoney(conv.monto_neto)}
                      </span>
                    </div>

                    {/* Tabla de salidas con trazabilidad */}
                    <div className='overflow-x-auto'>
                      {(() => {
                        const esKilos = !!conv.convenio?.calculo_por_kilos;
                        return (
                          <table className='w-full text-sm'>
                            <thead>
                              <tr className='text-xs border-b dark:border-gray-600 bg-white dark:bg-gray-800'>
                                {/* Identificación */}
                                <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  Folio
                                </th>
                                <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  Fecha
                                </th>
                                <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  T. Carga
                                </th>
                                <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  Lote
                                </th>
                                <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  Cant.
                                </th>
                                <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  Kg Salido
                                </th>
                                {esKilos && (
                                  <>
                                    <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                                      <span className='flex items-center justify-end gap-1'>
                                        <Scale className='h-3 w-3' />
                                        Peso Báscula
                                      </span>
                                    </th>
                                    <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                      Folio Ticket
                                    </th>
                                  </>
                                )}
                                {/* Trazabilidad */}
                                <th className='text-right py-2 px-2 text-blue-600 dark:text-blue-400 font-semibold'>
                                  <span className='flex items-center justify-end gap-1'>
                                    <Scale className='h-3 w-3' />
                                    Recibido
                                  </span>
                                </th>
                                <th className='text-right py-2 px-2 text-indigo-600 dark:text-indigo-400 font-semibold'>
                                  <span className='flex items-center justify-end gap-1'>
                                    <Box className='h-3 w-3' />
                                    {esKilos ? "Producido (kg)" : "Producido"}
                                  </span>
                                </th>
                                <th className='text-right py-2 px-2 text-cyan-600 dark:text-cyan-400 font-semibold'>
                                  <span className='flex items-center justify-end gap-1'>
                                    <Truck className='h-3 w-3' />
                                    Embarcado
                                  </span>
                                </th>
                                <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                                  <span className='flex items-center justify-end gap-1'>
                                    <AlertTriangle className='h-3 w-3' />
                                    Rezaga
                                  </span>
                                </th>
                                {/* Financiero */}
                                <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  {esKilos ? "$/kg" : "Precio"}
                                </th>
                                <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                  Subtotal
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {(conv.salidas || []).map((s, si) => (
                                <tr
                                  key={si}
                                  className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                                >
                                  <td className='py-1.5 px-2 font-mono text-xs text-gray-700 dark:text-gray-300'>
                                    {s.folio_salida}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {s.fecha}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {s.tipo_carga || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {s.lote || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {s.cantidad}
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {formatNum(s.peso_neto_kg)}
                                  </td>
                                  {esKilos && (
                                    <>
                                      <td className='py-1.5 px-2 text-right text-emerald-600 dark:text-emerald-400 font-medium'>
                                        {s.peso_bascula_recepcion
                                          ? formatNum(s.peso_bascula_recepcion)
                                          : "—"}{" "}
                                        <span className='text-xs font-normal opacity-60'>
                                          kg
                                        </span>
                                      </td>
                                      <td className='py-1.5 px-2 text-xs text-gray-500 dark:text-gray-400 font-mono'>
                                        {s.folio_ticket_bascula_recepcion ||
                                          s.folio_ticket_bascula ||
                                          "—"}
                                      </td>
                                    </>
                                  )}
                                  {/* Trazabilidad */}
                                  <td className='py-1.5 px-2 text-right text-blue-600 dark:text-blue-400 font-medium'>
                                    {formatNum(s.recibido_kg)}{" "}
                                    <span className='text-xs font-normal opacity-60'>
                                      kg
                                    </span>
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-indigo-600 dark:text-indigo-400 font-medium'>
                                    {esKilos ? (
                                      <>
                                        {formatNum(s.producido_kg)}{" "}
                                        <span className='text-xs font-normal opacity-60'>
                                          kg
                                        </span>
                                      </>
                                    ) : (
                                      formatNum(s.producido_cajas, 0)
                                    )}
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-cyan-600 dark:text-cyan-400 font-medium'>
                                    {formatNum(s.embarcado_cajas, 0)}
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-amber-600 dark:text-amber-400 font-medium'>
                                    {formatNum(s.rezaga_kg)}{" "}
                                    <span className='text-xs font-normal opacity-60'>
                                      kg
                                    </span>
                                  </td>
                                  {/* Financiero */}
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {formatMoney(s.precio_unitario)}
                                  </td>
                                  <td className='py-1.5 px-2 text-right font-medium text-gray-800 dark:text-white'>
                                    {formatMoney(s.subtotal)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              {/* Subtotales */}
                              <tr className='border-t-2 border-gray-300 dark:border-gray-600 font-medium bg-gray-50 dark:bg-gray-700/50'>
                                <td
                                  colSpan={4}
                                  className='py-2 px-2 text-gray-600 dark:text-gray-300'
                                >
                                  Totales
                                </td>
                                <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                  {conv.total_cantidad}
                                </td>
                                <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                  {formatNum(conv.total_kilos)} kg
                                </td>
                                {esKilos && (
                                  <>
                                    <td className='py-2 px-2 text-right text-emerald-600 dark:text-emerald-400'>
                                      {formatNum(
                                        (conv.salidas || []).reduce(
                                          (sum, s) =>
                                            sum +
                                            parseFloat(
                                              s.peso_bascula_recepcion || 0,
                                            ),
                                          0,
                                        ),
                                      )}{" "}
                                      kg
                                    </td>
                                    <td className='py-2 px-2'></td>
                                  </>
                                )}
                                <td className='py-2 px-2 text-right text-blue-600 dark:text-blue-400'>
                                  {formatNum(conv.total_recibido_kg)} kg
                                </td>
                                <td className='py-2 px-2 text-right text-indigo-600 dark:text-indigo-400'>
                                  {esKilos ? (
                                    <>{formatNum(conv.total_producido_kg)} kg</>
                                  ) : (
                                    formatNum(conv.total_producido_cajas, 0)
                                  )}
                                </td>
                                <td className='py-2 px-2 text-right text-cyan-600 dark:text-cyan-400'>
                                  {formatNum(conv.total_embarcado_cajas, 0)}
                                </td>
                                <td className='py-2 px-2 text-right text-amber-600 dark:text-amber-400'>
                                  {formatNum(conv.total_rezaga_kg)} kg
                                </td>
                                <td className='py-2 px-2'></td>
                                <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                  {formatMoney(conv.monto_bruto)}
                                </td>
                              </tr>
                              {/* Resumen de rezaga */}
                              {conv.porcentaje_real_rezaga > 0 && (
                                <tr className='bg-amber-50/50 dark:bg-amber-900/10'>
                                  <td
                                    colSpan={esKilos ? 14 : 12}
                                    className='py-2 px-2'
                                  >
                                    <div className='flex flex-wrap items-center gap-x-6 gap-y-1 text-xs'>
                                      <span className='text-gray-500 dark:text-gray-400 font-medium'>
                                        Análisis de Rezaga:
                                      </span>
                                      <span className='text-gray-600 dark:text-gray-300'>
                                        Acordada:{" "}
                                        <strong>
                                          {conv.convenio?.porcentaje_rezaga}%
                                        </strong>
                                      </span>
                                      <span
                                        className={`font-medium ${conv.excedente_rezaga_pct > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}
                                      >
                                        Real:{" "}
                                        <strong>
                                          {conv.porcentaje_real_rezaga}%
                                        </strong>
                                      </span>
                                      {conv.excedente_rezaga_pct > 0 && (
                                        <span className='text-red-600 dark:text-red-400 font-medium'>
                                          Excedente:{" "}
                                          <strong>
                                            {conv.excedente_rezaga_pct}%
                                          </strong>
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )}
                              {/* Descuento por excedente */}
                              {conv.descuento_rezaga > 0 && (
                                <tr className='text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10'>
                                  <td
                                    colSpan={esKilos ? 13 : 11}
                                    className='py-1.5 px-2 text-right text-xs font-medium'
                                  >
                                    Descuento por excedente de rezaga (
                                    {conv.excedente_rezaga_pct}% sobre bruto)
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-xs font-bold'>
                                    -{formatMoney(conv.descuento_rezaga)}
                                  </td>
                                </tr>
                              )}
                              {/* Neto */}
                              <tr className='text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-900/10'>
                                <td
                                  colSpan={esKilos ? 13 : 11}
                                  className='py-2 px-2 text-right text-sm'
                                >
                                  Neto a Pagar
                                </td>
                                <td className='py-2 px-2 text-right text-sm'>
                                  {formatMoney(conv.monto_neto)}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        );
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TableroProductoresView;

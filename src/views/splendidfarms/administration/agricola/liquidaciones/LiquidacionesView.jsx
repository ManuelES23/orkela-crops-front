import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Receipt,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Search,
  X,
  Calculator,
  DollarSign,
  AlertTriangle,
  FileText,
  Package,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useLiquidaciones } from "../../../../../hooks/splendidfarms/administration/agricola/liquidaciones/useLiquidaciones";
import { useConveniosCompra } from "../../../../../hooks/splendidfarms/administration/agricola/convenios-compra/useConveniosCompra";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { LiquidacionFormModal } from "./LiquidacionFormModal";

const STATUS_COLORS = {
  borrador: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  revisada: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  aprobada:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  pagada:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  cancelada: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

const STATUS_LABELS = {
  borrador: "Borrador",
  revisada: "Revisada",
  aprobada: "Aprobada",
  pagada: "Pagada",
  cancelada: "Cancelada",
};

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

export const LiquidacionesView = () => {
  const {
    liquidaciones,
    cargando,
    cargarLiquidaciones,
    crearLiquidacion,
    actualizarLiquidacion,
    eliminarLiquidacion,
    recalcular,
  } = useLiquidaciones();
  const { cargarLista: cargarConveniosLista } = useConveniosCompra();
  const { temporadas, cargarTemporadas } = useTemporadas();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete, confirmAction } = useConfirm();

  const [mostrarModal, setMostrarModal] = useState(false);
  const [liquidacionSeleccionada, setLiquidacionSeleccionada] = useState(null);
  const [expandido, setExpandido] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroTemporada, setFiltroTemporada] = useState("");
  const [conveniosConsignacion, setConveniosConsignacion] = useState([]);

  useEffect(() => {
    cargarLiquidaciones();
    cargarTemporadas();
    cargarConveniosLista({ modalidad: "consignacion" }).then((data) => {
      setConveniosConsignacion(data || []);
    });
  }, []);

  // Filtrar
  const liquidacionesFiltradas = useMemo(() => {
    return liquidaciones.filter((l) => {
      if (filtroStatus && l.status !== filtroStatus) return false;
      if (filtroTemporada && String(l.temporada_id) !== filtroTemporada)
        return false;
      if (busqueda) {
        const term = busqueda.toLowerCase();
        const prodNombre =
          `${l.productor?.nombre || ""} ${l.productor?.apellido || ""}`.toLowerCase();
        const folio = (l.folio_liquidacion || "").toLowerCase();
        const folioConv = (
          l.convenio_compra?.folio_convenio || ""
        ).toLowerCase();
        return (
          prodNombre.includes(term) ||
          folio.includes(term) ||
          folioConv.includes(term)
        );
      }
      return true;
    });
  }, [liquidaciones, filtroStatus, filtroTemporada, busqueda]);

  const handleCrear = () => {
    setLiquidacionSeleccionada(null);
    setMostrarModal(true);
  };

  const handleEditar = (liquidacion) => {
    setLiquidacionSeleccionada(liquidacion);
    setMostrarModal(true);
  };

  const handleEliminar = async (liquidacion) => {
    if (liquidacion.status !== "borrador") {
      alert.error("Solo se pueden eliminar liquidaciones en borrador");
      return;
    }
    await confirmDelete(liquidacion.folio_liquidacion, async () => {
      try {
        await eliminarLiquidacion(liquidacion.id);
        alert.success("Liquidación eliminada exitosamente");
        if (expandido === liquidacion.id) setExpandido(null);
      } catch (err) {
        alert.error(err.message || "Error al eliminar");
      }
    });
  };

  const handleGuardar = async (datos) => {
    try {
      if (liquidacionSeleccionada) {
        await actualizarLiquidacion(liquidacionSeleccionada.id, datos);
        alert.success("Liquidación actualizada exitosamente");
      } else {
        await crearLiquidacion(datos);
        alert.success("Liquidación generada exitosamente");
      }
      setMostrarModal(false);
      setLiquidacionSeleccionada(null);
    } catch (err) {
      alert.error(err.message || "Error al guardar liquidación");
      throw err;
    }
  };

  const handleRecalcular = async (liquidacion) => {
    if (!["borrador", "revisada"].includes(liquidacion.status)) {
      alert.error(
        "Solo se pueden recalcular liquidaciones en borrador o revisadas",
      );
      return;
    }
    await confirmAction(
      "¿Recalcular esta liquidación? Se actualizarán los detalles desde las salidas de campo actuales.",
      async () => {
        try {
          await recalcular(liquidacion.id);
          alert.success("Liquidación recalculada exitosamente");
        } catch (err) {
          alert.error(err.message || "Error al recalcular");
        }
      },
    );
  };

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Receipt className='h-7 w-7 text-purple-600' />
              Liquidaciones de Consignación
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
              Cálculo y gestión de liquidaciones para convenios de consignación
            </p>
          </div>
          <button
            onClick={handleCrear}
            className='flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-700 transition-colors'
          >
            <Plus className='h-4 w-4' />
            Nueva Liquidación
          </button>
        </div>

        {/* Filtros */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
          <div className='relative lg:col-span-2'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
            <input
              type='text'
              placeholder='Buscar por folio, productor o convenio...'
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
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className='rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
          >
            <option value=''>Todos los estados</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Lista */}
        {cargando ? (
          <div className='flex justify-center py-12'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-purple-400 border-t-transparent' />
          </div>
        ) : liquidacionesFiltradas.length === 0 ? (
          <div className='rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-600'>
            <Receipt className='mx-auto h-12 w-12 text-gray-300 dark:text-gray-600' />
            <p className='mt-3 text-gray-500 dark:text-gray-400'>
              No se encontraron liquidaciones
            </p>
          </div>
        ) : (
          <div className='space-y-3'>
            {liquidacionesFiltradas.map((liq) => (
              <motion.div
                key={liq.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className='rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden'
              >
                {/* Row principal */}
                <div className='flex items-center gap-4 px-5 py-4'>
                  <button
                    onClick={() =>
                      setExpandido(expandido === liq.id ? null : liq.id)
                    }
                    className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  >
                    {expandido === liq.id ? (
                      <ChevronUp className='h-5 w-5' />
                    ) : (
                      <ChevronDown className='h-5 w-5' />
                    )}
                  </button>

                  <div className='min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-6 gap-2 items-center'>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Folio</span>
                      <p className='font-mono text-sm font-semibold text-gray-800 dark:text-white'>
                        {liq.folio_liquidacion}
                      </p>
                      <p className='text-xs text-gray-400 mt-0.5'>
                        Conv: {liq.convenio_compra?.folio_convenio}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Productor</span>
                      <p className='text-sm text-gray-700 dark:text-gray-300 truncate'>
                        {liq.productor?.nombre} {liq.productor?.apellido}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Período</span>
                      <p className='text-sm text-gray-700 dark:text-gray-300'>
                        {liq.periodo_inicio?.split("T")[0]} →{" "}
                        {liq.periodo_fin?.split("T")[0]}
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Salidas</span>
                      <p className='text-sm text-gray-700 dark:text-gray-300'>
                        {liq.total_salidas} ({liq.total_cantidad} uds)
                      </p>
                    </div>
                    <div className='sm:col-span-1'>
                      <span className='text-xs text-gray-400'>Monto Final</span>
                      <p className='text-sm font-semibold text-emerald-600 dark:text-emerald-400'>
                        {formatMoney(liq.monto_final)}
                      </p>
                      {liq.monto_ajustado !== null &&
                        liq.monto_ajustado !== undefined && (
                          <span className='text-xs text-amber-500 flex items-center gap-0.5'>
                            <AlertTriangle className='h-3 w-3' /> Ajustado
                          </span>
                        )}
                    </div>
                    <div className='sm:col-span-1 flex items-center gap-2'>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[liq.status]}`}
                      >
                        {STATUS_LABELS[liq.status]}
                      </span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className='flex gap-1'>
                    {["borrador", "revisada"].includes(liq.status) && (
                      <button
                        onClick={() => handleRecalcular(liq)}
                        className='rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-purple-600 dark:hover:bg-gray-700'
                        title='Recalcular'
                      >
                        <RefreshCw className='h-4 w-4' />
                      </button>
                    )}
                    {["borrador", "revisada"].includes(liq.status) && (
                      <button
                        onClick={() => handleEditar(liq)}
                        className='rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-gray-700'
                        title='Editar'
                      >
                        <Edit className='h-4 w-4' />
                      </button>
                    )}
                    {liq.status === "borrador" && (
                      <button
                        onClick={() => handleEliminar(liq)}
                        className='rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-700'
                        title='Eliminar'
                      >
                        <Trash2 className='h-4 w-4' />
                      </button>
                    )}
                  </div>
                </div>

                {/* Panel expandido: detalles */}
                <AnimatePresence>
                  {expandido === liq.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className='border-t border-gray-200 dark:border-gray-700'
                    >
                      <div className='px-5 py-4 bg-gray-50 dark:bg-gray-800/50'>
                        {/* Resumen financiero */}
                        <div className='grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4'>
                          <div className='rounded-lg bg-white dark:bg-gray-700 p-3 border border-gray-200 dark:border-gray-600'>
                            <p className='text-xs text-gray-400'>Total Kilos</p>
                            <p className='text-lg font-semibold text-gray-800 dark:text-white'>
                              {parseFloat(liq.total_kilos || 0).toLocaleString(
                                "es-MX",
                                { maximumFractionDigits: 2 },
                              )}{" "}
                              kg
                            </p>
                          </div>
                          <div className='rounded-lg bg-white dark:bg-gray-700 p-3 border border-gray-200 dark:border-gray-600'>
                            <p className='text-xs text-gray-400'>Monto Bruto</p>
                            <p className='text-lg font-semibold text-gray-800 dark:text-white'>
                              {formatMoney(liq.monto_bruto)}
                            </p>
                            {parseFloat(liq.descuento_rezaga || 0) > 0 && (
                              <p className='text-xs text-amber-600 dark:text-amber-400 mt-1'>
                                Rezaga ({liq.porcentaje_rezaga_aplicado}%): -
                                {formatMoney(liq.descuento_rezaga)}
                              </p>
                            )}
                          </div>
                          <div className='rounded-lg bg-white dark:bg-gray-700 p-3 border border-gray-200 dark:border-gray-600'>
                            <p className='text-xs text-gray-400'>
                              % Productor (
                              {parseFloat(liq.porcentaje_productor || 0)}%)
                            </p>
                            <p className='text-lg font-semibold text-blue-600 dark:text-blue-400'>
                              {formatMoney(liq.monto_productor_calculado)}
                            </p>
                          </div>
                          <div className='rounded-lg bg-white dark:bg-gray-700 p-3 border border-gray-200 dark:border-gray-600'>
                            <p className='text-xs text-gray-400 flex items-center gap-1'>
                              Monto Final
                              {liq.monto_ajustado !== null &&
                                liq.monto_ajustado !== undefined && (
                                  <AlertTriangle className='h-3 w-3 text-amber-500' />
                                )}
                            </p>
                            <p className='text-lg font-bold text-emerald-600 dark:text-emerald-400'>
                              {formatMoney(liq.monto_final)}
                            </p>
                          </div>
                        </div>

                        {/* Motivo de ajuste */}
                        {liq.motivo_ajuste && (
                          <div className='mb-4 rounded-lg bg-amber-50 border border-amber-200 p-3 dark:bg-amber-900/20 dark:border-amber-800'>
                            <p className='text-xs font-medium text-amber-700 dark:text-amber-400 flex items-center gap-1'>
                              <AlertTriangle className='h-3 w-3' />
                              Motivo del ajuste:
                            </p>
                            <p className='text-sm text-amber-600 dark:text-amber-300 mt-1'>
                              {liq.motivo_ajuste}
                            </p>
                          </div>
                        )}

                        {/* Tabla de detalles */}
                        <h4 className='text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3'>
                          <FileText className='h-4 w-4' />
                          Detalle de Salidas ({liq.detalles?.length || 0})
                        </h4>

                        {liq.detalles && liq.detalles.length > 0 ? (
                          <div className='overflow-x-auto'>
                            <table className='w-full text-sm'>
                              <thead>
                                <tr className='border-b border-gray-200 dark:border-gray-600 text-left'>
                                  <th className='py-2 px-3 text-xs font-medium text-gray-500'>
                                    Concepto
                                  </th>
                                  <th className='py-2 px-3 text-xs font-medium text-gray-500'>
                                    Tipo Carga
                                  </th>
                                  <th className='py-2 px-3 text-xs font-medium text-gray-500 text-right'>
                                    Cantidad
                                  </th>
                                  <th className='py-2 px-3 text-xs font-medium text-gray-500 text-right'>
                                    Peso (kg)
                                  </th>
                                  <th className='py-2 px-3 text-xs font-medium text-gray-500 text-right'>
                                    Precio Unit.
                                  </th>
                                  <th className='py-2 px-3 text-xs font-medium text-gray-500 text-right'>
                                    Subtotal
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {liq.detalles.map((det) => (
                                  <tr
                                    key={det.id}
                                    className='border-b border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                                  >
                                    <td className='py-2 px-3 text-gray-700 dark:text-gray-300'>
                                      {det.concepto}
                                    </td>
                                    <td className='py-2 px-3 text-gray-600 dark:text-gray-400'>
                                      {det.tipo_carga?.nombre || "—"}
                                    </td>
                                    <td className='py-2 px-3 text-right text-gray-700 dark:text-gray-300'>
                                      {parseFloat(
                                        det.cantidad || 0,
                                      ).toLocaleString("es-MX")}
                                    </td>
                                    <td className='py-2 px-3 text-right text-gray-700 dark:text-gray-300'>
                                      {parseFloat(
                                        det.peso_kg || 0,
                                      ).toLocaleString("es-MX", {
                                        maximumFractionDigits: 2,
                                      })}
                                    </td>
                                    <td className='py-2 px-3 text-right text-gray-700 dark:text-gray-300'>
                                      {formatMoney(det.precio_unitario)}
                                    </td>
                                    <td className='py-2 px-3 text-right font-medium text-gray-800 dark:text-white'>
                                      {formatMoney(det.subtotal)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className='rounded-lg border border-dashed border-gray-300 p-6 text-center dark:border-gray-600'>
                            <Package className='mx-auto h-8 w-8 text-gray-300 dark:text-gray-600' />
                            <p className='mt-2 text-sm text-gray-500 dark:text-gray-400'>
                              No hay salidas en este período
                            </p>
                          </div>
                        )}

                        {/* Notas */}
                        {liq.notas && (
                          <div className='mt-3 text-sm text-gray-500 dark:text-gray-400'>
                            <span className='font-medium'>Notas:</span>{" "}
                            {liq.notas}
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

        {/* Modal */}
        {mostrarModal && (
          <LiquidacionFormModal
            liquidacion={liquidacionSeleccionada}
            convenios={conveniosConsignacion}
            temporadas={temporadas}
            onGuardar={handleGuardar}
            onCerrar={() => {
              setMostrarModal(false);
              setLiquidacionSeleccionada(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

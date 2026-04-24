import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  Plus,
  Edit2,
  X,
  Search,
  User,
  RefreshCw,
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { UserPlus, Loader2 } from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useAbonos } from "../../../../../hooks/splendidfarms/administration/agricola/abonos";
import { useProductores } from "../../../../../hooks/splendidfarms/administration/agricola/productores";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import LoadingScreen from "../../../../../components/sistema/common/LoadingScreen";

const METODOS_PAGO = [
  { value: "transferencia", label: "Transferencia" },
  { value: "efectivo", label: "Efectivo" },
  { value: "cheque", label: "Cheque" },
  { value: "deposito", label: "Depósito" },
  { value: "otro", label: "Otro" },
];

const STATUS_COLORS_LIQ = {
  borrador: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  revisada: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  aprobada:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  pagada:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  cancelada: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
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

const formatDate = (v) => {
  if (!v) return "—";
  const [y, m, d] = String(v).split("T")[0].split("-");
  return `${d}/${m}/${y}`;
};

// ═══════════════════════════════════════════════════════════
// Modal de formulario (crear/editar abono)
// ═══════════════════════════════════════════════════════════
const AbonoFormModal = ({
  open,
  onClose,
  onSubmit,
  abono,
  productorId,
  productorNombre,
  temporadas,
}) => {
  const [form, setForm] = useState({
    fecha: new Date().toISOString().split("T")[0],
    monto: "",
    metodo_pago: "transferencia",
    referencia: "",
    notas: "",
    temporada_id: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (abono) {
      setForm({
        fecha: abono.fecha?.split("T")[0] || "",
        monto: abono.monto || "",
        metodo_pago: abono.metodo_pago || "transferencia",
        referencia: abono.referencia || "",
        notas: abono.notas || "",
        temporada_id: abono.temporada_id || "",
      });
    } else if (open) {
      setForm({
        fecha: new Date().toISOString().split("T")[0],
        monto: "",
        metodo_pago: "transferencia",
        referencia: "",
        notas: "",
        temporada_id: "",
      });
    }
  }, [abono, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.monto || parseFloat(form.monto) <= 0) return;
    setSubmitting(true);
    try {
      await onSubmit({
        productor_id: productorId,
        fecha: form.fecha,
        monto: parseFloat(form.monto),
        metodo_pago: form.metodo_pago,
        referencia: form.referencia || null,
        notas: form.notas || null,
        temporada_id: form.temporada_id || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='w-full max-w-xl rounded-xl bg-white dark:bg-gray-800 shadow-2xl'
      >
        <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
              <Wallet className='h-5 w-5 text-emerald-600' />
              {abono ? "Editar Abono" : "Nuevo Abono"}
            </h3>
            <p className='text-xs text-gray-500 dark:text-gray-400 mt-0.5'>
              Productor: <span className='font-medium'>{productorNombre}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className='rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-5 space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha *
              </label>
              <input
                type='date'
                required
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Monto *
              </label>
              <input
                type='number'
                step='0.01'
                min='0.01'
                required
                value={form.monto}
                onChange={(e) => setForm({ ...form, monto: e.target.value })}
                placeholder='0.00'
                className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Método de pago *
              </label>
              <select
                required
                value={form.metodo_pago}
                onChange={(e) =>
                  setForm({ ...form, metodo_pago: e.target.value })
                }
                className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
              >
                {METODOS_PAGO.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Referencia
              </label>
              <input
                type='text'
                value={form.referencia}
                onChange={(e) =>
                  setForm({ ...form, referencia: e.target.value })
                }
                placeholder='Folio, cheque, transferencia...'
                className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Temporada
              </label>
              <select
                value={form.temporada_id}
                onChange={(e) =>
                  setForm({ ...form, temporada_id: e.target.value })
                }
                className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
              >
                <option value=''>— Sin temporada específica —</option>
                {temporadas.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Notas
            </label>
            <textarea
              rows={2}
              value={form.notas}
              onChange={(e) => setForm({ ...form, notas: e.target.value })}
              className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
            />
          </div>

          <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={submitting}
              className='rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50'
            >
              {submitting ? "Guardando..." : abono ? "Actualizar" : "Registrar"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════
// Vista principal
// ═══════════════════════════════════════════════════════════
export const AbonosView = () => {
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const {
    estadoCuenta,
    cargando,
    crearAbono,
    actualizarAbono,
    cancelarAbono,
    cargarEstadoCuenta,
  } = useAbonos();

  const { productores } = useProductores();
  const { crearProductor } = useProductores();
  const { temporadas, cargarTemporadas } = useTemporadas();

  const [busquedaProd, setBusquedaProd] = useState("");
  const [productorSeleccionado, setProductorSeleccionado] = useState(null);
  const [filtroTemporadaId, setFiltroTemporadaId] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [abonoEditar, setAbonoEditar] = useState(null);
  const [mostrarModalProductor, setMostrarModalProductor] = useState(false);
  const [formNuevoProd, setFormNuevoProd] = useState({
    tipo: "externo",
    nombre: "",
    apellido: "",
    telefono: "",
  });
  const [guardandoProd, setGuardandoProd] = useState(false);

  useEffect(() => {
    cargarTemporadas();
  }, []);

  useEffect(() => {
    if (!productorSeleccionado) return;
    cargarEstadoCuenta(productorSeleccionado.id, {
      temporadaId: filtroTemporadaId || null,
    });
  }, [productorSeleccionado, filtroTemporadaId]);

  const productoresFiltrados = useMemo(() => {
    const term = busquedaProd.toLowerCase().trim();
    if (!term) return productores;
    return productores.filter((p) =>
      `${p.nombre} ${p.apellido || ""}`.toLowerCase().includes(term),
    );
  }, [productores, busquedaProd]);

  const handleSeleccionarProd = (p) => {
    setProductorSeleccionado(p);
  };

  const handleNuevo = () => {
    setAbonoEditar(null);
    setMostrarModal(true);
  };

  const handleEditar = (abono) => {
    setAbonoEditar(abono);
    setMostrarModal(true);
  };

  const handleGuardar = async (datos) => {
    try {
      if (abonoEditar) {
        await actualizarAbono(abonoEditar.id, datos);
        alert.success("Abono actualizado");
      } else {
        await crearAbono(datos);
        alert.success("Abono registrado");
      }
      setMostrarModal(false);
      setAbonoEditar(null);
      // refrescar estado de cuenta
      cargarEstadoCuenta(productorSeleccionado.id, {
        temporadaId: filtroTemporadaId || null,
      });
    } catch (err) {
      alert.error(err.message || "Error al guardar");
      throw err;
    }
  };

  const handleCancelar = async (abono) => {
    await confirmDelete(
      `Cancelar abono ${abono.folio_abono} por ${formatMoney(abono.monto)}?`,
      async () => {
        try {
          await cancelarAbono(abono.id);
          alert.success("Abono cancelado");
          cargarEstadoCuenta(productorSeleccionado.id, {
            temporadaId: filtroTemporadaId || null,
          });
        } catch (err) {
          alert.error(err.message || "Error al cancelar");
        }
      },
    );
  };

  const handleCrearProductor = async (e) => {
    e.preventDefault();
    if (!formNuevoProd.nombre.trim()) return;
    setGuardandoProd(true);
    try {
      const nuevo = await crearProductor({
        tipo: formNuevoProd.tipo,
        nombre: formNuevoProd.nombre.trim(),
        apellido: formNuevoProd.apellido.trim() || null,
        telefono: formNuevoProd.telefono.trim() || null,
        is_active: true,
      });
      setProductorSeleccionado(nuevo);
      setMostrarModalProductor(false);
      alert.success(`Productor "${nuevo.nombre}" creado y seleccionado`);
    } catch (err) {
      alert.error(err.message || "Error al crear productor");
    } finally {
      setGuardandoProd(false);
    }
  };

  const refrescar = () => {
    if (productorSeleccionado) {
      cargarEstadoCuenta(productorSeleccionado.id, {
        temporadaId: filtroTemporadaId || null,
      });
    }
  };

  const resumen = estadoCuenta?.resumen;
  const movimientos = estadoCuenta?.movimientos || [];
  const abonos = estadoCuenta?.abonos || [];
  const liquidaciones = estadoCuenta?.liquidaciones || [];

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
              <Wallet className='h-7 w-7 text-emerald-600' />
              {submodule?.name || "Abonos a Productores"}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
              Estado de cuenta, abonos anticipados y control de saldos por
              productor
            </p>
          </div>
          {productorSeleccionado && (
            <div className='flex gap-2'>
              <button
                onClick={refrescar}
                className='flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                title='Refrescar'
              >
                <RefreshCw className='h-4 w-4' />
              </button>
              <button
                onClick={handleNuevo}
                className='flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700'
              >
                <Plus className='h-4 w-4' />
                Nuevo Abono
              </button>
            </div>
          )}
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
          {/* Panel izquierdo: lista de productores */}
          <div className='lg:col-span-1'>
            <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden'>
              <div className='p-3 border-b border-gray-200 dark:border-gray-700'>
                <div className='flex gap-2'>
                  <div className='relative flex-1'>
                    <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
                    <input
                      type='text'
                      value={busquedaProd}
                      onChange={(e) => setBusquedaProd(e.target.value)}
                      placeholder='Buscar productor...'
                      className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
                    />
                  </div>
                  <button
                    onClick={() => {
                      setFormNuevoProd({
                        tipo: "externo",
                        nombre: "",
                        apellido: "",
                        telefono: "",
                      });
                      setMostrarModalProductor(true);
                    }}
                    title='Nuevo productor'
                    className='flex items-center justify-center h-9 w-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shrink-0'
                  >
                    <UserPlus className='h-4 w-4' />
                  </button>
                </div>
              </div>
              <div className='max-h-[560px] overflow-y-auto'>
                {productoresFiltrados.length === 0 ? (
                  <div className='p-6 text-center text-sm text-gray-500 dark:text-gray-400'>
                    Sin productores
                  </div>
                ) : (
                  productoresFiltrados.map((p) => {
                    const selected = productorSeleccionado?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleSeleccionarProd(p)}
                        className={`w-full text-left px-4 py-3 border-b border-gray-100 dark:border-gray-700/50 transition-colors ${
                          selected
                            ? "bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-l-emerald-600"
                            : "hover:bg-gray-50 dark:hover:bg-gray-700/50"
                        }`}
                      >
                        <div className='flex items-center gap-3'>
                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-full ${
                              selected
                                ? "bg-emerald-600 text-white"
                                : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                            }`}
                          >
                            <User className='h-4 w-4' />
                          </div>
                          <div className='min-w-0'>
                            <div className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                              {p.nombre} {p.apellido || ""}
                            </div>
                            <div className='text-xs text-gray-500 dark:text-gray-400 capitalize'>
                              {p.tipo || "productor"}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Panel derecho: estado de cuenta */}
          <div className='lg:col-span-3 space-y-6'>
            {!productorSeleccionado ? (
              <div className='rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-16 text-center'>
                <User className='h-12 w-12 mx-auto text-gray-400 mb-3' />
                <p className='text-gray-600 dark:text-gray-400'>
                  Selecciona un productor para ver su estado de cuenta
                </p>
              </div>
            ) : cargando && !estadoCuenta ? (
              <LoadingScreen message='Cargando estado de cuenta...' />
            ) : (
              <>
                {/* Filtro por temporada */}
                <div className='flex items-center gap-3'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                    Temporada:
                  </label>
                  <select
                    value={filtroTemporadaId}
                    onChange={(e) => setFiltroTemporadaId(e.target.value)}
                    className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
                  >
                    <option value=''>Todas</option>
                    {temporadas.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Resumen */}
                {resumen && (
                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
                    <SummaryCard
                      label='Deuda por liquidaciones'
                      value={formatMoney(resumen.total_deuda)}
                      icon={TrendingUp}
                      color='amber'
                      detail={`${resumen.total_liquidaciones} liquidaciones`}
                    />
                    <SummaryCard
                      label='Abonos aplicados'
                      value={formatMoney(resumen.total_abonos)}
                      icon={Wallet}
                      color='emerald'
                    />
                    <SummaryCard
                      label='Saldo a pagar'
                      value={formatMoney(resumen.saldo_a_pagar)}
                      icon={DollarSign}
                      color={resumen.saldo_a_pagar > 0 ? "red" : "gray"}
                    />
                    <SummaryCard
                      label='Saldo a favor'
                      value={formatMoney(resumen.saldo_a_favor)}
                      icon={TrendingDown}
                      color={resumen.saldo_a_favor > 0 ? "blue" : "gray"}
                      detail={
                        resumen.saldo_a_favor > 0
                          ? "Crédito del productor"
                          : undefined
                      }
                    />
                  </div>
                )}

                {/* Tabla de movimientos */}
                <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden'>
                  <div className='px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2'>
                    <FileText className='h-5 w-5 text-gray-500' />
                    <h3 className='font-semibold text-gray-900 dark:text-white'>
                      Movimientos
                    </h3>
                  </div>
                  <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                      <thead className='bg-gray-50 dark:bg-gray-900/50'>
                        <tr>
                          <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
                            Fecha
                          </th>
                          <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
                            Tipo
                          </th>
                          <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
                            Folio
                          </th>
                          <th className='px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
                            Concepto
                          </th>
                          <th className='px-4 py-3 text-right text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider'>
                            Cargo
                          </th>
                          <th className='px-4 py-3 text-right text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider'>
                            Abono
                          </th>
                          <th className='px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
                            Status
                          </th>
                          <th className='px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                        {movimientos.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className='px-4 py-12 text-center text-gray-500 dark:text-gray-400'
                            >
                              <AlertCircle className='h-8 w-8 mx-auto mb-2 text-gray-400' />
                              Sin movimientos registrados
                            </td>
                          </tr>
                        ) : (
                          movimientos.map((m) => {
                            const abonoFull =
                              m.tipo === "abono"
                                ? abonos.find((a) => a.id === m.id)
                                : null;
                            return (
                              <tr
                                key={`${m.tipo}-${m.id}`}
                                className='hover:bg-gray-50 dark:hover:bg-gray-700/40'
                              >
                                <td className='px-4 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap'>
                                  <div className='flex items-center gap-1.5'>
                                    <Calendar className='h-3.5 w-3.5 text-gray-400' />
                                    {formatDate(m.fecha)}
                                  </div>
                                </td>
                                <td className='px-4 py-3'>
                                  <span
                                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                      m.tipo === "abono"
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                    }`}
                                  >
                                    {m.tipo === "abono"
                                      ? "Abono"
                                      : "Liquidación"}
                                  </span>
                                </td>
                                <td className='px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300'>
                                  {m.folio}
                                </td>
                                <td className='px-4 py-3 text-gray-600 dark:text-gray-400'>
                                  {m.concepto}
                                </td>
                                <td className='px-4 py-3 text-right font-medium text-amber-700 dark:text-amber-400'>
                                  {m.cargo > 0 ? formatMoney(m.cargo) : "—"}
                                </td>
                                <td className='px-4 py-3 text-right font-medium text-emerald-700 dark:text-emerald-400'>
                                  {m.abono > 0 ? formatMoney(m.abono) : "—"}
                                </td>
                                <td className='px-4 py-3 text-center'>
                                  {m.tipo === "liquidacion" && (
                                    <span
                                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                        STATUS_COLORS_LIQ[m.status] ||
                                        "bg-gray-100 text-gray-700"
                                      }`}
                                    >
                                      {m.status}
                                    </span>
                                  )}
                                </td>
                                <td className='px-4 py-3 text-right'>
                                  {m.tipo === "abono" && abonoFull && (
                                    <div className='flex gap-1 justify-end'>
                                      <button
                                        onClick={() => handleEditar(abonoFull)}
                                        className='p-1.5 rounded text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30'
                                        title='Editar'
                                      >
                                        <Edit2 className='h-3.5 w-3.5' />
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleCancelar(abonoFull)
                                        }
                                        className='p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30'
                                        title='Cancelar'
                                      >
                                        <Trash2 className='h-3.5 w-3.5' />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Detalle opcional: liquidaciones pendientes */}
                {liquidaciones.length > 0 && (
                  <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden'>
                    <div className='px-5 py-4 border-b border-gray-200 dark:border-gray-700'>
                      <h3 className='font-semibold text-gray-900 dark:text-white'>
                        Liquidaciones del productor
                      </h3>
                    </div>
                    <div className='overflow-x-auto'>
                      <table className='w-full text-sm'>
                        <thead className='bg-gray-50 dark:bg-gray-900/50'>
                          <tr>
                            <th className='px-4 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase'>
                              Folio
                            </th>
                            <th className='px-4 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase'>
                              Convenio
                            </th>
                            <th className='px-4 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase'>
                              Periodo
                            </th>
                            <th className='px-4 py-2 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase'>
                              Monto final
                            </th>
                            <th className='px-4 py-2 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase'>
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                          {liquidaciones.map((l) => (
                            <tr
                              key={l.id}
                              className='hover:bg-gray-50 dark:hover:bg-gray-700/40'
                            >
                              <td className='px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300'>
                                {l.folio_liquidacion}
                              </td>
                              <td className='px-4 py-2 text-gray-700 dark:text-gray-300'>
                                {l.convenio_compra?.folio_convenio || "—"}
                              </td>
                              <td className='px-4 py-2 text-gray-600 dark:text-gray-400'>
                                {formatDate(l.periodo_inicio)} —{" "}
                                {formatDate(l.periodo_fin)}
                              </td>
                              <td className='px-4 py-2 text-right font-medium text-gray-900 dark:text-white'>
                                {formatMoney(l.monto_final)}
                              </td>
                              <td className='px-4 py-2 text-center'>
                                <span
                                  className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                    STATUS_COLORS_LIQ[l.status] ||
                                    "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {l.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mostrarModal && productorSeleccionado && (
          <AbonoFormModal
            open={mostrarModal}
            onClose={() => {
              setMostrarModal(false);
              setAbonoEditar(null);
            }}
            onSubmit={handleGuardar}
            abono={abonoEditar}
            productorId={productorSeleccionado.id}
            productorNombre={`${productorSeleccionado.nombre} ${productorSeleccionado.apellido || ""}`}
            temporadas={temporadas}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mostrarModalProductor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className='w-full max-w-sm rounded-xl bg-white dark:bg-gray-800 shadow-2xl'
            >
              <div className='flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700'>
                <h3 className='text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
                  <UserPlus className='h-5 w-5 text-emerald-600' />
                  Nuevo Productor
                </h3>
                <button
                  onClick={() => setMostrarModalProductor(false)}
                  className='rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                >
                  <X className='h-4 w-4' />
                </button>
              </div>
              <form onSubmit={handleCrearProductor} className='p-5 space-y-3'>
                <div className='grid grid-cols-2 gap-2'>
                  {["externo", "interno"].map((t) => (
                    <button
                      key={t}
                      type='button'
                      onClick={() =>
                        setFormNuevoProd((prev) => ({ ...prev, tipo: t }))
                      }
                      className={`py-2 rounded-lg border-2 text-sm font-medium transition-all capitalize ${
                        formNuevoProd.tipo === t
                          ? t === "externo"
                            ? "border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300"
                            : "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300"
                          : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300"
                      }`}
                    >
                      {t === "externo"
                        ? "Proveedor externo"
                        : "Producción propia"}
                    </button>
                  ))}
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Nombre <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    value={formNuevoProd.nombre}
                    onChange={(e) =>
                      setFormNuevoProd((prev) => ({
                        ...prev,
                        nombre: e.target.value,
                      }))
                    }
                    placeholder='Nombre del productor'
                    className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
                    autoFocus
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Apellido
                  </label>
                  <input
                    type='text'
                    value={formNuevoProd.apellido}
                    onChange={(e) =>
                      setFormNuevoProd((prev) => ({
                        ...prev,
                        apellido: e.target.value,
                      }))
                    }
                    placeholder='Apellido'
                    className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Teléfono
                  </label>
                  <input
                    type='tel'
                    value={formNuevoProd.telefono}
                    onChange={(e) =>
                      setFormNuevoProd((prev) => ({
                        ...prev,
                        telefono: e.target.value,
                      }))
                    }
                    placeholder='Teléfono de contacto'
                    className='w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500'
                  />
                </div>
                <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
                  <button
                    type='button'
                    onClick={() => setMostrarModalProductor(false)}
                    className='rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  >
                    Cancelar
                  </button>
                  <button
                    type='submit'
                    disabled={guardandoProd}
                    className='flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50'
                  >
                    {guardandoProd ? (
                      <Loader2 className='h-4 w-4 animate-spin' />
                    ) : null}
                    {guardandoProd ? "Creando..." : "Crear y seleccionar"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════
// Card de resumen
// ═══════════════════════════════════════════════════════════
const COLOR_MAP = {
  amber: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800",
    icon: "text-amber-600 dark:text-amber-400",
    text: "text-amber-700 dark:text-amber-300",
  },
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    icon: "text-emerald-600 dark:text-emerald-400",
    text: "text-emerald-700 dark:text-emerald-300",
  },
  red: {
    bg: "bg-red-50 dark:bg-red-900/20",
    border: "border-red-200 dark:border-red-800",
    icon: "text-red-600 dark:text-red-400",
    text: "text-red-700 dark:text-red-300",
  },
  blue: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200 dark:border-blue-800",
    icon: "text-blue-600 dark:text-blue-400",
    text: "text-blue-700 dark:text-blue-300",
  },
  gray: {
    bg: "bg-gray-50 dark:bg-gray-800",
    border: "border-gray-200 dark:border-gray-700",
    icon: "text-gray-500 dark:text-gray-400",
    text: "text-gray-700 dark:text-gray-300",
  },
};

const SummaryCard = ({ label, value, icon: Icon, color = "gray", detail }) => {
  const c = COLOR_MAP[color] || COLOR_MAP.gray;
  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-4`}>
      <div className='flex items-start justify-between mb-2'>
        <span className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider'>
          {label}
        </span>
        <Icon className={`h-4 w-4 ${c.icon}`} />
      </div>
      <div className={`text-xl font-bold ${c.text}`}>{value}</div>
      {detail && (
        <div className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
          {detail}
        </div>
      )}
    </div>
  );
};

export default AbonosView;

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  ShoppingCart,
  Search,
  X,
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
} from "lucide-react";
import { useVentaRezagaEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { useEntidadesEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/cosecha/useEntidadesEmpaque";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  Card,
  DynamicIcon,
  LoadingScreen,
} from "../../../../../components/sistema";
import { exportRowsToExcel } from "../../../../../utils/excelExport";

const statusConfig = {
  pendiente: {
    label: "Pendiente",
    bg: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300",
  },
  pagada: {
    label: "Pagada",
    bg: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  cancelada: {
    label: "Cancelada",
    bg: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
};

const getTodayLocalISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const VentaRezagaFormModal = ({
  isOpen,
  onClose,
  venta,
  onSave,
  entidades,
}) => {
  const [formData, setFormData] = useState({
    entityId: "",
    comprador: "",
    fechaVenta: getTodayLocalISO(),
    totalPesoKg: "",
    precioKg: "",
    montoTotal: "",
    status: "pendiente",
    observaciones: "",
    detalles: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (venta) {
      setFormData({
        entityId: venta.entityId || "",
        comprador: venta.comprador || "",
        fechaVenta: venta.fechaVenta
          ? String(venta.fechaVenta).split("T")[0]
          : "",
        totalPesoKg: venta.totalPesoKg || "",
        precioKg: venta.precioKg || "",
        montoTotal: venta.montoTotal || "",
        status: venta.status || "pendiente",
        observaciones: venta.observaciones || "",
        detalles:
          venta.detalles?.map((d) => ({
            rezagaId: d.rezagaId,
            pesoKg: d.pesoKg,
            precioKg: d.precioKg,
            monto: d.monto,
          })) || [],
      });
    } else {
      setFormData({
        entityId: entidades[0]?.id || "",
        comprador: "",
        fechaVenta: getTodayLocalISO(),
        totalPesoKg: "",
        precioKg: "",
        montoTotal: "",
        status: "pendiente",
        observaciones: "",
        detalles: [],
      });
    }
  }, [venta, entidades, isOpen]);

  // Auto-calculate total
  useEffect(() => {
    const peso = parseFloat(formData.totalPesoKg) || 0;
    const precio = parseFloat(formData.precioKg) || 0;
    if (peso > 0 && precio > 0) {
      setFormData((prev) => ({
        ...prev,
        montoTotal: (peso * precio).toFixed(2),
      }));
    }
  }, [formData.totalPesoKg, formData.precioKg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]'
      >
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-rose-50 to-rose-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {venta ? "Editar Salida" : "Nueva Salida de Rezaga"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white/60 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <X className='w-6 h-6' />
          </button>
        </div>
        <form onSubmit={handleSubmit} className='p-6 space-y-4 overflow-y-auto'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Planta <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.entityId}
                onChange={(e) =>
                  setFormData({ ...formData, entityId: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              >
                <option value=''>Seleccionar...</option>
                {entidades.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Comprador <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                value={formData.comprador}
                onChange={(e) =>
                  setFormData({ ...formData, comprador: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha <span className='text-red-500'>*</span>
              </label>
              <input
                type='date'
                value={formData.fechaVenta}
                onChange={(e) =>
                  setFormData({ ...formData, fechaVenta: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Peso Total (kg) <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.totalPesoKg}
                onChange={(e) =>
                  setFormData({ ...formData, totalPesoKg: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Precio / kg <span className='text-red-500'>*</span>
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.precioKg}
                onChange={(e) =>
                  setFormData({ ...formData, precioKg: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Monto Total
              </label>
              <input
                type='number'
                step='0.01'
                min='0'
                value={formData.montoTotal}
                readOnly
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg bg-gray-100 cursor-not-allowed'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Estado
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
              >
                <option value='pendiente'>Pendiente</option>
                <option value='pagada'>Pagada</option>
                <option value='cancelada'>Cancelada</option>
              </select>
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Observaciones
            </label>
            <textarea
              value={formData.observaciones}
              onChange={(e) =>
                setFormData({ ...formData, observaciones: e.target.value })
              }
              rows={3}
              className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
            />
          </div>
        </form>
        <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='px-6 py-2.5 bg-linear-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white rounded-lg transition-all font-medium disabled:opacity-50 shadow-lg shadow-rose-600/20'
          >
            {saving ? "Guardando..." : venta ? "Actualizar" : "Registrar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export function VentaRezagaEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { ventas, loading, createVenta, updateVenta, deleteVenta } =
    useVentaRezagaEmpaque(temporadaActiva?.id, empaqueActivo?.id);
  const { entidades } = useEntidadesEmpaque();
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [collapsedDays, setCollapsedDays] = useState({});

  const toggleDay = (key) =>
    setCollapsedDays((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };
  const handleEdit = (v) => {
    setSelected(v);
    setModalOpen(true);
  };
  const handleDelete = (v) => {
    confirmDelete(`Venta ${v.folioVenta}`, async () => {
      await deleteVenta(v.id);
      alert.success("Venta eliminada");
    });
  };
  const handleSave = async (data) => {
    if (selected) {
      await updateVenta(selected.id, data);
      alert.success("Venta actualizada");
    } else {
      await createVenta(data);
      alert.success("Venta registrada");
    }
    setModalOpen(false);
  };

  const filtered = ventas.filter(
    (v) =>
      v.folioVenta?.toLowerCase().includes(search.toLowerCase()) ||
      v.comprador?.toLowerCase().includes(search.toLowerCase()),
  );

  const totalMonto = filtered.reduce(
    (a, v) => a + (parseFloat(v.montoTotal) || 0),
    0,
  );

  const groupedByDay = useMemo(() => {
    const groups = {};
    filtered.forEach((v) => {
      const key = v.fechaVenta
        ? String(v.fechaVenta).split("T")[0]
        : "sin-fecha";
      (groups[key] ||= []).push(v);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const handleExportExcel = () => {
    const rows = filtered.map((v) => ({
      Folio: v.folioVenta || "",
      Fecha: v.fechaVenta || "",
      Comprador: v.comprador || "",
      "Total Peso (kg)": Number(v.totalPesoKg || 0),
      "Total Cajas": Number(v.totalCajas || v.total_cajas || 0),
      "Precio (kg)": Number(v.precioKg || 0),
      Monto: Number(v.montoTotal || 0),
      Estado: statusConfig[v.status]?.label || v.status || "",
      Observaciones: v.observaciones || "",
    }));

    const ok = exportRowsToExcel({
      rows,
      fileName: `venta_rezaga_${getTodayLocalISO()}.xlsx`,
      sheetName: "VentaRezaga",
      emptyMessage: "No hay ventas de rezaga para exportar",
      alert,
    });

    if (ok) alert.success("Ventas de rezaga exportadas a Excel");
  };

  const formatDiaGrupo = (key) => {
    if (key === "sin-fecha") return "Sin fecha";
    const [y, m, d] = key.split("-");
    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ];
    const meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    const date = new Date(+y, +m - 1, +d);
    return `${dias[date.getDay()]} ${+d} ${meses[+m - 1]} ${y}`;
  };

  if (!temporadaActiva)
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-12 text-center'>
          <Calendar className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            Selecciona una temporada
          </p>
        </Card>
      </div>
    );
  if (loading && ventas.length === 0)
    return <LoadingScreen message='Cargando ventas de rezaga...' />;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg shadow-rose-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ShoppingCart"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Salida de Rezaga"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {ventas.length} ventas · $
              {totalMonto.toLocaleString("es-MX", { minimumFractionDigits: 2 })}{" "}
              MXN
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={handleExportExcel}
            disabled={filtered.length === 0}
            className='flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Download className='w-4 h-4' /> Exportar Excel
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white rounded-xl shadow-lg shadow-rose-600/20 transition-all hover:shadow-xl hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' /> Nueva Venta
          </button>
        </div>
      </div>

      <Card className='p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Buscar por folio, comprador...'
            className='w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-rose-500'
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className='p-12 text-center'>
          <ShoppingCart className='w-12 h-12 mx-auto mb-4 text-gray-400 opacity-50' />
          <p className='text-gray-500 dark:text-gray-400'>
            {search ? "Sin resultados" : "No hay ventas de rezaga"}
          </p>
        </Card>
      ) : (
        <div className='space-y-3'>
          {groupedByDay.map(([dateKey, items]) => {
            const isCollapsed = collapsedDays[dateKey];
            const dayMonto = items.reduce(
              (a, v) => a + (parseFloat(v.montoTotal) || 0),
              0,
            );
            return (
              <Card key={dateKey} className='overflow-hidden'>
                <button
                  onClick={() => toggleDay(dateKey)}
                  className='w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left'
                >
                  <div className='flex items-center gap-3'>
                    {isCollapsed ? (
                      <ChevronRight className='w-4 h-4 text-gray-400' />
                    ) : (
                      <ChevronDown className='w-4 h-4 text-gray-400' />
                    )}
                    <span className='font-semibold text-gray-800 dark:text-white text-sm'>
                      {formatDiaGrupo(dateKey)}
                    </span>
                    <span className='text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full'>
                      {items.length} venta{items.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className='text-xs font-semibold text-rose-600 dark:text-rose-400'>
                    $
                    {dayMonto.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden'
                    >
                      <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                          <thead className='bg-gray-50/50 dark:bg-gray-700/30'>
                            <tr>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Folio
                              </th>
                              <th className='px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Comprador
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Peso (kg)
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Precio/kg
                              </th>
                              <th className='px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Monto Total
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Estado
                              </th>
                              <th className='px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400 text-xs'>
                                Acciones
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-100 dark:divide-gray-700'>
                            {items.map((v) => {
                              const sc =
                                statusConfig[v.status] ||
                                statusConfig.pendiente;
                              return (
                                <tr
                                  key={v.id}
                                  className='hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                                >
                                  <td className='px-3 py-2.5 font-mono text-xs font-medium text-rose-600 dark:text-rose-400'>
                                    {v.folioVenta}
                                  </td>
                                  <td className='px-3 py-2.5 text-gray-900 dark:text-white'>
                                    {v.comprador}
                                  </td>
                                  <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                                    {parseFloat(
                                      v.totalPesoKg || 0,
                                    ).toLocaleString("es-MX", {
                                      minimumFractionDigits: 1,
                                    })}
                                  </td>
                                  <td className='px-3 py-2.5 text-right text-gray-700 dark:text-gray-300'>
                                    $
                                    {parseFloat(v.precioKg || 0).toLocaleString(
                                      "es-MX",
                                      { minimumFractionDigits: 2 },
                                    )}
                                  </td>
                                  <td className='px-3 py-2.5 text-right font-medium text-gray-900 dark:text-white'>
                                    $
                                    {parseFloat(
                                      v.montoTotal || 0,
                                    ).toLocaleString("es-MX", {
                                      minimumFractionDigits: 2,
                                    })}
                                  </td>
                                  <td className='px-3 py-2.5 text-center'>
                                    <span
                                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${sc.bg}`}
                                    >
                                      {sc.label}
                                    </span>
                                  </td>
                                  <td className='px-3 py-2.5'>
                                    <div className='flex items-center justify-center gap-1'>
                                      <button
                                        onClick={() => handleEdit(v)}
                                        className='p-1.5 hover:bg-rose-100 dark:hover:bg-rose-900 rounded-lg text-rose-600'
                                        title='Editar'
                                      >
                                        <Edit className='w-4 h-4' />
                                      </button>
                                      <button
                                        onClick={() => handleDelete(v)}
                                        className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600'
                                        title='Eliminar'
                                      >
                                        <Trash2 className='w-4 h-4' />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      )}

      <VentaRezagaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        venta={selected}
        onSave={handleSave}
        entidades={entidades}
      />
    </div>
  );
}

export default VentaRezagaEmpaqueView;

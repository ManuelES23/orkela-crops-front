import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { LayoutDashboard, Search } from "lucide-react";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useDashboardEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { Button, Card, LoadingScreen } from "../../../../../components/sistema";

const PAGE_SIZES = [10, 25, 50, 100];
const PRODUCER_TARGET_REGEX = /daniell?a/i;

const toNum = (value) => Number(value || 0) || 0;

const toIsoDayMX = (value) => {
  if (!value) return "";
  const raw = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw.split("T")[0] || "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
  }).format(date);
};

const formatInt = (value) =>
  Math.round(toNum(value)).toLocaleString("es-MX", {
    maximumFractionDigits: 0,
  });

const formatPercent = (value) => `${toNum(value).toFixed(2)} %`;

const normalizeText = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const isTargetProducerName = (value) => {
  const normalized = normalizeText(value);
  if (!normalized) return false;
  return PRODUCER_TARGET_REGEX.test(normalized);
};

const getProducerCandidates = (item) => {
  const direct = item?.productor;
  const recepcion = item?.recepcion?.productor;
  const proceso = item?.proceso?.productor;
  const salidaCampo = item?.salidaCampo?.productor;

  const sourceList = [direct, recepcion, proceso, salidaCampo].filter(Boolean);

  const names = sourceList.flatMap((p) => [
    p?.nombreCompleto,
    p?.fullName,
    [p?.nombre, p?.apellido].filter(Boolean).join(" "),
    p?.name,
  ]);

  return names.filter(Boolean);
};

const isTargetProducerRecord = (item) =>
  getProducerCandidates(item).some((name) => isTargetProducerName(name));

const getConsumidoCantidad = (item) =>
  toNum(item?.cantidadCuartoFrio ?? item?.cantidad_cuarto_frio) +
  toNum(item?.cantidadFresco ?? item?.cantidad_fresco);

export function DashboardDaniellaView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { raw, loading, error } = useDashboardEmpaque(
    temporadaActiva?.id,
    empaqueActivo?.id,
    empaqueActivo,
  );

  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [sortAsc, setSortAsc] = useState(true);

  const dailyRows = useMemo(() => {
    const map = {};
    const todayMX = toIsoDayMX(new Date().toISOString());

    (raw.recepciones || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const day = toIsoDayMX(
        item.fechaRecepcion || item.fecha || item.createdAt,
      );
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      const loteNombre =
        item?.lote?.nombre ||
        item?.lote?.numeroLote ||
        item?.loteNombre ||
        item?.lote_producto_terminado ||
        item?.loteProductoTerminado;

      if (loteNombre) map[day].lotes.add(String(loteNombre));

      map[day].cajasRecibidas += toNum(
        item.cantidadRecibida || item.cantidad_recibida,
      );
    });

    (raw.procesos || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const consumido = getConsumidoCantidad(item);
      const isConsumido =
        item?.status === "procesado" ||
        (item?.status === "en_proceso" && consumido > 0);
      if (!isConsumido) return;

      const day = toIsoDayMX(
        item.fechaProceso || item.fecha_proceso || item.fecha || item.createdAt,
      );
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      map[day].cajasProcesadas += consumido;
    });

    (raw.producciones || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const day = toIsoDayMX(
        item.fechaProduccion ||
          item.fecha_produccion ||
          item.fecha ||
          item.createdAt,
      );
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      map[day].cajasEmpacadas += toNum(item.totalCajas || item.total_cajas);
    });

    (raw.rezagas || []).forEach((item) => {
      if (!isTargetProducerRecord(item)) return;

      const day = toIsoDayMX(item.fecha || item.createdAt);
      if (!day) return;
      if (day > todayMX) return;

      if (!map[day]) {
        map[day] = {
          fechaRecepcion: day,
          lotes: new Set(),
          cajasRecibidas: 0,
          cajasProcesadas: 0,
          cajasEmpacadas: 0,
          cajasRezagadas: 0,
        };
      }

      map[day].cajasRezagadas += toNum(
        item.totalCajas ||
          item.total_cajas ||
          item.cantidadCajas ||
          item.cantidad_cajas,
      );
    });

    const baseRows = Object.values(map)
      .sort((a, b) => a.fechaRecepcion.localeCompare(b.fechaRecepcion))
      .map((item) => {
        const porcentajeRezaga =
          item.cajasProcesadas > 0
            ? (item.cajasRezagadas / item.cajasProcesadas) * 100
            : 0;

        return {
          ...item,
          lote: item.lotes.size
            ? Array.from(item.lotes).slice(0, 3).join(", ")
            : "Sin lote",
          porcentajeRezaga,
        };
      });

    let acumulado = 0;
    return baseRows.map((item) => {
      acumulado += item.cajasEmpacadas;
      return {
        ...item,
        acumuladoCajasEmpacadas: acumulado,
      };
    });
  }, [raw]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return dailyRows;

    return dailyRows.filter((row) => {
      return (
        row.fechaRecepcion.toLowerCase().includes(term) ||
        row.lote.toLowerCase().includes(term)
      );
    });
  }, [dailyRows, search]);

  const sortedRows = useMemo(() => {
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const cmp = a.fechaRecepcion.localeCompare(b.fechaRecepcion);
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [filteredRows, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [currentPage, pageSize, sortedRows]);

  if (!temporadaActiva) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-8 text-center'>
          <p className='text-gray-600 dark:text-gray-300'>
            Selecciona una temporada para ver el Dashboard Daniella.
          </p>
        </Card>
      </div>
    );
  }

  if (loading) {
    return <LoadingScreen message='Cargando dashboard Daniella...' />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <Card className='p-5 md:p-6'>
        <div className='flex flex-col gap-4'>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex items-center gap-3'>
              <div className='w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center'>
                <LayoutDashboard className='w-6 h-6 text-blue-600 dark:text-blue-400' />
              </div>
              <div>
                <h1 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-white'>
                  Reporte general agrícola Daniela
                </h1>
                <p className='text-sm text-gray-600 dark:text-gray-300'>
                  Productor: Daniella · Planta: {empaqueActivo?.name || "Todas"}{" "}
                  · Temporada: {temporadaActiva?.nombre || "Sin temporada"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card className='p-4 md:p-5 space-y-4'>
        <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3'>
          <div className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <span>Mostrar</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className='rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm'
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>registros</span>
          </div>

          <label className='flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300'>
            <span>Buscar:</span>
            <div className='relative'>
              <Search className='w-4 h-4 absolute left-2.5 top-2.5 text-gray-400' />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className='pl-8 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 w-64 max-w-[70vw]'
                placeholder='Fecha o lote'
              />
            </div>
          </label>
        </div>

        <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
          <table className='min-w-full text-sm'>
            <thead className='bg-gray-50 dark:bg-gray-700/50'>
              <tr>
                <th
                  className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 cursor-pointer'
                  onClick={() => setSortAsc((v) => !v)}
                  title='Ordenar por fecha'
                >
                  Fecha recepción {sortAsc ? "▲" : "▼"}
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Lote
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas recibidas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas procesadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas empacadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Cajas rezagadas
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Porcentaje rezaga
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300'>
                  Acumulado cajas empacadas
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className='px-4 py-10 text-center text-gray-500 dark:text-gray-400'
                  >
                    No hay registros para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, idx) => (
                  <tr
                    key={`${row.fechaRecepcion}-${idx}`}
                    className='border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/40'
                  >
                    <td className='px-4 py-3 font-medium text-gray-900 dark:text-gray-100'>
                      {row.fechaRecepcion}
                    </td>
                    <td className='px-4 py-3 text-gray-800 dark:text-gray-200'>
                      {row.lote}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasRecibidas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasProcesadas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasEmpacadas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.cajasRezagadas)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatPercent(row.porcentajeRezaga)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-900 dark:text-gray-100'>
                      {formatInt(row.acumuladoCajasEmpacadas)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-300'>
          <p>
            Mostrando{" "}
            {sortedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} a{" "}
            {Math.min(currentPage * pageSize, sortedRows.length)} de{" "}
            {sortedRows.length} registros
          </p>
          <div className='flex items-center gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className='px-2'>
              Página {currentPage} / {totalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Siguiente
            </Button>
          </div>
        </div>

        {error ? (
          <p className='text-sm text-red-600 dark:text-red-400'>
            Error al cargar datos: {error}
          </p>
        ) : null}
      </Card>
    </motion.div>
  );
}

export default DashboardDaniellaView;

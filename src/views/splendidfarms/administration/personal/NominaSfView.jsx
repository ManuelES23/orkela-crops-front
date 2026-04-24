import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  FileSpreadsheet,
  History,
  RefreshCw,
  CalendarRange,
} from "lucide-react";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { useAlert } from "../../../../contexts/AlertContext";
import {
  Card,
  Button,
  DynamicIcon,
  LoadingScreen,
} from "../../../../components/sistema";
import { useSfPayroll } from "../../../../hooks/splendidfarms/administration/personal";

const inputCls =
  "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

const NominaSfView = () => {
  const { workspace, submodule } = useWorkspace();
  const enterpriseId = workspace?.enterprise?.id;
  const alert = useAlert();

  const { history, loading, loadHistory, getHistoryDetail, processFile } =
    useSfPayroll();

  const [file, setFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [selectedRun, setSelectedRun] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
  });

  const formatMoney = useCallback((value) => {
    const amount = Number(value || 0);
    return amount.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2,
    });
  }, []);

  const fetchHistory = useCallback(async () => {
    if (!enterpriseId) return;

    try {
      const payload = await loadHistory({
        enterprise_id: enterpriseId,
        per_page: 25,
      });
      const first = payload?.data?.[0];
      if (first) {
        setDetailLoading(true);
        const detail = await getHistoryDetail(first.id, enterpriseId);
        setSelectedRun(detail?.data || null);
      } else {
        setSelectedRun(null);
      }
    } catch (err) {
      alert.error(err.message || "No se pudo cargar el histórico de nómina");
    } finally {
      setDetailLoading(false);
    }
  }, [enterpriseId, loadHistory, getHistoryDetail, alert]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleProcessFile = async () => {
    if (!file) {
      alert.warning("Selecciona un archivo de checador (.xlsx, .xls, .csv)");
      return;
    }

    try {
      setProcessing(true);
      const response = await processFile({
        file,
        enterpriseId,
        startDate: filters.startDate,
        endDate: filters.endDate,
      });

      const importInfo =
        response?.data?.import || response?.data?.data?.import || null;

      if (importInfo) {
        const { totalRows, created, updated, notMatched, unmatchedKeys } =
          importInfo;
        const unmatched = unmatchedKeys || importInfo.unmatched_keys || [];
        const summary = `Leídas: ${totalRows ?? 0} | Creadas: ${created ?? 0} | Actualizadas: ${updated ?? 0} | Sin empleado: ${notMatched ?? 0}`;

        if ((notMatched ?? 0) > 0 && unmatched.length) {
          alert.warning(
            `${summary}. IDs sin coincidencia: ${unmatched.slice(0, 10).join(", ")}${unmatched.length > 10 ? "..." : ""}`,
          );
        } else {
          alert.success(
            `${response.message || "Nómina procesada"}. ${summary}`,
          );
        }
      } else {
        alert.success(response.message || "Nómina procesada y guardada");
      }

      setFile(null);
      await fetchHistory();
    } catch (err) {
      alert.error(err.message || "No se pudo procesar el archivo de nómina");
    } finally {
      setProcessing(false);
    }
  };

  const handleSelectRun = async (run) => {
    try {
      setDetailLoading(true);
      const response = await getHistoryDetail(run.id, enterpriseId);
      setSelectedRun(response?.data || null);
    } catch (err) {
      alert.error(err.message || "No se pudo cargar el detalle del corte");
    } finally {
      setDetailLoading(false);
    }
  };

  const summary = useMemo(() => {
    const totalRuns = history.length;
    const totalGross = history.reduce(
      (acc, item) =>
        acc + Number(item.totalGrossPay || item.total_gross_pay || 0),
      0,
    );

    return { totalRuns, totalGross };
  }, [history]);

  if (!enterpriseId) {
    return (
      <div className='container mx-auto px-4 py-8'>
        <Card className='p-8 text-center'>
          <p className='text-sm text-gray-500'>Selecciona una empresa.</p>
        </Card>
      </div>
    );
  }

  if (loading && history.length === 0) return <LoadingScreen />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-700 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Calculator"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Nómina"}
            </h1>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Procesamiento por archivo + histórico de cortes guardados.
            </p>
          </div>
        </div>

        <Button variant='secondary' onClick={fetchHistory} icon={RefreshCw}>
          Actualizar
        </Button>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl'>
            <History className='w-5 h-5 text-blue-600 dark:text-blue-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {summary.totalRuns}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Cortes guardados
            </div>
          </div>
        </Card>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl'>
            <Calculator className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {formatMoney(summary.totalGross)}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Suma bruto (vista actual)
            </div>
          </div>
        </Card>
      </div>

      <Card className='p-4 space-y-4'>
        <div className='flex items-center gap-2 text-gray-800 dark:text-gray-200 font-semibold'>
          <FileSpreadsheet className='w-4 h-4' />
          Procesar Archivo y Guardar Nómina
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-4 gap-3'>
          <div className='lg:col-span-2'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Archivo del checador
            </label>
            <input
              type='file'
              accept='.xlsx,.xls,.csv,.txt'
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className={inputCls}
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha inicio
            </label>
            <input
              type='date'
              value={filters.startDate}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, startDate: e.target.value }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Fecha fin
            </label>
            <input
              type='date'
              min={filters.startDate}
              value={filters.endDate}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, endDate: e.target.value }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className='flex items-center justify-between gap-3'>
          <p className='text-xs text-gray-500 dark:text-gray-400'>
            El sistema importa asistencias y guarda un corte histórico de nómina
            para auditoría.
          </p>
          <Button
            onClick={handleProcessFile}
            disabled={processing || !file}
            icon={CalendarRange}
          >
            {processing ? "Procesando..." : "Procesar y Guardar"}
          </Button>
        </div>
      </Card>

      <div className='grid grid-cols-1 xl:grid-cols-2 gap-6'>
        <Card className='overflow-hidden'>
          <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700'>
            <h2 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
              Histórico de cortes
            </h2>
          </div>
          <div className='overflow-x-auto'>
            <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Período
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Empleados
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Total bruto
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800'>
                {history.map((run) => (
                  <tr
                    key={run.id}
                    onClick={() => handleSelectRun(run)}
                    className='cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  >
                    <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                      <div>
                        {run.startDate || run.start_date} al{" "}
                        {run.endDate || run.end_date}
                      </div>
                      <div className='text-xs text-gray-400'>
                        {run.sourceFile ||
                          run.source_file ||
                          "Sin nombre de archivo"}
                      </div>
                    </td>
                    <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                      {run.totalEmployees ||
                        run.total_employees ||
                        run.itemsCount ||
                        run.items_count ||
                        0}
                    </td>
                    <td className='px-4 py-3 text-sm text-right font-semibold text-gray-900 dark:text-gray-100'>
                      {formatMoney(
                        run.totalGrossPay || run.total_gross_pay || 0,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.length === 0 && (
              <div className='p-10 text-center text-sm text-gray-500 dark:text-gray-400'>
                No hay cortes guardados todavía.
              </div>
            )}
          </div>
        </Card>

        <Card className='overflow-hidden'>
          <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700'>
            <h2 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
              Detalle del corte
            </h2>
          </div>
          {detailLoading ? (
            <div className='p-6'>
              <LoadingScreen message='Cargando detalle de nómina...' />
            </div>
          ) : selectedRun ? (
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                <thead className='bg-gray-50 dark:bg-gray-800'>
                  <tr>
                    <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Empleado
                    </th>
                    <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Días
                    </th>
                    <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Tarifa
                    </th>
                    <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                      Bruto
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800'>
                  {(selectedRun.items || []).map((item) => (
                    <tr
                      key={item.id}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    >
                      <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                        <div>{item.fullName || item.full_name}</div>
                        <div className='text-xs text-gray-400 font-mono'>
                          {item.checkerKey || item.checker_key || "-"}
                        </div>
                      </td>
                      <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                        {Number(
                          item.effectiveDays || item.effective_days || 0,
                        ).toFixed(2)}
                      </td>
                      <td className='px-4 py-3 text-sm text-right text-gray-700 dark:text-gray-300'>
                        {formatMoney(item.dailyRate || item.daily_rate || 0)}
                      </td>
                      <td className='px-4 py-3 text-sm text-right font-semibold text-gray-900 dark:text-gray-100'>
                        {formatMoney(item.grossPay || item.gross_pay || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className='p-10 text-center text-sm text-gray-500 dark:text-gray-400'>
              Selecciona un corte para ver su detalle.
            </div>
          )}
        </Card>
      </div>
    </motion.div>
  );
};

export default NominaSfView;

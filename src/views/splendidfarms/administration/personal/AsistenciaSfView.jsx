import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList,
  RefreshCw,
  Search,
  Calendar,
  User,
  QrCode,
  Camera,
  ScanLine,
  Briefcase,
  FileSpreadsheet,
} from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { useAlert } from "../../../../contexts/AlertContext";
import {
  Card,
  Button,
  Modal,
  DynamicIcon,
  LoadingScreen,
} from "../../../../components/sistema";
import {
  useSfAttendance,
  useSfPositions,
} from "../../../../hooks/splendidfarms/administration/personal";

const inputCls =
  "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

const getDefaultRange = () => {
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 30);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: today.toISOString().slice(0, 10),
  };
};

const AsistenciaSfView = () => {
  const { workspace, submodule } = useWorkspace();
  const enterpriseId = workspace?.enterprise?.id;
  const alert = useAlert();

  const {
    records,
    loading,
    assigning,
    positionAssignments,
    loadRecords,
    importFromExcel,
    loadPositionAssignments,
    assignPositionByQr,
  } = useSfAttendance();
  const { loadPositionsList } = useSfPositions();

  const [filters, setFilters] = useState(() => ({
    ...getDefaultRange(),
    search: "",
  }));
  const [appliedSearch, setAppliedSearch] = useState("");
  const [assignmentDate, setAssignmentDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [selectedPositionId, setSelectedPositionId] = useState("");
  const [scanInput, setScanInput] = useState("");
  const [positionsCatalog, setPositionsCatalog] = useState([]);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [scanDevice, setScanDevice] = useState("pda");
  const [cameraRequested, setCameraRequested] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const scanInputRef = useRef(null);
  const selectedPositionIdRef = useRef("");
  const assignmentDateRef = useRef(assignmentDate);
  const enterpriseIdRef = useRef(enterpriseId);
  const isMobileDevice = useMemo(
    () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ""),
    [],
  );

  const scannerId = "sf-asistencia-qr-reader";
  const scannerState = window.__SF_ASIG_SCANNER__ || {
    instance: null,
    busy: false,
    lastCode: "",
    lastAt: 0,
  };
  window.__SF_ASIG_SCANNER__ = scannerState;

  const loadAssignments = useCallback(async () => {
    if (!enterpriseId) return;
    try {
      await loadPositionAssignments({
        enterprise_id: enterpriseId,
        assignment_date: assignmentDate,
      });
    } catch (err) {
      alert.error(err.message || "No se pudo cargar asignaciones de puestos");
    }
  }, [enterpriseId, assignmentDate, loadPositionAssignments, alert]);

  const fetchRecords = useCallback(async () => {
    if (!enterpriseId) return;
    try {
      await loadRecords({
        enterprise_id: enterpriseId,
        start_date: filters.startDate,
        end_date: filters.endDate,
        per_page: 500,
      });
    } catch (err) {
      alert.error(err.message || "No se pudo cargar el histórico");
    }
  }, [enterpriseId, filters.startDate, filters.endDate, loadRecords, alert]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  useEffect(() => {
    const loadPositions = async () => {
      if (!enterpriseId) return;
      try {
        const list = await loadPositionsList({
          enterprise_id: enterpriseId,
          is_active: 1,
        });
        setPositionsCatalog(list || []);
      } catch (err) {
        alert.error(err.message || "No se pudo cargar catálogo de puestos");
      }
    };
    loadPositions();
  }, [enterpriseId, loadPositionsList, alert]);

  useEffect(() => {
    selectedPositionIdRef.current = selectedPositionId;
  }, [selectedPositionId]);

  useEffect(() => {
    assignmentDateRef.current = assignmentDate;
  }, [assignmentDate]);

  useEffect(() => {
    enterpriseIdRef.current = enterpriseId;
  }, [enterpriseId]);

  const handleImportExcel = useCallback(async () => {
    if (!enterpriseId) return;
    if (!importFile) {
      alert.warning("Selecciona un archivo de checador (.xlsx, .xls, .csv)");
      return;
    }

    try {
      setImporting(true);
      const response = await importFromExcel(importFile, enterpriseId);
      const data = response?.data || {};

      const totalRows = data.totalRows ?? data.total_rows ?? 0;
      const created = data.created ?? 0;
      const updated = data.updated ?? 0;
      const notMatched = data.notMatched ?? data.not_matched ?? 0;
      const invalidRows = data.invalidRows ?? data.invalid_rows ?? 0;

      alert.success(
        `Importación completada. Leídas: ${totalRows} · Creadas: ${created} · Actualizadas: ${updated} · Sin empleado: ${notMatched} · Inválidas: ${invalidRows}`,
      );

      setImportFile(null);
      await fetchRecords();
    } catch (err) {
      alert.error(err.message || "No se pudo importar el archivo");
    } finally {
      setImporting(false);
    }
  }, [enterpriseId, importFile, importFromExcel, fetchRecords, alert]);

  const processScan = useCallback(
    async (rawCode) => {
      const code = String(rawCode || "").trim();
      if (!code) return;

      const currentPositionId = selectedPositionIdRef.current;
      const currentAssignmentDate = assignmentDateRef.current;
      const currentEnterpriseId = enterpriseIdRef.current;

      if (!currentPositionId) {
        alert.warning("Selecciona un puesto antes de escanear");
        return;
      }

      try {
        const response = await assignPositionByQr({
          enterpriseId: currentEnterpriseId,
          sfPositionId: Number(currentPositionId),
          qrCode: code,
          assignmentDate: currentAssignmentDate,
          sourceDevice: navigator.userAgent?.slice(0, 100),
        });

        const employee = response?.data?.employee;
        const fullName =
          `${employee?.firstName || employee?.first_name || ""} ${employee?.lastName || employee?.last_name || ""}`.trim();
        alert.success(
          fullName
            ? `Asignado: ${fullName}`
            : "Asignación de puesto registrada",
        );
        setScanInput("");
        await loadPositionAssignments({
          enterprise_id: currentEnterpriseId,
          assignment_date: currentAssignmentDate,
        });
      } catch (err) {
        alert.error(err.message || "No se pudo registrar la asignación");
      }
    },
    [assignPositionByQr, loadPositionAssignments, alert],
  );

  const startCamera = useCallback(async () => {
    if (scannerState.instance) return;

    try {
      const scanner = new Html5Qrcode(scannerId);
      scannerState.instance = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 }, aspectRatio: 1 },
        async (decodedText) => {
          const now = Date.now();
          const normalized = String(decodedText || "").trim();

          if (!normalized || scannerState.busy) return;
          if (
            scannerState.lastCode === normalized &&
            now - scannerState.lastAt < 1500
          ) {
            return;
          }

          scannerState.busy = true;
          scannerState.lastCode = normalized;
          scannerState.lastAt = now;
          try {
            await processScan(normalized);
          } finally {
            scannerState.busy = false;
          }
        },
        () => {},
      );

      setCameraReady(true);
    } catch (err) {
      alert.error("No se pudo acceder a la cámara");
      setScanDevice("pda");
      setCameraRequested(false);
      scannerState.instance = null;
    }
  }, [processScan, alert]);

  const stopCamera = useCallback(async () => {
    if (!scannerState.instance) return;

    try {
      await scannerState.instance.stop();
      scannerState.instance.clear();
    } catch (_) {
      // noop
    } finally {
      scannerState.instance = null;
      setCameraReady(false);
    }
  }, []);

  useEffect(() => {
    if (!isAssignModalOpen || scanDevice !== "camera" || !cameraRequested) {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isAssignModalOpen, scanDevice, cameraRequested, stopCamera]);

  useEffect(() => {
    if (isAssignModalOpen && scanDevice === "pda") {
      setTimeout(() => scanInputRef.current?.focus(), 80);
    }
  }, [isAssignModalOpen, scanDevice]);

  const handleToggleCamera = useCallback(async () => {
    if (scanDevice !== "camera") {
      setScanDevice("camera");
      return;
    }

    if (cameraRequested) {
      setCameraRequested(false);
      await stopCamera();
      return;
    }

    if (!window.isSecureContext) {
      alert.error("La cámara requiere HTTPS o localhost");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      alert.error("Este dispositivo no soporta acceso a cámara");
      return;
    }

    setCameraRequested(true);

    // Permite que el contenedor del scanner exista antes de iniciar.
    setTimeout(() => {
      startCamera();
    }, 50);
  }, [scanDevice, cameraRequested, stopCamera, alert, startCamera]);

  const formatTime = useCallback((value) => {
    if (!value) return "—";
    // Extraer solo la parte de hora del ISO string sin conversión de timezone
    // "2026-04-01T08:59:00.000000Z" → "08:59"
    if (typeof value === "string" && value.includes("T")) {
      return value.split("T")[1].slice(0, 5);
    }
    // Si es solo "HH:mm:ss" o "HH:mm"
    if (typeof value === "string" && value.includes(":")) {
      return value.slice(0, 5);
    }
    return value;
  }, []);

  const formatDate = useCallback((value) => {
    if (!value) return "—";
    // Extraer solo la parte de fecha sin conversión de timezone
    // "2026-04-01T00:00:00.000000Z" → "2026-04-01"
    const dateStr =
      typeof value === "string" && value.includes("T")
        ? value.split("T")[0]
        : String(value).slice(0, 10);
    // Formatear "YYYY-MM-DD" a "01 abr 2026"
    const [year, month, day] = dateStr.split("-");
    const months = [
      "ene",
      "feb",
      "mar",
      "abr",
      "may",
      "jun",
      "jul",
      "ago",
      "sep",
      "oct",
      "nov",
      "dic",
    ];
    return `${day} ${months[parseInt(month, 10) - 1]} ${year}`;
  }, []);

  const filteredRecords = useMemo(() => {
    if (!appliedSearch) return records;
    const term = appliedSearch.toLowerCase();
    return records.filter((r) => {
      const emp = r.employee || {};
      const fullName =
        `${emp.firstName || emp.first_name || ""} ${emp.lastName || emp.last_name || ""} ${emp.secondLastName || emp.second_last_name || ""}`.toLowerCase();
      const code = (emp.code || "").toLowerCase();
      const key = (emp.checkerKey || emp.checker_key || "").toLowerCase();
      return (
        fullName.includes(term) || code.includes(term) || key.includes(term)
      );
    });
  }, [records, appliedSearch]);

  const summary = useMemo(() => {
    const totalRecords = filteredRecords.length;
    const totalHours = filteredRecords.reduce(
      (acc, r) => acc + Number(r.hoursWorked || r.hours_worked || 0),
      0,
    );
    const uniqueEmployees = new Set(
      filteredRecords.map((r) => r.sfEmployeeId || r.sf_employee_id),
    ).size;
    return {
      totalRecords,
      totalHours: totalHours.toFixed(2),
      uniqueEmployees,
    };
  }, [filteredRecords]);

  const statusBadge = (status) => {
    const cfg = {
      present: {
        cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
        label: "Presente",
      },
      late: {
        cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
        label: "Tardanza",
      },
      early_leave: {
        cls: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
        label: "Salida temprana",
      },
      absent: {
        cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        label: "Ausente",
      },
      half_day: {
        cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        label: "Medio día",
      },
      holiday: {
        cls: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
        label: "Festivo",
      },
      sick_leave: {
        cls: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
        label: "Incapacidad",
      },
    };
    const c = cfg[status] || {
      cls: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
      label: status || "—",
    };
    return (
      <span
        className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${c.cls}`}
      >
        {c.label}
      </span>
    );
  };

  if (!enterpriseId) {
    return (
      <div className='container mx-auto px-4 py-8'>
        <Card className='p-8 text-center'>
          <p className='text-sm text-gray-500'>Selecciona una empresa.</p>
        </Card>
      </div>
    );
  }

  if (loading && records.length === 0 && !isAssignModalOpen) {
    return <LoadingScreen />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-emerald-500 to-emerald-700 rounded-xl shadow-lg shadow-emerald-500/25'>
            <DynamicIcon
              name={submodule?.icon || "ClipboardList"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Asistencia"}
            </h1>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Histórico de marcaciones importadas desde el checador.
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <Button
            variant='outline'
            icon={Briefcase}
            onClick={() => {
              setIsAssignModalOpen(true);
              setScanDevice(isMobileDevice ? "camera" : "pda");
              setCameraRequested(false);
            }}
          >
            Asignar puestos
          </Button>
          <Button variant='secondary' onClick={fetchRecords} icon={RefreshCw}>
            Actualizar
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setScanDevice("pda");
          setCameraRequested(false);
        }}
        title='Asignación de puestos'
        size='xl'
      >
        <div className='space-y-4'>
          <div className='flex items-center justify-between gap-2 flex-wrap'>
            <div className='flex items-center gap-2'>
              <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                Dispositivo:
              </span>
              <Button
                type='button'
                size='sm'
                variant={scanDevice === "pda" ? "secondary" : "outline"}
                icon={ScanLine}
                onClick={() => {
                  setScanDevice("pda");
                  setCameraRequested(false);
                }}
              >
                PDA / Lector
              </Button>
              <Button
                type='button'
                size='sm'
                variant={scanDevice === "camera" ? "secondary" : "outline"}
                icon={Camera}
                onClick={() => {
                  setScanDevice("camera");
                  setCameraRequested(false);
                }}
              >
                Cámara celular
              </Button>
            </div>

            <Button
              type='button'
              variant={cameraRequested ? "secondary" : "outline"}
              icon={Camera}
              onClick={handleToggleCamera}
              disabled={scanDevice !== "camera"}
            >
              {cameraRequested ? "Detener cámara" : "Abrir cámara"}
            </Button>
            <Button
              type='button'
              variant='outline'
              icon={RefreshCw}
              onClick={loadAssignments}
            >
              Recargar
            </Button>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Fecha de asignación
              </label>
              <input
                type='date'
                className={inputCls}
                value={assignmentDate}
                onChange={(e) => setAssignmentDate(e.target.value)}
              />
            </div>
            <div className='md:col-span-2'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Puesto a asignar
              </label>
              <select
                className={inputCls}
                value={selectedPositionId}
                onChange={(e) => setSelectedPositionId(e.target.value)}
              >
                <option value=''>Seleccionar puesto...</option>
                {positionsCatalog.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              processScan(scanInput);
            }}
            className='grid grid-cols-1 md:grid-cols-[1fr_auto] gap-2'
          >
            <div className='relative'>
              <ScanLine className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                ref={scanInputRef}
                type='text'
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                className={`${inputCls} pl-9`}
                placeholder={
                  scanDevice === "pda"
                    ? "Escanea con PDA/lector y Enter"
                    : "También puedes pegar/escribir QR manual"
                }
                autoComplete='off'
                autoCapitalize='characters'
              />
            </div>
            <Button
              type='submit'
              icon={QrCode}
              loading={assigning}
              disabled={!selectedPositionId || !scanInput.trim()}
            >
              Asignar
            </Button>
          </form>

          {scanDevice === "camera" && (
            <div className='space-y-2'>
              <div
                id={scannerId}
                className='w-full max-w-sm mx-auto rounded-xl overflow-hidden border border-gray-300 dark:border-gray-600'
              />
              <p className='text-center text-xs text-gray-500 dark:text-gray-400'>
                {cameraRequested && cameraReady
                  ? "Cámara activa. Apunta al QR del personal."
                  : "Presiona Abrir cámara para iniciar el escaneo."}
              </p>
            </div>
          )}

          <div className='overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-xl'>
            <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Personal
                  </th>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    QR / ID checador
                  </th>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Puesto asignado
                  </th>
                  <th className='px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                    Hora
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800'>
                {positionAssignments.map((item) => {
                  const emp = item.employee || {};
                  const pos = item.position || {};
                  const fullName =
                    `${emp.firstName || emp.first_name || ""} ${emp.lastName || emp.last_name || ""} ${emp.secondLastName || emp.second_last_name || ""}`.trim();
                  return (
                    <tr key={item.id}>
                      <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                        <div className='font-medium'>{fullName || "—"}</div>
                        <div className='text-xs text-gray-400'>
                          {emp.code || "—"}
                        </div>
                      </td>
                      <td className='px-3 py-2 text-sm font-mono text-gray-700 dark:text-gray-300'>
                        {emp.checkerKey ||
                          emp.checker_key ||
                          item.qrCodeRaw ||
                          item.qr_code_raw ||
                          "—"}
                      </td>
                      <td className='px-3 py-2 text-sm text-gray-700 dark:text-gray-300'>
                        <div className='inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'>
                          <Briefcase className='w-3.5 h-3.5' />
                          <span className='font-medium'>
                            {pos.code ? `${pos.code} · ` : ""}
                            {pos.name || "—"}
                          </span>
                        </div>
                      </td>
                      <td className='px-3 py-2 text-sm font-mono text-gray-600 dark:text-gray-400'>
                        {formatTime(item.assignedAt || item.assigned_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {positionAssignments.length === 0 && (
              <div className='p-6 text-center text-sm text-gray-500 dark:text-gray-400'>
                Sin asignaciones de puestos para esta fecha.
              </div>
            )}
          </div>
        </div>
      </Modal>

      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl'>
            <ClipboardList className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {summary.totalRecords}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Registros
            </div>
          </div>
        </Card>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl'>
            <User className='w-5 h-5 text-blue-600 dark:text-blue-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {summary.uniqueEmployees}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Empleados
            </div>
          </div>
        </Card>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-xl'>
            <Calendar className='w-5 h-5 text-purple-600 dark:text-purple-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {summary.totalHours}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Horas trabajadas
            </div>
          </div>
        </Card>
      </div>

      <Card className='p-4'>
        <div className='grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3 items-end'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Archivo del checador
            </label>
            <input
              type='file'
              accept='.xlsx,.xls,.csv,.txt'
              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              className={inputCls}
            />
          </div>
          <Button
            icon={FileSpreadsheet}
            onClick={handleImportExcel}
            disabled={!importFile || importing}
          >
            {importing ? "Importando..." : "Importar asistencias"}
          </Button>
        </div>
      </Card>

      <Card className='p-4'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-3'>
          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Desde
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
              Hasta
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
          <div className='md:col-span-2'>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Buscar empleado (nombre, código o ID checador)
            </label>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") setAppliedSearch(filters.search);
                }}
                onBlur={() => setAppliedSearch(filters.search)}
                placeholder='Escribe para filtrar...'
                className={`${inputCls} pl-9`}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Empleado
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  ID Checador
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Fecha
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Entrada
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Puesto
                </th>
                <th className='px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Salida
                </th>
                <th className='px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Horas
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Estado
                </th>
                <th className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400'>
                  Dispositivo
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800'>
              {filteredRecords.map((record) => {
                const emp = record.employee || {};
                const fullName =
                  `${emp.firstName || emp.first_name || ""} ${emp.lastName || emp.last_name || ""} ${emp.secondLastName || emp.second_last_name || ""}`.trim();
                return (
                  <tr
                    key={record.id}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  >
                    <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                      <div className='font-medium'>{fullName || "—"}</div>
                      <div className='text-xs text-gray-400'>
                        {emp.code || "—"}
                      </div>
                    </td>
                    <td className='px-4 py-3 text-sm font-mono text-gray-600 dark:text-gray-400'>
                      {emp.checkerKey || emp.checker_key || "—"}
                    </td>
                    <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                      {formatDate(record.date)}
                    </td>
                    <td className='px-4 py-3 text-sm text-center text-gray-700 dark:text-gray-300 font-mono'>
                      {formatTime(record.checkIn || record.check_in)}
                    </td>
                    <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                      {(record.assignedPositionCode ||
                        record.assigned_position_code) && (
                        <span className='text-xs font-mono text-gray-500 dark:text-gray-400 mr-1'>
                          {record.assignedPositionCode ||
                            record.assigned_position_code}
                        </span>
                      )}
                      <span>
                        {record.assignedPositionName ||
                          record.assigned_position_name ||
                          "—"}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-sm text-center text-gray-700 dark:text-gray-300 font-mono'>
                      {formatTime(record.checkOut || record.check_out)}
                    </td>
                    <td className='px-4 py-3 text-sm text-right font-semibold text-gray-900 dark:text-gray-100'>
                      {Number(
                        record.hoursWorked || record.hours_worked || 0,
                      ).toFixed(2)}
                    </td>
                    <td className='px-4 py-3 text-sm'>
                      {statusBadge(record.status)}
                    </td>
                    <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-400'>
                      {record.sourceDevice || record.source_device || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredRecords.length === 0 && (
            <div className='p-10 text-center text-sm text-gray-500 dark:text-gray-400'>
              <ClipboardList className='w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600' />
              No hay registros de asistencia en este rango.
              <div className='mt-2 text-xs'>
                Importa un archivo de checador para generar el histórico.
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default AsistenciaSfView;

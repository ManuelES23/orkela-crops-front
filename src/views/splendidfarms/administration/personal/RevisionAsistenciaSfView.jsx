import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Check,
  X,
  Loader2,
  AlertTriangle,
  UserX,
  Clock,
  Image as ImageIcon,
} from "lucide-react";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { getCurrentEnterpriseSlug } from "../../../../services/api";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import {
  useSfAttendanceReview,
  useSfEmployees,
} from "../../../../hooks/splendidfarms/administration/personal";
import { useProtectedImage } from "../../../../hooks/sistema/useProtectedImage";
import SearchableSelect from "../../../../components/sistema/common/SearchableSelect";

const REASON_LABELS = {
  low_confidence: {
    label: "Confianza baja / desfase de reloj",
    color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20",
  },
  mismatch: {
    label: "No coincide con la plantilla",
    color: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20",
  },
  no_template: {
    label: "Sin coincidencia de empleado",
    color: "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700",
  },
};

const ProtectedThumb = ({ url, alt }) => {
  const { blobUrl, loading, error } = useProtectedImage(url);

  if (loading) {
    return (
      <div className='w-24 h-24 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
        <Loader2 className='w-5 h-5 animate-spin text-gray-400' />
      </div>
    );
  }

  if (error || !blobUrl) {
    return (
      <div className='w-24 h-24 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400'>
        <ImageIcon className='w-6 h-6' />
      </div>
    );
  }

  return (
    <img
      src={blobUrl}
      alt={alt}
      className='w-24 h-24 rounded-lg object-cover border border-gray-200 dark:border-gray-700'
    />
  );
};

const ReviewCard = ({ check, employeeOptions, onApprove, onReject }) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    check.sfEmployeeId || "",
  );
  const [busy, setBusy] = useState(false);
  const { confirm } = useConfirm();

  const employee = check.employee;
  const reason = REASON_LABELS[check.verificationStatus] || REASON_LABELS.no_template;
  const checkedAt = check.checkedAt;

  const handleApprove = async () => {
    if (!employee && !selectedEmployeeId) return;

    const confirmed = await confirm({
      title: "Aprobar chequeo",
      message: "Este chequeo se consolidará en la asistencia del empleado. ¿Continuar?",
      confirmText: "Aprobar",
      type: "info",
    });
    if (!confirmed) return;

    setBusy(true);
    try {
      await onApprove(
        check.id,
        selectedEmployeeId && String(selectedEmployeeId) !== String(employee?.id)
          ? Number(selectedEmployeeId)
          : undefined,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    const confirmed = await confirm({
      title: "Rechazar chequeo",
      message: "Este chequeo quedará descartado y no se consolidará en asistencia. ¿Continuar?",
      confirmText: "Rechazar",
      type: "danger",
    });
    if (!confirmed) return;

    setBusy(true);
    try {
      await onReject(check.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col gap-4'
    >
      <div className='flex items-start justify-between gap-3'>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${reason.color}`}>
          {reason.label}
        </span>
        <span className='text-xs text-gray-400 flex items-center gap-1'>
          <Clock className='w-3.5 h-3.5' />
          {checkedAt ? new Date(checkedAt).toLocaleString("es-MX") : "—"}
        </span>
      </div>

      <div className='flex gap-4'>
        <ProtectedThumb
          url={`/${getCurrentEnterpriseSlug()}/administration/personal/field-checks/${check.id}/evidence-photo`}
          alt='Foto de evidencia'
        />
        {(selectedEmployeeId || employee?.id) && (
          <ProtectedThumb
            url={`/${getCurrentEnterpriseSlug()}/administration/personal/empleados/${selectedEmployeeId || employee.id}/face-template/photo`}
            alt='Foto de referencia'
          />
        )}
        <div className='flex-1 min-w-0'>
          {employee ? (
            <>
              <div className='font-medium text-gray-900 dark:text-white'>
                {employee.fullName}
              </div>
              <div className='text-xs text-gray-400'>{employee.code}</div>
            </>
          ) : (
            <div className='flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm'>
              <UserX className='w-4 h-4' /> Sin empleado identificado
            </div>
          )}

          <div className='mt-3'>
            <SearchableSelect
              options={employeeOptions}
              value={selectedEmployeeId}
              onChange={setSelectedEmployeeId}
              placeholder='Asignar o corregir empleado…'
            />
          </div>
        </div>
      </div>

      <div className='flex gap-2 justify-end'>
        <button
          onClick={handleReject}
          disabled={busy}
          className='px-3 py-1.5 text-sm rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 flex items-center gap-1.5'
        >
          <X className='w-4 h-4' /> Rechazar
        </button>
        <button
          onClick={handleApprove}
          disabled={busy || (!employee && !selectedEmployeeId)}
          className='px-3 py-1.5 text-sm rounded-lg bg-linear-to-r from-emerald-500 to-green-600 text-white hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5'
        >
          {busy ? <Loader2 className='w-4 h-4 animate-spin' /> : <Check className='w-4 h-4' />} Aprobar
        </button>
      </div>
    </motion.div>
  );
};

const RevisionAsistenciaSfView = () => {
  const { enterprise } = useWorkspace();
  const alert = useAlert();
  const { checks, loading, error, loadChecks, review } = useSfAttendanceReview(enterprise?.id);
  const { employees, loadEmployees } = useSfEmployees();

  useEffect(() => {
    if (enterprise?.id) {
      loadChecks();
      loadEmployees({ enterprise_id: enterprise.id, status: "active", per_page: 100 });
    }
  }, [enterprise?.id, loadChecks, loadEmployees]);

  const employeeOptions = (employees || []).map((e) => ({
    value: e.id,
    label: `${e.code} — ${e.fullName}`,
  }));

  const handleApprove = async (checkId, sfEmployeeId) => {
    try {
      const response = await review(checkId, "approve", sfEmployeeId);
      if (response.success) {
        alert.success("Chequeo aprobado y consolidado en asistencia.");
      }
    } catch (err) {
      alert.error(err.message || "No se pudo aprobar el chequeo.");
    }
  };

  const handleReject = async (checkId) => {
    try {
      const response = await review(checkId, "reject");
      if (response.success) {
        alert.success("Chequeo rechazado.");
      }
    } catch (err) {
      alert.error(err.message || "No se pudo rechazar el chequeo.");
    }
  };

  return (
    <div className='p-4 md:p-6 max-w-4xl mx-auto'>
      <div className='flex items-center gap-3 mb-6'>
        <div className='p-2.5 rounded-xl bg-linear-to-r from-indigo-500 to-blue-600 text-white'>
          <ShieldCheck className='w-6 h-6' />
        </div>
        <div>
          <h1 className='text-xl font-bold text-gray-900 dark:text-white'>
            Revisión de Asistencia Biométrica
          </h1>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            Chequeos de campo que no se verificaron automáticamente.
          </p>
        </div>
      </div>

      {loading && checks.length === 0 && (
        <div className='flex justify-center py-16'>
          <Loader2 className='w-8 h-8 animate-spin text-indigo-500' />
        </div>
      )}

      {error && (
        <div className='mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm flex items-center gap-2'>
          <AlertTriangle className='w-4 h-4' /> {error}
        </div>
      )}

      {!loading && checks.length === 0 && !error && (
        <div className='text-center py-16 text-gray-400'>
          <Check className='w-12 h-12 mx-auto mb-3 text-green-400 opacity-70' />
          <p className='font-medium text-gray-600 dark:text-gray-400'>Todo al día</p>
          <p className='text-sm'>No hay chequeos pendientes de revisión.</p>
        </div>
      )}

      <div className='space-y-4'>
        {checks.map((check) => (
          <ReviewCard
            key={check.id}
            check={check}
            employeeOptions={employeeOptions}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ))}
      </div>
    </div>
  );
};

export default RevisionAsistenciaSfView;

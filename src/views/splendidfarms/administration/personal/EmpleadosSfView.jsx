import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  FileText,
  FileDown,
  RefreshCw,
  Users,
  X,
  IdCard,
  Briefcase,
  Mail,
  MapPin,
  Calendar,
  Printer,
  ScanFace,
} from "lucide-react";
import QRCode from "react-qr-code";
import {
  Card,
  Modal,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
  DynamicIcon,
} from "../../../../components/sistema";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import {
  useSfEmployees,
  useSfContracts,
  useSfPositions,
} from "../../../../hooks/splendidfarms/administration/personal";
import { enterprisesAPI, organizationAPI } from "../../../../services/api";
import {
  downloadContractPdf,
  downloadContractDocx,
} from "../../../../utils/sfContractDocument";
import { FaceEnrollModal } from "../../../../components/splendidfarms/administration/personal/FaceEnrollModal";

// ─────────────────────────────────────────────────────────────────────
// Modal: Formulario de Empleado
// ─────────────────────────────────────────────────────────────────────
const emptyForm = {
  employeeType: "permanent",
  firstName: "",
  lastName: "",
  secondLastName: "",
  birthDate: "",
  gender: "",
  maritalStatus: "",
  curp: "",
  rfc: "",
  nss: "",
  checkerKey: "",
  email: "",
  phone: "",
  mobile: "",
  emergencyContact: "",
  emergencyRelationship: "",
  emergencyPhone: "",
  addressStreet: "",
  addressNumber: "",
  addressColony: "",
  addressCity: "",
  addressState: "",
  addressZip: "",
  department: "",
  positionId: "",
  position: "",
  workLocation: "",
  hireDate: new Date().toISOString().slice(0, 10),
  terminationDate: "",
  paymentFrequency: "weekly",
  salary: "",
  dailyRate: "",
  weeklyHours: "48",
  status: "active",
  notes: "",
};

const inputCls =
  "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-colors";
const labelCls =
  "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5";

const SectionHeader = ({ icon: Icon, title }) => (
  <div className='flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>
    <div className='p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg'>
      <Icon className='w-4 h-4 text-blue-600 dark:text-blue-400' />
    </div>
    <h3 className='text-sm font-semibold text-gray-800 dark:text-gray-200'>
      {title}
    </h3>
  </div>
);

const EmployeeFormModal = ({
  isOpen,
  onClose,
  employee,
  enterpriseId,
  onSave,
  alert,
  positionsCatalog = [],
  entitiesCatalog = [],
}) => {
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const findPositionIdByName = (name) => {
      if (!name) return "";
      const match = positionsCatalog.find(
        (p) =>
          (p.name || "").trim().toLowerCase() ===
          String(name).trim().toLowerCase(),
      );
      return match ? String(match.id) : "";
    };

    if (employee) {
      setForm({
        employeeType: employee.employeeType || "permanent",
        firstName: employee.firstName || "",
        lastName: employee.lastName || "",
        secondLastName: employee.secondLastName || "",
        birthDate: employee.birthDate?.slice(0, 10) || "",
        gender: employee.gender || "",
        maritalStatus: employee.maritalStatus || "",
        curp: employee.curp || "",
        rfc: employee.rfc || "",
        nss: employee.nss || "",
        checkerKey: employee.checkerKey || employee.checker_key || "",
        email: employee.email || "",
        phone: employee.phone || "",
        mobile: employee.mobile || "",
        emergencyContact: employee.emergencyContact || "",
        emergencyRelationship: employee.emergencyRelationship || "",
        emergencyPhone: employee.emergencyPhone || "",
        addressStreet: employee.addressStreet || "",
        addressNumber: employee.addressNumber || "",
        addressColony: employee.addressColony || "",
        addressCity: employee.addressCity || "",
        addressState: employee.addressState || "",
        addressZip: employee.addressZip || "",
        department: employee.department || "",
        positionId: findPositionIdByName(employee.position),
        position: employee.position || "",
        workLocation: employee.workLocation || "",
        hireDate: employee.hireDate?.slice(0, 10) || "",
        terminationDate: employee.terminationDate?.slice(0, 10) || "",
        paymentFrequency: employee.paymentFrequency || "weekly",
        salary: employee.salary ?? "",
        dailyRate: employee.dailyRate ?? "",
        weeklyHours: employee.weeklyHours ?? "",
        status: employee.status || "active",
        notes: employee.notes || "",
      });
    } else {
      setForm({ ...emptyForm, positionId: "" });
    }
    setPhotoFile(null);
  }, [employee, isOpen, positionsCatalog]);

  const calcSalaryFromRate = (dailyRate, freq) => {
    const rate = Number(dailyRate);
    if (!rate || rate <= 0) return "";
    const multipliers = { weekly: 7, biweekly: 15, monthly: 30 };
    return (rate * (multipliers[freq] ?? 7)).toFixed(2);
  };

  const isDestajo = useMemo(() => {
    if (!form.positionId) return false;
    const pos = positionsCatalog.find(
      (p) => String(p.id) === String(form.positionId),
    );
    return (pos?.name || "").toLowerCase().includes("empacador");
  }, [form.positionId, positionsCatalog]);

  const isTemporaryEmployee = form.employeeType === "temporary";

  const handleSelectPosition = (positionId) => {
    if (isTemporaryEmployee) return;

    const selected = positionsCatalog.find(
      (p) => String(p.id) === String(positionId),
    );

    setForm((prev) => {
      const next = { ...prev, positionId: String(positionId || "") };

      if (!selected) {
        next.position = "";
        return next;
      }

      next.position = selected.name || "";
      if (selected.department) next.department = selected.department;

      const esEmpacador = (selected.name || "")
        .toLowerCase()
        .includes("empacador");
      const dailyRate = Number(selected?.group?.salary ?? 0);

      if (esEmpacador) {
        next.dailyRate = "";
        next.salary = "";
      } else if (dailyRate > 0) {
        next.dailyRate = String(dailyRate);
        next.salary = calcSalaryFromRate(dailyRate, prev.paymentFrequency);
      }

      return next;
    });
  };

  const update = (key) => (e) =>
    setForm((p) => {
      const nextValue = e.target.value;

      if (key === "employeeType" && nextValue === "temporary") {
        return {
          ...p,
          employeeType: nextValue,
          positionId: "",
          position: "",
          salary: "",
          dailyRate: "",
        };
      }

      return { ...p, [key]: nextValue };
    });

  const handlePaymentFrequencyChange = (e) => {
    const freq = e.target.value;
    setForm((prev) => ({
      ...prev,
      paymentFrequency: freq,
      salary:
        prev.dailyRate && Number(prev.dailyRate) > 0
          ? calcSalaryFromRate(prev.dailyRate, freq)
          : prev.salary,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const normalizedCurp = (form.curp || "").trim().toUpperCase();
      if (normalizedCurp && normalizedCurp.length !== 18) {
        alert?.warning("La CURP debe tener exactamente 18 caracteres");
        return;
      }

      const payload = {
        ...form,
        curp: normalizedCurp,
        enterpriseId,
      };
      if (payload.employeeType === "temporary") {
        payload.positionId = "";
        payload.position = "";
        payload.salary = "";
        payload.dailyRate = "";
      }
      if (!payload.terminationDate) delete payload.terminationDate;
      if (!payload.birthDate) delete payload.birthDate;
      await onSave(payload, photoFile);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={employee ? `Editar empleado · ${employee.code}` : "Nuevo empleado"}
      size='xl'
    >
      <form onSubmit={handleSubmit} className='space-y-6'>
        {/* Tipo y estado */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl'>
          <div>
            <label className={labelCls}>Tipo de empleado *</label>
            <select
              value={form.employeeType}
              onChange={update("employeeType")}
              className={inputCls}
              required
            >
              <option value='permanent'>Permanente (planta)</option>
              <option value='temporary'>Temporal</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Estatus</label>
            <select
              value={form.status}
              onChange={update("status")}
              className={inputCls}
            >
              <option value='active'>Activo</option>
              <option value='inactive'>Inactivo</option>
              <option value='on_leave'>En licencia</option>
              <option value='terminated'>Baja</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Foto</label>
            <input
              type='file'
              accept='image/png,image/jpeg'
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Datos personales */}
        <div>
          <SectionHeader icon={IdCard} title='Datos personales' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className={labelCls}>Nombre(s) *</label>
              <input
                type='text'
                value={form.firstName}
                onChange={update("firstName")}
                className={inputCls}
                placeholder='Ej. Juan Carlos'
                required
              />
            </div>
            <div>
              <label className={labelCls}>Apellido paterno *</label>
              <input
                type='text'
                value={form.lastName}
                onChange={update("lastName")}
                className={inputCls}
                placeholder='Ej. García'
                required
              />
            </div>
            <div>
              <label className={labelCls}>Apellido materno</label>
              <input
                type='text'
                value={form.secondLastName}
                onChange={update("secondLastName")}
                className={inputCls}
                placeholder='Ej. López'
              />
            </div>
            <div>
              <label className={labelCls}>Fecha de nacimiento</label>
              <input
                type='date'
                value={form.birthDate}
                onChange={update("birthDate")}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Género</label>
              <select
                value={form.gender}
                onChange={update("gender")}
                className={inputCls}
              >
                <option value=''>—</option>
                <option value='male'>Masculino</option>
                <option value='female'>Femenino</option>
                <option value='other'>Otro</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Estado civil</label>
              <select
                value={form.maritalStatus}
                onChange={update("maritalStatus")}
                className={inputCls}
              >
                <option value=''>—</option>
                <option value='soltero'>Soltero(a)</option>
                <option value='casado'>Casado(a)</option>
                <option value='union_libre'>Unión libre</option>
                <option value='divorciado'>Divorciado(a)</option>
                <option value='viudo'>Viudo(a)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>CURP</label>
              <input
                type='text'
                maxLength={18}
                value={form.curp}
                onChange={(e) =>
                  setForm((p) => ({ ...p, curp: e.target.value.toUpperCase() }))
                }
                className={`${inputCls} font-mono`}
                placeholder='GALO900101HMCXMN01'
              />
            </div>
            <div>
              <label className={labelCls}>RFC</label>
              <input
                type='text'
                maxLength={13}
                value={form.rfc}
                onChange={(e) =>
                  setForm((p) => ({ ...p, rfc: e.target.value.toUpperCase() }))
                }
                className={`${inputCls} font-mono`}
                placeholder='GALO9001018K0'
              />
            </div>
            <div>
              <label className={labelCls}>NSS</label>
              <input
                type='text'
                maxLength={11}
                value={form.nss}
                onChange={update("nss")}
                className={`${inputCls} font-mono`}
                placeholder='12345678901'
              />
            </div>
            <div>
              <label className={labelCls}>ID / Llave Checador</label>
              <input
                type='text'
                maxLength={50}
                value={form.checkerKey}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    checkerKey: e.target.value.toUpperCase(),
                  }))
                }
                className={`${inputCls} font-mono`}
                placeholder='Ej. CHK-000123'
              />
            </div>
          </div>
        </div>

        {/* Contacto */}
        <div>
          <SectionHeader icon={Mail} title='Contacto y emergencia' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className={labelCls}>Correo</label>
              <input
                type='email'
                value={form.email}
                onChange={update("email")}
                className={inputCls}
                placeholder='correo@empresa.com'
              />
            </div>
            <div>
              <label className={labelCls}>Teléfono</label>
              <input
                type='text'
                value={form.phone}
                onChange={update("phone")}
                className={inputCls}
                placeholder='667 123 4567'
              />
            </div>
            <div>
              <label className={labelCls}>Celular</label>
              <input
                type='text'
                value={form.mobile}
                onChange={update("mobile")}
                className={inputCls}
                placeholder='667 987 6543'
              />
            </div>
            <div>
              <label className={labelCls}>Contacto de emergencia</label>
              <input
                type='text'
                value={form.emergencyContact}
                onChange={update("emergencyContact")}
                className={inputCls}
                placeholder='Nombre del contacto'
              />
            </div>
            <div>
              <label className={labelCls}>Parentesco / relación</label>
              <input
                type='text'
                value={form.emergencyRelationship}
                onChange={update("emergencyRelationship")}
                className={inputCls}
                placeholder='Ej. Esposa, Madre, Hijo'
              />
            </div>
            <div>
              <label className={labelCls}>Tel. emergencia</label>
              <input
                type='text'
                value={form.emergencyPhone}
                onChange={update("emergencyPhone")}
                className={inputCls}
                placeholder='667 555 0000'
              />
            </div>
          </div>
        </div>

        {/* Dirección */}
        <div>
          <SectionHeader icon={MapPin} title='Dirección' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div className='md:col-span-2'>
              <label className={labelCls}>Calle</label>
              <input
                type='text'
                value={form.addressStreet}
                onChange={update("addressStreet")}
                className={inputCls}
                placeholder='Av. Principal'
              />
            </div>
            <div>
              <label className={labelCls}>Número</label>
              <input
                type='text'
                value={form.addressNumber}
                onChange={update("addressNumber")}
                className={inputCls}
                placeholder='123 Int. 4'
              />
            </div>
            <div>
              <label className={labelCls}>Colonia</label>
              <input
                type='text'
                value={form.addressColony}
                onChange={update("addressColony")}
                className={inputCls}
                placeholder='Col. Centro'
              />
            </div>
            <div>
              <label className={labelCls}>Ciudad</label>
              <input
                type='text'
                value={form.addressCity}
                onChange={update("addressCity")}
                className={inputCls}
                placeholder='Culiacán'
              />
            </div>
            <div>
              <label className={labelCls}>Estado</label>
              <input
                type='text'
                value={form.addressState}
                onChange={update("addressState")}
                className={inputCls}
                placeholder='Sinaloa'
              />
            </div>
            <div>
              <label className={labelCls}>C.P.</label>
              <input
                type='text'
                value={form.addressZip}
                onChange={update("addressZip")}
                className={inputCls}
                placeholder='80000'
              />
            </div>
          </div>
        </div>

        {/* Información laboral */}
        <div>
          <SectionHeader icon={Briefcase} title='Información laboral' />
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className={labelCls}>Departamento / Área</label>
              <input
                type='text'
                value={form.department}
                onChange={update("department")}
                className={inputCls}
                placeholder='Ej. Operaciones'
              />
            </div>
            {!isTemporaryEmployee && (
              <div>
                <label className={labelCls}>Puesto</label>
                <select
                  value={form.positionId}
                  onChange={(e) => handleSelectPosition(e.target.value)}
                  className={inputCls}
                >
                  <option value=''>Seleccionar puesto...</option>
                  {positionsCatalog.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} · {p.name}
                      {p?.group?.code ? ` · Grupo ${p.group.code}` : ""}
                    </option>
                  ))}
                </select>
                {form.position && (
                  <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                    Puesto asignado: {form.position}
                  </p>
                )}
              </div>
            )}
            <div>
              <label className={labelCls}>Entidad de trabajo</label>
              <select
                value={form.workLocation}
                onChange={update("workLocation")}
                className={inputCls}
              >
                <option value=''>Seleccionar entidad...</option>
                {entitiesCatalog
                  .filter((e) => e.isActive ?? e.is_active ?? true)
                  .map((entity) => (
                    <option key={entity.id} value={entity.name || ""}>
                      {entity.code ? `${entity.code} · ` : ""}
                      {entity.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Fecha de ingreso *</label>
              <input
                type='date'
                value={form.hireDate}
                onChange={update("hireDate")}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Fecha de baja</label>
              <input
                type='date'
                value={form.terminationDate}
                onChange={update("terminationDate")}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Periodicidad de pago</label>
              <select
                value={form.paymentFrequency}
                onChange={handlePaymentFrequencyChange}
                className={inputCls}
              >
                <option value='weekly'>Semanal</option>
                <option value='biweekly'>Quincenal</option>
                <option value='monthly'>Mensual</option>
              </select>
            </div>
            {!isTemporaryEmployee && (
              <div>
                <label className={labelCls}>Sueldo total del período</label>
                {isDestajo ? (
                  <div className='flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-600'>
                    <span className='text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide'>
                      Pago por destajo
                    </span>
                  </div>
                ) : (
                  <input
                    type='number'
                    step='0.01'
                    min='0'
                    value={form.salary}
                    onChange={update("salary")}
                    className={inputCls}
                    placeholder='2500.00'
                  />
                )}
              </div>
            )}
            {!isTemporaryEmployee && (
              <div>
                <label className={labelCls}>Tarifa diaria</label>
                {isDestajo ? (
                  <div className='flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-600'>
                    <span className='text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide'>
                      N/A · Destajo
                    </span>
                  </div>
                ) : (
                  <input
                    type='number'
                    step='0.0001'
                    min='0'
                    value={form.dailyRate}
                    onChange={(e) => {
                      const rate = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        dailyRate: rate,
                        salary: calcSalaryFromRate(rate, prev.paymentFrequency),
                      }));
                    }}
                    className={inputCls}
                    placeholder='357.14'
                  />
                )}
              </div>
            )}
            <div>
              <label className={labelCls}>Horas semanales</label>
              <input
                type='number'
                step='0.5'
                min='0'
                max='168'
                value={form.weeklyHours}
                onChange={update("weeklyHours")}
                className={inputCls}
                placeholder='48'
              />
            </div>
          </div>
        </div>

        <div>
          <label className={labelCls}>Notas</label>
          <textarea
            value={form.notes}
            onChange={update("notes")}
            rows={2}
            className={inputCls}
            placeholder='Observaciones adicionales...'
          />
        </div>

        <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
          <Button
            type='button'
            variant='outline'
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button type='submit' loading={saving}>
            {employee ? "Actualizar" : "Crear empleado"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ─────────────────────────────────────────────────────────────────────
// Modal: Contratos del empleado
// ─────────────────────────────────────────────────────────────────────
const ContractsModal = ({ isOpen, onClose, employee, enterprise }) => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const { contracts, loading, loadContracts, createContract, deleteContract } =
    useSfContracts();

  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({
    contractType: "permanent",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "",
    notes: "",
  });
  const [creating, setCreating] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [enterpriseBranding, setEnterpriseBranding] = useState(
    enterprise || null,
  );

  useEffect(() => {
    if (isOpen && employee?.id) {
      loadContracts({ sf_employee_id: employee.id });
    }
  }, [isOpen, employee?.id, loadContracts]);

  useEffect(() => {
    if (isOpen) {
      setNewForm({
        contractType: employee?.employeeType || "permanent",
        startDate: new Date().toISOString().slice(0, 10),
        endDate: "",
        notes: "",
      });
      setShowNew(false);
    }
  }, [isOpen, employee?.employeeType]);

  useEffect(() => {
    let cancelled = false;

    const loadEnterpriseBranding = async () => {
      if (!isOpen) return;

      const baseEnterprise = enterprise || employee?.enterprise || null;
      setEnterpriseBranding(baseEnterprise);

      if (!baseEnterprise?.id || baseEnterprise?.logo) return;

      try {
        const response = await enterprisesAPI.getById(baseEnterprise.id);
        const fullEnterprise = response?.data || response;
        const logoResponse = await enterprisesAPI.getLogoData(
          baseEnterprise.id,
        );
        const logoPayload = logoResponse?.data || logoResponse;
        if (!cancelled && fullEnterprise?.id) {
          setEnterpriseBranding({
            ...baseEnterprise,
            ...fullEnterprise,
            logoDataUrl:
              logoPayload?.logoDataUrl || logoPayload?.logo_data_url || null,
          });
        }
      } catch {
        // Si no se puede obtener branding completo, se mantiene fallback actual.
      }
    };

    loadEnterpriseBranding();

    return () => {
      cancelled = true;
    };
  }, [isOpen, enterprise, employee?.enterprise]);

  const ensureEnterpriseBrandingForDownload = async () => {
    const baseEnterprise =
      enterpriseBranding || enterprise || employee?.enterprise || null;
    if (!baseEnterprise?.id) return baseEnterprise;

    let resolved = { ...baseEnterprise };

    try {
      if (!resolved.logo && !resolved.logoUrl && !resolved.logo_url) {
        const response = await enterprisesAPI.getById(baseEnterprise.id);
        const fullEnterprise = response?.data || response;
        resolved = { ...resolved, ...(fullEnterprise || {}) };
      }

      if (!resolved.logoDataUrl) {
        const logoResponse = await enterprisesAPI.getLogoData(
          baseEnterprise.id,
        );
        const logoPayload = logoResponse?.data || logoResponse;
        resolved.logoDataUrl =
          logoPayload?.logoDataUrl || logoPayload?.logo_data_url || null;
        resolved.logo =
          resolved.logo || logoPayload?.logo || logoPayload?.logoUrl || null;
      }

      setEnterpriseBranding((prev) => ({ ...(prev || {}), ...resolved }));
    } catch {
      // Mantener fallback actual si no es posible resolver branding.
    }

    return resolved;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        sfEmployeeId: employee.id,
        contractType: newForm.contractType,
        startDate: newForm.startDate,
        endDate: newForm.endDate || null,
        notes: newForm.notes || null,
      };
      await createContract(payload);
      alert.success("Contrato creado");
      await loadContracts({ sf_employee_id: employee.id });
      setShowNew(false);
    } catch (err) {
      alert.error(err.message || "Error al crear contrato");
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (contract, format) => {
    setDownloadingId(`${contract.id}-${format}`);
    try {
      const resolvedBranding = await ensureEnterpriseBrandingForDownload();

      // Fusionar siempre: el employee del contrato tiene datos mínimos (index),
      // el prop `employee` viene de la lista completa con todos los campos.
      const enriched = {
        ...contract,
        employee: { ...employee, ...(contract.employee || {}) },
        enterprise: {
          ...(contract.enterprise || {}),
          ...(employee?.enterprise || {}),
          ...(resolvedBranding || enterpriseBranding || {}),
        },
        enterpriseLogo:
          resolvedBranding?.logo ||
          resolvedBranding?.logoUrl ||
          resolvedBranding?.logo_url ||
          enterpriseBranding?.logo ||
          enterpriseBranding?.logoUrl ||
          enterpriseBranding?.logo_url ||
          employee?.enterprise?.logo ||
          employee?.enterprise?.logoUrl ||
          employee?.enterprise?.logo_url ||
          contract?.enterprise?.logo ||
          contract?.enterprise?.logoUrl ||
          contract?.enterprise?.logo_url ||
          null,
        enterpriseLogoData:
          resolvedBranding?.logoDataUrl ||
          enterpriseBranding?.logoDataUrl ||
          employee?.enterprise?.logoDataUrl ||
          contract?.enterprise?.logoDataUrl ||
          null,
        enterpriseName:
          resolvedBranding?.name ||
          enterpriseBranding?.name ||
          employee?.enterprise?.name ||
          contract?.enterprise?.name ||
          "SPLENDID FARMS",
      };
      if (format === "pdf") {
        await downloadContractPdf(enriched);
      } else {
        await downloadContractDocx(enriched);
      }
      alert.success(`Contrato ${format.toUpperCase()} descargado`);
    } catch (err) {
      alert.error(err.message || "No se pudo generar el archivo");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (contract) => {
    const ok = await confirmDelete(
      `¿Eliminar contrato ${contract.code} v${contract.version}?`,
    );
    if (!ok) return;
    try {
      await deleteContract(contract.id);
      alert.success("Contrato eliminado");
      await loadContracts({ sf_employee_id: employee.id });
    } catch (err) {
      alert.error(err.message || "No se pudo eliminar");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Contratos · ${employee?.fullName || ""}`}
      size='xl'
    >
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Historial de contratos de{" "}
            <span className='font-mono font-medium text-gray-900 dark:text-white'>
              {employee?.code}
            </span>
          </p>
          {!showNew && (
            <Button onClick={() => setShowNew(true)} size='sm' icon={Plus}>
              Nuevo contrato
            </Button>
          )}
        </div>

        {showNew && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleCreate}
            className='border border-blue-200 dark:border-blue-800 rounded-xl p-4 bg-blue-50/60 dark:bg-blue-900/10 space-y-3'
          >
            <div className='flex items-center justify-between'>
              <h4 className='text-sm font-semibold text-blue-900 dark:text-blue-200'>
                Crear nuevo contrato
              </h4>
              <button
                type='button'
                onClick={() => setShowNew(false)}
                className='p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded'
                aria-label='Cerrar'
              >
                <X className='w-4 h-4' />
              </button>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
              <div>
                <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Tipo
                </label>
                <select
                  value={newForm.contractType}
                  onChange={(e) =>
                    setNewForm((p) => ({ ...p, contractType: e.target.value }))
                  }
                  className={inputCls}
                  required
                >
                  <option value='permanent'>Permanente</option>
                  <option value='temporary'>Temporal</option>
                </select>
              </div>
              <div>
                <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Inicio *
                </label>
                <input
                  type='date'
                  value={newForm.startDate}
                  onChange={(e) =>
                    setNewForm((p) => ({ ...p, startDate: e.target.value }))
                  }
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Fin (opcional)
                </label>
                <input
                  type='date'
                  value={newForm.endDate}
                  onChange={(e) =>
                    setNewForm((p) => ({ ...p, endDate: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className='block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Notas
              </label>
              <input
                type='text'
                value={newForm.notes}
                onChange={(e) =>
                  setNewForm((p) => ({ ...p, notes: e.target.value }))
                }
                className={inputCls}
              />
            </div>
            <div className='flex justify-end gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setShowNew(false)}
                disabled={creating}
              >
                Cancelar
              </Button>
              <Button type='submit' size='sm' loading={creating}>
                Crear contrato
              </Button>
            </div>
          </motion.form>
        )}

        {loading ? (
          <div className='py-12 text-center'>
            <RefreshCw className='w-8 h-8 text-blue-500 mx-auto animate-spin mb-3' />
            <p className='text-sm text-gray-500'>Cargando contratos...</p>
          </div>
        ) : contracts.length === 0 ? (
          <div className='py-12 text-center bg-gray-50 dark:bg-gray-700/30 rounded-xl'>
            <FileText className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3' />
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Sin contratos registrados.
            </p>
          </div>
        ) : (
          <div className='overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'>
            <table className='min-w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-700/50'>
                <tr>
                  <th className='px-3 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Folio
                  </th>
                  <th className='px-3 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Tipo
                  </th>
                  <th className='px-3 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Vigencia
                  </th>
                  <th className='px-3 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Estatus
                  </th>
                  <th className='px-3 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Creado
                  </th>
                  <th className='px-3 py-2.5 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800'>
                {contracts.map((c) => (
                  <tr
                    key={c.id}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
                  >
                    <td className='px-3 py-2.5 font-mono text-xs text-gray-900 dark:text-white'>
                      {c.code}
                      <span className='ml-1 text-gray-400'>v{c.version}</span>
                    </td>
                    <td className='px-3 py-2.5'>
                      <Badge
                        variant={
                          c.contractType === "permanent" ? "primary" : "warning"
                        }
                        size='sm'
                      >
                        {c.contractType === "permanent"
                          ? "Permanente"
                          : "Temporal"}
                      </Badge>
                    </td>
                    <td className='px-3 py-2.5 text-xs text-gray-700 dark:text-gray-300'>
                      {c.startDate?.slice(0, 10)}
                      {c.endDate ? ` → ${c.endDate.slice(0, 10)}` : " → ∞"}
                    </td>
                    <td className='px-3 py-2.5'>
                      <Badge
                        variant={
                          c.status === "active"
                            ? "success"
                            : c.status === "draft"
                              ? "default"
                              : c.status === "terminated"
                                ? "danger"
                                : "default"
                        }
                        size='sm'
                      >
                        {c.status}
                      </Badge>
                    </td>
                    <td className='px-3 py-2.5 text-xs text-gray-600 dark:text-gray-400'>
                      {c.createdAt
                        ? new Date(c.createdAt).toLocaleDateString("es-MX")
                        : "—"}
                    </td>
                    <td className='px-3 py-2.5'>
                      <div className='flex justify-end gap-1'>
                        <button
                          onClick={() => handleDownload(c, "pdf")}
                          disabled={downloadingId === `${c.id}-pdf`}
                          className='p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors disabled:opacity-50'
                          title='Descargar PDF'
                          aria-label='Descargar PDF'
                        >
                          {downloadingId === `${c.id}-pdf` ? (
                            <RefreshCw className='w-4 h-4 animate-spin' />
                          ) : (
                            <FileDown className='w-4 h-4' />
                          )}
                        </button>
                        <button
                          onClick={() => handleDownload(c, "docx")}
                          disabled={downloadingId === `${c.id}-docx`}
                          className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors disabled:opacity-50'
                          title='Descargar DOCX'
                          aria-label='Descargar DOCX'
                        >
                          {downloadingId === `${c.id}-docx` ? (
                            <RefreshCw className='w-4 h-4 animate-spin' />
                          ) : (
                            <FileText className='w-4 h-4' />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          className='p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                          title='Eliminar'
                          aria-label='Eliminar'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};

// ─────────────────────────────────────────────────────────────────────
// Vista principal
// ─────────────────────────────────────────────────────────────────────
const STATUS_LABELS = {
  active: "Activo",
  inactive: "Inactivo",
  on_leave: "En licencia",
  terminated: "Baja",
};

const STATUS_VARIANTS = {
  active: "success",
  inactive: "default",
  on_leave: "warning",
  terminated: "danger",
};

const CredentialBatchModal = ({
  isOpen,
  onClose,
  employees,
  enterpriseName,
}) => {
  const printRef = useRef(null);

  const handlePrint = () => {
    if (!printRef.current) return;

    const printWindow = window.open("", "_blank", "width=1200,height=900");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Credenciales Empleados SF</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { margin: 0; font-family: Arial, sans-serif; color: #111827; }
            .sheet {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 8mm;
            }
            .card {
              border: 1px solid #d1d5db;
              border-radius: 8px;
              padding: 10px;
              display: grid;
              grid-template-columns: 1fr 118px;
              gap: 8px;
              min-height: 54mm;
              box-sizing: border-box;
              break-inside: avoid;
            }
            .title { font-size: 11px; font-weight: 700; color: #1f2937; letter-spacing: .03em; text-transform: uppercase; }
            .name { font-size: 14px; font-weight: 700; margin-top: 4px; }
            .meta { font-size: 11px; margin-top: 4px; color: #374151; }
            .code { font-family: monospace; font-size: 11px; margin-top: 6px; color: #4b5563; }
            .qr-wrap { display: flex; align-items: center; justify-content: center; }
            .qr-wrap svg { width: 106px !important; height: 106px !important; }
          </style>
        </head>
        <body>
          ${printRef.current.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 350);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Credenciales para impresión (${employees.length})`}
      size='xl'
    >
      <div className='space-y-4'>
        <div className='flex items-center justify-between gap-3'>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Vista previa de credenciales con QR para impresión masiva.
          </p>
          <Button icon={Printer} onClick={handlePrint}>
            Imprimir credenciales
          </Button>
        </div>

        <div
          ref={printRef}
          className='max-h-[65vh] overflow-auto rounded-xl border border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900'
        >
          <div className='grid grid-cols-1 md:grid-cols-2 gap-3 sheet'>
            {employees.map((emp) => {
              const qrValue = String(emp.code || emp.id);

              return (
                <div
                  key={emp.id}
                  className='bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 card'
                >
                  <div>
                    <div className='text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 title'>
                      {enterpriseName || "Splendid Farms"}
                    </div>
                    <div className='text-base font-bold text-gray-900 dark:text-white mt-1 name'>
                      {emp.fullName || "Sin nombre"}
                    </div>
                    {emp.position && (
                      <div className='text-xs text-gray-600 dark:text-gray-300 mt-1 meta'>
                        {emp.position}
                      </div>
                    )}
                    {emp.department && (
                      <div className='text-xs text-gray-500 dark:text-gray-400 meta'>
                        {emp.department}
                      </div>
                    )}
                    {(emp.workLocation || emp.work_location) && (
                      <div className='text-[11px] text-gray-600 dark:text-gray-300 mt-1 meta'>
                        Entidad: {emp.workLocation || emp.work_location}
                      </div>
                    )}
                    {emp.nss && (
                      <div className='text-[11px] font-mono text-gray-500 dark:text-gray-400 mt-2 code'>
                        NSS: {emp.nss}
                      </div>
                    )}
                    <div className='text-[11px] font-mono text-gray-500 dark:text-gray-400 mt-1 code'>
                      Codigo QR: {qrValue}
                    </div>
                  </div>

                  <div className='flex flex-col items-center justify-center qr-wrap'>
                    <QRCode value={String(qrValue)} size={106} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
};

const EmpleadosSfView = () => {
  const { workspace, submodule } = useWorkspace();
  const enterpriseId = workspace?.enterprise?.id;
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const {
    employees,
    loading,
    pagination,
    loadEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  } = useSfEmployees();

  const { loadPositionsList } = useSfPositions();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [contractsEmployee, setContractsEmployee] = useState(null);
  const [positionOptions, setPositionOptions] = useState([]);
  const [entityOptions, setEntityOptions] = useState([]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);
  const [showCredentialBatchModal, setShowCredentialBatchModal] =
    useState(false);
  const [faceModalEmployee, setFaceModalEmployee] = useState(null);
  const [onlyUnenrolled, setOnlyUnenrolled] = useState(false);

  const fetchList = useCallback(() => {
    if (!enterpriseId) return;
    loadEmployees({
      enterprise_id: enterpriseId,
      search: search || undefined,
      employee_type: typeFilter || undefined,
      status: statusFilter || undefined,
      page,
    });
  }, [enterpriseId, search, typeFilter, statusFilter, page, loadEmployees]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const loadPositionOptions = useCallback(async () => {
    if (!enterpriseId) return;

    try {
      const list = await loadPositionsList({ enterprise_id: enterpriseId });
      setPositionOptions(list || []);
    } catch (err) {
      setPositionOptions([]);
      alert.error(err.message || "No se pudo cargar el catálogo de puestos");
    }
  }, [enterpriseId, loadPositionsList, alert]);

  useEffect(() => {
    loadPositionOptions();
  }, [loadPositionOptions]);

  const loadEntityOptions = useCallback(async () => {
    if (!enterpriseId) return;

    try {
      const response = await organizationAPI.entities.getAll({
        activeOnly: true,
      });
      setEntityOptions(response?.data || []);
    } catch (err) {
      setEntityOptions([]);
      alert.error(err.message || "No se pudo cargar el catálogo de entidades");
    }
  }, [enterpriseId, alert]);

  useEffect(() => {
    loadEntityOptions();
  }, [loadEntityOptions]);

  useEffect(() => {
    setSelectedEmployeeIds((prev) =>
      prev.filter((id) => employees.some((emp) => emp.id === id)),
    );
  }, [employees]);

  const handleSave = async (payload, photoFile) => {
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, payload, photoFile);
        alert.success("Empleado actualizado");
      } else {
        await createEmployee(payload, photoFile);
        alert.success("Empleado creado");
      }
      fetchList();
    } catch (err) {
      alert.error(err.message || "No se pudo guardar");
      throw err;
    }
  };

  const handleDelete = async (employee) => {
    const ok = await confirmDelete(
      `¿Dar de baja a ${employee.fullName}? Esta acción es reversible (baja lógica).`,
    );
    if (!ok) return;
    try {
      await deleteEmployee(employee.id);
      alert.success("Empleado dado de baja");
      fetchList();
    } catch (err) {
      alert.error(err.message || "No se pudo eliminar");
    }
  };

  const headerCount = useMemo(
    () => pagination?.total ?? employees.length,
    [pagination, employees.length],
  );

  const stats = useMemo(() => {
    const permanent = employees.filter(
      (e) => e.employeeType === "permanent",
    ).length;
    const temporary = employees.filter(
      (e) => e.employeeType === "temporary",
    ).length;
    const active = employees.filter((e) => e.status === "active").length;
    return { permanent, temporary, active };
  }, [employees]);

  const selectedEmployees = useMemo(
    () => employees.filter((emp) => selectedEmployeeIds.includes(emp.id)),
    [employees, selectedEmployeeIds],
  );

  // Filtro client-side "Sin biometría" — no dispara recarga al servidor.
  const visibleEmployees = useMemo(
    () =>
      onlyUnenrolled
        ? employees.filter((e) => !(e.hasFaceTemplate ?? e.has_face_template))
        : employees,
    [employees, onlyUnenrolled],
  );

  const isAllSelected =
    visibleEmployees.length > 0 &&
    visibleEmployees.every((emp) => selectedEmployeeIds.includes(emp.id));

  const toggleSelectEmployee = (employeeId) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId],
    );
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      const visibleIds = new Set(visibleEmployees.map((emp) => emp.id));
      setSelectedEmployeeIds((prev) => prev.filter((id) => !visibleIds.has(id)));
      return;
    }
    setSelectedEmployeeIds((prev) =>
      Array.from(new Set([...prev, ...visibleEmployees.map((emp) => emp.id)])),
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

  if (loading && employees.length === 0) return <LoadingScreen />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Users"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Empleados Splendid Farms"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {headerCount} empleados registrados · Personal con contratos
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditingEmployee(null);
            setShowForm(true);
          }}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Empleado
        </button>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-green-100 dark:bg-green-900/30 rounded-xl'>
            <Users className='w-5 h-5 text-green-600 dark:text-green-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {stats.active}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Activos
            </div>
          </div>
        </Card>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl'>
            <Briefcase className='w-5 h-5 text-blue-600 dark:text-blue-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {stats.permanent}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Permanentes
            </div>
          </div>
        </Card>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl'>
            <Calendar className='w-5 h-5 text-yellow-600 dark:text-yellow-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {stats.temporary}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Temporales
            </div>
          </div>
        </Card>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-3'>
          <div className='flex-1 min-w-[220px]'>
            <SearchBar
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder='Buscar por nombre, código, CURP...'
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los tipos</option>
            <option value='permanent'>Permanente</option>
            <option value='temporary'>Temporal</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estatus</option>
            <option value='active'>Activos</option>
            <option value='inactive'>Inactivos</option>
            <option value='on_leave'>En licencia</option>
            <option value='terminated'>Baja</option>
          </select>
          <label className='flex items-center gap-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm cursor-pointer select-none'>
            <input
              type='checkbox'
              checked={onlyUnenrolled}
              onChange={(e) => setOnlyUnenrolled(e.target.checked)}
              className='rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500'
            />
            <ScanFace className='w-4 h-4' />
            Sin biometría
          </label>
          <Button
            variant='outline'
            icon={IdCard}
            disabled={selectedEmployeeIds.length === 0}
            onClick={() => setShowCredentialBatchModal(true)}
          >
            Imprimir credenciales ({selectedEmployeeIds.length})
          </Button>
        </div>
      </Card>

      {/* Tabla */}
      {visibleEmployees.length === 0 ? (
        <Card className='p-12 text-center'>
          <Users className='w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600' />
          <h3 className='text-base font-medium text-gray-900 dark:text-gray-100 mb-1'>
            {search || typeFilter || statusFilter || onlyUnenrolled
              ? "Sin resultados"
              : "No hay empleados"}
          </h3>
          <p className='text-sm text-gray-500 dark:text-gray-400 mb-4'>
            {search || typeFilter || statusFilter || onlyUnenrolled
              ? "Ajusta los filtros para ver más resultados."
              : "Comienza dando de alta a tu primer empleado."}
          </p>
          {!search && !typeFilter && !statusFilter && !onlyUnenrolled && (
            <Button
              onClick={() => {
                setEditingEmployee(null);
                setShowForm(true);
              }}
              icon={Plus}
            >
              Nuevo empleado
            </Button>
          )}
        </Card>
      ) : (
        <Card className='overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700'>
                  <th className='px-4 py-3 text-center'>
                    <input
                      type='checkbox'
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                      aria-label='Seleccionar todos'
                    />
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Código
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Empleado
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Tipo
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Puesto / Área
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Ingreso
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Sueldo
                  </th>
                  <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Estatus
                  </th>
                  <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {visibleEmployees.map((emp) => (
                  <tr
                    key={emp.id}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
                  >
                    <td className='px-4 py-3 text-center'>
                      <input
                        type='checkbox'
                        checked={selectedEmployeeIds.includes(emp.id)}
                        onChange={() => toggleSelectEmployee(emp.id)}
                        aria-label={`Seleccionar ${emp.fullName}`}
                      />
                    </td>
                    <td className='px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400'>
                      {emp.code}
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-3'>
                        {emp.photoUrl ? (
                          <img
                            src={emp.photoUrl}
                            alt={emp.fullName}
                            className='w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-gray-700'
                          />
                        ) : (
                          <div className='w-9 h-9 rounded-full bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-semibold'>
                            {(emp.firstName?.[0] || "?") +
                              (emp.lastName?.[0] || "")}
                          </div>
                        )}
                        <div>
                          <div className='font-medium text-gray-900 dark:text-white'>
                            {emp.fullName}
                          </div>
                          {emp.curp && (
                            <div className='text-xs text-gray-400 font-mono'>
                              {emp.curp}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className='px-4 py-3'>
                      <Badge
                        variant={
                          emp.employeeType === "permanent"
                            ? "primary"
                            : "warning"
                        }
                        size='sm'
                      >
                        {emp.employeeType === "permanent"
                          ? "Permanente"
                          : "Temporal"}
                      </Badge>
                    </td>
                    <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                      <div>{emp.position || "—"}</div>
                      {emp.department && (
                        <div className='text-xs text-gray-500'>
                          {emp.department}
                        </div>
                      )}
                    </td>
                    <td className='px-4 py-3 text-sm text-gray-700 dark:text-gray-300'>
                      {emp.hireDate?.slice(0, 10) || "—"}
                    </td>
                    <td className='px-4 py-3 text-right text-sm text-gray-700 dark:text-gray-300'>
                      {emp.salary
                        ? Number(emp.salary).toLocaleString("es-MX", {
                            style: "currency",
                            currency: "MXN",
                            minimumFractionDigits: 2,
                          })
                        : "—"}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge
                        variant={STATUS_VARIANTS[emp.status] || "default"}
                        size='sm'
                      >
                        {STATUS_LABELS[emp.status] || emp.status}
                      </Badge>
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex justify-center gap-1'>
                        <button
                          onClick={() => setContractsEmployee(emp)}
                          className='p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-colors'
                          title='Contratos'
                          aria-label='Ver contratos'
                        >
                          <FileText className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => setFaceModalEmployee(emp)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            emp.hasFaceTemplate || emp.has_face_template
                              ? "text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                              : "text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                          }`}
                          title={
                            emp.hasFaceTemplate || emp.has_face_template
                              ? "Biometría enrolada — click para gestionar"
                              : "Sin biometría — click para enrolar"
                          }
                          aria-label='Biometría facial'
                        >
                          <ScanFace className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => {
                            setEditingEmployee(emp);
                            setShowForm(true);
                          }}
                          className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                          title='Editar'
                          aria-label='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(emp)}
                          className='p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors'
                          title='Baja lógica'
                          aria-label='Baja lógica'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Paginación — ligada al estado de paginación del servidor, no al
          conteo de `visibleEmployees` (filtrado client-side de "sin
          biometría"), para que no desaparezca cuando el filtro deja la
          página actual sin resultados visibles. */}
      {pagination && pagination.lastPage > 1 && (
        <Card className='overflow-hidden'>
          <div className='flex items-center justify-between px-4 py-3 bg-gray-50/50 dark:bg-gray-700/20'>
            <span className='text-sm text-gray-600 dark:text-gray-400'>
              Página {pagination.currentPage} de {pagination.lastPage} ·{" "}
              {pagination.total} registros
            </span>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                size='sm'
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Button>
              <Button
                variant='outline'
                size='sm'
                disabled={page >= pagination.lastPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </Card>
      )}

      <EmployeeFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingEmployee(null);
        }}
        employee={editingEmployee}
        enterpriseId={enterpriseId}
        onSave={handleSave}
        alert={alert}
        positionsCatalog={positionOptions}
        entitiesCatalog={entityOptions}
      />

      <ContractsModal
        isOpen={!!contractsEmployee}
        onClose={() => setContractsEmployee(null)}
        employee={contractsEmployee}
        enterprise={workspace?.enterprise}
      />

      <CredentialBatchModal
        isOpen={showCredentialBatchModal}
        onClose={() => setShowCredentialBatchModal(false)}
        employees={selectedEmployees}
        enterpriseName={workspace?.enterprise?.name}
      />

      <FaceEnrollModal
        isOpen={!!faceModalEmployee}
        employee={faceModalEmployee}
        onClose={() => setFaceModalEmployee(null)}
        onEnrolled={fetchList}
      />
    </motion.div>
  );
};

export default EmpleadosSfView;

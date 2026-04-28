import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Briefcase,
  Grid3X3,
  DollarSign,
} from "lucide-react";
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
  useSfPositionGroups,
  useSfPositions,
} from "../../../../hooks/splendidfarms/administration/personal";

const inputCls =
  "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

const GroupFormModal = ({ isOpen, onClose, record, enterpriseId, onSave }) => {
  const [form, setForm] = useState({
    code: "",
    name: "",
    salary: "",
    isActive: true,
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setForm({
        code: record.code || "",
        name: record.name || "",
        salary: record.salary ?? "",
        isActive: record.isActive ?? true,
        notes: record.notes || "",
      });
      return;
    }
    setForm({ code: "", name: "", salary: "", isActive: true, notes: "" });
  }, [record, isOpen]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        enterpriseId,
        code: form.code.toUpperCase(),
        name: form.name,
        salary: form.salary,
        isActive: form.isActive,
        notes: form.notes,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={record ? "Editar grupo salarial" : "Nuevo grupo salarial"}
      size='md'
    >
      <form onSubmit={submit} className='space-y-4'>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <label
              htmlFor='group-code'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Clave de grupo *
            </label>
            <input
              id='group-code'
              maxLength={30}
              value={form.code}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  code: e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase(),
                }))
              }
              className={`${inputCls} uppercase font-mono`}
              placeholder='Ej. A, B, EMPACADORES'
              required
            />
          </div>
          <div>
            <label
              htmlFor='group-salary'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Salario *
            </label>
            <input
              id='group-salary'
              type='number'
              step='0.01'
              min='0'
              value={form.salary}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, salary: e.target.value }))
              }
              className={inputCls}
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor='group-name'
            className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
          >
            Nombre
          </label>
          <input
            id='group-name'
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            className={inputCls}
            placeholder='Ej. Empaque Base'
          />
        </div>

        <label className='flex items-center gap-2 cursor-pointer'>
          <input
            type='checkbox'
            checked={form.isActive}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, isActive: e.target.checked }))
            }
            className='w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500'
          />
          <span className='text-sm text-gray-700 dark:text-gray-300'>
            Activo
          </span>
        </label>

        <div>
          <label
            htmlFor='group-notes'
            className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
          >
            Notas
          </label>
          <textarea
            id='group-notes'
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
            rows={2}
            className={inputCls}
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
            {record ? "Actualizar" : "Crear grupo"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const PositionFormModal = ({
  isOpen,
  onClose,
  record,
  enterpriseId,
  groups,
  onSave,
}) => {
  const [form, setForm] = useState({
    name: "",
    sfPositionGroupId: "",
    department: "",
    isActive: true,
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setForm({
        name: record.name || "",
        sfPositionGroupId: record.sfPositionGroupId || "",
        department: record.department || "",
        isActive: record.isActive ?? true,
        notes: record.notes || "",
      });
      return;
    }

    setForm({
      name: "",
      sfPositionGroupId: groups[0]?.id || "",
      department: "",
      isActive: true,
      notes: "",
    });
  }, [record, isOpen, groups]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        enterpriseId,
        name: form.name,
        sfPositionGroupId: Number(form.sfPositionGroupId),
        department: form.department,
        isActive: form.isActive,
        notes: form.notes,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={record ? "Editar puesto" : "Nuevo puesto"}
      size='md'
    >
      <form onSubmit={submit} className='space-y-4'>
        <div>
          <label
            htmlFor='position-name'
            className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
          >
            Puesto *
          </label>
          <input
            id='position-name'
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            className={inputCls}
            required
          />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <label
              htmlFor='position-group'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Grupo salarial *
            </label>
            <select
              id='position-group'
              value={form.sfPositionGroupId}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sfPositionGroupId: e.target.value,
                }))
              }
              className={inputCls}
              required
            >
              <option value=''>Seleccionar...</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.code} · {g.name || `Grupo ${g.code}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor='position-department'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Departamento
            </label>
            <input
              id='position-department'
              value={form.department}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, department: e.target.value }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <label className='flex items-center gap-2 cursor-pointer'>
          <input
            type='checkbox'
            checked={form.isActive}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, isActive: e.target.checked }))
            }
            className='w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500'
          />
          <span className='text-sm text-gray-700 dark:text-gray-300'>
            Activo
          </span>
        </label>

        <div>
          <label
            htmlFor='position-notes'
            className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
          >
            Notas
          </label>
          <textarea
            id='position-notes'
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
            rows={2}
            className={inputCls}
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
            {record ? "Actualizar" : "Crear puesto"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const salaryFmt = (value) =>
  Number(value || 0).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  });

const CatalogosPersonalSfView = () => {
  const { workspace, submodule } = useWorkspace();
  const enterpriseId = workspace?.enterprise?.id;
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const {
    groups,
    loading: groupsLoading,
    loadGroups,
    loadGroupsList,
    createGroup,
    updateGroup,
    deleteGroup,
  } = useSfPositionGroups();

  const {
    positions,
    loading: positionsLoading,
    loadPositions,
    createPosition,
    updatePosition,
    deletePosition,
  } = useSfPositions();

  const [search, setSearch] = useState("");
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [showPositionModal, setShowPositionModal] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [groupOptions, setGroupOptions] = useState([]);

  const isGroupsView = submodule?.slug === "grupos";
  const isPositionsView = submodule?.slug === "puestos";

  const refreshData = useCallback(async () => {
    if (!enterpriseId) return;

    const params = {
      enterprise_id: enterpriseId,
      search: search || undefined,
      per_page: 200,
    };

    if (isGroupsView) {
      await loadGroups(params);
      return;
    }

    await Promise.all([
      loadPositions(params),
      loadGroupsList({ enterprise_id: enterpriseId }),
    ]);
  }, [
    enterpriseId,
    isGroupsView,
    loadGroups,
    loadGroupsList,
    loadPositions,
    search,
  ]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!enterpriseId || !isPositionsView) return;
    loadGroupsList({ enterprise_id: enterpriseId }).then((items) =>
      setGroupOptions(items || []),
    );
  }, [enterpriseId, isPositionsView, loadGroupsList]);

  const saveGroup = async (payload) => {
    try {
      if (editingGroup) {
        await updateGroup(editingGroup.id, payload);
        alert.success("Grupo actualizado");
      } else {
        await createGroup(payload);
        alert.success("Grupo creado");
      }
      await refreshData();
    } catch (err) {
      alert.error(err.message || "No se pudo guardar el grupo");
      throw err;
    }
  };

  const savePosition = async (payload) => {
    try {
      if (editingPosition) {
        await updatePosition(editingPosition.id, payload);
        alert.success("Puesto actualizado");
      } else {
        await createPosition(payload);
        alert.success("Puesto creado");
      }
      await refreshData();
    } catch (err) {
      alert.error(err.message || "No se pudo guardar el puesto");
      throw err;
    }
  };

  const removeGroup = async (record) => {
    const ok = await confirmDelete(`¿Eliminar grupo ${record.code}?`);
    if (!ok) return;
    try {
      await deleteGroup(record.id);
      alert.success("Grupo eliminado");
      await refreshData();
    } catch (err) {
      alert.error(err.message || "No se pudo eliminar el grupo");
    }
  };

  const removePosition = async (record) => {
    const ok = await confirmDelete(`¿Eliminar puesto ${record.name}?`);
    if (!ok) return;
    try {
      await deletePosition(record.id);
      alert.success("Puesto eliminado");
      await refreshData();
    } catch (err) {
      alert.error(err.message || "No se pudo eliminar el puesto");
    }
  };

  const currentLoading = groupsLoading || positionsLoading;
  const listCount = isGroupsView ? groups.length : positions.length;

  const headerIcon = useMemo(
    () => (isGroupsView ? "Grid3X3" : "Briefcase"),
    [isGroupsView],
  );

  if (!enterpriseId) {
    return (
      <div className='container mx-auto px-4 py-8'>
        <Card className='p-8 text-center'>
          <p className='text-sm text-gray-500'>Selecciona una empresa.</p>
        </Card>
      </div>
    );
  }

  if (currentLoading && listCount === 0) return <LoadingScreen />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || headerIcon}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name ||
                (isGroupsView ? "Grupos Salariales" : "Puestos")}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {listCount} registros en catálogo
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (isGroupsView) {
              setEditingGroup(null);
              setShowGroupModal(true);
              return;
            }
            setEditingPosition(null);
            setShowPositionModal(true);
          }}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          {isGroupsView ? "Nuevo Grupo" : "Nuevo Puesto"}
        </button>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl'>
            {isGroupsView ? (
              <Grid3X3 className='w-5 h-5 text-blue-600 dark:text-blue-400' />
            ) : (
              <Briefcase className='w-5 h-5 text-blue-600 dark:text-blue-400' />
            )}
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {listCount}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              {isGroupsView ? "Grupos" : "Puestos"}
            </div>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl'>
            <DollarSign className='w-5 h-5 text-emerald-600 dark:text-emerald-400' />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {isGroupsView
                ? salaryFmt(
                    groups.reduce((sum, g) => sum + Number(g.salary || 0), 0),
                  )
                : salaryFmt(
                    positions.reduce(
                      (sum, p) => sum + Number(p.group?.salary || 0),
                      0,
                    ),
                  )}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Suma referencial
            </div>
          </div>
        </Card>

        <Card className='p-4 flex items-center gap-3'>
          <div className='p-2.5 bg-amber-100 dark:bg-amber-900/30 rounded-xl'>
            <DynamicIcon
              name='CheckCircle2'
              className='w-5 h-5 text-amber-600 dark:text-amber-400'
            />
          </div>
          <div>
            <div className='text-2xl font-bold text-gray-900 dark:text-white'>
              {isGroupsView
                ? groups.filter((g) => g.isActive).length
                : positions.filter((p) => p.isActive).length}
            </div>
            <div className='text-xs text-gray-500 dark:text-gray-400'>
              Activos
            </div>
          </div>
        </Card>
      </div>

      <Card className='p-4'>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={
            isGroupsView
              ? "Buscar por letra o nombre del grupo"
              : "Buscar por puesto, código o departamento"
          }
        />
      </Card>

      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          {isGroupsView ? (
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700'>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Grupo
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Nombre
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Salario
                  </th>
                  <th className='px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Puestos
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
                {groups.map((group) => (
                  <tr
                    key={group.id}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
                  >
                    <td className='px-4 py-3 font-mono font-semibold text-gray-900 dark:text-white'>
                      {group.code}
                    </td>
                    <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                      {group.name || `Grupo ${group.code}`}
                    </td>
                    <td className='px-4 py-3 text-right text-gray-700 dark:text-gray-300'>
                      {salaryFmt(group.salary)}
                    </td>
                    <td className='px-4 py-3 text-center text-gray-700 dark:text-gray-300'>
                      {group.positionsCount || 0}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge
                        variant={group.isActive ? "success" : "default"}
                        size='sm'
                      >
                        {group.isActive ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex justify-center gap-1'>
                        <button
                          onClick={() => {
                            setEditingGroup(group);
                            setShowGroupModal(true);
                          }}
                          className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                          title='Editar'
                          aria-label='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => removeGroup(group)}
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
          ) : (
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700'>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Código
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Puesto
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Grupo
                  </th>
                  <th className='px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Departamento
                  </th>
                  <th className='px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                    Salario del grupo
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
                {positions.map((position) => (
                  <tr
                    key={position.id}
                    className='hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors'
                  >
                    <td className='px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400'>
                      {position.code}
                    </td>
                    <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                      {position.name}
                    </td>
                    <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                      <span className='font-mono font-semibold mr-2'>
                        {position.group?.code || "—"}
                      </span>
                      {position.group?.name || ""}
                    </td>
                    <td className='px-4 py-3 text-gray-700 dark:text-gray-300'>
                      {position.department || "—"}
                    </td>
                    <td className='px-4 py-3 text-right text-gray-700 dark:text-gray-300'>
                      {salaryFmt(position.group?.salary || 0)}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge
                        variant={position.isActive ? "success" : "default"}
                        size='sm'
                      >
                        {position.isActive ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex justify-center gap-1'>
                        <button
                          onClick={() => {
                            setEditingPosition(position);
                            setShowPositionModal(true);
                          }}
                          className='p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors'
                          title='Editar'
                          aria-label='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => removePosition(position)}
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
          )}
        </div>

        {listCount === 0 && (
          <div className='text-center py-10 text-gray-500 dark:text-gray-400'>
            No hay registros en este catálogo.
          </div>
        )}
      </Card>

      <GroupFormModal
        isOpen={showGroupModal}
        onClose={() => {
          setShowGroupModal(false);
          setEditingGroup(null);
        }}
        record={editingGroup}
        enterpriseId={enterpriseId}
        onSave={saveGroup}
      />

      <PositionFormModal
        isOpen={showPositionModal}
        onClose={() => {
          setShowPositionModal(false);
          setEditingPosition(null);
        }}
        record={editingPosition}
        enterpriseId={enterpriseId}
        groups={groupOptions}
        onSave={savePosition}
      />
    </motion.div>
  );
};

export default CatalogosPersonalSfView;

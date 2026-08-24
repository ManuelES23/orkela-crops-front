import React, { useMemo, useState } from "react";
import { useEnterprises, useAdminSchedules } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { motion, useReducedMotion } from "framer-motion";
import { EnterpriseFormModal } from "../../components/admin";
import { Badge } from "../../components/sistema";
import EnterpriseMark from "../../components/workspace/EnterpriseMark";
import {
  Building2,
  Plus,
  Search,
  SearchX,
  Edit,
  Trash2,
  Users,
  FolderKanban,
  Globe,
  Clock,
  CalendarOff,
} from "lucide-react";

// Mismo default que usa el backend (columna `color` de enterprises) cuando
// no se especifica color al dar de alta — verde de marca de Orkela Crops
// (VITE_BRAND_PRIMARY_COLOR / --color-brand), no el azul heredado de SENTINEL.
const DEFAULT_ENTERPRISE_COLOR = "#59b45f";

// Etiquetas legibles para las empresas "espejo" (mirrorSourceSlug) —
// slugs reales de las 3 suites que Task 6 aprovisiona en el backend.
const SUITE_LABELS = {
  splendidfarms: "Espejo · Agrícola",
  grupoesplendido: "Espejo · RH",
  splendidbyporvenir: "Espejo · Comercio",
};

// Variants de entrada del grid — stagger sutil (40ms/tarjeta) para que las
// tarjetas aparezcan en cascada en vez de todas a la vez.
const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

// Dos siluetas para el blob decorativo del header — mismo mecanismo que
// EnterpriseMark (--mark-a/--mark-b + las clases globales .mark-shape/
// .mark-aura de index.css, que ya respetan prefers-reduced-motion).
const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

const Enterprises = () => {
  const {
    enterprises,
    loading,
    createEnterprise,
    updateEnterprise,
    deleteEnterprise,
    refetch: refetchEnterprises,
  } = useEnterprises();

  const {
    schedules,
    createSchedule,
    assignToEnterprise,
    unassignFromEnterprise,
    getSchedulesByEnterprise,
  } = useAdminSchedules();

  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedEnterprise, setSelectedEnterprise] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    domain: "",
    active: true,
    color: DEFAULT_ENTERPRISE_COLOR,
    mirror_source_slug: "",
  });

  const handleCreateEnterprise = async (e) => {
    e.preventDefault();
    try {
      await createEnterprise(formData, logoFile);
      alert.success("Empresa creada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al crear la empresa: " + (err.message || "Error desconocido"),
      );
      console.error("Error al crear empresa:", err);
    }
  };

  const handleUpdateEnterprise = async (e) => {
    e.preventDefault();
    try {
      await updateEnterprise(selectedEnterprise.id, formData, logoFile);
      alert.success("Empresa actualizada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al actualizar la empresa: " +
          (err.message || "Error desconocido"),
      );
      console.error("Error al actualizar empresa:", err);
    }
  };

  const handleDeleteEnterprise = async (enterprise) => {
    await confirmDelete(enterprise.name, async () => {
      try {
        await deleteEnterprise(enterprise.id);
        alert.success("Empresa eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la empresa: " +
            (err.message || "Error desconocido"),
        );
        console.error("Error al eliminar empresa:", err);
        throw err;
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (enterprise) => {
    setSelectedEnterprise(enterprise);
    setFormData({
      name: enterprise.name,
      description: enterprise.description || "",
      domain: enterprise.domain || "",
      active: enterprise.active,
      color: enterprise.color || DEFAULT_ENTERPRISE_COLOR,
      mirror_source_slug: enterprise.mirrorSourceSlug || "",
    });
    setLogoFile(null); // Reset logo file on edit
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      domain: "",
      active: true,
      color: DEFAULT_ENTERPRISE_COLOR,
      mirror_source_slug: "",
    });
    setSelectedEnterprise(null);
    setLogoFile(null);
  };

  // Handlers para horarios
  const handleCreateSchedule = async (scheduleData) => {
    try {
      const created = await createSchedule(scheduleData);
      alert.success("Horario creado exitosamente");
      return created;
    } catch (err) {
      alert.error(
        "Error al crear horario: " + (err.message || "Error desconocido"),
      );
      return null;
    }
  };

  const handleAssignSchedule = async (scheduleId, enterpriseId, isDefault) => {
    try {
      await assignToEnterprise(scheduleId, enterpriseId, isDefault);
      alert.success("Horario asignado exitosamente");
    } catch (err) {
      alert.error(
        "Error al asignar horario: " + (err.message || "Error desconocido"),
      );
    }
  };

  const handleUnassignSchedule = async (scheduleId, enterpriseId) => {
    try {
      await unassignFromEnterprise(scheduleId, enterpriseId);
      alert.success("Horario desasignado");
    } catch (err) {
      alert.error(
        "Error al desasignar horario: " + (err.message || "Error desconocido"),
      );
    }
  };

  // Contar horarios por empresa
  const getScheduleCount = (enterpriseId) => {
    return getSchedulesByEnterprise(enterpriseId).length;
  };

  const filteredEnterprises =
    enterprises?.filter(
      (enterprise) =>
        enterprise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enterprise.slug?.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || [];

  const hasNoEnterprises = !loading && (enterprises?.length || 0) === 0;
  const hasNoResults =
    !loading && !hasNoEnterprises && filteredEnterprises.length === 0;

  // KPIs de contexto del header — responden "cuántas hay, cuántas activas,
  // qué tan grande es esto" de un vistazo, antes de contar tarjetas a mano.
  const kpis = useMemo(() => {
    const list = enterprises || [];
    return {
      total: list.length,
      activas: list.filter((e) => e.active).length,
      apps: list.reduce((sum, e) => sum + (e.applicationsCount || 0), 0),
      sinHorario: list.filter((e) => getScheduleCount(e.id) === 0).length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enterprises, schedules]);

  return (
    <div className='space-y-6'>
      {/* Header con contexto inmediato (KPIs) y blob decorativo de marca */}
      <div className='relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 sm:p-7'>
        <span
          aria-hidden='true'
          className='mark-aura absolute -top-16 -right-10 pointer-events-none'
          style={{
            width: 260,
            height: 260,
            background: "var(--color-brand-500)",
            opacity: 0.14,
            borderRadius: HEADER_BLOB_B,
            filter: "blur(30px)",
            "--mark-a": HEADER_BLOB_A,
            "--mark-b": HEADER_BLOB_B,
          }}
        />

        <div className='relative flex items-center justify-between gap-4 flex-wrap'>
          <div className='flex items-center gap-3'>
            <div className='p-2.5 bg-linear-to-br from-brand-500 to-brand-600 rounded-xl shadow-lg shadow-brand-500/20'>
              <Building2 className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Gestión de Empresas
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                {kpis.total} empresa{kpis.total !== 1 ? "s" : ""} registrada
                {kpis.total !== 1 ? "s" : ""} en el sistema
              </p>
            </div>
          </div>
          <motion.button
            onClick={openCreateModal}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            className='flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900'
          >
            <Plus className='w-5 h-5' />
            Nueva Empresa
          </motion.button>
        </div>

        {!hasNoEnterprises && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.total}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Empresas totales
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.activas}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Activas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.apps}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Apps asignadas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span
                className={`block font-display text-2xl font-semibold tabular-nums ${
                  kpis.sinHorario > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {kpis.sinHorario}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Sin horario
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar empresas...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label='Buscar empresas por nombre o slug'
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
          />
        </div>
      </div>

      {/* Loading: skeleton de tarjetas en vez de spinner genérico */}
      {loading && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse'
            >
              <div className='flex items-center gap-3 mb-4'>
                <div className='w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700' />
                <div className='flex-1 space-y-2'>
                  <div className='h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700' />
                  <div className='h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                </div>
              </div>
              <div className='h-3 w-full rounded bg-gray-200 dark:bg-gray-700 mb-2' />
              <div className='h-3 w-4/5 rounded bg-gray-200 dark:bg-gray-700 mb-4' />
              <div className='h-8 w-full rounded bg-gray-100 dark:bg-gray-700/60' />
            </div>
          ))}
        </div>
      )}

      {/* Empty state: sin empresas en el sistema */}
      {hasNoEnterprises && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <Building2 className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Aún no hay empresas
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Crea la primera empresa del sistema para empezar a asignarle
            aplicaciones, usuarios y horarios.
          </p>
          <button
            onClick={openCreateModal}
            className='mt-4 flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow'
          >
            <Plus className='w-4 h-4' />
            Crear primera empresa
          </button>
        </div>
      )}

      {/* Empty state: la búsqueda no encontró nada */}
      {hasNoResults && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-gray-100 dark:bg-gray-700/50 rounded-full mb-4'>
            <SearchX className='w-8 h-8 text-gray-400 dark:text-gray-500' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Sin resultados para "{searchTerm}"
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            No encontramos empresas que coincidan con tu búsqueda.
          </p>
          <button
            onClick={() => setSearchTerm("")}
            className='mt-4 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      {/* Enterprises Grid */}
      {!loading && filteredEnterprises.length > 0 && (
        <motion.div
          variants={shouldReduceMotion ? undefined : gridVariants}
          initial={shouldReduceMotion ? undefined : "hidden"}
          animate={shouldReduceMotion ? undefined : "show"}
          className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        >
          {filteredEnterprises.map((enterprise) => {
            const accent = enterprise.color || DEFAULT_ENTERPRISE_COLOR;
            return (
              <motion.div
                key={enterprise.id}
                variants={shouldReduceMotion ? undefined : cardVariants}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: -4,
                        scale: 1.01,
                        borderColor: accent,
                        boxShadow: `0 18px 32px -16px ${accent}59`,
                      }
                }
                className='group relative bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 pl-6 pr-6 py-6 overflow-hidden'
              >
                {/* Barra de acento con el color real de la empresa */}
                <span
                  aria-hidden='true'
                  className='absolute left-0 top-0 bottom-0 w-1'
                  style={{ backgroundColor: accent }}
                />

                <div className='flex items-start justify-between mb-4'>
                  <div className='flex items-center gap-3'>
                    <EnterpriseMark
                      color={accent}
                      name={enterprise.name}
                      logoUrl={enterprise.logo}
                      seed={enterprise.id}
                      size='md'
                    />
                    <div>
                      <h3 className='font-semibold text-gray-900 dark:text-white'>
                        {enterprise.name}
                      </h3>
                      {enterprise.slug && (
                        <p className='text-xs text-gray-500 dark:text-gray-400'>
                          @{enterprise.slug}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className='flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity'>
                    <button
                      onClick={() => openEditModal(enterprise)}
                      className='p-2 text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-400 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                      title='Editar'
                      aria-label={`Editar ${enterprise.name}`}
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDeleteEnterprise(enterprise)}
                      className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
                      title='Eliminar'
                      aria-label={`Eliminar ${enterprise.name}`}
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>

                {enterprise.description && (
                  <p className='text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2'>
                    {enterprise.description}
                  </p>
                )}

                <div className='space-y-2'>
                  {enterprise.domain && (
                    <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400'>
                      <Globe className='w-4 h-4' />
                      <span className='truncate'>{enterprise.domain}</span>
                    </div>
                  )}
                  <Badge
                    variant={enterprise.mirrorSourceSlug ? "primary" : "default"}
                    size='sm'
                  >
                    {enterprise.mirrorSourceSlug
                      ? (SUITE_LABELS[enterprise.mirrorSourceSlug] ?? "Espejo")
                      : "Independiente"}
                  </Badge>
                  <div className='flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700'>
                    <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
                      <div className='flex items-center gap-1'>
                        <Users className='w-4 h-4' />
                        <span>{enterprise.usersCount || 0} usuarios</span>
                      </div>
                      <div className='flex items-center gap-1'>
                        <FolderKanban className='w-4 h-4' />
                        <span>{enterprise.applicationsCount || 0} apps</span>
                      </div>
                      <div
                        className={`flex items-center gap-1 ${
                          getScheduleCount(enterprise.id) === 0
                            ? "text-amber-600 dark:text-amber-400"
                            : ""
                        }`}
                      >
                        {getScheduleCount(enterprise.id) === 0 ? (
                          <CalendarOff className='w-4 h-4' />
                        ) : (
                          <Clock className='w-4 h-4' />
                        )}
                        <span>{getScheduleCount(enterprise.id)} horarios</span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        enterprise.active
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                      }`}
                    >
                      {enterprise.active ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Modal Crear/Editar Empresa */}
      <EnterpriseFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        enterprise={selectedEnterprise}
        formData={formData}
        setFormData={setFormData}
        logoFile={logoFile}
        setLogoFile={setLogoFile}
        onSubmit={
          selectedEnterprise ? handleUpdateEnterprise : handleCreateEnterprise
        }
        onProvisioned={refetchEnterprises}
        schedules={schedules}
        onCreateSchedule={handleCreateSchedule}
        onAssignSchedule={handleAssignSchedule}
        onUnassignSchedule={handleUnassignSchedule}
      />
    </div>
  );
};

export default Enterprises;

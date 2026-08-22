import React, { useMemo, useState } from "react";
import { useApplications, useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { ApplicationFormModal } from "../../components/admin";
import { DynamicIcon } from "../../components/sistema";
import { motion, useReducedMotion } from "framer-motion";
import {
  FolderKanban,
  Plus,
  Search,
  SearchX,
  Edit,
  Trash2,
  Building2,
  Link2Off,
} from "lucide-react";

// Mismo verde de marca que Enterprises.jsx usa como fallback — una app sin
// empresa resuelta (dato corrupto/huérfano) cae aquí en vez de romper el
// render con un color undefined.
const DEFAULT_ACCENT = "#59b45f";

const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

const Applications = () => {
  const {
    applications,
    loading,
    createApplication,
    updateApplication,
    deleteApplication,
  } = useApplications();
  const { enterprises } = useEnterprises();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    enterpriseId: "",
    icon: "",
    path: "",
    active: true,
  });

  const handleCreateApplication = async (e) => {
    e.preventDefault();
    try {
      await createApplication({
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        enterprise_id: formData.enterpriseId,
        icon: formData.icon,
        path: formData.path,
        is_active: formData.active,
      });
      alert.success("Aplicación creada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al crear la aplicación: " + (err.message || "Error desconocido")
      );
    }
  };

  const handleUpdateApplication = async (e) => {
    e.preventDefault();
    try {
      await updateApplication(selectedApplication.id, {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        enterprise_id: formData.enterpriseId,
        icon: formData.icon,
        path: formData.path,
        is_active: formData.active,
      });
      alert.success("Aplicación actualizada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al actualizar la aplicación: " +
          (err.message || "Error desconocido")
      );
    }
  };

  const handleDeleteApplication = async (application) => {
    await confirmDelete(application.name, async () => {
      try {
        await deleteApplication(application.id);
        alert.success("Aplicación eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la aplicación: " +
            (err.message || "Error desconocido")
        );
        throw err; // Re-throw para que el modal sepa que hubo error
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (application) => {
    setSelectedApplication(application);
    setFormData({
      name: application.name,
      slug: application.slug,
      description: application.description || "",
      enterpriseId: application.enterpriseId || application.enterprise_id,
      icon: application.icon || "",
      path: application.path || "",
      active:
        application.active !== undefined
          ? application.active
          : application.is_active,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      enterpriseId: "",
      icon: "",
      path: "",
      active: true,
    });
    setSelectedApplication(null);
  };

  const filteredApplications =
    applications?.filter(
      (app) =>
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.slug?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  const getEnterprise = (application) =>
    enterprises?.find(
      (e) => e.id === (application.enterpriseId || application.enterprise_id),
    );

  const hasNoApplications = !loading && (applications?.length || 0) === 0;
  const hasNoResults =
    !loading && !hasNoApplications && filteredApplications.length === 0;

  // KPIs de contexto — igual que en Enterprises, responden de un vistazo
  // en vez de contar tarjetas.
  const kpis = useMemo(() => {
    const list = applications || [];
    const active = list.filter((a) => a.active).length;
    const enterprisesCovered = new Set(
      list.map((a) => a.enterpriseId || a.enterprise_id).filter(Boolean),
    ).size;
    const sinRuta = list.filter((a) => !a.path).length;
    return { total: list.length, active, enterprisesCovered, sinRuta };
  }, [applications]);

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
              <FolderKanban className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Gestión de Aplicaciones
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-1.5'>
                <Building2 className='w-4 h-4 shrink-0' />
                Cada aplicación está vinculada a una empresa — la misma app
                puede repetirse en varias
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
            Nueva Aplicación
          </motion.button>
        </div>

        {!hasNoApplications && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.total}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Aplicaciones totales
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.active}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Activas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.enterprisesCovered}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Empresas cubiertas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span
                className={`block font-display text-2xl font-semibold tabular-nums ${
                  kpis.sinRuta > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {kpis.sinRuta}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Sin ruta configurada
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
            placeholder='Buscar aplicaciones...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label='Buscar aplicaciones por nombre o slug'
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
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-pulse'
            >
              <div className='h-9 bg-gray-200 dark:bg-gray-700' />
              <div className='p-6'>
                <div className='flex items-center gap-3 mb-4'>
                  <div className='w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-700' />
                  <div className='flex-1 space-y-2'>
                    <div className='h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700' />
                    <div className='h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                  </div>
                </div>
                <div className='h-3 w-full rounded bg-gray-200 dark:bg-gray-700 mb-2' />
                <div className='h-3 w-4/5 rounded bg-gray-200 dark:bg-gray-700' />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state: sin aplicaciones en el sistema */}
      {hasNoApplications && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <FolderKanban className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Aún no hay aplicaciones
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Crea la primera aplicación y asígnala a una empresa para empezar
            a organizar módulos y permisos.
          </p>
          <button
            onClick={openCreateModal}
            className='mt-4 flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow'
          >
            <Plus className='w-4 h-4' />
            Crear primera aplicación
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
            No encontramos aplicaciones que coincidan con tu búsqueda.
          </p>
          <button
            onClick={() => setSearchTerm("")}
            className='mt-4 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      {/* Applications Grid */}
      {!loading && filteredApplications.length > 0 && (
        <motion.div
          variants={shouldReduceMotion ? undefined : gridVariants}
          initial={shouldReduceMotion ? undefined : "hidden"}
          animate={shouldReduceMotion ? undefined : "show"}
          className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        >
          {filteredApplications.map((application) => {
            const enterprise = getEnterprise(application);
            const accent = enterprise?.color || DEFAULT_ACCENT;
            return (
              <motion.div
                key={application.id}
                variants={shouldReduceMotion ? undefined : cardVariants}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: -4,
                        scale: 1.01,
                        boxShadow: `0 18px 32px -16px ${accent}59`,
                      }
                }
                className='group bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
              >
                {/* Franja de empresa — coloreada con el color real de esa
                    empresa, para que la app se sienta "de esa compañía"
                    incluso sin tener su propio campo de color. */}
                <div
                  className='px-4 py-2 flex items-center justify-between'
                  style={{
                    background: `linear-gradient(to right, ${accent}, color-mix(in srgb, ${accent} 80%, black))`,
                  }}
                >
                  <div className='flex items-center gap-2 text-white text-sm font-medium min-w-0'>
                    <Building2 className='w-4 h-4 shrink-0' />
                    <span className='truncate'>
                      {enterprise?.name || "Sin asignar"}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-full shrink-0 ${
                      application.active
                        ? "bg-white/30 text-white"
                        : "bg-white/10 text-white/70"
                    }`}
                  >
                    {application.active ? "Activa" : "Inactiva"}
                  </span>
                </div>

                {/* Card Content */}
                <div className='p-6'>
                  <div className='flex items-start justify-between mb-4'>
                    <div className='flex items-center gap-3 min-w-0'>
                      <div
                        className='p-3 rounded-lg flex items-center justify-center w-12 h-12 shrink-0'
                        style={{
                          backgroundColor: `${accent}1f`,
                          color: accent,
                        }}
                      >
                        <DynamicIcon
                          name={application.icon || "Package"}
                          className='w-6 h-6'
                        />
                      </div>
                      <div className='min-w-0'>
                        <h3 className='font-semibold text-gray-900 dark:text-white text-lg truncate'>
                          {application.name}
                        </h3>
                        {application.slug && (
                          <p className='text-xs text-gray-500 dark:text-gray-400 font-mono truncate'>
                            /{application.slug}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className='flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0'>
                      <button
                        onClick={() => openEditModal(application)}
                        className='p-2 text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-400 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                        title='Editar'
                        aria-label={`Editar ${application.name}`}
                      >
                        <Edit className='w-4 h-4' />
                      </button>
                      <button
                        onClick={() => handleDeleteApplication(application)}
                        className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
                        title='Eliminar'
                        aria-label={`Eliminar ${application.name}`}
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </div>
                  </div>

                  {application.description && (
                    <p className='text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2'>
                      {application.description}
                    </p>
                  )}

                  {application.path ? (
                    <div className='mt-3 pt-3 border-t border-gray-100 dark:border-gray-700'>
                      <span className='text-xs font-semibold text-gray-600 dark:text-gray-400'>
                        URL:
                      </span>
                      <p className='text-xs text-gray-700 dark:text-gray-300 font-mono bg-gray-50 dark:bg-gray-900/40 px-2 py-1 mt-1 rounded border border-gray-100 dark:border-gray-700 truncate'>
                        {application.path}
                      </p>
                    </div>
                  ) : (
                    <div className='mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400'>
                      <Link2Off className='w-3.5 h-3.5 shrink-0' />
                      Sin ruta configurada
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Modal Crear/Editar Aplicación */}
      <ApplicationFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        application={selectedApplication}
        formData={formData}
        setFormData={setFormData}
        enterprises={enterprises}
        onSubmit={
          selectedApplication
            ? handleUpdateApplication
            : handleCreateApplication
        }
      />
    </div>
  );
};

export default Applications;

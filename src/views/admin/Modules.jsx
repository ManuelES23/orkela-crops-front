import React, { useMemo, useState } from "react";
import { useModules, useApplications, useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { ModuleFormModal } from "../../components/admin";
import { DynamicIcon } from "../../components/sistema";
import { motion, useReducedMotion } from "framer-motion";
import {
  Layers,
  Plus,
  Search,
  SearchX,
  Edit,
  Trash2,
  LayoutGrid,
} from "lucide-react";

// Mismo verde de marca que Enterprises/Applications usan como fallback.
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

const Modules = () => {
  const { modules, loading, createModule, updateModule, deleteModule } =
    useModules();
  const { applications } = useApplications();
  const { enterprises } = useEnterprises();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterEnterprise, setFilterEnterprise] = useState("");
  const [filterApplication, setFilterApplication] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    applicationId: "",
    icon: "Package",
    path: "",
    order: 0,
    active: true,
  });

  const handleCreateModule = async (e) => {
    e.preventDefault();
    try {
      const moduleData = {
        application_id: formData.applicationId,
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        icon: formData.icon,
        path: formData.path,
        order: formData.order,
        is_active: formData.active,
      };

      const result = await createModule(moduleData);
      if (result.success) {
        alert.success("Módulo creado exitosamente");
        setShowModal(false);
        resetForm();
      } else {
        alert.error("Error al crear el módulo: " + result.error);
      }
    } catch (err) {
      alert.error(
        "Error al crear el módulo: " + (err.message || "Error desconocido")
      );
    }
  };

  const handleUpdateModule = async (e) => {
    e.preventDefault();
    try {
      const moduleData = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        icon: formData.icon,
        path: formData.path,
        order: formData.order,
        is_active: formData.active,
      };

      const result = await updateModule(selectedModule.id, moduleData);
      if (result.success) {
        alert.success("Módulo actualizado exitosamente");
        setShowModal(false);
        resetForm();
      } else {
        alert.error("Error al actualizar el módulo: " + result.error);
      }
    } catch (err) {
      alert.error(
        "Error al actualizar el módulo: " + (err.message || "Error desconocido")
      );
    }
  };

  const handleDeleteModule = async (module) => {
    await confirmDelete(module.name, async () => {
      try {
        const result = await deleteModule(module.id);
        if (result.success) {
          alert.success("Módulo eliminado exitosamente");
        } else {
          alert.error("Error al eliminar el módulo: " + result.error);
          throw new Error(result.error);
        }
      } catch (err) {
        alert.error(
          "Error al eliminar el módulo: " + (err.message || "Error desconocido")
        );
        throw err;
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (module) => {
    setSelectedModule(module);
    setFormData({
      name: module.name,
      slug: module.slug,
      description: module.description || "",
      applicationId: module.application?.id || "",
      icon: module.icon || "Package",
      path: module.path || "",
      order: module.order || 0,
      active: module.isActive,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      applicationId: "",
      icon: "Package",
      path: "",
      order: 0,
      active: true,
    });
    setSelectedModule(null);
  };

  // Función para obtener los datos de la aplicación con la empresa
  const getApplicationData = (module) => {
    // Primero intentar usar la aplicación que viene con el módulo
    let application = module.application;

    // Si no viene, buscar en el array de aplicaciones
    // (fetchAPI camelCasea la respuesta: application_id -> applicationId)
    if (!application) {
      application = applications?.find((a) => a.id === module.applicationId);
    }

    if (!application) return null;

    // Si la aplicación no trae el objeto enterprise embebido, resolverlo
    // por enterpriseId contra el listado de empresas ya cargado.
    if (!application.enterprise && application.enterpriseId) {
      const enterprise = enterprises?.find(
        (e) => e.id === application.enterpriseId
      );
      return {
        ...application,
        enterprise,
      };
    }

    return application;
  };

  // Filtrar aplicaciones según empresa seleccionada
  const filteredApplications = filterEnterprise
    ? applications?.filter((app) => {
        const enterpriseId = app.enterprise?.id || app.enterpriseId;
        return enterpriseId == filterEnterprise;
      })
    : applications;

  const filteredModules =
    modules?.filter((module) => {
      const matchesSearch =
        module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.slug?.toLowerCase().includes(searchTerm.toLowerCase());

      const appData = getApplicationData(module);

      // Si no hay appData, no mostrar el módulo
      if (!appData) return false;

      const enterpriseId = appData.enterprise?.id || appData.enterpriseId;

      const matchesEnterprise =
        !filterEnterprise || enterpriseId == filterEnterprise;

      const matchesApplication =
        !filterApplication || appData.id == filterApplication;

      return matchesSearch && matchesEnterprise && matchesApplication;
    }) || [];

  const hasActiveFilters = Boolean(
    searchTerm || filterEnterprise || filterApplication,
  );
  const hasNoModules = !loading && (modules?.length || 0) === 0;
  const hasNoResults =
    !loading && !hasNoModules && filteredModules.length === 0;

  // KPIs de contexto del header.
  const kpis = useMemo(() => {
    const list = modules || [];
    const active = list.filter((m) => m.isActive).length;
    const appsWithModules = new Set(
      list
        .map((m) => m.application?.id || m.application_id)
        .filter(Boolean),
    ).size;
    const sinSubmodulos = list.filter(
      (m) => (m.submodulesCount || m.submodules_count || 0) === 0,
    ).length;
    return { total: list.length, active, appsWithModules, sinSubmodulos };
  }, [modules]);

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
              <Layers className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Gestión de Módulos
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                Gestiona los módulos de cada aplicación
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
            Nuevo Módulo
          </motion.button>
        </div>

        {!hasNoModules && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.total}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Módulos totales
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.active}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Activos
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.appsWithModules}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Apps con módulos
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span
                className={`block font-display text-2xl font-semibold tabular-nums ${
                  kpis.sinSubmodulos > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {kpis.sinSubmodulos}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Sin submódulos
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Actions Bar */}
      <div className='flex flex-col sm:flex-row gap-4'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar módulos...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label='Buscar módulos por nombre o slug'
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
          />
        </div>

        <select
          value={filterEnterprise}
          onChange={(e) => {
            setFilterEnterprise(e.target.value);
            setFilterApplication(""); // Reset application filter when enterprise changes
          }}
          aria-label='Filtrar por empresa'
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
        >
          <option value=''>Todas las empresas</option>
          {enterprises?.map((ent) => (
            <option key={ent.id} value={ent.id}>
              {ent.name}
            </option>
          ))}
        </select>

        <select
          value={filterApplication}
          onChange={(e) => setFilterApplication(e.target.value)}
          aria-label='Filtrar por aplicación'
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
        >
          <option value=''>Todas las aplicaciones</option>
          {filteredApplications?.map((app) => (
            <option key={app.id} value={app.id}>
              {app.name}
            </option>
          ))}
        </select>
      </div>

      {/* Loading: skeleton de tarjetas en vez de spinner genérico */}
      {loading && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-pulse'
            >
              <div className='h-8 bg-gray-200 dark:bg-gray-700' />
              <div className='p-5'>
                <div className='flex items-center gap-3 mb-4'>
                  <div className='w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700' />
                  <div className='flex-1 space-y-2'>
                    <div className='h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700' />
                    <div className='h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                  </div>
                </div>
                <div className='h-3 w-full rounded bg-gray-200 dark:bg-gray-700' />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state: sin módulos en el sistema */}
      {hasNoModules && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <LayoutGrid className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Aún no hay módulos
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Crea el primer módulo y asígnalo a una aplicación para empezar a
            organizar submódulos y permisos.
          </p>
          <button
            onClick={openCreateModal}
            className='mt-4 flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow'
          >
            <Plus className='w-4 h-4' />
            Crear primer módulo
          </button>
        </div>
      )}

      {/* Empty state: filtros/búsqueda sin resultados */}
      {hasNoResults && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-gray-100 dark:bg-gray-700/50 rounded-full mb-4'>
            <SearchX className='w-8 h-8 text-gray-400 dark:text-gray-500' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Sin resultados
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Ningún módulo coincide con la búsqueda o los filtros activos.
          </p>
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchTerm("");
                setFilterEnterprise("");
                setFilterApplication("");
              }}
              className='mt-4 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Modules Grid */}
      {!loading && filteredModules.length > 0 && (
        <motion.div
          variants={shouldReduceMotion ? undefined : gridVariants}
          initial={shouldReduceMotion ? undefined : "hidden"}
          animate={shouldReduceMotion ? undefined : "show"}
          className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        >
          {filteredModules.map((module) => {
            const appData = getApplicationData(module);
            const accent = appData?.enterprise?.color || DEFAULT_ACCENT;
            const submodulesCount =
              module.submodulesCount || module.submodules_count || 0;

            return (
              <motion.div
                key={module.id}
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
                className='group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden'
              >
                {/* Jerarquía Empresa › Aplicación — ambos chips con el
                    color real de la empresa, la empresa sólida y la app
                    en el mismo tono pero tenue (opción B, elegida). */}
                <div className='px-4 py-2.5 flex items-center gap-1.5 bg-gray-50/60 dark:bg-gray-900/40 border-b border-gray-100 dark:border-gray-700'>
                  {appData?.enterprise && (
                    <span
                      className='px-2 py-0.5 text-xs font-semibold rounded-md truncate max-w-[45%]'
                      style={{ backgroundColor: accent, color: "#fff" }}
                    >
                      {appData.enterprise.name}
                    </span>
                  )}
                  {appData && (
                    <>
                      <span className='text-gray-400 dark:text-gray-500 text-xs shrink-0'>
                        ›
                      </span>
                      <span
                        className='px-2 py-0.5 text-xs font-medium rounded-md truncate'
                        style={{
                          backgroundColor: `${accent}1f`,
                          color: `color-mix(in srgb, ${accent} 70%, black)`,
                        }}
                      >
                        {appData.name}
                      </span>
                    </>
                  )}
                </div>

                {/* Card Header with Module Info */}
                <div className='p-5 border-b border-gray-100 dark:border-gray-700'>
                  <div className='flex items-start justify-between mb-3'>
                    <div className='flex items-start gap-3 flex-1 min-w-0'>
                      <div
                        className='p-3 rounded-xl shrink-0'
                        style={{
                          backgroundColor: `${accent}1f`,
                          color: accent,
                        }}
                      >
                        <DynamicIcon
                          name={module.icon || "Package"}
                          className='w-6 h-6'
                        />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <h3 className='font-bold text-gray-800 dark:text-white text-lg mb-1 truncate'>
                          {module.name}
                        </h3>
                        <p className='text-xs text-gray-500 dark:text-gray-400 font-mono bg-gray-50 dark:bg-gray-900/40 px-2 py-0.5 rounded inline-block'>
                          {module.slug}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-full shrink-0 ${
                        module.isActive
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {module.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {module.description && (
                    <p className='text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2 mb-3'>
                      {module.description}
                    </p>
                  )}

                  {module.path && (
                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/40 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700'>
                      <code className='font-mono text-gray-700 dark:text-gray-300 truncate'>
                        {module.path}
                      </code>
                    </div>
                  )}
                </div>

                {/* Card Stats */}
                <div className='px-5 py-3 bg-gray-50/60 dark:bg-gray-900/30'>
                  <div className='flex items-center justify-between text-sm'>
                    <span
                      className={
                        submodulesCount === 0
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-gray-700 dark:text-gray-300"
                      }
                    >
                      <b className='font-semibold'>{submodulesCount}</b>{" "}
                      {submodulesCount === 1 ? "submódulo" : "submódulos"}
                    </span>
                    <span className='text-xs text-gray-400 dark:text-gray-500'>
                      Orden{" "}
                      <span className='font-semibold text-gray-600 dark:text-gray-400'>
                        {module.order || 0}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Card Footer */}
                <div className='px-3 py-2.5 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity'>
                  <button
                    onClick={() => openEditModal(module)}
                    className='p-2 text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-400 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                    title='Editar'
                    aria-label={`Editar ${module.name}`}
                  >
                    <Edit className='w-4 h-4' />
                  </button>
                  <button
                    onClick={() => handleDeleteModule(module)}
                    className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
                    title='Eliminar'
                    aria-label={`Eliminar ${module.name}`}
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Module Form Modal */}
      <ModuleFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        onSubmit={selectedModule ? handleUpdateModule : handleCreateModule}
        formData={formData}
        setFormData={setFormData}
        applications={applications}
        isEditing={!!selectedModule}
      />
    </div>
  );
};

export default Modules;

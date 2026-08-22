import React, { useMemo, useState } from "react";
import {
  useSubmodules,
  useModules,
  useApplications,
  useEnterprises,
} from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { SubmoduleFormModal } from "../../components/admin";
import { DynamicIcon } from "../../components/sistema";
import { motion, useReducedMotion } from "framer-motion";
import {
  FileText,
  Plus,
  Search,
  SearchX,
  Edit,
  Trash2,
  LayoutList,
} from "lucide-react";

// Mismo verde de marca que el resto del panel admin usa como fallback.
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

const Submodules = () => {
  const {
    submodules,
    loading,
    createSubmodule,
    updateSubmodule,
    deleteSubmodule,
  } = useSubmodules();
  const { modules } = useModules();
  const { applications } = useApplications();
  const { enterprises } = useEnterprises();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterEnterprise, setFilterEnterprise] = useState("");
  const [filterApplication, setFilterApplication] = useState("");
  const [filterModule, setFilterModule] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedSubmodule, setSelectedSubmodule] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    moduleId: "",
    icon: "FileText",
    path: "",
    order: 0,
    active: true,
  });

  const handleCreateSubmodule = async (e) => {
    e.preventDefault();
    try {
      const submoduleData = {
        module_id: formData.moduleId,
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        icon: formData.icon,
        path: formData.path,
        order: formData.order,
        is_active: formData.active,
      };

      const result = await createSubmodule(submoduleData);
      if (result.success) {
        alert.success("Submódulo creado exitosamente");
        setShowModal(false);
        resetForm();
      } else {
        alert.error("Error al crear el submódulo: " + result.error);
      }
    } catch (err) {
      alert.error(
        "Error al crear el submódulo: " + (err.message || "Error desconocido")
      );
    }
  };

  const handleUpdateSubmodule = async (e) => {
    e.preventDefault();
    try {
      const submoduleData = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        icon: formData.icon,
        path: formData.path,
        order: formData.order,
        is_active: formData.active,
      };

      const result = await updateSubmodule(selectedSubmodule.id, submoduleData);
      if (result.success) {
        alert.success("Submódulo actualizado exitosamente");
        setShowModal(false);
        resetForm();
      } else {
        alert.error("Error al actualizar el submódulo: " + result.error);
      }
    } catch (err) {
      alert.error(
        "Error al actualizar el submódulo: " +
          (err.message || "Error desconocido")
      );
    }
  };

  const handleDeleteSubmodule = async (submodule) => {
    await confirmDelete(submodule.name, async () => {
      try {
        const result = await deleteSubmodule(submodule.id);
        if (result.success) {
          alert.success("Submódulo eliminado exitosamente");
        } else {
          alert.error("Error al eliminar el submódulo: " + result.error);
          throw new Error(result.error);
        }
      } catch (err) {
        alert.error(
          "Error al eliminar el submódulo: " +
            (err.message || "Error desconocido")
        );
        throw err;
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (submodule) => {
    setSelectedSubmodule(submodule);
    setFormData({
      name: submodule.name,
      slug: submodule.slug,
      description: submodule.description || "",
      moduleId: submodule.module?.id || "",
      icon: submodule.icon || "FileText",
      path: submodule.path || "",
      order: submodule.order || 0,
      active: submodule.isActive,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      moduleId: "",
      icon: "FileText",
      path: "",
      order: 0,
      active: true,
    });
    setSelectedSubmodule(null);
  };

  // Resuelve la jerarquía completa (Módulo → Aplicación → Empresa) de un
  // submódulo, cayendo a los listados ya cargados cuando el include del
  // API no trae el objeto anidado completo — mismo patrón que Modules.jsx.
  // fetchAPI camelCasea la respuesta (module_id -> moduleId, etc.), así
  // que las claves de resolución también van en camelCase.
  const getHierarchy = (submodule) => {
    let mod = submodule.module;
    if (!mod) {
      mod = modules?.find((m) => m.id === submodule.moduleId);
    }
    if (!mod) return null;

    let application = mod.application;
    if (!application) {
      application = applications?.find((a) => a.id === mod.applicationId);
    }
    if (!application) return { module: mod, application: null, enterprise: null };

    // El include anidado (submodule.module.application.enterprise) devuelve
    // una versión mínima de la empresa ({id, name}, sin `color`). Preferimos
    // siempre el registro completo del listado de empresas ya cargado —
    // solo caemos al objeto mínimo si por algún motivo no está ahí.
    const enterpriseId = application.enterprise?.id || application.enterpriseId;
    const enterprise =
      (enterpriseId && enterprises?.find((e) => e.id === enterpriseId)) ||
      application.enterprise ||
      null;

    return { module: mod, application, enterprise };
  };

  // Filtrar aplicaciones según empresa seleccionada
  const filteredApplications = filterEnterprise
    ? applications?.filter((app) => {
        const enterpriseId = app.enterprise?.id || app.enterpriseId;
        return enterpriseId == filterEnterprise;
      })
    : applications;

  // Filtrar módulos según empresa y aplicación seleccionada
  const filteredModulesForSelect =
    modules?.filter((mod) => {
      if (!mod.application) return false;

      const enterpriseId =
        mod.application.enterprise?.id || mod.application.enterpriseId;

      const matchesEnterprise =
        !filterEnterprise || enterpriseId == filterEnterprise;

      const matchesApplication =
        !filterApplication || mod.application.id == filterApplication;

      return matchesEnterprise && matchesApplication;
    }) || [];

  const filteredSubmodules =
    submodules?.filter((submodule) => {
      const matchesSearch =
        submodule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submodule.slug?.toLowerCase().includes(searchTerm.toLowerCase());

      const hierarchy = getHierarchy(submodule);
      if (!hierarchy?.application) return false;

      const enterpriseId =
        hierarchy.enterprise?.id || hierarchy.application.enterpriseId;

      const matchesEnterprise =
        !filterEnterprise || enterpriseId == filterEnterprise;

      const matchesApplication =
        !filterApplication || hierarchy.application.id == filterApplication;

      const matchesModule =
        !filterModule || hierarchy.module.id == filterModule;

      return (
        matchesSearch && matchesEnterprise && matchesApplication && matchesModule
      );
    }) || [];

  const hasActiveFilters = Boolean(
    searchTerm || filterEnterprise || filterApplication || filterModule,
  );
  const hasNoSubmodules = !loading && (submodules?.length || 0) === 0;
  const hasNoResults =
    !loading && !hasNoSubmodules && filteredSubmodules.length === 0;

  // KPIs de contexto del header.
  const kpis = useMemo(() => {
    const list = submodules || [];
    const active = list.filter((s) => s.isActive).length;
    const modulesCovered = new Set(
      list.map((s) => s.module?.id || s.moduleId).filter(Boolean),
    ).size;
    const sinRuta = list.filter((s) => !s.path).length;
    return { total: list.length, active, modulesCovered, sinRuta };
  }, [submodules]);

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
              <FileText className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Gestión de Submódulos
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                Gestiona los submódulos dentro de cada módulo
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
            Nuevo Submódulo
          </motion.button>
        </div>

        {!hasNoSubmodules && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.total}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Submódulos totales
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
                {kpis.modulesCovered}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Módulos cubiertos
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

      {/* Actions Bar */}
      <div className='flex flex-col sm:flex-row gap-4'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar submódulos...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label='Buscar submódulos por nombre o slug'
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
          />
        </div>

        <select
          value={filterEnterprise}
          onChange={(e) => {
            setFilterEnterprise(e.target.value);
            setFilterApplication("");
            setFilterModule("");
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
          onChange={(e) => {
            setFilterApplication(e.target.value);
            setFilterModule("");
          }}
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

        <select
          value={filterModule}
          onChange={(e) => setFilterModule(e.target.value)}
          aria-label='Filtrar por módulo'
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
        >
          <option value=''>Todos los módulos</option>
          {filteredModulesForSelect?.map((mod) => (
            <option key={mod.id} value={mod.id}>
              {mod.name}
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

      {/* Empty state: sin submódulos en el sistema */}
      {hasNoSubmodules && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <LayoutList className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Aún no hay submódulos
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Crea el primer submódulo y asígnalo a un módulo para completar la
            jerarquía de navegación.
          </p>
          <button
            onClick={openCreateModal}
            className='mt-4 flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow'
          >
            <Plus className='w-4 h-4' />
            Crear primer submódulo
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
            Ningún submódulo coincide con la búsqueda o los filtros activos.
          </p>
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchTerm("");
                setFilterEnterprise("");
                setFilterApplication("");
                setFilterModule("");
              }}
              className='mt-4 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Submodules Grid */}
      {!loading && filteredSubmodules.length > 0 && (
        <motion.div
          variants={shouldReduceMotion ? undefined : gridVariants}
          initial={shouldReduceMotion ? undefined : "hidden"}
          animate={shouldReduceMotion ? undefined : "show"}
          className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        >
          {filteredSubmodules.map((submodule) => {
            const hierarchy = getHierarchy(submodule);
            const accent = hierarchy?.enterprise?.color || DEFAULT_ACCENT;

            return (
              <motion.div
                key={submodule.id}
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
                {/* Jerarquía completa: la Empresa lleva el acento fuerte
                    (único color que se destaca); Aplicación › Módulo van
                    como texto plano — con 3 niveles, un tercer chip de
                    color solo agrega ruido sin sumar información nueva. */}
                <div className='px-4 py-2.5 bg-gray-50/60 dark:bg-gray-900/40 border-b border-gray-100 dark:border-gray-700'>
                  <div className='flex items-center gap-1.5 flex-wrap'>
                    {hierarchy?.enterprise && (
                      <span
                        className='px-2 py-0.5 text-xs font-semibold rounded-md truncate max-w-[45%]'
                        style={{ backgroundColor: accent, color: "#fff" }}
                      >
                        {hierarchy.enterprise.name}
                      </span>
                    )}
                    {hierarchy?.application && (
                      <span className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                        › {hierarchy.application.name}
                        {hierarchy.module && ` › ${hierarchy.module.name}`}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Header with Submodule Info */}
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
                          name={submodule.icon || "FileText"}
                          className='w-6 h-6'
                        />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <h3 className='font-bold text-gray-800 dark:text-white text-lg mb-1 truncate'>
                          {submodule.name}
                        </h3>
                        <p className='text-xs text-gray-500 dark:text-gray-400 font-mono bg-gray-50 dark:bg-gray-900/40 px-2 py-0.5 rounded inline-block'>
                          {submodule.slug}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-full shrink-0 ${
                        submodule.isActive
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {submodule.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {submodule.description && (
                    <p className='text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2 mb-3'>
                      {submodule.description}
                    </p>
                  )}

                  {submodule.path ? (
                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/40 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700'>
                      <code className='font-mono text-gray-700 dark:text-gray-300 truncate'>
                        {submodule.path}
                      </code>
                    </div>
                  ) : (
                    <p className='text-xs text-amber-600 dark:text-amber-400'>
                      Sin ruta configurada
                    </p>
                  )}
                </div>

                {/* Card Footer */}
                <div className='px-5 py-2.5 bg-gray-50/60 dark:bg-gray-900/30 flex items-center justify-between'>
                  <span className='text-xs text-gray-400 dark:text-gray-500'>
                    Orden{" "}
                    <span className='font-semibold text-gray-600 dark:text-gray-400'>
                      {submodule.order || 0}
                    </span>
                  </span>
                  <div className='flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity'>
                    <button
                      onClick={() => openEditModal(submodule)}
                      className='p-2 text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-400 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                      title='Editar'
                      aria-label={`Editar ${submodule.name}`}
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDeleteSubmodule(submodule)}
                      className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
                      title='Eliminar'
                      aria-label={`Eliminar ${submodule.name}`}
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Submodule Form Modal */}
      <SubmoduleFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        onSubmit={
          selectedSubmodule ? handleUpdateSubmodule : handleCreateSubmodule
        }
        formData={formData}
        setFormData={setFormData}
        modules={modules}
        applications={applications}
        isEditing={!!selectedSubmodule}
      />
    </div>
  );
};

export default Submodules;

import React, { useState, useEffect, useMemo } from "react";
import ReactModal from "react-modal";
import {
  Shield,
  Plus,
  Trash2,
  Search,
  SearchX,
  Loader2,
  Eye,
  Edit3,
  Key,
  Info,
  Check,
  X,
  BarChart3,
  Download,
  Upload,
  Settings,
  ListChecks,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { DynamicIcon } from "../../components/sistema";
import { hierarchicalPermissionsAPI } from "../../services/api";
import { useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import "../../components/sistema/Modal.css";

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

// Iconos y colores semánticos por tipo de permiso — misma paleta que
// Permissions.jsx (ver / crear / editar / eliminar), extendida con los
// slugs adicionales que se pueden crear aquí.
const PERMISSION_META = {
  view: { icon: Eye, className: "from-emerald-500 to-emerald-600" },
  create: { icon: Plus, className: "from-brand-500 to-brand-600" },
  edit: { icon: Edit3, className: "from-amber-500 to-amber-600" },
  delete: { icon: Trash2, className: "from-red-500 to-red-600" },
  export: { icon: Download, className: "from-sky-500 to-sky-600" },
  import: { icon: Upload, className: "from-sky-500 to-sky-600" },
  report: { icon: BarChart3, className: "from-violet-500 to-violet-600" },
};

const getPermissionMeta = (slug) =>
  PERMISSION_META[slug] || { icon: Key, className: "from-brand-500 to-brand-600" };

/**
 * Vista para gestionar los tipos de permisos de cada submódulo
 */
export const SubmodulePermissionTypes = () => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();
  const { enterprises: enterpriseList } = useEnterprises();

  const [loadingHierarchies, setLoadingHierarchies] = useState(true);
  const [enterprises, setEnterprises] = useState([]);
  const [selectedSubmodule, setSelectedSubmodule] = useState(null);
  const [permissionTypes, setPermissionTypes] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);

  // Cargar la jerarquía completa (aplicaciones → módulos → submódulos) de
  // TODAS las empresas, no solo de una fija — antes esto pedía siempre
  // `getEnterpriseHierarchy(1)`, así que los submódulos de las otras 5
  // empresas nunca aparecían en la lista.
  useEffect(() => {
    if (enterpriseList.length === 0) return;
    let cancelled = false;

    (async () => {
      setLoadingHierarchies(true);
      try {
        const results = await Promise.all(
          enterpriseList.map((ent) =>
            hierarchicalPermissionsAPI.getEnterpriseHierarchy(ent.id),
          ),
        );
        if (!cancelled) {
          setEnterprises(results.map((r) => r.data || r));
        }
      } catch (err) {
        console.error("Error loading enterprise hierarchies:", err);
        if (!cancelled) alert.error("Error al cargar la jerarquía de empresas");
      } finally {
        if (!cancelled) setLoadingHierarchies(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enterpriseList]);

  // Cargar tipos de permisos cuando se selecciona un submódulo
  useEffect(() => {
    if (selectedSubmodule) {
      loadPermissionTypes(selectedSubmodule.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubmodule]);

  const loadPermissionTypes = async (submoduleId) => {
    try {
      const response =
        await hierarchicalPermissionsAPI.getSubmodulePermissionTypes(
          submoduleId,
        );
      setPermissionTypes(response.data || response);
    } catch (error) {
      console.error("Error loading permission types:", error);
      alert.error("Error al cargar tipos de permisos");
    }
  };

  const handleAddPermissionType = async (data) => {
    if (!selectedSubmodule) return;

    try {
      await hierarchicalPermissionsAPI.addPermissionType(
        selectedSubmodule.id,
        data,
      );
      alert.success("Tipo de permiso agregado exitosamente");
      loadPermissionTypes(selectedSubmodule.id);
      setShowAddModal(false);
    } catch (error) {
      console.error("Error adding permission type:", error);
      alert.error(
        error.response?.data?.message || "Error al agregar tipo de permiso",
      );
    }
  };

  const handleDeletePermissionType = async (permType) => {
    const confirmed = await confirmDelete(permType.name, async () => {
      await hierarchicalPermissionsAPI.removePermissionType(
        selectedSubmodule.id,
        permType.id,
      );
    });
    if (confirmed) {
      alert.success("Tipo de permiso eliminado");
      loadPermissionTypes(selectedSubmodule.id);
    }
  };

  const handleCreateDefaultPermissions = async () => {
    if (!selectedSubmodule) return;

    try {
      await hierarchicalPermissionsAPI.createDefaultPermissions(
        selectedSubmodule.id,
      );
      alert.success("Permisos por defecto creados");
      loadPermissionTypes(selectedSubmodule.id);
    } catch (error) {
      console.error("Error creating default permissions:", error);
      alert.error("Error al crear permisos por defecto");
    }
  };

  const handleCreateDefaultPermissionsForAll = async () => {
    setBulkLoading(true);
    try {
      const response =
        await hierarchicalPermissionsAPI.createDefaultPermissionsForAll();
      // `fetchAPI` convierte la respuesta a camelCase — los campos reales
      // son `totalCreated`/`submodulesAffected`/`submodulesSkipped`, no la
      // versión snake_case que traía este mensaje siempre en "undefined".
      const { totalCreated, submodulesAffected, submodulesSkipped } =
        response.data || {};
      alert.success(
        `Listo: ${totalCreated} permisos creados en ${submodulesAffected} submódulos (${submodulesSkipped} ya estaban completos)`,
      );
      if (selectedSubmodule) {
        loadPermissionTypes(selectedSubmodule.id);
      }
    } catch (error) {
      console.error("Error creating bulk default permissions:", error);
      alert.error("Error al crear permisos masivos");
    } finally {
      setBulkLoading(false);
    }
  };

  // Obtener todos los submódulos de todas las empresas/aplicaciones
  const allSubmodules = useMemo(() => {
    const submodules = [];
    enterprises.forEach((enterprise) => {
      enterprise.applications?.forEach((app) => {
        app.modules?.forEach((module) => {
          module.submodules?.forEach((submodule) => {
            submodules.push({
              ...submodule,
              _enterprise: enterprise.name,
              _app: app.name,
              _module: module.name,
            });
          });
        });
      });
    });
    return submodules;
  }, [enterprises]);

  const filteredSubmodules = allSubmodules.filter(
    (sub) =>
      sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub._module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub._enterprise.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // KPIs de contexto del header — el total de submódulos es real (de las 6
  // empresas); los dos últimos solo tienen sentido una vez elegido un
  // submódulo, porque los tipos de permiso se cargan bajo demanda.
  const kpis = {
    enterprises: enterprises.length,
    submodules: allSubmodules.length,
    configured: selectedSubmodule ? permissionTypes.length : null,
    active: selectedSubmodule
      ? permissionTypes.filter((p) => p.isActive).length
      : null,
  };

  const hasNoSubmodulesAtAll = !loadingHierarchies && allSubmodules.length === 0;
  const hasNoResults =
    !loadingHierarchies && !hasNoSubmodulesAtAll && filteredSubmodules.length === 0;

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
              <Shield className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Tipos de Permisos por Submódulo
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                Gestiona los tipos de permisos personalizados que cada
                submódulo puede tener
              </p>
            </div>
          </div>
          <motion.button
            onClick={handleCreateDefaultPermissionsForAll}
            disabled={bulkLoading}
            whileHover={shouldReduceMotion || bulkLoading ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion || bulkLoading ? undefined : { scale: 0.97 }}
            className='flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 shrink-0'
            title='Crear permisos CRUD (Ver, Crear, Editar, Eliminar) en todos los submódulos que no los tengan'
          >
            {bulkLoading ? (
              <Loader2 className='w-4 h-4 animate-spin' />
            ) : (
              <Settings className='w-4 h-4' />
            )}
            {bulkLoading ? "Procesando..." : "CRUD a todos los submódulos"}
          </motion.button>
        </div>

        {!hasNoSubmodulesAtAll && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.enterprises}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Empresas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.submodules}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Submódulos totales
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.configured ?? "—"}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Tipos configurados
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.active ?? "—"}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Activos
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Info Banner */}
      <div className='bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 rounded-xl p-4'>
        <div className='flex items-start gap-3'>
          <Info className='w-5 h-5 text-brand-600 dark:text-brand-400 mt-0.5 shrink-0' />
          <div className='text-sm text-brand-900 dark:text-brand-200'>
            <p className='font-medium mb-1'>
              ¿Qué son los tipos de permisos personalizados?
            </p>
            <p className='text-brand-800/90 dark:text-brand-300'>
              Además de los permisos estándar (Ver, Crear, Editar, Eliminar),
              puedes crear permisos específicos para cada submódulo como "Ver
              Reportes", "Exportar Datos", "Aprobar", etc. Estos permisos se
              asignarán a los usuarios desde el modal de permisos jerárquicos.
            </p>
          </div>
        </div>
      </div>

      {loadingHierarchies ? (
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          <div className='lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-2'>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className='flex items-center gap-2 p-3 animate-pulse'>
                <div className='w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 shrink-0' />
                <div className='flex-1 space-y-2'>
                  <div className='h-3 w-2/3 rounded bg-gray-200 dark:bg-gray-700' />
                  <div className='h-2.5 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                </div>
              </div>
            ))}
          </div>
          <div className='lg:col-span-2 flex items-center justify-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12'>
            <Loader2 className='w-8 h-8 text-brand-600 animate-spin' />
          </div>
        </div>
      ) : (
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Lista de submódulos */}
          <div className='lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4'>
            <div className='mb-4 relative'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Buscar submódulo...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label='Buscar submódulo por nombre, módulo o empresa'
                className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
              />
            </div>

            <div className='space-y-2 max-h-[600px] overflow-y-auto'>
              {hasNoSubmodulesAtAll && (
                <div className='flex flex-col items-center text-center py-10 px-3'>
                  <ListChecks className='w-8 h-8 text-gray-300 dark:text-gray-600 mb-2' />
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    No hay submódulos configurados todavía
                  </p>
                </div>
              )}
              {hasNoResults && (
                <div className='flex flex-col items-center text-center py-10 px-3'>
                  <SearchX className='w-8 h-8 text-gray-300 dark:text-gray-600 mb-2' />
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Sin resultados para "{searchTerm}"
                  </p>
                </div>
              )}
              {filteredSubmodules.map((submodule) => (
                <button
                  key={submodule.id}
                  onClick={() => setSelectedSubmodule(submodule)}
                  className={`group relative w-full text-left p-3 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                    selectedSubmodule?.id === submodule.id
                      ? "bg-brand-50 dark:bg-brand-900/20 border-brand-300 dark:border-brand-700"
                      : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  }`}
                >
                  <div className='flex items-center gap-2'>
                    <div className='w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center shrink-0'>
                      <DynamicIcon
                        name={submodule.icon || "FileText"}
                        className='w-4 h-4 text-amber-600 dark:text-amber-400'
                      />
                    </div>
                    <div className='flex-1 min-w-0'>
                      <p className='font-medium text-gray-900 dark:text-white text-sm truncate'>
                        {submodule.name}
                      </p>
                      <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                        {submodule._enterprise} · {submodule._module}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Panel de tipos de permisos */}
          <div className='lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            {selectedSubmodule ? (
              <>
                {/* Header del submódulo seleccionado */}
                <div className='mb-6 pb-4 border-b border-gray-200 dark:border-gray-700'>
                  <div className='flex items-center justify-between mb-4 gap-3 flex-wrap'>
                    <div className='flex items-center gap-3 min-w-0'>
                      <div className='w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center shrink-0'>
                        <DynamicIcon
                          name={selectedSubmodule.icon || "FileText"}
                          className='w-6 h-6 text-amber-600 dark:text-amber-400'
                        />
                      </div>
                      <div className='min-w-0'>
                        <h2 className='font-display text-xl font-semibold text-gray-900 dark:text-white truncate'>
                          {selectedSubmodule.name}
                        </h2>
                        <p className='text-sm text-gray-600 dark:text-gray-400 truncate'>
                          {selectedSubmodule._enterprise} ·{" "}
                          {selectedSubmodule._app} · {selectedSubmodule._module}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='flex gap-2 flex-wrap'>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className='flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-sm hover:shadow-md transition-shadow font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                    >
                      <Plus className='w-4 h-4' />
                      Agregar Tipo de Permiso
                    </button>
                    <button
                      onClick={handleCreateDefaultPermissions}
                      className='flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-brand-500'
                    >
                      <Settings className='w-4 h-4' />
                      Crear Permisos CRUD
                    </button>
                  </div>
                </div>

                {/* Lista de tipos de permisos */}
                <div>
                  <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2'>
                    <Key className='w-4 h-4' />
                    Tipos de Permisos Configurados ({permissionTypes.length})
                  </h3>

                  {permissionTypes.length > 0 ? (
                    <motion.div
                      className='grid gap-3'
                      initial={shouldReduceMotion ? undefined : "hidden"}
                      animate={shouldReduceMotion ? undefined : "show"}
                      transition={{ staggerChildren: 0.04 }}
                    >
                      {permissionTypes.map((perm) => {
                        const meta = getPermissionMeta(perm.slug);
                        const IconComponent = meta.icon;
                        return (
                          <motion.div
                            key={perm.id}
                            variants={
                              shouldReduceMotion
                                ? undefined
                                : { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }
                            }
                            className='flex items-center justify-between gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                          >
                            <div className='flex items-center gap-3 min-w-0'>
                              <div
                                className={`w-10 h-10 bg-linear-to-br ${meta.className} rounded-lg flex items-center justify-center shrink-0`}
                              >
                                <IconComponent className='w-5 h-5 text-white' />
                              </div>
                              <div className='min-w-0'>
                                <p className='font-semibold text-gray-900 dark:text-white truncate'>
                                  {perm.name}
                                </p>
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  Slug:{" "}
                                  <code className='text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded'>
                                    {perm.slug}
                                  </code>
                                </p>
                                {perm.description && (
                                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1 truncate'>
                                    {perm.description}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className='flex items-center gap-2 shrink-0'>
                              <span className='text-xs text-gray-500 dark:text-gray-400 tabular-nums'>
                                Orden: {perm.order}
                              </span>
                              {perm.isActive ? (
                                <span className='px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-full'>
                                  Activo
                                </span>
                              ) : (
                                <span className='px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-medium rounded-full'>
                                  Inactivo
                                </span>
                              )}
                              <button
                                onClick={() => handleDeletePermissionType(perm)}
                                className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
                                aria-label={`Eliminar tipo de permiso ${perm.name}`}
                              >
                                <Trash2 className='w-4 h-4' />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  ) : (
                    <div className='flex flex-col items-center justify-center text-center py-12 px-6 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-dashed border-gray-300 dark:border-gray-700'>
                      <div className='p-3 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-3'>
                        <Key className='w-6 h-6 text-brand-600 dark:text-brand-400' />
                      </div>
                      <p className='text-gray-700 dark:text-gray-300 font-medium mb-1'>
                        Sin tipos de permisos configurados
                      </p>
                      <p className='text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
                        Agrega tipos de permisos personalizados o crea los
                        permisos CRUD por defecto
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className='flex flex-col items-center justify-center text-center py-20'>
                <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
                  <Shield className='w-8 h-8 text-brand-600 dark:text-brand-400' />
                </div>
                <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
                  Selecciona un submódulo
                </h3>
                <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
                  Elige un submódulo de la lista para gestionar sus tipos de
                  permisos
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal para agregar tipo de permiso */}
      <AddPermissionTypeModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddPermissionType}
        shouldReduceMotion={shouldReduceMotion}
      />
    </div>
  );
};

/**
 * Modal para agregar un nuevo tipo de permiso
 */
const AddPermissionTypeModal = ({ isOpen, onClose, onSubmit, shouldReduceMotion }) => {
  const [formData, setFormData] = useState({
    slug: "",
    name: "",
    description: "",
    order: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Auto-generar slug del nombre
    if (name === "name" && !formData.slug) {
      const slug = value
        .toLowerCase()
        .replace(/[áàäâ]/g, "a")
        .replace(/[éèëê]/g, "e")
        .replace(/[íìïî]/g, "i")
        .replace(/[óòöô]/g, "o")
        .replace(/[úùüû]/g, "u")
        .replace(/ñ/g, "n")
        .replace(/[^a-z0-9]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "");
      setFormData((prev) => ({ ...prev, slug }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({ slug: "", name: "", description: "", order: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
      contentLabel='Nuevo Tipo de Permiso'
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 28 }
            }
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg mx-auto overflow-hidden max-h-[90vh] flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
              <h2 className='font-display text-xl font-semibold text-gray-900 dark:text-white'>
                Nuevo Tipo de Permiso
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                aria-label='Cerrar'
              >
                <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </button>
            </div>

            {/* Form */}
            <div className='overflow-y-auto flex-1'>
              <form onSubmit={handleSubmit} className='p-6 space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Nombre del Permiso <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    name='name'
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder='Ej: Ver Reportes'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Slug (identificador) <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    name='slug'
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    placeholder='ver_reportes'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent font-mono text-sm transition-colors'
                  />
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                    Se genera automáticamente, pero puedes editarlo
                  </p>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Descripción
                  </label>
                  <textarea
                    name='description'
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder='Describe qué permite hacer este permiso...'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none transition-colors'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                    Orden
                  </label>
                  <input
                    type='number'
                    name='order'
                    value={formData.order}
                    onChange={handleChange}
                    min='1'
                    placeholder='Orden de visualización'
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
                  />
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                    Si no lo defines, se agregará al final
                  </p>
                </div>

                <div className='flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                  <button
                    type='button'
                    onClick={onClose}
                    className='px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors font-medium'
                  >
                    Cancelar
                  </button>
                  <button
                    type='submit'
                    disabled={submitting}
                    className='flex items-center gap-2 px-6 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow disabled:opacity-50 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                  >
                    {submitting ? (
                      <>
                        <Loader2 className='w-4 h-4 animate-spin' />
                        Agregando...
                      </>
                    ) : (
                      <>
                        <Check className='w-4 h-4' />
                        Agregar Permiso
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ReactModal>
  );
};

export default SubmodulePermissionTypes;

import React, { useState, useEffect } from "react";
import {
  Shield,
  Plus,
  Trash2,
  Search,
  Loader2,
  Eye,
  Edit3,
  Key,
  FileText,
  AlertCircle,
  Check,
  X,
  BarChart3,
  Download,
  Upload,
  Settings,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DynamicIcon } from "../../components/sistema";
import { hierarchicalPermissionsAPI } from "../../services/api";
import { useAlert } from "../../contexts/AlertContext";

/**
 * Vista para gestionar los tipos de permisos de cada submódulo
 */
export const SubmodulePermissionTypes = () => {
  const alert = useAlert();
  const [loading, setLoading] = useState(true);
  const [enterprises, setEnterprises] = useState([]);
  const [selectedEnterprise, setSelectedEnterprise] = useState(null);
  const [selectedSubmodule, setSelectedSubmodule] = useState(null);
  const [permissionTypes, setPermissionTypes] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);

  // Cargar empresas al montar
  useEffect(() => {
    loadEnterprises();
  }, []);

  // Cargar tipos de permisos cuando se selecciona un submódulo
  useEffect(() => {
    if (selectedSubmodule) {
      loadPermissionTypes(selectedSubmodule.id);
    }
  }, [selectedSubmodule]);

  const loadEnterprises = async () => {
    setLoading(true);
    try {
      // Aquí asumimos que hay una API para obtener empresas con su jerarquía
      const response =
        await hierarchicalPermissionsAPI.getEnterpriseHierarchy(1);
      setEnterprises([response.data || response]);
    } catch (error) {
      console.error("Error loading enterprises:", error);
      alert.error("Error al cargar empresas");
    } finally {
      setLoading(false);
    }
  };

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

  const handleDeletePermissionType = async (permissionTypeId) => {
    if (
      !confirm(
        "¿Estás seguro de eliminar este tipo de permiso? Se eliminarán también todos los permisos asignados a usuarios.",
      )
    ) {
      return;
    }

    try {
      await hierarchicalPermissionsAPI.removePermissionType(
        selectedSubmodule.id,
        permissionTypeId,
      );
      alert.success("Tipo de permiso eliminado");
      loadPermissionTypes(selectedSubmodule.id);
    } catch (error) {
      console.error("Error deleting permission type:", error);
      alert.error("Error al eliminar tipo de permiso");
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
      const { total_created, submodules_affected, submodules_skipped } =
        response.data || {};
      alert.success(
        `Listo: ${total_created} permisos creados en ${submodules_affected} submódulos (${submodules_skipped} ya estaban completos)`,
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

  // Obtener todos los submódulos de todas las aplicaciones
  const getAllSubmodules = () => {
    const submodules = [];
    enterprises.forEach((enterprise) => {
      enterprise.applications?.forEach((app) => {
        app.modules?.forEach((module) => {
          module.submodules?.forEach((submodule) => {
            submodules.push({
              ...submodule,
              _app: app.name,
              _module: module.name,
            });
          });
        });
      });
    });
    return submodules;
  };

  const filteredSubmodules = getAllSubmodules().filter(
    (sub) =>
      sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub._module.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Iconos predefinidos para tipos de permisos
  const permissionIcons = {
    view: Eye,
    create: Plus,
    edit: Edit3,
    delete: Trash2,
    export: Download,
    import: Upload,
    report: BarChart3,
  };

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 p-6'>
      <div className='max-w-7xl mx-auto'>
        {/* Header */}
        <div className='mb-6'>
          <div className='flex items-start justify-between gap-4 mb-2'>
            <div className='flex items-center gap-3'>
              <div className='w-12 h-12 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center'>
                <Shield className='w-6 h-6 text-white' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
                  Tipos de Permisos por Submódulo
                </h1>
                <p className='text-gray-600 dark:text-gray-400'>
                  Gestiona los tipos de permisos personalizados que cada
                  submódulo puede tener
                </p>
              </div>
            </div>
            <button
              onClick={handleCreateDefaultPermissionsForAll}
              disabled={bulkLoading}
              className='flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors font-medium shrink-0'
              title='Crear permisos CRUD (Ver, Crear, Editar, Eliminar) en todos los submódulos que no los tengan'
            >
              {bulkLoading ? (
                <Loader2 className='w-4 h-4 animate-spin' />
              ) : (
                <Settings className='w-4 h-4' />
              )}
              {bulkLoading ? "Procesando..." : "CRUD a todos los submódulos"}
            </button>
          </div>
        </div>

        {/* Info Banner */}
        <div className='mb-6 bg-blue-50 border border-blue-200 dark:border-gray-700 rounded-xl p-4 flex items-start gap-3'>
          <AlertCircle className='w-5 h-5 text-blue-600 mt-0.5 shrink-0' />
          <div className='text-sm text-blue-900'>
            <p className='font-medium mb-1'>
              ¿Qué son los tipos de permisos personalizados?
            </p>
            <p className='text-blue-700'>
              Además de los permisos estándar (Ver, Crear, Editar, Eliminar),
              puedes crear permisos específicos para cada submódulo como "Ver
              Reportes", "Exportar Datos", "Aprobar", etc. Estos permisos se
              asignarán a los usuarios desde el modal de permisos jerárquicos.
            </p>
          </div>
        </div>

        {loading ? (
          <div className='flex flex-col items-center justify-center py-20'>
            <Loader2 className='w-12 h-12 text-purple-600 animate-spin mb-4' />
            <p className='text-gray-600 dark:text-gray-400'>
              Cargando datos...
            </p>
          </div>
        ) : (
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            {/* Lista de submódulos */}
            <div className='lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4'>
              <div className='mb-4'>
                <div className='relative'>
                  <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                  <input
                    type='text'
                    placeholder='Buscar submódulo...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500'
                  />
                </div>
              </div>

              <div className='space-y-2 max-h-[600px] overflow-y-auto'>
                {filteredSubmodules.length > 0 ? (
                  filteredSubmodules.map((submodule) => (
                    <button
                      key={submodule.id}
                      onClick={() => setSelectedSubmodule(submodule)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        selectedSubmodule?.id === submodule.id
                          ? "bg-purple-50 border-purple-300"
                          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      <div className='flex items-center gap-2'>
                        <div className='w-8 h-8 bg-linear-to-br from-cyan-500 to-cyan-600 rounded-lg flex items-center justify-center shrink-0'>
                          <DynamicIcon
                            name={submodule.icon || "FileText"}
                            className='w-4 h-4 text-white'
                          />
                        </div>
                        <div className='flex-1 min-w-0'>
                          <p className='font-medium text-gray-900 dark:text-white text-sm truncate'>
                            {submodule.name}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                            {submodule._module}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <p className='text-center text-gray-500 dark:text-gray-400 text-sm py-8'>
                    No se encontraron submódulos
                  </p>
                )}
              </div>
            </div>

            {/* Panel de tipos de permisos */}
            <div className='lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              {selectedSubmodule ? (
                <>
                  {/* Header del submódulo seleccionado */}
                  <div className='mb-6 pb-4 border-b border-gray-200 dark:border-gray-700'>
                    <div className='flex items-center justify-between mb-3'>
                      <div className='flex items-center gap-3'>
                        <div className='w-12 h-12 bg-linear-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center'>
                          <DynamicIcon
                            name={selectedSubmodule.icon || "FileText"}
                            className='w-6 h-6 text-white'
                          />
                        </div>
                        <div>
                          <h2 className='text-xl font-bold text-gray-900 dark:text-white'>
                            {selectedSubmodule.name}
                          </h2>
                          <p className='text-sm text-gray-600 dark:text-gray-400'>
                            {selectedSubmodule._module} •{" "}
                            {selectedSubmodule._app}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className='flex gap-2'>
                      <button
                        onClick={() => setShowAddModal(true)}
                        className='flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium'
                      >
                        <Plus className='w-4 h-4' />
                        Agregar Tipo de Permiso
                      </button>
                      <button
                        onClick={handleCreateDefaultPermissions}
                        className='flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium'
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
                      <div className='grid gap-3'>
                        {permissionTypes.map((perm) => {
                          const IconComponent =
                            permissionIcons[perm.slug] || Key;
                          return (
                            <motion.div
                              key={perm.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className='flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                            >
                              <div className='flex items-center gap-3'>
                                <div className='w-10 h-10 bg-linear-to-br from-pink-500 to-pink-600 rounded-lg flex items-center justify-center'>
                                  <IconComponent className='w-5 h-5 text-white' />
                                </div>
                                <div>
                                  <p className='font-semibold text-gray-900 dark:text-white'>
                                    {perm.name}
                                  </p>
                                  <p className='text-sm text-gray-600 dark:text-gray-400'>
                                    Slug:{" "}
                                    <code className='text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded'>
                                      {perm.slug}
                                    </code>
                                  </p>
                                  {perm.description && (
                                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                                      {perm.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className='flex items-center gap-2'>
                                <span className='text-xs text-gray-500 dark:text-gray-400'>
                                  Orden: {perm.order}
                                </span>
                                {perm.is_active ? (
                                  <span className='px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded'>
                                    Activo
                                  </span>
                                ) : (
                                  <span className='px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs font-medium rounded'>
                                    Inactivo
                                  </span>
                                )}
                                <button
                                  onClick={() =>
                                    handleDeletePermissionType(perm.id)
                                  }
                                  className='p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                                >
                                  <Trash2 className='w-4 h-4' />
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600'>
                        <Key className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                        <p className='text-gray-600 dark:text-gray-400 font-medium mb-1'>
                          Sin tipos de permisos configurados
                        </p>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>
                          Agrega tipos de permisos personalizados o crea los
                          permisos CRUD por defecto
                        </p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className='flex flex-col items-center justify-center py-20 text-gray-400'>
                  <Shield className='w-16 h-16 mb-4' />
                  <p className='text-lg font-medium'>Selecciona un submódulo</p>
                  <p className='text-sm'>
                    Elige un submódulo de la lista para gestionar sus tipos de
                    permisos
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal para agregar tipo de permiso */}
      <AddPermissionTypeModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddPermissionType}
      />
    </div>
  );
};

/**
 * Modal para agregar un nuevo tipo de permiso
 */
const AddPermissionTypeModal = ({ isOpen, onClose, onSubmit }) => {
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

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className='bg-linear-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 px-6 py-5 border-b border-purple-200 dark:border-gray-700'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='p-2 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg'>
                <Plus className='w-6 h-6 text-white' />
              </div>
              <div>
                <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
                  Nuevo Tipo de Permiso
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400 mt-0.5'>
                  Define un permiso personalizado para este submódulo
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className='text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg'
            >
              <X className='w-6 h-6' />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='p-6'>
          <div className='space-y-4'>
            <div>
              <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                Nombre del Permiso <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                required
                placeholder='Ej: Ver Reportes'
                className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500'
              />
            </div>

            <div>
              <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                Slug (identificador) <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                name='slug'
                value={formData.slug}
                onChange={handleChange}
                required
                placeholder='ver_reportes'
                className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-sm'
              />
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Se genera automáticamente, pero puedes editarlo
              </p>
            </div>

            <div>
              <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                Descripción
              </label>
              <textarea
                name='description'
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder='Describe qué permite hacer este permiso...'
                className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none'
              />
            </div>

            <div>
              <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                Orden
              </label>
              <input
                type='number'
                name='order'
                value={formData.order}
                onChange={handleChange}
                min='1'
                placeholder='Orden de visualización'
                className='w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500'
              />
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Si no lo defines, se agregará al final
              </p>
            </div>
          </div>

          <div className='flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={submitting}
              className='flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg shadow-purple-600/20 font-medium disabled:opacity-50'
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
      </motion.div>
    </div>
  );
};

export default SubmodulePermissionTypes;

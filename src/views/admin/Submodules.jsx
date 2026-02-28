import React, { useState } from "react";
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
import { motion } from "framer-motion";
import {
  FileText,
  Plus,
  Search,
  Edit,
  Trash2,
  Layers,
  FolderKanban,
  ChevronRight,
  LayoutList,
  Folder,
} from "lucide-react";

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
      active: submodule.is_active,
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

  // Filtrar aplicaciones según empresa seleccionada
  const filteredApplications = filterEnterprise
    ? applications?.filter((app) => {
        const enterpriseId = app.enterprise?.id || app.enterprise_id;
        return enterpriseId == filterEnterprise;
      })
    : applications;

  // Filtrar módulos según empresa y aplicación seleccionada
  const filteredModulesForSelect =
    modules?.filter((mod) => {
      if (!mod.application) return false;

      const enterpriseId =
        mod.application.enterprise?.id || mod.application.enterprise_id;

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

      // Si no hay módulo asociado, no mostrar
      if (!submodule.module) return false;

      const moduleApp = submodule.module.application;
      if (!moduleApp) return false;

      const enterpriseId = moduleApp.enterprise?.id || moduleApp.enterprise_id;

      const matchesEnterprise =
        !filterEnterprise || enterpriseId == filterEnterprise;

      const matchesApplication =
        !filterApplication || moduleApp.id == filterApplication;

      const matchesModule =
        !filterModule || submodule.module.id == filterModule;

      return (
        matchesSearch &&
        matchesEnterprise &&
        matchesApplication &&
        matchesModule
      );
    }) || [];

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='p-6'>
      {/* Header */}
      <div className='mb-8'>
        <div className='flex items-center gap-3 mb-2'>
          <div className='p-2 bg-blue-100 rounded-lg'>
            <FileText className='w-6 h-6 text-blue-600' />
          </div>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>Submódulos</h1>
        </div>
        <p className='text-gray-600 dark:text-gray-400 ml-12'>
          Gestiona los submódulos dentro de cada módulo
        </p>
      </div>

      {/* Actions Bar */}
      <div className='flex flex-col sm:flex-row gap-4 mb-6'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar submódulos...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>

        <select
          value={filterEnterprise}
          onChange={(e) => {
            setFilterEnterprise(e.target.value);
            setFilterApplication(""); // Reset application filter
            setFilterModule(""); // Reset module filter
          }}
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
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
            setFilterModule(""); // Reset module filter when application changes
          }}
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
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
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
        >
          <option value=''>Todos los módulos</option>
          {filteredModulesForSelect?.map((mod) => (
            <option key={mod.id} value={mod.id}>
              {mod.name}
            </option>
          ))}
        </select>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className='flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
        >
          <Plus className='w-5 h-5' />
          <span>Nuevo Submódulo</span>
        </motion.button>
      </div>

      {/* Submodules Grid */}
      {filteredSubmodules.length === 0 ? (
        <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
          <LayoutList className='w-16 h-16 mx-auto text-gray-300 mb-4' />
          <p className='text-gray-500 dark:text-gray-400 text-lg'>No hay submódulos registrados</p>
          <p className='text-gray-400 text-sm mt-1'>
            Comienza creando un nuevo submódulo
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredSubmodules.map((submodule, index) => (
            <motion.div
              key={submodule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group'
            >
              {/* Full Hierarchy Breadcrumb */}
              <div className='px-4 py-3 bg-linear-to-r from-slate-50 to-gray-50 dark:from-gray-800 dark:to-gray-700 border-b border-gray-100 dark:border-gray-700'>
                <div className='flex items-center gap-1.5 text-xs flex-wrap'>
                  {/* Enterprise */}
                  {submodule.module?.application?.enterprise && (
                    <>
                      <div className='flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600 shadow-sm'>
                        <div className='w-1.5 h-1.5 bg-purple-500 rounded-full'></div>
                        <span className='font-medium text-gray-700 dark:text-gray-300'>
                          {submodule.module.application.enterprise.name}
                        </span>
                      </div>
                      <ChevronRight className='w-3.5 h-3.5 text-gray-400' />
                    </>
                  )}

                  {/* Application */}
                  {submodule.module?.application && (
                    <>
                      <div className='flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-blue-900/50 rounded-md border border-blue-200 dark:border-blue-700 shadow-sm'>
                        <FolderKanban className='w-3.5 h-3.5 text-blue-600' />
                        <span className='font-medium text-blue-700'>
                          {submodule.module.application.name}
                        </span>
                      </div>
                      <ChevronRight className='w-3.5 h-3.5 text-gray-400' />
                    </>
                  )}

                  {/* Module */}
                  {submodule.module && (
                    <div className='flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-indigo-900/50 rounded-md border border-indigo-200 dark:border-indigo-700 shadow-sm'>
                      <Layers className='w-3.5 h-3.5 text-indigo-600' />
                      <span className='font-medium text-indigo-700'>
                        {submodule.module.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Header with Submodule Info */}
              <div className='p-5 border-b border-gray-100 dark:border-gray-700'>
                <div className='flex items-start justify-between mb-3'>
                  <div className='flex items-start gap-3 flex-1'>
                    <div className='p-3 bg-linear-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 shadow-sm group-hover:shadow-md transition-shadow'>
                      <DynamicIcon
                        name={submodule.icon || "FileText"}
                        className='w-7 h-7 text-indigo-600'
                      />
                    </div>
                    <div className='flex-1'>
                      <h3 className='font-bold text-gray-800 dark:text-white text-lg mb-1'>
                        {submodule.name}
                      </h3>
                      <p className='text-xs text-gray-500 dark:text-gray-400 font-mono bg-gray-50 dark:bg-gray-800/50 px-2 py-0.5 rounded inline-block'>
                        {submodule.slug}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full shrink-0 ${
                      submodule.is_active
                        ? "bg-green-100 text-green-700 border border-green-200 dark:border-gray-700"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    {submodule.is_active ? "Activo" : "Inactivo"}
                  </span>
                </div>

                {/* Description */}
                {submodule.description && (
                  <p className='text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2 mb-3'>
                    {submodule.description}
                  </p>
                )}

                {/* Path */}
                {submodule.path && (
                  <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200'>
                    <Folder className='w-4 h-4 text-slate-400' />
                    <code className='font-mono text-slate-700'>
                      {submodule.path}
                    </code>
                  </div>
                )}
              </div>

              {/* Card Stats */}
              <div className='px-5 py-3 bg-linear-to-r from-gray-50 to-slate-50 dark:from-gray-800 dark:to-gray-700'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='flex items-center gap-1.5 text-xs'>
                      <span className='text-gray-500 dark:text-gray-400'>Nivel:</span>
                      <div className='px-2 py-1 bg-white dark:bg-purple-900/50 rounded-md border border-purple-200 dark:border-purple-700 shadow-sm'>
                        <span className='font-semibold text-purple-700'>
                          Submódulo
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center gap-1 text-xs text-gray-400'>
                    <span>Orden:</span>
                    <span className='font-semibold text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-700 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700'>
                      {submodule.order || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className='px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-2'>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => openEditModal(submodule)}
                  className='flex items-center gap-1.5 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-200 dark:border-gray-700'
                  title='Editar'
                >
                  <Edit className='w-4 h-4' />
                  <span className='text-sm font-medium'>Editar</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDeleteSubmodule(submodule)}
                  className='flex items-center gap-1.5 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                  title='Eliminar'
                >
                  <Trash2 className='w-4 h-4' />
                  <span className='text-sm font-medium'>Eliminar</span>
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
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

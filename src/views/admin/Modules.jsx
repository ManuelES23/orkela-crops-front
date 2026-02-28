import React, { useState, useEffect } from "react";
import { useModules, useApplications, useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { ModuleFormModal } from "../../components/admin";
import { DynamicIcon } from "../../components/sistema";
import { motion } from "framer-motion";
import {
  Layers,
  Plus,
  Search,
  Edit,
  Trash2,
  FolderKanban,
  ChevronRight,
  LayoutGrid,
  Folder,
} from "lucide-react";

const Modules = () => {
  const { modules, loading, createModule, updateModule, deleteModule } =
    useModules();
  const { applications } = useApplications();
  const { enterprises } = useEnterprises();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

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
      active: module.is_active,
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
    if (!application) {
      application = applications?.find((a) => a.id === module.application_id);
    }

    if (!application) return null;

    // Asegurar que tenga enterprise_id (puede venir como app.enterprise.id)
    if (!application.enterprise_id && application.enterprise?.id) {
      application = {
        ...application,
        enterprise_id: application.enterprise.id,
      };
    }

    // Si la aplicación tiene enterprise_id pero no el objeto enterprise, buscarlo
    if (application.enterprise_id && !application.enterprise) {
      const enterprise = enterprises?.find(
        (e) => e.id === application.enterprise_id
      );
      return {
        ...application,
        enterprise: enterprise,
      };
    }

    return application;
  };

  const getApplicationName = (applicationId) => {
    const application = applications?.find((a) => a.id === applicationId);
    return application?.name || "Sin asignar";
  };

  // Filtrar aplicaciones según empresa seleccionada
  const filteredApplications = filterEnterprise
    ? applications?.filter((app) => {
        // Buscar enterprise_id en app.enterprise.id o app.enterprise_id
        const enterpriseId = app.enterprise?.id || app.enterprise_id;
        return enterpriseId == filterEnterprise;
      })
    : applications;

  // Debug temporal
  useEffect(() => {
    console.log("=== DEBUG FILTROS ===");
    console.log(
      "1. filterEnterprise:",
      filterEnterprise,
      "tipo:",
      typeof filterEnterprise
    );
    console.log("2. Total applications:", applications?.length);

    if (applications?.length > 0) {
      console.log("3. Todas las aplicaciones:");
      applications.forEach((app) => {
        const entId = app.enterprise?.id || app.enterprise_id;
        console.log(
          `   - ${app.name}: enterprise_id=${app.enterprise_id}, enterprise.id=${app.enterprise?.id}, usando=${entId}`
        );
      });
    }

    if (filterEnterprise) {
      console.log("4. Filtrando aplicaciones para empresa:", filterEnterprise);
      const filtered = applications?.filter((app) => {
        const enterpriseId = app.enterprise?.id || app.enterprise_id;
        const match = enterpriseId == filterEnterprise;
        console.log(
          `   ¿${app.name} coincide? ${enterpriseId} == ${filterEnterprise} = ${match}`
        );
        return match;
      });
      console.log("5. Aplicaciones filtradas:", filtered?.length);
      filtered?.forEach((app) => console.log(`   - ${app.name}`));
    }

    console.log(
      "6. filteredApplications tiene:",
      filteredApplications?.length,
      "aplicaciones"
    );
  }, [filterEnterprise, applications, filteredApplications]);

  const filteredModules =
    modules?.filter((module) => {
      const matchesSearch =
        module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.slug?.toLowerCase().includes(searchTerm.toLowerCase());

      const appData = getApplicationData(module);

      // Si no hay appData, no mostrar el módulo
      if (!appData) return false;

      const enterpriseId = appData.enterprise?.id || appData.enterprise_id;

      const matchesEnterprise =
        !filterEnterprise || enterpriseId == filterEnterprise;

      const matchesApplication =
        !filterApplication || appData.id == filterApplication;

      return matchesSearch && matchesEnterprise && matchesApplication;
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
            <Layers className='w-6 h-6 text-blue-600' />
          </div>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>Módulos</h1>
        </div>
        <p className='text-gray-600 dark:text-gray-400 ml-12'>
          Gestiona los módulos de cada aplicación
        </p>
      </div>

      {/* Actions Bar */}
      <div className='flex flex-col sm:flex-row gap-4 mb-6'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar módulos...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>

        <select
          value={filterEnterprise}
          onChange={(e) => {
            setFilterEnterprise(e.target.value);
            setFilterApplication(""); // Reset application filter when enterprise changes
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
          onChange={(e) => setFilterApplication(e.target.value)}
          className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
        >
          <option value=''>Todas las aplicaciones</option>
          {filteredApplications?.map((app) => (
            <option key={app.id} value={app.id}>
              {app.name}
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
          <span>Nuevo Módulo</span>
        </motion.button>
      </div>

      {/* Modules Grid */}
      {filteredModules.length === 0 ? (
        <div className='text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
          <LayoutGrid className='w-16 h-16 mx-auto text-gray-300 mb-4' />
          <p className='text-gray-500 dark:text-gray-400 text-lg'>No hay módulos registrados</p>
          <p className='text-gray-400 text-sm mt-1'>
            Comienza creando un nuevo módulo
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredModules.map((module, index) => {
            const appData = getApplicationData(module);
            return (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group'
              >
                {/* Hierarchy Breadcrumb */}
                <div className='px-4 py-3 bg-linear-to-r from-slate-50 to-gray-50 dark:from-gray-800 dark:to-gray-700 border-b border-gray-100 dark:border-gray-700'>
                  <div className='flex items-center gap-1.5 text-xs'>
                    {/* Enterprise */}
                    {appData?.enterprise && (
                      <>
                        <div className='flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-purple-900/50 rounded-md border border-purple-200 dark:border-purple-700 shadow-sm'>
                          <div className='w-1.5 h-1.5 bg-purple-500 rounded-full'></div>
                          <span className='font-medium text-purple-700'>
                            {appData.enterprise.name}
                          </span>
                        </div>
                        <ChevronRight className='w-3.5 h-3.5 text-gray-400' />
                      </>
                    )}

                    {/* Application */}
                    {appData && (
                      <div className='flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-blue-900/50 rounded-md border border-blue-200 dark:border-blue-700 shadow-sm'>
                        <FolderKanban className='w-3.5 h-3.5 text-blue-600' />
                        <span className='font-medium text-blue-700'>
                          {appData.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Header with Module Info */}
                <div className='p-5 border-b border-gray-100 dark:border-gray-700'>
                  <div className='flex items-start justify-between mb-3'>
                    <div className='flex items-start gap-3 flex-1'>
                      <div className='p-3 bg-linear-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 shadow-sm group-hover:shadow-md transition-shadow'>
                        <DynamicIcon
                          name={module.icon || "Package"}
                          className='w-7 h-7 text-blue-600'
                        />
                      </div>
                      <div className='flex-1'>
                        <h3 className='font-bold text-gray-800 dark:text-white text-lg mb-1'>
                          {module.name}
                        </h3>
                        <p className='text-xs text-gray-500 dark:text-gray-400 font-mono bg-gray-50 dark:bg-gray-800/50 px-2 py-0.5 rounded inline-block'>
                          {module.slug}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-full shrink-0 ${
                        module.is_active
                          ? "bg-green-100 text-green-700 border border-green-200 dark:border-gray-700"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      {module.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {/* Description */}
                  {module.description && (
                    <p className='text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2 mb-3'>
                      {module.description}
                    </p>
                  )}

                  {/* Path */}
                  {module.path && (
                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200'>
                      <Folder className='w-4 h-4 text-slate-400' />
                      <code className='font-mono text-slate-700'>
                        {module.path}
                      </code>
                    </div>
                  )}
                </div>

                {/* Card Stats */}
                <div className='px-5 py-3 bg-linear-to-r from-gray-50 to-slate-50 dark:from-gray-800 dark:to-gray-700'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2 text-sm'>
                      <div className='p-1.5 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700'>
                        <LayoutGrid className='w-4 h-4 text-indigo-600' />
                      </div>
                      <span className='text-gray-700 dark:text-gray-300 font-medium'>
                        {module.submodules_count ||
                          module.submodules?.length ||
                          0}
                      </span>
                      <span className='text-gray-500 dark:text-gray-400'>
                        {(module.submodules_count ||
                          module.submodules?.length ||
                          0) === 1
                          ? "submódulo"
                          : "submódulos"}
                      </span>
                    </div>
                    <div className='flex items-center gap-1 text-xs text-gray-400'>
                      <span>Orden:</span>
                      <span className='font-semibold text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-700 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700'>
                        {module.order || 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className='px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-2'>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openEditModal(module)}
                    className='flex items-center gap-1.5 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700'
                    title='Editar'
                  >
                    <Edit className='w-4 h-4' />
                    <span className='text-sm font-medium'>Editar</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDeleteModule(module)}
                    className='flex items-center gap-1.5 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                    title='Eliminar'
                  >
                    <Trash2 className='w-4 h-4' />
                    <span className='text-sm font-medium'>Eliminar</span>
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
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

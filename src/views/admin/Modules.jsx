import React, { useState, useEffect } from "react";
import { useModules } from "../../hooks/useModules";
import { useApplications } from "../../hooks/useApplications";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { ModuleFormModal } from "../../components/modals";
import { DynamicIcon } from "../../components/DynamicIcon";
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
} from "lucide-react";

const Modules = () => {
  const { modules, loading, createModule, updateModule, deleteModule } =
    useModules();
  const { applications } = useApplications();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [searchTerm, setSearchTerm] = useState("");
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

  const filteredModules =
    modules?.filter((module) => {
      const matchesSearch =
        module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.slug?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesApplication =
        !filterApplication ||
        module.application?.id === parseInt(filterApplication);
      return matchesSearch && matchesApplication;
    }) || [];

  const getApplicationName = (applicationId) => {
    const application = applications?.find((a) => a.id === applicationId);
    return application?.name || "Sin asignar";
  };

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
          <h1 className='text-2xl font-bold text-gray-800'>Módulos</h1>
        </div>
        <p className='text-gray-600 ml-12'>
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
            className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>

        <select
          value={filterApplication}
          onChange={(e) => setFilterApplication(e.target.value)}
          className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
        >
          <option value=''>Todas las aplicaciones</option>
          {applications?.map((app) => (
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
        <div className='text-center py-12 bg-gray-50 rounded-lg'>
          <LayoutGrid className='w-16 h-16 mx-auto text-gray-300 mb-4' />
          <p className='text-gray-500 text-lg'>No hay módulos registrados</p>
          <p className='text-gray-400 text-sm mt-1'>
            Comienza creando un nuevo módulo
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredModules.map((module, index) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className='bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden'
            >
              {/* Card Header */}
              <div className='p-4 border-b border-gray-100 bg-linear-to-r from-blue-50 to-indigo-50'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-white rounded-lg shadow-sm'>
                      <DynamicIcon
                        name={module.icon || "Package"}
                        className='w-6 h-6 text-blue-600'
                      />
                    </div>
                    <div>
                      <h3 className='font-semibold text-gray-800'>
                        {module.name}
                      </h3>
                      <p className='text-xs text-gray-500'>{module.slug}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      module.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {module.is_active ? "Activo" : "Inactivo"}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className='p-4'>
                {/* Application Badge */}
                {module.application && (
                  <div className='flex items-center gap-2 mb-3 text-sm text-gray-600'>
                    <FolderKanban className='w-4 h-4 text-blue-500' />
                    <span>{module.application.name}</span>
                    {module.application.enterprise && (
                      <>
                        <ChevronRight className='w-3 h-3 text-gray-400' />
                        <span className='text-gray-400'>
                          {module.application.enterprise.name}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Description */}
                {module.description && (
                  <p className='text-sm text-gray-600 mb-3 line-clamp-2'>
                    {module.description}
                  </p>
                )}

                {/* Path */}
                {module.path && (
                  <div className='text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded mb-3 font-mono'>
                    {module.path}
                  </div>
                )}

                {/* Submodules Count */}
                <div className='flex items-center gap-2 text-sm text-gray-500'>
                  <LayoutGrid className='w-4 h-4' />
                  <span>
                    {module.submodules_count || module.submodules?.length || 0}{" "}
                    submódulos
                  </span>
                </div>
              </div>

              {/* Card Footer */}
              <div className='px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-end gap-2'>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => openEditModal(module)}
                  className='p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-4 h-4' />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDeleteModule(module)}
                  className='p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors'
                  title='Eliminar'
                >
                  <Trash2 className='w-4 h-4' />
                </motion.button>
              </div>
            </motion.div>
          ))}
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

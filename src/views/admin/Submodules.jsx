import React, { useState } from "react";
import { useSubmodules } from "../../hooks/useSubmodules";
import { useModules } from "../../hooks/useModules";
import { useApplications } from "../../hooks/useApplications";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { SubmoduleFormModal } from "../../components/modals";
import { DynamicIcon } from "../../components/DynamicIcon";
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
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterModule, setFilterModule] = useState("");
  const [filterApplication, setFilterApplication] = useState("");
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

  // Filtrar módulos por aplicación seleccionada
  const filteredModulesForSelect = filterApplication
    ? modules?.filter((m) => m.application?.id === parseInt(filterApplication))
    : modules;

  const filteredSubmodules =
    submodules?.filter((submodule) => {
      const matchesSearch =
        submodule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submodule.slug?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesModule =
        !filterModule || submodule.module?.id === parseInt(filterModule);
      const matchesApplication =
        !filterApplication ||
        submodule.module?.application?.id === parseInt(filterApplication);
      return matchesSearch && matchesModule && matchesApplication;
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
          <h1 className='text-2xl font-bold text-gray-800'>Submódulos</h1>
        </div>
        <p className='text-gray-600 ml-12'>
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
            className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>

        <select
          value={filterApplication}
          onChange={(e) => {
            setFilterApplication(e.target.value);
            setFilterModule(""); // Reset module filter when application changes
          }}
          className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
        >
          <option value=''>Todas las aplicaciones</option>
          {applications?.map((app) => (
            <option key={app.id} value={app.id}>
              {app.name}
            </option>
          ))}
        </select>

        <select
          value={filterModule}
          onChange={(e) => setFilterModule(e.target.value)}
          className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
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
        <div className='text-center py-12 bg-gray-50 rounded-lg'>
          <LayoutList className='w-16 h-16 mx-auto text-gray-300 mb-4' />
          <p className='text-gray-500 text-lg'>No hay submódulos registrados</p>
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
              className='bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden'
            >
              {/* Card Header */}
              <div className='p-4 border-b border-gray-100 bg-linear-to-r from-indigo-50 to-purple-50'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-white rounded-lg shadow-sm'>
                      <DynamicIcon
                        name={submodule.icon || "FileText"}
                        className='w-6 h-6 text-indigo-600'
                      />
                    </div>
                    <div>
                      <h3 className='font-semibold text-gray-800'>
                        {submodule.name}
                      </h3>
                      <p className='text-xs text-gray-500'>{submodule.slug}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      submodule.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {submodule.is_active ? "Activo" : "Inactivo"}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className='p-4'>
                {/* Breadcrumb: Application > Module */}
                {submodule.module && (
                  <div className='flex items-center gap-1 mb-3 text-sm flex-wrap'>
                    {submodule.module.application && (
                      <>
                        <FolderKanban className='w-4 h-4 text-blue-500' />
                        <span className='text-gray-500'>
                          {submodule.module.application.name}
                        </span>
                        <ChevronRight className='w-3 h-3 text-gray-400' />
                      </>
                    )}
                    <Layers className='w-4 h-4 text-indigo-500' />
                    <span className='text-gray-600 font-medium'>
                      {submodule.module.name}
                    </span>
                  </div>
                )}

                {/* Description */}
                {submodule.description && (
                  <p className='text-sm text-gray-600 mb-3 line-clamp-2'>
                    {submodule.description}
                  </p>
                )}

                {/* Path */}
                {submodule.path && (
                  <div className='text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded font-mono'>
                    {submodule.path}
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className='px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-end gap-2'>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => openEditModal(submodule)}
                  className='p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-4 h-4' />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDeleteSubmodule(submodule)}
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

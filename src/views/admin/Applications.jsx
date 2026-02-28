import React, { useState } from "react";
import { useApplications, useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { ApplicationFormModal } from "../../components/admin";
import { DynamicIcon } from "../../components/sistema";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Plus,
  Search,
  Edit,
  Trash2,
  Building2,
} from "lucide-react";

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

  const getEnterpriseName = (enterpriseId) => {
    const enterprise = enterprises?.find((e) => e.id === enterpriseId);
    return enterprise?.name || "Sin asignar";
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-96'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            Gestión de Aplicaciones
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-2'>
            Cada aplicación está vinculada a una empresa específica
          </p>
          <p className='text-sm text-blue-600 mt-1 flex items-center gap-1'>
            <Building2 className='w-4 h-4' />
            Las mismas aplicaciones pueden existir en diferentes empresas
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30'
        >
          <Plus className='w-5 h-5' />
          Nueva Aplicación
        </button>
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
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>
      </div>

      {/* Applications Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {filteredApplications.map((application) => (
          <motion.div
            key={application.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow'
          >
            {/* Enterprise Badge */}
            <div className='bg-linear-to-r from-blue-600 to-blue-500 px-4 py-2 flex items-center justify-between'>
              <div className='flex items-center gap-2 text-white text-sm font-medium'>
                <Building2 className='w-4 h-4' />
                <span>{getEnterpriseName(application.enterpriseId)}</span>
              </div>
              <span
                className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                  application.active
                    ? "bg-white/30 text-white"
                    : "bg-white/10 text-white/60"
                }`}
              >
                {application.active ? "Activa" : "Inactiva"}
              </span>
            </div>

            {/* Card Content */}
            <div className='p-6'>
              <div className='flex items-start justify-between mb-4'>
                <div className='flex items-center gap-3'>
                  {/* Icono de la aplicación */}
                  <div className='bg-blue-100 p-3 rounded-lg flex items-center justify-center min-w-12 h-12'>
                    <DynamicIcon
                      name={application.icon || "Package"}
                      className='w-6 h-6 text-blue-600'
                    />
                  </div>
                  <div>
                    <h3 className='font-semibold text-gray-900 dark:text-white text-lg'>
                      {application.name}
                    </h3>
                    {application.slug && (
                      <p className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                        /{application.slug}
                      </p>
                    )}
                  </div>
                </div>
                <div className='flex gap-1'>
                  <button
                    onClick={() => openEditModal(application)}
                    className='p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-lg transition-colors'
                    title='Editar'
                  >
                    <Edit className='w-4 h-4' />
                  </button>
                  <button
                    onClick={() => handleDeleteApplication(application)}
                    className='p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                    title='Eliminar'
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

              {application.path && (
                <div className='mt-3 pt-3 border-t border-gray-100 dark:border-gray-700'>
                  <div className='flex items-center gap-2 mb-1'>
                    <span className='text-xs font-semibold text-gray-600 dark:text-gray-400'>
                      URL:
                    </span>
                  </div>
                  <p className='text-xs text-gray-700 dark:text-gray-300 font-mono bg-blue-50 px-2 py-1 rounded border border-blue-100'>
                    {application.path}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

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

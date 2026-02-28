import React, { useState, useEffect } from "react";
import { useEnterprises, useAdminSchedules } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { motion } from "framer-motion";
import { EnterpriseFormModal } from "../../components/admin";
import {
  Building2,
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  FolderKanban,
  Globe,
  Clock,
} from "lucide-react";

const Enterprises = () => {
  const {
    enterprises,
    loading,
    error,
    createEnterprise,
    updateEnterprise,
    deleteEnterprise,
  } = useEnterprises();

  const {
    schedules,
    loadSchedules,
    createSchedule,
    deleteSchedule,
    assignToEnterprise,
    unassignFromEnterprise,
    getSchedulesByEnterprise,
  } = useAdminSchedules();

  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedEnterprise, setSelectedEnterprise] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    domain: "",
    active: true,
  });

  const handleCreateEnterprise = async (e) => {
    e.preventDefault();
    try {
      await createEnterprise(formData, logoFile);
      alert.success("Empresa creada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al crear la empresa: " + (err.message || "Error desconocido"),
      );
      console.error("Error al crear empresa:", err);
    }
  };

  const handleUpdateEnterprise = async (e) => {
    e.preventDefault();
    try {
      await updateEnterprise(selectedEnterprise.id, formData, logoFile);
      alert.success("Empresa actualizada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al actualizar la empresa: " +
          (err.message || "Error desconocido"),
      );
      console.error("Error al actualizar empresa:", err);
    }
  };

  const handleDeleteEnterprise = async (enterprise) => {
    await confirmDelete(enterprise.name, async () => {
      try {
        await deleteEnterprise(enterprise.id);
        alert.success("Empresa eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la empresa: " +
            (err.message || "Error desconocido"),
        );
        console.error("Error al eliminar empresa:", err);
        throw err;
      }
    });
  };

  const openEditModal = (enterprise) => {
    setSelectedEnterprise(enterprise);
    setFormData({
      name: enterprise.name,
      description: enterprise.description || "",
      domain: enterprise.domain || "",
      active: enterprise.active,
    });
    setLogoFile(null); // Reset logo file on edit
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      domain: "",
      active: true,
    });
    setSelectedEnterprise(null);
    setLogoFile(null);
  };

  // Handlers para horarios
  const handleCreateSchedule = async (scheduleData) => {
    try {
      const created = await createSchedule(scheduleData);
      alert.success("Horario creado exitosamente");
      return created;
    } catch (err) {
      alert.error(
        "Error al crear horario: " + (err.message || "Error desconocido"),
      );
      return null;
    }
  };

  const handleAssignSchedule = async (scheduleId, enterpriseId, isDefault) => {
    try {
      await assignToEnterprise(scheduleId, enterpriseId, isDefault);
      alert.success("Horario asignado exitosamente");
    } catch (err) {
      alert.error(
        "Error al asignar horario: " + (err.message || "Error desconocido"),
      );
    }
  };

  const handleUnassignSchedule = async (scheduleId, enterpriseId) => {
    try {
      await unassignFromEnterprise(scheduleId, enterpriseId);
      alert.success("Horario desasignado");
    } catch (err) {
      alert.error(
        "Error al desasignar horario: " + (err.message || "Error desconocido"),
      );
    }
  };

  // Contar horarios por empresa
  const getScheduleCount = (enterpriseId) => {
    return getSchedulesByEnterprise(enterpriseId).length;
  };

  const filteredEnterprises =
    enterprises?.filter(
      (enterprise) =>
        enterprise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enterprise.slug?.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || [];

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
            Gestión de Empresas
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-2'>
            Administra las empresas del sistema
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
        >
          <Plus className='w-5 h-5' />
          Nueva Empresa
        </button>
      </div>

      {/* Search Bar */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar empresas...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>
      </div>

      {/* Enterprises Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {filteredEnterprises.map((enterprise) => (
          <motion.div
            key={enterprise.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow'
          >
            <div className='flex items-start justify-between mb-4'>
              <div className='flex items-center gap-3'>
                {enterprise.logo ? (
                  <img
                    src={enterprise.logo}
                    alt={enterprise.name}
                    className='w-12 h-12 object-cover rounded-lg'
                  />
                ) : (
                  <div className='bg-linear-to-br from-blue-500 to-blue-600 p-3 rounded-lg'>
                    <Building2 className='w-6 h-6 text-white' />
                  </div>
                )}
                <div>
                  <h3 className='font-semibold text-gray-900 dark:text-white'>
                    {enterprise.name}
                  </h3>
                  {enterprise.slug && (
                    <p className='text-xs text-gray-500 dark:text-gray-400'>@{enterprise.slug}</p>
                  )}
                </div>
              </div>
              <div className='flex gap-1'>
                <button
                  onClick={() => openEditModal(enterprise)}
                  className='p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-lg transition-colors'
                  title='Editar'
                >
                  <Edit className='w-4 h-4' />
                </button>
                <button
                  onClick={() => handleDeleteEnterprise(enterprise)}
                  className='p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                  title='Eliminar'
                >
                  <Trash2 className='w-4 h-4' />
                </button>
              </div>
            </div>

            {enterprise.description && (
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2'>
                {enterprise.description}
              </p>
            )}

            <div className='space-y-2'>
              {enterprise.domain && (
                <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400'>
                  <Globe className='w-4 h-4' />
                  <span className='truncate'>{enterprise.domain}</span>
                </div>
              )}
              <div className='flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700'>
                <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
                  <div className='flex items-center gap-1'>
                    <Users className='w-4 h-4' />
                    <span>{enterprise.usersCount || 0} usuarios</span>
                  </div>
                  <div className='flex items-center gap-1'>
                    <FolderKanban className='w-4 h-4' />
                    <span>{enterprise.applicationsCount || 0} apps</span>
                  </div>
                  <div className='flex items-center gap-1'>
                    <Clock className='w-4 h-4' />
                    <span>{getScheduleCount(enterprise.id)} horarios</span>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    enterprise.active
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
                  }`}
                >
                  {enterprise.active ? "Activa" : "Inactiva"}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal Crear/Editar Empresa */}
      <EnterpriseFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        enterprise={selectedEnterprise}
        formData={formData}
        setFormData={setFormData}
        logoFile={logoFile}
        setLogoFile={setLogoFile}
        onSubmit={
          selectedEnterprise ? handleUpdateEnterprise : handleCreateEnterprise
        }
        schedules={schedules}
        onCreateSchedule={handleCreateSchedule}
        onAssignSchedule={handleAssignSchedule}
        onUnassignSchedule={handleUnassignSchedule}
      />
    </div>
  );
};

export default Enterprises;

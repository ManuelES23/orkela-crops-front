import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useBranches } from "../../../../../hooks/splendidfarms/administration/organizacion/useBranches";
import {
  Modal,
  DynamicIcon,
  Card,
  Badge,
} from "../../../../../components/sistema";

export const SucursalesView = () => {
  const { branches, loading, createBranch, updateBranch, deleteBranch } =
    useBranches();
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showModal, setShowModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    country: "México",
    postalCode: "",
    phone: "",
    email: "",
    manager: "",
    isActive: true,
    isMain: false,
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      // Obtener enterprise_id del localStorage
      const currentEnterprise = JSON.parse(
        localStorage.getItem("sentinel_current_enterprise"),
      );
      const { code, ...dataToCreate } = formData;
      await createBranch({
        ...dataToCreate,
        enterpriseId: currentEnterprise.id,
      });
      alert.success("Sucursal creada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al crear la sucursal: " + (err.message || "Error desconocido"),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      // Al editar, no enviar el código (es auto-generado)
      const { code, ...dataToUpdate } = formData;
      await updateBranch(selectedBranch.id, dataToUpdate);
      alert.success("Sucursal actualizada exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al actualizar la sucursal: " +
          (err.message || "Error desconocido"),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (branch) => {
    await confirmDelete(branch.name, async () => {
      try {
        await deleteBranch(branch.id);
        alert.success("Sucursal eliminada exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar la sucursal: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setSelectedBranch(null);
    setShowModal(true);
  };

  const openEditModal = (branch) => {
    setFormData({
      code: branch.code || "",
      name: branch.name || "",
      description: branch.description || "",
      address: branch.address || "",
      city: branch.city || "",
      state: branch.state || "",
      country: branch.country || "México",
      postalCode: branch.postalCode || branch.postal_code || "",
      phone: branch.phone || "",
      email: branch.email || "",
      manager: branch.manager || "",
      isActive: branch.isActive ?? branch.is_active ?? true,
      isMain: branch.isMain ?? branch.is_main ?? false,
    });
    setSelectedBranch(branch);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      code: "",
      name: "",
      description: "",
      address: "",
      city: "",
      state: "",
      country: "México",
      postalCode: "",
      phone: "",
      email: "",
      manager: "",
      isActive: true,
      isMain: false,
    });
    setSelectedBranch(null);
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Encabezado */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Building2"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Sucursales"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {branches?.length || 0} sucursales registradas
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
        >
          <DynamicIcon name='Plus' className='w-5 h-5' />
          Nueva Sucursal
        </button>
      </div>

      {/* Lista de Sucursales */}
      {branches && branches.length > 0 ? (
        <div className='space-y-4'>
          {branches.map((branch, index) => (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
              className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-blue-300 transition-all overflow-hidden group'
            >
              <div className='flex items-center gap-4 p-4'>
                {/* ID Badge */}
                <div className='shrink-0'>
                  <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-700 group-hover:border-blue-200 transition-colors'>
                    <span className='text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-blue-600 transition-colors'>
                      #{branch.id}
                    </span>
                  </div>
                </div>

                {/* Contenido principal */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-2'>
                    <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors'>
                      {branch.name}
                    </h3>
                    {(branch.isMain || branch.is_main) && (
                      <Badge variant='success'>Principal</Badge>
                    )}
                    {(branch.isActive ?? branch.is_active) ? (
                      <Badge variant='success'>Activa</Badge>
                    ) : (
                      <Badge variant='error'>Inactiva</Badge>
                    )}
                  </div>

                  <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400'>
                    <span className='font-medium text-gray-500 dark:text-gray-400'>
                      Código: {branch.code}
                    </span>
                    {branch.address && (
                      <div className='flex items-center gap-1'>
                        <DynamicIcon
                          name='MapPin'
                          className='w-4 h-4 text-gray-400'
                        />
                        <span>
                          {branch.address}, {branch.city}, {branch.state}
                        </span>
                      </div>
                    )}
                    {branch.phone && (
                      <div className='flex items-center gap-1'>
                        <DynamicIcon
                          name='Phone'
                          className='w-4 h-4 text-gray-400'
                        />
                        <span>{branch.phone}</span>
                      </div>
                    )}
                    {branch.email && (
                      <div className='flex items-center gap-1'>
                        <DynamicIcon
                          name='Mail'
                          className='w-4 h-4 text-gray-400'
                        />
                        <span>{branch.email}</span>
                      </div>
                    )}
                    {branch.manager && (
                      <div className='flex items-center gap-1'>
                        <DynamicIcon
                          name='User'
                          className='w-4 h-4 text-gray-400'
                        />
                        <span>Responsable: {branch.manager}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                <div className='shrink-0 flex items-center gap-2'>
                  <button
                    onClick={() => openEditModal(branch)}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200 dark:border-gray-700 font-medium text-sm'
                  >
                    <DynamicIcon name='Edit' className='w-4 h-4' />
                    <span className='hidden sm:inline'>Editar</span>
                  </button>
                  <button
                    onClick={() => handleDelete(branch)}
                    className='flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                  >
                    <DynamicIcon name='Trash2' className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className='text-center py-20 bg-linear-to-br from-blue-50 to-sky-50 rounded-2xl border-2 border-dashed border-blue-300'>
          <div className='inline-block p-6 bg-white dark:bg-gray-700 rounded-full shadow-lg mb-6'>
            <DynamicIcon name='Building2' className='w-16 h-16 text-blue-600' />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay sucursales registradas
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza agregando las sucursales de tu empresa
          </p>
          <button
            onClick={openCreateModal}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:shadow-xl hover:shadow-blue-600/40 font-semibold'
          >
            <DynamicIcon name='Plus' className='w-5 h-5' />
            Crear Primera Sucursal
          </button>
        </div>
      )}

      {/* Modal de formulario */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedBranch ? "Editar Sucursal" : "Nueva Sucursal"}
      >
        <form
          onSubmit={selectedBranch ? handleUpdate : handleCreate}
          className='space-y-4'
        >
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Código{" "}
                {!selectedBranch && (
                  <span className='text-xs text-gray-500 dark:text-gray-400'>
                    (generado automáticamente)
                  </span>
                )}
              </label>
              <input
                type='text'
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500'
                placeholder={
                  selectedBranch ? formData.code : "Se generará automáticamente"
                }
                disabled
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Nombre *
              </label>
              <input
                type='text'
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='Sucursal Centro'
                required
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              placeholder='Descripción breve de la sucursal...'
              rows='2'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Dirección
            </label>
            <input
              type='text'
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              placeholder='Calle Principal #123'
            />
          </div>

          <div className='grid grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Ciudad
              </label>
              <input
                type='text'
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='Guadalajara'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Estado
              </label>
              <input
                type='text'
                value={formData.state}
                onChange={(e) =>
                  setFormData({ ...formData, state: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='Jalisco'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                CP
              </label>
              <input
                type='text'
                value={formData.postalCode}
                onChange={(e) =>
                  setFormData({ ...formData, postalCode: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='44100'
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Teléfono
              </label>
              <input
                type='text'
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='33 1234 5678'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Email
              </label>
              <input
                type='email'
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                placeholder='sucursal@empresa.com'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
              Responsable
            </label>
            <input
              type='text'
              value={formData.manager}
              onChange={(e) =>
                setFormData({ ...formData, manager: e.target.value })
              }
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              placeholder='Juan Pérez'
            />
          </div>

          <div className='flex gap-4'>
            <label className='flex items-center gap-2'>
              <input
                type='checkbox'
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className='rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300'>
                Activa
              </span>
            </label>
            <label className='flex items-center gap-2'>
              <input
                type='checkbox'
                checked={formData.isMain}
                onChange={(e) =>
                  setFormData({ ...formData, isMain: e.target.checked })
                }
                className='rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500'
              />
              <span className='text-sm text-gray-700 dark:text-gray-300'>
                Sucursal Principal
              </span>
            </label>
          </div>

          <div className='flex justify-end gap-3 pt-4'>
            <button
              type='button'
              onClick={() => setShowModal(false)}
              className='px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Cancelar
            </button>
            <button
              type='submit'
              disabled={saving}
              className='px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50'
            >
              {saving
                ? "Guardando..."
                : selectedBranch
                  ? "Actualizar"
                  : "Crear"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

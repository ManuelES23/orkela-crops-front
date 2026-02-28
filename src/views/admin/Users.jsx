import React, { useState, useCallback } from "react";
import { useUsers, useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import {
  UserFormModal,
  UserHierarchicalPermissionsModal,
} from "../../components/admin";
import {
  Users as UsersIcon,
  Plus,
  Search,
  Edit,
  Trash2,
  Shield,
  Mail,
  Phone,
} from "lucide-react";

const Users = () => {
  const {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    fetchAvailableEmployees,
  } = useUsers();
  const { enterprises } = useEnterprises();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "user",
    employeeId: null,
  });

  const loadAvailableEmployees = useCallback(async () => {
    try {
      setLoadingEmployees(true);
      const employees = await fetchAvailableEmployees();
      setAvailableEmployees(employees || []);
    } catch (err) {
      console.error("Error loading employees:", err);
      alert.error("Error al cargar empleados disponibles");
    } finally {
      setLoadingEmployees(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await createUser(formData);
      alert.success("Usuario creado exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al crear el usuario: " + (err.message || "Error desconocido"),
      );
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      await updateUser(selectedUser.id, formData);
      alert.success("Usuario actualizado exitosamente");
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error(
        "Error al actualizar el usuario: " +
          (err.message || "Error desconocido"),
      );
    }
  };

  const handleDeleteUser = async (user) => {
    await confirmDelete(user.name, async () => {
      try {
        await deleteUser(user.id);
        alert.success("Usuario eliminado exitosamente");
      } catch (err) {
        alert.error(
          "Error al eliminar el usuario: " +
            (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      phone: user.phone || "",
      role: user.role,
    });
    setShowModal(true);
  };

  const openPermissionsModal = (user) => {
    setSelectedUser(user);
    setShowPermissionsModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      role: "user",
      employeeId: null,
    });
    setSelectedUser(null);
    setAvailableEmployees([]);
  };

  const filteredUsers =
    users?.filter(
      (user) =>
        user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user?.email?.toLowerCase().includes(searchTerm.toLowerCase()),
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
            Gestión de Usuarios
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-2'>
            Administra usuarios y sus permisos
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
        >
          <Plus className='w-5 h-5' />
          Nuevo Usuario
        </button>
      </div>

      {/* Search Bar */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
          <input
            type='text'
            placeholder='Buscar por nombre o email...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>
      </div>

      {/* Users Table */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead className='bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Usuario
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Email
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Rol
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Empresas
                </th>
                <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className='hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                >
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium'>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className='text-sm font-medium text-gray-900 dark:text-white'>
                          {user.name}
                        </p>
                        {user.phone && (
                          <p className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1'>
                            <Phone className='w-3 h-3' />
                            {user.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400'>
                      <Mail className='w-4 h-4' />
                      {user.email}
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <span
                      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.role === "admin"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
                      }`}
                    >
                      {user.role === "admin" ? "Administrador" : "Usuario"}
                    </span>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <span className='text-sm text-gray-600 dark:text-gray-400'>
                      {user.permissions?.enterprises?.length || 0} empresa(s)
                    </span>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                    <div className='flex items-center justify-end gap-2'>
                      <button
                        onClick={() => openPermissionsModal(user)}
                        className='p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                        title='Gestionar Permisos'
                      >
                        <Shield className='w-4 h-4' />
                      </button>
                      <button
                        onClick={() => openEditModal(user)}
                        className='p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-lg transition-colors'
                        title='Editar'
                      >
                        <Edit className='w-4 h-4' />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user)}
                        className='p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                        title='Eliminar'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear/Editar Usuario */}
      <UserFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        user={selectedUser}
        formData={formData}
        setFormData={setFormData}
        onSubmit={selectedUser ? handleUpdateUser : handleCreateUser}
        availableEmployees={availableEmployees}
        loadingEmployees={loadingEmployees}
        onLoadEmployees={loadAvailableEmployees}
      />

      {/* Modal Gestionar Permisos Jerárquicos */}
      <UserHierarchicalPermissionsModal
        isOpen={showPermissionsModal}
        onClose={() => setShowPermissionsModal(false)}
        user={selectedUser}
        enterprises={enterprises}
        onSaveSuccess={() => {
          alert.success("Permisos actualizados exitosamente");
        }}
      />
    </div>
  );
};

export default Users;

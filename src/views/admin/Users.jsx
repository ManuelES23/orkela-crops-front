import React, { useMemo, useState, useCallback } from "react";
import { useUsers, useEnterprises } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import {
  UserFormModal,
  UserHierarchicalPermissionsModal,
} from "../../components/admin";
import { motion, useReducedMotion } from "framer-motion";
import {
  Users as UsersIcon,
  Plus,
  Search,
  SearchX,
  Edit,
  Trash2,
  Shield,
  Mail,
  Phone,
  UserX,
} from "lucide-react";

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

const Users = () => {
  const {
    users,
    loading,
    createUser,
    updateUser,
    deleteUser,
    fetchAvailableEmployees,
  } = useUsers();
  const { enterprises } = useEnterprises();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const shouldReduceMotion = useReducedMotion();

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

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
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

  const hasNoUsers = !loading && (users?.length || 0) === 0;
  const hasNoResults = !loading && !hasNoUsers && filteredUsers.length === 0;

  // KPIs de contexto del header.
  const kpis = useMemo(() => {
    const list = users || [];
    const admins = list.filter((u) => u.role === "admin").length;
    const sinEmpresa = list.filter(
      (u) => !(u.permissions?.enterprises?.length),
    ).length;
    const enterprisesCovered = new Set(
      list.flatMap((u) => u.permissions?.enterprises || []),
    ).size;
    return { total: list.length, admins, sinEmpresa, enterprisesCovered };
  }, [users]);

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
              <UsersIcon className='w-6 h-6 text-white' />
            </div>
            <div>
              <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
                Gestión de Usuarios
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                Administra usuarios y sus permisos
              </p>
            </div>
          </div>
          <motion.button
            onClick={openCreateModal}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            className='flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900'
          >
            <Plus className='w-5 h-5' />
            Nuevo Usuario
          </motion.button>
        </div>

        {!hasNoUsers && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.total}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Usuarios totales
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.admins}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Administradores
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.enterprisesCovered}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Empresas cubiertas
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span
                className={`block font-display text-2xl font-semibold tabular-nums ${
                  kpis.sinEmpresa > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {kpis.sinEmpresa}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Sin empresa asignada
              </span>
            </div>
          </div>
        )}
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
            aria-label='Buscar usuarios por nombre o email'
            className='w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
          />
        </div>
      </div>

      {/* Loading: skeleton de filas en vez de spinner genérico */}
      {loading && (
        <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className='flex items-center gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700 last:border-0 animate-pulse'
            >
              <div className='w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0' />
              <div className='flex-1 space-y-2'>
                <div className='h-3.5 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                <div className='h-3 w-1/4 rounded bg-gray-200 dark:bg-gray-700' />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state: sin usuarios en el sistema */}
      {hasNoUsers && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-brand-50 dark:bg-brand-900/20 rounded-full mb-4'>
            <UsersIcon className='w-8 h-8 text-brand-600 dark:text-brand-400' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Aún no hay usuarios
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            Crea el primer usuario del sistema para empezar a asignarle
            empresas y permisos.
          </p>
          <button
            onClick={openCreateModal}
            className='mt-4 flex items-center gap-2 px-4 py-2 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow'
          >
            <Plus className='w-4 h-4' />
            Crear primer usuario
          </button>
        </div>
      )}

      {/* Empty state: la búsqueda no encontró nada */}
      {hasNoResults && (
        <div className='flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700'>
          <div className='p-4 bg-gray-100 dark:bg-gray-700/50 rounded-full mb-4'>
            <SearchX className='w-8 h-8 text-gray-400 dark:text-gray-500' />
          </div>
          <h3 className='font-display text-lg font-semibold text-gray-900 dark:text-white'>
            Sin resultados para "{searchTerm}"
          </h3>
          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm'>
            No encontramos usuarios que coincidan con tu búsqueda.
          </p>
          <button
            onClick={() => setSearchTerm("")}
            className='mt-4 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      {/* Users Table */}
      {!loading && filteredUsers.length > 0 && (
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
              <motion.tbody
                initial={shouldReduceMotion ? undefined : "hidden"}
                animate={shouldReduceMotion ? undefined : "show"}
                transition={{ staggerChildren: 0.03 }}
                className='divide-y divide-gray-200 dark:divide-gray-700'
              >
                {filteredUsers.map((user) => {
                  const enterpriseCount =
                    user.permissions?.enterprises?.length || 0;
                  return (
                    <motion.tr
                      key={user.id}
                      variants={shouldReduceMotion ? undefined : rowVariants}
                      className='group relative hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                    >
                      <td className='relative px-6 py-4 whitespace-nowrap'>
                        <span
                          aria-hidden='true'
                          className='absolute left-0 top-0 bottom-0 w-1 bg-brand-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-center'
                        />
                        <div className='flex items-center gap-3'>
                          <div className='w-10 h-10 bg-linear-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white font-medium shrink-0 ring-2 ring-brand-100 dark:ring-brand-900/40'>
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div className='min-w-0'>
                            <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                              {user.name}
                            </p>
                            {user.phone && (
                              <p className='text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1'>
                                <Phone className='w-3 h-3 shrink-0' />
                                {user.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400'>
                          <Mail className='w-4 h-4 shrink-0' />
                          {user.email}
                        </div>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.role === "admin"
                              ? "bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-400"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                          }`}
                        >
                          {user.role === "admin" ? "Administrador" : "Usuario"}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap'>
                        {enterpriseCount > 0 ? (
                          <span className='text-sm text-gray-600 dark:text-gray-400'>
                            {enterpriseCount} empresa
                            {enterpriseCount !== 1 ? "s" : ""}
                          </span>
                        ) : (
                          <span className='inline-flex items-center gap-1 text-sm text-amber-600 dark:text-amber-400'>
                            <UserX className='w-3.5 h-3.5' />
                            Sin asignar
                          </span>
                        )}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                        <div className='flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity'>
                          <button
                            onClick={() => openPermissionsModal(user)}
                            className='p-2 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                            title='Gestionar Permisos'
                            aria-label={`Gestionar permisos de ${user.name}`}
                          >
                            <Shield className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => openEditModal(user)}
                            className='p-2 text-gray-600 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-700 dark:hover:text-brand-400 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                            title='Editar'
                            aria-label={`Editar ${user.name}`}
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className='p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
                            title='Eliminar'
                            aria-label={`Eliminar ${user.name}`}
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </motion.tbody>
            </table>
          </div>
        </div>
      )}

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

import { useState, useEffect } from "react";
import { usersAPI } from "../../services/api";

/**
 * Hook para gestionar usuarios
 * Incluye CRUD completo y gestión de permisos
 */
export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await usersAPI.getAll();
      setUsers(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersAPI.create(userData);
      const newUser = response.user || response;

      // Formatear el nuevo usuario con la estructura esperada
      const formattedUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone ?? null,
        role: newUser.role ?? "user",
        created_at: newUser.created_at,
        permissions: {
          enterprises: [],
          applications: {},
        },
      };

      setUsers((prev) => [...prev, formattedUser]);
      return formattedUser;
    } catch (err) {
      setError(err.message);
      console.error("Error creating user:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userId, userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersAPI.update(userId, userData);
      const updatedUser = response.user || response;

      // Formatear el usuario actualizado con la estructura esperada
      const formattedUser = {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone ?? null,
        role: updatedUser.role ?? "user",
        created_at: updatedUser.created_at,
        permissions: userData.permissions || {
          enterprises: [],
          applications: {},
        },
      };

      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, ...formattedUser } : user,
        ),
      );
      return formattedUser;
    } catch (err) {
      setError(err.message);
      console.error("Error updating user:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      await usersAPI.delete(userId);
      setUsers((prev) => prev.filter((user) => user.id !== userId));
    } catch (err) {
      setError(err.message);
      console.error("Error deleting user:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const assignEnterprises = async (userId, enterpriseIds) => {
    try {
      setLoading(true);
      setError(null);
      const updatedUser = await usersAPI.assignEnterprises(
        userId,
        enterpriseIds,
      );
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? updatedUser : user)),
      );
      return updatedUser;
    } catch (err) {
      setError(err.message);
      console.error("Error assigning enterprises:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const assignApplications = async (userId, enterpriseId, applicationIds) => {
    try {
      setLoading(true);
      setError(null);
      const updatedUser = await usersAPI.assignApplications(
        userId,
        enterpriseId,
        applicationIds,
      );
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? updatedUser : user)),
      );
      return updatedUser;
    } catch (err) {
      setError(err.message);
      console.error("Error assigning applications:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableEmployees = async (enterpriseId = null) => {
    try {
      const data = await usersAPI.getAvailableEmployees(enterpriseId);
      return data;
    } catch (err) {
      console.error("Error fetching available employees:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    assignEnterprises,
    assignApplications,
    fetchAvailableEmployees,
    refetch: fetchUsers,
  };
};

/**
 * Hook para obtener un usuario específico
 */
export const useUser = (userId) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const fetchUser = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await usersAPI.getById(userId);
        setUser(data);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  return { user, loading, error };
};

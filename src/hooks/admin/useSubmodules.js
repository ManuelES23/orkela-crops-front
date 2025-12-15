import { useState, useEffect, useCallback } from "react";
import { submodulesAPI } from "../../services/api";

export const useSubmodules = (moduleId = null) => {
  const [submodules, setSubmodules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSubmodules = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await submodulesAPI.getAll(moduleId);
      const submodulesData = response.data || response || [];

      // Formatear submódulos
      const formattedSubmodules = submodulesData.map((submodule) => ({
        ...submodule,
        active: submodule.is_active,
      }));

      setSubmodules(formattedSubmodules);
    } catch (err) {
      console.error("Error fetching submodules:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [moduleId]);

  useEffect(() => {
    fetchSubmodules();
  }, [fetchSubmodules]);

  const createSubmodule = async (submoduleData) => {
    try {
      setError(null);
      const response = await submodulesAPI.create(submoduleData);
      const newSubmodule = response.data || response;

      const formattedSubmodule = {
        ...newSubmodule,
        active: newSubmodule.is_active,
      };

      setSubmodules((prev) => [...prev, formattedSubmodule]);
      return { success: true, submodule: formattedSubmodule };
    } catch (err) {
      console.error("Error creating submodule:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const updateSubmodule = async (id, submoduleData) => {
    try {
      setError(null);
      const response = await submodulesAPI.update(id, submoduleData);
      const updatedSubmodule = response.data || response;

      const formattedSubmodule = {
        ...updatedSubmodule,
        active: updatedSubmodule.is_active,
      };

      setSubmodules((prev) =>
        prev.map((s) => (s.id === id ? formattedSubmodule : s))
      );
      return { success: true, submodule: formattedSubmodule };
    } catch (err) {
      console.error("Error updating submodule:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteSubmodule = async (id) => {
    try {
      setError(null);
      await submodulesAPI.delete(id);
      setSubmodules((prev) => prev.filter((s) => s.id !== id));
      return { success: true };
    } catch (err) {
      console.error("Error deleting submodule:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const reorderSubmodules = async (orderedSubmodules) => {
    try {
      setError(null);
      const submodulesToReorder = orderedSubmodules.map((s, index) => ({
        id: s.id,
        order: index + 1,
      }));

      await submodulesAPI.reorder(submodulesToReorder);
      setSubmodules(orderedSubmodules);
      return { success: true };
    } catch (err) {
      console.error("Error reordering submodules:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const getSubmodulesByModule = async (modId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await submodulesAPI.getAll(modId);
      const submodulesData = response.data || response || [];
      return submodulesData;
    } catch (err) {
      console.error("Error fetching submodules by module:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  return {
    submodules,
    loading,
    error,
    fetchSubmodules,
    createSubmodule,
    updateSubmodule,
    deleteSubmodule,
    reorderSubmodules,
    getSubmodulesByModule,
  };
};

export default useSubmodules;

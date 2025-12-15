import { useState, useEffect, useCallback } from "react";
import { modulesAPI } from "../../services/api";

export const useModules = (applicationId = null) => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchModules = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await modulesAPI.getAll(applicationId);
      const modulesData = response.data || response || [];

      // Formatear módulos
      const formattedModules = modulesData.map((module) => ({
        ...module,
        active: module.is_active,
        submodulesCount:
          module.submodules_count || module.submodules?.length || 0,
      }));

      setModules(formattedModules);
    } catch (err) {
      console.error("Error fetching modules:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const createModule = async (moduleData) => {
    try {
      setError(null);
      const response = await modulesAPI.create(moduleData);
      const newModule = response.data || response;

      const formattedModule = {
        ...newModule,
        active: newModule.is_active,
        submodulesCount: newModule.submodules_count || 0,
      };

      setModules((prev) => [...prev, formattedModule]);
      return { success: true, module: formattedModule };
    } catch (err) {
      console.error("Error creating module:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const updateModule = async (id, moduleData) => {
    try {
      setError(null);
      const response = await modulesAPI.update(id, moduleData);
      const updatedModule = response.data || response;

      const formattedModule = {
        ...updatedModule,
        active: updatedModule.is_active,
        submodulesCount:
          updatedModule.submodules_count ||
          updatedModule.submodules?.length ||
          0,
      };

      setModules((prev) =>
        prev.map((m) => (m.id === id ? formattedModule : m))
      );
      return { success: true, module: formattedModule };
    } catch (err) {
      console.error("Error updating module:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteModule = async (id) => {
    try {
      setError(null);
      await modulesAPI.delete(id);
      setModules((prev) => prev.filter((m) => m.id !== id));
      return { success: true };
    } catch (err) {
      console.error("Error deleting module:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const reorderModules = async (orderedModules) => {
    try {
      setError(null);
      const modulesToReorder = orderedModules.map((m, index) => ({
        id: m.id,
        order: index + 1,
      }));

      await modulesAPI.reorder(modulesToReorder);
      setModules(orderedModules);
      return { success: true };
    } catch (err) {
      console.error("Error reordering modules:", err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const getModulesByApplication = async (appId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await modulesAPI.getAll(appId);
      const modulesData = response.data || response || [];
      return modulesData;
    } catch (err) {
      console.error("Error fetching modules by application:", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  return {
    modules,
    loading,
    error,
    fetchModules,
    createModule,
    updateModule,
    deleteModule,
    reorderModules,
    getModulesByApplication,
  };
};

export default useModules;

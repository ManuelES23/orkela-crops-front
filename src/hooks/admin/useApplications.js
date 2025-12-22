import { useState, useEffect, useCallback } from "react";
import { applicationsAPI, enterprisesAPI } from "../../services/api";

/**
 * Función para formatear una aplicación
 */
const formatApplication = (app) => ({
  id: app.id,
  name: app.name,
  slug: app.slug,
  description: app.description,
  icon: app.icon,
  path: app.path,
  active: app.is_active !== undefined ? app.is_active : true,
  is_active: app.is_active !== undefined ? app.is_active : true,
  enterprise_id: app.enterprise?.id || app.enterprise_id, // Backend envía enterprise.id, no enterprise_id directo
  enterprise: app.enterprise, // Mantener el objeto enterprise completo
  enterpriseId: app.enterprise?.id || app.enterprise_id,
  enterpriseName: app.enterprise?.name,
  enterpriseSlug: app.enterprise?.slug,
});

/**
 * Hook para obtener todas las aplicaciones con operaciones CRUD
 */
export const useApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.getAll();
      // El backend devuelve { status: 'success', data: [...] }
      const appsData = response.data || response || [];

      // Formatear las aplicaciones con la estructura esperada
      const formattedApps = appsData.map(formatApplication);

      setApplications(formattedApps);
      return formattedApps;
    } catch (err) {
      setError(err.message);
      console.error("Error fetching all applications:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  /**
   * Crear una nueva aplicación
   */
  const createApplication = useCallback(async (applicationData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.create(applicationData);
      const newApp = formatApplication(response.data);
      setApplications((prev) => [...prev, newApp]);
      return newApp;
    } catch (err) {
      setError(err.message);
      console.error("Error creating application:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Actualizar una aplicación existente
   */
  const updateApplication = useCallback(async (id, applicationData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.update(id, applicationData);
      const updatedApp = formatApplication(response.data);
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updatedApp : app))
      );
      return updatedApp;
    } catch (err) {
      setError(err.message);
      console.error("Error updating application:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Eliminar una aplicación
   */
  const deleteApplication = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await applicationsAPI.delete(id);
      setApplications((prev) => prev.filter((app) => app.id !== id));
      return true;
    } catch (err) {
      setError(err.message);
      console.error("Error deleting application:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Refrescar la lista de aplicaciones
   */
  const refresh = useCallback(() => {
    return fetchApplications();
  }, [fetchApplications]);

  return {
    applications,
    loading,
    error,
    createApplication,
    updateApplication,
    deleteApplication,
    refresh,
  };
};

/**
 * Hook para obtener aplicaciones de una empresa
 */
export const useEnterpriseApplications = (enterpriseId) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enterpriseId) return;

    const fetchApplications = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await enterprisesAPI.getApplications(enterpriseId);
        setApplications(response.data || []);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching applications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [enterpriseId]);

  return { applications, loading, error };
};

/**
 * Hook para obtener una aplicación específica
 */
export const useApplication = (id) => {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchApplication = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await applicationsAPI.getById(id);
        setApplication(response.data);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching application:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [id]);

  return { application, loading, error };
};

import { useState, useEffect } from "react";
import { applicationsAPI, enterprisesAPI } from "../services/api";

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

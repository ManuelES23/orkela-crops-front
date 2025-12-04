import { useState, useEffect } from "react";
import { enterprisesAPI } from "../services/api";

/**
 * Hook para manejar empresas
 */
export const useEnterprises = () => {
  const [enterprises, setEnterprises] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchEnterprises = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await enterprisesAPI.getAll();
      setEnterprises(response.data || []);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching enterprises:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnterprises();
  }, []);

  return {
    enterprises,
    loading,
    error,
    refetch: fetchEnterprises,
  };
};

/**
 * Hook para obtener una empresa específica
 */
export const useEnterprise = (id) => {
  const [enterprise, setEnterprise] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchEnterprise = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await enterprisesAPI.getById(id);
        setEnterprise(response.data);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching enterprise:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnterprise();
  }, [id]);

  return { enterprise, loading, error };
};

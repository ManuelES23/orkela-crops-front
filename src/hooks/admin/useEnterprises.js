import { useState, useEffect } from "react";
import { enterprisesAPI } from "../../services/api";

/**
 * Hook para manejar empresas con CRUD completo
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

  // Resuelve el slug de la suite raíz elegida en el form (mirror_source_slug,
  // ej. "splendidfarms") al id numérico que espera el backend
  // (mirror_source_id) — busca en la lista de empresas ya cargada por este
  // hook, quedándose solo con raíces (mirror_source_slug == null) para
  // evitar apuntar por error a otra empresa espejo y encadenar copias.
  const resolveMirrorSourceId = (mirrorSourceSlug) => {
    if (!mirrorSourceSlug) return null;
    const root = enterprises.find(
      (e) => e.slug === mirrorSourceSlug && !e.mirrorSourceSlug,
    );
    return root ? root.id : null;
  };

  const createEnterprise = async (enterpriseData, logoFile = null) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("name", enterpriseData.name);
      if (enterpriseData.description)
        formData.append("description", enterpriseData.description);
      if (enterpriseData.domain)
        formData.append("domain", enterpriseData.domain);
      if (enterpriseData.active !== undefined)
        formData.append("active", enterpriseData.active ? "1" : "0");
      if (enterpriseData.color) formData.append("color", enterpriseData.color);
      if (logoFile) formData.append("logo", logoFile);
      const mirrorSourceId = resolveMirrorSourceId(
        enterpriseData.mirror_source_slug,
      );
      if (mirrorSourceId) formData.append("mirror_source_id", mirrorSourceId);

      const response = await enterprisesAPI.create(formData);
      await fetchEnterprises();
      return response.data;
    } catch (err) {
      setError(err.message);
      console.error("Error creating enterprise:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateEnterprise = async (id, enterpriseData, logoFile = null) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("name", enterpriseData.name);
      if (enterpriseData.description)
        formData.append("description", enterpriseData.description);
      if (enterpriseData.domain)
        formData.append("domain", enterpriseData.domain);
      if (enterpriseData.active !== undefined)
        formData.append("active", enterpriseData.active ? "1" : "0");
      if (enterpriseData.color) formData.append("color", enterpriseData.color);
      if (logoFile) formData.append("logo", logoFile);
      const mirrorSourceId = resolveMirrorSourceId(
        enterpriseData.mirror_source_slug,
      );
      if (mirrorSourceId) formData.append("mirror_source_id", mirrorSourceId);
      formData.append("_method", "PUT");

      const response = await enterprisesAPI.update(id, formData);
      await fetchEnterprises();
      return response.data;
    } catch (err) {
      setError(err.message);
      console.error("Error updating enterprise:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteEnterprise = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await enterprisesAPI.delete(id);
      await fetchEnterprises();
    } catch (err) {
      setError(err.message);
      console.error("Error deleting enterprise:", err);
      throw err;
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
    createEnterprise,
    updateEnterprise,
    deleteEnterprise,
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

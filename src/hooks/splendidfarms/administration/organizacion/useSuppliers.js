import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar proveedores
 * Incluye CRUD completo con soporte para tiempo real
 */
export const useSuppliers = (autoLoad = true) => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const sameSupplierId = (a, b) => String(a) === String(b);

  // Headers de contexto para logging del backend
  const getContextHeaders = () => ({
    "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
    "X-Application-Slug": "administration",
    "X-Module-Slug": "organizacion",
    "X-Submodule-Slug": "proveedores",
  });

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [Suppliers] Evento en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setSuppliers((prev) => {
          if (prev.find((s) => sameSupplierId(s.id, data.id))) return prev;
          return [...prev, data].sort((a, b) =>
            a.businessName.localeCompare(b.businessName),
          );
        });
        break;

      case "updated":
        setSuppliers((prev) =>
          prev.map((s) =>
            sameSupplierId(s.id, data.id) ? { ...s, ...data } : s,
          ),
        );
        break;

      case "deleted":
        setSuppliers((prev) =>
          prev.filter((s) => !sameSupplierId(s.id, data.id)),
        );
        break;

      default:
        console.warn("Acción de proveedor desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "administration",
      module: "organizacion",
    },
    "supplier.updated",
    handleRealtimeEvent,
  );

  // Cargar proveedores
  const loadSuppliers = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores${queryString ? `?${queryString}` : ""}`;

      const response = await fetchAPI(endpoint, {
        headers: getContextHeaders(),
      });

      const data = response.data?.data || response.data || [];
      setSuppliers(data);
      return data;
    } catch (err) {
      console.error("Error al cargar proveedores:", err);
      setError(err.message);
      setSuppliers([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar lista simplificada para selects
  const loadSuppliersList = useCallback(async () => {
    try {
      const response = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/list`,
        { headers: getContextHeaders() },
      );
      return response.data || [];
    } catch (err) {
      console.error("Error al cargar lista de proveedores:", err);
      return [];
    }
  }, []);

  // Obtener proveedor por ID
  const getSupplier = useCallback(async (id) => {
    try {
      const response = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${id}`,
        { headers: getContextHeaders() },
      );
      return response.data || response;
    } catch (err) {
      console.error("Error al cargar proveedor:", err);
      throw err;
    }
  }, []);

  // Crear proveedor
  const createSupplier = useCallback(async (supplierData) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(supplierData),
      },
    );

    // Agregar al estado local (el evento WebSocket también lo hará, pero asegura UI inmediata)
    if (response.data) {
      setSuppliers((prev) => {
        const nextSupplier = response.data;
        const existingIndex = prev.findIndex((s) =>
          sameSupplierId(s.id, nextSupplier.id),
        );

        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            ...nextSupplier,
          };
          return updated.sort((a, b) =>
            a.businessName.localeCompare(b.businessName),
          );
        }

        return [...prev, nextSupplier].sort((a, b) =>
          a.businessName.localeCompare(b.businessName),
        );
      });
    }

    return response.data;
  }, []);

  // Actualizar proveedor
  const updateSupplier = useCallback(async (id, supplierData) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${id}`,
      {
        method: "PUT",
        headers: getContextHeaders(),
        body: JSON.stringify(supplierData),
      },
    );

    if (response.data) {
      setSuppliers((prev) =>
        prev.map((s) =>
          sameSupplierId(s.id, id) ? { ...s, ...response.data } : s,
        ),
      );
    }

    return response.data;
  }, []);

  // Eliminar proveedor
  const deleteSupplier = useCallback(async (id) => {
    await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${id}`,
      {
        method: "DELETE",
        headers: getContextHeaders(),
      },
    );

    setSuppliers((prev) => prev.filter((s) => !sameSupplierId(s.id, id)));
  }, []);

  // ==================== CONTACTOS ====================

  // Obtener contactos de un proveedor
  const getContacts = useCallback(async (supplierId) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${supplierId}/contacts`,
      { headers: getContextHeaders() },
    );
    return response.data || [];
  }, []);

  // Agregar contacto
  const addContact = useCallback(async (supplierId, contactData) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${supplierId}/contacts`,
      {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(contactData),
      },
    );
    return response.data;
  }, []);

  // Actualizar contacto
  const updateContact = useCallback(
    async (supplierId, contactId, contactData) => {
      const response = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${supplierId}/contacts/${contactId}`,
        {
          method: "PUT",
          headers: getContextHeaders(),
          body: JSON.stringify(contactData),
        },
      );
      return response.data;
    },
    [],
  );

  // Eliminar contacto
  const deleteContact = useCallback(async (supplierId, contactId) => {
    await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${supplierId}/contacts/${contactId}`,
      {
        method: "DELETE",
        headers: getContextHeaders(),
      },
    );
  }, []);

  // Obtener balance de un proveedor
  const getBalance = useCallback(async (supplierId) => {
    const response = await fetchAPI(
      `/${getCurrentEnterpriseSlug()}/administration/organizacion/proveedores/${supplierId}/balance`,
      { headers: getContextHeaders() },
    );
    return response.data;
  }, []);

  // Auto-cargar al montar
  useEffect(() => {
    if (autoLoad) {
      loadSuppliers();
    }
  }, [autoLoad, loadSuppliers]);

  return {
    // Estado
    suppliers,
    loading,
    error,

    // Operaciones CRUD
    loadSuppliers,
    loadSuppliersList,
    getSupplier,
    createSupplier,
    updateSupplier,
    deleteSupplier,

    // Contactos
    getContacts,
    addContact,
    updateContact,
    deleteContact,

    // Utilidades
    getBalance,

    // Helpers
    refresh: loadSuppliers,
    clearError: () => setError(null),
  };
};

export default useSuppliers;

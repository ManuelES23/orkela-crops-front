import { getCurrentEnterpriseSlug } from "../../../../../services/api";
import { useState, useEffect, useCallback } from "react";
import { STORAGE_KEYS } from "../../../../../config/api.config";
import { useModuleChannel } from "../../../../sistema/useEcho";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const useProductores = () => {
  const [productores, setProductores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const sameProductorId = (a, b) => String(a) === String(b);

  const getAuthToken = () => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const getHeaders = () => {
    return {
      Authorization: `Bearer ${getAuthToken()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
      "X-Application-Slug": "administration",
      "X-Module-Slug": "agricola",
      "X-Submodule-Slug": "productores",
    };
  };

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento de productor en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setProductores((prev) => {
          if (prev.find((p) => sameProductorId(p.id, data.id))) return prev;
          return [...prev, data].sort((a, b) =>
            a.nombre.localeCompare(b.nombre),
          );
        });
        break;

      case "updated":
        setProductores((prev) =>
          prev.map((p) =>
            sameProductorId(p.id, data.id) ? { ...p, ...data } : p,
          ),
        );
        break;

      case "deleted":
        setProductores((prev) =>
          prev.filter((p) => !sameProductorId(p.id, data.id)),
        );
        break;

      default:
        console.warn("Acción de productor desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo agrícola
  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "administration",
      module: "agricola",
    },
    "productor.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    cargarProductores();
  }, []);

  const cargarProductores = async () => {
    try {
      setCargando(true);
      const response = await fetch(
        `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores`,
        {
          headers: getHeaders(),
        },
      );

      if (!response.ok) throw new Error("Error al cargar productores");

      const data = await response.json();
      const productoresData = data.data || [];
      setProductores(productoresData);
      return productoresData;
    } catch (error) {
      console.error("Error al cargar productores:", error);
      setProductores([]);
      return [];
    } finally {
      setCargando(false);
    }
  };

  const crearProductor = async (productor) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(productor),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al crear productor");
    }

    const result = await response.json();
    const nuevoProductor = result.data;

    // Actualizar estado local
    setProductores((prev) => {
      if (prev.find((p) => sameProductorId(p.id, nuevoProductor.id))) {
        return prev;
      }
      return [...prev, nuevoProductor].sort((a, b) =>
        a.nombre.localeCompare(b.nombre),
      );
    });

    return nuevoProductor;
  };

  const actualizarProductor = async (id, productor) => {
    console.log("🔄 Actualizando productor:", { id, productor });

    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores/${id}`,
      {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(productor),
      },
    );

    console.log("📡 Respuesta status:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("❌ Error en respuesta:", error);
      throw new Error(error.message || "Error al actualizar productor");
    }

    const result = await response.json();
    console.log("✅ Resultado del servidor:", result);
    const productorActualizado = result.data;

    // Si el servidor devuelve datos válidos, actualizar localmente
    // Si no, recargar la lista completa
    if (
      productorActualizado &&
      typeof productorActualizado === "object" &&
      !Array.isArray(productorActualizado) &&
      productorActualizado.id
    ) {
      setProductores((prev) =>
        prev.map((p) => (sameProductorId(p.id, id) ? productorActualizado : p)),
      );
    } else {
      // Recargar lista completa si la respuesta no es válida
      console.log("⚠️ Respuesta sin datos válidos, recargando lista...");
      await cargarProductores();
    }

    return productorActualizado;
  };

  const eliminarProductor = async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores/${id}`,
      {
        method: "DELETE",
        headers: getHeaders(),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al eliminar productor");
    }

    // Actualizar estado local
    setProductores((prev) => prev.filter((p) => !sameProductorId(p.id, id)));
  };

  /**
   * Sincronizar cultivos de un productor
   * @param {number} productorId - ID del productor
   * @param {number[]} cultivoIds - Array de IDs de cultivos a asignar
   */
  const sincronizarCultivos = async (productorId, cultivoIds) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores/${productorId}/cultivos`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ cultivo_ids: cultivoIds }),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al asignar cultivos");
    }

    const result = await response.json();
    const productorActualizado = result.data;

    // Actualizar estado local
    setProductores((prev) =>
      prev.map((p) =>
        sameProductorId(p.id, productorId) ? productorActualizado : p,
      ),
    );

    return productorActualizado;
  };

  /**
   * Sincronizar temporadas de un productor
   * @param {number} productorId - ID del productor
   * @param {number[]} temporadaIds - Array de IDs de temporadas a asignar
   */
  const sincronizarTemporadas = async (productorId, temporadaIds) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores/${productorId}/temporadas`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ temporada_ids: temporadaIds }),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Error al asignar temporadas");
    }

    const result = await response.json();
    const productorActualizado = result.data;

    setProductores((prev) =>
      prev.map((p) =>
        sameProductorId(p.id, productorId) ? productorActualizado : p,
      ),
    );

    return productorActualizado;
  };

  /**
   * Obtener cultivos de un productor específico
   * @param {number} productorId - ID del productor
   */
  const obtenerCultivosProductor = async (productorId) => {
    const response = await fetch(
      `${API_BASE_URL}/${getCurrentEnterpriseSlug()}/administration/agricola/productores/${productorId}/cultivos`,
      {
        headers: getHeaders(),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.message || "Error al obtener cultivos del productor",
      );
    }

    const result = await response.json();
    return result.data || [];
  };

  return {
    productores,
    cargando,
    crearProductor,
    actualizarProductor,
    eliminarProductor,
    sincronizarCultivos,
    obtenerCultivosProductor,
    sincronizarTemporadas,
    recargar: cargarProductores,
  };
};

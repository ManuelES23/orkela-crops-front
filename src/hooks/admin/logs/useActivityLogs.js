import { useState } from "react";
import { API_URL, STORAGE_KEYS } from "../../../config/api.config";

/**
 * Hook para gestión de logs de actividad
 */
export const useActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [paginacion, setPaginacion] = useState({
    total: 0,
    current_page: 1,
    per_page: 20,
    last_page: 1,
  });
  const [estadisticas, setEstadisticas] = useState(null);

  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  /**
   * Cargar logs con filtros y paginación
   */
  const cargarLogs = async (filtros = {}, page = 1) => {
    setCargando(true);
    try {
      // Filtrar solo los valores no vacíos
      const filtrosLimpios = Object.entries(filtros).reduce(
        (acc, [key, value]) => {
          if (value !== "" && value !== null && value !== undefined) {
            acc[key] = value;
          }
          return acc;
        },
        {}
      );

      const params = new URLSearchParams({
        page: page.toString(),
        per_page: (filtrosLimpios.per_page || 20).toString(),
        ...filtrosLimpios,
      });

      const response = await fetch(`${API_URL}/admin/logs?${params}`, {
        method: "GET",
        headers,
      });

      const data = await response.json();

      if (data.success) {
        setLogs(data.data.data || []);
        setPaginacion({
          total: data.data.total || 0,
          current_page: data.data.current_page || 1,
          per_page: data.data.per_page || 20,
          last_page: data.data.last_page || 1,
        });
      } else {
        console.error("Error al cargar logs:", data.message);
      }
    } catch (error) {
      console.error("Error al cargar logs:", error);
    } finally {
      setCargando(false);
    }
  };

  /**
   * Cargar estadísticas de logs
   */
  const cargarEstadisticas = async (startDate = null, endDate = null) => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append("start_date", startDate);
      if (endDate) params.append("end_date", endDate);

      const response = await fetch(`${API_URL}/admin/logs/stats?${params}`, {
        method: "GET",
        headers,
      });

      const data = await response.json();

      if (data.success) {
        setEstadisticas(data.data);
      }
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
    }
  };

  /**
   * Obtener detalle de un log
   */
  const obtenerLog = async (id) => {
    try {
      const response = await fetch(`${API_URL}/admin/logs/${id}`, {
        method: "GET",
        headers,
      });

      const data = await response.json();

      if (data.success) {
        return data.data;
      }
      return null;
    } catch (error) {
      console.error("Error al obtener log:", error);
      return null;
    }
  };

  return {
    logs,
    cargando,
    paginacion,
    estadisticas,
    cargarLogs,
    cargarEstadisticas,
    obtenerLog,
  };
};

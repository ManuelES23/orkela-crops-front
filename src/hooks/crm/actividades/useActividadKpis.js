import { useMemo } from "react";

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * esHoy / esEstaSemana
 * Plain helpers (not hooks) — declarados fuera del hook para evitar la
 * violación de react-hooks/purity que dispararía llamar a `new Date()` /
 * `Date.now()` dentro del factory de useMemo (mismo patrón que
 * useProspectoKpis.js y useClienteKpis.js).
 */
const esHoy = (actividad) => {
  if (!actividad.fecha_actividad) return false;
  const fecha = new Date(actividad.fecha_actividad);
  if (isNaN(fecha.getTime())) return false;
  const ahora = new Date();
  return (
    fecha.getFullYear() === ahora.getFullYear() &&
    fecha.getMonth() === ahora.getMonth() &&
    fecha.getDate() === ahora.getDate()
  );
};

const esEstaSemana = (actividad) => {
  if (!actividad.fecha_actividad) return false;
  const fecha = new Date(actividad.fecha_actividad).getTime();
  if (isNaN(fecha)) return false;
  const diff = Date.now() - fecha;
  // fecha_actividad admite fechas futuras (ej. una visita agendada) — solo
  // cuenta como "esta semana" lo ya ocurrido en los últimos 7 días, no
  // cualquier actividad agendada a futuro (diff negativo).
  return diff >= 0 && diff <= SIETE_DIAS_MS;
};

/**
 * useActividadKpis
 * Deriva 4 indicadores de cabecera a partir de la lista de actividades ya
 * cargada por useActividades() — sin pegarle a ningún endpoint nuevo.
 * Mismo enfoque client-side que useProspectoKpis/useClienteKpis (los
 * valores se muestran etiquetados "esta página" en el componente que los
 * consume).
 */
export const useActividadKpis = (actividades) => {
  return useMemo(() => {
    const hoy = actividades.filter(esHoy).length;
    const estaSemana = actividades.filter(esEstaSemana).length;
    const sinVendedor = actividades.filter((a) => !a.vendedor_id).length;
    const conResultado = actividades.filter((a) =>
      a.resultado?.trim(),
    ).length;

    return { hoy, estaSemana, sinVendedor, conResultado };
  }, [actividades]);
};

export default useActividadKpis;

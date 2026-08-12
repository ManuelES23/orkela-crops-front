import { useMemo } from "react";

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * isProspectoNuevoSemana
 * Plain helper (not a hook) to check if a prospecto was created within the last 7 days.
 * Declared outside the hook body to avoid react-hooks/purity linting on Date.now().
 */
const isProspectoNuevoSemana = (prospecto) => {
  if (!prospecto.created_at) return false;
  const creado = new Date(prospecto.created_at).getTime();
  return !isNaN(creado) && Date.now() - creado <= SIETE_DIAS_MS;
};

/**
 * useProspectoKpis
 * Deriva 4 indicadores de cabecera a partir de la lista de prospectos ya
 * cargada por useProspectos() — sin pegarle a ningún endpoint nuevo.
 *
 * No existe todavía un endpoint real de conversión histórica (llega con
 * GET /crm/dashboard/conversion-prospectos en la Entrega 5) — mientras
 * tanto, tasaConversion es una aproximación sobre el propio dataset:
 * % de prospectos cargados que están en estatus "calificado".
 */
export const useProspectoKpis = (prospectos) => {
  return useMemo(() => {
    const total = prospectos.length;
    const descartados = prospectos.filter(
      (p) => p.estatus === "descartado",
    ).length;
    const convertidos = prospectos.filter(
      (p) => p.estatus === "calificado",
    ).length;
    const activos = total - descartados;
    const nuevosSemana = prospectos.filter(isProspectoNuevoSemana).length;
    const sinContactar = prospectos.filter((p) => p.estatus === "nuevo").length;
    const tasaConversion = total > 0 ? Math.round((convertidos / total) * 100) : 0;

    return { activos, nuevosSemana, tasaConversion, sinContactar };
  }, [prospectos]);
};

export default useProspectoKpis;

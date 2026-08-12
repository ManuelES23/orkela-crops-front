import { useMemo } from "react";

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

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
    const nuevosSemana = prospectos.filter((p) => {
      if (!p.created_at) return false;
      const creado = new Date(p.created_at).getTime();
      return !isNaN(creado) && Date.now() - creado <= SIETE_DIAS_MS;
    }).length;
    const sinContactar = prospectos.filter((p) => p.estatus === "nuevo").length;
    const tasaConversion = total > 0 ? Math.round((convertidos / total) * 100) : 0;

    return { activos, nuevosSemana, tasaConversion, sinContactar };
  }, [prospectos]);
};

export default useProspectoKpis;

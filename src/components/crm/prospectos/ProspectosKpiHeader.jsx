import { Users, Sparkles, TrendingUp, UserX } from "lucide-react";
import { CrmKpiStrip } from "../comun/CrmKpiStrip";

/**
 * ProspectosKpiHeader
 * Wrapper delgado sobre CrmKpiStrip (generalizado en el spec de Clientes,
 * 2026-08-13): arma las 4 tarjetas del pipeline de prospectos y delega el
 * layout/colapso a la pieza compartida. Sin cambio de comportamiento
 * visible respecto a la versión anterior.
 */
export const ProspectosKpiHeader = ({ kpis }) => {
  const tarjetas = [
    { label: "Activos", valor: kpis.activos, icon: Users },
    { label: "Nuevos / semana", valor: kpis.nuevosSemana, icon: Sparkles },
    {
      label: "% Conversión",
      valor: `${kpis.tasaConversion}%`,
      icon: TrendingUp,
    },
    { label: "Sin contactar", valor: kpis.sinContactar, icon: UserX },
  ];

  return <CrmKpiStrip tarjetas={tarjetas} />;
};

export default ProspectosKpiHeader;

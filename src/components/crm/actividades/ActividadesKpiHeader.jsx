import { CalendarCheck, CalendarRange, UserX, CheckCircle2 } from "lucide-react";
import { CrmKpiStrip } from "../comun/CrmKpiStrip";

/**
 * ActividadesKpiHeader
 * Wrapper delgado sobre CrmKpiStrip: arma las 4 tarjetas del feed general
 * de actividades. Mismo patrón que ProspectosKpiHeader/ClientesKpiHeader.
 */
export const ActividadesKpiHeader = ({ kpis }) => {
  const tarjetas = [
    { label: "Hoy", valor: kpis.hoy, icon: CalendarCheck },
    { label: "Esta semana", valor: kpis.estaSemana, icon: CalendarRange },
    { label: "Sin vendedor", valor: kpis.sinVendedor, icon: UserX },
    { label: "Con resultado", valor: kpis.conResultado, icon: CheckCircle2 },
  ];

  return (
    <CrmKpiStrip
      tarjetas={tarjetas}
      iconGradientClassName='from-crm-actividades-start to-crm-actividades-end'
    />
  );
};

export default ActividadesKpiHeader;

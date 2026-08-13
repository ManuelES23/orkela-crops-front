import { UserCheck, Sparkles, PauseCircle, UserX } from "lucide-react";
import { CrmKpiStrip } from "../comun/CrmKpiStrip";

/**
 * ClientesKpiHeader
 * Wrapper delgado sobre CrmKpiStrip: arma las 4 tarjetas de la cartera de
 * clientes. Mismo patrón que ProspectosKpiHeader (Task 1).
 */
export const ClientesKpiHeader = ({ kpis }) => {
  const tarjetas = [
    { label: "Activos", valor: kpis.activos, icon: UserCheck },
    { label: "Nuevos este mes", valor: kpis.nuevosMes, icon: Sparkles },
    { label: "Suspendidos", valor: kpis.suspendidos, icon: PauseCircle },
    { label: "Sin vendedor", valor: kpis.sinVendedor, icon: UserX },
  ];

  return <CrmKpiStrip tarjetas={tarjetas} />;
};

export default ClientesKpiHeader;

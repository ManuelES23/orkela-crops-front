import { Sparkles, Globe, Users2, FileWarning } from "lucide-react";
import { CrmKpiStrip } from "../comun/CrmKpiStrip";

/**
 * EmpresasExternasKpiHeader
 * Wrapper delgado sobre CrmKpiStrip: arma las 4 tarjetas de la cartera de
 * empresas externas. Mismo patrón que ProspectosKpiHeader/ClientesKpiHeader.
 */
export const EmpresasExternasKpiHeader = ({ kpis }) => {
  const tarjetas = [
    { label: "Nuevas este mes", valor: kpis.nuevasMes, icon: Sparkles },
    { label: "Con sitio web", valor: kpis.conSitioWeb, icon: Globe },
    { label: "Con contactos", valor: kpis.conContactos, icon: Users2 },
    { label: "Sin RFC", valor: kpis.sinRfc, icon: FileWarning },
  ];

  return (
    <CrmKpiStrip
      tarjetas={tarjetas}
      iconGradientClassName='from-crm-externas-start to-crm-externas-end'
    />
  );
};

export default EmpresasExternasKpiHeader;

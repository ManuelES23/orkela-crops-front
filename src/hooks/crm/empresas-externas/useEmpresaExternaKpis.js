import { useMemo } from "react";

/**
 * esNuevaEsteMes
 * Plain helper (not a hook) — compara el mes/año calendario de created_at
 * contra "ahora". Declarado fuera del hook para evitar la violación de
 * react-hooks/purity que dispararía llamar a `new Date()` dentro del
 * factory de useMemo (mismo patrón que useClienteKpis.js).
 */
const esNuevaEsteMes = (empresa) => {
  if (!empresa.created_at) return false;
  const creada = new Date(empresa.created_at);
  if (isNaN(creada.getTime())) return false;
  const ahora = new Date();
  return (
    creada.getFullYear() === ahora.getFullYear() &&
    creada.getMonth() === ahora.getMonth()
  );
};

/**
 * useEmpresaExternaKpis
 * Deriva 4 indicadores de cabecera a partir de la lista de empresas
 * externas ya cargada por useEmpresasExternas() — sin pegarle a ningún
 * endpoint nuevo. Mismo enfoque client-side que useClienteKpis (los
 * valores se muestran etiquetados "esta página" en el componente que los
 * consume).
 */
export const useEmpresaExternaKpis = (empresas) => {
  return useMemo(() => {
    const nuevasMes = empresas.filter(esNuevaEsteMes).length;
    const conSitioWeb = empresas.filter((e) => !!e.sitio_web).length;
    const conContactos = empresas.filter(
      (e) => (e.contactos?.length ?? 0) > 0,
    ).length;
    const sinRfc = empresas.filter((e) => !e.rfc).length;

    return { nuevasMes, conSitioWeb, conContactos, sinRfc };
  }, [empresas]);
};

export default useEmpresaExternaKpis;

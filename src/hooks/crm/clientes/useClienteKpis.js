import { useMemo } from "react";

/**
 * isClienteNuevoEsteMes
 * Plain helper (not a hook) — compara el mes/año calendario de created_at
 * contra "ahora". Declarado fuera del hook para evitar la violación de
 * react-hooks/purity que dispararía llamar a `new Date()` dentro del
 * factory de useMemo (mismo patrón que useProspectoKpis.js).
 */
const isClienteNuevoEsteMes = (cliente) => {
  if (!cliente.created_at) return false;
  const creado = new Date(cliente.created_at);
  if (isNaN(creado.getTime())) return false;
  const ahora = new Date();
  return (
    creado.getFullYear() === ahora.getFullYear() &&
    creado.getMonth() === ahora.getMonth()
  );
};

/**
 * useClienteKpis
 * Deriva 4 indicadores de cabecera a partir de la lista de clientes ya
 * cargada por useClientes() — sin pegarle a ningún endpoint nuevo. Mismo
 * enfoque client-side que useProspectoKpis (los valores se muestran
 * etiquetados "esta página" en el componente que los consume).
 */
export const useClienteKpis = (clientes) => {
  return useMemo(() => {
    const activos = clientes.filter((c) => c.estatus === "activo").length;
    const nuevosMes = clientes.filter(isClienteNuevoEsteMes).length;
    const suspendidos = clientes.filter(
      (c) => c.estatus === "suspendido",
    ).length;
    const sinVendedor = clientes.filter((c) => !c.vendedor_id).length;

    return { activos, nuevosMes, suspendidos, sinVendedor };
  }, [clientes]);
};

export default useClienteKpis;

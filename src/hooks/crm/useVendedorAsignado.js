import { useEffect, useRef } from "react";
import { subscribeToPrivateChannel, leaveChannel } from "../../services/echo";
import { useCrmContext } from "./useCrmContext";

/**
 * useVendedorAsignado
 * Escucha el canal privado crm.{empresaId} para el evento 'vendedor.asignado'
 * (disparado al reasignar un vendedor a un prospecto o cliente) y ejecuta el
 * callback con el payload { entidad_type, entidad_id, vendedor_nombre,
 * asignado_por, timestamp } para que la vista pueda refrescarse en tiempo real.
 *
 * @param {(payload: object) => void} onAsignado - callback al recibir el evento.
 */
export const useVendedorAsignado = (onAsignado) => {
  const { enterpriseId } = useCrmContext();
  const callbackRef = useRef(onAsignado);

  // Mantener el callback actualizado sin re-suscribir el canal.
  useEffect(() => {
    callbackRef.current = onAsignado;
  }, [onAsignado]);

  useEffect(() => {
    if (!enterpriseId) return undefined;

    const channelName = `crm.${enterpriseId}`;
    const channel = subscribeToPrivateChannel(channelName);

    if (channel) {
      channel.listen(".vendedor.asignado", (event) => {
        if (callbackRef.current) callbackRef.current(event);
      });
    }

    return () => {
      leaveChannel(channelName);
    };
  }, [enterpriseId]);
};

export default useVendedorAsignado;

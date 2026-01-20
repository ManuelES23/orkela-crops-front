import { useState, useEffect } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { getEcho } from "../../services/echo";
import { useAuth } from "../../contexts/AuthContext";

/**
 * Indicador de conexión WebSocket
 * Muestra el estado de la conexión con Reverb
 */
const WebSocketIndicator = () => {
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState("disconnected"); // disconnected, connecting, connected, error

  useEffect(() => {
    if (!isAuthenticated) {
      setStatus("disconnected");
      return;
    }

    setStatus("connecting");

    const echo = getEcho();
    if (!echo) {
      setStatus("error");
      return;
    }

    const pusher = echo.connector.pusher;

    // Escuchar eventos de conexión
    pusher.connection.bind("connected", () => {
      console.log("🟢 WebSocket conectado");
      setStatus("connected");
    });

    pusher.connection.bind("disconnected", () => {
      console.log("🔴 WebSocket desconectado");
      setStatus("disconnected");
    });

    pusher.connection.bind("connecting", () => {
      console.log("🟡 WebSocket conectando...");
      setStatus("connecting");
    });

    pusher.connection.bind("error", (error) => {
      console.error("❌ WebSocket error:", error);
      setStatus("error");
    });

    // Verificar estado inicial
    if (pusher.connection.state === "connected") {
      setStatus("connected");
    }

    return () => {
      pusher.connection.unbind("connected");
      pusher.connection.unbind("disconnected");
      pusher.connection.unbind("connecting");
      pusher.connection.unbind("error");
    };
  }, [isAuthenticated]);

  const statusConfig = {
    connected: {
      color: "bg-green-500",
      icon: Wifi,
      text: "Conectado",
      pulse: false,
    },
    connecting: {
      color: "bg-yellow-500",
      icon: Wifi,
      text: "Conectando...",
      pulse: true,
    },
    disconnected: {
      color: "bg-gray-400",
      icon: WifiOff,
      text: "Desconectado",
      pulse: false,
    },
    error: {
      color: "bg-red-500",
      icon: WifiOff,
      text: "Error",
      pulse: false,
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className='fixed bottom-4 right-4 z-50'>
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-full shadow-lg ${config.color} text-white text-sm font-medium transition-all duration-300`}
        title={`WebSocket: ${config.text}`}
      >
        <span className={`relative flex h-3 w-3`}>
          {config.pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.color} opacity-75`}
            ></span>
          )}
          <span
            className={`relative inline-flex rounded-full h-3 w-3 ${config.color}`}
          ></span>
        </span>
        <Icon className='w-4 h-4' />
        <span className='hidden sm:inline'>{config.text}</span>
      </div>
    </div>
  );
};

export default WebSocketIndicator;

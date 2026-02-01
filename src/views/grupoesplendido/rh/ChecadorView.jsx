import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  QrCode,
  Keyboard,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  LogIn,
  LogOut,
  Building2,
  Loader2,
} from "lucide-react";
import { useTimeClock } from "../../../hooks/grupoesplendido/rh";

/**
 * Vista del Checador - Terminal/Kiosco de asistencia
 * Esta vista está diseñada para usarse en modo pantalla completa en una PC fija
 * con un lector de códigos QR conectado.
 */
export const ChecadorView = () => {
  const {
    loading,
    error,
    lastCheck,
    serverTime,
    todayChecks,
    checkByQR,
    checkByPIN,
    loadServerTime,
    clearLastCheck,
    clearError,
  } = useTimeClock();

  const [mode, setMode] = useState("qr"); // qr | pin
  const [pinData, setPinData] = useState({ employeeNumber: "", pin: "" });
  const [qrBuffer, setQrBuffer] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const qrInputRef = useRef(null);
  const pinInputRef = useRef(null);
  const qrTimeout = useRef(null);

  // Actualizar hora local cada segundo
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Focus en el input de QR cuando está en modo QR
  useEffect(() => {
    if (mode === "qr" && qrInputRef.current) {
      qrInputRef.current.focus();
    }
  }, [mode, lastCheck]);

  // Manejar entrada del lector QR (simula teclado)
  const handleQRInput = useCallback(
    (e) => {
      const char = e.key;

      // Limpiar timeout anterior
      if (qrTimeout.current) {
        clearTimeout(qrTimeout.current);
      }

      // Si es Enter, procesar el código
      if (char === "Enter" && qrBuffer.length > 0) {
        checkByQR(qrBuffer);
        setQrBuffer("");
        return;
      }

      // Solo caracteres alfanuméricos
      if (char.length === 1 && /[a-zA-Z0-9]/.test(char)) {
        setQrBuffer((prev) => prev + char.toUpperCase());

        // Auto-limpiar después de 500ms sin input (en caso de error)
        qrTimeout.current = setTimeout(() => {
          setQrBuffer("");
        }, 500);
      }
    },
    [qrBuffer, checkByQR],
  );

  // Event listener para capturar entrada del teclado (QR scanner)
  useEffect(() => {
    if (mode === "qr") {
      window.addEventListener("keydown", handleQRInput);
      return () => window.removeEventListener("keydown", handleQRInput);
    }
  }, [mode, handleQRInput]);

  // Manejar login con PIN
  const handlePINSubmit = async (e) => {
    e.preventDefault();
    if (pinData.employeeNumber && pinData.pin) {
      try {
        await checkByPIN(pinData.employeeNumber, pinData.pin);
        setPinData({ employeeNumber: "", pin: "" });
      } catch (err) {
        // Error manejado por el hook
      }
    }
  };

  // Formatear hora
  const formatTime = (date) => {
    return date.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  // Formatear fecha
  const formatDate = (date) => {
    return date.toLocaleDateString("es-MX", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col'>
      {/* Header con hora y fecha */}
      <div className='text-center py-8 text-white'>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className='text-7xl font-bold tracking-wide mb-2'
        >
          {formatTime(currentTime)}
        </motion.div>
        <div className='text-xl text-blue-200 capitalize'>
          {formatDate(currentTime)}
        </div>
      </div>

      {/* Área principal */}
      <div className='flex-1 flex items-center justify-center p-8'>
        <AnimatePresence mode='wait'>
          {/* Resultado de checada */}
          {lastCheck && (
            <motion.div
              key='result'
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: -20 }}
              className='bg-white/10 backdrop-blur-lg rounded-3xl p-12 text-center max-w-lg w-full'
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className={`w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center ${
                  lastCheck.success ? "bg-green-500" : "bg-red-500"
                }`}
              >
                {lastCheck.success ? (
                  <CheckCircle size={64} className='text-white' />
                ) : (
                  <XCircle size={64} className='text-white' />
                )}
              </motion.div>

              {lastCheck.employee && (
                <>
                  <h2 className='text-3xl font-bold text-white mb-2'>
                    {lastCheck.employee.firstName ||
                      lastCheck.employee.first_name}{" "}
                    {lastCheck.employee.lastName ||
                      lastCheck.employee.last_name}
                  </h2>
                  <p className='text-blue-200 text-lg mb-4'>
                    {lastCheck.employee.employeeNumber ||
                      lastCheck.employee.employee_number}
                  </p>
                </>
              )}

              <div
                className={`text-2xl font-semibold mb-4 ${
                  lastCheck.success ? "text-green-400" : "text-red-400"
                }`}
              >
                {lastCheck.message}
              </div>

              {lastCheck.time && (
                <div className='flex items-center justify-center gap-4 text-white/80'>
                  {lastCheck.type === "check_in" ? (
                    <LogIn size={24} className='text-green-400' />
                  ) : (
                    <LogOut size={24} className='text-orange-400' />
                  )}
                  <span className='text-xl'>
                    {lastCheck.type === "check_in" ? "Entrada" : "Salida"}:{" "}
                    {lastCheck.time}
                  </span>
                </div>
              )}

              {lastCheck.lateMinutes > 0 && (
                <div className='mt-4 text-yellow-400 flex items-center justify-center gap-2'>
                  <AlertCircle size={20} />
                  Retardo de {lastCheck.lateMinutes} minutos
                </div>
              )}
            </motion.div>
          )}

          {/* Loading */}
          {loading && !lastCheck && (
            <motion.div
              key='loading'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='text-center'
            >
              <Loader2
                size={80}
                className='text-blue-400 animate-spin mx-auto mb-4'
              />
              <p className='text-xl text-white'>Procesando...</p>
            </motion.div>
          )}

          {/* Error */}
          {error && !loading && !lastCheck && (
            <motion.div
              key='error'
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className='bg-red-500/20 backdrop-blur-lg rounded-3xl p-12 text-center max-w-lg'
            >
              <XCircle size={80} className='text-red-400 mx-auto mb-4' />
              <p className='text-2xl text-white font-semibold'>{error}</p>
              <button
                onClick={clearError}
                className='mt-6 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors'
              >
                Intentar de nuevo
              </button>
            </motion.div>
          )}

          {/* Interfaz principal */}
          {!lastCheck && !loading && !error && (
            <motion.div
              key='main'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className='max-w-lg w-full'
            >
              {/* Selector de modo */}
              <div className='flex bg-white/10 backdrop-blur rounded-2xl p-2 mb-8'>
                <button
                  onClick={() => setMode("qr")}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl transition-all ${
                    mode === "qr"
                      ? "bg-blue-500 text-white"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <QrCode size={24} />
                  <span className='text-lg font-medium'>Código QR</span>
                </button>
                <button
                  onClick={() => setMode("pin")}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl transition-all ${
                    mode === "pin"
                      ? "bg-blue-500 text-white"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Keyboard size={24} />
                  <span className='text-lg font-medium'>PIN</span>
                </button>
              </div>

              {/* Contenido según modo */}
              {mode === "qr" ? (
                <div className='bg-white/10 backdrop-blur-lg rounded-3xl p-12 text-center'>
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <QrCode size={120} className='text-blue-400 mx-auto mb-6' />
                  </motion.div>
                  <h2 className='text-2xl font-bold text-white mb-2'>
                    Escanea tu código QR
                  </h2>
                  <p className='text-blue-200'>
                    Acerca tu credencial al lector para registrar tu asistencia
                  </p>

                  {/* Input invisible para capturar QR */}
                  <input
                    ref={qrInputRef}
                    type='text'
                    value={qrBuffer}
                    onChange={() => {}}
                    className='opacity-0 absolute -z-10'
                    autoFocus
                  />

                  {qrBuffer && (
                    <div className='mt-4 text-blue-300 text-sm'>
                      Leyendo: {qrBuffer}
                    </div>
                  )}
                </div>
              ) : (
                <div className='bg-white/10 backdrop-blur-lg rounded-3xl p-8'>
                  <div className='text-center mb-6'>
                    <User size={60} className='text-blue-400 mx-auto mb-4' />
                    <h2 className='text-2xl font-bold text-white'>
                      Ingresa con tu PIN
                    </h2>
                  </div>

                  <form onSubmit={handlePINSubmit} className='space-y-4'>
                    <div>
                      <label className='block text-sm text-blue-200 mb-2'>
                        Número de empleado
                      </label>
                      <input
                        ref={pinInputRef}
                        type='text'
                        value={pinData.employeeNumber}
                        onChange={(e) =>
                          setPinData({
                            ...pinData,
                            employeeNumber: e.target.value,
                          })
                        }
                        className='w-full px-4 py-4 bg-white/20 border border-white/20 rounded-xl text-white text-xl text-center placeholder-white/40 focus:outline-none focus:border-blue-400'
                        placeholder='Ej: EMP001'
                        autoFocus
                      />
                    </div>

                    <div>
                      <label className='block text-sm text-blue-200 mb-2'>
                        PIN
                      </label>
                      <input
                        type='password'
                        value={pinData.pin}
                        onChange={(e) =>
                          setPinData({ ...pinData, pin: e.target.value })
                        }
                        maxLength={6}
                        className='w-full px-4 py-4 bg-white/20 border border-white/20 rounded-xl text-white text-3xl text-center tracking-[0.5em] placeholder-white/40 focus:outline-none focus:border-blue-400'
                        placeholder='••••••'
                      />
                    </div>

                    <button
                      type='submit'
                      disabled={!pinData.employeeNumber || !pinData.pin}
                      className='w-full py-4 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white font-semibold text-lg rounded-xl transition-colors'
                    >
                      Registrar
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer con últimos registros */}
      <div className='bg-black/30 backdrop-blur-sm py-4 px-8'>
        <div className='flex items-center justify-between max-w-6xl mx-auto'>
          <div className='text-white/60 text-sm'>
            <Building2 size={16} className='inline mr-2' />
            Grupo Espléndido - Sistema de Asistencia
          </div>

          {todayChecks.length > 0 && (
            <div className='flex items-center gap-4 text-white/60 text-sm'>
              <span>Últimos registros:</span>
              {todayChecks.slice(0, 3).map((check, i) => (
                <span key={i} className='bg-white/10 px-3 py-1 rounded-full'>
                  {check.employeeName || check.employee_name} -{" "}
                  {check.time || check.check_in || check.check_out}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChecadorView;

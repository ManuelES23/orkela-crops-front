import { useState, useEffect } from "react";
import { Download } from "lucide-react";

/**
 * Botón de instalación PWA.
 * El evento `beforeinstallprompt` se captura en index.html antes de que React
 * cargue (window.__pwaInstallPrompt). Este componente lo lee al montar y también
 * escucha el evento custom `pwa-install-available` por si llega después.
 *
 * En iOS/Safari no hay prompt nativo; se muestra tooltip con instrucciones.
 */
export default function PWAInstallButton() {
  const [prompt, setPrompt] = useState(() => window.__pwaInstallPrompt ?? null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSTip, setShowIOSTip] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Detectar iOS (Safari no soporta beforeinstallprompt)
    const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(ios);

    // Ya instalada como PWA standalone
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }

    // Si el evento llegó antes de que React montara, ya lo tenemos en window
    if (window.__pwaInstallPrompt) {
      setPrompt(window.__pwaInstallPrompt);
    }

    // Si llega después (poco frecuente pero posible)
    const onAvailable = () => setPrompt(window.__pwaInstallPrompt);
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };

    window.addEventListener("pwa-install-available", onAvailable);
    window.addEventListener("pwa-installed", onInstalled);

    return () => {
      window.removeEventListener("pwa-install-available", onAvailable);
      window.removeEventListener("pwa-installed", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    window.__pwaInstallPrompt = null;
    setPrompt(null);
  };

  // Ya instalada
  if (installed) return null;

  // Android / Chrome / Edge: botón nativo
  if (prompt) {
    return (
      <button
        onClick={handleInstall}
        className='flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors'
        title='Instalar SENTINEL como aplicación'
      >
        <Download className='w-3.5 h-3.5 shrink-0' />
        <span className='hidden sm:inline'>Instalar app</span>
      </button>
    );
  }

  // iOS / Safari: botón con tooltip de instrucciones
  if (isIOS && !installed) {
    return (
      <div className='relative'>
        <button
          onClick={() => setShowIOSTip((v) => !v)}
          className='flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors'
          title='Cómo instalar SENTINEL'
        >
          <Download className='w-3.5 h-3.5 shrink-0' />
          <span className='hidden sm:inline'>Instalar app</span>
        </button>

        {showIOSTip && (
          <div className='absolute right-0 top-10 z-50 w-64 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 leading-relaxed'>
            <p className='font-semibold mb-1'>Instalar en iOS:</p>
            <ol className='list-decimal list-inside space-y-1'>
              <li>
                Toca el botón <strong>Compartir</strong> (⬆) en Safari
              </li>
              <li>
                Selecciona <strong>"Agregar a pantalla de inicio"</strong>
              </li>
              <li>
                Confirma tocando <strong>Agregar</strong>
              </li>
            </ol>
          </div>
        )}
      </div>
    );
  }

  return null;
}

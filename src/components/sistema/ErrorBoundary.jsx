import React, { useState } from "react";
import { Link, useRouteError } from "react-router-dom";
import {
  Copy,
  Check,
  Bug,
  RefreshCw,
  Home,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

/**
 * Componente para mostrar detalles del error con opción de copiar
 */
function ErrorDetails({ error, errorInfo }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const getErrorText = () => {
    const timestamp = new Date().toISOString();
    const userAgent = navigator.userAgent;
    const url = window.location.href;

    let errorText = `=== SENTINEL 3.0 - Reporte de Error ===
Fecha: ${timestamp}
URL: ${url}
Navegador: ${userAgent}

`;

    if (error) {
      errorText += `--- Error ---
Mensaje: ${error.message || error.statusText || String(error)}
`;
      if (error.status) {
        errorText += `Estado HTTP: ${error.status}\n`;
      }
      if (error.stack) {
        errorText += `\nStack Trace:\n${error.stack}\n`;
      }
    }

    if (errorInfo?.componentStack) {
      errorText += `\n--- Component Stack ---\n${errorInfo.componentStack}\n`;
    }

    return errorText;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getErrorText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback para navegadores sin soporte de clipboard
      const textArea = document.createElement("textarea");
      textArea.value = getErrorText();
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const errorMessage =
    error?.message || error?.statusText || String(error || "Error desconocido");
  const errorStack = error?.stack || "";

  return (
    <div className='mt-6 w-full'>
      <button
        onClick={() => setExpanded(!expanded)}
        className='w-full flex items-center justify-between px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors'
      >
        <span className='flex items-center gap-2'>
          <Bug className='w-4 h-4' />
          Detalles técnicos del error
        </span>
        {expanded ? (
          <ChevronUp className='w-4 h-4' />
        ) : (
          <ChevronDown className='w-4 h-4' />
        )}
      </button>

      {expanded && (
        <div className='mt-3 space-y-3'>
          {/* Error Message */}
          <div className='bg-red-50 border border-red-200 dark:border-gray-700 rounded-lg p-4'>
            <p className='text-sm font-medium text-red-800 mb-1'>
              Mensaje de error:
            </p>
            <p className='text-sm text-red-700 font-mono break-all'>
              {errorMessage}
            </p>
          </div>

          {/* Stack Trace */}
          {errorStack && (
            <div className='bg-gray-900 rounded-lg p-4 max-h-64 overflow-auto'>
              <p className='text-xs font-medium text-gray-400 mb-2'>
                Stack Trace:
              </p>
              <pre className='text-xs text-green-400 font-mono whitespace-pre-wrap break-all'>
                {errorStack}
              </pre>
            </div>
          )}

          {/* Component Stack */}
          {errorInfo?.componentStack && (
            <div className='bg-gray-800 rounded-lg p-4 max-h-48 overflow-auto'>
              <p className='text-xs font-medium text-gray-400 mb-2'>
                Component Stack:
              </p>
              <pre className='text-xs text-blue-400 font-mono whitespace-pre-wrap break-all'>
                {errorInfo.componentStack}
              </pre>
            </div>
          )}

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              copied
                ? "bg-green-600 text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className='w-4 h-4' />
                ¡Copiado al portapapeles!
              </>
            ) : (
              <>
                <Copy className='w-4 h-4' />
                Copiar error para soporte técnico
              </>
            )}
          </button>

          <p className='text-xs text-gray-500 dark:text-gray-400 text-center'>
            Copia este error y envíalo al equipo de desarrollo para ayudarnos a
            solucionar el problema.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Error Boundary para errores de ruta (React Router)
 */
export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-2xl w-full space-y-6 text-center'>
        <div>
          <div className='mx-auto h-20 w-20 bg-red-100 rounded-full flex items-center justify-center'>
            <span className='text-3xl'>❌</span>
          </div>
          <h2 className='mt-6 text-3xl font-extrabold text-gray-900 dark:text-white'>
            Oops! Algo salió mal
          </h2>
          <p className='mt-2 text-sm text-gray-600 dark:text-gray-400'>
            {error?.status === 404
              ? "La página que buscas no existe"
              : "Ocurrió un error inesperado en la aplicación"}
          </p>
        </div>

        <div className='flex gap-3 justify-center'>
          <button
            onClick={() => window.location.reload()}
            className='flex items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            <RefreshCw className='w-4 h-4' />
            Recargar página
          </button>

          <Link
            to='/inicio'
            className='flex items-center gap-2 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            <Home className='w-4 h-4' />
            Ir al Inicio
          </Link>
        </div>

        <ErrorDetails error={error} />
      </div>
    </div>
  );
}

/**
 * Error Boundary de clase para capturar errores durante el renderizado
 * Envuelve componentes para capturar errores que no son de ruta
 */
export class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log del error en consola
    console.error("GlobalErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
          <div className='max-w-2xl w-full space-y-6 text-center'>
            <div>
              <div className='mx-auto h-20 w-20 bg-red-100 rounded-full flex items-center justify-center'>
                <span className='text-3xl'>💥</span>
              </div>
              <h2 className='mt-6 text-3xl font-extrabold text-gray-900 dark:text-white'>
                Error en la aplicación
              </h2>
              <p className='mt-2 text-sm text-gray-600 dark:text-gray-400'>
                Se produjo un error inesperado. Por favor, copia los detalles
                del error y contáctanos para ayudarte a resolverlo.
              </p>
            </div>

            <div className='flex gap-3 justify-center'>
              <button
                onClick={() => window.location.reload()}
                className='flex items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              >
                <RefreshCw className='w-4 h-4' />
                Recargar página
              </button>

              <button
                onClick={this.handleReset}
                className='flex items-center gap-2 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              >
                Intentar de nuevo
              </button>
            </div>

            <ErrorDetails
              error={this.state.error}
              errorInfo={this.state.errorInfo}
            />
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function NotFound() {
  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8 text-center'>
        <div>
          <div className='mx-auto h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center'>
            <span className='text-3xl'>🔍</span>
          </div>
          <h2 className='mt-6 text-3xl font-extrabold text-gray-900 dark:text-white'>
            404 - Página no encontrada
          </h2>
          <p className='mt-2 text-sm text-gray-600 dark:text-gray-400'>
            La página que buscas no existe o fue movida
          </p>
        </div>

        <div className='space-y-4'>
          <Link
            to='/inicio'
            className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Volver al Inicio
          </Link>

          <Link
            to='/'
            className='w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Ir al Login
          </Link>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { Mail, Lock, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { ThemeToggle } from "../../components/sistema";
import { brand } from "../../brand.config";

/**
 * Página de Login
 * Diseño profesional con validación y animaciones
 */
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, loading: authLoading, user } = useAuth();
  const alert = useAlert();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated && !authLoading && user) {
      // Si es admin, ir al dashboard de admin
      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        // Si es usuario normal, ir a seleccionar empresa
        const from = location.state?.from?.pathname || "/select-enterprise";
        navigate(from, { replace: true });
      }
    }
  }, [isAuthenticated, authLoading, user, navigate, location]);

  // Validar formulario
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "El correo electrónico es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Formato de correo inválido";
    }

    if (!formData.password) {
      newErrors.password = "La contraseña es requerida";
    } else if (formData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Manejar envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await login(formData.email, formData.password);
      alert.success("¡Bienvenido!");
      // La redirección se maneja en el useEffect
    } catch (error) {
      console.error("Login error:", error);
      alert.error(error.message || "Credenciales inválidas");
    } finally {
      setLoading(false);
    }
  };

  // Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo cuando el usuario escribe
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Manejar Enter en los inputs
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  if (authLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800'>
        <Loader2 className='w-12 h-12 text-blue-600 animate-spin' />
      </div>
    );
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4'>
      {/* Theme Toggle */}
      <div className='absolute top-4 right-4 z-20'>
        <ThemeToggle />
      </div>

      {/* Decoración de fondo */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div className='absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob' />
        <div className='absolute top-0 left-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000' />
        <div className='absolute bottom-0 right-1/2 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000' />
      </div>

      {/* Contenedor principal */}
      <div className='relative w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500'>
        {/* Card de Login */}
        <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden'>
          {/* Header */}
          <div className='bg-linear-to-r from-blue-600 to-indigo-600 px-8 py-10 text-white relative overflow-hidden'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-white dark:bg-gray-800 rounded-full -translate-y-16 translate-x-16 opacity-10' />
            <div className='absolute bottom-0 left-0 w-24 h-24 bg-white dark:bg-gray-800 rounded-full translate-y-12 -translate-x-12 opacity-10' />

            <div className='relative z-10 flex flex-col items-center'>
              <div className='w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4 border border-white/30 overflow-visible animate-in zoom-in duration-300 delay-200'>
                <img
                  src={brand.logoUrl}
                  alt={`Logo ${brand.name}`}
                  className='w-40 h-40 object-contain'
                  style={{ transform: "scale(2)" }}
                />
              </div>
              <h1 className='text-3xl font-bold mb-2'>{brand.shortName}</h1>
              <p className='text-blue-100 text-center'>
                {brand.tagline}
              </p>
            </div>
          </div>

          {/* Formulario */}
          <div className='px-8 py-8'>
            <form onSubmit={handleSubmit} className='space-y-6'>
              {/* Email */}
              <div>
                <label
                  htmlFor='email'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Correo Electrónico
                </label>
                <div className='relative'>
                  <Mail className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                  <input
                    type='email'
                    id='email'
                    name='email'
                    value={formData.email}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all bg-white dark:bg-gray-700 dark:text-white ${
                      errors.email
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
                    }`}
                    placeholder='tu@email.com'
                    autoComplete='email'
                  />
                </div>
                {errors.email && (
                  <p className='mt-1 text-sm text-red-600 animate-in fade-in slide-in-from-top-2 duration-200'>
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor='password'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Contraseña
                </label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                  <input
                    type={showPassword ? "text" : "password"}
                    id='password'
                    name='password'
                    value={formData.password}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all bg-white dark:bg-gray-700 dark:text-white ${
                      errors.password
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
                    }`}
                    placeholder='••••••••'
                    autoComplete='current-password'
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors'
                  >
                    {showPassword ? (
                      <EyeOff className='w-5 h-5' />
                    ) : (
                      <Eye className='w-5 h-5' />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className='mt-1 text-sm text-red-600 animate-in fade-in slide-in-from-top-2 duration-200'>
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Recordar / Olvidé contraseña */}
              <div className='flex items-center justify-between text-sm'>
                <label className='flex items-center'>
                  <input
                    type='checkbox'
                    className='w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500'
                  />
                  <span className='ml-2 text-gray-600 dark:text-gray-400'>
                    Recordarme
                  </span>
                </label>
                <button
                  type='button'
                  className='text-blue-600 hover:text-blue-700 font-medium transition-colors'
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {/* Botón de Login */}
              <button
                type='submit'
                disabled={loading}
                className='w-full bg-linear-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2'
              >
                {loading ? (
                  <>
                    <Loader2 className='w-5 h-5 animate-spin' />
                    Iniciando sesión...
                  </>
                ) : (
                  <>
                    <LogIn className='w-5 h-5' />
                    Iniciar Sesión
                  </>
                )}
              </button>
            </form>

            {/* Footer del formulario */}
            <div className='mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center'>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                ¿No tienes una cuenta?{" "}
                <button
                  type='button'
                  className='text-blue-600 hover:text-blue-700 font-semibold transition-colors'
                >
                  Contacta al administrador
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Versión */}
        <div className='text-center mt-6'>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            Versión 3.0.0
          </p>
        </div>
      </div>

      {/* Estilos adicionales para las animaciones */}
      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Login;

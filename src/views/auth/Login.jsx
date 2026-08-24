import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { useAlert } from "../../contexts/AlertContext";
import { Mail, Lock, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { ThemeToggle } from "../../components/sistema";
import { brand } from "../../brand.config";

/**
 * Página de Login — split-screen orgánico-editorial.
 * Panel izquierdo: identidad de marca sobre degradado con formas orgánicas
 * flotantes. Panel derecho: formulario. En mobile el panel izquierdo colapsa
 * a una franja compacta.
 */

const formStagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const formItem = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, loading: authLoading, user } = useAuth();
  const alert = useAlert();
  const prefersReducedMotion = useReducedMotion();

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
      <div className='min-h-screen flex items-center justify-center bg-brand-50 dark:bg-gray-900'>
        <Loader2 className='w-12 h-12 text-brand-600 animate-spin' />
      </div>
    );
  }

  // Amplitud del flotado de las formas orgánicas — nulo si el usuario pide
  // menos movimiento.
  const blobFloat = prefersReducedMotion
    ? {}
    : {
        animate: { x: [0, 18, -10, 0], y: [0, -14, 10, 0] },
        transition: { duration: 16, repeat: Infinity, ease: "easeInOut" },
      };
  const blobFloatSlow = prefersReducedMotion
    ? {}
    : {
        animate: { x: [0, -14, 12, 0], y: [0, 12, -10, 0] },
        transition: { duration: 20, repeat: Infinity, ease: "easeInOut" },
      };

  return (
    <div className='min-h-screen grid grid-cols-1 lg:grid-cols-[42%_1fr] bg-white dark:bg-gray-900 font-sans'>
      {/* Panel de marca — hero inmersivo en mobile (el formulario se superpone como una hoja), split completo en desktop */}
      <div className='relative overflow-hidden bg-linear-to-br from-brand-700 via-brand-800 to-brand-900 flex flex-col items-center justify-center px-8 pt-14 pb-20 sm:pt-16 sm:pb-24 lg:py-16 rounded-b-[1.625rem] lg:rounded-none shadow-xl lg:shadow-none'>
        <motion.div
          {...blobFloat}
          className='absolute -top-14 -left-14 w-56 h-56 lg:w-72 lg:h-72 opacity-30'
          style={{
            background: "var(--color-brand-600)",
            borderRadius: "42% 58% 65% 35% / 45% 40% 60% 55%",
          }}
        />
        <motion.div
          {...blobFloatSlow}
          className='absolute -bottom-12 -right-8 w-40 h-40 lg:w-56 lg:h-56 opacity-20'
          style={{
            background: "var(--color-brand-400)",
            borderRadius: "58% 42% 35% 65% / 55% 60% 40% 45%",
          }}
        />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className='relative z-10 flex flex-col items-center text-center max-w-xs'
        >
          <img
            src={brand.logoLightUrl}
            alt={brand.name}
            className='w-28 sm:w-32 lg:w-44 object-contain mb-5 lg:mb-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.15)] lg:drop-shadow-none'
          />

          {/* Frase del sistema — titular editorial en mobile, línea discreta en desktop */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15, ease: "easeOut" }}
            className='lg:hidden font-display italic text-white/95 text-[16px] leading-snug'
          >
            {brand.tagline}
          </motion.p>
          <p className='hidden lg:block text-white/80 text-[15px] leading-relaxed'>
            {brand.tagline}
          </p>
        </motion.div>
      </div>

      {/* Panel del formulario — hoja que se superpone al hero en mobile */}
      <div className='relative -mt-14 lg:mt-0 z-10 flex items-center justify-center bg-white dark:bg-gray-900 rounded-t-[1.625rem] lg:rounded-none px-6 pt-9 pb-10 sm:px-10 lg:px-16 shadow-[0_-8px_20px_-12px_rgba(0,0,0,0.2)] lg:shadow-none'>
        <div className='absolute top-5 right-5 lg:top-4 lg:right-4 z-20'>
          <ThemeToggle className='bg-gray-100 dark:bg-gray-800 lg:bg-transparent lg:dark:bg-transparent' />
        </div>
        <motion.div
          variants={formStagger}
          initial='hidden'
          animate='visible'
          className='w-full max-w-sm'
        >
          <motion.p
            variants={formItem}
            className='font-display text-[26px] font-medium text-gray-900 dark:text-white mb-1'
          >
            Bienvenido de nuevo
          </motion.p>
          <motion.p
            variants={formItem}
            className='text-sm text-gray-500 dark:text-gray-400 mb-8'
          >
            Ingresa tus datos para continuar
          </motion.p>

          <form onSubmit={handleSubmit} className='space-y-5'>
            {/* Email */}
            <motion.div variants={formItem}>
              <label
                htmlFor='email'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Correo electrónico
              </label>
              <div className='relative'>
                <Mail className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <motion.input
                  whileFocus={prefersReducedMotion ? {} : { scale: 1.01 }}
                  type='email'
                  id='email'
                  name='email'
                  value={formData.email}
                  onChange={handleChange}
                  onKeyPress={handleKeyPress}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all bg-white dark:bg-gray-800 dark:text-white ${
                    errors.email
                      ? "border-red-300 focus:ring-red-500"
                      : "border-gray-300 dark:border-gray-600 focus:ring-brand-500"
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
            </motion.div>

            {/* Password */}
            <motion.div variants={formItem}>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
              >
                Contraseña
              </label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <motion.input
                  whileFocus={prefersReducedMotion ? {} : { scale: 1.01 }}
                  type={showPassword ? "text" : "password"}
                  id='password'
                  name='password'
                  value={formData.password}
                  onChange={handleChange}
                  onKeyPress={handleKeyPress}
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all bg-white dark:bg-gray-800 dark:text-white ${
                    errors.password
                      ? "border-red-300 focus:ring-red-500"
                      : "border-gray-300 dark:border-gray-600 focus:ring-brand-500"
                  }`}
                  placeholder='••••••••'
                  autoComplete='current-password'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors'
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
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
            </motion.div>

            {/* Recordar / Olvidé contraseña */}
            <motion.div
              variants={formItem}
              className='flex items-center justify-between text-sm'
            >
              <label className='flex items-center'>
                <input
                  type='checkbox'
                  className='w-4 h-4 text-brand-600 border-gray-300 dark:border-gray-600 rounded focus:ring-brand-500'
                />
                <span className='ml-2 text-gray-600 dark:text-gray-400'>
                  Recordarme
                </span>
              </label>
              <button
                type='button'
                className='text-brand-600 hover:text-brand-700 font-medium transition-colors'
              >
                ¿Olvidaste tu contraseña?
              </button>
            </motion.div>

            {/* Botón de Login */}
            <motion.button
              variants={formItem}
              whileTap={prefersReducedMotion ? {} : { scale: 0.97 }}
              type='submit'
              disabled={loading}
              className='w-full bg-linear-to-r from-brand-600 to-brand-800 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
            >
              {loading ? (
                <>
                  <Loader2 className='w-5 h-5 animate-spin' />
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <LogIn className='w-5 h-5' />
                  Iniciar sesión
                </>
              )}
            </motion.button>
          </form>

          {/* Footer del formulario */}
          <motion.div
            variants={formItem}
            className='mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center'
          >
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              ¿No tienes una cuenta?{" "}
              <button
                type='button'
                className='text-brand-600 hover:text-brand-700 font-semibold transition-colors'
              >
                Contacta al administrador
              </button>
            </p>
            <p className='text-xs text-gray-400 dark:text-gray-500 mt-4'>
              Versión 3.0.0
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;

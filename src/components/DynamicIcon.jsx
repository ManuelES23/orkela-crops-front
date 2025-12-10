/**
 * Componente para renderizar iconos de Lucide React dinámicamente
 */
import * as LucideIcons from "lucide-react";

export const DynamicIcon = ({ name, className = "w-6 h-6", ...props }) => {
  // Si no se proporciona nombre o el icono no existe, usar un icono por defecto
  const IconComponent = LucideIcons[name] || LucideIcons.Package;

  return <IconComponent className={className} {...props} />;
};

/**
 * Lista de iconos comunes para aplicaciones
 * Útil para mostrar sugerencias al usuario
 */
export const commonAppIcons = [
  { name: "Package", label: "Paquete/Módulo" },
  { name: "ShoppingCart", label: "Ventas/Comercio" },
  { name: "Users", label: "Usuarios/RRHH" },
  { name: "BarChart", label: "Reportes/Analytics" },
  { name: "Calculator", label: "Finanzas/Contabilidad" },
  { name: "FileText", label: "Documentos" },
  { name: "Truck", label: "Logística/Transporte" },
  { name: "Factory", label: "Producción/Manufactura" },
  { name: "Warehouse", label: "Inventario/Almacén" },
  { name: "ClipboardList", label: "Tareas/Proyectos" },
  { name: "Calendar", label: "Calendario/Eventos" },
  { name: "Settings", label: "Configuración" },
  { name: "Database", label: "Base de Datos" },
  { name: "Mail", label: "Correo/Mensajería" },
  { name: "Phone", label: "Teléfono/Contacto" },
  { name: "MapPin", label: "Ubicación/Mapa" },
  { name: "Briefcase", label: "Negocios" },
  { name: "TrendingUp", label: "Crecimiento/Ventas" },
  { name: "DollarSign", label: "Dinero/Precios" },
  { name: "CreditCard", label: "Pagos/Facturación" },
  { name: "BookOpen", label: "Educación/Cursos" },
  { name: "Scissors", label: "Servicios/Salon" },
  { name: "Coffee", label: "Cafetería/Restaurante" },
  { name: "Home", label: "Inicio/Dashboard" },
  { name: "Shield", label: "Seguridad" },
  { name: "Bell", label: "Notificaciones" },
  { name: "Heart", label: "Salud/Bienestar" },
  { name: "Leaf", label: "Agricultura/Ecología" },
  { name: "Wrench", label: "Herramientas/Mantenimiento" },
  { name: "Zap", label: "Energía/Velocidad" },
];

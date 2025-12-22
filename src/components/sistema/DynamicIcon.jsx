/**
 * Componente para renderizar iconos de múltiples librerías dinámicamente
 * Soporta: Lucide React, Font Awesome (FA), Material Design (MD), etc.
 */
import * as LucideIcons from "lucide-react";
import * as FontAwesome from "react-icons/fa";
import * as MaterialDesign from "react-icons/md";
import * as Heroicons from "react-icons/hi2";
import * as Ionicons from "react-icons/io5";

export const DynamicIcon = ({ name, className = "w-6 h-6", ...props }) => {
  // Intentar buscar el icono en múltiples librerías
  let IconComponent = null;

  // 1. Primero intentar con Lucide (librería principal)
  IconComponent = LucideIcons[name];

  // 2. Luego intentar con Font Awesome (prefijo Fa)
  if (!IconComponent && name.startsWith("Fa")) {
    IconComponent = FontAwesome[name];
  }

  // 3. Luego Material Design (prefijo Md)
  if (!IconComponent && name.startsWith("Md")) {
    IconComponent = MaterialDesign[name];
  }

  // 4. Luego Heroicons (prefijo Hi)
  if (!IconComponent && name.startsWith("Hi")) {
    IconComponent = Heroicons[name];
  }

  // 5. Luego Ionicons (prefijo Io)
  if (!IconComponent && name.startsWith("Io")) {
    IconComponent = Ionicons[name];
  }

  // Si no se encuentra en ninguna librería, usar icono por defecto
  if (!IconComponent) {
    IconComponent = LucideIcons.Package;
  }

  return <IconComponent className={className} {...props} />;
};

/**
 * Lista de iconos comunes para aplicaciones
 * Organizados por categorías para facilitar la selección
 */
export const commonAppIcons = [
  // === NEGOCIOS Y FINANZAS ===
  { name: "Briefcase", label: "Negocios/Empresa", category: "business" },
  { name: "TrendingUp", label: "Crecimiento", category: "business" },
  { name: "TrendingDown", label: "Decrecimiento", category: "business" },
  { name: "DollarSign", label: "Dinero", category: "business" },
  { name: "Euro", label: "Euro", category: "business" },
  { name: "Coins", label: "Monedas", category: "business" },
  { name: "CreditCard", label: "Tarjeta de Crédito", category: "business" },
  { name: "Wallet", label: "Billetera", category: "business" },
  { name: "Banknote", label: "Billete", category: "business" },
  { name: "Receipt", label: "Recibo", category: "business" },
  { name: "Calculator", label: "Calculadora", category: "business" },
  { name: "PiggyBank", label: "Alcancía", category: "business" },
  { name: "ChartBar", label: "Gráfico de Barras", category: "business" },
  { name: "ChartLine", label: "Gráfico de Líneas", category: "business" },
  { name: "ChartPie", label: "Gráfico Circular", category: "business" },
  { name: "BarChart", label: "Analytics", category: "business" },
  { name: "BarChart2", label: "Estadísticas", category: "business" },
  { name: "BarChart3", label: "Reportes", category: "business" },
  { name: "LineChart", label: "Tendencias", category: "business" },
  { name: "PieChart", label: "Distribución", category: "business" },

  // === COMERCIO Y VENTAS ===
  { name: "ShoppingCart", label: "Carrito de Compras", category: "commerce" },
  { name: "ShoppingBag", label: "Bolsa de Compras", category: "commerce" },
  { name: "Store", label: "Tienda", category: "commerce" },
  { name: "Storefront", label: "Fachada de Tienda", category: "commerce" },
  { name: "Tag", label: "Etiqueta", category: "commerce" },
  { name: "Tags", label: "Etiquetas", category: "commerce" },
  { name: "Ticket", label: "Ticket", category: "commerce" },
  { name: "BadgePercent", label: "Descuento", category: "commerce" },
  { name: "Gift", label: "Regalo", category: "commerce" },
  { name: "Percent", label: "Porcentaje", category: "commerce" },

  // === INVENTARIO Y LOGÍSTICA ===
  { name: "Package", label: "Paquete", category: "logistics" },
  { name: "Package2", label: "Caja", category: "logistics" },
  { name: "PackageOpen", label: "Paquete Abierto", category: "logistics" },
  { name: "PackageCheck", label: "Paquete Verificado", category: "logistics" },
  { name: "PackageX", label: "Paquete Cancelado", category: "logistics" },
  { name: "Warehouse", label: "Almacén", category: "logistics" },
  { name: "Boxes", label: "Cajas", category: "logistics" },
  { name: "Container", label: "Contenedor", category: "logistics" },
  { name: "Truck", label: "Camión", category: "logistics" },
  { name: "Ship", label: "Barco", category: "logistics" },
  { name: "Plane", label: "Avión", category: "logistics" },
  { name: "Archive", label: "Archivo", category: "logistics" },
  { name: "ArchiveRestore", label: "Restaurar", category: "logistics" },
  { name: "Inbox", label: "Bandeja de Entrada", category: "logistics" },

  // === AGRICULTURA ===
  // Plantas y cultivos (Lucide + Font Awesome)
  { name: "Sprout", label: "Brote/Siembra", category: "agriculture" },
  { name: "Leaf", label: "Hoja/Planta", category: "agriculture" },
  { name: "TreePine", label: "Árbol de Pino", category: "agriculture" },
  {
    name: "TreeDeciduous",
    label: "Árbol Caducifolio",
    category: "agriculture",
  },
  { name: "Trees", label: "Árboles/Bosque", category: "agriculture" },
  { name: "Flower", label: "Flor", category: "agriculture" },
  { name: "Flower2", label: "Jardín/Flores", category: "agriculture" },
  { name: "Apple", label: "Manzana/Fruta", category: "agriculture" },
  { name: "Wheat", label: "Trigo/Cereal", category: "agriculture" },
  { name: "Carrot", label: "Zanahoria/Verdura", category: "agriculture" },
  { name: "Cherry", label: "Cereza", category: "agriculture" },
  { name: "Grape", label: "Uva", category: "agriculture" },
  { name: "Citrus", label: "Cítrico", category: "agriculture" },
  { name: "Banana", label: "Plátano", category: "agriculture" },
  { name: "Berry", label: "Baya", category: "agriculture" },
  { name: "FaSeedling", label: "Plántula", category: "agriculture" },
  { name: "FaLeaf", label: "Hoja Verde", category: "agriculture" },
  { name: "FaTree", label: "Árbol", category: "agriculture" },
  { name: "FaCannabis", label: "Cannabis/Hemp", category: "agriculture" },
  { name: "FaLemon", label: "Limón", category: "agriculture" },
  { name: "FaPepperHot", label: "Chile/Pimiento", category: "agriculture" },
  { name: "FaAppleAlt", label: "Manzana Alt", category: "agriculture" },

  // Plagas y control
  { name: "Bug", label: "Insecto/Plaga", category: "agriculture" },
  { name: "BugOff", label: "Control de Plagas", category: "agriculture" },
  { name: "FaBug", label: "Bicho", category: "agriculture" },
  { name: "FaSpider", label: "Araña", category: "agriculture" },

  // Herramientas y maquinaria agrícola
  { name: "Tractor", label: "Tractor", category: "agriculture" },
  { name: "Shovel", label: "Pala", category: "agriculture" },
  { name: "Axe", label: "Hacha", category: "agriculture" },
  { name: "FaTractor", label: "Tractor FA", category: "agriculture" },

  // Riego y agua
  { name: "Droplet", label: "Gota/Riego", category: "agriculture" },
  { name: "Droplets", label: "Agua/Irrigación", category: "agriculture" },
  { name: "CloudRain", label: "Lluvia", category: "agriculture" },
  { name: "Waves", label: "Agua/Canales", category: "agriculture" },
  { name: "FaTint", label: "Gota de Agua", category: "agriculture" },
  { name: "FaWater", label: "Agua", category: "agriculture" },

  // Clima agrícola
  { name: "Sun", label: "Sol/Clima", category: "agriculture" },
  { name: "CloudSun", label: "Parcialmente Nublado", category: "agriculture" },
  { name: "Wind", label: "Viento", category: "agriculture" },
  { name: "Thermometer", label: "Temperatura", category: "agriculture" },
  {
    name: "ThermometerSun",
    label: "Temperatura Alta",
    category: "agriculture",
  },
  { name: "ThermometerSnowflake", label: "Helada", category: "agriculture" },
  { name: "FaSun", label: "Sol", category: "agriculture" },
  { name: "FaCloudSun", label: "Nublado", category: "agriculture" },
  { name: "FaCloudRain", label: "Lluvioso", category: "agriculture" },
  { name: "FaSnowflake", label: "Nieve/Helada", category: "agriculture" },
  { name: "FaWind", label: "Viento FA", category: "agriculture" },
  { name: "FaTemperatureHigh", label: "Temp. Alta", category: "agriculture" },
  { name: "FaTemperatureLow", label: "Temp. Baja", category: "agriculture" },

  // Almacenamiento agrícola
  { name: "Warehouse", label: "Almacén/Bodega", category: "agriculture" },
  { name: "Boxes", label: "Cajas de Cosecha", category: "agriculture" },
  { name: "FaWarehouse", label: "Bodega", category: "agriculture" },

  // Terrenos y lotes
  { name: "MapPin", label: "Ubicación de Lote", category: "agriculture" },
  { name: "Map", label: "Mapa de Campos", category: "agriculture" },
  { name: "FaMapMarkedAlt", label: "Mapa de Terreno", category: "agriculture" },
  {
    name: "FaMapMarkerAlt",
    label: "Marcador de Lote",
    category: "agriculture",
  },

  // Fertilización
  { name: "Flask", label: "Fertilizante Líquido", category: "agriculture" },
  { name: "FlaskConical", label: "Análisis de Suelo", category: "agriculture" },
  { name: "Beaker", label: "Pruebas de Laboratorio", category: "agriculture" },
  { name: "FaFlask", label: "Químicos", category: "agriculture" },
  { name: "FaMicroscope", label: "Microscopio", category: "agriculture" },

  // Ganado y animales
  { name: "FaCow", label: "Vaca/Ganado", category: "agriculture" },
  { name: "FaHorse", label: "Caballo", category: "agriculture" },
  { name: "FaDog", label: "Perro", category: "agriculture" },
  { name: "FaCat", label: "Gato", category: "agriculture" },
  { name: "FaDove", label: "Ave", category: "agriculture" },
  { name: "FaFish", label: "Pez/Acuicultura", category: "agriculture" },

  // === PERSONAS Y USUARIOS ===
  { name: "User", label: "Usuario", category: "people" },
  { name: "Users", label: "Usuarios/Grupo", category: "people" },
  { name: "UserPlus", label: "Agregar Usuario", category: "people" },
  { name: "UserMinus", label: "Remover Usuario", category: "people" },
  { name: "UserCheck", label: "Usuario Verificado", category: "people" },
  { name: "UserX", label: "Usuario Bloqueado", category: "people" },
  { name: "UserCog", label: "Configurar Usuario", category: "people" },
  { name: "Users2", label: "Equipo", category: "people" },
  { name: "UsersRound", label: "Comunidad", category: "people" },
  { name: "Contact", label: "Contacto", category: "people" },
  { name: "BadgeCheck", label: "Verificado", category: "people" },
  { name: "UserCircle", label: "Perfil", category: "people" },
  { name: "UserSquare", label: "Cuenta", category: "people" },

  // === DOCUMENTOS Y ARCHIVOS ===
  { name: "FileText", label: "Documento", category: "files" },
  { name: "File", label: "Archivo", category: "files" },
  { name: "Files", label: "Archivos", category: "files" },
  { name: "FileSpreadsheet", label: "Hoja de Cálculo", category: "files" },
  { name: "FileJson", label: "JSON", category: "files" },
  { name: "FileCode", label: "Código", category: "files" },
  { name: "FilePlus", label: "Nuevo Archivo", category: "files" },
  { name: "FileCheck", label: "Archivo Verificado", category: "files" },
  { name: "FileX", label: "Archivo Rechazado", category: "files" },
  { name: "Folder", label: "Carpeta", category: "files" },
  { name: "FolderOpen", label: "Carpeta Abierta", category: "files" },
  { name: "FolderPlus", label: "Nueva Carpeta", category: "files" },
  { name: "FolderTree", label: "Estructura de Carpetas", category: "files" },
  { name: "BookOpen", label: "Libro Abierto", category: "files" },
  { name: "Book", label: "Libro", category: "files" },
  { name: "BookMarked", label: "Marcadores", category: "files" },
  { name: "Newspaper", label: "Periódico", category: "files" },
  { name: "Notebook", label: "Libreta", category: "files" },
  { name: "NotepadText", label: "Notas", category: "files" },
  { name: "ScrollText", label: "Documento Legal", category: "files" },
  { name: "ClipboardList", label: "Lista de Tareas", category: "files" },
  { name: "Clipboard", label: "Portapapeles", category: "files" },

  // === COMUNICACIÓN ===
  { name: "Mail", label: "Correo", category: "communication" },
  { name: "MailOpen", label: "Correo Abierto", category: "communication" },
  { name: "Send", label: "Enviar", category: "communication" },
  { name: "MessageSquare", label: "Mensaje", category: "communication" },
  { name: "MessageCircle", label: "Chat", category: "communication" },
  { name: "MessagesSquare", label: "Mensajes", category: "communication" },
  { name: "Phone", label: "Teléfono", category: "communication" },
  { name: "PhoneCall", label: "Llamada", category: "communication" },
  {
    name: "PhoneIncoming",
    label: "Llamada Entrante",
    category: "communication",
  },
  {
    name: "PhoneOutgoing",
    label: "Llamada Saliente",
    category: "communication",
  },
  { name: "Smartphone", label: "Móvil", category: "communication" },
  { name: "Bell", label: "Notificación", category: "communication" },
  { name: "BellRing", label: "Alerta", category: "communication" },
  { name: "Megaphone", label: "Anuncio", category: "communication" },
  { name: "Radio", label: "Radio", category: "communication" },

  // === UBICACIÓN Y MAPAS ===
  { name: "MapPin", label: "Ubicación", category: "location" },
  { name: "Map", label: "Mapa", category: "location" },
  { name: "Navigation", label: "Navegación", category: "location" },
  { name: "Compass", label: "Brújula", category: "location" },
  { name: "Globe", label: "Mundo", category: "location" },
  { name: "Building", label: "Edificio", category: "location" },
  { name: "Building2", label: "Oficina", category: "location" },
  { name: "Home", label: "Casa/Inicio", category: "location" },
  { name: "Hotel", label: "Hotel", category: "location" },
  { name: "School", label: "Escuela", category: "location" },
  { name: "Hospital", label: "Hospital", category: "location" },
  { name: "Factory", label: "Fábrica", category: "location" },

  // === TIEMPO Y CALENDARIO ===
  { name: "Calendar", label: "Calendario", category: "time" },
  { name: "CalendarDays", label: "Días", category: "time" },
  { name: "CalendarCheck", label: "Evento Confirmado", category: "time" },
  { name: "CalendarX", label: "Evento Cancelado", category: "time" },
  { name: "CalendarPlus", label: "Nuevo Evento", category: "time" },
  { name: "Clock", label: "Reloj", category: "time" },
  { name: "Timer", label: "Temporizador", category: "time" },
  { name: "AlarmClock", label: "Alarma", category: "time" },
  { name: "Hourglass", label: "Reloj de Arena", category: "time" },

  // === HERRAMIENTAS Y CONFIGURACIÓN ===
  { name: "Settings", label: "Configuración", category: "tools" },
  { name: "Settings2", label: "Ajustes", category: "tools" },
  { name: "Wrench", label: "Llave", category: "tools" },
  { name: "Hammer", label: "Martillo", category: "tools" },
  { name: "Cog", label: "Engranaje", category: "tools" },
  { name: "Tool", label: "Herramienta", category: "tools" },
  { name: "Sliders", label: "Controles", category: "tools" },
  { name: "SlidersHorizontal", label: "Filtros", category: "tools" },
  { name: "Gauge", label: "Medidor", category: "tools" },

  // === TECNOLOGÍA Y DESARROLLO ===
  { name: "Monitor", label: "Monitor", category: "tech" },
  { name: "Laptop", label: "Laptop", category: "tech" },
  { name: "Tablet", label: "Tablet", category: "tech" },
  { name: "Database", label: "Base de Datos", category: "tech" },
  { name: "Server", label: "Servidor", category: "tech" },
  { name: "Cloud", label: "Nube", category: "tech" },
  { name: "Cpu", label: "Procesador", category: "tech" },
  { name: "HardDrive", label: "Disco Duro", category: "tech" },
  { name: "Wifi", label: "WiFi", category: "tech" },
  { name: "Bluetooth", label: "Bluetooth", category: "tech" },
  { name: "Code", label: "Código", category: "tech" },
  { name: "Terminal", label: "Terminal", category: "tech" },
  { name: "Binary", label: "Binario", category: "tech" },

  // === SEGURIDAD ===
  { name: "Shield", label: "Escudo", category: "security" },
  { name: "ShieldCheck", label: "Protegido", category: "security" },
  { name: "ShieldAlert", label: "Alerta de Seguridad", category: "security" },
  { name: "Lock", label: "Candado", category: "security" },
  { name: "Unlock", label: "Desbloqueado", category: "security" },
  { name: "Key", label: "Llave", category: "security" },
  { name: "KeyRound", label: "Llave de Acceso", category: "security" },
  { name: "Eye", label: "Ver", category: "security" },
  { name: "EyeOff", label: "Ocultar", category: "security" },
  { name: "Fingerprint", label: "Huella Digital", category: "security" },
  { name: "Scan", label: "Escanear", category: "security" },

  // === MULTIMEDIA ===
  { name: "Image", label: "Imagen", category: "media" },
  { name: "Images", label: "Galería", category: "media" },
  { name: "Camera", label: "Cámara", category: "media" },
  { name: "Video", label: "Video", category: "media" },
  { name: "Film", label: "Película", category: "media" },
  { name: "Music", label: "Música", category: "media" },
  { name: "Mic", label: "Micrófono", category: "media" },
  { name: "Volume2", label: "Volumen", category: "media" },
  { name: "Play", label: "Reproducir", category: "media" },
  { name: "Pause", label: "Pausar", category: "media" },

  // === SALUD Y BIENESTAR ===
  { name: "Heart", label: "Corazón", category: "health" },
  { name: "HeartPulse", label: "Pulso", category: "health" },
  { name: "Activity", label: "Actividad", category: "health" },
  { name: "Pill", label: "Medicina", category: "health" },
  { name: "Stethoscope", label: "Estetoscopio", category: "health" },
  { name: "Syringe", label: "Jeringa", category: "health" },
  { name: "Thermometer", label: "Termómetro", category: "health" },
  { name: "Cross", label: "Cruz Médica", category: "health" },

  // === ALIMENTOS Y BEBIDAS ===
  { name: "Coffee", label: "Café", category: "food" },
  { name: "Pizza", label: "Pizza", category: "food" },
  { name: "UtensilsCrossed", label: "Restaurante", category: "food" },
  { name: "Utensils", label: "Cubiertos", category: "food" },
  { name: "ChefHat", label: "Chef", category: "food" },
  { name: "CakeSlice", label: "Pastel", category: "food" },
  { name: "IceCream", label: "Helado", category: "food" },
  { name: "Wine", label: "Vino", category: "food" },
  { name: "Beer", label: "Cerveza", category: "food" },

  // === EDUCACIÓN ===
  { name: "GraduationCap", label: "Graduación", category: "education" },
  { name: "BookText", label: "Libro de Texto", category: "education" },
  { name: "Library", label: "Biblioteca", category: "education" },
  { name: "Award", label: "Premio", category: "education" },
  { name: "Medal", label: "Medalla", category: "education" },
  { name: "Trophy", label: "Trofeo", category: "education" },
  { name: "Target", label: "Objetivo", category: "education" },

  // === TRANSPORTE ===
  { name: "Car", label: "Automóvil", category: "transport" },
  { name: "Bus", label: "Autobús", category: "transport" },
  { name: "Train", label: "Tren", category: "transport" },
  { name: "Bike", label: "Bicicleta", category: "transport" },
  { name: "Fuel", label: "Combustible", category: "transport" },

  // === CLIMA Y NATURALEZA ===
  { name: "Sun", label: "Sol", category: "nature" },
  { name: "Moon", label: "Luna", category: "nature" },
  { name: "Cloud", label: "Nube", category: "nature" },
  { name: "CloudRain", label: "Lluvia", category: "nature" },
  { name: "CloudSnow", label: "Nieve", category: "nature" },
  { name: "Zap", label: "Rayo", category: "nature" },
  { name: "Wind", label: "Viento", category: "nature" },
  { name: "Droplet", label: "Gota", category: "nature" },
  { name: "Droplets", label: "Agua", category: "nature" },
  { name: "Flame", label: "Fuego", category: "nature" },
  { name: "Snowflake", label: "Copo de Nieve", category: "nature" },

  // === VARIOS ===
  { name: "Star", label: "Estrella", category: "misc" },
  { name: "Sparkles", label: "Destellos", category: "misc" },
  { name: "Crown", label: "Corona", category: "misc" },
  { name: "Diamond", label: "Diamante", category: "misc" },
  { name: "Gem", label: "Gema", category: "misc" },
  { name: "Palette", label: "Paleta", category: "misc" },
  { name: "Paintbrush", label: "Pincel", category: "misc" },
  { name: "Scissors", label: "Tijeras", category: "misc" },
  { name: "Lamp", label: "Lámpara", category: "misc" },
  { name: "Lightbulb", label: "Bombilla", category: "misc" },
  { name: "Power", label: "Encendido", category: "misc" },
  { name: "Battery", label: "Batería", category: "misc" },
  { name: "BatteryCharging", label: "Cargando", category: "misc" },
  { name: "Zap", label: "Energía", category: "misc" },
  { name: "Rocket", label: "Cohete", category: "misc" },
  { name: "Flag", label: "Bandera", category: "misc" },
  { name: "Bookmark", label: "Marcador", category: "misc" },
  { name: "Pin", label: "Alfiler", category: "misc" },
  { name: "Paperclip", label: "Clip", category: "misc" },
  { name: "Link", label: "Enlace", category: "misc" },
  { name: "QrCode", label: "Código QR", category: "misc" },
  { name: "Barcode", label: "Código de Barras", category: "misc" },
];

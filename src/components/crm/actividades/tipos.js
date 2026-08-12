import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Users,
  StickyNote,
} from "lucide-react";

/**
 * Tipos de actividad soportados (coinciden con el enum del backend).
 */
export const TIPOS_ACTIVIDAD = [
  { value: "llamada", label: "Llamada", icon: Phone, color: "blue" },
  {
    value: "whatsapp",
    label: "WhatsApp",
    icon: MessageCircle,
    color: "emerald",
  },
  { value: "correo", label: "Correo", icon: Mail, color: "indigo" },
  { value: "visita", label: "Visita", icon: MapPin, color: "amber" },
  { value: "reunion", label: "Reunión", icon: Users, color: "purple" },
  { value: "nota", label: "Nota", icon: StickyNote, color: "gray" },
];

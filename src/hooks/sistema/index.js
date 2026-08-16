/**
 * Hooks del Sistema
 * Hooks globales y reutilizables
 */

export { useAuth } from "./useAuth";
export { useLocalStorage } from "./useLocalStorage";
export { useProfile } from "./useProfile";
export { useNotifications } from "./useNotifications";
export { usePendingApprovals } from "./usePendingApprovals";
export { useProtectedImage } from "./useProtectedImage";

// WebSockets / Tiempo Real
export {
  useEcho,
  useUserNotifications,
  useModuleChannel,
  usePresenceChannel,
  usePrivateChannel,
} from "./useEcho";

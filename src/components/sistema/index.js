/**
 * Componentes del Sistema
 * Componentes globales y reutilizables en toda la aplicación
 */

// Componentes comunes
export { default as Button } from "./common/Button";
export { default as Card } from "./common/Card";
export { default as Badge } from "./common/Badge";
export { default as IconContainer } from "./common/IconContainer";
export { default as LoadingScreen } from "./common/LoadingScreen";
export { default as SearchBar } from "./common/SearchBar";
export { default as SearchableSelect } from "./common/SearchableSelect";

// Componentes principales
export { DynamicIcon, commonAppIcons } from "./DynamicIcon";
export { ErrorBoundary, GlobalErrorBoundary, NotFound } from "./ErrorBoundary";
export { default as ImageUpload } from "./ImageUpload";
export { default as PdfPreviewModal } from "./PdfPreviewModal";
export { default as Modal } from "./Modal";
export { default as NotificationsPanel } from "./NotificationsPanel";
export { default as PendingApprovalsButton } from "./PendingApprovalsButton";
export { default as ThemeToggle } from "./ThemeToggle";
export { default as PWAInstallButton } from "./PWAInstallButton";
export {
  ProtectedRoute,
  EnterpriseProtectedRoute,
  AdminProtectedRoute,
} from "./ProtectedRoute";

// Layouts
export { default as UserTopbar } from "./layout/UserTopbar";
export { default as UserSidebar } from "./layout/UserSidebar";

// Modals
export { default as ConfirmModal } from "./modals/ConfirmModal";

// WebSocket
export { default as WebSocketIndicator } from "./WebSocketIndicator";

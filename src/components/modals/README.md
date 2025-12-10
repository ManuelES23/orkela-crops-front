# 🎭 Sistema de Modales - SENTINEL 3.0

## 📁 Estructura Jerárquica

```
src/
├── components/
│   ├── Modal.jsx          # Modal base reutilizable (BaseModal)
│   ├── Modal.css          # Estilos globales para react-modal
│   └── modals/            # 📂 Modales especializados
│       ├── index.js       # Exportaciones centralizadas
│       ├── UserFormModal.jsx          # ✏️ Crear/Editar usuarios
│       ├── UserPermissionsModal.jsx   # 🔐 Gestionar permisos
│       └── EnterpriseFormModal.jsx    # 🏢 Crear/Editar empresas
```

## 🎯 Filosofía de Diseño

Cada modal está **especializado** para una funcionalidad específica del sistema:

### ✅ Ventajas

1. **Modularidad**: Cada modal es independiente y reutilizable
2. **Mantenibilidad**: Cambios en un modal no afectan otros
3. **Claridad**: Código más limpio y fácil de entender
4. **Tipado**: Mejor autocompletado y validación
5. **Testing**: Más fácil probar modales individuales

## 📋 Modales Disponibles

### 1. UserFormModal

**Propósito**: Crear y editar usuarios del sistema

```jsx
import { UserFormModal } from "../../components/modals";

<UserFormModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  user={selectedUser} // null para crear, objeto para editar
  formData={formData}
  setFormData={setFormData}
  onSubmit={handleSubmit}
/>;
```

**Campos**:

- Nombre completo
- Email
- Teléfono (opcional)
- Rol (admin/user)
- Contraseña

### 2. UserPermissionsModal

**Propósito**: Gestionar permisos de acceso a empresas

```jsx
import { UserPermissionsModal } from "../../components/modals";

<UserPermissionsModal
  isOpen={showPermissionsModal}
  onClose={() => setShowPermissionsModal(false)}
  user={selectedUser}
  enterprises={enterprises}
  permissions={permissions}
  onToggleEnterprise={toggleEnterpriseAccess}
  onSave={handleSavePermissions}
/>;
```

**Características**:

- Vista de empresas en grid responsivo
- Checkboxes para selección múltiple
- Info del usuario destacada
- Contador de permisos seleccionados

### 3. EnterpriseFormModal

**Propósito**: Crear y editar empresas

```jsx
import { EnterpriseFormModal } from "../../components/modals";

<EnterpriseFormModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  enterprise={selectedEnterprise} // null para crear
  formData={formData}
  setFormData={setFormData}
  logoFile={logoFile}
  setLogoFile={setLogoFile}
  onSubmit={handleSubmit}
/>;
```

**Campos**:

- Nombre de la empresa
- Descripción
- Dominio (opcional)
- Estado activo
- Logo (upload de imagen)

## 🔧 Modal Base (BaseModal)

Para casos genéricos que no requieren lógica especializada:

```jsx
import { BaseModal } from "../../components/modals";

<BaseModal
  isOpen={isOpen}
  onClose={onClose}
  title='Título del Modal'
  size='md' // sm, md, lg, xl, full
  showCloseButton={true}
>
  {/* Contenido personalizado */}
</BaseModal>;
```

## 🎨 Características Comunes

Todos los modales heredan:

- ✅ **Animaciones**: Entrada/salida suaves con Framer Motion
- ✅ **Responsividad**: Adaptación automática a móviles
- ✅ **Accesibilidad**: Teclado (Esc), ARIA labels
- ✅ **Overlay**: Fondo oscuro con blur
- ✅ **Centrado**: Perfectamente centrados en viewport
- ✅ **Scroll**: Contenido scrolleable si excede altura
- ✅ **Diseño consistente**: Header, contenido, botones uniformes

## 🚀 Cómo Agregar un Nuevo Modal

1. **Crear archivo** en `src/components/modals/`:

   ```jsx
   // NombreModal.jsx
   import React from "react";
   import Modal from "react-modal";
   import { motion, AnimatePresence } from "framer-motion";
   import "../Modal.css";

   const NombreModal = ({ isOpen, onClose, ...props }) => {
     return (
       <Modal
         isOpen={isOpen}
         onRequestClose={onClose}
         className='modal-content'
         overlayClassName='modal-overlay'
         closeTimeoutMS={200}
       >
         {/* Tu contenido */}
       </Modal>
     );
   };

   export default NombreModal;
   ```

2. **Exportar** en `modals/index.js`:

   ```js
   export { default as NombreModal } from "./NombreModal";
   ```

3. **Usar** en tu componente:
   ```jsx
   import { NombreModal } from "../../components/modals";
   ```

## 📦 Dependencias

- `react-modal`: Librería base para modales
- `framer-motion`: Animaciones
- `lucide-react`: Iconos

## 🎯 Próximos Modales Sugeridos

- [ ] `ApplicationFormModal` - Crear/editar aplicaciones
- [ ] `ConfirmModal` - Confirmaciones de eliminación
- [ ] `AlertModal` - Mensajes informativos
- [ ] `UserRoleModal` - Gestionar roles y permisos avanzados
- [ ] `AuditLogModal` - Ver historial de cambios

---

**Última actualización**: 4 de diciembre de 2025

# Sistema de Alertas - SENTINEL 3.0

## Descripción

Sistema de notificaciones elegante y moderno implementado con React Context API y Framer Motion. Proporciona alertas animadas y estilizadas para informar a los usuarios sobre operaciones exitosas, errores, advertencias e información general.

## Características

- **4 Tipos de Alertas**: Success, Error, Warning, Info
- **Animaciones Fluidas**: Entrada/salida con spring animations
- **Auto-dismiss**: Se cierran automáticamente después de 5 segundos (configurable)
- **Dismissible Manual**: Los usuarios pueden cerrar las alertas manualmente
- **Barra de Progreso**: Indicador visual del tiempo restante
- **Diseño Elegante**: Gradientes modernos, iconos lucide-react, backdrop blur
- **Stack de Alertas**: Múltiples alertas se apilan verticalmente
- **Responsive**: Se adapta a dispositivos móviles

## Uso

### 1. Importar el Hook

```jsx
import { useAlert } from "../../contexts/AlertContext";
```

### 2. Usar en Componentes

```jsx
function MiComponente() {
  const alert = useAlert();

  const handleSuccess = () => {
    alert.success("Operación exitosa");
  };

  const handleError = () => {
    alert.error("Ha ocurrido un error");
  };

  const handleWarning = () => {
    alert.warning("Advertencia: Revisa los datos");
  };

  const handleInfo = () => {
    alert.info("Información importante");
  };

  // Con duración personalizada (en milisegundos)
  const handleCustomDuration = () => {
    alert.success("Este mensaje dura 10 segundos", 10000);
  };

  // Sin auto-dismiss (permanece hasta que el usuario lo cierre)
  const handlePersistent = () => {
    alert.error("Este mensaje no se cierra solo", 0);
  };

  return (
    <div>
      <button onClick={handleSuccess}>Mostrar Éxito</button>
      <button onClick={handleError}>Mostrar Error</button>
    </div>
  );
}
```

## API

### Métodos Disponibles

- **`alert.success(message, duration?)`**: Muestra alerta de éxito (verde)
- **`alert.error(message, duration?)`**: Muestra alerta de error (rojo)
- **`alert.warning(message, duration?)`**: Muestra alerta de advertencia (amarillo)
- **`alert.info(message, duration?)`**: Muestra alerta informativa (azul)
- **`alert.showAlert(message, type, duration?)`**: Método genérico
- **`alert.removeAlert(id)`**: Cierra una alerta específica por ID

### Parámetros

- **`message`** (string): El texto a mostrar en la alerta
- **`duration`** (number, opcional): Tiempo en milisegundos antes de auto-cerrar (default: 5000)
  - Si es `0`, la alerta no se cierra automáticamente
- **`type`** (string): Tipo de alerta: `'success'`, `'error'`, `'warning'`, `'info'`

## Integración

El sistema ya está integrado en:

### ✅ Admin Panel

- **Enterprises.jsx**: Crear, actualizar, eliminar empresas
- **Users.jsx**: Crear, actualizar, eliminar usuarios y gestionar permisos
- **Applications.jsx**: Crear y actualizar aplicaciones

### ✅ Autenticación

- **Login.jsx**: Login exitoso, errores de autenticación, campos vacíos

## Estilos

Cada tipo de alerta tiene su propio esquema de colores:

### Success (Verde)

- Fondo: `from-green-50 to-emerald-50`
- Borde: `border-green-200`
- Icono: CheckCircle

### Error (Rojo)

- Fondo: `from-red-50 to-rose-50`
- Borde: `border-red-200`
- Icono: XCircle

### Warning (Amarillo)

- Fondo: `from-yellow-50 to-amber-50`
- Borde: `border-yellow-200`
- Icono: AlertTriangle

### Info (Azul)

- Fondo: `from-blue-50 to-cyan-50`
- Borde: `border-blue-200`
- Icono: Info

## Animaciones

- **Entrada**: Fade in + slide desde la derecha + scale up
- **Salida**: Fade out + slide hacia la derecha + scale down
- **Icono**: Rotación y scale en la entrada
- **Barra de progreso**: ScaleX de 100% a 0% durante la duración

## Personalización

Para personalizar los estilos o duraciones, edita:

- `src/contexts/AlertContext.jsx` - Lógica y estilos
- Cambiar duración por defecto: Modifica el parámetro `duration = 5000`
- Cambiar posición: Modifica las clases `top-4 right-4` del contenedor

## Ejemplo Completo

```jsx
import React from "react";
import { useAlert } from "../../contexts/AlertContext";

function FormularioEjemplo() {
  const alert = useAlert();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Simular operación
      await apiCall();
      alert.success("Datos guardados correctamente");
    } catch (error) {
      alert.error("Error al guardar: " + error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Campos del formulario */}
      <button type='submit'>Guardar</button>
    </form>
  );
}

export default FormularioEjemplo;
```

## Notas Técnicas

- Las alertas se renderizan en un portal de posición fija (`z-50`)
- No bloquea la interacción del usuario con el resto de la página
- Utiliza AnimatePresence de Framer Motion para transiciones suaves
- Cada alerta tiene un ID único basado en timestamp + random
- Las alertas se apilan verticalmente con `space-y-3`

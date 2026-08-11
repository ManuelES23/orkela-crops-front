---
name: react-view-workflow
description: Workflow estandarizado para crear un submódulo nuevo en el frontend de SENTINEL 3.0 — hook CRUD con tiempo real, vista con modal de formulario, registro en ModuleLoader. Usar al crear un submódulo nuevo, agregar una sección a una empresa/aplicación, o replicar un patrón de vista existente.
---

# Skill: React View & Hook Workflow

## Descripción
Workflow estandarizado para crear nuevas vistas y hooks CRUD en el frontend SENTINEL 3.0. React 19 + TailwindCSS 4 + Framer Motion + Tiempo Real.

## Cuándo Usar
- Al crear un nuevo submódulo con vista y hook
- Al agregar una nueva sección en una empresa/aplicación
- Al replicar un patrón de vista existente

## Workflow Paso a Paso

### Paso 1: Hook CRUD con Tiempo Real
```javascript
// Ubicación: src/hooks/{empresa}/{app}/{modulo}/useNombreRecurso.js

import { useState, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema";

// Hook de contexto del módulo (reutilizar existente o crear)
const useModuleContext = () => {
  const slug = "splendidfarms"; // Empresa
  return {
    getBaseUrl: (moduleSlug, resourcePath) =>
      `/${slug}/inventario/${moduleSlug}/${resourcePath}`,
    getContextHeaders: (moduleSlug, submoduleSlug) => ({
      "X-Enterprise-Slug": slug,
      "X-Application-Slug": "inventario",
      "X-Module-Slug": moduleSlug,
      "X-Submodule-Slug": submoduleSlug,
    }),
    getChannelConfig: (moduleSlug) => ({
      enterprise: slug,
      application: "inventario",
      module: moduleSlug,
    }),
  };
};

export const useNombreRecurso = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } = useModuleContext();
  const BASE_URL = getBaseUrl("catalogos", "nombre-recurso");
  const contextHeaders = getContextHeaders("catalogos", "nombre-recurso");

  // ── Tiempo Real ──
  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;
    switch (action) {
      case "created":
        setItems((prev) =>
          [...prev, data].sort((a, b) => a.name.localeCompare(b.name))
        );
        break;
      case "updated":
        setItems((prev) =>
          prev.map((item) => (item.id === data.id ? { ...item, ...data } : item))
        );
        break;
      case "deleted":
        setItems((prev) => prev.filter((item) => item.id !== data.id));
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("catalogos"),
    "nombre-recurso.updated",
    handleRealtimeEvent
  );

  // ── CRUD ──
  const fetchItems = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const queryString = new URLSearchParams(params).toString();
      const url = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
      const response = await fetchAPI(url, { headers: contextHeaders });
      if (response.success) {
        setItems(response.data);
      }
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [BASE_URL]);

  const fetchItemsList = useCallback(async () => {
    try {
      const response = await fetchAPI(`${BASE_URL}/list`, {
        headers: contextHeaders,
      });
      return response.success ? response.data : [];
    } catch (err) {
      return [];
    }
  }, [BASE_URL]);

  const createItem = useCallback(async (data) => {
    try {
      const response = await fetchAPI(BASE_URL, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(data),
      });
      // Estado se actualiza vía broadcast, no aquí
      return response;
    } catch (err) {
      throw err;
    }
  }, [BASE_URL]);

  const updateItem = useCallback(async (id, data) => {
    try {
      const response = await fetchAPI(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(data),
      });
      return response;
    } catch (err) {
      throw err;
    }
  }, [BASE_URL]);

  const deleteItem = useCallback(async (id) => {
    try {
      const response = await fetchAPI(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      return response;
    } catch (err) {
      throw err;
    }
  }, [BASE_URL]);

  return {
    items,
    loading,
    error,
    fetchItems,
    fetchItemsList,
    createItem,
    updateItem,
    deleteItem,
  };
};
```

### Paso 2: Vista con Modal de Formulario
```jsx
// Ubicación: src/views/{empresa}/{app}/{modulo}/{submodulo}/NombreRecursoView.jsx

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { useNombreRecurso } from "../../../../../hooks/{empresa}/{app}/{modulo}";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { Modal, Button, Badge, SearchBar, Card, DynamicIcon, LoadingScreen } from "../../../../../components/sistema";

// ── Modal de Formulario ──
const FormModal = ({ isOpen, onClose, record, onSave }) => {
  const [formData, setFormData] = useState({ name: "", description: "", isActive: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setFormData({
        name: record.name || "",
        description: record.description || "",
        isActive: record.isActive ?? true,
      });
    } else {
      setFormData({ name: "", description: "", isActive: true });
    }
  }, [record, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      // Error manejado por el hook
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={record ? "Editar Registro" : "Nuevo Registro"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              placeholder="Nombre del registro"
              required
            />
          </div>
          <div>
            <label className="flex items-center gap-2 cursor-pointer mt-6">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Activo</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Descripción
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            placeholder="Descripción opcional"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando..." : record ? "Actualizar" : "Crear"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ── Vista Principal ──
const NombreRecursoView = () => {
  const { submodule } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const { items, loading, fetchItems, createItem, updateItem, deleteItem } = useNombreRecurso();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // ── Filtrado local ──
  const filteredItems = items.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.code?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Handlers ──
  const handleSave = async (formData) => {
    if (editingRecord) {
      await updateItem(editingRecord.id, formData);
      alert.success("Registro actualizado");
    } else {
      await createItem(formData);
      alert.success("Registro creado");
    }
  };

  const handleDelete = async (record) => {
    const confirmed = await confirmDelete(
      `¿Eliminar "${record.name}"? Esta acción no se puede deshacer.`
    );
    if (confirmed) {
      await deleteItem(record.id);
      alert.success("Registro eliminado");
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingRecord(null);
    setShowModal(true);
  };

  if (loading && items.length === 0) return <LoadingScreen />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <DynamicIcon name={submodule?.icon || "List"} className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              {submodule?.name || "Registros"}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {filteredItems.length} registros
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar..." />
          <Button onClick={handleNew}>
            <Plus className="w-4 h-4 mr-2" /> Nuevo
          </Button>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Código</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Nombre</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estado</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <td className="px-4 py-3 text-sm font-mono text-gray-600 dark:text-gray-400">{item.code}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{item.name}</td>
                <td className="px-4 py-3">
                  <Badge variant={item.isActive ? "success" : "secondary"}>
                    {item.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => handleEdit(item)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors" title="Editar">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(item)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title="Eliminar">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 && !loading && (
        <div className="text-center py-12">
          <DynamicIcon name="PackageOpen" className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
            {search ? "Sin resultados" : "No hay registros"}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {search ? "Intenta con otra búsqueda." : "Comienza creando un nuevo registro."}
          </p>
          {!search && (
            <Button onClick={handleNew} className="mt-4">
              <Plus className="w-4 h-4 mr-2" /> Crear Nuevo
            </Button>
          )}
        </div>
      )}

      {/* Modal */}
      <FormModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingRecord(null); }}
        record={editingRecord}
        onSave={handleSave}
      />
    </motion.div>
  );
};

export default NombreRecursoView;
```

### Paso 3: Index de Exportación
```javascript
// src/views/{empresa}/{app}/{modulo}/{submodulo}/index.js
export { default as NombreRecursoView } from "./NombreRecursoView";
```

### Paso 4: Registro en ModuleLoader
```javascript
// En src/components/workspace/ModuleLoader.jsx → REGISTERED_MODULES
'splendidfarms/inventario/catalogos/nombre-recurso': lazy(() =>
  import('../../views/splendidfarms/inventory/catalogos/nombre-recurso').then(
    (module) => ({ default: module.NombreRecursoView })
  )
),
```

### Paso 5: Exportar Hook
```javascript
// En src/hooks/{empresa}/{app}/{modulo}/index.js
export { useNombreRecurso } from "./useNombreRecurso";
```

## Convenciones del Frontend

| Concepto | Convención |
|----------|-----------|
| Estado React | `useState` + `useCallback` (no Redux) |
| Confirmaciones | `useConfirm()` (NO `window.confirm()`) |
| Alertas | `useAlert()` del AlertContext |
| Iconos | `lucide-react` + `DynamicIcon` |
| Animaciones | `framer-motion` |
| Fechas | `date-fns` |
| Dark mode | Prefijos `dark:` en TODOS los colores |
| CSS | TailwindCSS 4 (`bg-linear-to-r`, no `bg-gradient-to-r`) |
| FormData uploads | Conversión manual camelCase→snake_case + booleans: `"1"/"0"` |
| Broadcast | NO actualizar estado local en CRUD, esperar evento broadcast |

## Checklist de Nueva Vista
- [ ] Hook con tiempo real (`useModuleChannel`)
- [ ] Headers `X-*` en todas las peticiones
- [ ] Registrado en `REGISTERED_MODULES` (ModuleLoader.jsx)
- [ ] Export nombrado en `index.js`
- [ ] Dark mode completo
- [ ] Empty state con ícono y CTA
- [ ] Loading state con `<LoadingScreen />`
- [ ] `useConfirm()` para eliminaciones
- [ ] `useAlert()` para notificaciones
- [ ] Responsive (mobile-first)
- [ ] Búsqueda/filtrado funcional
- [ ] Animación de entrada con `motion.div`

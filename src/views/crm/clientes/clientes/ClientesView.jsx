import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Users,
  Users2,
  Activity,
  Eye,
  Mail,
  Phone,
  RefreshCw,
  ToggleRight,
  ToggleLeft,
  PauseCircle,
} from "lucide-react";

import { useClientes } from "../../../../hooks/crm/clientes/useClientes";
import { useCrmCatalogos } from "../../../../hooks/crm/useCrmCatalogos";
import { useVendedorAsignado } from "../../../../hooks/crm/useVendedorAsignado";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../components/sistema";
import {
  ClienteFormModal,
  ClienteResumenModal,
} from "../../../../components/crm/clientes";
import { ContactosModal } from "../../../../components/crm/contactos";
import { ActividadesTimelineModal } from "../../../../components/crm/actividades";

const ESTATUS_META = {
  activo: {
    label: "Activo",
    className:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    Icon: ToggleRight,
  },
  inactivo: {
    label: "Inactivo",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
    Icon: ToggleLeft,
  },
  suspendido: {
    label: "Suspendido",
    className:
      "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
    Icon: PauseCircle,
  },
};

export function ClientesView() {
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    clientes,
    pagination,
    loading,
    fetchClientes,
    fetchResumen,
    createCliente,
    updateCliente,
    deleteCliente,
  } = useClientes();

  // Refresco transversal cuando se (re)asigna un vendedor en el CRM.
  useVendedorAsignado(
    useCallback(
      (payload) => {
        if (payload?.entidad_type === "cliente") {
          fetchClientes();
        }
      },
      [fetchClientes],
    ),
  );

  const { vendedores, regiones } = useCrmCatalogos({
    cargarVendedores: true,
    cargarRegiones: true,
  });

  const [search, setSearch] = useState("");
  const [filtroEstatus, setFiltroEstatus] = useState("");
  const [filtroVendedor, setFiltroVendedor] = useState("");
  const [filtroRegion, setFiltroRegion] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [resumenOpen, setResumenOpen] = useState(false);
  const [contactosOpen, setContactosOpen] = useState(false);
  const [actividadesOpen, setActividadesOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return clientes.filter((c) => {
      if (
        term &&
        !(
          c.nombre?.toLowerCase().includes(term) ||
          c.email?.toLowerCase().includes(term) ||
          c.telefono?.toLowerCase().includes(term) ||
          c.rfc?.toLowerCase().includes(term)
        )
      ) {
        return false;
      }
      if (filtroEstatus && c.estatus !== filtroEstatus) return false;
      if (filtroVendedor && String(c.vendedor_id) !== String(filtroVendedor))
        return false;
      if (filtroRegion && String(c.region_id) !== String(filtroRegion))
        return false;
      return true;
    });
  }, [clientes, search, filtroEstatus, filtroVendedor, filtroRegion]);

  const nombreVendedor = useCallback(
    (id) => vendedores.find((v) => String(v.id) === String(id))?.nombre || "—",
    [vendedores],
  );

  const nombreRegion = useCallback(
    (id) => regiones.find((r) => String(r.id) === String(id))?.nombre || "—",
    [regiones],
  );

  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const handleEdit = (cliente) => {
    setSelected(cliente);
    setModalOpen(true);
  };

  const handleVerResumen = (cliente) => {
    setSelected(cliente);
    setResumenOpen(true);
  };

  const handleContactos = (cliente) => {
    setSelected(cliente);
    setContactosOpen(true);
  };

  const handleActividades = (cliente) => {
    setSelected(cliente);
    setActividadesOpen(true);
  };

  const handleDelete = async (cliente) => {
    const confirmed = await confirmDelete(cliente.nombre);
    if (!confirmed) return;
    try {
      await deleteCliente(cliente.id);
      alert.success("Cliente eliminado correctamente");
    } catch (err) {
      alert.error(err.message || "Error al eliminar el cliente");
    }
  };

  const handleSave = async (payload) => {
    try {
      if (selected) {
        await updateCliente(selected.id, payload);
        alert.success("Cliente actualizado correctamente");
      } else {
        await createCliente(payload);
        alert.success("Cliente creado correctamente");
      }
      setModalOpen(false);
    } catch (err) {
      alert.error(err.message || "Error al guardar el cliente");
      throw err;
    }
  };

  if (loading && clientes.length === 0) {
    return <LoadingScreen message='Cargando clientes...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Users"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Clientes"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {pagination.total || clientes.length} clientes registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchClientes()}
            className='p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            title='Recargar'
            aria-label='Recargar'
          >
            <RefreshCw className='w-5 h-5' />
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Cliente
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por nombre, email, teléfono o RFC...'
            />
          </div>
          <select
            value={filtroEstatus}
            onChange={(e) => setFiltroEstatus(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estatus</option>
            {Object.entries(ESTATUS_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <select
            value={filtroVendedor}
            onChange={(e) => setFiltroVendedor(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los vendedores</option>
            {vendedores.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nombre || v.name}
              </option>
            ))}
          </select>
          <select
            value={filtroRegion}
            onChange={(e) => setFiltroRegion(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todas las regiones</option>
            {regiones.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre || r.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Tabla */}
      <Card>
        {filtered.length === 0 ? (
          <div className='p-12 text-center'>
            <Users className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || filtroEstatus || filtroVendedor || filtroRegion
                ? "No se encontraron clientes con esos filtros"
                : "No hay clientes registrados"}
            </h3>
            {!search && !filtroEstatus && !filtroVendedor && !filtroRegion && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nuevo Cliente
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Cliente
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Contacto
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Vendedor
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Región
                  </th>
                  <th className='text-center py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Estatus
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const meta = ESTATUS_META[c.estatus] || ESTATUS_META.inactivo;
                  const StatusIcon = meta.Icon;
                  return (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                    >
                      <td className='py-3 px-4'>
                        <div className='flex items-center gap-2'>
                          <Users className='w-4 h-4 text-blue-500' />
                          <div>
                            <p className='font-medium text-gray-900 dark:text-white'>
                              {c.nombre}
                            </p>
                            {c.rfc && (
                              <p className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                                {c.rfc}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className='py-3 px-4'>
                        <div className='space-y-1 text-sm'>
                          {c.email && (
                            <div className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                              <Mail className='w-3.5 h-3.5' />
                              <a
                                href={`mailto:${c.email}`}
                                className='hover:text-blue-600 dark:hover:text-blue-400'
                              >
                                {c.email}
                              </a>
                            </div>
                          )}
                          {c.telefono && (
                            <div className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                              <Phone className='w-3.5 h-3.5' />
                              {c.telefono}
                            </div>
                          )}
                          {!c.email && !c.telefono && (
                            <span className='text-xs text-gray-400 dark:text-gray-500'>
                              Sin contacto
                            </span>
                          )}
                        </div>
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                        {c.vendedor?.nombre || nombreVendedor(c.vendedor_id)}
                      </td>
                      <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                        {c.region?.nombre || nombreRegion(c.region_id)}
                      </td>
                      <td className='py-3 px-4 text-center'>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${meta.className}`}
                        >
                          <StatusIcon className='w-3 h-3' />
                          {meta.label}
                        </span>
                      </td>
                      <td className='py-3 px-4'>
                        <div className='flex justify-end gap-2'>
                          <button
                            onClick={() => handleVerResumen(c)}
                            className='p-1.5 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400 transition-colors'
                            title='Ver resumen'
                          >
                            <Eye className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleContactos(c)}
                            className='p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400 transition-colors'
                            title='Contactos'
                          >
                            <Users2 className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleActividades(c)}
                            className='p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400 transition-colors'
                            title='Actividades'
                          >
                            <Activity className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleEdit(c)}
                            className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                            title='Editar'
                          >
                            <Edit className='w-4 h-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                            title='Eliminar'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.lastPage > 1 && (
          <div className='flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700'>
            <span className='text-sm text-gray-500 dark:text-gray-400'>
              Página {pagination.currentPage} de {pagination.lastPage}
            </span>
            <div className='flex gap-2'>
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  fetchClientes({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  fetchClientes({ page: pagination.currentPage + 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Modales */}
      <ClienteFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        cliente={selected}
        vendedores={vendedores}
        regiones={regiones}
      />

      <ClienteResumenModal
        isOpen={resumenOpen}
        onClose={() => setResumenOpen(false)}
        cliente={selected}
        fetchResumen={fetchResumen}
      />

      <ContactosModal
        isOpen={contactosOpen}
        onClose={() => setContactosOpen(false)}
        entidadTipo='cliente'
        entidadId={selected?.id}
        entidadNombre={selected?.nombre}
      />

      <ActividadesTimelineModal
        isOpen={actividadesOpen}
        onClose={() => setActividadesOpen(false)}
        entidadTipo='cliente'
        entidadId={selected?.id}
        entidadNombre={selected?.nombre}
      />
    </div>
  );
}

export default ClientesView;

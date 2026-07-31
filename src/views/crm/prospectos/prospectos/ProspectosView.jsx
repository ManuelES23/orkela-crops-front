import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  UserPlus,
  UserCheck,
  ArrowRight,
  Mail,
  Phone,
  Building2,
  Users2,
  Activity,
  RefreshCw,
} from "lucide-react";

import { useProspectos } from "../../../../hooks/crm/prospectos/useProspectos";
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
  ProspectoFormModal,
  AsignarVendedorModal,
} from "../../../../components/crm/prospectos";
import { ContactosModal } from "../../../../components/crm/contactos";
import { ActividadesTimelineModal } from "../../../../components/crm/actividades";

// Estatus del prospecto
const ESTATUS_COLORS = {
  nuevo: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  contactado:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  en_seguimiento:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  calificado:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  descartado: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

const ESTATUS_LABELS = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  en_seguimiento: "En seguimiento",
  calificado: "Calificado",
  descartado: "Descartado",
};

export function ProspectosView() {
  const { submodule } = useWorkspace();
  const { confirmDelete, confirm } = useConfirm();
  const alert = useAlert();

  const {
    prospectos,
    pagination,
    loading,
    fetchProspectos,
    createProspecto,
    updateProspecto,
    deleteProspecto,
    convertirCliente,
    asignarVendedor,
  } = useProspectos();

  // Refresco transversal cuando se (re)asigna un vendedor en el CRM.
  useVendedorAsignado(
    useCallback(
      (payload) => {
        if (payload?.entidad_type === "prospecto") {
          fetchProspectos();
        }
      },
      [fetchProspectos],
    ),
  );

  const { vendedores, regiones, zonasFiltradas, bodegasFiltradas } =
    useCrmCatalogos({
      cargarVendedores: true,
      cargarRegiones: true,
      cargarZonas: true,
      cargarBodegas: true,
    });

  const [search, setSearch] = useState("");
  const [filtroEstatus, setFiltroEstatus] = useState("");
  const [filtroVendedor, setFiltroVendedor] = useState("");
  const [filtroRegion, setFiltroRegion] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [asignarOpen, setAsignarOpen] = useState(false);
  const [contactosOpen, setContactosOpen] = useState(false);
  const [actividadesOpen, setActividadesOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  // ── Filtrado ─────────────────────────────────────────────
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return prospectos.filter((p) => {
      if (
        term &&
        !(
          p.nombre?.toLowerCase().includes(term) ||
          p.email?.toLowerCase().includes(term) ||
          p.empresa?.toLowerCase().includes(term) ||
          p.telefono?.toLowerCase().includes(term) ||
          p.rfc?.toLowerCase().includes(term)
        )
      ) {
        return false;
      }
      if (filtroEstatus && p.estatus !== filtroEstatus) return false;
      if (filtroVendedor && String(p.vendedor_id) !== String(filtroVendedor))
        return false;
      if (filtroRegion && String(p.region_id) !== String(filtroRegion))
        return false;
      return true;
    });
  }, [prospectos, search, filtroEstatus, filtroVendedor, filtroRegion]);

  const nombreVendedor = useCallback(
    (id) => vendedores.find((v) => String(v.id) === String(id))?.nombre || "—",
    [vendedores],
  );

  const nombreRegion = useCallback(
    (id) => regiones.find((r) => String(r.id) === String(id))?.nombre || "—",
    [regiones],
  );

  // ── Handlers ─────────────────────────────────────────────
  const handleCreate = () => {
    setSelected(null);
    setModalOpen(true);
  };

  const handleEdit = (prospecto) => {
    setSelected(prospecto);
    setModalOpen(true);
  };

  const handleDelete = async (prospecto) => {
    const confirmed = await confirmDelete(prospecto.nombre);
    if (!confirmed) return;
    try {
      await deleteProspecto(prospecto.id);
      alert.success("Prospecto eliminado correctamente");
    } catch (err) {
      alert.error(err.message || "Error al eliminar el prospecto");
    }
  };

  const handleSave = async (payload) => {
    try {
      if (selected) {
        await updateProspecto(selected.id, payload);
        alert.success("Prospecto actualizado correctamente");
      } else {
        await createProspecto(payload);
        alert.success("Prospecto creado correctamente");
      }
      setModalOpen(false);
    } catch (err) {
      alert.error(err.message || "Error al guardar el prospecto");
      throw err;
    }
  };

  const handleConvertir = async (prospecto) => {
    const ok = await confirm({
      title: "Convertir a cliente",
      message: `¿Convertir a "${prospecto.nombre}" en cliente? Se creará el registro en el catálogo de clientes.`,
      confirmText: "Convertir",
      type: "info",
    });
    if (!ok) return;
    try {
      await convertirCliente(prospecto.id);
      alert.success("Prospecto convertido a cliente");
      fetchProspectos();
    } catch (err) {
      alert.error(err.message || "Error al convertir");
    }
  };

  const handleAsignarClick = (prospecto) => {
    setSelected(prospecto);
    setAsignarOpen(true);
  };

  const handleContactosClick = (prospecto) => {
    setSelected(prospecto);
    setContactosOpen(true);
  };

  const handleActividadesClick = (prospecto) => {
    setSelected(prospecto);
    setActividadesOpen(true);
  };

  const handleAsignarSave = async (vendedorId) => {
    try {
      await asignarVendedor(selected.id, vendedorId);
      alert.success("Vendedor asignado correctamente");
    } catch (err) {
      alert.error(err.message || "Error al asignar vendedor");
      throw err;
    }
  };

  if (loading && prospectos.length === 0) {
    return <LoadingScreen message='Cargando prospectos...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/25'>
            <DynamicIcon
              name={submodule?.icon || "UserPlus"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Prospectos"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {pagination.total || prospectos.length} prospectos registrados
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchProspectos()}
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
            Nuevo Prospecto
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
              placeholder='Buscar por nombre, email, empresa o RFC...'
            />
          </div>
          <select
            value={filtroEstatus}
            onChange={(e) => setFiltroEstatus(e.target.value)}
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los estatus</option>
            {Object.entries(ESTATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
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
            <UserPlus className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search || filtroEstatus || filtroVendedor || filtroRegion
                ? "No se encontraron prospectos con esos filtros"
                : "No hay prospectos registrados"}
            </h3>
            {!search && !filtroEstatus && !filtroVendedor && !filtroRegion && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nuevo Prospecto
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Prospecto
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Contacto
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Empresa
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
                {filtered.map((p) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <UserPlus className='w-4 h-4 text-blue-500' />
                        <div>
                          <p className='font-medium text-gray-900 dark:text-white'>
                            {p.nombre}
                          </p>
                          {p.rfc && (
                            <p className='text-xs text-gray-500 dark:text-gray-400 font-mono'>
                              {p.rfc}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='space-y-1 text-sm'>
                        {p.email && (
                          <div className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                            <Mail className='w-3.5 h-3.5' />
                            <a
                              href={`mailto:${p.email}`}
                              className='hover:text-blue-600 dark:hover:text-blue-400'
                            >
                              {p.email}
                            </a>
                          </div>
                        )}
                        {p.telefono && (
                          <div className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                            <Phone className='w-3.5 h-3.5' />
                            {p.telefono}
                          </div>
                        )}
                        {!p.email && !p.telefono && (
                          <span className='text-xs text-gray-400 dark:text-gray-500'>
                            Sin contacto
                          </span>
                        )}
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      {p.empresa ? (
                        <span className='inline-flex items-center gap-1.5'>
                          <Building2 className='w-3.5 h-3.5 text-gray-400' />
                          {p.empresa}
                        </span>
                      ) : (
                        <span className='text-gray-400 dark:text-gray-500'>
                          —
                        </span>
                      )}
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      {p.vendedor?.nombre || nombreVendedor(p.vendedor_id)}
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      {p.region?.nombre || nombreRegion(p.region_id)}
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                          ESTATUS_COLORS[p.estatus] ||
                          "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                        }`}
                      >
                        {ESTATUS_LABELS[p.estatus] || p.estatus}
                      </span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleAsignarClick(p)}
                          className='p-1.5 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400 transition-colors'
                          title='Asignar vendedor'
                        >
                          <UserCheck className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleContactosClick(p)}
                          className='p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400 transition-colors'
                          title='Contactos'
                        >
                          <Users2 className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleActividadesClick(p)}
                          className='p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400 transition-colors'
                          title='Actividades'
                        >
                          <Activity className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleConvertir(p)}
                          disabled={p.estatus === "calificado"}
                          className='p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
                          title='Convertir a cliente'
                        >
                          <ArrowRight className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleEdit(p)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className='p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400 transition-colors'
                          title='Eliminar'
                        >
                          <Trash2 className='w-4 h-4' />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {pagination.lastPage > 1 && (
          <div className='flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700'>
            <span className='text-sm text-gray-500 dark:text-gray-400'>
              Página {pagination.currentPage} de {pagination.lastPage}
            </span>
            <div className='flex gap-2'>
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  fetchProspectos({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  fetchProspectos({ page: pagination.currentPage + 1 })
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
      <ProspectoFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        prospecto={selected}
        vendedores={vendedores}
        regiones={regiones}
        zonasFiltradas={zonasFiltradas}
        bodegasFiltradas={bodegasFiltradas}
      />

      <AsignarVendedorModal
        isOpen={asignarOpen}
        onClose={() => setAsignarOpen(false)}
        onSave={handleAsignarSave}
        prospecto={selected}
        vendedores={vendedores}
      />

      <ContactosModal
        isOpen={contactosOpen}
        onClose={() => setContactosOpen(false)}
        entidadTipo='prospecto'
        entidadId={selected?.id}
        entidadNombre={selected?.nombre}
      />

      <ActividadesTimelineModal
        isOpen={actividadesOpen}
        onClose={() => setActividadesOpen(false)}
        entidadTipo='prospecto'
        entidadId={selected?.id}
        entidadNombre={selected?.nombre}
      />
    </div>
  );
}

export default ProspectosView;

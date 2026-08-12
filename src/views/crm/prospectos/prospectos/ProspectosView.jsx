import { useState, useMemo, useCallback } from "react";
import { Plus, RefreshCw } from "lucide-react";

import { useProspectos } from "../../../../hooks/crm/prospectos/useProspectos";
import { useProspectoKpis } from "../../../../hooks/crm/prospectos/useProspectoKpis";
import { useCrmCatalogos } from "../../../../hooks/crm/useCrmCatalogos";
import { useVendedorAsignado } from "../../../../hooks/crm/useVendedorAsignado";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { Card, SearchBar, DynamicIcon, LoadingScreen } from "../../../../components/sistema";
import {
  ProspectoFormModal,
  AsignarVendedorModal,
  ProspectosKpiHeader,
  ProspectoListaCompacta,
  ProspectoDetallePanel,
  ESTATUS_LABELS,
} from "../../../../components/crm/prospectos";

export function ProspectosView() {
  const { submodule } = useWorkspace();
  const { confirmDelete, confirm } = useConfirm();
  const alert = useAlert();

  const {
    prospectos,
    pagination,
    loading,
    error,
    fetchProspectos,
    createProspecto,
    updateProspecto,
    deleteProspecto,
    convertirCliente,
    asignarVendedor,
  } = useProspectos();

  const kpis = useProspectoKpis(prospectos);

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
  const [selectedId, setSelectedId] = useState(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // 'create' | 'edit'
  const [asignarOpen, setAsignarOpen] = useState(false);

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

  const selectedProspecto = useMemo(
    () => prospectos.find((p) => String(p.id) === String(selectedId)) || null,
    [prospectos, selectedId],
  );

  // ── Handlers ─────────────────────────────────────────────
  const handleSelect = useCallback((p) => {
    setSelectedId(p.id);
    setMobilePanelOpen(true);
  }, []);

  const handleCreate = useCallback(() => {
    setModalMode("create");
    setModalOpen(true);
  }, []);

  const handleEditSelected = useCallback(() => {
    setModalMode("edit");
    setModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (prospecto) => {
      const confirmed = await confirmDelete(prospecto.nombre);
      if (!confirmed) return;
      try {
        await deleteProspecto(prospecto.id);
        alert.success("Prospecto eliminado correctamente");
        if (String(prospecto.id) === String(selectedId)) {
          setSelectedId(null);
          setMobilePanelOpen(false);
        }
      } catch (err) {
        alert.error(err.message || "Error al eliminar el prospecto");
      }
    },
    [confirmDelete, deleteProspecto, alert, selectedId],
  );

  const handleSave = useCallback(
    async (payload) => {
      if (modalMode === "edit" && !selectedProspecto) {
        alert.error(
          "Este prospecto ya no está disponible; cierra el formulario e inténtalo de nuevo.",
        );
        return;
      }
      try {
        if (modalMode === "edit") {
          await updateProspecto(selectedProspecto.id, payload);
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
    },
    [modalMode, selectedProspecto, updateProspecto, createProspecto, alert],
  );

  const handleConvertir = useCallback(
    async (prospecto) => {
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
    },
    [confirm, convertirCliente, alert, fetchProspectos],
  );

  const handleAsignarSave = useCallback(
    async (vendedorId) => {
      if (!selectedProspecto) {
        alert.error(
          "Este prospecto ya no está disponible; cierra el formulario e inténtalo de nuevo.",
        );
        return;
      }
      try {
        await asignarVendedor(selectedProspecto.id, vendedorId);
        alert.success("Vendedor asignado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al asignar vendedor");
        throw err;
      }
    },
    [selectedProspecto, asignarVendedor, alert],
  );

  if (loading && prospectos.length === 0) {
    return <LoadingScreen message='Cargando prospectos...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-4'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-crm-start to-crm-end rounded-xl shadow-lg shadow-crm-start/25'>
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
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-start to-crm-end text-white rounded-xl shadow-lg shadow-crm-start/20 transition-all hover:shadow-xl hover:shadow-crm-start/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nuevo Prospecto
          </button>
        </div>
      </div>

      <ProspectosKpiHeader kpis={kpis} />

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

      {/* Cuerpo: lista + panel (desktop, ≥lg) */}
      <Card className='p-0 overflow-hidden'>
        <div className='flex flex-col lg:flex-row lg:h-[calc(100vh-360px)] lg:min-h-[420px]'>
          <div className='lg:w-[38%] lg:border-r border-gray-200 dark:border-gray-700 lg:overflow-hidden'>
            <ProspectoListaCompacta
              prospectos={filtered}
              selectedId={selectedId}
              onSelect={handleSelect}
              loading={loading}
              error={error}
              hasActiveFilters={Boolean(
                search || filtroEstatus || filtroVendedor || filtroRegion,
              )}
              onRetry={() => fetchProspectos()}
              onCreate={handleCreate}
              pagination={pagination}
              onPageChange={(page) => fetchProspectos({ page })}
            />
          </div>
          <div className='hidden lg:block lg:flex-1 lg:overflow-hidden'>
            <ProspectoDetallePanel
              prospecto={selectedProspecto}
              vendedores={vendedores}
              regiones={regiones}
              onEdit={handleEditSelected}
              onAsignarVendedor={() => setAsignarOpen(true)}
              onConvertir={handleConvertir}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </Card>

      {/* Panel como slide-over de pantalla completa en mobile (<lg) */}
      {mobilePanelOpen && selectedProspecto && (
        <div className='fixed inset-0 z-30 lg:hidden bg-white dark:bg-gray-800'>
          <ProspectoDetallePanel
            prospecto={selectedProspecto}
            vendedores={vendedores}
            regiones={regiones}
            onEdit={handleEditSelected}
            onAsignarVendedor={() => setAsignarOpen(true)}
            onConvertir={handleConvertir}
            onDelete={handleDelete}
            onClose={() => setMobilePanelOpen(false)}
          />
        </div>
      )}

      {/* Modales */}
      <ProspectoFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        prospecto={modalMode === "edit" ? selectedProspecto : null}
        vendedores={vendedores}
        regiones={regiones}
        zonasFiltradas={zonasFiltradas}
        bodegasFiltradas={bodegasFiltradas}
      />

      <AsignarVendedorModal
        isOpen={asignarOpen}
        onClose={() => setAsignarOpen(false)}
        onSave={handleAsignarSave}
        prospecto={selectedProspecto}
        vendedores={vendedores}
      />
    </div>
  );
}

export default ProspectosView;

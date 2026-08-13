import { useState, useMemo, useCallback } from "react";
import { Plus, RefreshCw } from "lucide-react";

import { useEmpresasExternas } from "../../../../hooks/crm/empresas-externas/useEmpresasExternas";
import { useEmpresaExternaKpis } from "../../../../hooks/crm/empresas-externas/useEmpresaExternaKpis";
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
  EmpresaExternaFormModal,
  EmpresasExternasKpiHeader,
  EmpresaExternaListaCompacta,
  EmpresaExternaDetallePanel,
} from "../../../../components/crm/empresas-externas";

/**
 * EmpresasExternasView
 * Layout lista+panel lateral, mismo patrón que Prospectos/Clientes, con el
 * acento de marca propio de Empresas Externas (crm-externas-start/end).
 * Sin filtros de estatus/vendedor/región (la entidad no los tiene) — solo
 * búsqueda libre.
 */
export function EmpresasExternasView() {
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    empresas,
    pagination,
    loading,
    error,
    fetchEmpresas,
    createEmpresa,
    updateEmpresa,
    deleteEmpresa,
  } = useEmpresasExternas();

  const kpis = useEmpresaExternaKpis(empresas);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // 'create' | 'edit'

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return empresas;
    return empresas.filter(
      (e) =>
        e.razon_social?.toLowerCase().includes(term) ||
        e.rfc?.toLowerCase().includes(term) ||
        e.industria?.toLowerCase().includes(term),
    );
  }, [empresas, search]);

  const selectedEmpresa = useMemo(
    () => empresas.find((e) => String(e.id) === String(selectedId)) || null,
    [empresas, selectedId],
  );

  // ── Handlers ─────────────────────────────────────────────
  const handleSelect = useCallback((e) => {
    setSelectedId(e.id);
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
    async (empresa) => {
      const confirmed = await confirmDelete(empresa.razon_social);
      if (!confirmed) return;
      try {
        await deleteEmpresa(empresa.id);
        alert.success("Empresa externa eliminada correctamente");
        if (String(empresa.id) === String(selectedId)) {
          setSelectedId(null);
          setMobilePanelOpen(false);
        }
      } catch (err) {
        alert.error(err.message || "Error al eliminar la empresa");
      }
    },
    [confirmDelete, deleteEmpresa, alert, selectedId],
  );

  const handleSave = useCallback(
    async (payload) => {
      if (modalMode === "edit" && !selectedEmpresa) {
        alert.error(
          "Esta empresa ya no está disponible; cierra el formulario e inténtalo de nuevo.",
        );
        return;
      }
      try {
        if (modalMode === "edit") {
          await updateEmpresa(selectedEmpresa.id, payload);
          alert.success("Empresa actualizada correctamente");
        } else {
          await createEmpresa(payload);
          alert.success("Empresa creada correctamente");
        }
        setModalOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar la empresa");
        throw err;
      }
    },
    [modalMode, selectedEmpresa, updateEmpresa, createEmpresa, alert],
  );

  if (loading && empresas.length === 0) {
    return <LoadingScreen message='Cargando empresas externas...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-4'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-crm-externas-start to-crm-externas-end rounded-xl shadow-lg shadow-crm-externas-start/25'>
            <DynamicIcon
              name={submodule?.icon || "Building2"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Empresas Externas"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {pagination.total || empresas.length} empresas registradas
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => fetchEmpresas()}
            className='p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            title='Recargar'
            aria-label='Recargar'
          >
            <RefreshCw className='w-5 h-5' />
          </button>
          <button
            onClick={handleCreate}
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-crm-externas-start to-crm-externas-end text-white rounded-xl shadow-lg shadow-crm-externas-start/20 transition-all hover:shadow-xl hover:shadow-crm-externas-start/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nueva Empresa
          </button>
        </div>
      </div>

      <EmpresasExternasKpiHeader kpis={kpis} />

      {/* Toolbar */}
      <Card className='p-4'>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder='Buscar por razón social, RFC o industria...'
        />
      </Card>

      {/* Cuerpo: lista + panel (desktop, ≥lg) */}
      <Card className='p-0 overflow-hidden'>
        <div className='flex flex-col lg:flex-row lg:h-[calc(100vh-360px)] lg:min-h-[420px]'>
          <div className='lg:w-[38%] lg:border-r border-gray-200 dark:border-gray-700 lg:overflow-hidden'>
            <EmpresaExternaListaCompacta
              empresas={filtered}
              selectedId={selectedId}
              onSelect={handleSelect}
              loading={loading}
              error={error}
              hasActiveFilters={Boolean(search)}
              onRetry={() => fetchEmpresas()}
              onCreate={handleCreate}
              pagination={pagination}
              onPageChange={(page) => fetchEmpresas({ page })}
            />
          </div>
          <div className='hidden lg:block lg:flex-1 lg:overflow-hidden'>
            <EmpresaExternaDetallePanel
              empresa={selectedEmpresa}
              onEdit={handleEditSelected}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </Card>

      {/* Panel como slide-over de pantalla completa en mobile (<lg) */}
      {mobilePanelOpen && selectedEmpresa && (
        <div className='fixed inset-0 z-30 lg:hidden bg-white dark:bg-gray-800'>
          <EmpresaExternaDetallePanel
            empresa={selectedEmpresa}
            onEdit={handleEditSelected}
            onDelete={handleDelete}
            onClose={() => setMobilePanelOpen(false)}
          />
        </div>
      )}

      {/* Modal */}
      <EmpresaExternaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        empresa={modalMode === "edit" ? selectedEmpresa : null}
      />
    </div>
  );
}

export default EmpresasExternasView;

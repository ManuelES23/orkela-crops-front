import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Building2,
  Users2,
  Activity,
  Globe,
  RefreshCw,
  FileText,
} from "lucide-react";

import { useEmpresasExternas } from "../../../../hooks/crm/empresas-externas/useEmpresasExternas";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import {
  Card,
  SearchBar,
  DynamicIcon,
  LoadingScreen,
} from "../../../../components/sistema";
import { EmpresaExternaFormModal } from "../../../../components/crm/empresas-externas";
import { ContactosModal } from "../../../../components/crm/contactos";
import { ActividadesTimelineModal } from "../../../../components/crm/actividades";

export function EmpresasExternasView() {
  const { submodule } = useWorkspace();
  const { confirmDelete } = useConfirm();
  const alert = useAlert();

  const {
    empresas,
    pagination,
    loading,
    fetchEmpresas,
    createEmpresa,
    updateEmpresa,
    deleteEmpresa,
  } = useEmpresasExternas();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [contactosOpen, setContactosOpen] = useState(false);
  const [actividadesOpen, setActividadesOpen] = useState(false);
  const [selected, setSelected] = useState(null);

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

  const handleCreate = useCallback(() => {
    setSelected(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((e) => {
    setSelected(e);
    setModalOpen(true);
  }, []);

  const handleContactos = useCallback((e) => {
    setSelected(e);
    setContactosOpen(true);
  }, []);

  const handleActividades = useCallback((e) => {
    setSelected(e);
    setActividadesOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (empresa) => {
      const ok = await confirmDelete(empresa.razon_social);
      if (!ok) return;
      try {
        await deleteEmpresa(empresa.id);
        alert.success("Empresa externa eliminada correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar la empresa");
      }
    },
    [confirmDelete, deleteEmpresa, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateEmpresa(selected.id, payload);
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
    [selected, updateEmpresa, createEmpresa, alert],
  );

  if (loading && empresas.length === 0) {
    return <LoadingScreen message='Cargando empresas externas...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/25'>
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
            className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5'
          >
            <Plus className='w-5 h-5' />
            Nueva Empresa
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder='Buscar por razón social, RFC o industria...'
        />
      </Card>

      {/* Tabla */}
      <Card>
        {filtered.length === 0 ? (
          <div className='p-12 text-center'>
            <Building2 className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
              {search
                ? "No se encontraron empresas con esos criterios"
                : "No hay empresas externas registradas"}
            </h3>
            {!search && (
              <button
                onClick={handleCreate}
                className='mt-4 inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all mx-auto'
              >
                <Plus className='w-5 h-5' />
                Nueva Empresa
              </button>
            )}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b border-gray-200 dark:border-gray-700'>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Empresa
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    RFC
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Industria
                  </th>
                  <th className='text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Sitio web
                  </th>
                  <th className='text-center py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Contactos
                  </th>
                  <th className='text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-400'>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <motion.tr
                    key={e.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
                  >
                    <td className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <Building2 className='w-4 h-4 text-blue-500' />
                        <span className='font-medium text-gray-900 dark:text-white'>
                          {e.razon_social}
                        </span>
                      </div>
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300 font-mono'>
                      {e.rfc || "—"}
                    </td>
                    <td className='py-3 px-4 text-sm text-gray-700 dark:text-gray-300'>
                      {e.industria || "—"}
                    </td>
                    <td className='py-3 px-4 text-sm'>
                      {e.sitio_web ? (
                        <a
                          href={
                            e.sitio_web.startsWith("http")
                              ? e.sitio_web
                              : `https://${e.sitio_web}`
                          }
                          target='_blank'
                          rel='noopener noreferrer'
                          className='flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline'
                        >
                          <Globe className='w-3.5 h-3.5' />
                          {e.sitio_web}
                        </a>
                      ) : (
                        <span className='text-gray-400'>—</span>
                      )}
                    </td>
                    <td className='py-3 px-4 text-center'>
                      <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'>
                        <Users2 className='w-3 h-3' />
                        {e.contactos?.length ?? 0}
                      </span>
                    </td>
                    <td className='py-3 px-4'>
                      <div className='flex justify-end gap-2'>
                        <button
                          onClick={() => handleContactos(e)}
                          className='p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400 transition-colors'
                          title='Contactos'
                        >
                          <Users2 className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleActividades(e)}
                          className='p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400 transition-colors'
                          title='Actividades'
                        >
                          <Activity className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleEdit(e)}
                          className='p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-4 h-4' />
                        </button>
                        <button
                          onClick={() => handleDelete(e)}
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

        {pagination.lastPage > 1 && (
          <div className='flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700'>
            <span className='text-sm text-gray-500 dark:text-gray-400'>
              Página {pagination.currentPage} de {pagination.lastPage}
            </span>
            <div className='flex gap-2'>
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  fetchEmpresas({ page: pagination.currentPage - 1 })
                }
                className='px-3 py-1.5 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-40'
              >
                Anterior
              </button>
              <button
                disabled={pagination.currentPage >= pagination.lastPage}
                onClick={() =>
                  fetchEmpresas({ page: pagination.currentPage + 1 })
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
      <EmpresaExternaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        empresa={selected}
      />

      <ContactosModal
        isOpen={contactosOpen}
        onClose={() => setContactosOpen(false)}
        entidadTipo='empresa_externa'
        entidadId={selected?.id}
        entidadNombre={selected?.razon_social}
      />

      <ActividadesTimelineModal
        isOpen={actividadesOpen}
        onClose={() => setActividadesOpen(false)}
        entidadTipo='empresa_externa'
        entidadId={selected?.id}
        entidadNombre={selected?.razon_social}
      />
    </div>
  );
}

export default EmpresasExternasView;

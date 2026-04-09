import React, { useState, useEffect } from "react";
import { useEnterprises, useEntityAccess } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { motion, AnimatePresence } from "framer-motion";
import { Modal } from "../../components/sistema";
import {
  Building2,
  Warehouse,
  Search,
  Share2,
  Trash2,
  Eye,
  Edit3,
  ChevronDown,
  ArrowRightLeft,
  Check,
} from "lucide-react";

const EntityAccess = () => {
  const { enterprises, loading: enterprisesLoading } = useEnterprises();
  const {
    entities,
    availableEntities,
    loading,
    loadEntities,
    loadAvailable,
    shareEntities,
    revokeAccess,
    updateAccessLevel,
  } = useEntityAccess();

  const alert = useAlert();
  const { confirmDelete, confirmAction } = useConfirm();

  const [selectedEnterprise, setSelectedEnterprise] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedToShare, setSelectedToShare] = useState([]);
  const [shareAccessLevel, setShareAccessLevel] = useState("write");

  // Cargar entidades al seleccionar empresa
  useEffect(() => {
    if (selectedEnterprise) {
      loadEntities(selectedEnterprise.id);
    }
  }, [selectedEnterprise, loadEntities]);

  const handleOpenShareModal = async () => {
    if (!selectedEnterprise) return;
    await loadAvailable(selectedEnterprise.id);
    setSelectedToShare([]);
    setShareAccessLevel("write");
    setShowShareModal(true);
  };

  const handleShare = async () => {
    if (selectedToShare.length === 0) {
      alert.warning("Selecciona al menos una entidad");
      return;
    }
    try {
      await shareEntities(
        selectedEnterprise.id,
        selectedToShare,
        shareAccessLevel,
      );
      alert.success(
        `${selectedToShare.length} entidad(es) compartida(s) exitosamente`,
      );
      setShowShareModal(false);
      setSelectedToShare([]);
    } catch (err) {
      alert.error(err.message || "Error al compartir entidades");
    }
  };

  const handleRevoke = async (entity) => {
    const confirmed = await confirmDelete(
      `¿Revocar acceso de "${selectedEnterprise.name}" a "${entity.name}"?`,
    );
    if (!confirmed) return;
    try {
      await revokeAccess(selectedEnterprise.id, entity.id);
      alert.success("Acceso revocado");
    } catch (err) {
      alert.error(err.message || "Error al revocar acceso");
    }
  };

  const handleToggleAccess = async (entity) => {
    const newLevel = entity.accessLevel === "write" ? "read" : "write";
    const label = newLevel === "write" ? "Lectura y Escritura" : "Solo Lectura";
    const confirmed = await confirmAction(
      `¿Cambiar acceso de "${entity.name}" a ${label}?`,
    );
    if (!confirmed) return;
    try {
      await updateAccessLevel(selectedEnterprise.id, entity.id, newLevel);
      alert.success(`Acceso actualizado a ${label}`);
    } catch (err) {
      alert.error(err.message || "Error al actualizar acceso");
    }
  };

  const toggleShareSelect = (entityId) => {
    setSelectedToShare((prev) =>
      prev.includes(entityId)
        ? prev.filter((id) => id !== entityId)
        : [...prev, entityId],
    );
  };

  const filteredEntities = entities.filter(
    (e) =>
      e.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.branch?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.ownerEnterprise?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const ownEntities = filteredEntities.filter((e) => e.isOwn);
  const externalEntities = filteredEntities.filter((e) => !e.isOwn);

  return (
    <div>
      {/* Header */}
      <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6'>
        <div>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <ArrowRightLeft className='w-7 h-7 text-blue-500' />
            Acceso de Entidades
          </h1>
          <p className='text-gray-500 dark:text-gray-400 text-sm mt-1'>
            Gestiona qué almacenes y plantas son visibles entre empresas
          </p>
        </div>
      </div>

      {/* Selector de empresa */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 mb-6 border border-gray-200 dark:border-gray-700'>
        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
          Seleccionar Empresa
        </label>
        <div className='relative'>
          <select
            className='w-full md:w-96 appearance-none bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2.5 pr-10 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            value={selectedEnterprise?.id || ""}
            onChange={(e) => {
              const ent = enterprises.find(
                (en) => String(en.id) === e.target.value,
              );
              setSelectedEnterprise(ent || null);
              setSearchTerm("");
            }}
            disabled={enterprisesLoading}
          >
            <option value=''>-- Selecciona una empresa --</option>
            {enterprises.map((ent) => (
              <option key={ent.id} value={ent.id}>
                {ent.name}
              </option>
            ))}
          </select>
          <ChevronDown className='absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none' />
        </div>
      </div>

      {/* Contenido principal */}
      {selectedEnterprise && (
        <>
          {/* Toolbar */}
          <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4'>
            <div className='relative flex-1 max-w-md'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Buscar entidades...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              />
            </div>
            <button
              onClick={handleOpenShareModal}
              className='flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors'
            >
              <Share2 className='w-4 h-4' />
              Compartir Entidades
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className='flex justify-center py-12'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500' />
            </div>
          )}

          {/* Entidades propias */}
          {!loading && (
            <>
              <div className='mb-6'>
                <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3 flex items-center gap-2'>
                  <Building2 className='w-5 h-5 text-green-500' />
                  Entidades Propias ({ownEntities.length})
                </h2>
                {ownEntities.length === 0 ? (
                  <p className='text-gray-400 text-sm py-4'>
                    Esta empresa no tiene entidades propias
                  </p>
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
                    {ownEntities.map((entity, idx) => (
                      <EntityCard
                        key={entity.id}
                        entity={entity}
                        index={idx}
                        isOwn={true}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Entidades externas */}
              <div>
                <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3 flex items-center gap-2'>
                  <Share2 className='w-5 h-5 text-blue-500' />
                  Entidades Compartidas ({externalEntities.length})
                </h2>
                {externalEntities.length === 0 ? (
                  <p className='text-gray-400 text-sm py-4'>
                    No hay entidades externas compartidas con esta empresa
                  </p>
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
                    {externalEntities.map((entity, idx) => (
                      <EntityCard
                        key={entity.id}
                        entity={entity}
                        index={idx}
                        isOwn={false}
                        onToggleAccess={() => handleToggleAccess(entity)}
                        onRevoke={() => handleRevoke(entity)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* Modal compartir */}
      {showShareModal && (
        <Modal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          title='Compartir Entidades'
          maxWidth='max-w-2xl'
        >
          <div className='space-y-4'>
            {/* Nivel de acceso */}
            <div>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                Nivel de Acceso
              </label>
              <select
                value={shareAccessLevel}
                onChange={(e) => setShareAccessLevel(e.target.value)}
                className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm'
              >
                <option value='write'>Lectura y Escritura</option>
                <option value='read'>Solo Lectura</option>
              </select>
            </div>

            {/* Lista de entidades disponibles */}
            <div className='max-h-80 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg divide-y divide-gray-200 dark:divide-gray-600'>
              {availableEntities.length === 0 ? (
                <p className='text-gray-400 text-sm text-center py-8'>
                  No hay entidades disponibles para compartir
                </p>
              ) : (
                availableEntities.map((entity) => (
                  <label
                    key={entity.id}
                    className='flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer'
                  >
                    <input
                      type='checkbox'
                      checked={selectedToShare.includes(entity.id)}
                      onChange={() => toggleShareSelect(entity.id)}
                      className='rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                    />
                    <div className='flex-1 min-w-0'>
                      <p className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                        {entity.name}
                      </p>
                      <p className='text-xs text-gray-500 truncate'>
                        {entity.ownerEnterprise} — {entity.branch} —{" "}
                        {entity.entityType}
                      </p>
                    </div>
                    <span className='text-xs text-gray-400'>{entity.code}</span>
                  </label>
                ))
              )}
            </div>

            {/* Acciones */}
            <div className='flex justify-end gap-3 pt-2'>
              <button
                type='button'
                onClick={() => setShowShareModal(false)}
                className='px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg'
              >
                Cancelar
              </button>
              <button
                type='button'
                onClick={handleShare}
                disabled={selectedToShare.length === 0}
                className='flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg'
              >
                <Check className='w-4 h-4' />
                Compartir ({selectedToShare.length})
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

/**
 * Card de entidad con info y acciones
 */
const EntityCard = ({ entity, index, isOwn, onToggleAccess, onRevoke }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow'
    >
      <div className='flex items-start justify-between mb-3'>
        <div className='flex items-center gap-2'>
          <div
            className='w-8 h-8 rounded-lg flex items-center justify-center'
            style={{
              backgroundColor: entity.entityTypeColor
                ? `${entity.entityTypeColor}20`
                : "#e5e7eb",
            }}
          >
            <Warehouse
              className='w-4 h-4'
              style={{ color: entity.entityTypeColor || "#6b7280" }}
            />
          </div>
          <div>
            <h3 className='font-semibold text-gray-800 dark:text-white text-sm'>
              {entity.name}
            </h3>
            <p className='text-xs text-gray-400'>{entity.code}</p>
          </div>
        </div>

        {/* Badge de acceso */}
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            isOwn
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : entity.accessLevel === "write"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
          }`}
        >
          {isOwn
            ? "Propia"
            : entity.accessLevel === "write"
              ? "R/W"
              : "Solo lectura"}
        </span>
      </div>

      {/* Info */}
      <div className='text-xs text-gray-500 dark:text-gray-400 space-y-1 mb-3'>
        <p>
          <span className='font-medium'>Sucursal:</span> {entity.branch}
        </p>
        {!isOwn && (
          <p>
            <span className='font-medium'>Empresa:</span>{" "}
            {entity.ownerEnterprise}
          </p>
        )}
        {entity.entityType && (
          <p>
            <span className='font-medium'>Tipo:</span> {entity.entityType}
          </p>
        )}
      </div>

      {/* Acciones (solo para entidades externas) */}
      {!isOwn && (
        <div className='flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-700'>
          <button
            onClick={onToggleAccess}
            className='flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-colors'
            title='Cambiar nivel de acceso'
          >
            {entity.accessLevel === "write" ? (
              <>
                <Eye className='w-3.5 h-3.5' />
                Cambiar a lectura
              </>
            ) : (
              <>
                <Edit3 className='w-3.5 h-3.5' />
                Cambiar a escritura
              </>
            )}
          </button>
          <button
            onClick={onRevoke}
            className='flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors'
            title='Revocar acceso'
          >
            <Trash2 className='w-3.5 h-3.5' />
            Revocar
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default EntityAccess;

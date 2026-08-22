import React, { useState, useEffect, useMemo } from "react";
import ReactModal from "react-modal";
import { useEnterprises, useEntityAccess } from "../../hooks/admin";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { SearchableSelect } from "../../components/sistema";
import { brand } from "../../brand.config.js";
import {
  Building2,
  Warehouse,
  Search,
  Share2,
  Trash2,
  Eye,
  Edit3,
  ArrowRightLeft,
  Check,
  X,
  Boxes,
} from "lucide-react";
import "../../components/sistema/Modal.css";

const HEADER_BLOB_A = "42% 58% 63% 37% / 41% 44% 56% 59%";
const HEADER_BLOB_B = "58% 42% 37% 63% / 55% 60% 40% 45%";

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
  const shouldReduceMotion = useReducedMotion();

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

  // KPIs de contexto del header, sobre el total real de la empresa seleccionada
  // (no el subconjunto filtrado por búsqueda).
  const kpis = useMemo(() => {
    const own = entities.filter((e) => e.isOwn).length;
    const external = entities.filter((e) => !e.isOwn);
    const write = external.filter((e) => e.accessLevel === "write").length;
    const readOnly = external.filter((e) => e.accessLevel === "read").length;
    return { own, shared: external.length, write, readOnly };
  }, [entities]);

  const enterpriseOptions = enterprises.map((ent) => ({
    value: ent.id,
    label: ent.name,
  }));

  return (
    <div className='space-y-6'>
      {/* Header con contexto inmediato (KPIs) y blob decorativo de marca */}
      <div className='relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 sm:p-7'>
        <span
          aria-hidden='true'
          className='mark-aura absolute -top-16 -right-10 pointer-events-none'
          style={{
            width: 260,
            height: 260,
            background: "var(--color-brand-500)",
            opacity: 0.14,
            borderRadius: HEADER_BLOB_B,
            filter: "blur(30px)",
            "--mark-a": HEADER_BLOB_A,
            "--mark-b": HEADER_BLOB_B,
          }}
        />

        <div className='relative flex items-center gap-3'>
          <div className='p-2.5 bg-linear-to-br from-brand-500 to-brand-600 rounded-xl shadow-lg shadow-brand-500/20'>
            <ArrowRightLeft className='w-6 h-6 text-white' />
          </div>
          <div>
            <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
              Acceso de Entidades
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              Gestiona qué almacenes y plantas son visibles entre empresas
            </p>
          </div>
        </div>

        {selectedEnterprise && (
          <div className='relative grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6'>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-brand-700 dark:text-brand-400 tabular-nums'>
                {kpis.own}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Entidades propias
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.shared}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Compartidas con la empresa
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.write}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Lectura y escritura
              </span>
            </div>
            <div className='rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/40 px-4 py-3'>
              <span className='block font-display text-2xl font-semibold text-gray-900 dark:text-white tabular-nums'>
                {kpis.readOnly}
              </span>
              <span className='text-xs text-gray-500 dark:text-gray-400'>
                Solo lectura
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Selector de empresa */}
      <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-5'>
        <label
          htmlFor='entity-access-enterprise'
          className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
        >
          Seleccionar Empresa
        </label>
        <div className='max-w-md'>
          <SearchableSelect
            inputId='entity-access-enterprise'
            options={enterpriseOptions}
            value={selectedEnterprise?.id ?? ""}
            onChange={(value) => {
              const ent = enterprises.find((en) => String(en.id) === String(value));
              setSelectedEnterprise(ent || null);
              setSearchTerm("");
            }}
            placeholder='Selecciona una empresa...'
            isDisabled={enterprisesLoading}
            isLoading={enterprisesLoading}
            accent={brand.primaryColor}
          />
        </div>
      </div>

      {/* Contenido principal */}
      {selectedEnterprise && (
        <>
          {/* Toolbar */}
          <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3'>
            <div className='relative flex-1 max-w-md w-full'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Buscar entidades...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label='Buscar entidades por nombre, código o sucursal'
                className='w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors'
              />
            </div>
            <motion.button
              onClick={handleOpenShareModal}
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              className='flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 shrink-0'
            >
              <Share2 className='w-4 h-4' />
              Compartir Entidades
            </motion.button>
          </div>

          {/* Loading: skeleton de tarjetas en vez de spinner genérico */}
          {loading && (
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 animate-pulse'
                >
                  <div className='flex items-center gap-2 mb-3'>
                    <div className='w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 shrink-0' />
                    <div className='flex-1 space-y-2'>
                      <div className='h-3.5 w-2/3 rounded bg-gray-200 dark:bg-gray-700' />
                      <div className='h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700' />
                    </div>
                  </div>
                  <div className='h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700' />
                </div>
              ))}
            </div>
          )}

          {/* Entidades propias */}
          {!loading && (
            <>
              <div className='space-y-3'>
                <h2 className='font-display text-lg font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2'>
                  <Building2 className='w-5 h-5 text-emerald-500' />
                  Entidades Propias ({ownEntities.length})
                </h2>
                {ownEntities.length === 0 ? (
                  <div className='flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 py-4 px-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-700'>
                    <Boxes className='w-5 h-5 text-gray-400 shrink-0' />
                    Esta empresa no tiene entidades propias
                  </div>
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
                    {ownEntities.map((entity, idx) => (
                      <EntityCard
                        key={entity.id}
                        entity={entity}
                        index={idx}
                        isOwn={true}
                        shouldReduceMotion={shouldReduceMotion}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Entidades externas */}
              <div className='space-y-3'>
                <h2 className='font-display text-lg font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2'>
                  <Share2 className='w-5 h-5 text-brand-500' />
                  Entidades Compartidas ({externalEntities.length})
                </h2>
                {externalEntities.length === 0 ? (
                  <div className='flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 py-4 px-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-700'>
                    <Boxes className='w-5 h-5 text-gray-400 shrink-0' />
                    No hay entidades externas compartidas con esta empresa
                  </div>
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
                    {externalEntities.map((entity, idx) => (
                      <EntityCard
                        key={entity.id}
                        entity={entity}
                        index={idx}
                        isOwn={false}
                        shouldReduceMotion={shouldReduceMotion}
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
      <ShareEntitiesModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        availableEntities={availableEntities}
        selectedToShare={selectedToShare}
        onToggleSelect={toggleShareSelect}
        shareAccessLevel={shareAccessLevel}
        onChangeAccessLevel={setShareAccessLevel}
        onShare={handleShare}
        shouldReduceMotion={shouldReduceMotion}
      />
    </div>
  );
};

/**
 * Modal para compartir entidades disponibles con la empresa seleccionada.
 */
const ShareEntitiesModal = ({
  isOpen,
  onClose,
  availableEntities,
  selectedToShare,
  onToggleSelect,
  shareAccessLevel,
  onChangeAccessLevel,
  onShare,
  shouldReduceMotion,
}) => {
  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
      contentLabel='Compartir Entidades'
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 28 }
            }
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-auto overflow-hidden max-h-[90vh] flex flex-col'
          >
            {/* Header */}
            <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-brand-50 to-brand-100/50 dark:from-gray-800 dark:to-gray-700 shrink-0'>
              <h2 className='font-display text-xl font-semibold text-gray-900 dark:text-white'>
                Compartir Entidades
              </h2>
              <button
                onClick={onClose}
                className='p-2 hover:bg-white/60 dark:hover:bg-white/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
                aria-label='Cerrar'
              >
                <X className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </button>
            </div>

            <div className='overflow-y-auto flex-1 p-6 space-y-4'>
              {/* Nivel de acceso */}
              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5'>
                  Nivel de Acceso
                </label>
                <select
                  value={shareAccessLevel}
                  onChange={(e) => onChangeAccessLevel(e.target.value)}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-colors'
                >
                  <option value='write'>Lectura y Escritura</option>
                  <option value='read'>Solo Lectura</option>
                </select>
              </div>

              {/* Lista de entidades disponibles */}
              <div className='max-h-80 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg divide-y divide-gray-200 dark:divide-gray-700'>
                {availableEntities.length === 0 ? (
                  <p className='text-gray-400 dark:text-gray-500 text-sm text-center py-8'>
                    No hay entidades disponibles para compartir
                  </p>
                ) : (
                  availableEntities.map((entity) => (
                    <label
                      key={entity.id}
                      className='flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors'
                    >
                      <input
                        type='checkbox'
                        checked={selectedToShare.includes(entity.id)}
                        onChange={() => onToggleSelect(entity.id)}
                        className='w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-brand-600 focus:ring-brand-500'
                      />
                      <div className='flex-1 min-w-0'>
                        <p className='text-sm font-medium text-gray-800 dark:text-white truncate'>
                          {entity.name}
                        </p>
                        <p className='text-xs text-gray-500 dark:text-gray-400 truncate'>
                          {entity.ownerEnterprise} — {entity.branch} —{" "}
                          {entity.entityType}
                        </p>
                      </div>
                      <span className='text-xs text-gray-400 dark:text-gray-500 shrink-0'>
                        {entity.code}
                      </span>
                    </label>
                  ))
                )}
              </div>

              {/* Acciones */}
              <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
                <button
                  type='button'
                  onClick={onClose}
                  className='px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors'
                >
                  Cancelar
                </button>
                <button
                  type='button'
                  onClick={onShare}
                  disabled={selectedToShare.length === 0}
                  className='flex items-center gap-2 px-4 py-2 text-sm bg-linear-to-r from-brand-500 to-brand-600 text-white rounded-lg shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                >
                  <Check className='w-4 h-4' />
                  Compartir ({selectedToShare.length})
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ReactModal>
  );
};

/**
 * Card de entidad con info y acciones
 */
const EntityCard = ({
  entity,
  index,
  isOwn,
  shouldReduceMotion,
  onToggleAccess,
  onRevoke,
}) => {
  return (
    <motion.div
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ delay: shouldReduceMotion ? 0 : index * 0.04 }}
      className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow'
    >
      <div className='flex items-start justify-between gap-2 mb-3'>
        <div className='flex items-center gap-2 min-w-0'>
          <div
            className='w-8 h-8 rounded-lg flex items-center justify-center shrink-0'
            style={{
              backgroundColor: entity.entityTypeColor
                ? `${entity.entityTypeColor}20`
                : "var(--color-brand-100)",
            }}
          >
            <Warehouse
              className='w-4 h-4'
              style={{ color: entity.entityTypeColor || "var(--color-brand-600)" }}
            />
          </div>
          <div className='min-w-0'>
            <h3 className='font-semibold text-gray-900 dark:text-white text-sm truncate'>
              {entity.name}
            </h3>
            <p className='text-xs text-gray-400 dark:text-gray-500'>{entity.code}</p>
          </div>
        </div>

        {/* Badge de acceso */}
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
            isOwn
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
              : entity.accessLevel === "write"
                ? "bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-400"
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
          <span className='font-medium text-gray-600 dark:text-gray-300'>
            Sucursal:
          </span>{" "}
          {entity.branch}
        </p>
        {!isOwn && (
          <p>
            <span className='font-medium text-gray-600 dark:text-gray-300'>
              Empresa:
            </span>{" "}
            {entity.ownerEnterprise}
          </p>
        )}
        {entity.entityType && (
          <p>
            <span className='font-medium text-gray-600 dark:text-gray-300'>
              Tipo:
            </span>{" "}
            {entity.entityType}
          </p>
        )}
      </div>

      {/* Acciones (solo para entidades externas) */}
      {!isOwn && (
        <div className='flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-700'>
          <button
            onClick={onToggleAccess}
            className='flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500'
            title='Cambiar nivel de acceso'
            aria-label={`Cambiar nivel de acceso de ${entity.name}`}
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
            className='flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500'
            title='Revocar acceso'
            aria-label={`Revocar acceso a ${entity.name}`}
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

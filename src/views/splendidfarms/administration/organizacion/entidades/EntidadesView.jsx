import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { useEntities } from "../../../../../hooks/splendidfarms/administration/organizacion/useEntities";
import { useBranches } from "../../../../../hooks/splendidfarms/administration/organizacion/useBranches";
import { useEntityTypes } from "../../../../../hooks/splendidfarms/administration/organizacion/useEntityTypes";
import { useCultivos } from "../../../../../hooks/splendidfarms/administration/agricola/cultivos/useCultivos";
import { Modal, DynamicIcon, Badge } from "../../../../../components/sistema";

export const EntidadesView = () => {
  const {
    entities,
    loading,
    createEntity,
    updateEntity,
    deleteEntity,
    fetchExternalOptions,
    linkEntity,
    unlinkEntity,
  } = useEntities();
  const { branches } = useBranches();
  const { entityTypes } = useEntityTypes();
  const { cultivos } = useCultivos();
  const { submodule, enterprise } = useWorkspace();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [useExistingExternal, setUseExistingExternal] = useState(false);
  const [externalOptions, setExternalOptions] = useState([]);
  const [loadingExternalOptions, setLoadingExternalOptions] = useState(false);
  const lastExternalFetchKeyRef = useRef(null);
  const [formData, setFormData] = useState({
    branchId: "",
    entityTypeId: "",
    externalSourceEntityId: "",
    code: "",
    abbreviation: "",
    name: "",
    description: "",
    location: "",
    responsible: "",
    areaM2: "",
    isActive: true,
    isExternal: false,
    usaHidrotermico: false,
    cultivoIds: [],
    ownerCompany: "",
    contactPerson: "",
    contactPhone: "",
    contactEmail: "",
    contractNumber: "",
    contractStartDate: "",
    contractEndDate: "",
    contractNotes: "",
  });

  // Detectar si el tipo seleccionado es EMPAQUE para mostrar selector de cultivos
  const isEmpaque = useMemo(() => {
    if (!formData.entityTypeId) return false;
    const tipo = entityTypes.find(
      (t) => String(t.id) === String(formData.entityTypeId),
    );
    return tipo?.code === "EMPAQUE" || tipo?.slug === "empaque";
  }, [formData.entityTypeId, entityTypes]);

  const toggleCultivoId = (id) => {
    setFormData((prev) => {
      const ids = prev.cultivoIds.includes(id)
        ? prev.cultivoIds.filter((c) => c !== id)
        : [...prev.cultivoIds, id];
      return { ...prev, cultivoIds: ids };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    // ── Flujo de vínculo externo (solo crea entrada en pivot, sin copiar entidad) ──
    if (!selected && useExistingExternal) {
      if (!formData.externalSourceEntityId) {
        alert.error("Selecciona una entidad externa para vincular");
        return;
      }
      setSaving(true);
      try {
        await linkEntity(formData.externalSourceEntityId);
        alert.success("Entidad vinculada exitosamente");
        setShowModal(false);
        resetForm();
      } catch (err) {
        alert.error(err.message || "Error al vincular entidad");
      } finally {
        setSaving(false);
      }
      return;
    }

    setSaving(true);
    try {
      if (selected) {
        const { code, ...dataToUpdate } = formData;
        await updateEntity(selected.id, dataToUpdate);
        alert.success("Entidad actualizada");
      } else {
        const { code, ...dataToCreate } = formData;
        await createEntity(dataToCreate);
        alert.success("Entidad creada");
      }
      setShowModal(false);
      resetForm();
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    } finally {
      setSaving(false);
    }
  };

  const handleUnlink = async (entity) => {
    await confirmDelete(`Desvincular "${entity.name}"`, async () => {
      try {
        await unlinkEntity(entity.id);
        alert.success("Vínculo eliminado exitosamente");
      } catch (err) {
        alert.error(err.message || "Error al desvincular entidad");
        throw err;
      }
    });
  };

  const handleDelete = async (entity) => {
    await confirmDelete(entity.name, async () => {
      try {
        await deleteEntity(entity.id);
        alert.success("Entidad eliminada");
      } catch (err) {
        alert.error(
          "Error al eliminar: " + (err.message || "Error desconocido"),
        );
        throw err;
      }
    });
  };

  const openCreateModal = () => {
    resetForm();
    setUseExistingExternal(false);
    setExternalOptions([]);
    lastExternalFetchKeyRef.current = null;
    setSelected(null);
    setShowModal(true);
  };

  const openEditModal = (entity) => {
    setFormData({
      branchId: entity.branchId || entity.branch_id || "",
      entityTypeId: entity.entityTypeId || entity.entity_type_id || "",
      externalSourceEntityId:
        entity.metadata?.externalSourceEntityId ||
        entity.metadata?.external_source_entity_id ||
        "",
      code: entity.code || "",
      abbreviation: entity.abbreviation || "",
      name: entity.name || "",
      description: entity.description || "",
      location: entity.location || "",
      responsible: entity.responsible || "",
      areaM2: entity.areaM2 || entity.area_m2 || "",
      isActive: entity.isActive ?? entity.is_active ?? true,
      isExternal: entity.isExternal ?? entity.is_external ?? false,
      usaHidrotermico:
        entity.usaHidrotermico ?? entity.usa_hidrotermico ?? false,
      cultivoIds: (entity.cultivos || []).map((c) => c.id),
      ownerCompany: entity.ownerCompany || entity.owner_company || "",
      contactPerson: entity.contactPerson || entity.contact_person || "",
      contactPhone: entity.contactPhone || entity.contact_phone || "",
      contactEmail: entity.contactEmail || entity.contact_email || "",
      contractNumber: entity.contractNumber || entity.contract_number || "",
      contractStartDate:
        entity.contractStartDate || entity.contract_start_date || "",
      contractEndDate: entity.contractEndDate || entity.contract_end_date || "",
      contractNotes: entity.contractNotes || entity.contract_notes || "",
    });
    setSelected(entity);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      branchId: "",
      entityTypeId: "",
      externalSourceEntityId: "",
      code: "",
      abbreviation: "",
      name: "",
      description: "",
      location: "",
      responsible: "",
      areaM2: "",
      isActive: true,
      isExternal: false,
      usaHidrotermico: false,
      cultivoIds: [],
      ownerCompany: "",
      contactPerson: "",
      contactPhone: "",
      contactEmail: "",
      contractNumber: "",
      contractStartDate: "",
      contractEndDate: "",
      contractNotes: "",
    });
    lastExternalFetchKeyRef.current = null;
    setSelected(null);
  };

  useEffect(() => {
    const loadExternal = async () => {
      if (!showModal || !!selected || !useExistingExternal) return;

      const fetchKey = `${formData.entityTypeId || "all"}`;
      if (lastExternalFetchKeyRef.current === fetchKey) {
        return;
      }

      lastExternalFetchKeyRef.current = fetchKey;

      try {
        setLoadingExternalOptions(true);
        const data = await fetchExternalOptions(formData.entityTypeId || null);
        setExternalOptions(data);
      } catch (err) {
        alert.error(
          "No se pudieron cargar entidades externas: " +
            (err.message || "Error desconocido"),
        );
      } finally {
        setLoadingExternalOptions(false);
      }
    };

    loadExternal();
  }, [
    showModal,
    selected,
    useExistingExternal,
    formData.entityTypeId,
    fetchExternalOptions,
    alert,
  ]);

  const handleSelectExternal = (sourceEntityId) => {
    const selectedExternal = externalOptions.find(
      (opt) => String(opt.id) === String(sourceEntityId),
    );

    if (!selectedExternal) {
      setFormData((prev) => ({ ...prev, externalSourceEntityId: "" }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      externalSourceEntityId: String(selectedExternal.id),
      entityTypeId: selectedExternal.entityType?.id || prev.entityTypeId,
      name: selectedExternal.name || prev.name,
      description: selectedExternal.description || prev.description,
      location: selectedExternal.location || prev.location,
      responsible: selectedExternal.responsible || prev.responsible,
      areaM2: selectedExternal.areaM2 || prev.areaM2,
      isExternal: true,
      ownerCompany:
        selectedExternal.sourceEnterprise?.name || prev.ownerCompany,
      usaHidrotermico: selectedExternal.usaHidrotermico ?? prev.usaHidrotermico,
    }));
  };

  /** Entidad que viene del pivot de otra empresa (vínculo puro, sin copia). */
  const isLinkedExternalEntity = (entity) =>
    Boolean(entity.isLinkedExternal ?? entity.is_linked_external);

  const getOwnerEnterpriseName = (entity) =>
    entity.branch?.enterprise?.name ||
    entity.ownerCompany ||
    entity.owner_company ||
    enterprise?.name ||
    "Sin empresa";

  const getOwnerEnterpriseVariant = (entity) =>
    isLinkedExternalEntity(entity) ? "warning" : "info";

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-green-600'></div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <DynamicIcon
              name={submodule?.icon || "Building"}
              className='w-8 h-8 text-white'
            />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
              {submodule?.name || "Entidades"}
            </h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {entities?.length || 0} entidades registradas
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all'
        >
          <DynamicIcon name='Plus' className='w-5 h-5' />
          Nueva Entidad
        </button>
      </div>

      {/* Lista de Entidades */}
      {entities && entities.length > 0 ? (
        <div className='space-y-3'>
          {entities.map((entity, index) => {
            const entityType = entity.entityType || entity.entity_type;
            const branch = entity.branch;
            const isLinkedExternal = isLinkedExternalEntity(entity);

            return (
              <motion.div
                key={entity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-green-300 transition-all overflow-hidden group'
              >
                <div className='flex items-center gap-4 p-4'>
                  {/* ID Badge */}
                  <div className='shrink-0'>
                    <div className='w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-gray-200 dark:border-gray-700 group-hover:border-green-200 transition-colors'>
                      <span className='text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-green-600 transition-colors'>
                        #{entity.id}
                      </span>
                    </div>
                  </div>

                  {/* Icono del tipo de entidad */}
                  {entityType && (
                    <div className='shrink-0'>
                      <div
                        className='w-16 h-16 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform'
                        style={{ backgroundColor: entityType.color + "20" }}
                      >
                        <DynamicIcon
                          name={entityType.icon || "Building"}
                          className='w-8 h-8'
                          style={{ color: entityType.color }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Contenido principal */}
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2 mb-1'>
                      <h3 className='text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors'>
                        {entity.name}
                      </h3>
                      <span className='text-xs text-gray-500 dark:text-gray-400 font-medium'>
                        {entity.code}
                      </span>
                      {branch && (
                        <Badge variant='info'>
                          <DynamicIcon name='MapPin' className='w-3 h-3' />{" "}
                          {branch.name}
                        </Badge>
                      )}
                      <Badge variant={getOwnerEnterpriseVariant(entity)}>
                        <DynamicIcon name='Building2' className='w-3 h-3' />{" "}
                        {getOwnerEnterpriseName(entity)}
                      </Badge>
                      {entityType && (
                        <Badge
                          variant='default'
                          style={{
                            backgroundColor: entityType.color + "15",
                            color: entityType.color,
                          }}
                        >
                          {entityType.name}
                        </Badge>
                      )}
                      {(entity.isExternal ?? entity.is_external) && (
                        <Badge variant='warning'>
                          <DynamicIcon name='Building2' className='w-3 h-3' />{" "}
                          Externa
                        </Badge>
                      )}
                      {(entity.isActive ?? entity.is_active) ? (
                        <Badge variant='success'>Activa</Badge>
                      ) : (
                        <Badge variant='error'>Inactiva</Badge>
                      )}
                    </div>
                    <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600 dark:text-gray-400'>
                      {entity.description && (
                        <span className='truncate'>{entity.description}</span>
                      )}
                      {(entity.isExternal ?? entity.is_external) &&
                        (entity.ownerCompany || entity.owner_company) && (
                          <>
                            <span>•</span>
                            <span className='flex items-center gap-1 font-medium text-orange-600'>
                              <DynamicIcon
                                name='Building2'
                                className='w-3 h-3'
                              />{" "}
                              Vinculada desde {getOwnerEnterpriseName(entity)}
                            </span>
                          </>
                        )}
                      {entity.location && (
                        <>
                          <span>•</span>
                          <span className='flex items-center gap-1'>
                            <DynamicIcon name='MapPin' className='w-3 h-3' />{" "}
                            {entity.location}
                          </span>
                        </>
                      )}
                      {(entity.areaM2 || entity.area_m2) && (
                        <>
                          <span>•</span>
                          <span>{entity.areaM2 || entity.area_m2} m²</span>
                        </>
                      )}
                      {entity.responsible && (
                        <>
                          <span>•</span>
                          <span className='flex items-center gap-1'>
                            <DynamicIcon name='User' className='w-3 h-3' />{" "}
                            {entity.responsible}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className='shrink-0 flex items-center gap-2'>
                    {isLinkedExternal ? (
                      <button
                        onClick={() => handleUnlink(entity)}
                        title='Quitar vínculo'
                        className='flex items-center gap-2 px-4 py-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-transparent hover:border-amber-200 dark:border-gray-700 font-medium text-sm'
                      >
                        <DynamicIcon name='Unlink' className='w-4 h-4' />
                        <span className='hidden sm:inline'>Desvincular</span>
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => openEditModal(entity)}
                          className='flex items-center gap-2 px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-200 dark:border-gray-700 font-medium text-sm'
                        >
                          <DynamicIcon name='Edit' className='w-4 h-4' />
                          <span className='hidden sm:inline'>Editar</span>
                        </button>
                        <button
                          onClick={() => handleDelete(entity)}
                          className='flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200 dark:border-gray-700'
                        >
                          <DynamicIcon name='Trash2' className='w-4 h-4' />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className='text-center py-20 bg-linear-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-dashed border-green-300'>
          <div className='inline-block p-6 bg-white dark:bg-gray-700 rounded-full shadow-lg mb-6'>
            <DynamicIcon name='Building' className='w-16 h-16 text-green-600' />
          </div>
          <h3 className='text-2xl font-bold text-gray-800 dark:text-white mb-3'>
            No hay entidades registradas
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto'>
            Comienza creando las entidades de tu organización
          </p>
          <button
            onClick={openCreateModal}
            className='inline-flex items-center gap-2 px-8 py-3.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/30 transition-all hover:shadow-xl hover:shadow-green-600/40 font-semibold'
          >
            <DynamicIcon name='Plus' className='w-5 h-5' />
            Crear Primera Entidad
          </button>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          selected
            ? "Editar Entidad"
            : useExistingExternal
              ? "Vincular Entidad de Otra Empresa"
              : "Nueva Entidad"
        }
      >
        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* ── MODO VINCULAR EXTERNO: formulario simplificado ── */}
          {!selected && useExistingExternal ? (
            <>
              <div className='p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 rounded-xl space-y-3'>
                <div className='flex items-start gap-3'>
                  <DynamicIcon
                    name='Link'
                    className='w-5 h-5 text-blue-600 shrink-0 mt-0.5'
                  />
                  <p className='text-sm text-blue-800 dark:text-blue-200'>
                    Selecciona una entidad (Bodega o Empaque) de otra empresa.
                    No se creará una copia: se registrará un{" "}
                    <strong>vínculo directo</strong> que puedes quitar en
                    cualquier momento.
                  </p>
                </div>

                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
                  Entidad a vincular *
                </label>
                <select
                  value={formData.externalSourceEntityId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      externalSourceEntityId: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  required
                >
                  <option value=''>Seleccionar entidad externa…</option>
                  {externalOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      [{opt.entityType?.code}] {opt.code} – {opt.name} /
                      {opt.sourceEnterprise?.name} ({opt.sourceBranch?.name})
                    </option>
                  ))}
                </select>

                {loadingExternalOptions && (
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Cargando entidades disponibles…
                  </p>
                )}
                {!loadingExternalOptions && externalOptions.length === 0 && (
                  <p className='text-xs text-amber-600 dark:text-amber-400'>
                    No hay entidades externas disponibles (Bodega/Empaque) en
                    otras empresas, o ya las vinculaste todas.
                  </p>
                )}
              </div>

              <button
                type='button'
                onClick={() => {
                  setUseExistingExternal(false);
                  setExternalOptions([]);
                  setFormData((prev) => ({
                    ...prev,
                    externalSourceEntityId: "",
                  }));
                }}
                className='text-sm text-gray-500 hover:text-gray-700 underline'
              >
                ← Crear entidad nueva en cambio
              </button>

              <div className='flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700'>
                <button
                  type='button'
                  onClick={() => setShowModal(false)}
                  className='px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
                >
                  Cancelar
                </button>
                <button
                  type='submit'
                  disabled={saving || !formData.externalSourceEntityId}
                  className='flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  <DynamicIcon name='Link' className='w-4 h-4' />
                  {saving ? "Vinculando…" : "Vincular entidad"}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* ── FORMULARIO NORMAL (crear / editar) ── */}

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Sucursal *
                  </label>
                  <select
                    value={formData.branchId}
                    onChange={(e) =>
                      setFormData({ ...formData, branchId: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    required
                  >
                    <option value=''>Seleccionar...</option>
                    {branches
                      .filter((b) => b.isActive ?? b.is_active)
                      .map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Tipo *
                  </label>
                  <select
                    value={formData.entityTypeId}
                    onChange={(e) =>
                      setFormData({ ...formData, entityTypeId: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    required
                  >
                    <option value=''>Seleccionar...</option>
                    {entityTypes
                      .filter((et) => et.isActive ?? et.is_active)
                      .map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Código{" "}
                    {!selected && (
                      <span className='text-xs text-gray-500 dark:text-gray-400'>
                        (generado automáticamente)
                      </span>
                    )}
                  </label>
                  <input
                    type='text'
                    value={formData.code}
                    disabled
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500'
                    placeholder={
                      selected ? formData.code : "Se generará automáticamente"
                    }
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Nombre *
                  </label>
                  <input
                    type='text'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Invernadero 1'
                    required
                  />
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Abreviatura{" "}
                  <span className='text-xs text-gray-500 dark:text-gray-400'>
                    (para pallets, ej: EMP)
                  </span>
                </label>
                <input
                  type='text'
                  value={formData.abbreviation}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      abbreviation: e.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, ""),
                    })
                  }
                  maxLength={10}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  placeholder='EMP'
                />
                {formData.abbreviation && (
                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                    Pallet ejemplo: {formData.abbreviation}-0001
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                  Descripción
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  placeholder='Descripción de la entidad...'
                  rows='2'
                />
              </div>

              <div className='grid grid-cols-3 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Ubicación
                  </label>
                  <input
                    type='text'
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Sector Norte'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Área (m²)
                  </label>
                  <input
                    type='number'
                    step='0.01'
                    min='0'
                    value={formData.areaM2}
                    onChange={(e) =>
                      setFormData({ ...formData, areaM2: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='1500.50'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                    Responsable
                  </label>
                  <input
                    type='text'
                    value={formData.responsible}
                    onChange={(e) =>
                      setFormData({ ...formData, responsible: e.target.value })
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='María García'
                  />
                </div>
              </div>

              <label className='flex items-center gap-2'>
                <input
                  type='checkbox'
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className='rounded border-gray-300 dark:border-gray-600 text-green-600 focus:ring-green-500'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Activa
                </span>
              </label>

              <label className='flex items-center gap-2'>
                <input
                  type='checkbox'
                  checked={formData.isExternal}
                  onChange={(e) =>
                    setFormData({ ...formData, isExternal: e.target.checked })
                  }
                  className='rounded border-gray-300 dark:border-gray-600 text-orange-600 focus:ring-orange-500'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Empaque/Bodega Externa
                </span>
              </label>

              <label className='flex items-center gap-2'>
                <input
                  type='checkbox'
                  checked={formData.usaHidrotermico}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      usaHidrotermico: e.target.checked,
                    })
                  }
                  className='rounded border-gray-300 dark:border-gray-600 text-red-600 focus:ring-red-500'
                />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Usa Hidrotérmico
                </span>
              </label>

              {/* Selector de cultivos — solo visible para tipo EMPAQUE */}
              {isEmpaque && (
                <div className='mt-2 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800 space-y-3'>
                  <p className='text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2'>
                    <DynamicIcon name='Leaf' className='w-4 h-4' />
                    Cultivos que maneja este empaque
                  </p>
                  <p className='text-xs text-emerald-600 dark:text-emerald-400'>
                    Al seleccionar una temporada en Operación Agrícola, solo se
                    mostrarán los empaques que tengan el cultivo de esa
                    temporada.
                  </p>
                  {cultivos.length === 0 ? (
                    <p className='text-xs text-gray-500 dark:text-gray-400 italic'>
                      No hay cultivos registrados en el catálogo.
                    </p>
                  ) : (
                    <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
                      {cultivos.map((cultivo) => (
                        <label
                          key={cultivo.id}
                          className='flex items-center gap-2 cursor-pointer'
                        >
                          <input
                            type='checkbox'
                            checked={formData.cultivoIds.includes(cultivo.id)}
                            onChange={() => toggleCultivoId(cultivo.id)}
                            className='rounded border-gray-300 dark:border-gray-600 text-emerald-600 focus:ring-emerald-500'
                          />
                          <span className='text-sm text-gray-700 dark:text-gray-300 truncate'>
                            {cultivo.nombre}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {formData.isExternal && (
                <div className='space-y-4 p-4 bg-green-50 rounded-lg border-2 border-green-200 dark:border-gray-700'>
                  <h4 className='font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
                    <DynamicIcon
                      name='Building2'
                      className='w-4 h-4 text-green-600'
                    />
                    Información de Entidad Externa
                  </h4>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Empresa Propietaria *
                    </label>
                    <input
                      type='text'
                      value={formData.ownerCompany}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          ownerCompany: e.target.value,
                        })
                      }
                      className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                      placeholder='Empresa XYZ S.A.'
                      required={formData.isExternal}
                    />
                  </div>

                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Persona de Contacto
                      </label>
                      <input
                        type='text'
                        value={formData.contactPerson}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contactPerson: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                        placeholder='Juan Pérez'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Teléfono de Contacto
                      </label>
                      <input
                        type='tel'
                        value={formData.contactPhone}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contactPhone: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                        placeholder='+57 300 123 4567'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Email de Contacto
                      </label>
                      <input
                        type='email'
                        value={formData.contactEmail}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contactEmail: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                        placeholder='contacto@empresa.com'
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Número de Contrato
                      </label>
                      <input
                        type='text'
                        value={formData.contractNumber}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contractNumber: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                        placeholder='CTR-2025-001'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Fecha Inicio Contrato
                      </label>
                      <input
                        type='date'
                        value={formData.contractStartDate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contractStartDate: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Fecha Fin Contrato
                      </label>
                      <input
                        type='date'
                        value={formData.contractEndDate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            contractEndDate: e.target.value,
                          })
                        }
                        className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                      Notas del Contrato
                    </label>
                    <textarea
                      value={formData.contractNotes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          contractNotes: e.target.value,
                        })
                      }
                      className='w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                      placeholder='Información adicional sobre el contrato...'
                      rows='3'
                    />
                  </div>
                </div>
              )}

              <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                {!selected && (
                  <button
                    type='button'
                    onClick={() => {
                      setUseExistingExternal(true);
                      lastExternalFetchKeyRef.current = null;
                    }}
                    className='flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200 dark:border-gray-700 font-medium text-sm'
                  >
                    <DynamicIcon name='Link' className='w-4 h-4' />
                    Vincular entidad externa
                  </button>
                )}
                <div className='ml-auto flex gap-3'>
                  <button
                    type='button'
                    onClick={() => setShowModal(false)}
                    className='px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                  >
                    Cancelar
                  </button>
                  <button
                    type='submit'
                    disabled={saving}
                    className='px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50'
                  >
                    {saving
                      ? "Guardando..."
                      : selected
                        ? "Actualizar"
                        : "Crear"}
                  </button>
                </div>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
};

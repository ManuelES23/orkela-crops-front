import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Users2,
  Mail,
  Phone,
  Star,
  Edit,
  Trash2,
  Briefcase,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useContactos } from "../../../hooks/crm/contactos/useContactos";
import { useAlert } from "../../../contexts/AlertContext";
import { useConfirm } from "../../../contexts/ConfirmContext";
import { ContactoFormModal } from "./ContactoFormModal";

/**
 * ContactosList
 * Cuerpo reutilizable de la lista de contactos de una entidad
 * (prospecto | cliente | empresa_externa): franja de "N contactos + Nuevo
 * contacto", estados de carga/vacío/error, y la lista en sí. Sin chrome de
 * modal — lo usan tanto ContactosModal (dentro de un modal) como
 * ProspectoDetallePanel (dentro de una tab, Task 7).
 */
export const ContactosList = ({
  entidadTipo,
  entidadId,
  entidadNombre,
  activo = true,
}) => {
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const {
    contactos,
    loading,
    error,
    fetchContactos,
    createContacto,
    updateContacto,
    deleteContacto,
  } = useContactos({ entidad_tipo: entidadTipo, entidad_id: entidadId });

  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (activo && entidadTipo && entidadId) {
      fetchContactos({ entidad_tipo: entidadTipo, entidad_id: entidadId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, entidadTipo, entidadId]);

  const handleCreate = useCallback(() => {
    setSelected(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((c) => {
    setSelected(c);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (c) => {
      const ok = await confirmDelete(c.nombre);
      if (!ok) return;
      try {
        await deleteContacto(c.id);
        alert.success("Contacto eliminado correctamente");
      } catch (err) {
        alert.error(err.message || "Error al eliminar el contacto");
      }
    },
    [confirmDelete, deleteContacto, alert],
  );

  const handleSave = useCallback(
    async (payload) => {
      try {
        if (selected) {
          await updateContacto(selected.id, payload);
          alert.success("Contacto actualizado correctamente");
        } else {
          await createContacto(payload);
          alert.success("Contacto creado correctamente");
        }
        setFormOpen(false);
      } catch (err) {
        alert.error(err.message || "Error al guardar el contacto");
        throw err;
      }
    },
    [selected, updateContacto, createContacto, alert],
  );

  return (
    <>
      <div className='p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>
          {contactos.length} contacto{contactos.length !== 1 && "s"} registrado
          {contactos.length !== 1 && "s"}
        </p>
        <button
          onClick={handleCreate}
          className='inline-flex items-center gap-2 px-4 py-2 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 text-sm font-medium'
        >
          <Plus className='w-4 h-4' />
          Nuevo contacto
        </button>
      </div>

      {loading ? (
        <div className='flex justify-center py-16'>
          <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600' />
        </div>
      ) : error ? (
        <div className='p-12 text-center'>
          <AlertCircle className='w-12 h-12 text-red-300 dark:text-red-700 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            No se pudieron cargar los contactos
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>{error}</p>
          <button
            onClick={() =>
              fetchContactos({ entidad_tipo: entidadTipo, entidad_id: entidadId })
            }
            className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm font-medium mx-auto'
          >
            <RefreshCw className='w-4 h-4' />
            Reintentar
          </button>
        </div>
      ) : contactos.length === 0 ? (
        <div className='p-12 text-center'>
          <Users2 className='w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-500 dark:text-gray-400'>
            Sin contactos registrados
          </h3>
          <p className='text-sm text-gray-400 dark:text-gray-500 mt-1'>
            Agrega al menos uno para gestionar la relación comercial
          </p>
        </div>
      ) : (
        <ul className='divide-y divide-gray-100 dark:divide-gray-700/50'>
          {contactos.map((c) => (
            <motion.li
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors'
            >
              <div className='flex items-start justify-between gap-4'>
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2'>
                    <p className='font-medium text-gray-900 dark:text-white'>
                      {c.nombre}
                    </p>
                    {c.es_principal && (
                      <span className='inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'>
                        <Star className='w-3 h-3' />
                        Principal
                      </span>
                    )}
                  </div>
                  {c.cargo && (
                    <p className='text-sm text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1.5'>
                      <Briefcase className='w-3.5 h-3.5 text-gray-400' />
                      {c.cargo}
                    </p>
                  )}
                  <div className='flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm'>
                    {c.email && (
                      <a
                        href={`mailto:${c.email}`}
                        className='flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline'
                      >
                        <Mail className='w-3.5 h-3.5' />
                        {c.email}
                      </a>
                    )}
                    {c.telefono && (
                      <span className='flex items-center gap-1.5 text-gray-600 dark:text-gray-300'>
                        <Phone className='w-3.5 h-3.5' />
                        {c.telefono}
                      </span>
                    )}
                  </div>
                </div>
                <div className='flex gap-1 shrink-0'>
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
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <ContactoFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        contacto={selected}
        entidadTipo={entidadTipo}
        entidadId={entidadId}
        entidadNombre={entidadNombre}
      />
    </>
  );
};

export default ContactosList;

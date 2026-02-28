import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Building2,
  Phone,
  Mail,
  Globe,
  Users,
  DollarSign,
  Filter,
  X,
  CreditCard,
  MapPin,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useConfirm } from "../../../../../contexts/ConfirmContext";
import { useSuppliers } from "../../../../../hooks/splendidfarms/administration/catalogos/useSuppliers";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ==================== MODAL DE PROVEEDOR ====================
const SupplierFormModal = ({ isOpen, onClose, supplier, onSave }) => {
  const [formData, setFormData] = useState({
    code: "",
    businessName: "",
    tradeName: "",
    taxId: "",
    supplierType: "national",
    category: "",
    hasCredit: false,
    paymentTerms: 0,
    creditLimit: "",
    discountPercent: "",
    address: "",
    city: "",
    state: "",
    country: "México",
    postalCode: "",
    phone: "",
    mobile: "",
    email: "",
    website: "",
    bankName: "",
    bankAccount: "",
    bankClabe: "",
    bankSwift: "",
    legalRepresentative: "",
    contractStartDate: "",
    contractEndDate: "",
    notes: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  useEffect(() => {
    if (supplier) {
      setFormData({
        code: supplier.code || "",
        businessName: supplier.business_name || "",
        tradeName: supplier.trade_name || "",
        taxId: supplier.tax_id || "",
        supplierType: supplier.supplier_type || "national",
        category: supplier.category || "",
        hasCredit: supplier.has_credit ?? false,
        paymentTerms: supplier.payment_terms || 0,
        creditLimit: supplier.credit_limit || "",
        discountPercent: supplier.discount_percent || "",
        address: supplier.address || "",
        city: supplier.city || "",
        state: supplier.state || "",
        country: supplier.country || "México",
        postalCode: supplier.postal_code || "",
        phone: supplier.phone || "",
        mobile: supplier.mobile || "",
        email: supplier.email || "",
        website: supplier.website || "",
        bankName: supplier.bank_name || "",
        bankAccount: supplier.bank_account || "",
        bankClabe: supplier.bank_clabe || "",
        bankSwift: supplier.bank_swift || "",
        legalRepresentative: supplier.legal_representative || "",
        contractStartDate: supplier.contract_start_date || "",
        contractEndDate: supplier.contract_end_date || "",
        notes: supplier.notes || "",
        isActive: supplier.is_active ?? true,
      });
    } else {
      setFormData({
        code: "",
        businessName: "",
        tradeName: "",
        taxId: "",
        supplierType: "national",
        category: "",
        hasCredit: false,
        paymentTerms: 0,
        creditLimit: "",
        discountPercent: "",
        address: "",
        city: "",
        state: "",
        country: "México",
        postalCode: "",
        phone: "",
        mobile: "",
        email: "",
        website: "",
        bankName: "",
        bankAccount: "",
        bankClabe: "",
        bankSwift: "",
        legalRepresentative: "",
        contractStartDate: "",
        contractEndDate: "",
        notes: "",
        isActive: true,
      });
    }
    setActiveTab("general");
  }, [supplier, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "general", label: "General", icon: Building2 },
    { id: "contact", label: "Contacto", icon: Phone },
    { id: "financial", label: "Financiero", icon: CreditCard },
    { id: "legal", label: "Legal", icon: FileText },
  ];

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-green-50 to-green-100 dark:from-gray-800 dark:to-gray-700'>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white'>
            {supplier ? "Editar Proveedor" : "Nuevo Proveedor"}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        {/* Tabs */}
        <div className='flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "text-green-600 border-b-2 border-green-600 bg-white dark:bg-gray-800"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200"
              }`}
            >
              <tab.icon className='w-4 h-4' />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className='overflow-y-auto flex-1 p-6'>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Tab General */}
            {activeTab === "general" && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Código
                  </label>
                  <input
                    type='text'
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: PROV001'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Tipo <span className='text-red-500'>*</span>
                  </label>
                  <select
                    value={formData.supplierType}
                    onChange={(e) =>
                      setFormData({ ...formData, supplierType: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  >
                    <option value='national'>Nacional</option>
                    <option value='international'>Internacional</option>
                  </select>
                </div>

                <div className='md:col-span-2'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Razón Social <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={formData.businessName}
                    onChange={(e) =>
                      setFormData({ ...formData, businessName: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Distribuidora Agrícola S.A. de C.V.'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Nombre Comercial
                  </label>
                  <input
                    type='text'
                    value={formData.tradeName}
                    onChange={(e) =>
                      setFormData({ ...formData, tradeName: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Agro Distribuidora'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    RFC / Tax ID
                  </label>
                  <input
                    type='text'
                    value={formData.taxId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        taxId: e.target.value.toUpperCase(),
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: XAXX010101000'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Categoría
                  </label>
                  <input
                    type='text'
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Insumos agrícolas'
                  />
                </div>

                <div className='flex items-center gap-3'>
                  <input
                    type='checkbox'
                    id='isActive'
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className='w-5 h-5 text-green-600 border-gray-300 dark:border-gray-600 rounded focus:ring-green-500'
                  />
                  <label
                    htmlFor='isActive'
                    className='text-sm font-medium text-gray-700 dark:text-gray-300'
                  >
                    Proveedor activo
                  </label>
                </div>
              </div>
            )}

            {/* Tab Contacto */}
            {activeTab === "contact" && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div className='md:col-span-2'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Dirección
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    rows={2}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Av. Principal #123, Col. Centro'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Ciudad
                  </label>
                  <input
                    type='text'
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Guadalajara'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Estado
                  </label>
                  <input
                    type='text'
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Jalisco'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    País
                  </label>
                  <input
                    type='text'
                    value={formData.country}
                    onChange={(e) =>
                      setFormData({ ...formData, country: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: México'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Código Postal
                  </label>
                  <input
                    type='text'
                    value={formData.postalCode}
                    onChange={(e) =>
                      setFormData({ ...formData, postalCode: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: 44100'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Teléfono
                  </label>
                  <input
                    type='tel'
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: (33) 1234-5678'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Móvil
                  </label>
                  <input
                    type='tel'
                    value={formData.mobile}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: (33) 9876-5432'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Email
                  </label>
                  <input
                    type='email'
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: contacto@proveedor.com'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Sitio Web
                  </label>
                  <input
                    type='url'
                    value={formData.website}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='https://'
                  />
                </div>
              </div>
            )}

            {/* Tab Financiero */}
            {activeTab === "financial" && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {/* Checkbox Maneja Crédito */}
                <div className='md:col-span-2'>
                  <div className='flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg'>
                    <input
                      type='checkbox'
                      id='hasCredit'
                      checked={formData.hasCredit}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hasCredit: e.target.checked,
                          // Limpiar valores de crédito si se desactiva
                          ...(e.target.checked
                            ? {}
                            : { paymentTerms: 0, creditLimit: "" }),
                        })
                      }
                      className='w-5 h-5 text-green-600 border-gray-300 dark:border-gray-600 rounded focus:ring-green-500'
                    />
                    <label
                      htmlFor='hasCredit'
                      className='text-sm font-medium text-gray-700 dark:text-gray-300'
                    >
                      Este proveedor maneja crédito
                    </label>
                  </div>
                </div>

                {/* Campos de crédito - solo si hasCredit está activo */}
                {formData.hasCredit && (
                  <>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                        Días de Crédito
                      </label>
                      <input
                        type='number'
                        value={formData.paymentTerms}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paymentTerms: parseInt(e.target.value) || 0,
                          })
                        }
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                        min='0'
                        placeholder='30'
                      />
                    </div>

                    <div>
                      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                        Límite de Crédito
                      </label>
                      <input
                        type='number'
                        value={formData.creditLimit}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            creditLimit: e.target.value,
                          })
                        }
                        className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                        min='0'
                        step='0.01'
                        placeholder='0.00'
                      />
                    </div>
                  </>
                )}

                <div className={formData.hasCredit ? "" : "md:col-span-2"}>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Descuento (%)
                  </label>
                  <input
                    type='number'
                    value={formData.discountPercent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountPercent: e.target.value,
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    min='0'
                    max='100'
                    step='0.01'
                    placeholder='0.00'
                  />
                </div>

                <div className='md:col-span-2 border-t pt-4 mt-2'>
                  <h3 className='font-medium text-gray-900 dark:text-white mb-4'>
                    Datos Bancarios
                  </h3>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Banco
                  </label>
                  <input
                    type='text'
                    value={formData.bankName}
                    onChange={(e) =>
                      setFormData({ ...formData, bankName: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: BBVA, Banorte, Santander'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Cuenta
                  </label>
                  <input
                    type='text'
                    value={formData.bankAccount}
                    onChange={(e) =>
                      setFormData({ ...formData, bankAccount: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: 0123456789'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    CLABE
                  </label>
                  <input
                    type='text'
                    value={formData.bankClabe}
                    onChange={(e) =>
                      setFormData({ ...formData, bankClabe: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    maxLength={18}
                    placeholder='Ej: 012345678901234567'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    SWIFT (Internacional)
                  </label>
                  <input
                    type='text'
                    value={formData.bankSwift}
                    onChange={(e) =>
                      setFormData({ ...formData, bankSwift: e.target.value })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: BCMRMXMM'
                  />
                </div>
              </div>
            )}

            {/* Tab Legal */}
            {activeTab === "legal" && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div className='md:col-span-2'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Representante Legal
                  </label>
                  <input
                    type='text'
                    value={formData.legalRepresentative}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        legalRepresentative: e.target.value,
                      })
                    }
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Ej: Juan Pérez García'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Inicio de Contrato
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
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Fin de Contrato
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
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                  />
                </div>

                <div className='md:col-span-2'>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Notas
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    rows={4}
                    className='w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
                    placeholder='Observaciones adicionales sobre el proveedor...'
                  />
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className='flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium disabled:opacity-50'
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || !formData.businessName}
            className='px-6 py-2.5 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg shadow-lg shadow-green-600/20 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {saving ? "Guardando..." : supplier ? "Actualizar" : "Crear"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ==================== COMPONENTE PRINCIPAL ====================
export const ProveedoresView = () => {
  const { suppliers, loading, createSupplier, updateSupplier, deleteSupplier } =
    useSuppliers();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterActive, setFilterActive] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  // Filtrar proveedores
  const filteredSuppliers = (suppliers || []).filter((supplier) => {
    const matchesSearch =
      searchTerm === "" ||
      supplier.business_name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      supplier.trade_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.tax_id?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "all" || supplier.supplier_type === filterType;

    const matchesActive =
      filterActive === "all" ||
      (filterActive === "active" && supplier.is_active) ||
      (filterActive === "inactive" && !supplier.is_active);

    return matchesSearch && matchesType && matchesActive;
  });

  const handleSave = async (data) => {
    try {
      if (selected) {
        await updateSupplier(selected.id, data);
        alert.success("Proveedor actualizado correctamente");
      } else {
        await createSupplier(data);
        alert.success("Proveedor creado correctamente");
      }
      setShowModal(false);
      setSelected(null);
    } catch (err) {
      alert.error("Error: " + (err.message || "Error desconocido"));
    }
  };

  const handleDelete = async (supplier) => {
    await confirmDelete(supplier.business_name, async () => {
      try {
        await deleteSupplier(supplier.id);
        alert.success("Proveedor eliminado correctamente");
      } catch (err) {
        alert.error("Error: " + (err.message || "Error desconocido"));
        throw err;
      }
    });
  };

  const openCreate = () => {
    setSelected(null);
    setShowModal(true);
  };

  const openEdit = (supplier) => {
    setSelected(supplier);
    setShowModal(true);
  };

  const formatCurrency = (value, currency = "MXN") => {
    if (!value) return "-";
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: currency,
    }).format(value);
  };

  if (loading) {
    return <LoadingScreen message='Cargando proveedores...' />;
  }

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      {/* Header */}
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8'>
        <div className='flex items-center gap-4'>
          <div className='p-3 bg-linear-to-br from-green-500 to-green-600 rounded-xl shadow-lg shadow-green-500/25'>
            <Building2 className='w-8 h-8 text-white' />
          </div>
          <div>
            <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>Proveedores</h1>
            <p className='text-gray-600 dark:text-gray-400 mt-1'>
              {filteredSuppliers.length} proveedor(es) registrado(s)
            </p>
          </div>
        </div>
        <button
          onClick={openCreate}
          className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
        >
          <Plus className='w-5 h-5' />
          Nuevo Proveedor
        </button>
      </div>

      {/* Filtros */}
      <Card className='p-4 mb-6'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1'>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder='Buscar por nombre, código o RFC...'
            />
          </div>
          <div className='flex gap-3'>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
            >
              <option value='all'>Todos los tipos</option>
              <option value='national'>Nacionales</option>
              <option value='international'>Internacionales</option>
            </select>
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value)}
              className='px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent'
            >
              <option value='all'>Todos</option>
              <option value='active'>Activos</option>
              <option value='inactive'>Inactivos</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Lista de proveedores */}
      <div className='space-y-3'>
        {filteredSuppliers.length === 0 ? (
          <Card className='p-12 text-center'>
            <Building2 className='w-16 h-16 mx-auto text-gray-300 mb-4' />
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
              No hay proveedores
            </h3>
            <p className='text-gray-500 dark:text-gray-400 mb-4'>
              {searchTerm
                ? "No se encontraron proveedores con los filtros aplicados"
                : "Comienza agregando tu primer proveedor"}
            </p>
            {!searchTerm && (
              <button
                onClick={openCreate}
                className='flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl shadow-lg shadow-green-600/20 transition-all hover:shadow-xl hover:shadow-green-600/30 hover:-translate-y-0.5'
              >
                <Plus className='w-5 h-5' />
                Agregar Proveedor
              </button>
            )}
          </Card>
        ) : (
          filteredSuppliers.map((supplier) => (
            <motion.div
              key={supplier.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className='overflow-hidden'>
                {/* Header del proveedor */}
                <div
                  className='p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                  onClick={() =>
                    setExpandedId(
                      expandedId === supplier.id ? null : supplier.id,
                    )
                  }
                >
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-4'>
                      <div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center'>
                        <Building2 className='w-6 h-6 text-green-600' />
                      </div>
                      <div>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-semibold text-gray-900 dark:text-white'>
                            {supplier.trade_name || supplier.business_name}
                          </h3>
                          <Badge
                            variant={
                              supplier.is_active ? "success" : "secondary"
                            }
                          >
                            {supplier.is_active ? "Activo" : "Inactivo"}
                          </Badge>
                          <Badge
                            variant={
                              supplier.supplier_type === "national"
                                ? "primary"
                                : "warning"
                            }
                          >
                            {supplier.supplier_type === "national"
                              ? "Nacional"
                              : "Internacional"}
                          </Badge>
                        </div>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>
                          {supplier.code && `${supplier.code} • `}
                          {supplier.business_name}
                          {supplier.tax_id && ` • RFC: ${supplier.tax_id}`}
                        </p>
                      </div>
                    </div>
                    <div className='flex items-center gap-4'>
                      <div className='text-right hidden sm:block'>
                        <p className='text-sm text-gray-500 dark:text-gray-400'>Crédito</p>
                        <p className='font-medium text-gray-900 dark:text-white'>
                          {supplier.payment_terms || 0} días
                        </p>
                      </div>
                      <div className='flex items-center gap-2'>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(supplier);
                          }}
                          className='p-2 hover:bg-green-100 rounded-lg text-green-600 transition-colors'
                          title='Editar'
                        >
                          <Edit className='w-5 h-5' />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(supplier);
                          }}
                          className='p-2 hover:bg-red-100 rounded-lg text-red-600 transition-colors'
                          title='Eliminar'
                        >
                          <Trash2 className='w-5 h-5' />
                        </button>
                        {expandedId === supplier.id ? (
                          <ChevronUp className='w-5 h-5 text-gray-400' />
                        ) : (
                          <ChevronDown className='w-5 h-5 text-gray-400' />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detalles expandidos */}
                {expandedId === supplier.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className='border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-4'
                  >
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                      {/* Contacto */}
                      <div>
                        <h4 className='font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2'>
                          <Phone className='w-4 h-4' />
                          Contacto
                        </h4>
                        <div className='space-y-2 text-sm'>
                          {supplier.phone && (
                            <p className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                              <Phone className='w-4 h-4' />
                              {supplier.phone}
                            </p>
                          )}
                          {supplier.email && (
                            <p className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                              <Mail className='w-4 h-4' />
                              {supplier.email}
                            </p>
                          )}
                          {supplier.website && (
                            <p className='flex items-center gap-2 text-gray-600 dark:text-gray-400'>
                              <Globe className='w-4 h-4' />
                              <a
                                href={supplier.website}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='text-green-600 hover:underline'
                              >
                                {supplier.website}
                              </a>
                            </p>
                          )}
                          {supplier.address && (
                            <p className='flex items-start gap-2 text-gray-600 dark:text-gray-400'>
                              <MapPin className='w-4 h-4 mt-0.5' />
                              <span>
                                {supplier.address}
                                {supplier.city && `, ${supplier.city}`}
                                {supplier.state && `, ${supplier.state}`}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Financiero */}
                      <div>
                        <h4 className='font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2'>
                          <DollarSign className='w-4 h-4' />
                          Información Financiera
                        </h4>
                        <div className='space-y-2 text-sm'>
                          <p className='flex justify-between'>
                            <span className='text-gray-500 dark:text-gray-400'>
                              Maneja crédito:
                            </span>
                            <span
                              className={`font-medium ${supplier.has_credit ? "text-green-600" : "text-gray-500 dark:text-gray-400"}`}
                            >
                              {supplier.has_credit ? "Sí" : "No"}
                            </span>
                          </p>
                          {supplier.has_credit && (
                            <>
                              <p className='flex justify-between'>
                                <span className='text-gray-500 dark:text-gray-400'>
                                  Días de crédito:
                                </span>
                                <span className='font-medium'>
                                  {supplier.payment_terms || 0} días
                                </span>
                              </p>
                              <p className='flex justify-between'>
                                <span className='text-gray-500 dark:text-gray-400'>
                                  Límite de crédito:
                                </span>
                                <span className='font-medium'>
                                  {formatCurrency(supplier.credit_limit)}
                                </span>
                              </p>
                            </>
                          )}
                          {supplier.discount_percent > 0 && (
                            <p className='flex justify-between'>
                              <span className='text-gray-500 dark:text-gray-400'>Descuento:</span>
                              <span className='font-medium text-green-600'>
                                {supplier.discount_percent}%
                              </span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Bancario */}
                      <div>
                        <h4 className='font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2'>
                          <CreditCard className='w-4 h-4' />
                          Datos Bancarios
                        </h4>
                        <div className='space-y-2 text-sm'>
                          {supplier.bank_name ? (
                            <>
                              <p className='flex justify-between'>
                                <span className='text-gray-500 dark:text-gray-400'>Banco:</span>
                                <span className='font-medium'>
                                  {supplier.bank_name}
                                </span>
                              </p>
                              {supplier.bank_account && (
                                <p className='flex justify-between'>
                                  <span className='text-gray-500 dark:text-gray-400'>Cuenta:</span>
                                  <span className='font-medium font-mono'>
                                    {supplier.bank_account}
                                  </span>
                                </p>
                              )}
                              {supplier.bank_clabe && (
                                <p className='flex justify-between'>
                                  <span className='text-gray-500 dark:text-gray-400'>CLABE:</span>
                                  <span className='font-medium font-mono text-xs'>
                                    {supplier.bank_clabe}
                                  </span>
                                </p>
                              )}
                            </>
                          ) : (
                            <p className='text-gray-400 italic'>
                              Sin datos bancarios registrados
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Modal */}
      <SupplierFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelected(null);
        }}
        supplier={selected}
        onSave={handleSave}
      />
    </div>
  );
};

export default ProveedoresView;

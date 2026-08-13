import { useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserRound, MapPin, Map, Warehouse, Package } from "lucide-react";

import { useWorkspace } from "../../../../contexts/WorkspaceContext";
import { DynamicIcon } from "../../../../components/sistema";
import { VendedoresPanel } from "./VendedoresPanel";
import { RegionesPanel } from "./RegionesPanel";
import { ZonasPanel } from "./ZonasPanel";
import { BodegasPanel } from "./BodegasPanel";
import { ProductosPanel } from "./ProductosPanel";

/**
 * CatalogosCrmView
 * Vista contenedora de los catálogos del CRM con navegación por pestañas:
 * Vendedores, Regiones, Zonas y Bodegas. El tab inicial se selecciona según
 * el submódulo por el que se ingresó desde la navegación lateral.
 *
 * Al cambiar de pestaña se navega a la ruta del submódulo correspondiente
 * para mantener sincronizados la URL y el resaltado del sidebar.
 */
const TABS = [
  {
    slug: "vendedores",
    label: "Vendedores",
    icon: UserRound,
    Panel: VendedoresPanel,
  },
  { slug: "regiones", label: "Regiones", icon: MapPin, Panel: RegionesPanel },
  { slug: "zonas", label: "Zonas", icon: Map, Panel: ZonasPanel },
  { slug: "bodegas", label: "Bodegas", icon: Warehouse, Panel: BodegasPanel },
  {
    slug: "productos",
    label: "Productos",
    icon: Package,
    Panel: ProductosPanel,
  },
];

export function CatalogosCrmView() {
  const { submodule } = useWorkspace();
  const navigate = useNavigate();
  const { enterpriseSlug, applicationSlug, moduleSlug } = useParams();

  const inicial =
    TABS.findIndex((t) => t.slug === submodule?.slug) !== -1
      ? submodule.slug
      : "vendedores";

  const [activeTab, setActiveTab] = useState(inicial);

  // Si cambia el submódulo de navegación (URL/sidebar), sincronizar el tab
  // activo. Se ajusta durante el render (patrón recomendado por React para
  // "adjusting state when a prop changes") en vez de un useEffect, que
  // dispararía un setState síncrono dentro del efecto y un render en
  // cascada evitable — mismo patrón que ProspectoDetallePanel/ClienteDetallePanel.
  const [slugSincronizado, setSlugSincronizado] = useState(submodule?.slug);
  if (
    submodule?.slug &&
    submodule.slug !== slugSincronizado &&
    TABS.some((t) => t.slug === submodule.slug)
  ) {
    setSlugSincronizado(submodule.slug);
    setActiveTab(submodule.slug);
  }

  // Cambiar de pestaña: actualiza el tab de inmediato y navega al submódulo
  // para reflejar el cambio en la URL y el sidebar.
  const handleTabChange = useCallback(
    (slug) => {
      setActiveTab(slug);
      if (enterpriseSlug && applicationSlug && moduleSlug) {
        navigate(`/${enterpriseSlug}/${applicationSlug}/${moduleSlug}/${slug}`);
      }
    },
    [navigate, enterpriseSlug, applicationSlug, moduleSlug],
  );

  const ActivePanel =
    TABS.find((t) => t.slug === activeTab)?.Panel || VendedoresPanel;

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <div className='p-3 bg-linear-to-br from-crm-catalogos-start to-crm-catalogos-end rounded-xl shadow-lg shadow-crm-catalogos-start/25'>
          <DynamicIcon
            name={submodule?.icon || "BookMarked"}
            className='w-8 h-8 text-white'
          />
        </div>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            Catálogos CRM
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Vendedores y jerarquía geográfica: Región → Zona → Bodega
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className='border-b border-gray-200 dark:border-gray-700'>
        <nav className='flex flex-wrap gap-1 -mb-px' aria-label='Catálogos'>
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.slug;
            return (
              <button
                key={t.slug}
                onClick={() => handleTabChange(t.slug)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  isActive
                    ? "border-crm-catalogos-start text-crm-catalogos-start dark:border-crm-catalogos-end dark:text-crm-catalogos-end"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <Icon className='w-4 h-4' />
                {t.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Panel activo */}
      <ActivePanel />
    </div>
  );
}

export default CatalogosCrmView;

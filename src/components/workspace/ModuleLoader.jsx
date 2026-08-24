import React, { Suspense, lazy } from "react";
import { useParams } from "react-router-dom";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { useEmpaqueOA } from "../../contexts/EmpaqueOAContext";
import { useWorkspaceNavigation } from "../../hooks/workspace";
import { LoadingScreen, DynamicIcon } from "../sistema";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/**
 * ModuleLoader
 *
 * Componente que renderiza módulos y submódulos del backend.
 * Los módulos pueden tener implementaciones personalizadas o usar vistas genéricas.
 *
 * Para crear implementaciones personalizadas, agrega el módulo al REGISTERED_MODULES.
 */

// Registro de dashboards de módulos y submódulos con implementaciones personalizadas
const REGISTERED_MODULES = {
  // Submódulos - Splendid Farms / Administration
  "splendidfarms/administration/agricola/cultivos": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/cultivos").then(
      (module) => ({ default: module.CultivoView }),
    ),
  ),
  "splendidfarms/administration/agricola/ciclos-agricolas": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/ciclos-agricolas").then(
      (module) => ({ default: module.CicloAgricolaView }),
    ),
  ),
  "splendidfarms/administration/agricola/temporadas": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/temporadas").then(
      (module) => ({ default: module.TemporadaView }),
    ),
  ),
  // Detalle de temporada específica
  "splendidfarms/administration/agricola/temporadas/:id": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/temporadas").then(
      (module) => ({ default: module.TemporadaDetalle }),
    ),
  ),
  "splendidfarms/administration/agricola/variedades-cultivo": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/variedades").then(
      (module) => ({ default: module.VariedadView }),
    ),
  ),
  "splendidfarms/administration/agricola/tipos-variedades": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/tipos-variedad").then(
      (module) => ({ default: module.TipoVariedadView }),
    ),
  ),
  "splendidfarms/administration/agricola/productores": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/productores").then(
      (module) => ({ default: module.ProductorView }),
    ),
  ),

  // Submódulos - Splendid Farms / Administration / Organización
  "splendidfarms/administration/organizacion/sucursales": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/sucursales").then(
      (module) => ({ default: module.SucursalesView }),
    ),
  ),
  "splendidfarms/administration/organizacion/tipos-entidades": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/tipos-entidades").then(
      (module) => ({ default: module.TiposEntidadesView }),
    ),
  ),
  "splendidfarms/administration/organizacion/entidades": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/entidades").then(
      (module) => ({ default: module.EntidadesView }),
    ),
  ),
  "splendidfarms/administration/organizacion/areas": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/areas").then(
      (module) => ({ default: module.AreasView }),
    ),
  ),
  "splendidfarms/administration/agricola/zonas-cultivo": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/zonas-cultivo").then(
      (module) => ({ default: module.ZonaCultivoView }),
    ),
  ),
  "splendidfarms/administration/agricola/lotes": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/lotes").then(
      (module) => ({ default: module.LoteView }),
    ),
  ),
  "splendidfarms/administration/agricola/calibres": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/calibres").then(
      (module) => ({ default: module.CalibreView }),
    ),
  ),
  "splendidfarms/administration/compras-agricolas/convenios-compra": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/convenios-compra").then(
      (module) => ({ default: module.ConveniosCompraView }),
    ),
  ),
  "splendidfarms/administration/compras-agricolas/liquidaciones": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/liquidaciones").then(
      (module) => ({ default: module.LiquidacionesView }),
    ),
  ),
  "splendidfarms/administration/compras-agricolas/tablero-productores": lazy(
    () =>
      import("../../views/splendidfarms/administration/agricola/tablero-productores").then(
        (module) => ({ default: module.TableroProductoresView }),
      ),
  ),
  "splendidfarms/administration/compras-agricolas/abonos": lazy(() =>
    import("../../views/splendidfarms/administration/agricola/abonos").then(
      (module) => ({ default: module.AbonosView }),
    ),
  ),

  // Submódulos - Splendid Farms / Administration / Reportes
  "splendidfarms/administration/reportes/embarques": lazy(() =>
    import("../../views/splendidfarms/administration/reportes/embarques").then(
      (module) => ({ default: module.ReporteEmbarquesView }),
    ),
  ),
  "splendidfarms/administration/reportes/cajas-producidas": lazy(() =>
    import("../../views/splendidfarms/administration/reportes/cajas-producidas").then(
      (module) => ({ default: module.ReporteCajasProducidasView }),
    ),
  ),

  // Submódulos - Splendid Farms / Administration / Personal
  "splendidfarms/administration/personal/empleados": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.EmpleadosSfView }),
    ),
  ),
  "splendidfarms/administration/personal/contratos": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.EmpleadosSfView }),
    ),
  ),
  "splendidfarms/administration/personal/nomina": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.NominaSfView }),
    ),
  ),
  "splendidfarms/administration/personal/asistencia": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.AsistenciaSfView }),
    ),
  ),
  "splendidfarms/administration/personal/puestos": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.CatalogosPersonalSfView }),
    ),
  ),
  "splendidfarms/administration/personal/grupos": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.CatalogosPersonalSfView }),
    ),
  ),
  "splendidfarms/administration/personal/checador-campo": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.ChecadorCampoSfView }),
    ),
  ),
  "splendidfarms/administration/personal/revision-asistencia": lazy(() =>
    import("../../views/splendidfarms/administration/personal").then(
      (module) => ({ default: module.RevisionAsistenciaSfView }),
    ),
  ),

  // Panel de Administración - Logs
  "admin/logs": lazy(() =>
    import("../../views/admin/logs").then((module) => ({
      default: module.LogsView,
    })),
  ),

  // Submódulos - Splendid Farms / Inventario / Catálogos
  "splendidfarms/inventario/catalogos/categorias": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/categorias").then(
      (module) => ({ default: module.ProductCategoriesView }),
    ),
  ),
  "splendidfarms/inventario/catalogos/marcas": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/marcas").then(
      (module) => ({ default: module.BrandsView }),
    ),
  ),
  "splendidfarms/inventario/catalogos/articulos": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/articulos").then(
      (module) => ({ default: module.ProductsView }),
    ),
  ),
  "splendidfarms/inventario/catalogos/recetas": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/recetas").then(
      (module) => ({ default: module.RecetasView }),
    ),
  ),
  "splendidfarms/inventario/catalogos/entidades": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/entidades").then(
      (module) => ({ default: module.EntidadesView }),
    ),
  ),
  "splendidfarms/inventario/catalogos/tipos-carga": lazy(() =>
    import("../../views/splendidfarms/inventario/catalogos/tipos-carga").then(
      (module) => ({ default: module.TiposCargaView }),
    ),
  ),

  // Submódulos - Splendid Farms / Activos Fijos (módulo propio)
  "splendidfarms/inventario/activos-fijos/activos": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/activos-fijos").then(
      (module) => ({ default: module.FixedAssetsView }),
    ),
  ),
  "splendidfarms/inventario/activos-fijos/tipos-activo": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/activos-fijos").then(
      (module) => ({ default: module.AssetCategoriesView }),
    ),
  ),

  // Submódulos - Splendid Farms / Inventario / Operaciones
  "splendidfarms/inventario/operaciones/entradas": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/entradas").then(
      (module) => ({ default: module.EntradasView }),
    ),
  ),
  "splendidfarms/inventario/operaciones/salidas": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/salidas").then(
      (module) => ({ default: module.SalidasView }),
    ),
  ),
  "splendidfarms/inventario/operaciones/transferencias": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/transferencias").then(
      (module) => ({ default: module.TransferenciasView }),
    ),
  ),
  "splendidfarms/inventario/operaciones/ajustes": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/ajustes").then(
      (module) => ({ default: module.AjustesView }),
    ),
  ),

  // Submódulos - Splendid Farms / Inventario / Reportes
  "splendidfarms/inventario/reportes/stock": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/stock").then(
      (module) => ({ default: module.StockView }),
    ),
  ),
  "splendidfarms/inventario/reportes/movimientos": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/movimientos").then(
      (module) => ({ default: module.MovimientosView }),
    ),
  ),
  "splendidfarms/inventario/reportes/valorizado": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/valorizado").then(
      (module) => ({ default: module.ValorizadoView }),
    ),
  ),
  "splendidfarms/inventario/reportes/gasto-produccion": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/gasto-produccion").then(
      (module) => ({ default: module.GastoProduccionView }),
    ),
  ),

  // Submódulos - Splendid Farms / Inventario / Compras
  "splendidfarms/inventario/compras/ordenes-compra": lazy(() =>
    import("../../views/splendidfarms/inventory/compras/ordenes").then(
      (module) => ({ default: module.OrdenesCompraView }),
    ),
  ),
  "splendidfarms/inventario/compras/recepciones": lazy(() =>
    import("../../views/splendidfarms/inventory/compras/recepciones").then(
      (module) => ({ default: module.RecepcionesView }),
    ),
  ),

  // ── Splendid by Porvenir / Inventario (reutiliza vistas de SF) ──
  // Administración / Organización
  "splendidbyporvenir/administration/organizacion/sucursales": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/sucursales").then(
      (module) => ({ default: module.SucursalesView }),
    ),
  ),
  "splendidbyporvenir/administration/organizacion/tipos-entidades": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/tipos-entidades").then(
      (module) => ({ default: module.TiposEntidadesView }),
    ),
  ),
  "splendidbyporvenir/administration/organizacion/entidades": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/entidades").then(
      (module) => ({ default: module.EntidadesView }),
    ),
  ),
  "splendidbyporvenir/administration/organizacion/areas": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/areas").then(
      (module) => ({ default: module.AreasView }),
    ),
  ),

  // Catálogos
  // Catálogos
  "splendidbyporvenir/inventario/catalogos/categorias": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/categorias").then(
      (module) => ({ default: module.ProductCategoriesView }),
    ),
  ),
  "splendidbyporvenir/inventario/catalogos/marcas": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/marcas").then(
      (module) => ({ default: module.BrandsView }),
    ),
  ),
  "splendidbyporvenir/inventario/catalogos/articulos": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/articulos").then(
      (module) => ({ default: module.ProductsView }),
    ),
  ),
  "splendidbyporvenir/inventario/catalogos/recetas": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/recetas").then(
      (module) => ({ default: module.RecetasView }),
    ),
  ),
  "splendidbyporvenir/inventario/catalogos/entidades": lazy(() =>
    import("../../views/splendidfarms/administration/organizacion/entidades").then(
      (module) => ({ default: module.EntidadesView }),
    ),
  ),
  "splendidbyporvenir/inventario/catalogos/tipos-carga": lazy(() =>
    import("../../views/splendidfarms/inventario/catalogos/tipos-carga").then(
      (module) => ({ default: module.TiposCargaView }),
    ),
  ),
  // Activos Fijos (módulo propio)
  "splendidbyporvenir/inventario/activos-fijos/activos": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/activos-fijos").then(
      (module) => ({ default: module.FixedAssetsView }),
    ),
  ),
  "splendidbyporvenir/inventario/activos-fijos/tipos-activo": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/activos-fijos").then(
      (module) => ({ default: module.AssetCategoriesView }),
    ),
  ),
  // Operaciones
  "splendidbyporvenir/inventario/operaciones/entradas": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/entradas").then(
      (module) => ({ default: module.EntradasView }),
    ),
  ),
  "splendidbyporvenir/inventario/operaciones/salidas": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/salidas").then(
      (module) => ({ default: module.SalidasView }),
    ),
  ),
  "splendidbyporvenir/inventario/operaciones/transferencias": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/transferencias").then(
      (module) => ({ default: module.TransferenciasView }),
    ),
  ),
  "splendidbyporvenir/inventario/operaciones/ajustes": lazy(() =>
    import("../../views/splendidfarms/inventory/operaciones/ajustes").then(
      (module) => ({ default: module.AjustesView }),
    ),
  ),
  // Reportes
  "splendidbyporvenir/inventario/reportes/stock": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/stock").then(
      (module) => ({ default: module.StockView }),
    ),
  ),
  "splendidbyporvenir/inventario/reportes/movimientos": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/movimientos").then(
      (module) => ({ default: module.MovimientosView }),
    ),
  ),
  "splendidbyporvenir/inventario/reportes/valorizado": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/valorizado").then(
      (module) => ({ default: module.ValorizadoView }),
    ),
  ),
  "splendidbyporvenir/inventario/reportes/gasto-produccion": lazy(() =>
    import("../../views/splendidfarms/inventory/reportes/gasto-produccion").then(
      (module) => ({ default: module.GastoProduccionView }),
    ),
  ),
  // Compras
  "splendidbyporvenir/inventario/compras/ordenes-compra": lazy(() =>
    import("../../views/splendidfarms/inventory/compras/ordenes").then(
      (module) => ({ default: module.OrdenesCompraView }),
    ),
  ),
  "splendidbyporvenir/inventario/compras/recepciones": lazy(() =>
    import("../../views/splendidfarms/inventory/compras/recepciones").then(
      (module) => ({ default: module.RecepcionesView }),
    ),
  ),

  // Splendid by Porvenir / Ventas / Gestion de Producto
  "splendidbyporvenir/sales/gestion-producto/calculadora-sscc": lazy(() =>
    import("../../views/splendidbyporvenir/sales/gestion-producto/calculadora-sscc").then(
      (module) => ({ default: module.default }),
    ),
  ),
  "splendidbyporvenir/sales/gestion-producto/etiquetas-sscc": lazy(() =>
    import("../../views/splendidbyporvenir/sales/gestion-producto/etiquetas-sscc").then(
      (module) => ({ default: module.default }),
    ),
  ),

  // Submódulos - Splendid Farms / Administration / Catálogos / Proveedores
  "splendidfarms/administration/catalogos/proveedores": lazy(() =>
    import("../../views/splendidfarms/administration/catalogos/proveedores").then(
      (module) => ({ default: module.ProveedoresView }),
    ),
  ),

  // Submódulos - Splendid Farms / Accounting / CxP / Documentos
  "splendidfarms/accounting/cxp/documentos": lazy(() =>
    import("../../views/splendidfarms/accounting/cuentasporpagar").then(
      (module) => ({ default: module.CuentasPorPagarView }),
    ),
  ),

  // ==========================================================================
  // Submódulos - Splendid Farms / Operación Agrícola / Agrícola
  // ==========================================================================
  "splendidfarms/operacion-agricola/agricola/productores": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/productores").then(
      (module) => ({ default: module.ProductoresView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/zonas-cultivo": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/zonas-cultivo").then(
      (module) => ({ default: module.ZonasCultivoView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/lotes": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/lotes").then(
      (module) => ({ default: module.LotesView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/etapas": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/etapas").then(
      (module) => ({ default: module.EtapasView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/plan-siembra": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/plan-siembra").then(
      (module) => ({ default: module.PlanSiembraView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/visitas-campo": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/visitas-campo").then(
      (module) => ({ default: module.VisitasCampoView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/aplicaciones": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/aplicaciones").then(
      (module) => ({ default: module.AplicacionesView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/requisiciones": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/requisiciones").then(
      (module) => ({ default: module.RequisicionesView }),
    ),
  ),
  "splendidfarms/operacion-agricola/agricola/costeo-agricola": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/agricola/costeo-agricola").then(
      (module) => ({ default: module.CosteoAgricolaView }),
    ),
  ),

  // Submódulos - Cosecha (Operación Agrícola)
  "splendidfarms/operacion-agricola/cosecha/dashboard": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/cosecha/dashboard").then(
      (module) => ({ default: module.DashboardCosechaView }),
    ),
  ),
  "splendidfarms/operacion-agricola/cosecha/salidas-campo": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/cosecha/salidas-campo").then(
      (module) => ({ default: module.SalidasCampoView }),
    ),
  ),
  "splendidfarms/operacion-agricola/cosecha/cierres-cosecha": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/cosecha/cierres-cosecha").then(
      (module) => ({ default: module.CierresCosechaView }),
    ),
  ),
  "splendidfarms/operacion-agricola/cosecha/ventas-cosecha": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/cosecha/ventas-cosecha").then(
      (module) => ({ default: module.VentasCosechaView }),
    ),
  ),
  "splendidfarms/operacion-agricola/cosecha/calidad": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/cosecha/calidad").then(
      (module) => ({ default: module.CalidadView }),
    ),
  ),

  // ==========================================================================
  // Submódulos - Empaque (Operación Agrícola)
  // ==========================================================================
  "splendidfarms/operacion-agricola/empaque/dashboard": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/dashboard").then(
      (module) => ({ default: module.DashboardEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/dashboard-daniella": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/dashboard-daniella").then(
      (module) => ({ default: module.DashboardDaniellaView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/reportes": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/reportes").then(
      (module) => ({ default: module.ReportesEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/recorrido-folios": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/recorrido-folios").then(
      (module) => ({ default: module.RecorridoFoliosEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/balance-masas": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/balance-masas").then(
      (module) => ({ default: module.BalanceMasasEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/recepciones": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/recepciones").then(
      (module) => ({ default: module.RecepcionesEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/proceso": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/proceso").then(
      (module) => ({ default: module.ProcesoEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/lavado": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/lavado").then(
      (module) => ({ default: module.LavadoEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/produccion": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/produccion").then(
      (module) => ({ default: module.ProduccionEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/rezaga": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/rezaga").then(
      (module) => ({ default: module.RezagaEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/embarques": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/embarques").then(
      (module) => ({ default: module.EmbarquesEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/salida-rezaga": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/salida-rezaga").then(
      (module) => ({ default: module.SalidaRezagaEmpaqueView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/ajuste-peso-rezaga": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/ajuste-peso-rezaga").then(
      (module) => ({ default: module.AjustePesoRezagaView }),
    ),
  ),
  "splendidfarms/operacion-agricola/empaque/calidad": lazy(() =>
    import("../../views/splendidfarms/operacion-agricola/empaque/calidad").then(
      (module) => ({ default: module.CalidadEmpaqueView }),
    ),
  ),

  // ==========================================================================
  // Submódulos - Grupo Espléndido / Recursos Humanos
  // ==========================================================================

  // RH - Catálogos
  "grupoesplendido/rh/catalogos/departamentos": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.DepartamentosView,
    })),
  ),
  "grupoesplendido/rh/catalogos/puestos": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.PuestosView,
    })),
  ),
  "grupoesplendido/rh/catalogos/horarios": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.HorariosView,
    })),
  ),

  // RH - Empleados
  "grupoesplendido/rh/empleados/lista": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.EmpleadosView,
    })),
  ),

  // RH - Asistencia
  "grupoesplendido/rh/asistencia/registros": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.AsistenciaView,
    })),
  ),
  "grupoesplendido/rh/asistencia/checador": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.ChecadorView,
    })),
  ),

  // RH - Gestión
  "grupoesplendido/rh/gestion/vacaciones": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.VacacionesView,
    })),
  ),
  "grupoesplendido/rh/gestion/incidencias": lazy(() =>
    import("../../views/grupoesplendido/rh").then((module) => ({
      default: module.IncidenciasView,
    })),
  ),

  // Grupo Espléndido / Inventario / Activos Fijos (reutiliza la vista de SF)
  "grupoesplendido/inventario/activos-fijos/activos": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/activos-fijos").then(
      (module) => ({ default: module.FixedAssetsView }),
    ),
  ),
  "grupoesplendido/inventario/activos-fijos/tipos-activo": lazy(() =>
    import("../../views/splendidfarms/inventory/catalogos/activos-fijos").then(
      (module) => ({ default: module.AssetCategoriesView }),
    ),
  ),

  // ── CRM COMERCIAL (Grupo Espléndido y otras empresas) ──────────
  "grupoesplendido/crm/prospectos/prospectos": lazy(() =>
    import("../../views/crm/prospectos/prospectos").then((module) => ({
      default: module.ProspectosView,
    })),
  ),
  "splendidfarms/crm/prospectos/prospectos": lazy(() =>
    import("../../views/crm/prospectos/prospectos").then((module) => ({
      default: module.ProspectosView,
    })),
  ),
  "splendidbyporvenir/crm/prospectos/prospectos": lazy(() =>
    import("../../views/crm/prospectos/prospectos").then((module) => ({
      default: module.ProspectosView,
    })),
  ),
  "splendid-logistic/crm/prospectos/prospectos": lazy(() =>
    import("../../views/crm/prospectos/prospectos").then((module) => ({
      default: module.ProspectosView,
    })),
  ),
  "canes-agro/crm/prospectos/prospectos": lazy(() =>
    import("../../views/crm/prospectos/prospectos").then((module) => ({
      default: module.ProspectosView,
    })),
  ),

  // CRM · Clientes
  "grupoesplendido/crm/clientes/clientes": lazy(() =>
    import("../../views/crm/clientes/clientes").then((module) => ({
      default: module.ClientesView,
    })),
  ),
  "splendidfarms/crm/clientes/clientes": lazy(() =>
    import("../../views/crm/clientes/clientes").then((module) => ({
      default: module.ClientesView,
    })),
  ),
  "splendidbyporvenir/crm/clientes/clientes": lazy(() =>
    import("../../views/crm/clientes/clientes").then((module) => ({
      default: module.ClientesView,
    })),
  ),
  "splendid-logistic/crm/clientes/clientes": lazy(() =>
    import("../../views/crm/clientes/clientes").then((module) => ({
      default: module.ClientesView,
    })),
  ),
  "canes-agro/crm/clientes/clientes": lazy(() =>
    import("../../views/crm/clientes/clientes").then((module) => ({
      default: module.ClientesView,
    })),
  ),

  // CRM · Empresas Externas
  "grupoesplendido/crm/empresas-externas/empresas-externas": lazy(() =>
    import("../../views/crm/empresas-externas/empresas-externas").then(
      (module) => ({ default: module.EmpresasExternasView }),
    ),
  ),
  "splendidfarms/crm/empresas-externas/empresas-externas": lazy(() =>
    import("../../views/crm/empresas-externas/empresas-externas").then(
      (module) => ({ default: module.EmpresasExternasView }),
    ),
  ),
  "splendidbyporvenir/crm/empresas-externas/empresas-externas": lazy(() =>
    import("../../views/crm/empresas-externas/empresas-externas").then(
      (module) => ({ default: module.EmpresasExternasView }),
    ),
  ),
  "splendid-logistic/crm/empresas-externas/empresas-externas": lazy(() =>
    import("../../views/crm/empresas-externas/empresas-externas").then(
      (module) => ({ default: module.EmpresasExternasView }),
    ),
  ),
  "canes-agro/crm/empresas-externas/empresas-externas": lazy(() =>
    import("../../views/crm/empresas-externas/empresas-externas").then(
      (module) => ({ default: module.EmpresasExternasView }),
    ),
  ),

  // CRM · Actividades
  "grupoesplendido/crm/actividades/actividades": lazy(() =>
    import("../../views/crm/actividades/actividades").then((module) => ({
      default: module.ActividadesView,
    })),
  ),
  "splendidfarms/crm/actividades/actividades": lazy(() =>
    import("../../views/crm/actividades/actividades").then((module) => ({
      default: module.ActividadesView,
    })),
  ),
  "splendidbyporvenir/crm/actividades/actividades": lazy(() =>
    import("../../views/crm/actividades/actividades").then((module) => ({
      default: module.ActividadesView,
    })),
  ),
  "splendid-logistic/crm/actividades/actividades": lazy(() =>
    import("../../views/crm/actividades/actividades").then((module) => ({
      default: module.ActividadesView,
    })),
  ),
  "canes-agro/crm/actividades/actividades": lazy(() =>
    import("../../views/crm/actividades/actividades").then((module) => ({
      default: module.ActividadesView,
    })),
  ),

  // CRM · Catálogos (Vendedores, Regiones, Zonas, Bodegas)
  // Una sola vista con pestañas; cada submódulo abre el tab correspondiente.
  ...Object.fromEntries(
    [
      "grupoesplendido",
      "splendidfarms",
      "splendidbyporvenir",
      "splendid-logistic",
      "canes-agro",
    ].flatMap((emp) =>
      ["vendedores", "regiones", "zonas", "bodegas", "productos"].map((sub) => [
        `${emp}/crm/catalogos/${sub}`,
        lazy(() =>
          import("../../views/crm/catalogos/catalogos").then((module) => ({
            default: module.CatalogosCrmView,
          })),
        ),
      ]),
    ),
  ),

  // Ejemplo de submódulos personalizados:
  // 'splendidfarms/agricultural/agricola/siembras': lazy(() => import('../../views/splendidfarms/agricultural/siembras')),
};

// Si la empresa actual es "espejo" de otra (Enterprise.mirrorSource en el
// backend, expuesto como enterprise.mirrorSourceSlug), y no hay una vista
// registrada para su propio slug, se reusa la vista de la empresa que
// espeja — mismos componentes, datos propios y aislados (los hooks detrás
// de esas vistas resuelven la empresa actual dinámicamente vía
// getCurrentEnterpriseSlug(), no la tienen hardcodeada).
//
// Devuelve la clave a usar en REGISTERED_MODULES (propia, o la del
// espejo), nunca el componente en sí — el acceso real
// (`REGISTERED_MODULES[key]`) se mantiene como una property lookup directa
// en cada call site, no detrás de esta función, porque el linter de React
// no puede probar que una función arbitraria siempre devuelve el mismo
// componente (ver react-hooks/static-components).
const resolveRegisteredKey = (key, enterpriseSlug, mirrorSourceSlug) => {
  if (REGISTERED_MODULES[key]) return key;

  if (mirrorSourceSlug) {
    const mirroredKey = `${mirrorSourceSlug}${key.slice(enterpriseSlug.length)}`;
    if (REGISTERED_MODULES[mirroredKey]) return mirroredKey;
  }

  return null;
};

const ModuleLoader = () => {
  const {
    enterprise,
    application,
    module,
    submodule,
    getFilteredSubmodulesForModule,
    workspace,
  } = useWorkspace();
  const { empaqueActivo } = useEmpaqueOA();

  const tieneHidrotermico =
    empaqueActivo?.usaHidrotermico === true ||
    empaqueActivo?.usa_hidrotermico === true ||
    empaqueActivo?.usaHidrotermico === 1 ||
    empaqueActivo?.usa_hidrotermico === 1 ||
    empaqueActivo?.usaHidrotermico === "1" ||
    empaqueActivo?.usa_hidrotermico === "1";

  // Obtener parámetros de la URL para rutas con IDs específicos
  const { temporadaId } = useParams();

  // Si no hay módulo seleccionado, no renderizar nada
  if (!module) {
    return null;
  }

  // Construir la clave del módulo
  const enterpriseSlug = enterprise?.slug;
  const applicationSlug = application?.slug;
  const moduleSlug = module?.slug;
  const submoduleSlug = submodule?.slug;

  // Verificar si hay una ruta con ID específico (ej: temporadas/:id)
  if (temporadaId) {
    const detailKey = `${enterpriseSlug}/${applicationSlug}/${moduleSlug}/temporadas/:id`;
    const resolvedDetailKey = resolveRegisteredKey(
      detailKey,
      enterpriseSlug,
      enterprise?.mirrorSourceSlug,
    );
    if (resolvedDetailKey && REGISTERED_MODULES[resolvedDetailKey]) {
      const CustomComponent = REGISTERED_MODULES[resolvedDetailKey];
      return (
        <Suspense fallback={<LoadingScreen message='Cargando detalle...' />}>
          <CustomComponent />
        </Suspense>
      );
    }
  }

  // Si hay submódulo seleccionado
  if (submodule) {
    if (
      moduleSlug === "empaque" &&
      submoduleSlug === "lavado" &&
      !tieneHidrotermico
    ) {
      return (
        <div className='container mx-auto px-4 md:px-6 py-6'>
          <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center'>
            <h2 className='text-xl font-bold text-gray-900 dark:text-white mb-2'>
              Acceso no disponible
            </h2>
            <p className='text-gray-600 dark:text-gray-400'>
              El submódulo Lavado solo está disponible para empaques con
              hidrotérmico habilitado.
            </p>
          </div>
        </div>
      );
    }

    const submoduleKey = `${enterpriseSlug}/${applicationSlug}/${moduleSlug}/${submoduleSlug}`;
    const resolvedSubmoduleKey = resolveRegisteredKey(
      submoduleKey,
      enterpriseSlug,
      enterprise?.mirrorSourceSlug,
    );

    // Verificar si hay implementación personalizada
    if (resolvedSubmoduleKey && REGISTERED_MODULES[resolvedSubmoduleKey]) {
      const CustomComponent = REGISTERED_MODULES[resolvedSubmoduleKey];
      return (
        <Suspense
          fallback={<LoadingScreen message={`Cargando ${submodule.name}...`} />}
        >
          <CustomComponent />
        </Suspense>
      );
    }

    // Vista genérica del submódulo
    return <GenericSubmoduleView submodule={submodule} module={module} />;
  }

  // Si solo hay módulo seleccionado
  if (module) {
    const moduleKey = `${enterpriseSlug}/${applicationSlug}/${moduleSlug}`;
    const resolvedModuleKey = resolveRegisteredKey(
      moduleKey,
      enterpriseSlug,
      enterprise?.mirrorSourceSlug,
    );

    // Verificar si hay implementación personalizada
    if (resolvedModuleKey && REGISTERED_MODULES[resolvedModuleKey]) {
      const CustomComponent = REGISTERED_MODULES[resolvedModuleKey];
      return (
        <Suspense
          fallback={<LoadingScreen message={`Cargando ${module.name}...`} />}
        >
          <CustomComponent />
        </Suspense>
      );
    }

    // Vista genérica del módulo: mostrar submódulos disponibles
    let submodules = getFilteredSubmodulesForModule(module);

    // Excluir submódulos específicos según el módulo
    if (moduleSlug === "empaque") {
      submodules = submodules.filter((s) => s.slug !== "venta-rezaga");
    }

    return <GenericModuleView module={module} submodules={submodules} />;
  }

  return null;
};

/**
 * Vista genérica para un módulo (muestra submódulos como tarjetas)
 */
const GenericModuleView = ({ module, submodules }) => {
  const { navigateToWorkspace } = useWorkspaceNavigation();

  const handleSelectSubmodule = (submodule) => {
    navigateToWorkspace({ module, submodule });
  };

  return (
    <div className='container mx-auto px-4 md:px-6 py-4 md:py-8'>
      <div className='space-y-6'>
        {/* Header del módulo */}
        <div>
          <div className='flex items-center gap-3 mb-2'>
            <div className='w-12 h-12 bg-linear-to-br from-brand-500 to-brand-600 rounded-[10px_10px_10px_3px] flex items-center justify-center shadow-lg shadow-brand-500/25'>
              <DynamicIcon
                name={module.icon || "Folder"}
                className='w-6 h-6 text-white'
              />
            </div>
            <h1 className='font-display text-3xl font-semibold text-gray-900 dark:text-white'>
              {module.name}
            </h1>
          </div>
          {module.description && (
            <p className='text-gray-600 dark:text-gray-400 text-lg'>
              {module.description}
            </p>
          )}
        </div>

        {/* Grid de submódulos */}
        {submodules && submodules.length > 0 ? (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {submodules.map((submodule, index) => (
              <motion.button
                key={submodule.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{
                  y: -4,
                  transition: { duration: 0.2 },
                }}
                onClick={() => handleSelectSubmodule(submodule)}
                className='bg-white dark:bg-gray-800 rounded-[16px_16px_16px_6px] shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-800 transition-all text-left group'
              >
                <div className='w-12 h-12 bg-linear-to-br from-brand-500 to-brand-600 rounded-[10px_10px_10px_3px] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-brand-500/25'>
                  <DynamicIcon
                    name={submodule.icon || "FileText"}
                    className='w-6 h-6 text-white'
                  />
                </div>
                <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-brand-600 transition-colors'>
                  {submodule.name}
                </h3>
                {submodule.description && (
                  <p className='text-sm text-gray-600 dark:text-gray-400 line-clamp-2'>
                    {submodule.description}
                  </p>
                )}
                <div className='flex items-center gap-1 mt-4 text-brand-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity'>
                  <span>Acceder</span>
                  <ArrowUpRight className='w-4 h-4' />
                </div>
              </motion.button>
            ))}
          </div>
        ) : (
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center'>
            <DynamicIcon
              name={module.icon || "Folder"}
              className='w-16 h-16 text-gray-300 dark:text-gray-400 mx-auto mb-4'
            />
            <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>
              No hay submódulos disponibles
            </h3>
            <p className='text-gray-600 dark:text-gray-400'>
              Este módulo aún no tiene submódulos configurados o no tienes
              permisos para verlos.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Vista genérica para un submódulo
 */
const GenericSubmoduleView = ({ submodule, module }) => {
  return (
    <div className='container mx-auto px-4 md:px-6 py-4 md:py-8'>
      <div className='space-y-6'>
        {/* Header del submódulo */}
        <div>
          <div className='flex items-center gap-3 mb-2'>
            <div className='w-12 h-12 bg-linear-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25'>
              <DynamicIcon
                name={submodule.icon || "FileText"}
                className='w-6 h-6 text-white'
              />
            </div>
            <div>
              <div className='text-sm text-gray-500 dark:text-gray-400'>
                {module.name}
              </div>
              <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
                {submodule.name}
              </h1>
            </div>
          </div>
          {submodule.description && (
            <p className='text-gray-600 dark:text-gray-400 text-lg'>
              {submodule.description}
            </p>
          )}
        </div>

        {/* Contenido placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className='bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12'
        >
          <div className='text-center'>
            <div className='w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6'>
              <DynamicIcon
                name={submodule.icon || "FileText"}
                className='w-10 h-10 text-green-600'
              />
            </div>
            <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-3'>
              Vista Genérica del Submódulo
            </h3>
            <p className='text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto'>
              Este submódulo está usando una vista genérica. Para personalizar
              esta vista, crea un componente en{" "}
              <code className='bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm'>
                modules/{module.slug}/{submodule.slug}/
              </code>
            </p>
            <div className='bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-left max-w-lg mx-auto'>
              <p className='text-sm text-gray-700 dark:text-gray-300 font-semibold mb-2'>
                Información del submódulo:
              </p>
              <ul className='text-sm text-gray-600 dark:text-gray-400 space-y-1'>
                <li>
                  <strong>ID:</strong> {submodule.id}
                </li>
                <li>
                  <strong>Slug:</strong> {submodule.slug}
                </li>
                <li>
                  <strong>Icono:</strong> {submodule.icon}
                </li>
                {submodule.route && (
                  <li>
                    <strong>Ruta:</strong> {submodule.route}
                  </li>
                )}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ModuleLoader;

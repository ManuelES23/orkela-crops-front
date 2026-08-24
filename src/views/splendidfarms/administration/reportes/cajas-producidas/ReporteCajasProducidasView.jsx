import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Download,
  Factory,
  FileText,
  Filter,
  Layers,
  Package,
  RefreshCw,
  Search,
  Sprout,
  Users,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { exportRowsToExcel } from "../../../../../utils/excelExport";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/produccion`;

const REPORT_HEADERS = {
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "reportes",
  "X-Submodule-Slug": "cajas-producidas",
};

const normalizeText = (value) => String(value ?? "").trim();
const normalizeKey = (value) => normalizeText(value).toLowerCase();

const firstText = (...values) => {
  for (const value of values) {
    const text = normalizeText(value);
    if (text) return text;
  }
  return "-";
};

const primitiveText = (value) => {
  if (typeof value === "string" || typeof value === "number") {
    const text = String(value).trim();
    return text || "-";
  }

  return "";
};

const toDay = (value) => {
  if (!value) return "-";
  const text = String(value).trim();
  const match = text.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  return "-";
};

const toNumber = (value) => {
  const parsed = Number(
    String(value ?? "")
      .replace(/,/g, "")
      .trim(),
  );

  return Number.isFinite(parsed) ? parsed : 0;
};

const formatPerson = (person) => {
  if (!person) return "-";

  const primitive = primitiveText(person);
  if (primitive) return primitive;

  const name = firstText(
    person?.nombre,
    person?.name,
    person?.razonSocial,
    person?.razon_social,
    person?.descripcion,
  );

  if (name === "-") return "-";

  const surname = firstText(
    person?.apellido,
    person?.apellido_paterno,
    person?.apellidoMaterno,
    person?.lastName,
  );

  return surname === "-" ? name : `${name} ${surname}`.trim();
};

const getLoteDisplayName = (lote) => {
  if (!lote) return "-";

  return firstText(
    lote?.nombre,
    lote?.name,
    lote?.nombreCompleto,
    lote?.nombre_completo,
    lote?.codigo,
    lote?.codigoCompleto,
    lote?.codigo_completo,
    lote?.clave,
    lote?.numeroLote,
    lote?.numero_lote,
  );
};

const getTemporadaName = (item = {}) =>
  firstText(
    primitiveText(item?.temporada),
    item?.temporada?.nombre,
    item?.temporada?.name,
    item?.temporadaNombre,
    item?.temporada_nombre,
    item?.proceso?.temporada?.nombre,
    item?.proceso?.temporada?.name,
    item?.proceso?.recepcion?.temporada?.nombre,
    item?.proceso?.recepcion?.temporada?.name,
    item?.detalles?.[0]?.proceso?.recepcion?.temporada?.nombre,
    item?.detalles?.[0]?.proceso?.recepcion?.temporada?.name,
  );

const getCultivoName = (item = {}) =>
  firstText(
    primitiveText(item?.cultivo),
    item?.temporada?.cultivo?.nombre,
    item?.temporada?.cultivo?.name,
    item?.temporada?.cultivoNombre,
    item?.temporada?.cultivo_nombre,
    item?.cultivo?.nombre,
    item?.cultivo?.name,
    item?.proceso?.cultivo?.nombre,
    item?.proceso?.cultivo?.name,
    item?.proceso?.recepcion?.salidaCampo?.cultivo?.nombre,
    item?.proceso?.recepcion?.salidaCampo?.cultivo?.name,
    item?.proceso?.recepcion?.temporada?.cultivo?.nombre,
    item?.proceso?.recepcion?.temporada?.cultivo?.name,
    item?.detalles?.[0]?.proceso?.recepcion?.salidaCampo?.cultivo?.nombre,
    item?.detalles?.[0]?.proceso?.recepcion?.salidaCampo?.cultivo?.name,
  );

const getEmpaqueName = (item = {}) =>
  firstText(
    item?.entity?.name,
    item?.entity?.nombre,
    item?.entityName,
    item?.entity_name,
    item?.empaque?.name,
    item?.empaque?.nombre,
    item?.proceso?.entity?.name,
    item?.proceso?.entity?.nombre,
  );

const getFolio = (item = {}) =>
  firstText(
    item?.proceso?.recepcion?.folioRecepcion,
    item?.proceso?.recepcion?.folio_recepcion,
    item?.detalles?.[0]?.proceso?.recepcion?.folioRecepcion,
    item?.detalles?.[0]?.proceso?.recepcion?.folio_recepcion,
    item?.folioProduccion,
    item?.folio_produccion,
    item?.folio,
    item?.numeroPallet,
    item?.numero_pallet,
  );

const getProductorName = (item = {}) =>
  formatPerson(
    item?.productor ||
      item?.proceso?.productor ||
      item?.proceso?.recepcion?.salidaCampo?.productor,
  );

const getVariedadName = (item = {}) =>
  firstText(
    item?.variedadNombre,
    item?.variedad_nombre,
    item?.variedad?.nombre,
    item?.variedad?.name,
    item?.proceso?.variedad?.nombre,
    item?.proceso?.variedad?.name,
    item?.proceso?.recepcion?.variedad?.nombre,
    item?.proceso?.recepcion?.variedad?.name,
  );

const getPresentacionPallet = (item = {}) =>
  firstText(
    item?.recipe?.name,
    item?.recipe?.nombre,
    item?.receta?.nombre,
    item?.recipeName,
    item?.recipe_name,
    item?.presentacion,
    item?.presentacionPallet,
    item?.presentacion_pallet,
  );

const getCalibreName = (item = {}) =>
  firstText(
    item?.calibre,
    item?.calibreNombre,
    item?.calibre_nombre,
    item?.calibre?.nombre,
    item?.calibre?.name,
  );

const getLoteName = (item = {}) =>
  firstText(
    getLoteDisplayName(item?.proceso?.recepcion?.lote),
    getLoteDisplayName(item?.proceso?.recepcion?.salidaCampo?.lote),
    getLoteDisplayName(item?.detalles?.[0]?.proceso?.recepcion?.lote),
    getLoteDisplayName(
      item?.detalles?.[0]?.proceso?.recepcion?.salidaCampo?.lote,
    ),
    getLoteDisplayName(item?.proceso?.lote),
    item?.loteProductoTerminado,
    item?.lote_producto_terminado,
    item?.proceso?.recepcion?.lote_producto_terminado,
    item?.detalles?.[0]?.proceso?.recepcion?.lote_producto_terminado,
  );

const getCajas = (produccion, detalle) =>
  toNumber(
    detalle?.totalCajas ??
      detalle?.total_cajas ??
      detalle?.cajas ??
      produccion?.totalCajas ??
      produccion?.total_cajas ??
      produccion?.cajas,
  );

const buildRow = (produccion, detalle = null) => {
  const source = detalle || produccion || {};
  const context = {
    ...produccion,
    ...source,
  };

  return {
    fecha: toDay(
      source?.fechaProduccion ||
        source?.fecha_produccion ||
        produccion?.fechaProduccion ||
        produccion?.fecha_produccion ||
        source?.createdAt ||
        source?.created_at,
    ),
    temporada: getTemporadaName(context),
    cultivo: getCultivoName(context),
    empaque: getEmpaqueName(context),
    folio: getFolio(context),
    productor: getProductorName(context),
    variedad: getVariedadName(context),
    presentacionPallet: getPresentacionPallet(context),
    calibre: getCalibreName(context),
    lote: getLoteName(context),
    numeroCajas: getCajas(produccion, detalle),
  };
};

const collectRows = (producciones) => {
  const rows = [];

  (Array.isArray(producciones) ? producciones : []).forEach((produccion) => {
    const detalles =
      Array.isArray(produccion?.detalles) && produccion.detalles.length
        ? produccion.detalles
        : [];

    if (detalles.length === 0) {
      rows.push(buildRow(produccion));
      return;
    }

    detalles.forEach((detalle) => {
      rows.push(buildRow(produccion, detalle));
    });
  });

  return rows.filter((row) => {
    const hasContent =
      row.folio !== "-" ||
      row.temporada !== "-" ||
      row.cultivo !== "-" ||
      row.empaque !== "-" ||
      row.productor !== "-" ||
      row.variedad !== "-" ||
      row.presentacionPallet !== "-" ||
      row.numeroCajas > 0;

    return hasContent;
  });
};

const groupRows = (rows) => {
  const map = new Map();

  rows.forEach((row) => {
    const key = [
      row.fecha,
      row.temporada,
      row.cultivo,
      row.empaque,
      row.folio,
      row.productor,
      row.variedad,
      row.presentacionPallet,
      row.calibre,
      row.lote,
    ]
      .map(normalizeKey)
      .join("__");

    if (!map.has(key)) {
      map.set(key, {
        ...row,
        numeroCajas: 0,
      });
    }

    const current = map.get(key);
    current.numeroCajas += row.numeroCajas;
  });

  return Array.from(map.values()).sort(
    (a, b) =>
      String(b.fecha).localeCompare(String(a.fecha)) ||
      String(a.folio).localeCompare(String(b.folio), "es", {
        sensitivity: "base",
      }) ||
      String(a.productor).localeCompare(String(b.productor), "es", {
        sensitivity: "base",
      }),
  );
};

const collectPalletRows = (producciones) =>
  (Array.isArray(producciones) ? producciones : [])
    .map((produccion) => ({
      fecha: toDay(
        produccion?.fechaProduccion ||
          produccion?.fecha_produccion ||
          produccion?.createdAt ||
          produccion?.created_at,
      ),
      temporada: getTemporadaName(produccion),
      cultivo: getCultivoName(produccion),
      empaque: getEmpaqueName(produccion),
      folio: getFolio(produccion),
      productor: getProductorName(produccion),
      variedad: getVariedadName(produccion),
      presentacionPallet: getPresentacionPallet(produccion),
      calibre: getCalibreName(produccion),
      lote: getLoteName(produccion),
      numeroPallet: firstText(
        produccion?.numeroPallet,
        produccion?.numero_pallet,
      ),
      numeroCajas: toNumber(produccion?.totalCajas ?? produccion?.total_cajas),
    }))
    .filter(
      (row) => row.numeroCajas > 0 || row.folio !== "-" || row.empaque !== "-",
    );

const groupPallets = (rows) => {
  const map = new Map();

  rows.forEach((row) => {
    const key = [
      row.fecha,
      row.temporada,
      row.cultivo,
      row.empaque,
      row.folio,
      row.productor,
      row.variedad,
      row.presentacionPallet,
      row.calibre,
      row.lote,
      row.numeroPallet,
    ]
      .map(normalizeKey)
      .join("__");

    if (!map.has(key)) {
      map.set(key, { ...row, numeroCajas: 0 });
    }

    const current = map.get(key);
    current.numeroCajas += row.numeroCajas;
  });

  return Array.from(map.values()).sort(
    (a, b) =>
      String(b.fecha).localeCompare(String(a.fecha)) ||
      String(a.folio).localeCompare(String(b.folio), "es", {
        sensitivity: "base",
      }) ||
      String(a.productor).localeCompare(String(b.productor), "es", {
        sensitivity: "base",
      }),
  );
};

const filterRows = (rows, filters, search) => {
  const term = normalizeKey(search);

  return rows.filter((row) => {
    if (filters.temporada && row.temporada !== filters.temporada) return false;
    if (filters.cultivo && row.cultivo !== filters.cultivo) return false;
    if (filters.empaque && row.empaque !== filters.empaque) return false;
    if (filters.variedad && row.variedad !== filters.variedad) return false;
    if (filters.productor && row.productor !== filters.productor) return false;
    if (
      filters.presentacionPallet &&
      row.presentacionPallet !== filters.presentacionPallet
    )
      return false;
    if (
      filters.fechaDesde &&
      row.fecha !== "-" &&
      row.fecha < filters.fechaDesde
    )
      return false;
    if (
      filters.fechaHasta &&
      row.fecha !== "-" &&
      row.fecha > filters.fechaHasta
    )
      return false;

    if (!term) return true;

    const haystack = [
      row.fecha,
      row.temporada,
      row.cultivo,
      row.empaque,
      row.folio,
      row.productor,
      row.variedad,
      row.presentacionPallet,
      row.calibre,
      row.lote,
      row.numeroPallet,
      row.numeroCajas,
    ]
      .map(normalizeKey)
      .join(" | ");

    return haystack.includes(term);
  });
};

const uniqueOptions = (rows, field) =>
  Array.from(
    new Set(
      rows
        .map((row) => normalizeText(row?.[field]))
        .filter((value) => value && value !== "-"),
    ),
  ).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("es-MX", {
    maximumFractionDigits: 2,
  });

const getCardIconClasses = (color) => {
  if (color === "emerald") {
    return "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400";
  }

  if (color === "amber") {
    return "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400";
  }

  if (color === "violet") {
    return "bg-violet-50 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400";
  }

  return "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400";
};

export const ReporteCajasProducidasView = () => {
  const alert = useAlert();
  const [producciones, setProducciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [activeTab, setActiveTab] = useState("cajas");
  const [filters, setFilters] = useState({
    temporada: "",
    cultivo: "",
    empaque: "",
    variedad: "",
    productor: "",
    presentacionPallet: "",
    fechaDesde: "",
    fechaHasta: "",
  });

  const loadProducciones = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchAPI(getApiBase(), {
        headers: REPORT_HEADERS,
      });
      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];
      setProducciones(data);
    } catch (error) {
      console.error("Error cargando reporte de cajas producidas:", error);
      setProducciones([]);
      alert.error(
        error.message || "No fue posible cargar el reporte de cajas producidas",
      );
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    loadProducciones();
  }, [loadProducciones]);

  const rows = useMemo(
    () => groupRows(collectRows(producciones)),
    [producciones],
  );

  const filteredRows = useMemo(
    () => filterRows(rows, filters, search),
    [rows, filters, search],
  );

  const palletRows = useMemo(
    () => groupPallets(collectPalletRows(producciones)),
    [producciones],
  );

  const filteredPalletRows = useMemo(
    () => filterRows(palletRows, filters, search),
    [palletRows, filters, search],
  );

  const options = useMemo(
    () => ({
      temporadas: uniqueOptions(rows, "temporada"),
      cultivos: uniqueOptions(rows, "cultivo"),
      empaques: uniqueOptions(rows, "empaque"),
      variedades: uniqueOptions(rows, "variedad"),
      productores: uniqueOptions(rows, "productor"),
      presentaciones: uniqueOptions(rows, "presentacionPallet"),
    }),
    [rows],
  );

  useEffect(() => {
    setPage(1);
  }, [filters, search, pageSize, activeTab]);

  const activeFilteredRows =
    activeTab === "pallets" ? filteredPalletRows : filteredRows;
  const totalPages = Math.max(
    1,
    Math.ceil(activeFilteredRows.length / pageSize),
  );
  const safePage = Math.min(page, totalPages);
  const pageRows = activeFilteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const totals = useMemo(() => {
    const activeRows =
      activeTab === "pallets" ? filteredPalletRows : filteredRows;
    return {
      registros: activeRows.length,
      cajas: activeRows.reduce((sum, row) => sum + row.numeroCajas, 0),
      productores: new Set(activeRows.map((row) => row.productor)).size,
      empaques: new Set(activeRows.map((row) => row.empaque)).size,
    };
  }, [activeTab, filteredRows, filteredPalletRows]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      temporada: "",
      cultivo: "",
      empaque: "",
      variedad: "",
      productor: "",
      presentacionPallet: "",
      fechaDesde: "",
      fechaHasta: "",
    });
    setSearch("");
  };

  const handleExport = () => {
    if (activeTab === "pallets") {
      const ok = exportRowsToExcel({
        rows: filteredPalletRows.map((row, index) => ({
          "No.": index + 1,
          Fecha: row.fecha,
          Temporada: row.temporada,
          Cultivo: row.cultivo,
          Empaque: row.empaque,
          Folio: row.folio,
          "Número pallet": row.numeroPallet,
          Productor: row.productor,
          Variedad: row.variedad,
          "Presentación pallet": row.presentacionPallet,
          Calibre: row.calibre,
          Lote: row.lote,
          Cajas: row.numeroCajas,
        })),
        fileName: "reporte_pallets_producidos",
        sheetName: "Pallets producidos",
        alert,
        totalLabel: "Totales",
      });
      if (ok) alert.success("Reporte exportado a Excel");
      return;
    }

    const ok = exportRowsToExcel({
      rows: filteredRows.map((row, index) => ({
        "No.": index + 1,
        Fecha: row.fecha,
        Temporada: row.temporada,
        Cultivo: row.cultivo,
        Empaque: row.empaque,
        Folio: row.folio,
        Productor: row.productor,
        Variedad: row.variedad,
        "Presentación pallet": row.presentacionPallet,
        Calibre: row.calibre,
        Lote: row.lote,
        "Número cajas": row.numeroCajas,
      })),
      fileName: "reporte_cajas_producidas_administracion",
      sheetName: "Cajas producidas",
      alert,
      totalLabel: "Totales",
    });

    if (ok) {
      alert.success("Reporte exportado a Excel");
    }
  };

  return (
    <div className='min-h-screen bg-gray-50 px-4 py-6 text-gray-900 dark:bg-gray-900 dark:text-white sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-[1600px] space-y-6'>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className='rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800'
        >
          <div className='flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-4xl space-y-3'>
              <div className='inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300'>
                <FileText className='h-3.5 w-3.5' />
                Administración · Reportes · Producción
              </div>
              <div>
                <h1 className='text-3xl font-semibold tracking-tight'>
                  Reporte de producción
                </h1>
                <p className='mt-2 max-w-3xl text-sm text-gray-600 dark:text-gray-300'>
                  Consulta global de producción con fecha, temporada, cultivo,
                  empaque, folio, productor, variedad, presentación pallet,
                  calibre, lote y número de cajas.
                </p>
              </div>
            </div>

            <div className='flex flex-wrap gap-3'>
              <button
                type='button'
                onClick={loadProducciones}
                className='inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-blue-700 dark:hover:text-blue-300'
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                Actualizar
              </button>
              <button
                type='button'
                onClick={handleExport}
                className='inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700'
              >
                <Download className='h-4 w-4' />
                Exportar Excel
              </button>
            </div>
          </div>

          <div className='mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
            {[
              {
                title: activeTab === "pallets" ? "Pallets" : "Registros",
                value: totals.registros,
                icon: activeTab === "pallets" ? Layers : Package,
                color: "blue",
              },
              {
                title: "Número cajas",
                value: formatNumber(totals.cajas),
                icon: Factory,
                color: "emerald",
              },
              {
                title: "Productores",
                value: totals.productores,
                icon: Users,
                color: "amber",
              },
              {
                title: "Empaques",
                value: totals.empaques,
                icon: Sprout,
                color: "violet",
              },
            ].map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className='rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800'
              >
                <div className='flex items-start justify-between gap-3'>
                  <div>
                    <p className='text-sm text-gray-500 dark:text-gray-400'>
                      {card.title}
                    </p>
                    <p className='mt-2 text-3xl font-semibold tracking-tight'>
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={
                      "rounded-2xl p-3 " + getCardIconClasses(card.color)
                    }
                  >
                    <card.icon className='h-5 w-5' />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className='rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800'
        >
          <div className='flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between'>
            <div>
              <h2 className='text-lg font-semibold'>Filtros</h2>
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
                Filtra por temporada, cultivo, empaque, productor o rango de
                fechas.
              </p>
            </div>
            <div className='flex flex-wrap gap-3'>
              <div className='relative'>
                <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400' />
                <input
                  type='text'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder='Buscar por folio, productor, variedad o lote...'
                  className='w-full min-w-[280px] rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900'
                />
              </div>
              <button
                type='button'
                onClick={clearFilters}
                className='inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200'
              >
                <Filter className='h-4 w-4' />
                Limpiar filtros
              </button>
            </div>
          </div>

          <div className='mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {[
              {
                label: "Temporada",
                field: "temporada",
                options: options.temporadas,
              },
              {
                label: "Cultivo",
                field: "cultivo",
                options: options.cultivos,
              },
              {
                label: "Empaque",
                field: "empaque",
                options: options.empaques,
              },
              {
                label: "Variedad",
                field: "variedad",
                options: options.variedades,
              },
              {
                label: "Productor",
                field: "productor",
                options: options.productores,
              },
              {
                label: "Presentación pallet",
                field: "presentacionPallet",
                options: options.presentaciones,
              },
            ].map((filter) => (
              <label key={filter.field} className='space-y-2 text-sm'>
                <span className='block font-medium text-gray-700 dark:text-gray-200'>
                  {filter.label}
                </span>
                <select
                  value={filters[filter.field]}
                  onChange={(event) =>
                    handleFilterChange(filter.field, event.target.value)
                  }
                  className='w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900'
                >
                  <option value=''>Todos</option>
                  {filter.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            ))}

            <label className='space-y-2 text-sm'>
              <span className='block font-medium text-gray-700 dark:text-gray-200'>
                Fecha desde
              </span>
              <input
                type='date'
                value={filters.fechaDesde}
                onChange={(event) =>
                  handleFilterChange("fechaDesde", event.target.value)
                }
                className='w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900'
              />
            </label>

            <label className='space-y-2 text-sm'>
              <span className='block font-medium text-gray-700 dark:text-gray-200'>
                Fecha hasta
              </span>
              <input
                type='date'
                value={filters.fechaHasta}
                onChange={(event) =>
                  handleFilterChange("fechaHasta", event.target.value)
                }
                className='w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900'
              />
            </label>

            <label className='space-y-2 text-sm'>
              <span className='block font-medium text-gray-700 dark:text-gray-200'>
                Registros por página
              </span>
              <select
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
                className='w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900'
              >
                {[25, 50, 100].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className='overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800'
        >
          <div className='border-b border-gray-200 px-5 py-4 dark:border-gray-700'>
            <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
              <div>
                <h2 className='text-lg font-semibold'>Producción</h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  {activeFilteredRows.length} registros filtrados de{" "}
                  {activeTab === "pallets" ? palletRows.length : rows.length}{" "}
                  totales.
                </p>
              </div>
              <div className='flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400'>
                <CalendarDays className='h-4 w-4' />
                Página {safePage} de {totalPages}
              </div>
            </div>
            <div className='mt-4 flex gap-2'>
              <button
                type='button'
                onClick={() => setActiveTab("cajas")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  activeTab === "cajas"
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                }`}
              >
                <Package className='h-4 w-4' />
                Cajas producidas
              </button>
              <button
                type='button'
                onClick={() => setActiveTab("pallets")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  activeTab === "pallets"
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                }`}
              >
                <Layers className='h-4 w-4' />
                Pallets producidos
              </button>
            </div>
          </div>

          {loading ? (
            <div className='flex min-h-80 items-center justify-center px-6 py-14 text-sm text-gray-500 dark:text-gray-400'>
              Cargando reporte de producción...
            </div>
          ) : activeFilteredRows.length === 0 ? (
            <div className='flex min-h-80 flex-col items-center justify-center px-6 py-14 text-center'>
              <div className='rounded-3xl bg-gray-100 p-4 text-gray-500 dark:bg-gray-700 dark:text-gray-300'>
                <Package className='h-8 w-8' />
              </div>
              <h3 className='mt-4 text-lg font-semibold'>No hay resultados</h3>
              <p className='mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400'>
                Ajusta los filtros o actualiza la consulta para ver{" "}
                {activeTab === "pallets" ? "pallets" : "cajas"} disponibles.
              </p>
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                <thead className='bg-gray-50 dark:bg-gray-900/60'>
                  <tr>
                    {[
                      "Fecha",
                      "Temporada",
                      "Cultivo",
                      "Empaque",
                      "Folio",
                      "Productor",
                      "Variedad",
                      "Presentación pallet",
                      "Calibre",
                      "Lote",
                      ...(activeTab === "pallets" ? ["Número pallet"] : []),
                      "Número cajas",
                    ].map((header) => (
                      <th
                        key={header}
                        className='px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400'
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {pageRows.map((row, index) => (
                    <tr
                      key={
                        row.folio +
                        "-" +
                        row.fecha +
                        "-" +
                        (row.numeroPallet || "") +
                        "-" +
                        index
                      }
                      className='transition hover:bg-gray-50 dark:hover:bg-gray-700/40'
                    >
                      {[
                        row.fecha,
                        row.temporada,
                        row.cultivo,
                        row.empaque,
                        row.folio,
                        row.productor,
                        row.variedad,
                        row.presentacionPallet,
                        row.calibre,
                        row.lote,
                        ...(activeTab === "pallets" ? [row.numeroPallet] : []),
                      ].map((value, cellIndex) => (
                        <td
                          key={index + "-" + cellIndex}
                          className='whitespace-nowrap px-4 py-3 text-sm text-gray-700 dark:text-gray-200'
                        >
                          {value || "-"}
                        </td>
                      ))}
                      <td className='whitespace-nowrap px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white'>
                        {formatNumber(row.numeroCajas)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className='flex flex-col gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-700 lg:flex-row lg:items-center lg:justify-between'>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Mostrando {pageRows.length} de {activeFilteredRows.length}{" "}
              registros filtrados.
            </p>

            <div className='flex flex-wrap items-center gap-2'>
              <button
                type='button'
                disabled={safePage <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className='rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200'
              >
                Anterior
              </button>

              <div className='rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200'>
                {safePage} / {totalPages}
              </div>

              <button
                type='button'
                disabled={safePage >= totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                className='rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200'
              >
                Siguiente
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ReporteCajasProducidasView;

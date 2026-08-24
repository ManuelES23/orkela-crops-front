import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Download,
  Filter,
  Package,
  RefreshCw,
  Search,
  Ship,
  Store,
  Truck,
  Users,
  FileText,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { exportRowsToExcel } from "../../../../../utils/excelExport";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/embarques`;

const REPORT_HEADERS = {
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "reportes",
  "X-Submodule-Slug": "embarques",
};

const normalizeText = (value) => String(value ?? "").trim();

const normalizeKey = (value) => normalizeText(value).toLowerCase();

const firstText = (...values) => {
  for (const value of values) {
    const text = normalizeText(value);
    if (text) return text;
  }
  return "—";
};

const primitiveText = (value) => {
  if (typeof value === "string" || typeof value === "number") {
    const text = String(value).trim();
    return text || "—";
  }

  return "";
};

const getLoteDisplayName = (lote) => {
  if (!lote) return "—";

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

const formatPerson = (person) => {
  if (!person) return "—";

  const primitive = primitiveText(person);
  if (primitive) return primitive;

  const name = firstText(
    person?.nombre,
    person?.name,
    person?.razonSocial,
    person?.razon_social,
    person?.descripcion,
  );
  if (name === "—") return "—";

  const surname = firstText(
    person?.apellido,
    person?.apellido_paterno,
    person?.apellidoMaterno,
    person?.lastName,
  );

  return surname === "—" ? name : `${name} ${surname}`.trim();
};

const toDay = (value) => {
  if (!value) return "—";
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
  return "—";
};

const toNumber = (value) => {
  const parsed = Number(
    String(value ?? "")
      .replace(/,/g, "")
      .trim(),
  );
  return Number.isFinite(parsed) ? parsed : 0;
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
    item?.produccion?.proceso?.recepcion?.temporada?.nombre,
    item?.produccion?.proceso?.recepcion?.temporada?.name,
    item?.produccion?.proceso?.temporada?.nombre,
    item?.produccion?.proceso?.temporada?.name,
    item?.recepcion?.temporada?.nombre,
    item?.recepcion?.temporada?.name,
    item?.detalles?.[0]?.produccion?.proceso?.recepcion?.temporada?.nombre,
    item?.detalles?.[0]?.produccion?.proceso?.recepcion?.temporada?.name,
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
    item?.produccion?.proceso?.recepcion?.salidaCampo?.cultivo?.nombre,
    item?.produccion?.proceso?.recepcion?.salidaCampo?.cultivo?.name,
    item?.produccion?.proceso?.cultivo?.nombre,
    item?.produccion?.proceso?.cultivo?.name,
    item?.detalles?.[0]?.produccion?.proceso?.recepcion?.salidaCampo?.cultivo
      ?.nombre,
    item?.detalles?.[0]?.produccion?.proceso?.recepcion?.salidaCampo?.cultivo
      ?.name,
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
    item?.proceso?.produccion?.entity?.name,
    item?.proceso?.produccion?.entity?.nombre,
    item?.proceso?.entity?.name,
    item?.proceso?.entity?.nombre,
    item?.produccion?.entity?.name,
    item?.produccion?.entity?.nombre,
    item?.produccion?.proceso?.entity?.name,
    item?.produccion?.proceso?.entity?.nombre,
    item?.detalles?.[0]?.produccion?.proceso?.entity?.name,
    item?.detalles?.[0]?.produccion?.proceso?.entity?.nombre,
  );

const getManifiestoName = (item = {}) =>
  firstText(
    item?.manifiesto,
    item?.manifiestoNumero,
    item?.manifiesto_numero,
    item?.folio,
    item?.folioManifiesto,
    item?.folio_manifiesto,
    item?.numeroManifiesto,
    item?.numero_manifiesto,
    item?.codigo,
    item?.name,
  );

const getProductorName = (item = {}) =>
  formatPerson(
    item?.productor ||
      item?.proceso?.productor ||
      item?.proceso?.recepcion?.salidaCampo?.productor ||
      item?.produccion?.proceso?.productor ||
      item?.produccion?.proceso?.recepcion?.salidaCampo?.productor ||
      item?.proceso?.recepcion?.salidaCampo?.productor ||
      item?.recepcion?.salidaCampo?.productor ||
      item?.salidaCampo?.productor ||
      item?.detalles?.[0]?.produccion?.proceso?.productor ||
      item?.detalles?.[0]?.produccion?.proceso?.recepcion?.salidaCampo
        ?.productor,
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
    item?.recepcion?.variedad?.nombre,
    item?.recepcion?.variedad?.name,
    item?.produccion?.variedad?.nombre,
    item?.produccion?.variedad?.name,
    item?.produccion?.proceso?.variedad?.nombre,
    item?.produccion?.proceso?.variedad?.name,
    item?.produccion?.proceso?.recepcion?.variedad?.nombre,
    item?.produccion?.proceso?.recepcion?.variedad?.name,
  );

const getPresentationPalletName = (item = {}) =>
  firstText(
    item?.recipe?.name,
    item?.recipe?.nombre,
    item?.receta?.nombre,
    item?.recipeName,
    item?.recipe_name,
    item?.presentacionPallet,
    item?.presentacion_pallet,
    item?.produccion?.recipe?.name,
    item?.produccion?.recipe?.nombre,
    item?.produccion?.receta?.nombre,
  );

const getCalibreName = (item = {}) =>
  firstText(
    item?.calibre,
    item?.calibreNombre,
    item?.calibre_nombre,
    item?.calibre?.nombre,
    item?.calibre?.name,
    item?.proceso?.calibre,
    item?.produccion?.calibre,
    item?.produccion?.detalles?.[0]?.calibre,
  );

const getDistribuidoraName = (item = {}) =>
  firstText(
    item?.consigneNombre,
    item?.consigne?.nombreCorto,
    item?.consigne?.nombre,
    item?.consignatario?.nombreCorto,
    item?.consignatario?.nombre,
    item?.distribuidora?.nombreCorto,
    item?.distribuidora?.nombre,
    item?.consignee?.name,
    item?.consignee?.nombre,
    item?.destinatario?.nombre,
  );

const getLoteName = (item = {}) =>
  getLoteDisplayName(
    item?.proceso?.lote ||
      item?.proceso?.recepcion?.salidaCampo?.lote ||
      item?.produccion?.proceso?.lote ||
      item?.produccion?.proceso?.recepcion?.salidaCampo?.lote ||
      item?.recepcion?.salidaCampo?.lote ||
      item?.salidaCampo?.lote,
  );

const getBoxes = (embarque, detalle, pieza) =>
  toNumber(
    pieza?.totalCajas ??
      pieza?.total_cajas ??
      pieza?.cajas ??
      pieza?.cantidad ??
      detalle?.totalCajas ??
      detalle?.total_cajas ??
      detalle?.cajas ??
      detalle?.cantidad,
  );

const getKilos = (embarque, detalle, pieza) =>
  toNumber(
    pieza?.pesoNetoKg ??
      pieza?.peso_neto_kg ??
      detalle?.pesoNetoKg ??
      detalle?.peso_neto_kg,
  );

const buildRow = (embarque, detalle = {}, pieza = null) => {
  const source = pieza || detalle || embarque || {};
  // Para pallets mixtos, cada pieza pertenece al productor de su propio proceso.
  // Si usamos sólo detalle.productor (snapshot del pallet padre), todas las piezas
  // quedan atribuidas al mismo productor y se suman cajas de otros productores.
  const piezaProductor = pieza?.proceso?.productor ?? null;
  const context = {
    ...embarque,
    ...detalle,
    ...pieza,
    detalles: Array.isArray(embarque?.detalles) ? embarque.detalles : [],
    // Sobreescribir con el productor real de la pieza cuando esté disponible
    ...(piezaProductor ? { productor: piezaProductor } : {}),
  };
  const fecha = toDay(
    source?.fechaEmbarque ||
      source?.fecha_embarque ||
      source?.fecha ||
      detalle?.fechaEmbarque ||
      detalle?.fecha ||
      embarque?.fechaEmbarque ||
      embarque?.fecha,
  );

  return {
    fecha,
    temporada: getTemporadaName(context),
    cultivo: getCultivoName(context),
    empaque: getEmpaqueName(context),
    manifiesto: getManifiestoName(embarque || detalle || source),
    productor: getProductorName(context),
    variedad: getVariedadName(context),
    calibre: getCalibreName(context),
    presentacionPallet: getPresentationPalletName(context),
    distribuidora: getDistribuidoraName(context),
    lote: getLoteName(context),
    cajas: getBoxes(embarque, detalle, pieza),
    kilos: getKilos(embarque, detalle, pieza),
  };
};

const collectRows = (embarques) => {
  const rows = [];

  (Array.isArray(embarques) ? embarques : []).forEach((embarque) => {
    const detalles =
      Array.isArray(embarque?.detalles) && embarque.detalles.length
        ? embarque.detalles
        : [];

    if (detalles.length === 0) return;

    detalles.forEach((detalle) => {
      const piezas =
        Array.isArray(detalle?.produccion?.detalles) &&
        detalle.produccion.detalles.length
          ? detalle.produccion.detalles
          : [null];

      piezas.forEach((pieza) => {
        rows.push(buildRow(embarque, detalle, pieza));
      });
    });
  });

  return rows.filter((row) => {
    const hasContent =
      row.manifiesto !== "—" ||
      row.temporada !== "—" ||
      row.cultivo !== "—" ||
      row.empaque !== "—" ||
      row.productor !== "—" ||
      row.variedad !== "—" ||
      row.calibre !== "—" ||
      row.presentacionPallet !== "—" ||
      row.cajas > 0;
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
      row.manifiesto,
      row.productor,
      row.variedad,
      row.calibre,
      row.presentacionPallet,
    ]
      .map(normalizeKey)
      .join("__");

    if (!map.has(key)) {
      map.set(key, {
        ...row,
        loteSet: new Set(row.lote !== "—" ? [row.lote] : []),
        cajas: 0,
        kilos: 0,
        registros: 0,
      });
    }

    const current = map.get(key);
    current.cajas += row.cajas;
    current.kilos += row.kilos;
    current.registros += 1;
    if (row.lote !== "—") current.loteSet.add(row.lote);
  });

  return Array.from(map.values())
    .map((row) => ({
      ...row,
      lote: Array.from(row.loteSet).filter(Boolean).join(" · ") || "—",
      loteSet: undefined,
    }))
    .sort(
      (a, b) =>
        String(b.fecha).localeCompare(String(a.fecha)) ||
        String(a.manifiesto).localeCompare(String(b.manifiesto), "es", {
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
      row.fecha !== "—" &&
      row.fecha < filters.fechaDesde
    )
      return false;
    if (
      filters.fechaHasta &&
      row.fecha !== "—" &&
      row.fecha > filters.fechaHasta
    )
      return false;

    if (!term) return true;

    const haystack = [
      row.fecha,
      row.temporada,
      row.cultivo,
      row.empaque,
      row.manifiesto,
      row.productor,
      row.variedad,
      row.calibre,
      row.presentacionPallet,
      row.lote,
      row.cajas,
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
        .filter((value) => value && value !== "—"),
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

export const ReporteEmbarquesView = () => {
  const alert = useAlert();
  const [embarques, setEmbarques] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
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

  const loadEmbarques = useCallback(async () => {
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
      setEmbarques(data);
    } catch (error) {
      console.error("Error cargando reporte de embarques:", error);
      setEmbarques([]);
      alert.error(
        error.message || "No fue posible cargar el reporte de embarques",
      );
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    loadEmbarques();
  }, [loadEmbarques]);

  const rows = useMemo(() => groupRows(collectRows(embarques)), [embarques]);

  const filteredRows = useMemo(
    () => filterRows(rows, filters, search),
    [rows, filters, search],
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
  }, [filters, search, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const totals = useMemo(
    () => ({
      embarques: filteredRows.length,
      cajas: filteredRows.reduce((sum, row) => sum + row.cajas, 0),
      productores: new Set(filteredRows.map((row) => row.productor)).size,
    }),
    [filteredRows],
  );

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
    const ok = exportRowsToExcel({
      rows: filteredRows.map((row, index) => ({
        "No.": index + 1,
        Fecha: row.fecha,
        Temporada: row.temporada,
        Cultivo: row.cultivo,
        Empaque: row.empaque,
        Manifiesto: row.manifiesto,
        Productor: row.productor,
        Variedad: row.variedad,
        Calibre: row.calibre,
        "Presentación pallet": row.presentacionPallet,
        Lote: row.lote,
        Cajas: row.cajas,
        Kg: row.kilos,
      })),
      fileName: "reporte_embarques_administracion",
      sheetName: "Embarques",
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
                Administración · Reportes · Embarques
              </div>
              <div>
                <h1 className='text-3xl font-semibold tracking-tight'>
                  Reporte administrativo de embarques
                </h1>
                <p className='mt-2 max-w-3xl text-sm text-gray-600 dark:text-gray-300'>
                  Consulta global de embarques y manifiestos del sistema con
                  filtros por temporada, cultivo, empaque, variedad, productor y
                  presentación pallet.
                </p>
              </div>
            </div>

            <div className='flex flex-wrap gap-3'>
              <button
                type='button'
                onClick={loadEmbarques}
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
                title: "Manifiestos",
                value: totals.embarques,
                icon: Ship,
                color: "blue",
              },
              {
                title: "Cajas",
                value: formatNumber(totals.cajas),
                icon: Package,
                color: "emerald",
              },
              {
                title: "Productores",
                value: totals.productores,
                icon: Users,
                color: "amber",
              },
              {
                title: "Presentaciones",
                value: new Set(
                  filteredRows.map((row) => row.presentacionPallet),
                ).size,
                icon: Store,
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
                Filtra el reporte sin perder el contexto de los manifiestos.
              </p>
            </div>
            <div className='flex flex-wrap gap-3'>
              <div className='relative'>
                <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400' />
                <input
                  type='text'
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder='Buscar por manifiesto, productor, variedad...'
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
          <div className='flex flex-col gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-700 lg:flex-row lg:items-center lg:justify-between'>
            <div>
              <h2 className='text-lg font-semibold'>Embarques</h2>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                {filteredRows.length} registros filtrados de {rows.length}{" "}
                totales.
              </p>
            </div>
            <div className='flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400'>
              <CalendarDays className='h-4 w-4' />
              Página {safePage} de {totalPages}
            </div>
          </div>

          {loading ? (
            <div className='flex min-h-80 items-center justify-center px-6 py-14 text-sm text-gray-500 dark:text-gray-400'>
              Cargando reporte de embarques...
            </div>
          ) : filteredRows.length === 0 ? (
            <div className='flex min-h-80 flex-col items-center justify-center px-6 py-14 text-center'>
              <div className='rounded-3xl bg-gray-100 p-4 text-gray-500 dark:bg-gray-700 dark:text-gray-300'>
                <Truck className='h-8 w-8' />
              </div>
              <h3 className='mt-4 text-lg font-semibold'>No hay resultados</h3>
              <p className='mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400'>
                Ajusta los filtros o actualiza la consulta para ver embarques y
                manifiestos disponibles.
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
                      "Manifiesto",
                      "Productor",
                      "Variedad",
                      "Calibre",
                      "Presentación pallet",
                      "Lote",
                      "Cajas",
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
                      key={row.manifiesto + "-" + row.fecha + "-" + index}
                      className='transition hover:bg-gray-50 dark:hover:bg-gray-700/40'
                    >
                      {[
                        row.fecha,
                        row.temporada,
                        row.cultivo,
                        row.empaque,
                        row.manifiesto,
                        row.productor,
                        row.variedad,
                        row.calibre,
                        row.presentacionPallet,
                        row.lote,
                      ].map((value, cellIndex) => (
                        <td
                          key={index + "-" + cellIndex}
                          className='whitespace-nowrap px-4 py-3 text-sm text-gray-700 dark:text-gray-200'
                        >
                          {value || "—"}
                        </td>
                      ))}
                      <td className='whitespace-nowrap px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white'>
                        {formatNumber(row.cajas)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className='flex flex-col gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-700 lg:flex-row lg:items-center lg:justify-between'>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Mostrando {pageRows.length} de {filteredRows.length} registros
              filtrados.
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

export default ReporteEmbarquesView;

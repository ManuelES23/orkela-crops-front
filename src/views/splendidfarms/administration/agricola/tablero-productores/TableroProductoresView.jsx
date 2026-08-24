import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { pdf } from "@react-pdf/renderer";
import * as XLSX from "xlsx";
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Search,
  Users,
  Package,
  DollarSign,
  TrendingDown,
  FileText,
  X,
  Loader2,
  Scale,
  Truck,
  Box,
  AlertTriangle,
  Percent,
  Download,
} from "lucide-react";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { API_URL } from "../../../../../config/api.config";
import {
  enterprisesAPI,
  fetchAPI,
  getCurrentEnterpriseSlug,
} from "../../../../../services/api";
import { brand } from "../../../../../brand.config";
import { useTableroProductores } from "../../../../../hooks/splendidfarms/administration/agricola/tablero-productores/useTableroProductores";
import { useTemporadas } from "../../../../../hooks/splendidfarms/administration/agricola/temporadas/useTemporadas";
import { EstadoCuentaPDF } from "../../../../../components/splendidfarms/administration/agricola/tablero-productores/EstadoCuentaPDF";

const formatMoney = (v) => {
  const num = parseFloat(v);
  if (isNaN(num)) return "$0.00";
  return (
    "$" +
    num.toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

const formatNum = (v, decimals = 2) => {
  const num = parseFloat(v);
  if (isNaN(num)) return "0";
  return num.toLocaleString("es-MX", { maximumFractionDigits: decimals });
};

const toNum = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const calcExcedenteRezagaPct = (row) => {
  const explicito = toNum(row?.excedente_rezaga_pct);
  if (explicito > 0) return explicito;
  const real = toNum(row?.porcentaje_rezaga_lavado ?? row?.porcentaje_rezaga);
  const aceptada = toNum(row?.convenio_porcentaje_rezaga);
  return Math.max(0, real - aceptada);
};

const calcDescuentoRezaga = (row) => {
  const backend = toNum(row?.descuento_rezaga);
  if (backend > 0) return backend;

  const subtotal = toNum(row?.subtotal);
  const excedentePct = calcExcedenteRezagaPct(row);
  return subtotal > 0 && excedentePct > 0 ? (subtotal * excedentePct) / 100 : 0;
};

const calcSubtotalNeto = (row) => {
  const backend = toNum(row?.subtotal_neto);
  if (backend > 0) return backend;
  const subtotal = toNum(row?.subtotal);
  return subtotal - calcDescuentoRezaga(row);
};

const buildSheetColumns = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const maxCellLength = rows.reduce((max, row) => {
      const value = row?.[key];
      const length = String(value == null ? "" : value).length;
      return Math.max(max, length);
    }, key.length);

    return { wch: Math.min(Math.max(maxCellLength + 2, 10), 48) };
  });
};

const normalizeFileDate = (value) => {
  if (!value) return "";
  return String(value).replace(/[^0-9-]/g, "");
};

const sanitizeSheetName = (value, fallback = "Hoja") => {
  const cleaned = String(value || "")
    .replace(/[\\/?*\[\]:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || fallback).slice(0, 31);
};

const MODALIDAD_LABELS = {
  compra_directa: "Compra Directa",
  consignacion: "Consignación",
};

const extractRecepcionesDesglose = (item) => {
  const recepcionesCandidates = [
    item?.recepciones_desglose,
    item?.recepcionesDesglose,
    item?.recepciones_sin_convenio,
    item?.recepcionesSinConvenio,
    item?.recepciones,
    item?.entradas_empaque,
    item?.entradasEmpaque,
    item?.desglose_recepciones,
    item?.desgloseRecepciones,
  ];

  return (
    recepcionesCandidates.find((arr) => Array.isArray(arr) && arr.length > 0) ||
    recepcionesCandidates.find((arr) => Array.isArray(arr)) ||
    []
  );
};

const getBackendOrigin = () => {
  const cleanApi = String(API_URL || "").replace(/\/+$/, "");
  const withoutApi = cleanApi.replace(/\/api$/i, "");
  try {
    return new URL(withoutApi).origin;
  } catch {
    return typeof window !== "undefined" ? window.location.origin : "";
  }
};

const resolveAssetUrl = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.startsWith("data:") ||
    raw.startsWith("blob:")
  ) {
    return raw;
  }

  const backendOrigin = getBackendOrigin();
  const webOrigin = typeof window !== "undefined" ? window.location.origin : "";

  if (raw.startsWith("/storage/") || raw.startsWith("storage/")) {
    const path = raw.startsWith("/") ? raw : `/${raw}`;
    return `${backendOrigin}${path}`;
  }
  if (raw.startsWith("/")) {
    return `${webOrigin}${raw}`;
  }
  return `${webOrigin}/${raw}`;
};

export const TableroProductoresView = () => {
  const {
    datos,
    detalleProductor,
    cargando,
    cargarTablero,
    cargarDetalleProductor,
    prefetchDetallesProductores,
  } = useTableroProductores();
  const { temporadas, cargarTemporadas } = useTemporadas();
  const { enterprise } = useWorkspace();
  const alert = useAlert();

  const [temporadaId, setTemporadaId] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [expandido, setExpandido] = useState(null);
  const [detalleExpandido, setDetalleExpandido] = useState({});
  const [cargandoExpandidoId, setCargandoExpandidoId] = useState(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(null);
  const [exportandoPdf, setExportandoPdf] = useState(false);
  const [previewPdfUrl, setPreviewPdfUrl] = useState("");
  const [previewPdfFileName, setPreviewPdfFileName] = useState("");
  const [mostrarPreviewPdf, setMostrarPreviewPdf] = useState(false);
  const [exportandoExcel, setExportandoExcel] = useState(false);
  const [modoVista, setModoVista] = useState("tabla");

  useEffect(() => {
    cargarTemporadas();
  }, []);

  const handleBuscar = useCallback(() => {
    if (!temporadaId) {
      alert.error("Selecciona una temporada");
      return;
    }
    cargarTablero({
      temporada_id: temporadaId,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
    });
  }, [temporadaId, fechaInicio, fechaFin]);

  useEffect(() => {
    if (temporadaId) handleBuscar();
  }, [temporadaId]);

  // Pre-cargar detalles de todos los productores en background al recibir datos
  useEffect(() => {
    if (!datos?.productores?.length || !temporadaId) return;
    setDetalleExpandido({});
    const ids = datos.productores.map((p) => p.productor?.id).filter(Boolean);
    prefetchDetallesProductores(ids, {
      temporada_id: temporadaId,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
    }).then((results) => {
      if (Object.keys(results).length > 0) {
        setDetalleExpandido(results);
      }
    });
  }, [datos]);

  const handleVerDetalle = async (productorId) => {
    const result = await cargarDetalleProductor(productorId, {
      temporada_id: temporadaId,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
    });
    if (result) setMostrarDetalle(productorId);
  };

  const handleExportarExcelTodos = useCallback(async () => {
    if (!temporadaId) {
      alert.error("Selecciona una temporada para exportar");
      return;
    }

    const productoresActuales = Array.isArray(datos?.productores)
      ? datos.productores
      : [];

    if (productoresActuales.length === 0) {
      alert.warning("No hay productores para exportar");
      return;
    }

    try {
      setExportandoExcel(true);

      const productorIds = productoresActuales
        .map((item) => item?.productor?.id)
        .filter(Boolean);

      const faltantes = productorIds.filter((id) => !detalleExpandido[id]);

      const detallesFaltantes =
        faltantes.length > 0
          ? await prefetchDetallesProductores(faltantes, {
              temporada_id: temporadaId,
              fecha_inicio: fechaInicio || undefined,
              fecha_fin: fechaFin || undefined,
            })
          : {};

      if (Object.keys(detallesFaltantes).length > 0) {
        setDetalleExpandido((prev) => ({ ...prev, ...detallesFaltantes }));
      }

      const detallesMap = { ...detalleExpandido, ...detallesFaltantes };

      const workbook = XLSX.utils.book_new();
      const entradasTodosRows = [];

      productoresActuales.forEach((item) => {
        const productorId = item?.productor?.id;
        const detalle = productorId ? detallesMap[productorId] : null;
        const productor = detalle?.productor || item?.productor || {};
        const totales = detalle?.totales || item?.totales || {};
        const rows = Array.isArray(detalle?.estado_cuenta_rows)
          ? detalle.estado_cuenta_rows
          : [];

        const nombreCompleto =
          `${productor?.nombre || ""} ${productor?.apellido || ""}`.trim() ||
          "Sin nombre";

        const detalleProductorRows = rows.map((row) => ({
          Convenio: row?.convenio_folio || "Sin convenio",
          Folio: row?.folio || "",
          Fecha: row?.fecha || "",
          "Tipo Carga": row?.tipo_carga || "",
          Lote: row?.lote || "",
          Variedad: row?.variedad || "",
          Cantidad: toNum(row?.cantidad),
          "Bascula (kg)": toNum(row?.peso_bascula_kg ?? row?.recibido_kg),
          "Rezaga Lavado (kg)": toNum(row?.rezaga_lavado_kg),
          "Rezaga Producción (kg)": toNum(row?.rezaga_produccion_kg),
          "Rezaga Total (kg)": toNum(
            row?.rezaga_total_kg ??
              toNum(row?.rezaga_lavado_kg) + toNum(row?.rezaga_produccion_kg),
          ),
          "% Rezaga Lavado": toNum(row?.porcentaje_rezaga_lavado),
          "% Rezaga Producción": toNum(row?.porcentaje_rezaga_produccion),
          "% Rezaga Total": toNum(row?.porcentaje_rezaga),
          "% Aceptada": toNum(row?.convenio_porcentaje_rezaga),
          Precio: toNum(row?.precio_unitario),
          Subtotal: toNum(row?.subtotal),
          "Desc. Exced.": toNum(calcDescuentoRezaga(row)),
          Neto: toNum(calcSubtotalNeto(row)),
        }));

        detalleProductorRows.push({
          Convenio: "Totales",
          Folio: "",
          Fecha: "",
          "Tipo Carga": "",
          Lote: "",
          Variedad: "",
          Cantidad: toNum(totales?.total_cantidad),
          "Bascula (kg)": toNum(totales?.total_kilos),
          "Rezaga Lavado (kg)": "",
          "Rezaga Producción (kg)": "",
          "Rezaga Total (kg)": toNum(totales?.total_rezaga_kg),
          "% Rezaga Lavado": "",
          "% Rezaga Producción": "",
          "% Rezaga Total": "",
          "% Aceptada": "",
          Precio: "",
          Subtotal: toNum(totales?.monto_bruto),
          "Desc. Exced.": toNum(totales?.descuento_rezaga),
          Neto: toNum(totales?.monto_neto),
        });

        const sheetName = sanitizeSheetName(
          nombreCompleto,
          `Productor_${productorId || "N"}`,
        );
        const detalleProductorSheet =
          XLSX.utils.json_to_sheet(detalleProductorRows);
        detalleProductorSheet["!cols"] =
          buildSheetColumns(detalleProductorRows);
        XLSX.utils.book_append_sheet(
          workbook,
          detalleProductorSheet,
          sheetName,
        );

        rows.forEach((row) => {
          entradasTodosRows.push({
            Productor: nombreCompleto,
            Convenio: row?.convenio_folio || "Sin convenio",
            Folio: row?.folio || "",
            Fecha: row?.fecha || "",
            "Tipo Carga": row?.tipo_carga || "",
            Lote: row?.lote || "",
            Variedad: row?.variedad || "",
            Cantidad: toNum(row?.cantidad),
            "Bascula (kg)": toNum(row?.peso_bascula_kg ?? row?.recibido_kg),
            "Rezaga Lavado (kg)": toNum(row?.rezaga_lavado_kg),
            "Rezaga Producción (kg)": toNum(row?.rezaga_produccion_kg),
            "Rezaga Total (kg)": toNum(
              row?.rezaga_total_kg ??
                toNum(row?.rezaga_lavado_kg) + toNum(row?.rezaga_produccion_kg),
            ),
            "% Rezaga Lavado": toNum(row?.porcentaje_rezaga_lavado),
            "% Rezaga Producción": toNum(row?.porcentaje_rezaga_produccion),
            "% Rezaga Total": toNum(row?.porcentaje_rezaga),
            "% Aceptada": toNum(row?.convenio_porcentaje_rezaga),
            Precio: toNum(row?.precio_unitario),
            Subtotal: toNum(row?.subtotal),
            "Desc. Exced.": toNum(calcDescuentoRezaga(row)),
            Neto: toNum(calcSubtotalNeto(row)),
          });
        });
      });

      const entradasTodosSheet = XLSX.utils.json_to_sheet(entradasTodosRows);
      entradasTodosSheet["!cols"] = buildSheetColumns(entradasTodosRows);
      XLSX.utils.book_append_sheet(
        workbook,
        entradasTodosSheet,
        "Entradas_Todos",
      );

      const temporadaNombre =
        temporadas.find((t) => String(t.id) === String(temporadaId))?.nombre ||
        `temporada_${temporadaId}`;

      const safeTemporada = temporadaNombre
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-z0-9_-]/g, "");

      const rangoInicio = normalizeFileDate(fechaInicio);
      const rangoFin = normalizeFileDate(fechaFin);
      const rango =
        rangoInicio || rangoFin
          ? `_${rangoInicio || "inicio"}_${rangoFin || "fin"}`
          : "";

      XLSX.writeFile(
        workbook,
        `estado_cuenta_productores_${safeTemporada || "temporada"}${rango}.xlsx`,
      );

      alert.success("Estado de cuenta global exportado a Excel");
    } catch {
      alert.error("No fue posible exportar el estado de cuenta en Excel");
    } finally {
      setExportandoExcel(false);
    }
  }, [
    temporadaId,
    datos,
    detalleExpandido,
    prefetchDetallesProductores,
    fechaInicio,
    fechaFin,
    temporadas,
    alert,
  ]);

  const handleExportarEstadoCuentaPdf = useCallback(async () => {
    if (!detalleProductor) return;

    try {
      setExportandoPdf(true);

      const temporadaNombre =
        temporadas.find((t) => String(t.id) === String(temporadaId))?.nombre ||
        "Temporada";

      let empresaLogoUrl = null;
      if (enterprise?.id) {
        try {
          const res = await enterprisesAPI.getLogoData(enterprise.id);
          empresaLogoUrl =
            res?.data?.logoDataUrl || res?.data?.logo_data_url || null;
        } catch {
          const rawEnterpriseLogo =
            enterprise?.logoUrl ||
            enterprise?.logo_url ||
            enterprise?.logo ||
            enterprise?.branding?.logo ||
            enterprise?.branding?.logoUrl ||
            enterprise?.branding?.logo_url ||
            "";
          empresaLogoUrl = resolveAssetUrl(rawEnterpriseLogo);
        }
      }

      let sentinelLogoUrl = null;
      try {
        const response = await fetch(brand.logoUrl);
        const logoBlob = await response.blob();
        sentinelLogoUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(logoBlob);
        });
      } catch {
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";
        sentinelLogoUrl = `${origin}${brand.logoUrl}`;
      }

      const productorId = detalleProductor?.productor?.id;
      let abonosResumen = {};
      let abonosMovimientos = [];

      if (productorId) {
        const params = new URLSearchParams();
        if (temporadaId) params.append("temporada_id", String(temporadaId));
        if (fechaInicio) params.append("fecha_inicio", String(fechaInicio));
        if (fechaFin) params.append("fecha_fin", String(fechaFin));

        try {
          const estadoAbonos = await fetchAPI(
            `/${getCurrentEnterpriseSlug()}/administration/compras-agricolas/abonos/estado-cuenta/${productorId}${
              params.toString() ? `?${params.toString()}` : ""
            }`,
          );
          abonosResumen = estadoAbonos?.data?.resumen || {};
          abonosMovimientos = (estadoAbonos?.data?.movimientos || []).filter(
            (mov) => mov?.tipo === "abono",
          );
        } catch {
          // No bloquear la exportación si falla la consulta de abonos.
          abonosResumen = {};
          abonosMovimientos = [];
        }
      }

      const blob = await pdf(
        <EstadoCuentaPDF
          productor={detalleProductor.productor}
          rows={detalleProductor.estado_cuenta_rows || []}
          totales={detalleProductor.totales || {}}
          abonosResumen={abonosResumen}
          abonosMovimientos={abonosMovimientos}
          temporadaNombre={temporadaNombre}
          fechaInicio={fechaInicio || null}
          fechaFin={fechaFin || null}
          empresaLogoUrl={empresaLogoUrl}
          sentinelLogoUrl={sentinelLogoUrl}
        />,
      ).toBlob();

      const nombre =
        `${detalleProductor?.productor?.nombre || "productor"}_${detalleProductor?.productor?.apellido || ""}`
          .trim()
          .replace(/\s+/g, "_")
          .toLowerCase();

      const fileName = `estado_cuenta_${nombre || "productor"}.pdf`;

      const url = URL.createObjectURL(blob);

      if (previewPdfUrl) {
        URL.revokeObjectURL(previewPdfUrl);
      }

      setPreviewPdfUrl(url);
      setPreviewPdfFileName(fileName);
      setMostrarPreviewPdf(true);
    } catch (error) {
      alert.error("No fue posible exportar el PDF del estado de cuenta");
    } finally {
      setExportandoPdf(false);
    }
  }, [
    detalleProductor,
    temporadas,
    temporadaId,
    fechaInicio,
    fechaFin,
    previewPdfUrl,
    enterprise,
  ]);

  const handleDescargarPreviewPdf = useCallback(() => {
    if (!previewPdfUrl) return;
    const a = document.createElement("a");
    a.href = previewPdfUrl;
    a.download = previewPdfFileName || "estado_cuenta.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [previewPdfUrl, previewPdfFileName]);

  const handleCerrarPreviewPdf = useCallback(() => {
    setMostrarPreviewPdf(false);
  }, []);

  useEffect(() => {
    return () => {
      if (previewPdfUrl) {
        URL.revokeObjectURL(previewPdfUrl);
      }
    };
  }, [previewPdfUrl]);

  const handleToggleExpandido = useCallback(
    async (productorId) => {
      if (expandido === productorId) {
        setExpandido(null);
        return;
      }

      setExpandido(productorId);

      if (detalleExpandido[productorId]) {
        return;
      }

      setCargandoExpandidoId(productorId);
      try {
        const result = await cargarDetalleProductor(productorId, {
          temporada_id: temporadaId,
          fecha_inicio: fechaInicio || undefined,
          fecha_fin: fechaFin || undefined,
        });

        if (result) {
          setDetalleExpandido((prev) => ({ ...prev, [productorId]: result }));
        }
      } finally {
        setCargandoExpandidoId(null);
      }
    },
    [
      expandido,
      detalleExpandido,
      cargarDetalleProductor,
      temporadaId,
      fechaInicio,
      fechaFin,
    ],
  );

  // Filter productores by search
  const productoresFiltrados = (datos?.productores || []).filter((p) => {
    if (!busqueda) return true;
    const term = busqueda.toLowerCase();
    const nombre =
      `${p.productor?.nombre || ""} ${p.productor?.apellido || ""}`.toLowerCase();
    return nombre.includes(term);
  });

  const resumen = datos?.resumen;
  const montoTotalBrutoResumen = toNum(resumen?.monto_total_bruto);
  const descuentoRezagaResumen = toNum(resumen?.descuento_rezaga_total);
  const montoTotalNetoResumen =
    montoTotalBrutoResumen > 0 || descuentoRezagaResumen > 0
      ? Math.max(0, montoTotalBrutoResumen - descuentoRezagaResumen)
      : toNum(resumen?.monto_total_neto);

  const filasTablaGlobal = productoresFiltrados.flatMap((item) => {
    const productorId = item?.productor?.id;
    const detalle = productorId ? detalleExpandido[productorId] : null;
    const rows = Array.isArray(detalle?.estado_cuenta_rows)
      ? detalle.estado_cuenta_rows
      : [];
    const nombreProductor =
      `${item?.productor?.nombre || ""} ${item?.productor?.apellido || ""}`.trim() ||
      "Sin nombre";

    return rows.map((row, rowIdx) => ({
      ...row,
      __key: `${productorId || "na"}-${row?.id || rowIdx}-${row?.folio || "sin-folio"}`,
      productorNombre: nombreProductor,
      productorTipo: item?.productor?.tipo || "",
    }));
  });

  const productoresPendientesTabla = productoresFiltrados.filter((item) => {
    const productorId = item?.productor?.id;
    const detalle = productorId ? detalleExpandido[productorId] : null;
    return !Array.isArray(detalle?.estado_cuenta_rows);
  }).length;

  const totalesTablaGlobal = filasTablaGlobal.reduce(
    (acc, row) => {
      acc.cantidad += toNum(row?.cantidad);
      acc.bascula += toNum(row?.peso_bascula_kg ?? row?.recibido_kg);
      acc.rezagaLavado += toNum(row?.rezaga_lavado_kg);
      acc.rezagaProduccion += toNum(row?.rezaga_produccion_kg);
      acc.subtotal += toNum(row?.subtotal);
      acc.descuento += toNum(calcDescuentoRezaga(row));
      acc.neto += toNum(calcSubtotalNeto(row));
      return acc;
    },
    {
      cantidad: 0,
      bascula: 0,
      rezagaLavado: 0,
      rezagaProduccion: 0,
      subtotal: 0,
      descuento: 0,
      neto: 0,
    },
  );

  const porcentajeDesdeBase = (valor, base) =>
    base > 0 ? (valor / base) * 100 : 0;

  const productoresVistaGlobal = new Set(
    filasTablaGlobal.map((row) => row?.productorNombre).filter(Boolean),
  ).size;
  const hayTotalesGlobales = filasTablaGlobal.length > 0;
  const indicadoresGlobales = hayTotalesGlobales
    ? {
        total_productores: productoresVistaGlobal,
        total_salidas: filasTablaGlobal.length,
        total_kilos: totalesTablaGlobal.bascula,
        monto_bruto: totalesTablaGlobal.subtotal,
        descuento_rezaga: totalesTablaGlobal.descuento,
        monto_neto: totalesTablaGlobal.neto,
        rezaga_lavado_kg: totalesTablaGlobal.rezagaLavado,
        rezaga_produccion_kg: totalesTablaGlobal.rezagaProduccion,
        porcentaje_rezaga_lavado: porcentajeDesdeBase(
          totalesTablaGlobal.rezagaLavado,
          totalesTablaGlobal.bascula,
        ),
        porcentaje_rezaga_produccion: porcentajeDesdeBase(
          totalesTablaGlobal.rezagaProduccion,
          totalesTablaGlobal.bascula,
        ),
      }
    : {
        total_productores: toNum(resumen?.total_productores),
        total_salidas: toNum(resumen?.total_salidas),
        total_kilos:
          montoTotalBrutoResumen > 0
            ? totalesTablaGlobal.bascula
            : toNum(resumen?.total_kilos),
        monto_bruto: montoTotalBrutoResumen,
        descuento_rezaga: descuentoRezagaResumen,
        monto_neto: montoTotalNetoResumen,
        rezaga_lavado_kg: totalesTablaGlobal.rezagaLavado,
        rezaga_produccion_kg: totalesTablaGlobal.rezagaProduccion,
        porcentaje_rezaga_lavado: porcentajeDesdeBase(
          totalesTablaGlobal.rezagaLavado,
          totalesTablaGlobal.bascula,
        ),
        porcentaje_rezaga_produccion: porcentajeDesdeBase(
          totalesTablaGlobal.rezagaProduccion,
          totalesTablaGlobal.bascula,
        ),
      };

  return (
    <div className='container mx-auto px-4 md:px-6 py-6'>
      <div className='space-y-6'>
        {/* Header */}
        <div>
          <h2 className='text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2'>
            <BarChart3 className='h-7 w-7 text-indigo-600' />
            Tablero de Productores
          </h2>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
            Resumen de compras por productor según convenios activos
          </p>
        </div>

        {/* Filtros */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3'>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Temporada *
            </label>
            <select
              value={temporadaId}
              onChange={(e) => setTemporadaId(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            >
              <option value=''>Seleccionar temporada</option>
              {temporadas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Fecha Inicio
            </label>
            <input
              type='date'
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            />
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Fecha Fin
            </label>
            <input
              type='date'
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className='w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
            />
          </div>
          <div className='flex items-end'>
            <button
              onClick={handleBuscar}
              disabled={!temporadaId || cargando}
              className='w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50'
            >
              {cargando ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <Search className='h-4 w-4' />
              )}
              Consultar
            </button>
          </div>
          <div className='flex items-end'>
            <button
              onClick={handleExportarExcelTodos}
              disabled={!temporadaId || exportandoExcel || cargando}
              className='w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50'
              title='Exportar estado de cuenta de todos los productores'
            >
              {exportandoExcel ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <Download className='h-4 w-4' />
              )}
              Exportar Excel
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {resumen && (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 auto-rows-fr'>
            <div className='h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-blue-100 dark:bg-blue-900/30 p-2'>
                  <Users className='h-5 w-5 text-blue-600 dark:text-blue-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Productores
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {indicadoresGlobales.total_productores}
                  </p>
                </div>
              </div>
            </div>
            <div className='h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-emerald-100 dark:bg-emerald-900/30 p-2'>
                  <Package className='h-5 w-5 text-emerald-600 dark:text-emerald-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Total Salidas
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {indicadoresGlobales.total_salidas}
                  </p>
                </div>
              </div>
            </div>
            <div className='h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-sky-100 dark:bg-sky-900/30 p-2'>
                  <Scale className='h-5 w-5 text-sky-600 dark:text-sky-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Total Kilos
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {formatNum(indicadoresGlobales.total_kilos)}
                  </p>
                </div>
              </div>
            </div>
            <div className='h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-purple-100 dark:bg-purple-900/30 p-2'>
                  <DollarSign className='h-5 w-5 text-purple-600 dark:text-purple-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Monto Bruto
                  </p>
                  <p className='text-xl font-bold text-gray-800 dark:text-white'>
                    {formatMoney(indicadoresGlobales.monto_bruto)}
                  </p>
                </div>
              </div>
            </div>
            <div className='h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-amber-100 dark:bg-amber-900/30 p-2'>
                  <Truck className='h-5 w-5 text-amber-600 dark:text-amber-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Rezaga Lavado
                  </p>
                  <p className='text-xl font-bold text-amber-600 dark:text-amber-400'>
                    {formatNum(indicadoresGlobales.rezaga_lavado_kg)} kg
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    {formatNum(indicadoresGlobales.porcentaje_rezaga_lavado)}%
                  </p>
                </div>
              </div>
            </div>
            <div className='h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-orange-100 dark:bg-orange-900/30 p-2'>
                  <Box className='h-5 w-5 text-orange-600 dark:text-orange-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Rezaga Producción
                  </p>
                  <p className='text-xl font-bold text-orange-600 dark:text-orange-400'>
                    {formatNum(indicadoresGlobales.rezaga_produccion_kg)} kg
                  </p>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    {formatNum(
                      indicadoresGlobales.porcentaje_rezaga_produccion,
                    )}
                    %
                  </p>
                </div>
              </div>
            </div>
            <div className='sm:col-span-2 xl:col-span-2 h-full min-h-[118px] rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
              <div className='flex h-full items-center gap-3'>
                <div className='rounded-lg bg-amber-100 dark:bg-amber-900/30 p-2'>
                  <TrendingDown className='h-5 w-5 text-amber-600 dark:text-amber-400' />
                </div>
                <div>
                  <p className='text-xs text-gray-500 dark:text-gray-400'>
                    Monto Neto
                  </p>
                  <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
                    {formatMoney(indicadoresGlobales.monto_neto)}
                  </p>
                  {indicadoresGlobales.descuento_rezaga > 0 && (
                    <p className='text-xs text-amber-500'>
                      Bruto - rezaga: -
                      {formatMoney(indicadoresGlobales.descuento_rezaga)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search in results */}
        {datos && (
          <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
            <div className='relative max-w-sm w-full'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
              <input
                type='text'
                placeholder='Buscar productor...'
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className='w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white'
              />
              {busqueda && (
                <button
                  onClick={() => setBusqueda("")}
                  className='absolute right-3 top-1/2 -translate-y-1/2'
                >
                  <X className='h-4 w-4 text-gray-400' />
                </button>
              )}
            </div>

            <div className='inline-flex rounded-lg border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-800'>
              <button
                onClick={() => setModoVista("productores")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  modoVista === "productores"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                Por productor
              </button>
              <button
                onClick={() => setModoVista("tabla")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  modoVista === "tabla"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                Tabla única
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {cargando && (
          <div className='flex justify-center py-12'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-indigo-400 border-t-transparent' />
          </div>
        )}

        {/* No temporada selected */}
        {!temporadaId && !cargando && (
          <div className='rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-600'>
            <BarChart3 className='mx-auto h-12 w-12 text-gray-300 dark:text-gray-600' />
            <p className='mt-3 text-gray-500 dark:text-gray-400'>
              Selecciona una temporada para ver el tablero
            </p>
          </div>
        )}

        {/* Productores List */}
        {!cargando &&
          modoVista === "productores" &&
          productoresFiltrados.length > 0 && (
            <div className='space-y-3'>
              {productoresFiltrados.map((item) => (
                <motion.div
                  key={item.productor?.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden'
                >
                  {/* Row principal */}
                  <div className='flex items-center gap-4 px-5 py-4'>
                    <button
                      onClick={() => handleToggleExpandido(item.productor?.id)}
                      className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    >
                      {expandido === item.productor?.id ? (
                        <ChevronUp className='h-5 w-5' />
                      ) : (
                        <ChevronDown className='h-5 w-5' />
                      )}
                    </button>

                    <div className='min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-5 gap-2 items-center'>
                      <div className='sm:col-span-2'>
                        <span className='text-xs text-gray-400'>Productor</span>
                        <p className='font-semibold text-gray-800 dark:text-white truncate'>
                          {item.productor?.nombre} {item.productor?.apellido}
                        </p>
                        <span
                          className={`inline-flex text-xs rounded-full px-2 py-0.5 ${
                            item.productor?.tipo === "externo"
                              ? "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                              : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                          }`}
                        >
                          {item.productor?.tipo === "externo"
                            ? "Externo"
                            : "Interno"}
                        </span>
                      </div>
                      <div>
                        <span className='text-xs text-gray-400'>Entradas</span>
                        <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                          {extractRecepcionesDesglose(item).length}
                        </p>
                      </div>
                      <div>
                        <span className='text-xs text-gray-400'>
                          Monto Bruto
                        </span>
                        <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                          {formatMoney(
                            detalleExpandido[item.productor?.id]?.totales
                              ?.monto_bruto ?? item.totales?.monto_bruto,
                          )}
                        </p>
                      </div>
                      <div>
                        <span className='text-xs text-gray-400'>
                          Monto Neto
                        </span>
                        <p className='text-sm font-bold text-emerald-600 dark:text-emerald-400'>
                          {formatMoney(
                            detalleExpandido[item.productor?.id]?.totales
                              ?.monto_neto ?? item.totales?.monto_neto,
                          )}
                        </p>
                        {(() => {
                          const descuento =
                            detalleExpandido[item.productor?.id]?.totales
                              ?.descuento_rezaga ??
                            item.totales?.descuento_rezaga;
                          return descuento > 0 ? (
                            <span className='text-xs text-amber-500'>
                              -{formatMoney(descuento)} rezaga
                            </span>
                          ) : null;
                        })()}
                      </div>
                    </div>

                    <button
                      onClick={() => handleVerDetalle(item.productor?.id)}
                      className='rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-gray-700'
                      title='Ver reporte detallado'
                    >
                      <FileText className='h-4 w-4' />
                    </button>
                  </div>

                  {/* Expanded: convenios breakdown */}
                  <AnimatePresence>
                    {expandido === item.productor?.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className='border-t border-gray-200 dark:border-gray-700'
                      >
                        <div className='px-5 py-4 bg-gray-50 dark:bg-gray-800/50 space-y-3'>
                          {cargandoExpandidoId === item.productor?.id ? (
                            <div className='flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400'>
                              <Loader2 className='h-4 w-4 animate-spin' />
                              Cargando estado de cuenta...
                            </div>
                          ) : (
                            (() => {
                              const detalle =
                                detalleExpandido[item.productor?.id];
                              const rows = Array.isArray(
                                detalle?.estado_cuenta_rows,
                              )
                                ? detalle.estado_cuenta_rows
                                : [];

                              if (rows.length === 0) {
                                return (
                                  <p className='text-sm text-gray-400 italic'>
                                    Sin movimientos para este productor en el
                                    período.
                                  </p>
                                );
                              }

                              return (
                                <div className='rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden bg-white dark:bg-gray-700'>
                                  <div className='overflow-x-auto'>
                                    <table className='w-full text-[12px] leading-tight'>
                                      <thead>
                                        <tr className='text-xs border-b dark:border-gray-600 bg-white dark:bg-gray-800'>
                                          <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Convenio
                                          </th>
                                          <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Folio
                                          </th>
                                          <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Fecha
                                          </th>
                                          <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Variedad
                                          </th>
                                          <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Tipo Carga
                                          </th>
                                          <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Lote
                                          </th>
                                          <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Cant.
                                          </th>
                                          <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                                            Báscula
                                          </th>
                                          <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                                            Rez. Lavado
                                          </th>
                                          <th className='text-right py-2 px-2 text-orange-600 dark:text-orange-400 font-semibold'>
                                            Rez. Producción
                                          </th>
                                          <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                                            % Rez. Lavado
                                          </th>
                                          <th className='text-right py-2 px-2 text-orange-600 dark:text-orange-400 font-semibold'>
                                            % Rez. Producción
                                          </th>
                                          <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            % Aceptada
                                          </th>
                                          <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Precio
                                          </th>
                                          <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                            Subtotal
                                          </th>
                                          <th className='text-right py-2 px-2 text-red-600 dark:text-red-400 font-semibold'>
                                            Desc. Exced.
                                          </th>
                                          <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                                            Neto
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {rows.map((row, rowIdx) => (
                                          <tr
                                            key={row.id || rowIdx}
                                            className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 text-[12px] leading-tight'
                                          >
                                            <td className='py-1.5 px-2 text-[12px] text-gray-700 dark:text-gray-300 font-mono'>
                                              {row.convenio_folio ||
                                                "Sin convenio"}
                                            </td>
                                            <td className='py-1.5 px-2 text-[12px] text-gray-700 dark:text-gray-300 font-mono'>
                                              {row.folio || "—"}
                                            </td>
                                            <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                                              {row.fecha || "—"}
                                            </td>
                                            <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                                              {row.variedad || "—"}
                                            </td>
                                            <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                                              {row.tipo_carga || "—"}
                                            </td>
                                            <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                                              {row.lote || "—"}
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-gray-700 dark:text-gray-300'>
                                              {formatNum(row.cantidad ?? 0, 0)}
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-emerald-600 dark:text-emerald-400 font-medium'>
                                              {formatNum(
                                                row.peso_bascula_kg ??
                                                  row.recibido_kg ??
                                                  0,
                                              )}{" "}
                                              kg
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-amber-600 dark:text-amber-400 font-medium'>
                                              {formatNum(
                                                row.rezaga_lavado_kg ?? 0,
                                              )}{" "}
                                              kg
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-orange-600 dark:text-orange-400 font-medium'>
                                              {formatNum(
                                                row.rezaga_produccion_kg ?? 0,
                                              )}{" "}
                                              kg
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-amber-600 dark:text-amber-400 font-medium'>
                                              {formatNum(
                                                row.porcentaje_rezaga_lavado ??
                                                  0,
                                              )}
                                              %
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-orange-600 dark:text-orange-400 font-medium'>
                                              {formatNum(
                                                row.porcentaje_rezaga_produccion ??
                                                  0,
                                              )}
                                              %
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-gray-700 dark:text-gray-300'>
                                              {formatNum(
                                                row.convenio_porcentaje_rezaga ??
                                                  0,
                                              )}
                                              %
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] text-gray-700 dark:text-gray-300'>
                                              {formatMoney(
                                                row.precio_unitario ?? 0,
                                              )}
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] font-medium text-gray-800 dark:text-white'>
                                              {formatMoney(row.subtotal ?? 0)}
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] font-medium text-red-600 dark:text-red-400'>
                                              -
                                              {formatMoney(
                                                calcDescuentoRezaga(row),
                                              )}
                                            </td>
                                            <td className='py-1.5 px-2 text-right text-[12px] font-semibold text-emerald-600 dark:text-emerald-400'>
                                              {formatMoney(
                                                calcSubtotalNeto(row),
                                              )}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                      <tfoot>
                                        <tr className='border-t-2 border-gray-300 dark:border-gray-600 font-bold bg-gray-100 dark:bg-gray-700 text-sm'>
                                          <td
                                            colSpan='6'
                                            className='py-2.5 px-2 text-gray-800 dark:text-white'
                                          >
                                            Totales
                                          </td>
                                          <td className='py-2.5 px-2 text-right text-gray-800 dark:text-white'>
                                            {formatNum(
                                              detalle?.totales
                                                ?.total_cantidad ?? 0,
                                              0,
                                            )}
                                          </td>
                                          <td className='py-2.5 px-2 text-right text-emerald-600 dark:text-emerald-400'>
                                            {formatNum(
                                              detalle?.totales?.total_kilos ??
                                                0,
                                            )}{" "}
                                            kg
                                          </td>
                                          <td className='py-2.5 px-2 text-right text-amber-600 dark:text-amber-400'>
                                            {formatNum(
                                              detalle?.totales
                                                ?.total_rezaga_kg ?? 0,
                                            )}{" "}
                                            kg
                                          </td>
                                          <td className='py-2.5 px-2 text-right text-orange-600 dark:text-orange-400'>
                                            —
                                          </td>
                                          <td
                                            colSpan='4'
                                            className='py-2.5 px-2 text-right text-gray-500 dark:text-gray-400 text-xs'
                                          ></td>
                                          <td className='py-2.5 px-2 text-right text-gray-800 dark:text-white'>
                                            {formatMoney(
                                              detalle?.totales?.monto_bruto ??
                                                0,
                                            )}
                                          </td>
                                          <td className='py-2.5 px-2 text-right text-red-600 dark:text-red-400'>
                                            -
                                            {formatMoney(
                                              detalle?.totales
                                                ?.descuento_rezaga ?? 0,
                                            )}
                                          </td>
                                          <td className='py-2.5 px-2 text-right text-emerald-600 dark:text-emerald-400'>
                                            {formatMoney(
                                              detalle?.totales?.monto_neto ?? 0,
                                            )}
                                          </td>
                                        </tr>
                                      </tfoot>
                                    </table>
                                  </div>
                                </div>
                              );
                            })()
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}

        {!cargando &&
          modoVista === "tabla" &&
          productoresFiltrados.length > 0 && (
            <div className='rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm'>
              <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700'>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  Vista global sin colapsar por productor. Registros:{" "}
                  {filasTablaGlobal.length}
                </p>
              </div>

              {productoresPendientesTabla > 0 && (
                <div className='mx-4 mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300'>
                  Cargando detalle de {productoresPendientesTabla} productor(es)
                  para completar la tabla global...
                </div>
              )}

              <div className='overflow-x-auto mt-3'>
                <table className='w-full text-[12px] leading-tight'>
                  <thead>
                    <tr className='text-xs border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40'>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Productor
                      </th>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Convenio
                      </th>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Folio
                      </th>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Fecha
                      </th>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Variedad
                      </th>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Tipo Carga
                      </th>
                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Lote
                      </th>
                      <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Cant.
                      </th>
                      <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                        Báscula
                      </th>
                      <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                        Rez. Lavado
                      </th>
                      <th className='text-right py-2 px-2 text-orange-600 dark:text-orange-400 font-semibold'>
                        Rez. Producción
                      </th>
                      <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                        % Rez. Lavado
                      </th>
                      <th className='text-right py-2 px-2 text-orange-600 dark:text-orange-400 font-semibold'>
                        % Rez. Producción
                      </th>
                      <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        % Aceptada
                      </th>
                      <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Precio
                      </th>
                      <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                        Subtotal
                      </th>
                      <th className='text-right py-2 px-2 text-red-600 dark:text-red-400 font-semibold'>
                        Desc. Exced.
                      </th>
                      <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                        Neto
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filasTablaGlobal.length === 0 ? (
                      <tr>
                        <td
                          colSpan='18'
                          className='py-8 px-2 text-center text-sm text-gray-500 dark:text-gray-400'
                        >
                          Sin registros para los filtros actuales.
                        </td>
                      </tr>
                    ) : (
                      filasTablaGlobal.map((row) => (
                        <tr
                          key={row.__key}
                          className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 text-[12px] leading-tight'
                        >
                          <td className='py-1.5 px-2 text-[12px] text-gray-700 dark:text-gray-300'>
                            <div className='font-medium'>
                              {row.productorNombre}
                            </div>
                            <div className='text-[11px] text-gray-500 dark:text-gray-400'>
                              {row.productorTipo === "externo"
                                ? "Externo"
                                : "Interno"}
                            </div>
                          </td>
                          <td className='py-1.5 px-2 text-[12px] text-gray-700 dark:text-gray-300 font-mono'>
                            {row.convenio_folio || "Sin convenio"}
                          </td>
                          <td className='py-1.5 px-2 text-[12px] text-gray-700 dark:text-gray-300 font-mono'>
                            {row.folio || "—"}
                          </td>
                          <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                            {row.fecha || "—"}
                          </td>
                          <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                            {row.variedad || "—"}
                          </td>
                          <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                            {row.tipo_carga || "—"}
                          </td>
                          <td className='py-1.5 px-2 text-[12px] text-gray-600 dark:text-gray-400'>
                            {row.lote || "—"}
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-gray-700 dark:text-gray-300'>
                            {formatNum(row.cantidad ?? 0, 0)}
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-emerald-600 dark:text-emerald-400 font-medium'>
                            {formatNum(
                              row.peso_bascula_kg ?? row.recibido_kg ?? 0,
                            )}{" "}
                            kg
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-amber-600 dark:text-amber-400 font-medium'>
                            {formatNum(row.rezaga_lavado_kg ?? 0)} kg
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-orange-600 dark:text-orange-400 font-medium'>
                            {formatNum(row.rezaga_produccion_kg ?? 0)} kg
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-amber-600 dark:text-amber-400 font-medium'>
                            {formatNum(row.porcentaje_rezaga_lavado ?? 0)}%
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-orange-600 dark:text-orange-400 font-medium'>
                            {formatNum(row.porcentaje_rezaga_produccion ?? 0)}%
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-gray-700 dark:text-gray-300'>
                            {formatNum(row.convenio_porcentaje_rezaga ?? 0)}%
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] text-gray-700 dark:text-gray-300'>
                            {formatMoney(row.precio_unitario ?? 0)}
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] font-medium text-gray-800 dark:text-white'>
                            {formatMoney(row.subtotal ?? 0)}
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] font-medium text-red-600 dark:text-red-400'>
                            -{formatMoney(calcDescuentoRezaga(row))}
                          </td>
                          <td className='py-1.5 px-2 text-right text-[12px] font-semibold text-emerald-600 dark:text-emerald-400'>
                            {formatMoney(calcSubtotalNeto(row))}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {filasTablaGlobal.length > 0 && (
                    <tfoot>
                      <tr className='border-t-2 border-gray-300 dark:border-gray-600 font-bold bg-gray-100 dark:bg-gray-700 text-sm'>
                        <td
                          colSpan='7'
                          className='py-1.5 px-2 text-gray-800 dark:text-white text-[12px]'
                        >
                          Totales vista global
                        </td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-gray-800 dark:text-white'>
                          {formatNum(totalesTablaGlobal.cantidad, 0)}
                        </td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-emerald-600 dark:text-emerald-400'>
                          {formatNum(totalesTablaGlobal.bascula)} kg
                        </td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-amber-600 dark:text-amber-400'>
                          {formatNum(totalesTablaGlobal.rezagaLavado)} kg
                        </td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-orange-600 dark:text-orange-400'>
                          {formatNum(totalesTablaGlobal.rezagaProduccion)} kg
                        </td>
                        <td
                          colSpan='4'
                          className='py-1.5 px-2 text-right text-[12px] text-gray-500 dark:text-gray-400'
                        ></td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-gray-800 dark:text-white'>
                          {formatMoney(totalesTablaGlobal.subtotal)}
                        </td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-red-600 dark:text-red-400'>
                          -{formatMoney(totalesTablaGlobal.descuento)}
                        </td>
                        <td className='py-1.5 px-2 text-right text-[12px] text-emerald-600 dark:text-emerald-400'>
                          {formatMoney(totalesTablaGlobal.neto)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          )}

        {/* Empty state after search */}
        {!cargando &&
          temporadaId &&
          datos &&
          productoresFiltrados.length === 0 && (
            <div className='rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-600'>
              <Users className='mx-auto h-12 w-12 text-gray-300 dark:text-gray-600' />
              <p className='mt-3 text-gray-500 dark:text-gray-400'>
                No se encontraron productores con convenios activos
              </p>
            </div>
          )}

        {/* Detalle Modal — Estado de Cuenta */}
        {mostrarDetalle && detalleProductor && (
          <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className='w-full max-w-7xl rounded-xl bg-white shadow-xl dark:bg-gray-800 max-h-[90vh] overflow-y-auto'
            >
              <div className='flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2'>
                    <FileText className='h-5 w-5 text-indigo-600' />
                    Estado de Cuenta
                  </h3>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    {detalleProductor.productor?.nombre}{" "}
                    {detalleProductor.productor?.apellido}
                    {detalleProductor.productor?.rfc && (
                      <span className='ml-2 font-mono text-xs'>
                        RFC: {detalleProductor.productor.rfc}
                      </span>
                    )}
                  </p>
                </div>
                <div className='flex items-center gap-2'>
                  <button
                    onClick={handleExportarEstadoCuentaPdf}
                    disabled={exportandoPdf}
                    className='inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300 dark:hover:bg-indigo-900/30'
                    title='Exportar Estado de Cuenta en PDF'
                  >
                    {exportandoPdf ? (
                      <Loader2 className='h-4 w-4 animate-spin' />
                    ) : (
                      <Download className='h-4 w-4' />
                    )}
                    Exportar PDF
                  </button>
                  <button
                    onClick={() => setMostrarDetalle(null)}
                    className='rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    aria-label='Cerrar'
                  >
                    <X className='h-5 w-5' />
                  </button>
                </div>
              </div>

              <div className='p-6 space-y-6'>
                {/* Resumen general */}
                <div className='grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3'>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-center'>
                    <p className='text-xs text-gray-400'>Salidas</p>
                    <p className='text-lg font-bold text-gray-800 dark:text-white'>
                      {detalleProductor.totales?.total_salidas}
                    </p>
                  </div>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-center'>
                    <p className='text-xs text-gray-400'>Kg Salidos</p>
                    <p className='text-lg font-bold text-gray-800 dark:text-white'>
                      {formatNum(detalleProductor.totales?.total_kilos)}
                    </p>
                  </div>
                  <div className='rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <Scale className='h-3 w-3 text-blue-500' />
                      <p className='text-xs text-gray-400'>Recibido</p>
                    </div>
                    <p className='text-lg font-bold text-blue-600 dark:text-blue-400'>
                      {formatNum(detalleProductor.totales?.total_recibido_kg)}{" "}
                      <span className='text-xs font-normal'>kg</span>
                    </p>
                  </div>
                  <div className='rounded-lg bg-indigo-50 dark:bg-indigo-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <Box className='h-3 w-3 text-indigo-500' />
                      <p className='text-xs text-gray-400'>Producido</p>
                    </div>
                    <p className='text-lg font-bold text-indigo-600 dark:text-indigo-400'>
                      {detalleProductor.totales?.total_producido_kg != null ? (
                        <>
                          {formatNum(
                            detalleProductor.totales.total_producido_kg,
                          )}{" "}
                          <span className='text-xs font-normal'>kg</span>
                        </>
                      ) : (
                        <>
                          {formatNum(
                            detalleProductor.totales?.total_producido_cajas,
                            0,
                          )}{" "}
                          <span className='text-xs font-normal'>cajas</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className='rounded-lg bg-cyan-50 dark:bg-cyan-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <Truck className='h-3 w-3 text-cyan-500' />
                      <p className='text-xs text-gray-400'>Embarcado</p>
                    </div>
                    <p className='text-lg font-bold text-cyan-600 dark:text-cyan-400'>
                      {formatNum(
                        detalleProductor.totales?.total_embarcado_cajas,
                        0,
                      )}{" "}
                      <span className='text-xs font-normal'>cajas</span>
                    </p>
                  </div>
                  <div className='rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-center'>
                    <div className='flex items-center justify-center gap-1 mb-0.5'>
                      <AlertTriangle className='h-3 w-3 text-amber-500' />
                      <p className='text-xs text-gray-400'>Rezaga</p>
                    </div>
                    <p className='text-lg font-bold text-amber-600 dark:text-amber-400'>
                      {formatNum(detalleProductor.totales?.total_rezaga_kg)}{" "}
                      <span className='text-xs font-normal'>kg</span>
                    </p>
                  </div>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-center'>
                    <p className='text-xs text-gray-400'>Monto Bruto</p>
                    <p className='text-lg font-bold text-gray-800 dark:text-white'>
                      {formatMoney(detalleProductor.totales?.monto_bruto)}
                    </p>
                  </div>
                  <div className='rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-3 text-center'>
                    <p className='text-xs text-gray-400'>A Pagar</p>
                    <p className='text-xl font-bold text-emerald-600 dark:text-emerald-400'>
                      {formatMoney(detalleProductor.totales?.monto_neto)}
                    </p>
                    {detalleProductor.totales?.descuento_rezaga > 0 && (
                      <p className='text-xs text-amber-500'>
                        -
                        {formatMoney(
                          detalleProductor.totales?.descuento_rezaga,
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Tabla unificada de estado de cuenta (convenio por fila) */}
                {Array.isArray(detalleProductor.estado_cuenta_rows) &&
                  detalleProductor.estado_cuenta_rows.length > 0 && (
                    <div className='rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden'>
                      <div className='bg-gray-50 dark:bg-gray-700 px-4 py-3 flex flex-wrap gap-3 justify-between items-center'>
                        <div>
                          <p className='text-sm font-semibold text-gray-800 dark:text-white'>
                            Estado de Cuenta Detallado
                          </p>
                          <p className='text-xs text-gray-500 dark:text-gray-400'>
                            Asignación por fecha de inicio de convenio (hasta
                            antes del siguiente convenio)
                          </p>
                        </div>
                        <span className='text-xs text-gray-500 dark:text-gray-400'>
                          Registros:{" "}
                          {detalleProductor.estado_cuenta_rows.length}
                        </span>
                      </div>

                      <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                          <thead>
                            <tr className='text-xs border-b dark:border-gray-600 bg-white dark:bg-gray-800'>
                              <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Convenio
                              </th>
                              <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Folio
                              </th>
                              <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Fecha
                              </th>
                              <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Variedad
                              </th>
                              <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                T. Carga
                              </th>
                              <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Lote
                              </th>
                              <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Cant.
                              </th>
                              <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                                Peso Báscula
                              </th>
                              <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                                Rez. Lavado
                              </th>
                              <th className='text-right py-2 px-2 text-orange-600 dark:text-orange-400 font-semibold'>
                                Rez. Producción
                              </th>
                              <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                % Rez. Lavado
                              </th>
                              <th className='text-right py-2 px-2 text-orange-600 dark:text-orange-400 font-semibold'>
                                % Rez. Producción
                              </th>
                              <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                % Rezaga Acept.
                              </th>
                              <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Precio
                              </th>
                              <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                Subtotal
                              </th>
                              <th className='text-right py-2 px-2 text-red-600 dark:text-red-400 font-semibold'>
                                Desc. Exced.
                              </th>
                              <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                                Neto
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {detalleProductor.estado_cuenta_rows.map(
                              (row, rowIdx) => (
                                <tr
                                  key={row.id || rowIdx}
                                  className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                                >
                                  <td className='py-1.5 px-2 text-xs text-gray-700 dark:text-gray-300 font-mono'>
                                    {row.convenio_folio || "Sin convenio"}
                                  </td>
                                  <td className='py-1.5 px-2 text-xs text-gray-700 dark:text-gray-300 font-mono'>
                                    {row.folio || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {row.fecha || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {row.variedad || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {row.tipo_carga || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                    {row.lote || "—"}
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {formatNum(row.cantidad ?? 0, 0)}
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-emerald-600 dark:text-emerald-400 font-medium'>
                                    {formatNum(
                                      row.peso_bascula_kg ??
                                        row.recibido_kg ??
                                        0,
                                    )}{" "}
                                    kg
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-amber-600 dark:text-amber-400 font-medium'>
                                    {formatNum(row.rezaga_lavado_kg ?? 0)} kg
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-orange-600 dark:text-orange-400 font-medium'>
                                    {formatNum(row.rezaga_produccion_kg ?? 0)}{" "}
                                    kg
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {formatNum(
                                      row.porcentaje_rezaga_lavado ?? 0,
                                    )}
                                    %
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-orange-600 dark:text-orange-400 font-medium'>
                                    {formatNum(
                                      row.porcentaje_rezaga_produccion ?? 0,
                                    )}
                                    %
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {formatNum(
                                      row.convenio_porcentaje_rezaga ?? 0,
                                    )}
                                    %
                                  </td>
                                  <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                    {formatMoney(row.precio_unitario ?? 0)}
                                  </td>
                                  <td className='py-1.5 px-2 text-right font-medium text-gray-800 dark:text-white'>
                                    {formatMoney(row.subtotal ?? 0)}
                                  </td>
                                  <td className='py-1.5 px-2 text-right font-medium text-red-600 dark:text-red-400'>
                                    -{formatMoney(calcDescuentoRezaga(row))}
                                  </td>
                                  <td className='py-1.5 px-2 text-right font-semibold text-emerald-600 dark:text-emerald-400'>
                                    {formatMoney(calcSubtotalNeto(row))}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                {/* Convenios con salidas detalladas */}
                {(!Array.isArray(detalleProductor.estado_cuenta_rows) ||
                  detalleProductor.estado_cuenta_rows.length === 0) &&
                  (detalleProductor.convenios || []).map((conv, idx) => (
                    <div
                      key={idx}
                      className='rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden'
                    >
                      {/* Convenio header */}
                      <div className='bg-gray-50 dark:bg-gray-700 px-4 py-3 flex flex-wrap gap-3 justify-between items-center'>
                        <div className='flex flex-wrap items-center gap-x-4 gap-y-1'>
                          <span className='font-mono font-medium text-sm text-gray-800 dark:text-white'>
                            {conv.convenio?.folio_convenio}
                          </span>
                          <span className='text-xs text-gray-500 dark:text-gray-400'>
                            {conv.cultivo}
                            {conv.variedad ? ` — ${conv.variedad}` : ""}
                          </span>
                          <span
                            className={`text-xs rounded-full px-2 py-0.5 ${
                              conv.convenio?.modalidad === "compra_directa"
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                                : "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
                            }`}
                          >
                            {MODALIDAD_LABELS[conv.convenio?.modalidad]}
                          </span>
                          {conv.convenio?.calculo_por_kilos && (
                            <span className='text-xs rounded-full px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'>
                              <Scale className='h-3 w-3 inline mr-0.5' />
                              Kilos
                            </span>
                          )}
                          <span className='text-xs text-gray-400 flex items-center gap-1'>
                            <Percent className='h-3 w-3' />
                            Rezaga acordada: {conv.convenio?.porcentaje_rezaga}%
                          </span>
                        </div>
                        <span className='font-bold text-emerald-600 dark:text-emerald-400'>
                          {formatMoney(conv.monto_neto)}
                        </span>
                      </div>

                      {/* Tabla de salidas con trazabilidad */}
                      <div className='overflow-x-auto'>
                        {(() => {
                          const esKilos = !!conv.convenio?.calculo_por_kilos;
                          return (
                            <table className='w-full text-sm'>
                              <thead>
                                <tr className='text-xs border-b dark:border-gray-600 bg-white dark:bg-gray-800'>
                                  {/* Identificación */}
                                  <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    Folio
                                  </th>
                                  <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    Fecha
                                  </th>
                                  <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    T. Carga
                                  </th>
                                  <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    Lote
                                  </th>
                                  <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    Cant.
                                  </th>
                                  <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    Kg Salido
                                  </th>
                                  {esKilos && (
                                    <>
                                      <th className='text-right py-2 px-2 text-emerald-600 dark:text-emerald-400 font-semibold'>
                                        <span className='flex items-center justify-end gap-1'>
                                          <Scale className='h-3 w-3' />
                                          Peso Báscula
                                        </span>
                                      </th>
                                      <th className='text-left py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                        Folio Ticket
                                      </th>
                                    </>
                                  )}
                                  {/* Trazabilidad */}
                                  <th className='text-right py-2 px-2 text-blue-600 dark:text-blue-400 font-semibold'>
                                    <span className='flex items-center justify-end gap-1'>
                                      <Scale className='h-3 w-3' />
                                      Recibido
                                    </span>
                                  </th>
                                  <th className='text-right py-2 px-2 text-indigo-600 dark:text-indigo-400 font-semibold'>
                                    <span className='flex items-center justify-end gap-1'>
                                      <Box className='h-3 w-3' />
                                      {esKilos ? "Producido (kg)" : "Producido"}
                                    </span>
                                  </th>
                                  <th className='text-right py-2 px-2 text-cyan-600 dark:text-cyan-400 font-semibold'>
                                    <span className='flex items-center justify-end gap-1'>
                                      <Truck className='h-3 w-3' />
                                      Embarcado
                                    </span>
                                  </th>
                                  <th className='text-right py-2 px-2 text-amber-600 dark:text-amber-400 font-semibold'>
                                    <span className='flex items-center justify-end gap-1'>
                                      <AlertTriangle className='h-3 w-3' />
                                      Rezaga
                                    </span>
                                  </th>
                                  {/* Financiero */}
                                  <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    {esKilos ? "$/kg" : "Precio"}
                                  </th>
                                  <th className='text-right py-2 px-2 text-gray-500 dark:text-gray-400 font-semibold'>
                                    Subtotal
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(conv.salidas || []).map((s, si) => (
                                  <tr
                                    key={si}
                                    className='border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                                  >
                                    <td className='py-1.5 px-2 font-mono text-xs text-gray-700 dark:text-gray-300'>
                                      {s.folio_salida}
                                    </td>
                                    <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                      {s.fecha}
                                    </td>
                                    <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                      {s.tipo_carga || "—"}
                                    </td>
                                    <td className='py-1.5 px-2 text-gray-600 dark:text-gray-400'>
                                      {s.lote || "—"}
                                    </td>
                                    <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                      {s.cantidad}
                                    </td>
                                    <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                      {formatNum(s.peso_neto_kg)}
                                    </td>
                                    {esKilos && (
                                      <>
                                        <td className='py-1.5 px-2 text-right text-emerald-600 dark:text-emerald-400 font-medium'>
                                          {s.peso_bascula_recepcion
                                            ? formatNum(
                                                s.peso_bascula_recepcion,
                                              )
                                            : "—"}{" "}
                                          <span className='text-xs font-normal opacity-60'>
                                            kg
                                          </span>
                                        </td>
                                        <td className='py-1.5 px-2 text-xs text-gray-500 dark:text-gray-400 font-mono'>
                                          {s.folio_ticket_bascula_recepcion ||
                                            s.folio_ticket_bascula ||
                                            "—"}
                                        </td>
                                      </>
                                    )}
                                    {/* Trazabilidad */}
                                    <td className='py-1.5 px-2 text-right text-blue-600 dark:text-blue-400 font-medium'>
                                      {formatNum(s.recibido_kg)}{" "}
                                      <span className='text-xs font-normal opacity-60'>
                                        kg
                                      </span>
                                    </td>
                                    <td className='py-1.5 px-2 text-right text-indigo-600 dark:text-indigo-400 font-medium'>
                                      {esKilos ? (
                                        <>
                                          {formatNum(s.producido_kg)}{" "}
                                          <span className='text-xs font-normal opacity-60'>
                                            kg
                                          </span>
                                        </>
                                      ) : (
                                        formatNum(s.producido_cajas, 0)
                                      )}
                                    </td>
                                    <td className='py-1.5 px-2 text-right text-cyan-600 dark:text-cyan-400 font-medium'>
                                      {formatNum(s.embarcado_cajas, 0)}
                                    </td>
                                    <td className='py-1.5 px-2 text-right text-amber-600 dark:text-amber-400 font-medium'>
                                      {formatNum(s.rezaga_kg)}{" "}
                                      <span className='text-xs font-normal opacity-60'>
                                        kg
                                      </span>
                                    </td>
                                    {/* Financiero */}
                                    <td className='py-1.5 px-2 text-right text-gray-700 dark:text-gray-300'>
                                      {formatMoney(s.precio_unitario)}
                                    </td>
                                    <td className='py-1.5 px-2 text-right font-medium text-gray-800 dark:text-white'>
                                      {formatMoney(s.subtotal)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot>
                                {/* Subtotales */}
                                <tr className='border-t-2 border-gray-300 dark:border-gray-600 font-medium bg-gray-50 dark:bg-gray-700/50'>
                                  <td
                                    colSpan={4}
                                    className='py-2 px-2 text-gray-600 dark:text-gray-300'
                                  >
                                    Totales
                                  </td>
                                  <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                    {conv.total_cantidad}
                                  </td>
                                  <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                    {formatNum(conv.total_kilos)} kg
                                  </td>
                                  {esKilos && (
                                    <>
                                      <td className='py-2 px-2 text-right text-emerald-600 dark:text-emerald-400'>
                                        {formatNum(
                                          (conv.salidas || []).reduce(
                                            (sum, s) =>
                                              sum +
                                              parseFloat(
                                                s.peso_bascula_recepcion || 0,
                                              ),
                                            0,
                                          ),
                                        )}{" "}
                                        kg
                                      </td>
                                      <td className='py-2 px-2'></td>
                                    </>
                                  )}
                                  <td className='py-2 px-2 text-right text-blue-600 dark:text-blue-400'>
                                    {formatNum(conv.total_recibido_kg)} kg
                                  </td>
                                  <td className='py-2 px-2 text-right text-indigo-600 dark:text-indigo-400'>
                                    {esKilos ? (
                                      <>
                                        {formatNum(conv.total_producido_kg)} kg
                                      </>
                                    ) : (
                                      formatNum(conv.total_producido_cajas, 0)
                                    )}
                                  </td>
                                  <td className='py-2 px-2 text-right text-cyan-600 dark:text-cyan-400'>
                                    {formatNum(conv.total_embarcado_cajas, 0)}
                                  </td>
                                  <td className='py-2 px-2 text-right text-amber-600 dark:text-amber-400'>
                                    {formatNum(conv.total_rezaga_kg)} kg
                                  </td>
                                  <td className='py-2 px-2'></td>
                                  <td className='py-2 px-2 text-right text-gray-800 dark:text-white'>
                                    {formatMoney(conv.monto_bruto)}
                                  </td>
                                </tr>
                                {/* Resumen de rezaga */}
                                {conv.porcentaje_real_rezaga > 0 && (
                                  <tr className='bg-amber-50/50 dark:bg-amber-900/10'>
                                    <td
                                      colSpan={esKilos ? 14 : 12}
                                      className='py-2 px-2'
                                    >
                                      <div className='flex flex-wrap items-center gap-x-6 gap-y-1 text-xs'>
                                        <span className='text-gray-500 dark:text-gray-400 font-medium'>
                                          Análisis de Rezaga:
                                        </span>
                                        <span className='text-gray-600 dark:text-gray-300'>
                                          Acordada:{" "}
                                          <strong>
                                            {conv.convenio?.porcentaje_rezaga}%
                                          </strong>
                                        </span>
                                        <span
                                          className={`font-medium ${conv.excedente_rezaga_pct > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}
                                        >
                                          Real:{" "}
                                          <strong>
                                            {conv.porcentaje_real_rezaga}%
                                          </strong>
                                        </span>
                                        {conv.excedente_rezaga_pct > 0 && (
                                          <span className='text-red-600 dark:text-red-400 font-medium'>
                                            Excedente:{" "}
                                            <strong>
                                              {conv.excedente_rezaga_pct}%
                                            </strong>
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                )}
                                {/* Descuento por excedente */}
                                {conv.descuento_rezaga > 0 && (
                                  <tr className='text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10'>
                                    <td
                                      colSpan={esKilos ? 13 : 11}
                                      className='py-1.5 px-2 text-right text-xs font-medium'
                                    >
                                      Descuento por excedente de rezaga (
                                      {conv.excedente_rezaga_pct}% sobre bruto)
                                    </td>
                                    <td className='py-1.5 px-2 text-right text-xs font-bold'>
                                      -{formatMoney(conv.descuento_rezaga)}
                                    </td>
                                  </tr>
                                )}
                                {/* Neto */}
                                <tr className='text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-900/10'>
                                  <td
                                    colSpan={esKilos ? 13 : 11}
                                    className='py-2 px-2 text-right text-sm'
                                  >
                                    Neto a Pagar
                                  </td>
                                  <td className='py-2 px-2 text-right text-sm'>
                                    {formatMoney(conv.monto_neto)}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          );
                        })()}
                      </div>
                    </div>
                  ))}

                {/* Desglose de recepciones */}
                {(!Array.isArray(detalleProductor.estado_cuenta_rows) ||
                  detalleProductor.estado_cuenta_rows.length === 0) &&
                  (() => {
                    const recepcionesDesglose =
                      extractRecepcionesDesglose(detalleProductor);

                    return (
                      <div className='mt-3 rounded-lg border border-yellow-200 dark:border-yellow-900/40 bg-yellow-50 dark:bg-yellow-900/10 p-3'>
                        <h4 className='text-xs font-semibold text-yellow-700 dark:text-yellow-400 mb-3 flex items-center gap-1'>
                          <AlertTriangle className='h-3 w-3' />
                          Desglose de Entradas a Empaque (Detectadas:{" "}
                          {recepcionesDesglose.length})
                        </h4>
                        {recepcionesDesglose.length === 0 ? (
                          <div className='rounded-md border border-dashed border-yellow-300 dark:border-yellow-900/40 p-3 text-xs text-yellow-800 dark:text-yellow-300'>
                            No hay entradas de empaque en el arreglo esperado
                            para este productor.
                          </div>
                        ) : (
                          <div className='space-y-2'>
                            {recepcionesDesglose.map((rec, recIdx) => {
                              const porcentajeRezaga =
                                rec.porcentaje_rezaga ??
                                rec.porcentajeRezaga ??
                                0;

                              return (
                                <div
                                  key={rec.id || recIdx}
                                  className='rounded-md border border-yellow-200 dark:border-yellow-900/30 bg-white dark:bg-gray-800 p-3'
                                >
                                  <div className='flex flex-wrap items-center justify-between gap-2 mb-2'>
                                    <p className='font-mono text-xs font-semibold text-gray-800 dark:text-gray-100'>
                                      {rec.folio_recepcion ||
                                        rec.folioRecepcion ||
                                        "Sin folio"}
                                    </p>
                                    <span
                                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                                        porcentajeRezaga > 5
                                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                          : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                      }`}
                                    >
                                      Rezaga {formatNum(porcentajeRezaga)}%
                                    </span>
                                  </div>

                                  <div className='grid grid-cols-2 md:grid-cols-4 gap-2 text-xs'>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Fecha recepción
                                      </p>
                                      <p className='font-medium text-gray-800 dark:text-gray-200'>
                                        {rec.fecha_recepcion ||
                                          rec.fechaRecepcion ||
                                          rec.fecha ||
                                          "-"}
                                      </p>
                                    </div>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Variedad
                                      </p>
                                      <p className='font-medium text-gray-800 dark:text-gray-200'>
                                        {rec.variedad || "-"}
                                      </p>
                                    </div>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Báscula (kg)
                                      </p>
                                      <p className='font-medium text-gray-800 dark:text-gray-200'>
                                        {formatNum(
                                          rec.peso_bascula_kg ??
                                            rec.pesoBasculaKg ??
                                            rec.peso_kg ??
                                            rec.pesoKg ??
                                            0,
                                        )}
                                      </p>
                                    </div>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Rezaga lavado (kg)
                                      </p>
                                      <p className='font-medium text-amber-600 dark:text-amber-400'>
                                        {formatNum(
                                          rec.rezaga_lavado_kg ??
                                            rec.rezagaLavadoKg ??
                                            0,
                                        )}
                                      </p>
                                    </div>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Tipo carga
                                      </p>
                                      <p className='font-medium text-gray-800 dark:text-gray-200'>
                                        {rec.tipo_carga || rec.tipoCarga || "-"}
                                      </p>
                                    </div>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Lote
                                      </p>
                                      <p className='font-medium text-gray-800 dark:text-gray-200'>
                                        {rec.lote || "-"}
                                      </p>
                                    </div>
                                    <div>
                                      <p className='text-gray-500 dark:text-gray-400'>
                                        Cantidad
                                      </p>
                                      <p className='font-medium text-gray-800 dark:text-gray-200'>
                                        {formatNum(rec.cantidad ?? 0, 0)}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {mostrarPreviewPdf && (
        <div className='fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4'>
          <div className='w-full max-w-7xl h-[90vh] rounded-xl bg-white shadow-2xl dark:bg-gray-900 overflow-hidden border border-gray-200 dark:border-gray-700'>
            <div className='flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-4 py-3 bg-white dark:bg-gray-900'>
              <div>
                <h4 className='text-sm font-semibold text-gray-800 dark:text-white'>
                  Vista previa - Estado de Cuenta (PDF)
                </h4>
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  Revisa el documento antes de descargar
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <button
                  onClick={handleDescargarPreviewPdf}
                  className='inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700'
                >
                  <Download className='h-4 w-4' />
                  Descargar PDF
                </button>
                <button
                  onClick={handleCerrarPreviewPdf}
                  className='rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  aria-label='Cerrar vista previa PDF'
                >
                  <X className='h-5 w-5' />
                </button>
              </div>
            </div>

            <div className='h-[calc(90vh-64px)] bg-gray-100 dark:bg-gray-800'>
              {previewPdfUrl ? (
                <iframe
                  src={previewPdfUrl}
                  title='Vista previa PDF Estado de Cuenta'
                  className='w-full h-full border-0'
                />
              ) : (
                <div className='h-full flex items-center justify-center text-sm text-gray-500 dark:text-gray-400'>
                  No se pudo cargar la vista previa
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableroProductoresView;

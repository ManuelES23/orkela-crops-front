import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () => `/${getCurrentEnterpriseSlug()}/operacion-agricola/cosecha`;
const getSalidasCampoApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/cosecha/salidas-campo`;
const getEmpaqueProduccionApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/produccion`;
const getEtapasApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/etapas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "dashboard",
});

const empaqueHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "produccion",
});

const etapasHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "etapas",
});

const toNum = (value) => parseFloat(value || 0) || 0;
const toInt = (value) => parseInt(value || 0, 10) || 0;
const toCollection = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};
const normalizeKey = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const getProductorNombre = (productor) =>
  String(`${productor?.nombre || ""} ${productor?.apellido || ""}`)
    .replace(/\s+/g, " ")
    .trim();

const getLoteNombre = (lote) =>
  lote?.nombre || (lote?.numeroLote ? `Lote ${lote.numeroLote}` : "Sin lote");

const getVariedadFromCierre = (cierre) =>
  cierre?.etapa?.variedad?.nombre ||
  cierre?.etapa?.tipoVariedad?.nombre ||
  "Sin variedad";

const getVariedadFromProduccion = (produccion) =>
  produccion?.variedad?.nombre ||
  produccion?.proceso?.etapa?.variedad?.nombre ||
  produccion?.proceso?.recepcion?.variedad?.nombre ||
  produccion?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
  "Sin variedad";

const getVariedadFromDetalle = (detalle) =>
  detalle?.proceso?.etapa?.variedad?.nombre ||
  detalle?.proceso?.recepcion?.variedad?.nombre ||
  detalle?.proceso?.recepcion?.salidaCampo?.variedad?.nombre ||
  "Sin variedad";

const getTrazabilidadFolio = (proceso = {}) =>
  proceso?.recepcion?.folioRecepcion ||
  proceso?.recepcion?.folio_recepcion ||
  proceso?.recepcion?.salidaCampo?.folioSalida ||
  proceso?.recepcion?.salidaCampo?.folio_salida ||
  proceso?.folioProceso ||
  proceso?.folio_proceso ||
  "";

const getEtapaIdFromFolio = (folioRaw) => {
  const folio = String(folioRaw || "").trim();
  if (!folio) return null;

  // Formato esperado: 01-01-01-0101 (etapa=01, consecutivo=01).
  const parts = folio.split("-");
  const tramo = parts[3] || "";
  const etapaCode = tramo.slice(0, 2);
  const etapaId = parseInt(etapaCode, 10);
  return Number.isFinite(etapaId) && etapaId > 0 ? etapaId : null;
};

const classifyProductionType = (categoria, clasificacion) => {
  const source = `${categoria || ""} ${clasificacion || ""}`.toLowerCase();
  if (source.includes("export")) return "exportacion";
  if (source.includes("nacional")) return "nacional";
  return "otro";
};

export const useDashboardCosecha = (temporadaId) => {
  const [resumen, setResumen] = useState(null);
  const [cierres, setCierres] = useState([]);
  const [salidasCampo, setSalidasCampo] = useState([]);
  const [etapasPlan, setEtapasPlan] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [produccionesEmpaque, setProduccionesEmpaque] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    if (!temporadaId) {
      setResumen(null);
      setCierres([]);
      setSalidasCampo([]);
      setEtapasPlan([]);
      setVentas([]);
      setProduccionesEmpaque([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const sharedParams = { temporada_id: String(temporadaId) };
      const query = new URLSearchParams(sharedParams).toString();
      const queryWithPagination = new URLSearchParams({
        ...sharedParams,
        per_page: "1000",
      }).toString();

      const [
        resumenResp,
        cierresResp,
        salidasResp,
        ventasResp,
        produccionEmpaqueResp,
        etapasResp,
      ] = await Promise.all([
        fetchAPI(`${getApiBase()}/cierres/resumen?${query}`, {
          headers: contextHeaders(),
        }),
        fetchAPI(`${getApiBase()}/cierres?${queryWithPagination}`, {
          headers: contextHeaders(),
        }),
        fetchAPI(`${getSalidasCampoApi()}?${queryWithPagination}`, {
          headers: contextHeaders(),
        }),
        fetchAPI(`${getApiBase()}/ventas?${queryWithPagination}`, {
          headers: contextHeaders(),
        }),
        fetchAPI(`${getEmpaqueProduccionApi()}?${queryWithPagination}`, {
          headers: empaqueHeaders(),
        }),
        fetchAPI(`${getEtapasApi()}?${queryWithPagination}`, {
          headers: etapasHeaders(),
        }),
      ]);

      setResumen(resumenResp?.data || null);
      setCierres(toCollection(cierresResp?.data));
      setSalidasCampo(toCollection(salidasResp?.data));
      setVentas(toCollection(ventasResp?.data));
      setProduccionesEmpaque(toCollection(produccionEmpaqueResp?.data));
      setEtapasPlan(toCollection(etapasResp?.data));
    } catch (err) {
      console.error("Error cargando dashboard de cosecha:", err);
      setError(err?.message || "No fue posible cargar el dashboard de cosecha");
      setResumen(null);
      setCierres([]);
      setSalidasCampo([]);
      setEtapasPlan([]);
      setVentas([]);
      setProduccionesEmpaque([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const metrics = useMemo(() => {
    const totalSuperficie = toNum(
      resumen?.totalSuperficie ?? resumen?.total_superficie,
    );
    const superficieTotal = toNum(
      resumen?.superficieTotal ?? resumen?.superficie_total,
    );
    const totalSalidas = toInt(resumen?.totalSalidas ?? resumen?.total_salidas);
    const totalPesoKg = toNum(resumen?.totalPesoKg ?? resumen?.total_peso_kg);
    const porcentajeAvance =
      resumen?.porcentajeAvance ?? resumen?.porcentaje_avance ?? 0;
    const diasCosecha = toInt(resumen?.diasCosecha ?? resumen?.dias_cosecha);
    const totalCierres = toInt(resumen?.totalCierres ?? resumen?.total_cierres);
    const abiertos = toInt(resumen?.abiertos);
    const cerrados = toInt(resumen?.cerrados);

    const totalVentas = ventas.length;
    const montoTotalVentas = ventas.reduce((sum, venta) => {
      if (venta.status === "cancelada") return sum;
      return sum + toNum(venta.total);
    }, 0);
    const ventasPagadas = ventas.filter((v) => v.status === "pagada").length;
    const ventasFacturadas = ventas.filter(
      (v) => v.status === "facturada",
    ).length;
    const totalCajasEmpaque = produccionesEmpaque.reduce(
      (sum, produccion) =>
        sum + toInt(produccion.totalCajas ?? produccion.total_cajas),
      0,
    );
    const totalPalletsEmpaque = produccionesEmpaque.length;

    const rendimientoKgHa =
      totalSuperficie > 0 ? totalPesoKg / totalSuperficie : 0;
    const salidasPorHa =
      totalSuperficie > 0 ? totalSalidas / totalSuperficie : 0;
    const pesoPromedioSalida =
      totalSalidas > 0 ? totalPesoKg / totalSalidas : 0;
    const ingresoPorHa =
      totalSuperficie > 0 ? montoTotalVentas / totalSuperficie : 0;
    const ticketPromedio = totalVentas > 0 ? montoTotalVentas / totalVentas : 0;
    const cajasPorHa =
      totalSuperficie > 0 ? totalCajasEmpaque / totalSuperficie : 0;
    const cajasPorSalida =
      totalSalidas > 0 ? totalCajasEmpaque / totalSalidas : 0;

    return {
      totalSuperficie,
      superficieTotal,
      totalSalidas,
      totalPesoKg,
      porcentajeAvance,
      diasCosecha,
      totalCierres,
      abiertos,
      cerrados,
      totalVentas,
      montoTotalVentas,
      ventasPagadas,
      ventasFacturadas,
      totalCajasEmpaque,
      totalPalletsEmpaque,
      rendimientoKgHa,
      cajasPorHa,
      cajasPorSalida,
      salidasPorHa,
      pesoPromedioSalida,
      ingresoPorHa,
      ticketPromedio,
    };
  }, [resumen, ventas, produccionesEmpaque]);

  const cajasEmpaqueDistribucion = useMemo(() => {
    const byProductor = new Map();
    const byLote = new Map();

    const addToMaps = (entry, cajas) => {
      const productorNombreRaw =
        entry?.productorNombre ||
        `${entry?.productor?.nombre || ""} ${entry?.productor?.apellido || ""}`;
      const productorNombre = String(productorNombreRaw || "").trim();
      const productorKey = productorNombre.toLowerCase().replace(/\s+/g, " ");

      if (productorKey) {
        byProductor.set(
          productorKey,
          (byProductor.get(productorKey) || 0) + cajas,
        );
      }

      const loteId = entry?.loteId || entry?.lote?.id || null;
      const loteNombre =
        entry?.loteNombre ||
        entry?.lote?.nombre ||
        (entry?.lote?.numeroLote ? `Lote ${entry.lote.numeroLote}` : "");
      const loteKey = loteId
        ? `id:${loteId}`
        : `nombre:${String(loteNombre).toLowerCase()}`;

      if (loteKey) {
        byLote.set(loteKey, (byLote.get(loteKey) || 0) + cajas);
      }
    };

    produccionesEmpaque.forEach((produccion) => {
      const detalles = Array.isArray(produccion.detalles)
        ? produccion.detalles
        : [];

      if (detalles.length > 0) {
        detalles.forEach((detalle) => {
          const cajas = toInt(detalle.totalCajas ?? detalle.total_cajas);
          if (cajas <= 0) return;

          const proceso = detalle.proceso || {};
          addToMaps(
            {
              productor: proceso.productor,
              lote: proceso.lote,
            },
            cajas,
          );
        });
        return;
      }

      const cajas = toInt(produccion.totalCajas ?? produccion.total_cajas);
      if (cajas <= 0) return;
      const proceso = produccion.proceso || {};
      addToMaps(
        {
          productor: proceso.productor,
          lote: proceso.lote,
        },
        cajas,
      );
    });

    return { byProductor, byLote };
  }, [produccionesEmpaque]);

  const superficieTotalByLote = useMemo(() => {
    const byLote = new Map();

    etapasPlan.forEach((etapa) => {
      const lote = etapa?.lote || {};
      const loteId = lote?.id || etapa?.loteId || etapa?.lote_id || null;
      const loteNombre = getLoteNombre(lote);
      const key = loteId
        ? `id:${loteId}`
        : `nombre:${String(loteNombre).toLowerCase()}`;

      const superficieLote = toNum(
        lote?.superficie ||
          lote?.superficieEfectiva ||
          lote?.superficie_efectiva ||
          lote?.superficie_calculada,
      );
      const superficieEtapa = toNum(etapa?.superficie);

      const current = byLote.get(key) || {
        superficieLote: 0,
        superficieEtapas: 0,
      };
      current.superficieLote = Math.max(current.superficieLote, superficieLote);
      current.superficieEtapas += superficieEtapa;
      byLote.set(key, current);
    });

    const totals = new Map();
    byLote.forEach((value, key) => {
      totals.set(
        key,
        value.superficieLote > 0
          ? value.superficieLote
          : value.superficieEtapas,
      );
    });

    return totals;
  }, [etapasPlan]);

  const rendimientoPorProductor = useMemo(() => {
    const productores = new Map();

    cierres.forEach((cierre) => {
      const productor = cierre?.productor || {};
      const productorId = productor?.id || cierre?.productorId || null;
      const nombreProductor = getProductorNombre(productor) || "Sin productor";
      const key = productorId
        ? `id:${productorId}`
        : `nombre:${normalizeKey(nombreProductor)}`;

      if (!productores.has(key)) {
        productores.set(key, {
          key,
          nombre: nombreProductor,
          avanceHa: 0,
          superficieTotalHa: 0,
          salidas: 0,
          pesoKg: 0,
          dias: 0,
          _etapas: new Set(),
        });
      }

      const current = productores.get(key);
      current.avanceHa += toNum(cierre?.superficieCosechada);
      current.salidas += toInt(cierre?.totalSalidas);
      current.pesoKg += toNum(cierre?.totalPesoKg);
      current.dias += 1;

      const lote = cierre?.lote || {};
      const loteId = lote?.id || cierre?.loteId || null;
      const loteNombre = getLoteNombre(lote);
      const loteKey = loteId
        ? `id:${loteId}`
        : `nombre:${String(loteNombre).toLowerCase()}`;
      if (!current._lotes) current._lotes = new Set();
      current._lotes.add(loteKey);

      const etapaId = cierre?.etapa?.id || cierre?.etapaId;
      if (etapaId && !current._etapas.has(etapaId)) {
        current._etapas.add(etapaId);
        current.superficieTotalHa += toNum(cierre?.etapa?.superficie);
      }
    });

    return [...productores.values()]
      .map((item) => {
        const productorKey = String(item.nombre || "")
          .toLowerCase()
          .replace(/\s+/g, " ")
          .trim();
        const cajasEmpaque =
          cajasEmpaqueDistribucion.byProductor.get(productorKey) || 0;

        return {
          ...item,
          superficie: (() => {
            const totalFromLotes = [...(item._lotes || [])].reduce(
              (sum, loteKey) => sum + toNum(superficieTotalByLote.get(loteKey)),
              0,
            );
            return totalFromLotes > 0 ? totalFromLotes : item.superficieTotalHa;
          })(),
          superficieTotalHa: (() => {
            const totalFromLotes = [...(item._lotes || [])].reduce(
              (sum, loteKey) => sum + toNum(superficieTotalByLote.get(loteKey)),
              0,
            );
            return totalFromLotes > 0 ? totalFromLotes : item.superficieTotalHa;
          })(),
          rendimientoKgHa: item.avanceHa > 0 ? item.pesoKg / item.avanceHa : 0,
          salidasPorHa: item.avanceHa > 0 ? item.salidas / item.avanceHa : 0,
          cajasEmpaque,
          cajasPorHa: item.avanceHa > 0 ? cajasEmpaque / item.avanceHa : 0,
        };
      })
      .sort((a, b) => b.cajasPorHa - a.cajasPorHa);
  }, [cierres, cajasEmpaqueDistribucion, superficieTotalByLote]);

  const rendimientoPorLote = useMemo(() => {
    const lotes = new Map();

    cierres.forEach((cierre) => {
      const loteId = cierre.lote?.id || cierre.loteId;
      const key = loteId ? String(loteId) : `tmp-${cierre.id}`;

      if (!lotes.has(key)) {
        lotes.set(key, {
          loteId: loteId || null,
          loteNombre:
            cierre.lote?.nombre ||
            (cierre.lote?.numeroLote
              ? `Lote ${cierre.lote.numeroLote}`
              : "Sin lote"),
          productorNombre: cierre.productor
            ? `${cierre.productor.nombre || ""} ${cierre.productor.apellido || ""}`.trim()
            : "-",
          superficie: 0,
          superficieObjetivoHa: 0,
          variedadNombre: "Sin variedad",
          salidas: 0,
          pesoKg: 0,
          cierres: 0,
          _etapas: new Set(),
          _variedades: new Map(),
        });
      }

      const current = lotes.get(key);
      current.superficie += toNum(cierre.superficieCosechada);
      current.salidas += toInt(cierre.totalSalidas);
      current.pesoKg += toNum(cierre.totalPesoKg);
      current.cierres += 1;

      const etapaId = cierre?.etapa?.id || cierre?.etapaId;
      const variedadNombre = getVariedadFromCierre(cierre);
      const pesoVariedad = toNum(cierre?.superficieCosechada) || 1;
      current._variedades.set(
        variedadNombre,
        (current._variedades.get(variedadNombre) || 0) + pesoVariedad,
      );

      if (etapaId && !current._etapas.has(etapaId)) {
        current._etapas.add(etapaId);
        current.superficieObjetivoHa += toNum(cierre?.etapa?.superficie);
      }
    });

    return [...lotes.values()]
      .map((item) => ({
        ...item,
        superficieObjetivoHa:
          superficieTotalByLote.get(
            item.loteId
              ? `id:${item.loteId}`
              : `nombre:${String(item.loteNombre).toLowerCase()}`,
          ) || item.superficieObjetivoHa,
        cajasEmpaque:
          cajasEmpaqueDistribucion.byLote.get(
            item.loteId
              ? `id:${item.loteId}`
              : `nombre:${String(item.loteNombre).toLowerCase()}`,
          ) || 0,
        rendimientoKgHa:
          item.superficie > 0 ? item.pesoKg / item.superficie : 0,
        salidasPorHa: item.superficie > 0 ? item.salidas / item.superficie : 0,
      }))
      .map((item) => ({
        ...item,
        variedadNombre:
          [...(item._variedades?.entries() || [])].sort(
            (a, b) => b[1] - a[1],
          )[0]?.[0] || "Sin variedad",
        avanceHa: item.superficie,
        cajasPorHa:
          item.superficie > 0 ? item.cajasEmpaque / item.superficie : 0,
      }))
      .sort((a, b) => b.cajasPorHa - a.cajasPorHa);
  }, [cierres, cajasEmpaqueDistribucion, superficieTotalByLote]);

  const rendimientoPorEtapa = useMemo(() => {
    const etapas = new Map();
    const toDateKey = (value) => String(value || "").split("T")[0];
    const normalizeFolio = (value) =>
      String(value || "")
        .trim()
        .toUpperCase();
    const buildBaseKey = (fecha, productorId, loteId) =>
      `${toDateKey(fecha)}-${productorId || ""}-${loteId || ""}`;
    const buildLoteEtapaKey = (loteId, etapaId) =>
      `${loteId || ""}|${etapaId || ""}`;

    const salidasById = new Map();
    const salidasByFolio = new Map();
    salidasCampo.forEach((salida) => {
      const salidaId = salida?.id;
      if (salidaId) salidasById.set(String(salidaId), salida);

      const folioSalida =
        salida?.folioSalida || salida?.folio_salida || salida?.folio || "";
      const keyFolio = normalizeFolio(folioSalida);
      if (keyFolio) salidasByFolio.set(keyFolio, salida);
    });

    const ensureEtapa = ({
      loteId,
      loteNombre,
      etapaId,
      etapaNombre,
      variedadNombre,
      productorNombre,
      superficieObjetivoHa,
    }) => {
      const safeLoteNombre = loteNombre || "Sin lote";
      const safeEtapaNombre = etapaNombre || "Sin etapa";
      const key = `${loteId || normalizeKey(safeLoteNombre)}|${etapaId || normalizeKey(safeEtapaNombre)}`;

      if (!etapas.has(key)) {
        etapas.set(key, {
          key,
          loteId: loteId || null,
          etapaId: etapaId || null,
          loteNombre: safeLoteNombre,
          etapaNombre: safeEtapaNombre,
          variedadNombre: variedadNombre || "Sin variedad",
          productorNombre: productorNombre || "Sin productor",
          avanceHa: 0,
          superficieObjetivoHa: toNum(superficieObjetivoHa),
          cajasEmpaque: 0,
          cierres: 0,
        });
      }

      const current = etapas.get(key);
      current.superficieObjetivoHa = Math.max(
        current.superficieObjetivoHa,
        toNum(superficieObjetivoHa),
      );

      if (variedadNombre && current.variedadNombre === "Sin variedad") {
        current.variedadNombre = variedadNombre;
      }
      if (productorNombre && current.productorNombre === "Sin productor") {
        current.productorNombre = productorNombre;
      }

      return current;
    };

    // 1) Avance/superficie por etapa vienen de cierres.
    const cierresByBaseKey = new Map();
    const etapaMetaByLoteEtapa = new Map();
    cierres.forEach((cierre) => {
      const lote = cierre?.lote || {};
      const etapa = cierre?.etapa || {};
      const productor = cierre?.productor || {};
      const loteId = lote?.id || cierre?.loteId;
      const etapaId = etapa?.id || cierre?.etapaId;
      const current = ensureEtapa({
        loteId,
        loteNombre: getLoteNombre(lote),
        etapaId,
        etapaNombre: etapa?.nombre || "Sin etapa",
        variedadNombre: getVariedadFromCierre(cierre),
        productorNombre: getProductorNombre(cierre?.productor || {}),
        superficieObjetivoHa: etapa?.superficie,
      });

      current.avanceHa += toNum(cierre?.superficieCosechada);
      current.cierres += 1;

      const baseKey = buildBaseKey(
        cierre?.fechaInicio,
        cierre?.productorId || productor?.id,
        loteId,
      );
      if (!cierresByBaseKey.has(baseKey)) cierresByBaseKey.set(baseKey, []);
      cierresByBaseKey.get(baseKey).push({
        loteId,
        loteNombre: getLoteNombre(lote),
        etapaId,
        etapaNombre: etapa?.nombre || "Sin etapa",
        variedadNombre: getVariedadFromCierre(cierre),
        productorNombre: getProductorNombre(productor),
        superficieObjetivoHa: etapa?.superficie,
        superficieCosechada: cierre?.superficieCosechada,
      });

      if (loteId && etapaId) {
        etapaMetaByLoteEtapa.set(buildLoteEtapaKey(loteId, etapaId), {
          etapaNombre: etapa?.nombre || `Etapa ${etapaId}`,
          variedadNombre: getVariedadFromCierre(cierre),
          productorNombre: getProductorNombre(productor),
          superficieObjetivoHa: etapa?.superficie,
        });
      }
    });

    const cajasSinEtapa = [];

    const addCajasFromProceso = (proceso, cajas, variedadNombre, fechaRef) => {
      const qty = toNum(cajas);
      if (qty <= 0) return;

      const recepcion = proceso?.recepcion || {};
      const salidaCampo = recepcion?.salidaCampo || proceso?.salidaCampo || {};
      const salidaCampoId =
        recepcion?.salidaCampoId ||
        recepcion?.salida_campo_id ||
        salidaCampo?.id;
      const salidaById = salidasById.get(String(salidaCampoId || ""));

      const folioSalida =
        salidaCampo?.folioSalida ||
        salidaCampo?.folio_salida ||
        recepcion?.salidaCampo?.folioSalida ||
        recepcion?.salidaCampo?.folio_salida ||
        recepcion?.folioRecepcion ||
        recepcion?.folio_recepcion;
      const salidaByFolio = salidasByFolio.get(normalizeFolio(folioSalida));
      const salidaResolved = salidaById || salidaByFolio || salidaCampo || {};

      const lote = proceso?.lote || {};
      const etapa = proceso?.etapa || {};
      const productor = proceso?.productor || {};
      const folioTrazabilidad = getTrazabilidadFolio(proceso);

      const loteId =
        salidaResolved?.loteId ||
        salidaResolved?.lote_id ||
        salidaResolved?.lote?.id ||
        lote?.id ||
        proceso?.loteId ||
        proceso?.lote_id ||
        recepcion?.loteId ||
        recepcion?.lote_id ||
        salidaCampo?.loteId ||
        salidaCampo?.lote_id ||
        salidaCampo?.lote?.id;
      const etapaId =
        salidaResolved?.etapaId ||
        salidaResolved?.etapa_id ||
        salidaResolved?.etapa?.id ||
        etapa?.id ||
        proceso?.etapaId ||
        proceso?.etapa_id ||
        recepcion?.etapaId ||
        recepcion?.etapa_id ||
        salidaCampo?.etapaId ||
        salidaCampo?.etapa_id ||
        salidaCampo?.etapa?.id ||
        getEtapaIdFromFolio(folioTrazabilidad);
      const etapaMeta = etapaMetaByLoteEtapa.get(
        buildLoteEtapaKey(loteId, etapaId),
      );

      if (etapaId) {
        const current = ensureEtapa({
          loteId,
          loteNombre:
            (lote?.id ? getLoteNombre(lote) : null) ||
            getLoteNombre(salidaResolved?.lote || {}),
          etapaId,
          etapaNombre:
            salidaResolved?.etapa?.nombre ||
            etapa?.nombre ||
            salidaCampo?.etapa?.nombre ||
            etapaMeta?.etapaNombre ||
            `Etapa ${etapaId}`,
          variedadNombre:
            salidaResolved?.variedad?.nombre ||
            variedadNombre ||
            etapaMeta?.variedadNombre ||
            "Sin variedad",
          productorNombre:
            getProductorNombre(salidaResolved?.productor || {}) ||
            getProductorNombre(productor) ||
            etapaMeta?.productorNombre ||
            "Sin productor",
          superficieObjetivoHa:
            etapa?.superficie || etapaMeta?.superficieObjetivoHa,
        });
        current.cajasEmpaque += qty;
        return;
      }

      cajasSinEtapa.push({
        qty,
        baseKey: buildBaseKey(
          fechaRef,
          proceso?.productorId || proceso?.productor_id || productor?.id,
          loteId,
        ),
        loteId,
        loteNombre: getLoteNombre(lote),
        productorNombre: getProductorNombre(productor),
        variedadNombre: variedadNombre || "Sin variedad",
      });
    };

    // 2) Cajas por etapa se basan en produccion.detalles para soportar pallets mixtos.
    produccionesEmpaque.forEach((produccion) => {
      const detalles = Array.isArray(produccion?.detalles)
        ? produccion.detalles
        : [];

      if (detalles.length > 0) {
        let cajasDetalle = 0;
        detalles.forEach((detalle) => {
          const cajas = toNum(detalle?.totalCajas ?? detalle?.total_cajas);
          cajasDetalle += cajas;
          addCajasFromProceso(
            detalle?.proceso || {},
            cajas,
            getVariedadFromDetalle(detalle),
            detalle?.fechaProduccion || produccion?.fechaProduccion,
          );
        });

        // Si existe remanente no detallado, asignarlo a la etapa base del proceso padre.
        const totalProduccion = toNum(
          produccion?.totalCajas ?? produccion?.total_cajas,
        );
        const remanente = Math.max(totalProduccion - cajasDetalle, 0);
        if (remanente > 0) {
          addCajasFromProceso(
            produccion?.proceso || {},
            remanente,
            getVariedadFromProduccion(produccion),
            produccion?.fechaProduccion,
          );
        }
        return;
      }

      addCajasFromProceso(
        produccion?.proceso || {},
        produccion?.totalCajas ?? produccion?.total_cajas,
        getVariedadFromProduccion(produccion),
        produccion?.fechaProduccion,
      );
    });

    // 3) Fallback: cuando detalle no trae etapa, distribuir en etapas reales
    // del cierre para ese mismo dia/lote/productor.
    cajasSinEtapa.forEach((item) => {
      const cierresGrupo = cierresByBaseKey.get(item.baseKey) || [];
      if (cierresGrupo.length === 0) {
        const current = ensureEtapa({
          loteId: item.loteId,
          loteNombre: item.loteNombre,
          etapaId: null,
          etapaNombre: "Sin etapa",
          variedadNombre: item.variedadNombre,
          productorNombre: item.productorNombre,
          superficieObjetivoHa: 0,
        });
        current.cajasEmpaque += item.qty;
        return;
      }

      const totalAvance = cierresGrupo.reduce(
        (sum, c) => sum + toNum(c.superficieCosechada),
        0,
      );

      if (totalAvance > 0) {
        cierresGrupo.forEach((cierreRef) => {
          const current = ensureEtapa({
            loteId: cierreRef.loteId,
            loteNombre: cierreRef.loteNombre,
            etapaId: cierreRef.etapaId,
            etapaNombre: cierreRef.etapaNombre,
            variedadNombre: cierreRef.variedadNombre,
            productorNombre: cierreRef.productorNombre,
            superficieObjetivoHa: cierreRef.superficieObjetivoHa,
          });
          current.cajasEmpaque +=
            item.qty * (toNum(cierreRef.superficieCosechada) / totalAvance);
        });
      } else {
        const split = item.qty / Math.max(cierresGrupo.length, 1);
        cierresGrupo.forEach((cierreRef) => {
          const current = ensureEtapa({
            loteId: cierreRef.loteId,
            loteNombre: cierreRef.loteNombre,
            etapaId: cierreRef.etapaId,
            etapaNombre: cierreRef.etapaNombre,
            variedadNombre: cierreRef.variedadNombre,
            productorNombre: cierreRef.productorNombre,
            superficieObjetivoHa: cierreRef.superficieObjetivoHa,
          });
          current.cajasEmpaque += split;
        });
      }
    });

    return [...etapas.values()]
      .map((item) => ({
        ...item,
        cajasPorHa: item.avanceHa > 0 ? item.cajasEmpaque / item.avanceHa : 0,
        avancePct:
          item.superficieObjetivoHa > 0
            ? Math.min((item.avanceHa / item.superficieObjetivoHa) * 100, 100)
            : 0,
      }))
      .filter(
        (item) =>
          toNum(item.superficieObjetivoHa) > 0 && toNum(item.avanceHa) > 0,
      )
      .sort((a, b) => b.cajasPorHa - a.cajasPorHa);
  }, [cierres, produccionesEmpaque, salidasCampo]);

  const rendimientoTarjetas = useMemo(() => {
    const tarjetas = new Map();

    const getCardKey = ({
      loteId,
      loteNombre,
      productorNombre,
      variedadNombre,
    }) => {
      const lotePart = loteId
        ? `id:${loteId}`
        : `nombre:${normalizeKey(loteNombre || "Sin lote")}`;
      const productorPart = normalizeKey(productorNombre || "Sin productor");
      const variedadPart = normalizeKey(variedadNombre || "Sin variedad");
      return `${lotePart}|${productorPart}|${variedadPart}`;
    };

    const ensureCard = ({
      loteId,
      loteNombre,
      productorNombre,
      variedadNombre,
    }) => {
      const key = getCardKey({
        loteId,
        loteNombre,
        productorNombre,
        variedadNombre,
      });
      if (!tarjetas.has(key)) {
        tarjetas.set(key, {
          key,
          loteId: loteId || null,
          loteNombre: loteNombre || "Sin lote",
          productorNombre: productorNombre || "Sin productor",
          variedadNombre: variedadNombre || "Sin variedad",
          superficieHa: 0,
          avanceHa: 0,
          superficieObjetivoHa: 0,
          cajasTotales: 0,
          cajasExportacion: 0,
          cajasNacionales: 0,
          pesoKg: 0,
          ultimaActualizacion: null,
          _etapas: new Set(),
        });
      }
      return tarjetas.get(key);
    };

    const updateDate = (card, value) => {
      if (!value) return;
      const dateValue = String(value).split("T")[0];
      if (!card.ultimaActualizacion || dateValue > card.ultimaActualizacion) {
        card.ultimaActualizacion = dateValue;
      }
    };

    cierres.forEach((cierre) => {
      const loteId = cierre?.lote?.id || cierre?.loteId || null;
      const loteNombre = getLoteNombre(cierre?.lote || {});
      const productorNombre = getProductorNombre(cierre?.productor || {});
      const variedadNombre = getVariedadFromCierre(cierre);

      const card = ensureCard({
        loteId,
        loteNombre,
        productorNombre,
        variedadNombre,
      });

      const superficieCosechada = toNum(cierre?.superficieCosechada);
      card.avanceHa += superficieCosechada;
      card.pesoKg += toNum(cierre?.totalPesoKg);

      const etapaId = cierre?.etapa?.id || cierre?.etapaId;
      if (etapaId && !card._etapas.has(etapaId)) {
        card._etapas.add(etapaId);
        card.superficieObjetivoHa += toNum(cierre?.etapa?.superficie);
      }

      updateDate(card, cierre?.fechaInicio || cierre?.fechaCierre);
    });

    produccionesEmpaque.forEach((produccion) => {
      const detalles = Array.isArray(produccion?.detalles)
        ? produccion.detalles
        : [];

      if (detalles.length > 0) {
        detalles.forEach((detalle) => {
          const cajas = toInt(detalle?.totalCajas ?? detalle?.total_cajas);
          if (cajas <= 0) return;

          const proceso = detalle?.proceso || {};
          const lote = proceso?.lote || {};
          const productor = proceso?.productor || {};

          const card = ensureCard({
            loteId: lote?.id || null,
            loteNombre: getLoteNombre(lote),
            productorNombre: getProductorNombre(productor),
            variedadNombre: getVariedadFromDetalle(detalle),
          });

          card.cajasTotales += cajas;

          const type = classifyProductionType(
            detalle?.categoria,
            detalle?.clasificacion,
          );
          if (type === "exportacion") {
            card.cajasExportacion += cajas;
          } else if (type === "nacional") {
            card.cajasNacionales += cajas;
          }

          updateDate(
            card,
            detalle?.fechaProduccion || produccion?.fechaProduccion,
          );
        });
        return;
      }

      const cajas = toInt(produccion?.totalCajas ?? produccion?.total_cajas);
      if (cajas <= 0) return;

      const proceso = produccion?.proceso || {};
      const lote = proceso?.lote || {};
      const productor = proceso?.productor || {};

      const card = ensureCard({
        loteId: lote?.id || null,
        loteNombre: getLoteNombre(lote),
        productorNombre: getProductorNombre(productor),
        variedadNombre: getVariedadFromProduccion(produccion),
      });

      card.cajasTotales += cajas;

      const type = classifyProductionType(
        produccion?.categoria,
        produccion?.clasificacion,
      );
      if (type === "exportacion") {
        card.cajasExportacion += cajas;
      } else if (type === "nacional") {
        card.cajasNacionales += cajas;
      }

      updateDate(card, produccion?.fechaProduccion);
    });

    return [...tarjetas.values()]
      .map((item) => {
        const cajasNacionales =
          item.cajasNacionales === 0 &&
          item.cajasExportacion === 0 &&
          item.cajasTotales > 0
            ? item.cajasTotales
            : item.cajasNacionales;

        const avancePct =
          item.superficieObjetivoHa > 0
            ? (item.avanceHa / item.superficieObjetivoHa) * 100
            : 0;

        return {
          ...item,
          cajasNacionales,
          superficieObjetivoHa:
            superficieTotalByLote.get(
              item.loteId
                ? `id:${item.loteId}`
                : `nombre:${String(item.loteNombre).toLowerCase()}`,
            ) || item.superficieObjetivoHa,
          cajasPorHa: item.avanceHa > 0 ? item.cajasTotales / item.avanceHa : 0,
          superficieHa:
            superficieTotalByLote.get(
              item.loteId
                ? `id:${item.loteId}`
                : `nombre:${String(item.loteNombre).toLowerCase()}`,
            ) || item.superficieObjetivoHa,
          avancePct,
        };
      })
      .sort((a, b) => b.cajasPorHa - a.cajasPorHa);
  }, [cierres, produccionesEmpaque, superficieTotalByLote]);

  // Lotes pendientes: tienen etapas con fecha_cosecha_estimada pero sin cierres aún.
  const pendientesLotes = useMemo(() => {
    const loteIdsActivos = new Set(
      rendimientoTarjetas
        .map((t) => (t.loteId ? String(t.loteId) : null))
        .filter(Boolean),
    );

    const byLote = new Map();

    etapasPlan.forEach((etapa) => {
      const lote = etapa?.lote || {};
      const loteId = lote?.id || etapa?.loteId || etapa?.lote_id;
      if (!loteId || loteIdsActivos.has(String(loteId))) return;

      const key = String(loteId);
      if (!byLote.has(key)) {
        const productor = lote?.productor || {};
        byLote.set(key, {
          key,
          loteId,
          loteNombre: getLoteNombre(lote),
          productorNombre: getProductorNombre(productor) || "Sin productor",
          variedadNombre:
            etapa?.variedad?.nombre ||
            etapa?.tipoVariedad?.nombre ||
            "Sin variedad",
          superficieObjetivoHa: 0,
          avanceHa: 0,
          avancePct: 0,
          cajasTotales: 0,
          cajasExportacion: 0,
          cajasNacionales: 0,
          cajasPorHa: 0,
          pesoKg: 0,
          ultimaActualizacion: null,
          _fechas: [],
        });
      }

      const current = byLote.get(key);
      current.superficieObjetivoHa += toNum(etapa?.superficie);

      const fEstimada =
        etapa?.fechaCosechaEstimada ||
        etapa?.fecha_cosecha_estimada ||
        etapa?.fechaCosechaProyectada ||
        etapa?.fecha_cosecha_proyectada;
      if (fEstimada) current._fechas.push(String(fEstimada));
    });

    return [...byLote.values()]
      .map((item) => ({
        ...item,
        ultimaActualizacion:
          item._fechas.length > 0 ? item._fechas.sort().at(-1) : null,
      }))
      .sort((a, b) =>
        String(a.ultimaActualizacion || "z").localeCompare(
          String(b.ultimaActualizacion || "z"),
        ),
      );
  }, [etapasPlan, rendimientoTarjetas]);

  return {
    resumen,
    cierres,
    ventas,
    produccionesEmpaque,
    loading,
    error,
    metrics,
    rendimientoPorProductor,
    rendimientoPorLote,
    rendimientoPorEtapa,
    rendimientoTarjetas,
    pendientesLotes,
    refresh: fetchDashboard,
  };
};

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/cosecha";
const EMPAQUE_PRODUCCION_API =
  "/splendidfarms/operacion-agricola/empaque/produccion";
const ETAPAS_API = "/splendidfarms/operacion-agricola/agricola/etapas";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "dashboard",
};

const empaqueHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "produccion",
};

const etapasHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "etapas",
};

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

const classifyProductionType = (categoria, clasificacion) => {
  const source = `${categoria || ""} ${clasificacion || ""}`.toLowerCase();
  if (source.includes("export")) return "exportacion";
  if (source.includes("nacional")) return "nacional";
  return "otro";
};

export const useDashboardCosecha = (temporadaId) => {
  const [resumen, setResumen] = useState(null);
  const [cierres, setCierres] = useState([]);
  const [etapasPlan, setEtapasPlan] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [produccionesEmpaque, setProduccionesEmpaque] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    if (!temporadaId) {
      setResumen(null);
      setCierres([]);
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
        ventasResp,
        produccionEmpaqueResp,
        etapasResp,
      ] = await Promise.all([
        fetchAPI(`${API_BASE}/cierres/resumen?${query}`, {
          headers: contextHeaders,
        }),
        fetchAPI(`${API_BASE}/cierres?${queryWithPagination}`, {
          headers: contextHeaders,
        }),
        fetchAPI(`${API_BASE}/ventas?${queryWithPagination}`, {
          headers: contextHeaders,
        }),
        fetchAPI(`${EMPAQUE_PRODUCCION_API}?${queryWithPagination}`, {
          headers: empaqueHeaders,
        }),
        fetchAPI(`${ETAPAS_API}?${queryWithPagination}`, {
          headers: etapasHeaders,
        }),
      ]);

      setResumen(resumenResp?.data || null);
      setCierres(toCollection(cierresResp?.data));
      setVentas(toCollection(ventasResp?.data));
      setProduccionesEmpaque(toCollection(produccionEmpaqueResp?.data));
      setEtapasPlan(toCollection(etapasResp?.data));
    } catch (err) {
      console.error("Error cargando dashboard de cosecha:", err);
      setError(err?.message || "No fue posible cargar el dashboard de cosecha");
      setResumen(null);
      setCierres([]);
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
          salidas: 0,
          pesoKg: 0,
          cierres: 0,
          _etapas: new Set(),
        });
      }

      const current = lotes.get(key);
      current.superficie += toNum(cierre.superficieCosechada);
      current.salidas += toInt(cierre.totalSalidas);
      current.pesoKg += toNum(cierre.totalPesoKg);
      current.cierres += 1;

      const etapaId = cierre?.etapa?.id || cierre?.etapaId;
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
        avanceHa: item.superficie,
        cajasPorHa:
          item.superficie > 0 ? item.cajasEmpaque / item.superficie : 0,
      }))
      .sort((a, b) => b.cajasPorHa - a.cajasPorHa);
  }, [cierres, cajasEmpaqueDistribucion, superficieTotalByLote]);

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
    rendimientoTarjetas,
    refresh: fetchDashboard,
  };
};

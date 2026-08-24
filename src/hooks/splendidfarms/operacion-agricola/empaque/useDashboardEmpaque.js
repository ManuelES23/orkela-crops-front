import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { getProductionVisibleWeight } from "../../../../utils/empaqueProductionWeight";

const getBase = () => `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "dashboard",
});

const toIsoDay = (val) => (val ? String(val).split("T")[0] : "");

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const toNum = (v) => parseFloat(v || 0) || 0;
const toInt = (v) => parseInt(v || 0) || 0;

const hasHydrotermicEnabled = (empaque) =>
  empaque?.usaHidrotermico === true ||
  empaque?.usa_hidrotermico === true ||
  empaque?.usaHidrotermico === 1 ||
  empaque?.usa_hidrotermico === 1 ||
  empaque?.usaHidrotermico === "1" ||
  empaque?.usa_hidrotermico === "1";

const isLavadoAccessError = (err) => {
  const message = String(err?.message || "").toLowerCase();
  return (
    message.includes("modulo lavado requiere entity_id") ||
    message.includes("módulo lavado requiere entity_id") ||
    message.includes("hidrot") ||
    message.includes("acceso denegado")
  );
};

/**
 * Hook para el dashboard de Empaque.
 *
 * - kpiData: datos del endpoint dedicado /dashboard/kpis (agregados en servidor).
 *   Usar para el panel ejecutivo.
 * - metrics / raw: cálculos en frontend desde los endpoints por módulo.
 *   Usar para las vistas de submódulo.
 */
export const useDashboardEmpaque = (
  temporadaId,
  entityId,
  empaque = null,
  kpiFilters = {},
) => {
  // ── Estado KPIs del servidor ─────────────────────────────────────────
  const [kpiData, setKpiData] = useState(null);
  const [kpiLoading, setKpiLoading] = useState(false);
  const [kpiError, setKpiError] = useState(null);

  // ── Estado raw (por módulo) ──────────────────────────────────────────
  const [data, setData] = useState({
    recepciones: [],
    procesos: [],
    producciones: [],
    embarques: [],
    rezagas: [],
    ventasRezaga: [],
    calidad: [],
    lavadoPipeline: {},
    lavadoPendientes: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── fetchKpis: llama al endpoint dedicado ────────────────────────────
  const fetchKpis = useCallback(async () => {
    if (!temporadaId) return;
    setKpiLoading(true);
    setKpiError(null);
    try {
      const params = new URLSearchParams({ temporada_id: String(temporadaId) });
      if (entityId) params.append("entity_id", String(entityId));
      if (kpiFilters.from) params.append("from", kpiFilters.from);
      if (kpiFilters.to) params.append("to", kpiFilters.to);

      const res = await fetchAPI(
        `${getBase()}/dashboard/kpis?${params.toString()}`,
        { headers: contextHeaders() },
      );
      setKpiData(res?.data ?? null);
    } catch (err) {
      console.error("Error cargando KPIs de empaque:", err);
      setKpiError(err?.message || "Error al cargar KPIs");
    } finally {
      setKpiLoading(false);
    }
  }, [temporadaId, entityId, kpiFilters.from, kpiFilters.to]);

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ temporada_id: String(temporadaId) });
      if (entityId) params.append("entity_id", String(entityId));
      const q = params.toString();
      const canQueryLavado =
        Boolean(entityId) && hasHydrotermicEnabled(empaque);

      const list = async (path) => {
        const r = await fetchAPI(`${path}?${q}`, { headers: contextHeaders() });
        return r?.data || [];
      };

      const [
        recepciones,
        procesos,
        producciones,
        embarques,
        rezagas,
        ventasRezaga,
        calidad,
      ] = await Promise.all([
        list(`${getBase()}/recepciones`),
        list(`${getBase()}/proceso`),
        list(`${getBase()}/produccion`),
        list(`${getBase()}/embarques`),
        list(`${getBase()}/rezaga`),
        list(`${getBase()}/salida-rezaga`),
        list(`${getBase()}/calidad`),
      ]);

      let lavadoPipeline = {};
      let lavadoPendientes = [];

      if (canQueryLavado) {
        try {
          const lavadoPipelineRes = await fetchAPI(
            `${getBase()}/lavado/pipeline?${q}`,
            {
              headers: contextHeaders(),
            },
          );
          lavadoPipeline = lavadoPipelineRes?.data || {};
          lavadoPendientes = await list(`${getBase()}/lavado/pendientes`);
        } catch (lavadoErr) {
          if (!isLavadoAccessError(lavadoErr)) {
            throw lavadoErr;
          }
        }
      }

      setData({
        recepciones,
        procesos,
        producciones,
        embarques,
        rezagas,
        ventasRezaga,
        calidad,
        lavadoPipeline,
        lavadoPendientes,
      });
    } catch (err) {
      console.error("Error cargando dashboard empaque:", err);
      setError(err?.message || "Error al cargar métricas");
    } finally {
      setLoading(false);
    }
  }, [temporadaId, entityId, empaque]);

  useEffect(() => {
    fetchKpis();
  }, [fetchKpis]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const metrics = useMemo(() => {
    const hoy = todayISO();
    const isHoy = (val) => toIsoDay(val) === hoy;

    const recHoy = data.recepciones.filter((r) =>
      isHoy(r.fechaRecepcion || r.fecha || r.createdAt),
    );
    const prodHoy = data.producciones.filter((p) =>
      isHoy(p.fechaProduccion || p.fecha || p.createdAt),
    );
    // Para embarques, priorizar fecha operativa; createdAt puede desfasar el reporte diario.
    const embHoy = data.embarques.filter((e) =>
      isHoy(e.fechaEmbarque || e.fecha),
    );
    const rezHoy = data.rezagas.filter((r) => isHoy(r.fecha || r.createdAt));
    const venRezHoy = data.ventasRezaga.filter((v) =>
      isHoy(v.fechaVenta || v.fecha || v.createdAt),
    );
    const calHoy = data.calidad.filter((c) =>
      isHoy(c.fechaEvaluacion || c.fecha || c.createdAt),
    );

    // Recepciones
    const recepciones = {
      hoy: {
        count: recHoy.length,
        pesoKg: recHoy.reduce((a, r) => a + toNum(r.pesoRecibidoKg), 0),
        cantidad: recHoy.reduce((a, r) => a + toInt(r.cantidadRecibida), 0),
        productores: new Set(recHoy.map((r) => r.productor?.id).filter(Boolean))
          .size,
      },
      temporada: {
        count: data.recepciones.length,
        pesoKg: data.recepciones.reduce(
          (a, r) => a + toNum(r.pesoRecibidoKg),
          0,
        ),
        cantidad: data.recepciones.reduce(
          (a, r) => a + toInt(r.cantidadRecibida),
          0,
        ),
        productores: new Set(
          data.recepciones.map((r) => r.productor?.id).filter(Boolean),
        ).size,
      },
    };

    // Proceso por status
    const procesoPorStatus = data.procesos.reduce((acc, p) => {
      const s = p.status || "sin_status";
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});

    // Lavado pipeline
    const lp = data.lavadoPipeline || {};
    const lavado = {
      lavando: Array.isArray(lp.lavando) ? lp.lavando.length : 0,
      lavado: Array.isArray(lp.lavado) ? lp.lavado.length : 0,
      hidrotermico: Array.isArray(lp.hidrotermico) ? lp.hidrotermico.length : 0,
      enfriando: Array.isArray(lp.enfriando) ? lp.enfriando.length : 0,
      listoProduccion: Array.isArray(lp.listoProduccion)
        ? lp.listoProduccion.length
        : 0,
      pendientes: data.lavadoPendientes.length,
    };

    // Producción
    const produccion = {
      hoy: {
        pallets: prodHoy.length,
        cajas: prodHoy.reduce((a, p) => a + toInt(p.totalCajas), 0),
        pesoKg: prodHoy.reduce((a, p) => a + getProductionVisibleWeight(p), 0),
      },
      temporada: {
        pallets: data.producciones.length,
        cajas: data.producciones.reduce((a, p) => a + toInt(p.totalCajas), 0),
        pesoKg: data.producciones.reduce(
          (a, p) => a + getProductionVisibleWeight(p),
          0,
        ),
      },
      enCuartoFrio: data.producciones.filter(
        (p) => p.enCuartoFrio === true || p.en_cuarto_frio === true,
      ).length,
    };

    // Embarques
    const embarques = {
      hoy: {
        count: embHoy.length,
        pallets: embHoy.reduce((a, e) => a + toInt(e.totalPallets), 0),
        cajas: embHoy.reduce((a, e) => a + toInt(e.totalCajas), 0),
        manifiestos: embHoy.filter((e) => e.manifiesto).length,
      },
      temporada: {
        count: data.embarques.length,
        pallets: data.embarques.reduce((a, e) => a + toInt(e.totalPallets), 0),
        cajas: data.embarques.reduce((a, e) => a + toInt(e.totalCajas), 0),
        manifiestos: data.embarques.filter((e) => e.manifiesto).length,
      },
    };

    // Rezaga
    const totalRezagaKg = data.rezagas.reduce(
      (a, r) => a + toNum(r.cantidadKg),
      0,
    );
    const totalVentaRezagaKg = data.ventasRezaga.reduce(
      (a, v) => a + toNum(v.totalPesoKg),
      0,
    );
    const totalVentaRezagaMonto = data.ventasRezaga.reduce(
      (a, v) => a + toNum(v.montoTotal),
      0,
    );
    const rezaga = {
      generadaTotalKg: totalRezagaKg,
      vendidaTotalKg: totalVentaRezagaKg,
      enAlmacenKg: Math.max(totalRezagaKg - totalVentaRezagaKg, 0),
      ventaTotalMonto: totalVentaRezagaMonto,
      hoy: {
        generadaKg: rezHoy.reduce((a, r) => a + toNum(r.cantidadKg), 0),
        vendidaKg: venRezHoy.reduce((a, v) => a + toNum(v.totalPesoKg), 0),
        montoVenta: venRezHoy.reduce((a, v) => a + toNum(v.montoTotal), 0),
      },
    };

    // Calidad
    const calidadConCumple = data.calidad.filter(
      (c) => c.porcentajeCumple !== null && c.porcentajeCumple !== undefined,
    );
    const promedioCumple = calidadConCumple.length
      ? calidadConCumple.reduce((a, c) => a + toNum(c.porcentajeCumple), 0) /
        calidadConCumple.length
      : null;
    const calidad = {
      muestreosTemporada: data.calidad.length,
      muestreosHoy: calHoy.length,
      muestrasTomadas: data.calidad.reduce(
        (a, c) => a + ((c.muestras || []).length || 0),
        0,
      ),
      promedioCumple,
    };

    return {
      recepciones,
      procesoPorStatus,
      lavado,
      produccion,
      embarques,
      rezaga,
      calidad,
    };
  }, [data]);

  const refreshAll = useCallback(() => {
    fetchKpis();
    fetchAll();
  }, [fetchKpis, fetchAll]);

  return {
    // KPIs del servidor (para dashboard ejecutivo)
    kpiData,
    kpiLoading,
    kpiError,
    refreshKpis: fetchKpis,

    // Datos raw y métricas frontend (para submódulos)
    metrics,
    raw: data,
    loading,
    error,
    refresh: refreshAll,
  };
};

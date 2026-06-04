import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Route,
  Search,
  ArrowRightLeft,
  Droplets,
  Thermometer,
  Snowflake,
  CheckCircle2,
  Package,
  Truck,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { Card, LoadingScreen } from "../../../../../components/sistema";
import { useAlert } from "../../../../../contexts/AlertContext";
import { useEmpaqueOA } from "../../../../../contexts/EmpaqueOAContext";
import { useTemporadaOA } from "../../../../../contexts/TemporadaOAContext";
import { useCrudPermissions } from "../../../../../hooks/workspace/useCrudPermissions";
import { useRecorridoFoliosEmpaque } from "../../../../../hooks/splendidfarms/operacion-agricola/empaque";
import { getProductionVisibleWeight } from "../../../../../utils/empaqueProductionWeight";

const getDateKey = (dateValue) => {
  if (!dateValue) return null;

  if (typeof dateValue === "string") {
    const match = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const [, year, month, day] = match;
      return `${year}-${month}-${day}`;
    }
  }

  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (dateValue) => {
  if (!dateValue) return "-";

  const dateKey = getDateKey(dateValue);
  if (dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("es-MX");
  }

  return String(dateValue);
};

const formatNum = (value, decimals = 0) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return "-";
  return num.toLocaleString("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const statusLabel = (status) => {
  const map = {
    en_piso: "En piso",
    lavando: "Lavando",
    lavado: "Lavado",
    hidrotermico: "Hidrotérmico",
    enfriando: "Enfriando",
    listo_produccion: "Listo producción",
    en_proceso: "En proceso",
    procesado: "Procesado",
  };
  return map[status] || status || "-";
};

const toFinite = (value) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const isRezagaProduccion = (row) => {
  const tipo = String(row?.tipoRezaga ?? row?.tipo_rezaga ?? "")
    .toLowerCase()
    .trim();
  return tipo === "produccion";
};

const isRezagaLavado = (row) => {
  const tipo = String(row?.tipoRezaga ?? row?.tipo_rezaga ?? "")
    .toLowerCase()
    .trim();
  return tipo === "lavado";
};

const getCantidadRecibidaBase = (row) =>
  toFinite(
    row?.recepcion?.cantidadRecibida ?? row?.recepcion?.cantidad_recibida,
  );

const getPesoBasculaBase = (row) => {
  const bascula = toFinite(
    row?.recepcion?.pesoBascula ?? row?.recepcion?.peso_bascula,
  );
  if (bascula > 0) return bascula;
  return toFinite(
    row?.recepcion?.pesoRecibidoKg ?? row?.recepcion?.peso_recibido_kg,
  );
};

const getPesoBasculaProporcional = (row, cantidad) => {
  const pesoBase = getPesoBasculaBase(row);
  const cantidadBase = getCantidadRecibidaBase(row);
  const cantidadRef = toFinite(cantidad);

  if (pesoBase <= 0 || cantidadBase <= 0 || cantidadRef <= 0) return 0;

  return Math.min((cantidadRef / cantidadBase) * pesoBase, pesoBase);
};

const getPesoProcesoCapturadoKg = (row) =>
  toFinite(row?.pesoEntradaKg ?? row?.peso_entrada_kg);

const getPesoRecepcionRealKg = (recepcion) => {
  const bascula = toFinite(recepcion?.pesoBascula ?? recepcion?.peso_bascula);
  if (bascula > 0) return bascula;
  return toFinite(recepcion?.pesoRecibidoKg ?? recepcion?.peso_recibido_kg);
};

const pasoAHidrotermico = (row) => {
  const status = String(row?.status || "")
    .toLowerCase()
    .trim();
  return (
    !!(row?.fechaHidrotermico ?? row?.fecha_hidrotermico) ||
    [
      "hidrotermico",
      "enfriando",
      "listo_produccion",
      "en_proceso",
      "procesado",
    ].includes(status)
  );
};

const pasoAListoProduccion = (row) => {
  const status = String(row?.status || "")
    .toLowerCase()
    .trim();
  return (
    !!(row?.fechaListoProduccion ?? row?.fecha_listo_produccion) ||
    ["listo_produccion", "en_proceso", "procesado"].includes(status)
  );
};

const getProduccionAtribuidaKg = (row, procesoIdsSet) => {
  const detalles = Array.isArray(row?.detalles) ? row.detalles : [];
  const pesoPallet = toFinite(row?.pesoNetoKg ?? row?.peso_neto_kg);

  if (detalles.length === 0) {
    const procesoId = Number(
      row?.proceso?.id ?? row?.procesoId ?? row?.proceso_id ?? 0,
    );
    return procesoIdsSet.has(procesoId) ? pesoPallet : 0;
  }

  const pesoDetallesCoincidentes = detalles.reduce((acc, detalle) => {
    const procesoId = Number(
      detalle?.proceso?.id ?? detalle?.procesoId ?? detalle?.proceso_id ?? 0,
    );

    if (!procesoIdsSet.has(procesoId)) return acc;

    return acc + toFinite(detalle?.pesoNetoKg ?? detalle?.peso_neto_kg);
  }, 0);

  const pesoDetallesTotal = detalles.reduce(
    (acc, detalle) =>
      acc + toFinite(detalle?.pesoNetoKg ?? detalle?.peso_neto_kg),
    0,
  );

  const procesoPrincipalId = Number(
    row?.proceso?.id ?? row?.procesoId ?? row?.proceso_id ?? 0,
  );
  const basePerteneceAlFolio = procesoIdsSet.has(procesoPrincipalId);
  const pesoBase = Math.max(pesoPallet - pesoDetallesTotal, 0);

  return pesoDetallesCoincidentes + (basePerteneceAlFolio ? pesoBase : 0);
};

const getProduccionesAtribuidas = (producciones, procesoIdsSet) => {
  const rows = [];

  producciones.forEach((row) => {
    const detalles = Array.isArray(row?.detalles) ? row.detalles : [];
    const procesoPrincipalId = Number(
      row?.proceso?.id ?? row?.procesoId ?? row?.proceso_id ?? 0,
    );
    const procesoPrincipalPertenece = procesoIdsSet.has(procesoPrincipalId);

    if (detalles.length === 0) {
      if (procesoPrincipalPertenece) {
        rows.push({
          ...row,
          _rowKey: `produccion-${row.id}`,
          _folioProcesoSource:
            row?.proceso?.folioProceso ?? row?.proceso?.folio_proceso ?? "-",
        });
      }
      return;
    }

    const pesoPallet = toFinite(row?.pesoNetoKg ?? row?.peso_neto_kg);
    const cajasPallet = toFinite(row?.totalCajas ?? row?.total_cajas);
    const pesoDetallesTotal = detalles.reduce(
      (acc, detalle) =>
        acc + toFinite(detalle?.pesoNetoKg ?? detalle?.peso_neto_kg),
      0,
    );
    const cajasDetallesTotal = detalles.reduce(
      (acc, detalle) =>
        acc + toFinite(detalle?.totalCajas ?? detalle?.total_cajas),
      0,
    );

    detalles.forEach((detalle, index) => {
      const procesoId = Number(
        detalle?.proceso?.id ?? detalle?.procesoId ?? detalle?.proceso_id ?? 0,
      );

      if (!procesoIdsSet.has(procesoId)) return;

      rows.push({
        ...row,
        _rowKey: `produccion-${row.id}-detalle-${detalle?.id ?? index}`,
        _palletTotalCajas: cajasPallet,
        _folioProcesoSource:
          detalle?.proceso?.folioProceso ??
          detalle?.proceso?.folio_proceso ??
          "-",
        fechaProduccion:
          detalle?.fechaProduccion ?? detalle?.fecha_produccion ?? null,
        presentacion: detalle?.presentacion ?? row?.presentacion,
        totalCajas: detalle?.totalCajas ?? detalle?.total_cajas ?? 0,
        pesoNetoKg: detalle?.pesoNetoKg ?? detalle?.peso_neto_kg ?? 0,
        _isAttributedDetail: true,
      });
    });

    const pesoBase = Math.max(pesoPallet - pesoDetallesTotal, 0);
    const cajasBase = Math.max(cajasPallet - cajasDetallesTotal, 0);

    if (procesoPrincipalPertenece && (pesoBase > 0 || cajasBase > 0)) {
      rows.push({
        ...row,
        _rowKey: `produccion-${row.id}-base`,
        _palletTotalCajas: cajasPallet,
        _folioProcesoSource:
          row?.proceso?.folioProceso ?? row?.proceso?.folio_proceso ?? "-",
        totalCajas: cajasBase,
        pesoNetoKg: pesoBase,
        _isAttributedBase: true,
      });
    }
  });

  return rows;
};

const getProduccionPesoBasculaVisible = (row) => {
  const pesoBasculaTotal = toFinite(row?.pesoBasculaKg ?? row?.peso_bascula_kg);
  if (pesoBasculaTotal <= 0) return 0;

  const isSplitRecord =
    row?._isAttributedDetail ||
    row?._isAttributedBase ||
    row?._isVirtualDetail ||
    row?._isVirtualBase;

  if (isSplitRecord) {
    const totalCajasPallet = toFinite(
      row?._palletTotalCajas ?? row?.palletTotalCajas,
    );
    const cajasRegistro = toFinite(row?.totalCajas ?? row?.total_cajas);

    if (totalCajasPallet > 0 && cajasRegistro > 0) {
      return (pesoBasculaTotal / totalCajasPallet) * cajasRegistro;
    }

    return 0;
  }

  return pesoBasculaTotal;
};

const getCajasAtribuidasByProceso = (produccion, procesoIdsSet) => {
  const detalles = Array.isArray(produccion?.detalles)
    ? produccion.detalles
    : [];
  const cajasPallet = toFinite(
    produccion?.totalCajas ?? produccion?.total_cajas,
  );

  if (detalles.length === 0) {
    const procesoId = Number(
      produccion?.proceso?.id ??
        produccion?.procesoId ??
        produccion?.proceso_id ??
        0,
    );
    return procesoIdsSet.has(procesoId) ? cajasPallet : 0;
  }

  const cajasDetallesCoincidentes = detalles.reduce((acc, detalle) => {
    const procesoId = Number(
      detalle?.proceso?.id ?? detalle?.procesoId ?? detalle?.proceso_id ?? 0,
    );

    if (!procesoIdsSet.has(procesoId)) return acc;

    return acc + toFinite(detalle?.totalCajas ?? detalle?.total_cajas);
  }, 0);

  const cajasDetallesTotal = detalles.reduce(
    (acc, detalle) =>
      acc + toFinite(detalle?.totalCajas ?? detalle?.total_cajas),
    0,
  );

  const procesoPrincipalId = Number(
    produccion?.proceso?.id ??
      produccion?.procesoId ??
      produccion?.proceso_id ??
      0,
  );
  const basePerteneceAlFolio = procesoIdsSet.has(procesoPrincipalId);
  const cajasBase = Math.max(cajasPallet - cajasDetallesTotal, 0);

  return cajasDetallesCoincidentes + (basePerteneceAlFolio ? cajasBase : 0);
};

const getEmbarquesAtribuidos = (embarques, producciones, procesoIdsSet) => {
  const produccionesById = new Map(
    (Array.isArray(producciones) ? producciones : [])
      .map((row) => {
        const id = Number(row?.id ?? 0);
        return [id, row];
      })
      .filter(([id]) => id > 0),
  );

  return (Array.isArray(embarques) ? embarques : [])
    .map((row) => {
      const produccionId = Number(
        row?.produccion?.id ?? row?.produccionId ?? row?.produccion_id ?? 0,
      );

      if (!produccionId) {
        return {
          ...row,
          cajas: toFinite(row?.cajas),
        };
      }

      const produccion = produccionesById.get(produccionId);
      if (!produccion) {
        return {
          ...row,
          cajas: toFinite(row?.cajas),
        };
      }

      const cajasProduccionTotal = toFinite(
        produccion?.totalCajas ?? produccion?.total_cajas,
      );
      const cajasDetalleEmbarque = toFinite(row?.cajas);
      const cajasAtribuidasProduccion = getCajasAtribuidasByProceso(
        produccion,
        procesoIdsSet,
      );

      let cajasAtribuidas = cajasAtribuidasProduccion;

      // Ajustar proporcionalmente al snapshot del detalle de embarque.
      if (cajasProduccionTotal > 0 && cajasDetalleEmbarque > 0) {
        cajasAtribuidas =
          (cajasAtribuidasProduccion / cajasProduccionTotal) *
          cajasDetalleEmbarque;
      }

      return {
        ...row,
        cajas: Math.max(cajasAtribuidas, 0),
      };
    })
    .filter((row) => toFinite(row?.cajas) > 0);
};

const getEmbarquePesoBasculaVisible = (row) => {
  const pesoBasculaTotal = toFinite(
    row?.pesoBasculaKg ??
      row?.peso_bascula_kg ??
      row?.produccion?.pesoBasculaKg ??
      row?.produccion?.peso_bascula_kg,
  );

  if (pesoBasculaTotal <= 0) return 0;

  const totalCajasPallet = toFinite(
    row?.produccion?.totalCajas ?? row?.produccion?.total_cajas,
  );
  const cajasDetalle = toFinite(row?.cajas);

  if (totalCajasPallet > 0 && cajasDetalle > 0) {
    return (pesoBasculaTotal / totalCajasPallet) * cajasDetalle;
  }

  return pesoBasculaTotal;
};

const getRecorridoKilos = (row) => {
  const kilosEntrada = getPesoBasculaProporcional(row, row?.cantidadEntrada);
  const kilosRezagaLavado = toFinite(
    row?.rezagaLavadoKg ?? row?.rezaga_lavado_kg,
  );
  const kilosBuenosAHidro = pasoAHidrotermico(row)
    ? getPesoProcesoCapturadoKg(row)
    : 0;

  const kilosListoProduccion = pasoAListoProduccion(row)
    ? getPesoProcesoCapturadoKg(row)
    : 0;

  return {
    kilosEntrada,
    kilosRezagaLavado,
    kilosBuenosAHidro,
    kilosListoProduccion,
  };
};

const getCajasProporcionalesPorKilos = (row, kilosObjetivo) => {
  const cajasEntrada = toFinite(row?.cantidadEntrada ?? row?.cantidad_entrada);
  const kilosEntrada = getPesoBasculaProporcional(
    row,
    row?.cantidadEntrada ?? row?.cantidad_entrada,
  );
  const kilosRef = toFinite(kilosObjetivo);

  if (cajasEntrada <= 0 || kilosEntrada <= 0 || kilosRef <= 0) return 0;

  const ratio = Math.min(kilosRef / kilosEntrada, 1);
  return cajasEntrada * ratio;
};

const isProcesoTerminado = (status) => {
  const key = String(status || "")
    .toLowerCase()
    .trim();
  return key === "procesado";
};

const getDateRangeLabel = (values) => {
  const fechas = values
    .map((value) => getDateKey(value))
    .filter(Boolean)
    .sort();

  if (fechas.length === 0) return "-";

  const first = formatDate(fechas[0]);
  const last = formatDate(fechas[fechas.length - 1]);

  if (first === last) return first;
  return `${first} -> ${last}`;
};

const getVariedadDisplay = (data, procesos, producciones, embarques) => {
  const candidates = [
    data?.recepcion?.variedad?.nombre,
    ...(Array.isArray(procesos)
      ? procesos.flatMap((row) => [
          row?.etapa?.variedad?.nombre,
          row?.recepcion?.variedad?.nombre,
        ])
      : []),
    ...(Array.isArray(producciones)
      ? producciones.map((row) => row?.variedad?.nombre)
      : []),
    ...(Array.isArray(embarques) ? embarques.map((row) => row?.variedad) : []),
  ];

  return (
    candidates.map((value) => String(value || "").trim()).find(Boolean) || "-"
  );
};

export default function RecorridoFoliosEmpaqueView() {
  const { temporadaActiva } = useTemporadaOA();
  const { empaqueActivo } = useEmpaqueOA();
  const { canView } = useCrudPermissions({ strict: true });
  const alert = useAlert();

  const temporadaId = temporadaActiva?.id;
  const entityId = empaqueActivo?.id;

  const { loading, data, buscarRecorrido, clear } = useRecorridoFoliosEmpaque(
    temporadaId,
    entityId,
  );

  const [folio, setFolio] = useState("");

  const handleBuscar = async () => {
    const folioLimpio = String(folio || "").trim();
    if (!folioLimpio) {
      alert.error("Captura un folio para buscar su recorrido");
      return;
    }

    try {
      const result = await buscarRecorrido(folioLimpio);
      if (!result) {
        alert.info("No se encontró información para ese folio");
      }
    } catch (err) {
      alert.error(err?.message || "Error al consultar recorrido de folio");
    }
  };

  const procesos = data?.procesos || [];
  const producciones = data?.producciones || [];
  const embarquesRaw = data?.embarques || [];
  const rezagas = data?.rezagas || [];
  const procesoIdsSet = useMemo(
    () => new Set(procesos.map((row) => Number(row?.id || 0)).filter(Boolean)),
    [procesos],
  );
  const produccionesAtribuidas = useMemo(
    () => getProduccionesAtribuidas(producciones, procesoIdsSet),
    [producciones, procesoIdsSet],
  );
  const embarques = useMemo(
    () => getEmbarquesAtribuidos(embarquesRaw, producciones, procesoIdsSet),
    [embarquesRaw, producciones, procesoIdsSet],
  );
  const variedadDisplay = useMemo(
    () => getVariedadDisplay(data, procesos, producciones, embarquesRaw),
    [data, procesos, producciones, embarquesRaw],
  );

  const recorridoGeneral = useMemo(() => {
    const base = procesos.reduce(
      (acc, row) => {
        const tramo = getRecorridoKilos(row);
        acc.entrada += tramo.kilosEntrada;
        acc.rezagaLavado += tramo.kilosRezagaLavado;
        acc.buenosAHidro += tramo.kilosBuenosAHidro;
        acc.listoProduccion += tramo.kilosListoProduccion;
        return acc;
      },
      {
        entrada: 0,
        rezagaLavado: 0,
        buenosAHidro: 0,
        listoProduccion: 0,
      },
    );

    const rezagaLavadoDesdeRezagas = rezagas
      .filter((row) => isRezagaLavado(row))
      .reduce(
        (acc, row) =>
          acc +
          toFinite(
            row?.cantidadHistoricaKg ??
              row?.cantidad_historica_kg ??
              row?.cantidadKg ??
              row?.cantidad_kg,
          ),
        0,
      );

    if (rezagaLavadoDesdeRezagas > 0) {
      base.rezagaLavado = rezagaLavadoDesdeRezagas;
    }

    return base;
  }, [procesos, rezagas]);

  const recorridoPostProduccion = useMemo(() => {
    const kilosProducidos = produccionesAtribuidas.reduce((acc, row) => {
      return acc + getProductionVisibleWeight(row);
    }, 0);

    const kilosRezagaProduccion = rezagas
      .filter((row) => isRezagaProduccion(row))
      .reduce(
        (acc, row) =>
          acc +
          toFinite(
            row?.cantidadHistoricaKg ??
              row?.cantidad_historica_kg ??
              row?.cantidadKg ??
              row?.cantidad_kg,
          ),
        0,
      );

    return {
      kilosProducidos,
      kilosRezagaProduccion,
    };
  }, [produccionesAtribuidas, rezagas]);

  const resumenOperativo = useMemo(() => {
    const kilosRecepcion = getPesoRecepcionRealKg(data?.recepcion);
    const kilosEntradaLavado = recorridoGeneral.entrada;
    const kilosRezagaLavado = recorridoGeneral.rezagaLavado;
    const kilosListoProduccion = recorridoGeneral.listoProduccion;
    const kilosProducidos = recorridoPostProduccion.kilosProducidos;
    const kilosRezagaProduccion = recorridoPostProduccion.kilosRezagaProduccion;
    const kilosPendientesProduccion = Math.max(
      kilosListoProduccion - kilosProducidos - kilosRezagaProduccion,
      0,
    );
    const kilosDiferenciaProduccion =
      kilosListoProduccion - kilosProducidos - kilosRezagaProduccion;
    const kilosRezagaTotal = kilosRezagaLavado + kilosRezagaProduccion;
    const cajasEmbarcadas = embarques.reduce(
      (acc, row) => acc + toFinite(row?.cajas),
      0,
    );
    const cajasProduccionTotal = produccionesAtribuidas.reduce(
      (acc, row) => acc + toFinite(row?.totalCajas ?? row?.total_cajas),
      0,
    );
    const procesosTerminados = procesos.filter((row) =>
      isProcesoTerminado(row?.status),
    ).length;
    const folioCerradoProceso =
      procesos.length > 0 && procesosTerminados === procesos.length;

    return {
      kilosRecepcion,
      kilosEntradaLavado,
      kilosRezagaLavado,
      kilosListoProduccion,
      kilosProducidos,
      kilosRezagaProduccion,
      kilosPendientesProduccion,
      kilosDiferenciaProduccion,
      kilosRezagaTotal,
      cajasProduccionTotal,
      cajasEmbarcadas,
      procesosTerminados,
      folioCerradoProceso,
      procesos: procesos.length,
      producciones: produccionesAtribuidas.length,
      embarques: embarques.length,
      rezagas: rezagas.length,
    };
  }, [
    data?.recepcion,
    embarques,
    procesos.length,
    produccionesAtribuidas.length,
    recorridoGeneral,
    recorridoPostProduccion,
    rezagas.length,
  ]);

  const resumenBalances = useMemo(() => {
    const toleranciaKg = 0.01;
    const diferenciaLavado =
      resumenOperativo.kilosEntradaLavado -
      resumenOperativo.kilosRezagaLavado -
      recorridoGeneral.buenosAHidro;
    const absDiferenciaLavado = Math.abs(diferenciaLavado);
    const diferencia = resumenOperativo.kilosDiferenciaProduccion;
    const absDiferencia = Math.abs(diferencia);

    let estadoLavado = "ok";
    let mensajeLavado = "Todo bien: el balance de lavado está cuadrado.";

    if (absDiferenciaLavado > toleranciaKg) {
      estadoLavado = "warning";
      mensajeLavado = `Hay diferencia en lavado de ${formatNum(
        diferenciaLavado,
        2,
      )} kg.`;
    }

    let tipoProduccion = "ok";
    let mensajeProduccion =
      "Todo bien: el balance de producción está cuadrado.";

    if (absDiferencia > toleranciaKg && diferencia > 0) {
      if (resumenOperativo.folioCerradoProceso) {
        tipoProduccion = "warning";
        mensajeProduccion = `Hay diferencia de ${formatNum(
          diferencia,
          2,
        )} kg en producción; el folio está terminado y puede ser deshidratación/merma o ajuste pendiente.`;
      } else {
        tipoProduccion = "info";
        mensajeProduccion = `Hay diferencia de ${formatNum(
          diferencia,
          2,
        )} kg en producción; puede ser pendiente normal porque el folio sigue en proceso.`;
      }
    }

    if (absDiferencia > toleranciaKg && diferencia < 0) {
      tipoProduccion = "danger";
      mensajeProduccion = `Hay diferencia de ${formatNum(
        diferencia,
        2,
      )} kg en producción; la salida supera lo listo para producción.`;
    }

    return {
      estadoLavado,
      mensajeLavado,
      tipoProduccion,
      mensajeProduccion,
    };
  }, [recorridoGeneral.buenosAHidro, resumenOperativo]);

  const detalleRecorrido = useMemo(() => {
    const tiposProceso = [
      ...new Set(
        procesos
          .map(
            (row) => row?.tipoCarga?.nombre ?? row?.tipo_carga?.nombre ?? null,
          )
          .filter(Boolean),
      ),
    ];

    const tipoRecepcion =
      data?.recepcion?.tipoCarga?.nombre ??
      data?.recepcion?.tipo_carga?.nombre ??
      null;

    const transformacionTipoCarga =
      tipoRecepcion && tiposProceso.length > 0
        ? tiposProceso.some((tipo) => tipo !== tipoRecepcion)
        : false;

    const cajasEntrada = procesos.reduce(
      (acc, row) =>
        acc + toFinite(row?.cantidadEntrada ?? row?.cantidad_entrada),
      0,
    );

    const cajasHidrotermico = procesos.reduce((acc, row) => {
      if (!pasoAHidrotermico(row)) return acc;
      const kilosBuenos = getPesoProcesoCapturadoKg(row);
      return acc + getCajasProporcionalesPorKilos(row, kilosBuenos);
    }, 0);

    const cajasRezagaLavado = procesos.reduce((acc, row) => {
      const kilosRezaga = toFinite(
        row?.rezagaLavadoKg ?? row?.rezaga_lavado_kg,
      );
      return acc + getCajasProporcionalesPorKilos(row, kilosRezaga);
    }, 0);

    const cajasListo = procesos.reduce((acc, row) => {
      if (!pasoAListoProduccion(row)) return acc;
      const cajasDisponibles = toFinite(
        row?.cantidadDisponible ?? row?.cantidad_disponible,
      );
      if (cajasDisponibles > 0) return acc + cajasDisponibles;

      const kilosListo = getPesoProcesoCapturadoKg(row);
      return acc + getCajasProporcionalesPorKilos(row, kilosListo);
    }, 0);

    const cajasProduccion = produccionesAtribuidas.reduce(
      (acc, row) => acc + toFinite(row?.totalCajas ?? row?.total_cajas),
      0,
    );

    const presentacionesProduccion = [
      ...new Set(
        produccionesAtribuidas
          .map((row) => row?.presentacion)
          .filter((value) => String(value || "").trim() !== ""),
      ),
    ];

    return {
      fechas: {
        entradaLavado: getDateRangeLabel(
          procesos.map((row) => row?.fechaLavado ?? row?.fecha_lavado),
        ),
        hidrotermico: getDateRangeLabel(
          procesos.map(
            (row) => row?.fechaHidrotermico ?? row?.fecha_hidrotermico,
          ),
        ),
        listoProduccion: getDateRangeLabel(
          procesos.map(
            (row) => row?.fechaListoProduccion ?? row?.fecha_listo_produccion,
          ),
        ),
        produccion: getDateRangeLabel(
          produccionesAtribuidas.map(
            (row) => row?.fechaProduccion ?? row?.fecha_produccion,
          ),
        ),
        rezagaProduccion: getDateRangeLabel(
          rezagas
            .filter((row) => isRezagaProduccion(row))
            .map((row) => row?.fecha),
        ),
      },
      cajas: {
        entradaLavado: cajasEntrada,
        hidrotermico: cajasHidrotermico,
        rezagaLavado: cajasRezagaLavado,
        listoProduccion: cajasListo,
        produccion: cajasProduccion,
      },
      tipoCarga: {
        recepcion: tipoRecepcion,
        proceso: tiposProceso,
        transformacion: transformacionTipoCarga,
      },
      presentaciones: {
        produccion: presentacionesProduccion,
      },
    };
  }, [data?.recepcion, procesos, produccionesAtribuidas, rezagas]);

  const timelineRecorrido = useMemo(
    () => [
      {
        id: "entrada-lavado",
        titulo: "Kilos entrada",
        kilos: recorridoGeneral.entrada,
        fecha: detalleRecorrido.fechas.entradaLavado,
        cajas: formatNum(detalleRecorrido.cajas.entradaLavado),
        extra: `Tipo carga: ${detalleRecorrido.tipoCarga.recepcion || "-"}`,
        icon: Droplets,
        tone: "border-slate-200 dark:border-slate-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-slate-200",
        badge:
          "bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200",
      },
      {
        id: "hidrotermico",
        titulo: "Buenos a hidrotérmico",
        kilos: recorridoGeneral.buenosAHidro,
        fecha: detalleRecorrido.fechas.hidrotermico,
        cajas: formatNum(detalleRecorrido.cajas.hidrotermico),
        extra: `Tipo carga: ${detalleRecorrido.tipoCarga.proceso.join(", ") || "-"}`,
        icon: Thermometer,
        tone: "border-cyan-200 dark:border-cyan-800 bg-cyan-50/60 dark:bg-cyan-950/20 text-cyan-800 dark:text-cyan-200",
        badge:
          "bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300",
      },
      {
        id: "rezaga-lavado",
        titulo: "Rezaga en lavado",
        kilos: recorridoGeneral.rezagaLavado,
        fecha: detalleRecorrido.fechas.entradaLavado,
        cajas: formatNum(detalleRecorrido.cajas.rezagaLavado),
        extra: `Tipo carga: ${detalleRecorrido.tipoCarga.recepcion || "-"}`,
        icon: Trash2,
        tone: "border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 text-amber-800 dark:text-amber-200",
        badge:
          "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300",
      },
      {
        id: "listo-produccion",
        titulo: "Listo para producción",
        kilos: recorridoGeneral.listoProduccion,
        fecha: detalleRecorrido.fechas.listoProduccion,
        cajas: formatNum(detalleRecorrido.cajas.listoProduccion),
        extra: `Tipo carga: ${detalleRecorrido.tipoCarga.proceso.join(", ") || detalleRecorrido.tipoCarga.recepcion || "-"}`,
        icon: CheckCircle2,
        tone: "border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200",
        badge:
          "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300",
      },
      {
        id: "produccion",
        titulo: "Kilos producidos",
        kilos: recorridoPostProduccion.kilosProducidos,
        fecha: detalleRecorrido.fechas.produccion,
        cajas: formatNum(detalleRecorrido.cajas.produccion),
        extra: `Presentación: ${detalleRecorrido.presentaciones.produccion.join(", ") || "-"}`,
        icon: Package,
        tone: "border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/20 text-indigo-800 dark:text-indigo-200",
        badge:
          "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300",
      },
      {
        id: "rezaga-produccion",
        titulo: "Rezaga de producción",
        kilos: recorridoPostProduccion.kilosRezagaProduccion,
        fecha: detalleRecorrido.fechas.rezagaProduccion,
        cajas: "Segun captura de kg",
        extra: `Tipo carga: ${detalleRecorrido.tipoCarga.proceso.join(", ") || "-"}`,
        icon: Trash2,
        tone: "border-rose-200 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/20 text-rose-800 dark:text-rose-200",
        badge:
          "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300",
      },
    ],
    [detalleRecorrido, recorridoGeneral, recorridoPostProduccion],
  );

  if (!canView) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-10 text-center'>
          <AlertTriangle className='w-10 h-10 mx-auto mb-3 text-amber-500' />
          <p className='text-gray-700 dark:text-gray-300'>
            No tienes permisos para ver este submódulo.
          </p>
        </Card>
      </div>
    );
  }

  if (!temporadaId || !entityId) {
    return (
      <div className='container mx-auto px-4 md:px-6 py-6'>
        <Card className='p-10 text-center'>
          <AlertTriangle className='w-10 h-10 mx-auto mb-3 text-amber-500' />
          <p className='text-gray-700 dark:text-gray-300'>
            Selecciona temporada y planta empacadora para consultar el
            recorrido.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className='container mx-auto px-4 md:px-6 py-6 space-y-6'
    >
      <div className='flex items-center gap-3'>
        <div className='p-3 rounded-xl bg-linear-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25'>
          <Route className='w-7 h-7 text-white' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>
            Recorrido de Folios
          </h1>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            Trazabilidad completa: recepción, lavado, hidrotérmico, producción,
            embarque y rezagas.
          </p>
        </div>
      </div>

      <Card className='p-4'>
        <div className='grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3'>
          <div>
            <label
              htmlFor='folioBuscar'
              className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
            >
              Folio de recepción/proceso
            </label>
            <input
              id='folioBuscar'
              value={folio}
              onChange={(e) => setFolio(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleBuscar();
                }
              }}
              placeholder='Ejemplo: REC-01-0001 o FOLIO-123'
              className='w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500'
            />
          </div>
          <button
            onClick={handleBuscar}
            disabled={loading}
            className='md:self-end px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center gap-2 justify-center'
          >
            <Search className='w-4 h-4' /> Buscar
          </button>
          <button
            onClick={() => {
              setFolio("");
              clear();
            }}
            className='md:self-end px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-medium'
          >
            Limpiar
          </button>
        </div>
      </Card>

      {loading && <LoadingScreen />}

      {!loading && data && (
        <>
          <Card className='p-4 space-y-2'>
            <div className='flex items-center gap-2 text-blue-700 dark:text-blue-300'>
              <ArrowRightLeft className='w-4 h-4' />
              <h2 className='font-semibold'>Datos base del folio</h2>
            </div>
            <div className='rounded-xl border border-blue-100 dark:border-blue-900/40 bg-linear-to-r from-blue-50/70 to-cyan-50/40 dark:from-blue-950/20 dark:to-cyan-950/10 p-3'>
              <p className='text-xs uppercase tracking-wider text-blue-700 dark:text-blue-300'>
                Folio
              </p>
              <p className='text-lg font-bold text-blue-900 dark:text-blue-100'>
                {data?.recepcion?.folioRecepcion || data?.folio || "-"}
              </p>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-sm'>
              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Productor
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {data?.recepcion?.productor
                    ? `${data.recepcion.productor.nombre || ""} ${data.recepcion.productor.apellido || ""}`.trim()
                    : "-"}
                </p>
              </div>

              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Variedad
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {variedadDisplay}
                </p>
              </div>

              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Zona de cultivo
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {data?.recepcion?.zonaCultivo?.nombre ||
                    data?.recepcion?.zona_cultivo?.nombre ||
                    "-"}
                </p>
              </div>

              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Lote agrícola
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {data?.recepcion?.lote?.nombre ||
                    data?.recepcion?.lote?.numeroLote ||
                    data?.recepcion?.lote?.numero_lote ||
                    "-"}
                </p>
                {data?.recepcion?.lote?.nombre &&
                  (data?.recepcion?.lote?.numeroLote ||
                    data?.recepcion?.lote?.numero_lote) && (
                    <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                      {data?.recepcion?.lote?.numeroLote ||
                        data?.recepcion?.lote?.numero_lote}
                    </p>
                  )}
              </div>

              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Fecha recepción
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {formatDate(data?.recepcion?.fechaRecepcion)}
                </p>
              </div>

              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Cantidad recibida
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {formatNum(data?.recepcion?.cantidadRecibida)}{" "}
                  {data?.recepcion?.tipoCarga?.nombre ||
                  data?.recepcion?.tipo_carga?.nombre
                    ? `(${data?.recepcion?.tipoCarga?.nombre || data?.recepcion?.tipo_carga?.nombre})`
                    : ""}
                </p>
              </div>

              <div className='rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 p-3'>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Peso recibido (kg)
                </p>
                <p className='mt-1 font-semibold text-gray-900 dark:text-white'>
                  {formatNum(getPesoRecepcionRealKg(data?.recepcion), 2)}
                </p>
              </div>
            </div>
          </Card>

          <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3'>
            <Card className='p-4 bg-linear-to-br from-slate-50 to-white dark:from-gray-900 dark:to-gray-800 border-slate-200 dark:border-gray-700'>
              <p className='text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400'>
                Recepción real
              </p>
              <p className='mt-1 text-2xl font-bold text-slate-900 dark:text-white'>
                {formatNum(resumenOperativo.kilosRecepcion, 2)} kg
              </p>
              <p className='mt-1 text-xs text-slate-600 dark:text-slate-300'>
                Peso de báscula de recepción del folio.
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-emerald-50 to-white dark:from-emerald-950/20 dark:to-gray-800 border-emerald-200 dark:border-emerald-800'>
              <p className='text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-300'>
                Listo para producción
              </p>
              <p className='mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300'>
                {formatNum(resumenOperativo.kilosListoProduccion, 2)} kg
              </p>
              <p className='mt-1 text-xs text-emerald-800/80 dark:text-emerald-200'>
                Kilos reales liberados por lavado/enfriamiento.
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-indigo-50 to-white dark:from-indigo-950/20 dark:to-gray-800 border-indigo-200 dark:border-indigo-800'>
              <p className='text-xs uppercase tracking-wider text-indigo-700 dark:text-indigo-300'>
                Producción atribuida
              </p>
              <p className='mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-300'>
                {formatNum(resumenOperativo.kilosProducidos, 2)} kg
              </p>
              <p className='mt-1 text-xs text-indigo-800/80 dark:text-indigo-200'>
                Neto identificado en pallets del folio.
              </p>
            </Card>
            <Card className='p-4 bg-linear-to-br from-rose-50 to-white dark:from-rose-950/20 dark:to-gray-800 border-rose-200 dark:border-rose-800'>
              <p className='text-xs uppercase tracking-wider text-rose-700 dark:text-rose-300'>
                Rezaga histórica total
              </p>
              <p className='mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300'>
                {formatNum(resumenOperativo.kilosRezagaTotal, 2)} kg
              </p>
              <p className='mt-1 text-xs text-rose-800/80 dark:text-rose-200'>
                Suma de rezaga de lavado y producción.
              </p>
            </Card>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
            <Card className='p-4 space-y-2'>
              <div className='flex items-center justify-between gap-3'>
                <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                  Balance de lavado
                </p>
                <span className='text-xs text-gray-500 dark:text-gray-400'>
                  trazabilidad real
                </span>
              </div>
              <div className='grid grid-cols-3 gap-3 text-sm'>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Entrada</p>
                  <p className='font-semibold text-gray-900 dark:text-white'>
                    {formatNum(resumenOperativo.kilosEntradaLavado, 2)} kg
                  </p>
                </div>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Rezaga</p>
                  <p className='font-semibold text-amber-700 dark:text-amber-300'>
                    {formatNum(resumenOperativo.kilosRezagaLavado, 2)} kg
                  </p>
                </div>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>
                    A producción
                  </p>
                  <p className='font-semibold text-cyan-700 dark:text-cyan-300'>
                    {formatNum(recorridoGeneral.buenosAHidro, 2)} kg
                  </p>
                </div>
              </div>
              <p
                className={`text-xs ${
                  resumenBalances.estadoLavado === "ok"
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-amber-700 dark:text-amber-300"
                }`}
              >
                {resumenBalances.mensajeLavado}
              </p>
            </Card>

            <Card className='p-4 space-y-2'>
              <div className='flex items-center justify-between gap-3'>
                <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                  Balance de producción
                </p>
                <span className='text-xs text-gray-500 dark:text-gray-400'>
                  folio trazado
                </span>
              </div>
              <div className='grid grid-cols-2 xl:grid-cols-4 gap-3 text-sm'>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Listo</p>
                  <p className='font-semibold text-emerald-700 dark:text-emerald-300'>
                    {formatNum(resumenOperativo.kilosListoProduccion, 2)} kg
                  </p>
                </div>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Producido</p>
                  <p className='font-semibold text-indigo-700 dark:text-indigo-300'>
                    {formatNum(resumenOperativo.kilosProducidos, 2)} kg
                  </p>
                </div>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Rezaga</p>
                  <p className='font-semibold text-rose-700 dark:text-rose-300'>
                    {formatNum(resumenOperativo.kilosRezagaProduccion, 2)} kg
                  </p>
                </div>
                <div>
                  <p className='text-gray-500 dark:text-gray-400'>Pendiente</p>
                  <p className='font-semibold text-orange-700 dark:text-orange-300'>
                    {formatNum(resumenOperativo.kilosPendientesProduccion, 2)}{" "}
                    kg
                  </p>
                </div>
              </div>
              <p
                className={`text-xs ${
                  resumenBalances.tipoProduccion === "danger"
                    ? "text-red-700 dark:text-red-300"
                    : resumenBalances.tipoProduccion === "warning"
                      ? "text-amber-700 dark:text-amber-300"
                      : resumenBalances.tipoProduccion === "info"
                        ? "text-blue-700 dark:text-blue-300"
                        : "text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {resumenBalances.mensajeProduccion}
              </p>
            </Card>
          </div>

          <Card className='p-4 space-y-3'>
            <div className='flex items-center gap-2 text-emerald-700 dark:text-emerald-300'>
              <ArrowRightLeft className='w-4 h-4' />
              <h2 className='font-semibold'>Recorrido de fruta (kg)</h2>
            </div>
            <div className='relative'>
              <div className='hidden xl:block absolute left-8 right-8 top-5 h-px bg-linear-to-r from-slate-200 via-cyan-300 to-rose-300 dark:from-slate-700 dark:via-cyan-700 dark:to-rose-700' />
              <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3 xl:gap-4'>
                {timelineRecorrido.map((item, index) => {
                  const StepIcon = item.icon;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className={`relative rounded-xl border p-3 shadow-sm ${item.tone}`}
                    >
                      <div className='flex items-center justify-between gap-2 mb-2'>
                        <div
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-full ${item.badge}`}
                        >
                          Paso {index + 1}
                        </div>
                        <div className='w-8 h-8 rounded-full bg-white/80 dark:bg-gray-900/70 border border-current/20 flex items-center justify-center'>
                          <StepIcon className='w-4 h-4' />
                        </div>
                      </div>

                      <p className='text-xs font-semibold uppercase tracking-wider opacity-80'>
                        {item.titulo}
                      </p>
                      <p className='text-xl font-bold mt-1'>
                        {formatNum(item.kilos, 2)} kg
                      </p>

                      <div className='mt-2 space-y-1 text-xs'>
                        <p>Fecha: {item.fecha}</p>
                        <p>Cajas: {item.cajas}</p>
                        <p>{item.extra}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card className='overflow-x-auto'>
            <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 text-emerald-700 dark:text-emerald-300'>
              <Package className='w-4 h-4' />
              <h2 className='font-semibold'>Producción</h2>
            </div>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                  <th className='px-3 py-2'>Folio proceso</th>
                  <th className='px-3 py-2'>Folio producción</th>
                  <th className='px-3 py-2'>Pallet</th>
                  <th className='px-3 py-2'>Fecha</th>
                  <th className='px-3 py-2'>Presentación</th>
                  <th className='px-3 py-2 text-right'>Cajas</th>
                  <th className='px-3 py-2 text-right'>Peso báscula (kg)</th>
                  <th className='px-3 py-2 text-right'>Peso neto</th>
                  <th className='px-3 py-2'>Estado</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {produccionesAtribuidas.map((row) => (
                  <tr key={row._rowKey || row.id}>
                    <td className='px-3 py-2 font-mono text-violet-600 dark:text-violet-400'>
                      {row._folioProcesoSource || "-"}
                    </td>
                    <td className='px-3 py-2 font-mono'>
                      {row.folioProduccion || "-"}
                    </td>
                    <td className='px-3 py-2'>{row.numeroPallet || "-"}</td>
                    <td className='px-3 py-2'>
                      {formatDate(row.fechaProduccion)}
                    </td>
                    <td className='px-3 py-2'>{row.presentacion || "-"}</td>
                    <td className='px-3 py-2 text-right'>
                      {formatNum(row.totalCajas)}
                    </td>
                    <td className='px-3 py-2 text-right'>
                      {(() => {
                        const bascula = getProduccionPesoBasculaVisible(row);
                        return bascula > 0 ? formatNum(bascula, 2) : "-";
                      })()}
                    </td>
                    <td className='px-3 py-2 text-right'>
                      {formatNum(row.pesoNetoKg, 2)}
                    </td>
                    <td className='px-3 py-2'>{row.status || "-"}</td>
                  </tr>
                ))}
                {produccionesAtribuidas.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className='px-3 py-4 text-center text-gray-500'
                    >
                      Sin registros de producción.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>

          <Card className='overflow-x-auto'>
            <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 text-blue-700 dark:text-blue-300'>
              <Truck className='w-4 h-4' />
              <h2 className='font-semibold'>Embarques</h2>
            </div>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                  <th className='px-3 py-2'>Folio embarque</th>
                  <th className='px-3 py-2'>Manifiesto</th>
                  <th className='px-3 py-2'>Fecha embarque</th>
                  <th className='px-3 py-2'>Destino</th>
                  <th className='px-3 py-2 text-right'>Cajas</th>
                  <th className='px-3 py-2 text-right'>Peso báscula (kg)</th>
                  <th className='px-3 py-2'>Estado</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {embarques.map((row) => (
                  <tr key={row.id}>
                    <td className='px-3 py-2 font-mono'>
                      {row.embarque?.folioEmbarque || "-"}
                    </td>
                    <td className='px-3 py-2'>
                      {row.embarque?.manifiesto || "-"}
                    </td>
                    <td className='px-3 py-2'>
                      {formatDate(row.embarque?.fechaEmbarque)}
                    </td>
                    <td className='px-3 py-2'>
                      {row.embarque?.destino || "-"}
                    </td>
                    <td className='px-3 py-2 text-right'>
                      {formatNum(row.cajas)}
                    </td>
                    <td className='px-3 py-2 text-right'>
                      {(() => {
                        const bascula = getEmbarquePesoBasculaVisible(row);
                        return bascula > 0 ? formatNum(bascula, 2) : "-";
                      })()}
                    </td>
                    <td className='px-3 py-2'>{row.embarque?.status || "-"}</td>
                  </tr>
                ))}
                {embarques.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className='px-3 py-4 text-center text-gray-500'
                    >
                      Sin registros de embarque.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>

          <Card className='overflow-x-auto'>
            <div className='px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 text-amber-700 dark:text-amber-300'>
              <Trash2 className='w-4 h-4' />
              <h2 className='font-semibold'>Rezagas asociadas</h2>
            </div>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gray-50 dark:bg-gray-700/50 text-left'>
                  <th className='px-3 py-2'>Folio rezaga</th>
                  <th className='px-3 py-2'>Tipo</th>
                  <th className='px-3 py-2'>Fecha</th>
                  <th className='px-3 py-2 text-right'>Kg</th>
                  <th className='px-3 py-2'>Estado</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {rezagas.map((row) => (
                  <tr key={row.id}>
                    <td className='px-3 py-2 font-mono'>{row.folioRezaga}</td>
                    <td className='px-3 py-2'>
                      {row.tipoRezaga || "-"} / {row.subtipoRezaga || "-"}
                    </td>
                    <td className='px-3 py-2'>{formatDate(row.fecha)}</td>
                    <td className='px-3 py-2 text-right'>
                      {formatNum(
                        row.cantidadHistoricaKg ??
                          row.cantidad_historica_kg ??
                          row.cantidadKg,
                        2,
                      )}
                    </td>
                    <td className='px-3 py-2'>{row.status || "-"}</td>
                  </tr>
                ))}
                {rezagas.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className='px-3 py-4 text-center text-gray-500'
                    >
                      Sin rezagas asociadas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </motion.div>
  );
}

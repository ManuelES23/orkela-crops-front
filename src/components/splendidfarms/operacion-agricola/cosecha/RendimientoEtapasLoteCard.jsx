import { useState } from "react";
import { Layers, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "../../../sistema";

/* ─── Formateadores ─────────────────────────────────────────────────────── */
const fmtNum = (value, decimals = 2) =>
  Number(value || 0).toLocaleString("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const fmtInt = (value) => Number(value || 0).toLocaleString("es-MX");

const clampPct = (value) => Math.max(0, Math.min(Number(value || 0), 100));

/* ─── Icono por variedad (mismos recursos que RendimientoLoteCard) ───────── */
const getVariedadIcon = (variedad) => {
  const normalized = String(variedad || "")
    .trim()
    .toLowerCase();
  const iconMap = {
    blanco: "Elote-blanco.png",
    amarillo: "Elote-amarillo.png",
    bicolor: "Elote-Bicolor.png",
  };
  for (const [key, filename] of Object.entries(iconMap)) {
    if (normalized.includes(key)) {
      return new URL(`./icons/${filename}`, import.meta.url).href;
    }
  }
  return null;
};

/* ─── Tema por variedad ─────────────────────────────────────────────────── */
const getVariedadTheme = (variedad) => {
  const base = String(variedad || "").toLowerCase();

  if (base.includes("blanco")) {
    return {
      wrapper: "border-emerald-200 dark:border-emerald-900/40",
      topMain: "bg-emerald-600",
      topSoft: "bg-emerald-500",
      numberChip: "bg-emerald-800 text-white",
      iconWrap: "bg-emerald-100 text-emerald-700",
      progress: "bg-emerald-500",
      progressTrack: "bg-emerald-100 dark:bg-emerald-900/40",
      etapaBadge: "bg-emerald-800 text-emerald-100",
      etapaCard:
        "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/50",
      kpiColor: "text-emerald-700 dark:text-emerald-400",
    };
  }

  if (base.includes("amarillo")) {
    return {
      wrapper: "border-amber-200 dark:border-amber-900/40",
      topMain: "bg-amber-400",
      topSoft: "bg-amber-500",
      numberChip: "bg-orange-500 text-white",
      iconWrap: "bg-white text-amber-700",
      progress: "bg-amber-500",
      progressTrack: "bg-amber-100 dark:bg-amber-900/40",
      etapaBadge: "bg-amber-600 text-amber-100",
      etapaCard:
        "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800/50",
      kpiColor: "text-amber-700 dark:text-amber-400",
    };
  }

  if (base.includes("bicolor")) {
    return {
      wrapper: "border-orange-200 dark:border-orange-900/40",
      topMain: "bg-orange-600",
      topSoft: "bg-orange-500",
      numberChip: "bg-red-700 text-white",
      iconWrap: "bg-orange-100 text-orange-700",
      progress: "bg-orange-500",
      progressTrack: "bg-orange-100 dark:bg-orange-900/40",
      etapaBadge: "bg-red-700 text-red-100",
      etapaCard:
        "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/50",
      kpiColor: "text-orange-700 dark:text-orange-400",
    };
  }

  return {
    wrapper: "border-sky-200 dark:border-sky-900/40",
    topMain: "bg-sky-600",
    topSoft: "bg-sky-500",
    numberChip: "bg-sky-800 text-sky-100",
    iconWrap: "bg-sky-100 text-sky-700",
    progress: "bg-sky-500",
    progressTrack: "bg-sky-100 dark:bg-sky-900/40",
    etapaBadge: "bg-sky-800 text-sky-100",
    etapaCard:
      "bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-800/50",
    kpiColor: "text-sky-700 dark:text-sky-400",
  };
};

const ETAPAS_VISIBLES = 3;

/* ─── Componente Principal ──────────────────────────────────────────────── */
export const RendimientoEtapasLoteCard = ({ lote }) => {
  const theme = getVariedadTheme(lote?.variedadDominante);
  const pct = clampPct(lote?.avancePct);
  const iconUrl = getVariedadIcon(lote?.variedadDominante);
  const etapas = lote?.etapas || [];
  const [expandido, setExpandido] = useState(false);
  const tieneExtra = etapas.length > ETAPAS_VISIBLES;
  const etapasMostradas = expandido ? etapas : etapas.slice(0, ETAPAS_VISIBLES);

  return (
    <Card
      className={`p-0 overflow-hidden border ${theme.wrapper} rounded-[2.5rem]! w-80 shrink-0 min-h-[520px] flex flex-col`}
    >
      {/* ── Cabecera principal ──────────────────────────────────────────── */}
      <div className={`${theme.topMain} text-white relative`}>
        {/* Círculo de icono (top-right, igual que RendimientoLoteCard) */}
        <div className='pr-2.5 pt-2 pb-10 flex flex-col items-start justify-start'>
          <p className='absolute text-[11px] font-medium text-white/95 top-4 left-13'>
            Rendimiento por Etapas: Cajas / ha
          </p>
          <div className='flex items-center w-full'>
            <div className='flex-1 h-1.5 bg-gray-200' />
            <div className='w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center shrink-0'>
              <div
                className={`w-14 h-14 rounded-full shadow-inner border border-white/40 flex items-center justify-center ${theme.iconWrap}`}
              >
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt={lote?.variedadDominante || "Variedad"}
                    className='w-14 h-14 object-contain'
                  />
                ) : (
                  <Layers className='w-5 h-5' />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Chip KPI principal: cajas / ha del lote completo */}
        <div
          className={`absolute left-28 transform -translate-x-1/2 top-19 -translate-y-1/2 px-2 py-2 rounded-2xl shadow-sm text-4xl font-black tracking-tight leading-none ${theme.numberChip}`}
        >
          {fmtNum(lote?.cajasPorHa)}
        </div>

        {/* Banda inferior de cabecera: nombre, productor, variedad */}
        <div
          className={`relative px-6 py-5 ${theme.topSoft} rounded-tl-[2.5rem] text-white/95`}
        >
          {/* Esquina decorativa igual al original */}
          <span
            className={`pointer-events-none absolute -top-10 left-70 h-15 w-20 ${theme.topSoft}`}
            aria-hidden='true'
          >
            <span
              className={`absolute top-0 left-0 h-10 w-10 ${theme.topMain} rounded-br-4xl`}
            />
          </span>

          <div className='flex items-center justify-between gap-3'>
            <div className='space-y-0.5 min-w-0'>
              <p className='text-sm font-bold uppercase leading-none'>
                {lote?.loteNombre || "SIN LOTE"}
              </p>
              <p className='text-sm uppercase leading-tight'>
                {lote?.productorNombre || "SIN PRODUCTOR"}
              </p>
              <p className='text-[11px] uppercase text-white/80'>
                {lote?.variedadDominante || "SIN VARIEDAD"}
              </p>
            </div>

            <div className='shrink-0 text-right'>
              <p className='text-3xl font-black leading-none'>
                {etapas.length}
              </p>
              <p className='text-[11px] uppercase text-white/80 tracking-wide'>
                etapa{etapas.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Banda de resumen (cajas / avance / superficie) ──────────────── */}
      <div
        className={`px-5 py-3 ${theme.topSoft} grid grid-cols-3 gap-2 text-white/95 text-xs`}
      >
        <div>
          <p className='uppercase opacity-80 tracking-wide'>Cajas Totales</p>
          <p className='font-bold text-sm'>{fmtInt(lote?.cajasEmpaque)}</p>
        </div>
        <div>
          <p className='uppercase opacity-80 tracking-wide'>Avance</p>
          <p className='font-bold text-sm'>{fmtNum(lote?.avanceHa)} Ha</p>
        </div>
        <div>
          <p className='uppercase opacity-80 tracking-wide'>Superficie</p>
          <p className='font-bold text-sm'>
            {fmtNum(lote?.superficieObjetivoHa)} Ha
          </p>
        </div>
      </div>

      {/* ── Cuerpo ─────────────────────────────────────────────────────── */}
      <div className='bg-gray-100 dark:bg-gray-800/90 px-5 py-4 space-y-3 flex-1'>
        {/* Barra de avance general del lote */}
        <div
          className={`w-full h-5 rounded-[999px] ${theme.progressTrack} overflow-hidden`}
        >
          <div
            className={`h-full ${theme.progress} flex items-center justify-center text-white font-bold text-[11px]`}
            style={{ width: `${pct}%` }}
          >
            {fmtNum(pct, 1)}%
          </div>
        </div>

        {/* ── Etapas como tarjetas individuales ──────────────────────── */}
        <div className='space-y-2'>
          {etapasMostradas.map((etapa, i) => {
            const etapaPct = clampPct(etapa.avancePct);

            return (
              <div
                key={`${lote.key}-etapa-${etapa.key || i}`}
                className={`rounded-xl border ${theme.etapaCard} p-3`}
              >
                {/* Nombre de etapa + variedad */}
                <div className='flex items-center justify-between gap-2 mb-2'>
                  <div className='flex items-center gap-2 min-w-0'>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0 ${theme.etapaBadge}`}
                    >
                      {etapa.etapaNombre}
                    </span>
                    <span className='text-[11px] text-gray-500 dark:text-gray-400 truncate'>
                      {etapa.variedadNombre || "Sin variedad"}
                    </span>
                  </div>
                  {/* Chip cajas/ha por etapa */}
                  <span
                    className={`text-sm font-black shrink-0 ${theme.kpiColor}`}
                  >
                    {fmtNum(etapa.cajasPorHa)}{" "}
                    <span className='text-[10px] font-semibold opacity-70'>
                      cj/ha
                    </span>
                  </span>
                </div>

                {/* Mini barra de avance de la etapa */}
                <div
                  className={`w-full h-2 rounded-full ${theme.progressTrack} overflow-hidden mb-2`}
                >
                  <div
                    className={`h-full ${theme.progress}`}
                    style={{ width: `${etapaPct}%` }}
                  />
                </div>

                {/* Grid de métricas de la etapa */}
                <div className='grid grid-cols-4 gap-x-2 gap-y-0.5'>
                  <div>
                    <p className='text-[10px] text-gray-500 dark:text-gray-400 uppercase leading-tight'>
                      Cajas
                    </p>
                    <p className='text-xs font-bold text-gray-800 dark:text-gray-200'>
                      {fmtInt(etapa.cajasEmpaque)}
                    </p>
                  </div>
                  <div>
                    <p className='text-[10px] text-gray-500 dark:text-gray-400 uppercase leading-tight'>
                      Avance
                    </p>
                    <p className='text-xs font-semibold text-gray-800 dark:text-gray-200'>
                      {fmtNum(etapa.avanceHa)} Ha
                    </p>
                  </div>
                  <div>
                    <p className='text-[10px] text-gray-500 dark:text-gray-400 uppercase leading-tight'>
                      Sup. Etapa
                    </p>
                    <p className='text-xs font-semibold text-gray-800 dark:text-gray-200'>
                      {fmtNum(etapa.superficieObjetivoHa)} Ha
                    </p>
                  </div>
                  <div>
                    <p className='text-[10px] text-gray-500 dark:text-gray-400 uppercase leading-tight'>
                      % Avance
                    </p>
                    <p className='text-xs font-semibold text-gray-800 dark:text-gray-200'>
                      {fmtNum(etapaPct, 1)}%
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {etapas.length === 0 && (
            <p className='text-xs text-center text-gray-500 dark:text-gray-400 py-2'>
              Sin etapas registradas
            </p>
          )}

          {tieneExtra && (
            <button
              type='button'
              onClick={() => setExpandido((v) => !v)}
              className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                expandido
                  ? `${theme.etapaCard} hover:opacity-80`
                  : `${theme.etapaCard} hover:opacity-80`
              }`}
            >
              {expandido ? (
                <>
                  <ChevronUp className='w-3.5 h-3.5' />
                  Ver menos
                </>
              ) : (
                <>
                  <ChevronDown className='w-3.5 h-3.5' />
                  Ver {etapas.length - ETAPAS_VISIBLES} etapa
                  {etapas.length - ETAPAS_VISIBLES !== 1 ? "s" : ""} más
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </Card>
  );
};

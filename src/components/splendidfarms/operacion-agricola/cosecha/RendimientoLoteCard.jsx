import { Wheat } from "lucide-react";
import { Card } from "../../../sistema";

const fmtNum = (value, decimals = 2) =>
  Number(value || 0).toLocaleString("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const fmtDate = (value) => {
  if (!value) return "-";
  const d = new Date(`${String(value).split("T")[0]}T12:00:00`);
  if (Number.isNaN(d.getTime())) return String(value).split("T")[0] || "-";
  return d.toISOString().split("T")[0];
};

const getVariedadIcon = (variedad) => {
  if (!variedad) return null;

  // Normalizar variedad para búsqueda de icono
  const normalized = String(variedad).trim().toLowerCase();

  // Mapeo de variedad a nombre de archivo de icono
  const iconMap = {
    blanco: "Elote-blanco.png",
    amarillo: "Elote-amarillo.png",
    bicolor: "Elote-Bicolor.png",
  };

  // Buscar coincidencia por palabra clave
  for (const [key, filename] of Object.entries(iconMap)) {
    if (normalized.includes(key)) {
      return new URL(`./icons/${filename}`, import.meta.url).href;
    }
  }

  return null;
};

const getVariedadTheme = (variedad) => {
  const base = String(variedad || "").toLowerCase();

  if (base.includes("blanco")) {
    return {
      wrapper: "border-emerald-200 dark:border-emerald-900/40",
      topMain: "bg-emerald-600",
      topSoft: "bg-emerald-500",
      numberChip: "bg-emerald-800 text-white-100",
      iconWrap: "bg-emerald-100 text-emerald-700",
      progress: "bg-emerald-500",
      progressTrack: "bg-emerald-100 dark:bg-emerald-900/40",
    };
  }

  if (base.includes("amarillo")) {
    return {
      wrapper: "border-amber-200 dark:border-amber-900/40",
      topMain: "bg-amber-400",
      topSoft: "bg-amber-500",
      numberChip: "bg-orange-500 text-white-100",
      iconWrap: "bg-white text-amber-700",
      progress: "bg-amber-500",
      progressTrack: "bg-amber-100 dark:bg-amber-900/40",
    };
  }

  if (base.includes("bicolor")) {
    return {
      wrapper: "border-orange-200 dark:border-orange-900/40",
      topMain: "bg-orange-600",
      topSoft: "bg-orange-500",
      numberChip: "bg-red-700 text-white-100",
      iconWrap: "bg-orange-100 text-orange-700",
      progress: "bg-orange-500",
      progressTrack: "bg-orange-100 dark:bg-orange-900/40",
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
  };
};

const clampPct = (value) => Math.max(0, Math.min(Number(value || 0), 100));

export const RendimientoLoteCard = ({ item }) => {
  const theme = getVariedadTheme(item?.variedadNombre);
  const pct = clampPct(item?.avancePct);
  const iconUrl = getVariedadIcon(item?.variedadNombre);

  return (
    <Card
      className={`p-0 overflow-hidden border ${theme.wrapper} rounded-[3rem]! w-65 h-[580px] shrink-0`}
    >
      <div className={`${theme.topMain} text-white relative`}>
        <div className='pr-2.5 pt-2 pb-10 flex flex-col items-start justify-start'>
          <p className='absolute text-[11px] font-medium text-white/95 top-4 left-13'>
            Rendimiento: Cajas / ha
          </p>

          <div className='flex items-center w-full'>
            <div className='flex-1 h-1.5 bg-gray-200 dark:bg-gray-600'></div>
            <div className='w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center shrink-0'>
              <div
                className={`w-14 h-14 rounded-full shadow-inner border border-white/40 flex items-center justify-center ${theme.iconWrap}`}
              >
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt={item?.variedadNombre || "Variedad"}
                    className='w-14 h-14 object-contain'
                  />
                ) : (
                  <Wheat className='w-5 h-5' />
                )}
              </div>
            </div>
          </div>
        </div>
        <div
          className={`absolute left-28 transform -translate-x-1/2 top-19 -translate-y-1/2 px-2 py-2 rounded-2xl shadow-sm text-4xl font-black tracking-tight leading-none ${theme.numberChip}`}
        >
          {fmtNum(item?.cajasPorHa)}
        </div>

        <div
          className={`relative px-3.5 py-5 ${theme.topSoft} rounded-tl-[3rem] text-white/95 space-y-0.5`}
        >
          <span
            className={`pointer-events-none absolute -top-6 left-50 h-12 w-24 ${theme.topSoft} rounded-tl-4xl rounded-tr-4xl`}
            aria-hidden='true'
          >
            <span
              className={`absolute top-0 left-0 h-6 w-6 ${theme.topMain} rounded-br-3xl`}
            />
          </span>
          <p className='text-sm font-bold uppercase leading-none'>
            {item?.loteNombre || "SIN LOTE"}
          </p>
          <p className='text-sm uppercase leading-tight mt-1'>
            {item?.productorNombre || "SIN PRODUCTOR"}
          </p>
          <p className='text-xs leading-tight'>Actualizacion:</p>
          <p className='text-xs leading-tight'>
            {fmtDate(item?.ultimaActualizacion)}
          </p>
        </div>
      </div>

      <div className='bg-gray-100 dark:bg-gray-800/90 px-3.5 py-3.5 space-y-2.5'>
        <div className='space-y-0.5 text-gray-700 dark:text-gray-200'>
          <p className='text-sm font-semibold'>Variedad</p>
          <p className='text-base uppercase leading-tight'>
            {item?.variedadNombre || "SIN VARIEDAD"}
          </p>

          <p className='text-sm font-semibold mt-1.5'>Superficie</p>
          <p className='text-base leading-tight'>
            {fmtNum(item?.superficieObjetivoHa)} has
          </p>

          <p className='text-sm font-semibold mt-1.5'>Avance</p>
          <p className='text-base leading-tight'>
            {fmtNum(item?.avanceHa)} has
          </p>
        </div>

        <div
          className={`w-full h-5 rounded-[999px] ${theme.progressTrack} overflow-hidden`}
        >
          <div
            className={`h-full ${theme.progress} flex items-center justify-center text-white font-bold text-[11px]`}
            style={{ width: `${pct}%` }}
          >
            {fmtNum(pct, 2)}%
          </div>
        </div>

        <div className='space-y-0.5 text-gray-700 dark:text-gray-200'>
          <p className='text-sm font-semibold'>Produccion Total</p>
          <p className='text-sm'>
            {fmtNum(item?.cajasExportacion)} Cajas de Exportacion
          </p>
          <p className='text-sm'>
            {fmtNum(item?.cajasNacionales)} Cajas Nacionales
          </p>
          <p className='text-xs uppercase'>CAJAS TOTALES</p>
        </div>

        <div className='pt-1'>
          <div className='inline-flex min-w-24 justify-center px-4 py-1.5 rounded-[999px] bg-purple-700 text-white font-extrabold text-xl leading-none'>
            {fmtNum(item?.cajasTotales)}
          </div>
        </div>
      </div>
    </Card>
  );
};

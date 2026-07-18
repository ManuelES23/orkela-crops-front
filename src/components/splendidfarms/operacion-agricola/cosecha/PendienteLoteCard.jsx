import { Clock } from "lucide-react";
import { Card } from "../../../sistema";

/* ─── Helpers ───────────────────────────────────────────────────────────── */
const fmtNum = (value, decimals = 2) =>
  Number(value || 0).toLocaleString("es-MX", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const MESES = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const fmtFecha = (value) => {
  if (!value) return "Sin fecha";
  const str = String(value).split("T")[0];
  const [y, m, d] = str.split("-").map(Number);
  return `${d} ${MESES[m - 1]} ${y}`;
};

const diasRestantes = (value) => {
  if (!value) return null;
  const str = String(value).split("T")[0];
  const [y, m, d] = str.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
};

/* ─── Icono por variedad ─────────────────────────────────────────────────── */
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
      countdownBg:
        "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/60",
      countdownText: "text-emerald-700 dark:text-emerald-400",
      pill: "bg-emerald-700 text-emerald-100",
    };
  }
  if (base.includes("amarillo")) {
    return {
      wrapper: "border-amber-200 dark:border-amber-900/40",
      topMain: "bg-amber-400",
      topSoft: "bg-amber-500",
      numberChip: "bg-orange-500 text-white",
      iconWrap: "bg-white text-amber-700",
      countdownBg:
        "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800/60",
      countdownText: "text-amber-700 dark:text-amber-400",
      pill: "bg-amber-600 text-amber-100",
    };
  }
  if (base.includes("bicolor")) {
    return {
      wrapper: "border-orange-200 dark:border-orange-900/40",
      topMain: "bg-orange-600",
      topSoft: "bg-orange-500",
      numberChip: "bg-red-700 text-white",
      iconWrap: "bg-orange-100 text-orange-700",
      countdownBg:
        "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/60",
      countdownText: "text-orange-700 dark:text-orange-400",
      pill: "bg-red-700 text-red-100",
    };
  }
  return {
    wrapper: "border-sky-200 dark:border-sky-900/40",
    topMain: "bg-sky-600",
    topSoft: "bg-sky-500",
    numberChip: "bg-sky-800 text-sky-100",
    iconWrap: "bg-sky-100 text-sky-700",
    countdownBg:
      "bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-800/60",
    countdownText: "text-sky-700 dark:text-sky-400",
    pill: "bg-sky-800 text-sky-100",
  };
};

/* Semáforo de urgencia según días restantes */
const getUrgencia = (dias) => {
  if (dias === null)
    return {
      label: "Sin fecha",
      color: "text-gray-400",
      bg: "bg-gray-100 dark:bg-gray-700",
    };
  if (dias < 0)
    return {
      label: "Vencida",
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-100 dark:bg-red-900/40",
    };
  if (dias === 0)
    return {
      label: "¡Hoy!",
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-100 dark:bg-red-900/40",
    };
  if (dias <= 7)
    return {
      label: "Urgente",
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-100 dark:bg-orange-900/40",
    };
  if (dias <= 14)
    return {
      label: "Próximo",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-100 dark:bg-amber-900/40",
    };
  return {
    label: "Programado",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
  };
};

/* ─── Componente ─────────────────────────────────────────────────────────── */
export const PendienteLoteCard = ({ item }) => {
  const theme = getVariedadTheme(item?.variedadNombre);
  const iconUrl = getVariedadIcon(item?.variedadNombre);
  const dias = diasRestantes(item?.ultimaActualizacion);
  const urgencia = getUrgencia(dias);

  return (
    <Card
      className={`p-0 overflow-hidden border ${theme.wrapper} rounded-[3rem]! w-65 h-[580px] shrink-0 flex flex-col`}
    >
      {/* ── Cabecera ────────────────────────────────────────────────────── */}
      <div className={`${theme.topMain} text-white relative`}>
        {/* Círculo de icono */}
        <div className='pr-2.5 pt-2 pb-10 flex flex-col items-start justify-start'>
          <p className='absolute text-[11px] font-medium text-white/95 top-4 left-13'>
            Cosecha Estimada
          </p>
          <div className='flex items-center w-full'>
            <div className='flex-1 h-1.5 bg-white/10' />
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
                  <Clock className='w-5 h-5' />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Chip principal: días restantes */}
        <div
          className={`absolute left-28 transform -translate-x-1/2 top-19 -translate-y-1/2 px-2 py-2 rounded-2xl shadow-sm text-center leading-none ${theme.numberChip}`}
        >
          {dias === null ? (
            <span className='text-2xl font-black'>—</span>
          ) : dias < 0 ? (
            <>
              <span className='text-3xl font-black'>
                {String(Math.abs(dias)).padStart(2, "0")}
              </span>
              <span className='block text-[10px] font-semibold opacity-80'>
                días
              </span>
              <span className='block text-[9px] opacity-70'>vencida</span>
            </>
          ) : (
            <>
              <span className='text-4xl font-black'>
                {String(dias).padStart(2, "0")}
              </span>
              <span className='block text-[10px] font-semibold opacity-80 -mt-0.5'>
                días
              </span>
            </>
          )}
        </div>

        {/* Banda: lote + productor + variedad */}
        <div
          className={`relative px-6 py-5 ${theme.topSoft} rounded-tl-[3rem] text-white/95 space-y-0.5`}
        >
          <span
            className={`pointer-events-none absolute -top-10 left-55 h-20 w-20 ${theme.topSoft}`}
            aria-hidden='true'
          >
            <span
              className={`absolute top-0 left-0 h-10 w-10 ${theme.topMain} rounded-br-4xl`}
            />
          </span>
          <p className='text-sm font-bold uppercase leading-none'>
            {item?.loteNombre || "SIN LOTE"}
          </p>
          <p className='text-sm uppercase leading-tight mt-1'>
            {item?.productorNombre || "SIN PRODUCTOR"}
          </p>
          <p className='text-[11px] uppercase text-white/80 mt-0.5'>
            {item?.variedadNombre || "SIN VARIEDAD"}
          </p>
        </div>
      </div>

      {/* ── Cuerpo ──────────────────────────────────────────────────────── */}
      <div className='bg-gray-100 dark:bg-gray-800/90 px-5 py-6 space-y-4 flex-1'>
        {/* Fecha estimada destacada */}
        <div
          className={`rounded-2xl border p-4 text-center ${theme.countdownBg}`}
        >
          <p className='text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1'>
            Fecha estimada de cosecha
          </p>
          <p className={`text-2xl font-black ${theme.countdownText}`}>
            {fmtFecha(item?.ultimaActualizacion)}
          </p>
          <span
            className={`inline-flex mt-2 px-3 py-0.5 rounded-full text-[11px] font-semibold ${urgencia.bg} ${urgencia.color}`}
          >
            {urgencia.label}
          </span>
        </div>

        {/* Superficie */}
        <div className='space-y-0.5 text-gray-700 dark:text-gray-200'>
          <p className='text-sm font-semibold'>Variedad</p>
          <p className='text-base uppercase leading-tight'>
            {item?.variedadNombre || "SIN VARIEDAD"}
          </p>

          <p className='text-sm font-semibold mt-2'>Superficie planificada</p>
          <p className='text-base leading-tight'>
            {fmtNum(item?.superficieObjetivoHa)} ha
          </p>
        </div>

        {/* Countdown visual */}
        {dias !== null && (
          <div>
            <p className='text-[11px] uppercase text-gray-500 dark:text-gray-400 mb-1.5 tracking-wide'>
              Cuenta regresiva
            </p>
            <div className='flex items-end gap-3'>
              <div className='text-center'>
                <p
                  className={`text-3xl font-black leading-none ${theme.countdownText}`}
                >
                  {String(dias < 0 ? 0 : Math.floor(dias / 7)).padStart(2, "0")}
                </p>
                <p className='text-[10px] uppercase text-gray-500 dark:text-gray-400'>
                  sem
                </p>
              </div>
              <p className='text-gray-400 text-xl font-bold mb-0.5'>·</p>
              <div className='text-center'>
                <p
                  className={`text-3xl font-black leading-none ${theme.countdownText}`}
                >
                  {String(dias < 0 ? 0 : dias % 7).padStart(2, "0")}
                </p>
                <p className='text-[10px] uppercase text-gray-500 dark:text-gray-400'>
                  días
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

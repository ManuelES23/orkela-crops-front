import React, { useMemo } from "react";

/**
 * EnterpriseMark
 * Insignia orgánica de empresa para el selector "Mirador" — reemplaza el
 * círculo/rounded-square genérico con un blob de dos capas (aura + forma
 * sólida) que muta lentamente entre dos siluetas. Cada empresa recibe una
 * silueta distinta de forma determinística (hash de su id/nombre), y el
 * color viene del campo real `enterprises.color` — no hay dos empresas que
 * se vean idénticas, y no depende de tener un logo subido.
 */

const BLOB_SHAPES = [
  "62% 38% 55% 45% / 48% 42% 58% 52%",
  "45% 55% 40% 60% / 55% 45% 55% 45%",
  "58% 42% 62% 38% / 40% 55% 45% 60%",
  "40% 60% 58% 42% / 60% 40% 60% 40%",
  "65% 35% 48% 52% / 42% 58% 42% 58%",
];

const SIZES = {
  md: { box: 56, font: "text-base", aura: 76 },
  lg: { box: 104, font: "text-3xl", aura: 150 },
};

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pickShape(seed, offset = 0) {
  const idx = (hashString(String(seed)) + offset) % BLOB_SHAPES.length;
  return BLOB_SHAPES[idx];
}

/** Iniciales cortas, saltando conectores (by, de, la, y...) para que
 * "Splendid by Porvenir" dé "SP" y no "SB". */
function initialsFrom(name = "") {
  const STOPWORDS = new Set(["by", "de", "del", "la", "el", "los", "las", "y", "and"]);
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => !STOPWORDS.has(w.toLowerCase()));
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const EnterpriseMark = ({
  color = "var(--color-brand-600)",
  name = "",
  logoUrl,
  size = "md",
  seed,
  className = "",
}) => {
  const dims = SIZES[size] || SIZES.md;
  const shapeSeed = seed ?? name ?? color;
  const shapeA = useMemo(() => pickShape(shapeSeed, 0), [shapeSeed]);
  const shapeB = useMemo(() => pickShape(shapeSeed, 2), [shapeSeed]);
  const initials = useMemo(() => initialsFrom(name), [name]);

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: dims.box, height: dims.box }}
    >
      <span
        aria-hidden='true'
        className='mark-aura absolute'
        style={{
          width: dims.aura,
          height: dims.aura,
          background: color,
          opacity: 0.28,
          borderRadius: shapeB,
          filter: "blur(7px)",
        }}
      />
      <span
        className='mark-shape relative flex items-center justify-center overflow-hidden shadow-lg'
        style={{
          width: dims.box,
          height: dims.box,
          borderRadius: shapeA,
          background: logoUrl
            ? "#ffffff"
            : `linear-gradient(155deg, color-mix(in srgb, ${color} 85%, white), ${color})`,
          boxShadow: `0 10px 26px -10px color-mix(in srgb, ${color} 65%, transparent)`,
          "--mark-a": shapeA,
          "--mark-b": shapeB,
        }}
      >
        {logoUrl ? (
          <img src={logoUrl} alt='' className='w-2/3 h-2/3 object-contain' />
        ) : (
          <span
            className={`font-display font-medium text-white select-none ${dims.font}`}
            aria-hidden='true'
          >
            {initials}
          </span>
        )}
      </span>
    </span>
  );
};

export default EnterpriseMark;

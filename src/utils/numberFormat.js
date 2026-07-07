const NUMBER_LOCALE = "en-US";

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatNumber = (
  value,
  { minimumFractionDigits = 0, maximumFractionDigits = 4 } = {},
) => {
  return toNumber(value).toLocaleString(NUMBER_LOCALE, {
    minimumFractionDigits,
    maximumFractionDigits,
  });
};

export const formatInteger = (value) =>
  formatNumber(value, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

export const formatDecimal = (value, decimals = 2) =>
  formatNumber(value, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const formatMoney = (value, { symbol = "$", decimals = 2 } = {}) =>
  `${symbol}${formatDecimal(value, decimals)}`;

export const formatPercent = (value, decimals = 1) =>
  `${formatDecimal(value, decimals)}%`;

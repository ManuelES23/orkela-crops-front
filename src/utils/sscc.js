const DIGITS_ONLY_REGEX = /^\d+$/;
const SSCC_BASE_LENGTH = 17;
const SSCC_TOTAL_LENGTH = 18;

function assertDigits(value, fieldName) {
  if (!DIGITS_ONLY_REGEX.test(value)) {
    throw new Error(`${fieldName} debe contener solo numeros.`);
  }
}

/**
 * Calcula el digito verificador GS1 Mod10 para una cadena de 17 digitos.
 *
 * @param {string} number17 Cadena numerica de 17 digitos.
 * @returns {string} Digito verificador calculado.
 */
export function calculateGS1CheckDigit(number17) {
  if (typeof number17 !== "string") {
    throw new Error("number17 debe ser una cadena.");
  }

  assertDigits(number17, "number17");

  if (number17.length !== SSCC_BASE_LENGTH) {
    throw new Error("number17 debe tener exactamente 17 digitos.");
  }

  let sum = 0;
  let multiplier = 3;

  for (let index = number17.length - 1; index >= 0; index -= 1) {
    sum += Number(number17[index]) * multiplier;
    multiplier = multiplier === 3 ? 1 : 3;
  }

  const remainder = sum % 10;
  const checkDigit = (10 - remainder) % 10;

  return String(checkDigit);
}

/**
 * Genera un SSCC completo de 18 digitos siguiendo el estandar GS1.
 *
 * @param {string} companyPrefix Prefijo GS1 de la empresa.
 * @param {string} extensionDigit Digito de extension de un solo caracter.
 * @param {string|number} serialReference Referencia serial numerica.
 * @returns {string} SSCC completo de 18 digitos.
 */
export function generateSSCC(companyPrefix, extensionDigit, serialReference) {
  if (typeof companyPrefix !== "string") {
    throw new Error("companyPrefix debe ser una cadena.");
  }

  if (typeof extensionDigit !== "string") {
    throw new Error("extensionDigit debe ser una cadena.");
  }

  const normalizedPrefix = companyPrefix.trim();
  const normalizedExtension = extensionDigit.trim();
  const normalizedSerial = String(serialReference ?? "").trim();

  assertDigits(normalizedPrefix, "companyPrefix");
  assertDigits(normalizedExtension, "extensionDigit");

  if (normalizedExtension.length !== 1) {
    throw new Error("extensionDigit debe tener exactamente un digito.");
  }

  if (normalizedSerial.length > 0) {
    assertDigits(normalizedSerial, "serialReference");
  }

  const serialLength = SSCC_BASE_LENGTH - normalizedExtension.length - normalizedPrefix.length;

  if (serialLength <= 0) {
    throw new Error(
      "La suma de extensionDigit y companyPrefix debe dejar espacio para la referencia serial.",
    );
  }

  if (normalizedSerial.length > serialLength) {
    throw new Error(`serialReference no puede exceder ${serialLength} digitos.`);
  }

  const paddedSerialReference = normalizedSerial.padStart(serialLength, "0");
  const number17 = `${normalizedExtension}${normalizedPrefix}${paddedSerialReference}`;
  const checkDigit = calculateGS1CheckDigit(number17);

  return `${number17}${checkDigit}`;
}

export function getSSCCSerialLength(companyPrefix, extensionDigit = "0") {
  const normalizedPrefix = String(companyPrefix ?? "").trim();
  const normalizedExtension = String(extensionDigit ?? "").trim();

  if (!normalizedPrefix || !normalizedExtension) {
    return null;
  }

  if (!DIGITS_ONLY_REGEX.test(normalizedPrefix) || !DIGITS_ONLY_REGEX.test(normalizedExtension)) {
    return null;
  }

  if (normalizedExtension.length !== 1) {
    return null;
  }

  const serialLength = SSCC_BASE_LENGTH - normalizedExtension.length - normalizedPrefix.length;

  return serialLength > 0 ? serialLength : null;
}

export const SSCC_LENGTHS = {
  base: SSCC_BASE_LENGTH,
  total: SSCC_TOTAL_LENGTH,
};
import * as XLSX from "xlsx";

const sanitizeSheetName = (value, fallback = "Datos") => {
  const cleaned = String(value || "")
    .replace(/[\\/?*\[\]:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || fallback).slice(0, 31);
};

const buildSheetColumns = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const maxCellLength = rows.reduce((max, row) => {
      const value = row?.[key];
      const length = String(value == null ? "" : value).length;
      return Math.max(max, length);
    }, key.length);

    return { wch: Math.min(Math.max(maxCellLength + 2, 10), 48) };
  });
};

const toNumber = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const withTotalsRow = (rows, totalLabel = "Totales") => {
  if (!Array.isArray(rows) || rows.length === 0) return rows;

  const keys = Object.keys(rows[0]);
  if (keys.length === 0) return rows;

  const totals = {};
  let hasNumericTotals = false;

  keys.forEach((key, idx) => {
    if (idx === 0) {
      totals[key] = totalLabel;
      return;
    }

    const nums = rows
      .map((row) => toNumber(row?.[key]))
      .filter((n) => n !== null);

    if (nums.length === 0) {
      totals[key] = "";
      return;
    }

    hasNumericTotals = true;
    const sum = nums.reduce((acc, n) => acc + n, 0);
    totals[key] = Number(sum.toFixed(2));
  });

  if (!hasNumericTotals) return rows;
  return [...rows, totals];
};

export const exportRowsToExcel = ({
  rows,
  fileName,
  sheetName = "Datos",
  emptyMessage,
  alert,
  includeTotals = true,
  totalLabel = "Totales",
  freezeHeader = true,
  autoFilter = true,
}) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    if (emptyMessage && alert?.warning) {
      alert.warning(emptyMessage);
    }
    return false;
  }

  const safeSheet = sanitizeSheetName(sheetName, "Datos");
  const safeFile = String(fileName || "exportacion")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9._-]/g, "");

  const exportRows = includeTotals ? withTotalsRow(rows, totalLabel) : rows;
  const keys = Object.keys(exportRows[0] || {});

  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(exportRows);
  sheet["!cols"] = buildSheetColumns(exportRows);

  if (freezeHeader) {
    sheet["!freeze"] = {
      xSplit: 0,
      ySplit: 1,
      topLeftCell: "A2",
      activePane: "bottomLeft",
      state: "frozen",
    };
  }

  if (autoFilter && keys.length > 0) {
    const lastCol = Math.max(0, keys.length - 1);
    const lastRow = Math.max(0, exportRows.length - 1);
    sheet["!autofilter"] = {
      ref: XLSX.utils.encode_range({
        s: { c: 0, r: 0 },
        e: { c: lastCol, r: lastRow },
      }),
    };
  }

  XLSX.utils.book_append_sheet(workbook, sheet, safeSheet);
  XLSX.writeFile(
    workbook,
    safeFile.endsWith(".xlsx") ? safeFile : `${safeFile}.xlsx`,
  );
  return true;
};

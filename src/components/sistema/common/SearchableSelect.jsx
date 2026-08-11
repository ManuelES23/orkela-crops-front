import { useMemo } from "react";
import Select from "react-select";
import { useTheme } from "../../../contexts/ThemeContext";

/**
 * SearchableSelect
 *
 * Envoltorio de react-select con el look & feel de Sentinel: mismo alto y
 * radio que los inputs nativos (`fieldClass`), soporte de modo oscuro vía
 * ThemeContext, y una API simplificada (value/onChange trabajan con el id
 * "crudo", igual que un <select> nativo) para poder reemplazar selects
 * existentes sin tocar la lógica del formulario.
 *
 * Uso:
 *   <SearchableSelect
 *     options={branches.map((b) => ({ value: b.id, label: b.name }))}
 *     value={formData.branchId}
 *     onChange={(value) => setFormData({ ...formData, branchId: value })}
 *     placeholder="Selecciona una sucursal..."
 *     accent="#10b981"
 *   />
 */

const hexToRgba = (hex, alpha) => {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const buildStyles = (isDark, accent) => ({
  control: (base, state) => ({
    ...base,
    backgroundColor: isDark ? "#374151" : "#fff",
    borderColor: state.isFocused
      ? accent
      : isDark
        ? "#4b5563"
        : "#d1d5db",
    borderRadius: "0.5rem",
    minHeight: "42px",
    boxShadow: state.isFocused ? `0 0 0 2px ${hexToRgba(accent, 0.3)}` : "none",
    cursor: "text",
    "&:hover": { borderColor: accent },
  }),
  valueContainer: (base) => ({ ...base, padding: "2px 12px" }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menu: (base) => ({
    ...base,
    backgroundColor: isDark ? "#1f2937" : "#fff",
    borderRadius: "0.5rem",
    boxShadow: "0 10px 40px rgba(0,0,0,0.18)",
    border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
    overflow: "hidden",
    zIndex: 50,
  }),
  menuList: (base) => ({ ...base, padding: 4, maxHeight: 240 }),
  option: (base, state) => ({
    ...base,
    borderRadius: "0.375rem",
    fontSize: "0.875rem",
    backgroundColor: state.isSelected
      ? accent
      : state.isFocused
        ? hexToRgba(accent, isDark ? 0.18 : 0.1)
        : "transparent",
    color: state.isSelected ? "#fff" : isDark ? "#e5e7eb" : "#374151",
    cursor: "pointer",
    "&:active": { backgroundColor: hexToRgba(accent, 0.4) },
  }),
  singleValue: (base) => ({
    ...base,
    color: isDark ? "#f9fafb" : "#111827",
  }),
  input: (base) => ({ ...base, color: isDark ? "#f9fafb" : "#111827" }),
  placeholder: (base) => ({ ...base, color: "#9ca3af" }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base) => ({
    ...base,
    color: isDark ? "#9ca3af" : "#6b7280",
    padding: "0 8px",
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "#9ca3af",
    "&:hover": { color: "#ef4444" },
  }),
  loadingIndicator: (base) => ({ ...base, color: accent }),
});

const SearchableSelect = ({
  options = [],
  value,
  onChange,
  placeholder = "Selecciona o busca...",
  isDisabled = false,
  isClearable = true,
  isLoading = false,
  accent = "#3b82f6",
  noOptionsMessage,
  formatOptionLabel,
  className = "",
  inputId,
}) => {
  const { isDark } = useTheme();
  const styles = useMemo(() => buildStyles(isDark, accent), [isDark, accent]);

  const selected = useMemo(() => {
    if (value === "" || value === null || value === undefined) return null;
    return (
      options.find((opt) => String(opt.value) === String(value)) || null
    );
  }, [options, value]);

  return (
    <Select
      inputId={inputId}
      classNamePrefix='rs'
      className={className}
      value={selected}
      onChange={(option) => onChange(option?.value ?? "")}
      options={options}
      isDisabled={isDisabled}
      isClearable={isClearable}
      isLoading={isLoading}
      isSearchable
      placeholder={placeholder}
      noOptionsMessage={() => noOptionsMessage || "Sin resultados"}
      formatOptionLabel={formatOptionLabel}
      menuPortalTarget={typeof document !== "undefined" ? document.body : null}
      styles={styles}
    />
  );
};

export default SearchableSelect;

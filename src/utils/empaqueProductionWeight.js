const toNum = (value) => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toInt = (value) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getProductionVisibleWeight = (item) => {
  const pesoBasculaTotal = toNum(item?.pesoBasculaKg ?? item?.peso_bascula_kg);

  if (pesoBasculaTotal > 0) {
    const isSplitRecord =
      item?._isVirtualDetail ||
      item?._isVirtualBase ||
      item?._isAttributedDetail ||
      item?._isAttributedBase;

    if (isSplitRecord) {
      const totalCajasPallet = toInt(
        item?._palletTotalCajas ?? item?.palletTotalCajas,
      );
      const cajasRegistro = toInt(item?.totalCajas ?? item?.total_cajas);

      if (totalCajasPallet > 0 && cajasRegistro > 0) {
        return (pesoBasculaTotal / totalCajasPallet) * cajasRegistro;
      }
    }

    return pesoBasculaTotal;
  }

  return toNum(item?.pesoNetoKg ?? item?.peso_neto_kg);
};

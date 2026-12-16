// Blender number display formatting (UI_calc_float_precision port) — shared by
// BuiNumberField and the workbench demo.

export function clamp(v, lo, hi) {
  if (lo !== undefined && lo !== null) v = Math.max(lo, v);
  if (hi !== undefined && hi !== null) v = Math.min(hi, v);
  return v;
}

const P10_NEG = [1, 1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6];
const MAX_POW = 10000000;

export function calcFloatPrecision(prec, value) {
  prec = clamp(prec, 0, 6);
  value = Math.abs(value);
  if (value < P10_NEG[prec] && value > 1 / MAX_POW) {
    let valueI = Math.round(value * MAX_POW);
    if (valueI !== 0) {
      const precSpan = 3;
      let precMin = -1;
      let decFlag = 0;
      let i = 6;
      while (i && valueI) {
        if (valueI % 10) {
          decFlag |= 1 << i;
          precMin = i;
        }
        valueI = Math.floor(valueI / 10);
        i--;
      }
      let testPrec = precMin;
      decFlag = (decFlag >> (precMin + 1)) & ((1 << precSpan) - 1);
      while (decFlag) {
        testPrec++;
        decFlag = decFlag >> 1;
      }
      prec = Math.max(testPrec, prec);
    }
  }
  return clamp(prec, 0, 6);
}

export function formatNumber(value, { precision = 3, integer = false, suffix = "" } = {}) {
  if (integer) return `${Math.round(value)}${suffix || ""}`;
  if (suffix) {
    let text = value.toFixed(Math.max(precision, 5));
    if (text.includes(".")) {
      text = text.replace(/0+$/, "").replace(/\.$/, "");
      if (text === "-0") text = "0";
    }
    return `${text}${suffix}`;
  }
  const prec = precision > 6 ? precision : calcFloatPrecision(precision, value);
  return value.toFixed(prec);
}

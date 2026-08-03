export function round2(n) {
  const num = Number(n) || 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function fmtMoney(n) {
  const num = round2(n);
  return '฿' + num.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const VAT_CEILING = 1800000;
export const VAT_WARN_RATIO = 0.85;

export function calcVatRatio(revenueYtd) {
  return VAT_CEILING > 0 ? revenueYtd / VAT_CEILING : 0;
}

// มาตรา 40(8): อัตราภาษีเงินได้บุคคลธรรมดาแบบขั้นบันได
export const TAX_BRACKETS = [
  { upTo: 150000, rate: 0 },
  { upTo: 300000, rate: 0.05 },
  { upTo: 500000, rate: 0.10 },
  { upTo: 750000, rate: 0.15 },
  { upTo: 1000000, rate: 0.20 },
  { upTo: 2000000, rate: 0.25 },
  { upTo: 5000000, rate: 0.30 },
  { upTo: Infinity, rate: 0.35 },
];

export function calcProgressiveTax(taxableIncome) {
  let income = Math.max(0, round2(taxableIncome));
  let tax = 0;
  let lastCap = 0;
  for (const bracket of TAX_BRACKETS) {
    if (income <= lastCap) break;
    const amountInBracket = Math.min(income, bracket.upTo) - lastCap;
    tax += amountInBracket * bracket.rate;
    lastCap = bracket.upTo;
  }
  return round2(tax);
}

// เปรียบเทียบหักค่าใช้จ่ายแบบเหมา 60% กับตามจริง แล้วคำนวณภาษีตามวิธีที่เลือก (หรือให้ระบบเลือกวิธีที่หักได้มากกว่า)
export function calcPIT({ revenueYtd, actualCostsYtd, otherDeductions, method }) {
  const revenue = Number(revenueYtd) || 0;
  const actualCosts = Number(actualCostsYtd) || 0;
  const other = Number(otherDeductions) || 0;

  const lumpDeduction = round2(revenue * 0.6);
  const actualDeduction = round2(actualCosts);

  let methodUsed = method;
  if (method === 'auto') {
    methodUsed = actualDeduction > lumpDeduction ? 'actual' : 'lump';
  }
  const deductionUsed = methodUsed === 'actual' ? actualDeduction : lumpDeduction;

  const taxableIncome = round2(Math.max(0, revenue - deductionUsed - other));
  const tax = calcProgressiveTax(taxableIncome);

  return {
    lumpDeduction,
    actualDeduction,
    methodUsed,
    deductionUsed,
    taxableIncome,
    tax,
  };
}

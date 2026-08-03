import { round2 } from './calc';

export function yearOf(dateStr) {
  return dateStr ? String(dateStr).slice(0, 4) : '';
}

export function monthKeyOf(dateStr) {
  return dateStr ? String(dateStr).slice(0, 7) : ''; // 'YYYY-MM'
}

export function sumAmount(rows, amountField = 'amount') {
  return round2(rows.reduce((s, r) => s + (Number(r[amountField]) || 0), 0));
}

export function revenueForYear(cashflow, year) {
  const rows = cashflow.filter(r => r.type === 'in' && yearOf(r.date) === String(year));
  return sumAmount(rows);
}

export function costForYear(costs, year) {
  const rows = costs.filter(r => yearOf(r.date) === String(year));
  return sumAmount(rows);
}

export function revenueForMonth(cashflow, monthKey) {
  const rows = cashflow.filter(r => r.type === 'in' && monthKeyOf(r.date) === monthKey);
  return sumAmount(rows);
}

export function costForMonth(costs, monthKey) {
  const rows = costs.filter(r => monthKeyOf(r.date) === monthKey);
  return sumAmount(rows);
}

export function last12MonthKeys(fromDate = new Date()) {
  const keys = [];
  const d = new Date(fromDate.getFullYear(), fromDate.getMonth(), 1);
  for (let i = 0; i < 12; i++) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    keys.unshift(`${y}-${m}`);
    d.setMonth(d.getMonth() - 1);
  }
  return keys;
}

const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

export function monthKeyLabel(monthKey) {
  const [y, m] = monthKey.split('-');
  const buddhistYear = Number(y) + 543;
  return `${THAI_MONTHS[Number(m) - 1]} ${buddhistYear}`;
}

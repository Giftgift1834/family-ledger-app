import { getSheets, SHEET_ID } from './google';

export const TAB_HEADERS = {
  Products: ['id', 'name', 'category', 'unit', 'price', 'cost'],
  Categories: ['key', 'label', 'emoji', 'color'],
  Units: ['value'],
  Costs: ['id', 'date', 'category', 'item', 'type', 'amount', 'note', 'recurring', 'frequency', 'nextDue'],
  Purchases: ['id', 'date', 'vendor', 'item', 'qty', 'unit', 'amount', 'status', 'receivedDate'],
  Vendors: ['value'],
  PurchaseItems: ['value'],
  SalesOrders: ['id', 'date', 'customer', 'productId', 'qty', 'amount', 'status', 'shippedDate', 'billNo'],
  Customers: ['value'],
  CashFlow: ['id', 'date', 'type', 'amount', 'method', 'ref', 'note', 'slipUrl'],
  PayoutShares: ['id', 'name', 'percent'],
};
export const ID_FIELDS = { Categories: 'key' };

async function ensureTab(sheets, tabName) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  if (!meta.data.sheets.some(s => s.properties.title === tabName)) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { requests: [{ addSheet: { properties: { title: tabName } } }] },
    });
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID, range: `${tabName}!A1`,
      valueInputOption: 'RAW', requestBody: { values: [TAB_HEADERS[tabName] || []] },
    });
  }
}

export async function getRows(tabName) {
  const sheets = getSheets();
  await ensureTab(sheets, tabName);
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${tabName}!A:Z` });
  const rows = res.data.values || [];
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map(row => {
    const obj = {};
    headers.forEach((header, index) => { obj[header] = row[index] ?? ''; });
    return obj;
  });
}

export async function appendRow(tabName, data) {
  const sheets = getSheets();
  await ensureTab(sheets, tabName);
  const headers = TAB_HEADERS[tabName] || Object.keys(data);
  const row = headers.map(header => data[header] ?? '');
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID, range: `${tabName}!A:A`,
    valueInputOption: 'RAW', requestBody: { values: [row] },
  });
}

export async function updateRowById(tabName, id, data) {
  if (typeof id !== 'string' || !id.trim()) return false;
  const idField = ID_FIELDS[tabName] || 'id';
  const headers = TAB_HEADERS[tabName] || Object.keys(data);
  const idCol = headers.indexOf(idField);
  if (idCol < 0) return false;
  const sheets = getSheets();
  await ensureTab(sheets, tabName);
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${tabName}!A:Z` });
  const rows = res.data.values || [];
  const rowIndex = rows.findIndex((row, index) => index > 0 && row[idCol] === id);
  if (rowIndex < 0) return false;
  const existing = rows[rowIndex] || [];
  const row = headers.map((header, index) =>
    Object.prototype.hasOwnProperty.call(data, header) ? (data[header] ?? '') : (existing[index] ?? '')
  );
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID, range: `${tabName}!A${rowIndex + 1}`,
    valueInputOption: 'RAW', requestBody: { values: [row] },
  });
  return true;
}

export async function deleteRowById(tabName, id) {
  if (typeof id !== 'string' || !id.trim()) return false;
  const idField = ID_FIELDS[tabName] || 'id';
  const headers = TAB_HEADERS[tabName] || [];
  const idCol = headers.indexOf(idField);
  if (idCol < 0) return false;
  const sheets = getSheets();
  await ensureTab(sheets, tabName);
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${tabName}!A:Z` });
  const rows = res.data.values || [];
  const rowIndex = rows.findIndex((row, index) => index > 0 && row[idCol] === id);
  if (rowIndex < 0) return false;
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const sheet = meta.data.sheets.find(item => item.properties.title === tabName);
  if (!sheet) return false;
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: { requests: [{ deleteDimension: { range: {
      sheetId: sheet.properties.sheetId, dimension: 'ROWS',
      startIndex: rowIndex, endIndex: rowIndex + 1,
    } } }] },
  });
  return true;
}

export async function getListValues(tabName) {
  const rows = await getRows(tabName);
  return rows.map(row => row.value).filter(Boolean);
}
export async function addListValue(tabName, value) {
  const existing = await getListValues(tabName);
  const trimmed = String(value).trim();
  if (!trimmed || existing.includes(trimmed)) return;
  await appendRow(tabName, { value: trimmed });
}

import { NextResponse } from 'next/server';
import { getRows, appendRow, updateRowById, deleteRowById, ID_FIELDS, TAB_HEADERS } from '../../../../lib/sheetsHelper';
import { requireAuth, requireSameOrigin } from '../../../../lib/serverAuth';

const TAB_MAP = {
  products: 'Products', categories: 'Categories', costs: 'Costs',
  purchases: 'Purchases', salesorders: 'SalesOrders', cashflow: 'CashFlow',
  payoutshares: 'PayoutShares',
};

function resolveTab(entity) { return TAB_MAP[entity.toLowerCase()]; }
function validRecord(tab, data, requireId = true) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const headers = TAB_HEADERS[tab] || [];
  if (Object.keys(data).some(key => !headers.includes(key))) return false;
  const idField = ID_FIELDS[tab] || 'id';
  if (requireId && (typeof data[idField] !== 'string' || !data[idField].trim())) return false;
  for (const field of ['price', 'cost', 'amount', 'qty', 'percent']) {
    if (data[field] !== undefined && data[field] !== '' && (!Number.isFinite(Number(data[field])) || Number(data[field]) < 0)) return false;
  }
  return true;
}
function errorResponse(error) {
  return NextResponse.json({ error: error?.message || 'Request failed' }, { status: 500 });
}

export async function GET(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try { return NextResponse.json(await getRows(tab), { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch (err) { console.error('GET sheets error:', err); return errorResponse(err); }
}

export async function POST(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const data = await request.json();
    if (!validRecord(tab, data)) return NextResponse.json({ error: 'Invalid record' }, { status: 400 });
    await appendRow(tab, data);
    return NextResponse.json({ ok: true });
  } catch (err) { console.error('POST sheets error:', err); return errorResponse(err); }
}

export async function PUT(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const data = await request.json();
    if (!validRecord(tab, data)) return NextResponse.json({ error: 'Invalid record' }, { status: 400 });
    const idField = ID_FIELDS[tab] || 'id';
    const updated = await updateRowById(tab, data[idField], data);
    if (!updated) return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) { console.error('PUT sheets error:', err); return errorResponse(err); }
}

export async function DELETE(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const body = await request.json();
    const idField = ID_FIELDS[tab] || 'id';
    const id = body?.[idField];
    if (typeof id !== 'string' || !id.trim()) return NextResponse.json({ error: 'Missing record key' }, { status: 400 });
    const deleted = await deleteRowById(tab, id);
    if (!deleted) return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) { console.error('DELETE sheets error:', err); return errorResponse(err); }
}

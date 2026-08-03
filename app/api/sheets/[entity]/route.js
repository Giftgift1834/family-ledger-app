import { NextResponse } from 'next/server';
import { getRows, appendRow, updateRowById, deleteRowById, ID_FIELDS } from '../../../../lib/sheetsHelper';

const TAB_MAP = {
  products: 'Products',
  categories: 'Categories',
  costs: 'Costs',
  purchases: 'Purchases',
  salesorders: 'SalesOrders',
  cashflow: 'CashFlow',
  payoutshares: 'PayoutShares',
};

function resolveTab(entity) {
  return TAB_MAP[entity.toLowerCase()];
}

export async function GET(request, { params }) {
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const rows = await getRows(tab);
    return NextResponse.json(rows);
  } catch (err) {
    console.error('GET sheets error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const data = await request.json();
    await appendRow(tab, data);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST sheets error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const data = await request.json();
    const idField = ID_FIELDS[tab] || 'id';
    await updateRowById(tab, data[idField], data);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('PUT sheets error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const { id } = await request.json();
    await deleteRowById(tab, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE sheets error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

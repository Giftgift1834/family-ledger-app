import { NextResponse } from 'next/server';
import { getListValues, addListValue } from '../../../../lib/sheetsHelper';

const TAB_MAP = {
  units: 'Units',
  vendors: 'Vendors',
  purchaseitems: 'PurchaseItems',
  customers: 'Customers',
};

function resolveTab(entity) {
  return TAB_MAP[entity.toLowerCase()];
}

export async function GET(request, { params }) {
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const values = await getListValues(tab);
    return NextResponse.json(values);
  } catch (err) {
    console.error('GET list error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const { value } = await request.json();
    await addListValue(tab, value);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST list error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

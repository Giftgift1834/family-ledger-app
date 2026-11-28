import { NextResponse } from 'next/server';
import { getListValues, addListValue } from '../../../../lib/sheetsHelper';
import { requireAuth, requireSameOrigin } from '../../../../lib/serverAuth';

const TAB_MAP = { units: 'Units', vendors: 'Vendors', purchaseitems: 'PurchaseItems', customers: 'Customers' };
function resolveTab(entity) { return TAB_MAP[entity.toLowerCase()]; }

export async function GET(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try { return NextResponse.json(await getListValues(tab), { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch (err) { console.error('GET list error:', err); return NextResponse.json({ error: 'Unable to load list' }, { status: 500 }); }
}

export async function POST(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  const tab = resolveTab((await params).entity);
  if (!tab) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  try {
    const body = await request.json();
    if (typeof body?.value !== 'string' || !body.value.trim() || body.value.length > 120) {
      return NextResponse.json({ error: 'Invalid value' }, { status: 400 });
    }
    await addListValue(tab, body.value);
    return NextResponse.json({ ok: true });
  } catch (err) { console.error('POST list error:', err); return NextResponse.json({ error: 'Unable to save list value' }, { status: 500 }); }
}

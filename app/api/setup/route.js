import { NextResponse } from 'next/server';
import { getRows, appendRow, getListValues, addListValue } from '../../../lib/sheetsHelper';
import { requireAuth, requireSameOrigin } from '../../../lib/serverAuth';

const SEED_CATEGORIES = [
  { key: 'fish', label: 'ปลา', emoji: '🐟', color: '#4A7FA6' },
  { key: 'egg', label: 'ไข่ไก่', emoji: '🥚', color: '#D9A441' },
  { key: 'vegetable', label: 'ผัก', emoji: '🥬', color: '#5E8C4A' },
];
const SEED_UNITS = ['กก.', 'ตัว', 'ฟอง', 'มัด', 'ถุง', 'แผง'];

export async function POST(request) {
  if (process.env.SETUP_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Setup endpoint is disabled' }, { status: 404 });
  }
  const authError = requireAuth(request);
  if (authError) return authError;
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  try {
    const results = {};
    const categories = await getRows('Categories');
    if (!categories.length) {
      for (const category of SEED_CATEGORIES) await appendRow('Categories', category);
      results.categories = 'seeded';
    } else results.categories = 'already initialized';
    const units = await getListValues('Units');
    if (!units.length) {
      for (const unit of SEED_UNITS) await addListValue('Units', unit);
      results.units = 'seeded';
    } else results.units = 'already initialized';
    return NextResponse.json({ ok: true, results });
  } catch (err) {
    console.error('setup error:', err);
    return NextResponse.json({ ok: false, error: 'Setup failed' }, { status: 500 });
  }
}

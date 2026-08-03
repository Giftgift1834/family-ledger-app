import { NextResponse } from 'next/server';
import { getRows, appendRow, getListValues, addListValue } from '../../../lib/sheetsHelper';

const SEED_CATEGORIES = [
  { key: 'fish', label: 'ปลา', emoji: '🐟', color: '#4A7FA6' },
  { key: 'egg', label: 'ไข่ไก่', emoji: '🥚', color: '#D9A441' },
  { key: 'vegetable', label: 'ผัก', emoji: '🥬', color: '#5E8C4A' },
];

const SEED_UNITS = ['กก.', 'ตัว', 'ฟอง', 'มัด', 'ถุง', 'แผง'];

export async function POST() {
  try {
    const results = {};

    const existingCategories = await getRows('Categories');
    if (existingCategories.length === 0) {
      for (const c of SEED_CATEGORIES) await appendRow('Categories', c);
      results.categories = `seeded ${SEED_CATEGORIES.length}`;
    } else {
      results.categories = `already has ${existingCategories.length} rows`;
    }

    const existingUnits = await getListValues('Units');
    if (existingUnits.length === 0) {
      for (const u of SEED_UNITS) await addListValue('Units', u);
      results.units = `seeded ${SEED_UNITS.length}`;
    } else {
      results.units = `already has ${existingUnits.length} rows`;
    }

    return NextResponse.json({ ok: true, results });
  } catch (err) {
    console.error('setup error:', err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

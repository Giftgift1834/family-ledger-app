import { NextResponse } from 'next/server';
import { getDrive, DRIVE_FOLDER_ID } from '../../../../lib/google';
import { Readable } from 'stream';
import { randomUUID } from 'crypto';
import { requireAuth, requireSameOrigin } from '../../../../lib/serverAuth';

export const runtime = 'nodejs';
const MAX_BYTES = 10 * 1024 * 1024;

function detectImage(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function POST(request) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  try {
    if (!DRIVE_FOLDER_ID) return NextResponse.json({ error: 'Drive folder is not configured' }, { status: 500 });
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'No file' }, { status: 400 });
    if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ error: 'File must be 10MB or smaller' }, { status: 400 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const mimeType = detectImage(buffer);
    if (!mimeType) return NextResponse.json({ error: 'Only JPEG, PNG, and WEBP images are allowed' }, { status: 400 });

    const drive = getDrive();
    const uploaded = await drive.files.create({
      requestBody: { name: `slip-${randomUUID()}`, parents: [DRIVE_FOLDER_ID] },
      media: { mimeType, body: Readable.from(buffer) },
      fields: 'id,name',
    });
    return NextResponse.json({ ok: true, id: uploaded.data.id, name: uploaded.data.name, previewUrl: `/api/drive/${uploaded.data.id}` });
  } catch (err) {
    console.error('Drive upload error:', err);
    return NextResponse.json({ error: 'Drive upload failed' }, { status: 500 });
  }
}

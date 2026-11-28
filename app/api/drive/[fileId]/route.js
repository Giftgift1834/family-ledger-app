import { NextResponse } from 'next/server';
import { getDrive, DRIVE_FOLDER_ID } from '../../../../lib/google';
import { requireAuth } from '../../../../lib/serverAuth';

export const runtime = 'nodejs';
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function GET(request, { params }) {
  const authError = requireAuth(request);
  if (authError) return authError;
  const { fileId } = await params;
  if (!/^[a-zA-Z0-9_-]{10,200}$/.test(fileId || '') || !DRIVE_FOLDER_ID) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  try {
    const drive = getDrive();
    const meta = await drive.files.get({
      fileId,
      fields: 'id,mimeType,size,parents,trashed',
      supportsAllDrives: true,
    });
    const file = meta.data;
    if (file.trashed || !(file.parents || []).includes(DRIVE_FOLDER_ID) ||
        !ALLOWED_TYPES.has(file.mimeType) || Number(file.size || 0) > MAX_BYTES) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const response = await drive.files.get({ fileId, alt: 'media', supportsAllDrives: true }, { responseType: 'arraybuffer' });
    const bytes = Buffer.from(response.data);
    if (!bytes.length || bytes.length > MAX_BYTES) return NextResponse.json({ error: 'Invalid file' }, { status: 404 });
    return new NextResponse(bytes, {
      headers: {
        'Content-Type': file.mimeType,
        'Content-Length': String(bytes.length),
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline',
      },
    });
  } catch (err) {
    console.error('Drive file read error:', err);
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}

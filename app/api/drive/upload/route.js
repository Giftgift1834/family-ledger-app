import { NextResponse } from 'next/server';
import { getDrive, DRIVE_FOLDER_ID } from '../../../../lib/google';
import { Readable } from 'stream';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

    const drive = getDrive();
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const stream = Readable.from(buffer);

    const uploaded = await drive.files.create({
      requestBody: { name: file.name, parents: [DRIVE_FOLDER_ID] },
      media: { mimeType: file.type || 'application/octet-stream', body: stream },
      fields: 'id,name,webViewLink,webContentLink',
    });

    await drive.permissions.create({
      fileId: uploaded.data.id,
      requestBody: { role: 'reader', type: 'anyone' },
    });

    return NextResponse.json({
      ok: true,
      id: uploaded.data.id,
      name: uploaded.data.name,
      viewLink: uploaded.data.webViewLink,
      previewUrl: `https://drive.google.com/thumbnail?id=${uploaded.data.id}&sz=w800`,
    });
  } catch (err) {
    console.error('Drive upload error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

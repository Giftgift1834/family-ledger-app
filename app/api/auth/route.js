import { NextResponse } from 'next/server';
import { clearSessionCookie, requireSameOrigin, setSessionCookie, verifyAppPassword } from '../../../lib/serverAuth';

export async function POST(request) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  let body;
  try { body = await request.json(); } catch {
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
  }
  if (!verifyAppPassword(body?.password)) {
    return NextResponse.json({ success: false, error: 'รหัสผ่านไม่ถูกต้อง' }, { status: 401 });
  }
  return setSessionCookie(NextResponse.json({ success: true }));
}

export async function DELETE(request) {
  const originError = requireSameOrigin(request);
  if (originError) return originError;
  return clearSessionCookie(NextResponse.json({ success: true }));
}

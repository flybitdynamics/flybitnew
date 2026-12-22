import { NextResponse, type NextRequest } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_SECONDS,
  adminCredentialsMatch,
  adminEmail,
  createAdminSessionToken,
  isAdminLoginConfigured,
} from '@/lib/admin/session';
import { createRateLimit, visitorIp } from '@/lib/rate-limit';

const allowAttempt = createRateLimit(8, 15 * 60 * 1000);

export async function POST(request: NextRequest) {
  if (!allowAttempt(visitorIp(request))) {
    return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes.' }, { status: 429 });
  }
  if (!isAdminLoginConfigured()) {
    return NextResponse.json(
      { error: 'Admin login is off until a new ADMIN_PASSWORD is set in the hosting settings.' },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const token = adminCredentialsMatch(String(body?.email ?? ''), String(body?.password ?? ''))
    ? createAdminSessionToken()
    : null;
  if (!token) return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });

  const response = NextResponse.json({ ok: true, email: adminEmail() });
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_SESSION_SECONDS,
  });
  return response;
}

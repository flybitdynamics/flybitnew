import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin/require-session';

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, email: session.email });
}

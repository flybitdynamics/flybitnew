import { cookies } from 'next/headers';
import { ADMIN_SESSION_COOKIE, adminEmail, isAdminSessionTokenValid } from './session';

export async function requireAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  if (!isAdminSessionTokenValid(cookieStore.get(ADMIN_SESSION_COOKIE)?.value)) return null;
  return { email: adminEmail() };
}

export function unauthorizedResponse() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}

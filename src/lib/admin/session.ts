import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

// This repo is public, so nothing here may be enough to sign in or to forge a session.
// The cookie is signed with a key made from secrets that exist only in the hosting environment;
// changing ADMIN_PASSWORD signs everyone out.
export const ADMIN_SESSION_COOKIE = 'flybit_admin_session';
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

/** sha256 of the password that used to be written in this repo: never accepted again. */
const RETIRED_PASSWORD_SHA256 = '055a6a88aca55cde91338dd94db88bcd678544ac4655bedd8d0c51963196beea';

const sha256 = (v: string) => createHash('sha256').update(v).digest();

export function adminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'admin@flybit.in').trim().toLowerCase();
}

/** The admin password from the environment, or null when none that is safe to use is set. */
function adminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || sha256(password).toString('hex') === RETIRED_PASSWORD_SHA256) return null;
  return password;
}

export function isAdminLoginConfigured(): boolean {
  return adminPassword() !== null;
}

export function adminCredentialsMatch(email: string, password: string): boolean {
  const expected = adminPassword();
  if (expected === null) return false;
  const emailOk = timingSafeEqual(sha256(email.trim().toLowerCase()), sha256(adminEmail()));
  const passwordOk = timingSafeEqual(sha256(password), sha256(expected));
  return emailOk && passwordOk;
}

function sign(payload: string): Buffer | null {
  const password = adminPassword();
  if (password === null) return null;
  const key = sha256(
    ['flybit-admin-session', process.env.FIREBASE_SERVICE_ACCOUNT_JSON ?? '', adminEmail(), password].join('\0')
  );
  return createHmac('sha256', key).update(payload).digest();
}

/** "<expiry in ms>.<signature>", or null when no admin login is configured. */
export function createAdminSessionToken(now = Date.now()): string | null {
  const expires = String(now + ADMIN_SESSION_SECONDS * 1000);
  const signature = sign(expires);
  return signature && `${expires}.${signature.toString('base64url')}`;
}

export function isAdminSessionTokenValid(token: string | undefined, now = Date.now()): boolean {
  const [expires, signature, extra] = (token ?? '').split('.');
  if (!expires || !signature || extra !== undefined || !/^\d+$/.test(expires) || Number(expires) < now) return false;
  const expected = sign(expires);
  const given = Buffer.from(signature, 'base64url');
  return !!expected && given.length === expected.length && timingSafeEqual(given, expected);
}

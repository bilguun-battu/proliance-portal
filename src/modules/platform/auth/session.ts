import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT, jwtVerify } from 'jose';
import { authSecret } from './secret';
import { loadPrincipal } from './principal';
import type { Role } from './roles';
import type { Principal } from '../scope';

export const COOKIE = 'pp_session';
const HOURS = 12;

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${HOURS}h`)
    .sign(authSecret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: (process.env.APP_URL || '').startsWith('https://'),
    path: '/',
    maxAge: 60 * 60 * HOURS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Хүчинтэй сесстэй идэвхтэй хэрэглэгчийн эрхийн хүрээ, байхгүй бол null. Хүсэлт бүрт DB-ээс дахин ачаална (эрх хаагдвал шууд хүчингүй). */
export async function getPrincipal(): Promise<Principal | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, authSecret());
    return typeof payload.uid === 'string' ? await loadPrincipal(payload.uid) : null;
  } catch {
    return null;
  }
}

export async function requirePrincipal(...roles: Role[]): Promise<Principal> {
  const p = await getPrincipal();
  if (!p) redirect('/login');
  if (roles.length && !roles.includes(p.role)) redirect('/');
  return p;
}

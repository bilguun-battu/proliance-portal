// Нэвтрэлтийн түлхүүр. Production-д байхгүй эсвэл богино бол апп асахгүй (сул өгөгдмөл утга ашиглахгүй).
export function authSecret(env: Record<string, string | undefined> = process.env): Uint8Array {
  const s = env.AUTH_SECRET;
  const isProd = env.NODE_ENV === 'production';
  if (!s || s.length < 32 || /change-me/i.test(s)) {
    if (isProd) throw new Error('AUTH_SECRET тохируулаагүй эсвэл сул байна (32+ санамсаргүй тэмдэгт хэрэгтэй).');
    return new TextEncoder().encode('dev-only-secret-not-for-production-0123456789');
  }
  return new TextEncoder().encode(s);
}

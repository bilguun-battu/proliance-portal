// Нэвтрэлтийн бизнес логик. `server-only`, Next-гүй: DB холболтыг параметрээр авдаг тул жинхэнэ PostgreSQL дээр тестлэгдэнэ.
import { afterFailure, isLocked } from './lockout';
import { checkPassword, hashPassword, verifyPassword, type PolicyError } from './password';
import { expiryFor, hashToken, newToken, type TokenPurpose } from './tokens';

export type Db = { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }> };

export const normalizeEmail = (e: string) => e.trim().toLowerCase();

export type LoginResult =
  | { ok: true; userId: string }
  | { ok: false; reason: 'invalid' | 'locked' };

async function log(db: Db, userId: string | null, action: string, detail: Record<string, unknown> = {}) {
  await db.query('INSERT INTO activity_log (user_id, action, detail) VALUES ($1, $2, $3)', [userId, action, detail]);
}

/** Имэйл + нууц үгээр нэвтрэх. Бүх алдаа «invalid» (имэйл байгаа эсэхийг задруулахгүй), зөвхөн түгжигдсэн үед «locked». */
export async function authenticate(db: Db, emailInput: string, password: string, now = new Date()): Promise<LoginResult> {
  const email = normalizeEmail(emailInput);
  const u = (
    await db.query(
      `SELECT id, password_hash, active, auth_provider, failed_attempts, locked_until
         FROM users WHERE email = $1`,
      [email],
    )
  ).rows[0] as
    | { id: string; password_hash: string | null; active: boolean; auth_provider: string; failed_attempts: number; locked_until: Date | null }
    | undefined;

  const hash = u && u.active && u.auth_provider === 'local' ? u.password_hash : null;
  const matches = await verifyPassword(password, hash); // байхгүй хэрэглэгчид ч адил хугацаа зарцуулна

  if (!u) return { ok: false, reason: 'invalid' };
  const state = { failedAttempts: u.failed_attempts, lockedUntil: u.locked_until };
  if (isLocked(state, now)) {
    await log(db, u.id, 'login.locked');
    return { ok: false, reason: 'locked' };
  }
  if (!matches) {
    const next = afterFailure(state, now);
    await db.query('UPDATE users SET failed_attempts = $2, locked_until = $3 WHERE id = $1', [u.id, next.failedAttempts, next.lockedUntil]);
    await log(db, u.id, next.lockedUntil ? 'login.lockout' : 'login.failed');
    return { ok: false, reason: next.lockedUntil ? 'locked' : 'invalid' };
  }
  await db.query('UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = $2 WHERE id = $1', [u.id, now]);
  await log(db, u.id, 'login.ok');
  return { ok: true, userId: u.id };
}

/** Урилга эсвэл сэргээх токен үүсгэнэ. Түүхий токеныг (имэйлээр илгээх) буцаана; DB-д хэш л үлдэнэ. Өмнөх ашиглагдаагүй токенууд хүчингүй болно. */
export async function issueToken(db: Db, userId: string, purpose: TokenPurpose, now = new Date()): Promise<string> {
  const token = newToken();
  await db.query('UPDATE password_tokens SET used_at = $2 WHERE user_id = $1 AND used_at IS NULL', [userId, now]);
  await db.query('INSERT INTO password_tokens (token_hash, user_id, purpose, expires_at) VALUES ($1, $2, $3, $4)', [
    hashToken(token),
    userId,
    purpose,
    expiryFor(purpose, now),
  ]);
  await log(db, userId, `token.${purpose}`);
  return token;
}

/** Нууц үг сэргээх хүсэлт: имэйл бүртгэлтэй, идэвхтэй бол токен буцаана, үгүй бол null (дуудагч хоёр тохиолдолд ижил хариу өгнө). */
export async function requestReset(db: Db, emailInput: string, now = new Date()): Promise<{ userId: string; token: string } | null> {
  const u = (await db.query(`SELECT id FROM users WHERE email = $1 AND active AND auth_provider = 'local'`, [normalizeEmail(emailInput)])).rows[0] as
    | { id: string }
    | undefined;
  return u ? { userId: u.id, token: await issueToken(db, u.id, 'reset', now) } : null;
}

export type SetPasswordResult = { ok: true; userId: string } | { ok: false; reason: 'token' | PolicyError };

/** Токеноор нууц үг тавина (анхны тохиргоо эсвэл сэргээх). Токен нэг удаагийнх; амжилттай бол хаалтыг цуцална. */
export async function setPasswordWithToken(db: Db, token: string, password: string, now = new Date()): Promise<SetPasswordResult> {
  const row = (
    await db.query(
      `SELECT t.token_hash, t.user_id, u.email FROM password_tokens t JOIN users u ON u.id = t.user_id
        WHERE t.token_hash = $1 AND t.used_at IS NULL AND t.expires_at > $2 AND u.active`,
      [hashToken(token), now],
    )
  ).rows[0] as { token_hash: string; user_id: string; email: string } | undefined;
  if (!row) return { ok: false, reason: 'token' };
  const errs = checkPassword(password, row.email);
  if (errs.length) return { ok: false, reason: errs[0] };

  const hash = await hashPassword(password);
  // Нэг удаагийн: зэрэг хоёр хүсэлтээс зөвхөн нэг нь used_at-ийг NULL-аас өөрчилнө.
  const claimed = await db.query('UPDATE password_tokens SET used_at = $2 WHERE token_hash = $1 AND used_at IS NULL', [row.token_hash, now]);
  if (!claimed.rowCount) return { ok: false, reason: 'token' };
  await db.query('UPDATE users SET password_hash = $2, failed_attempts = 0, locked_until = NULL WHERE id = $1', [row.user_id, hash]);
  await log(db, row.user_id, 'password.set');
  return { ok: true, userId: row.user_id };
}

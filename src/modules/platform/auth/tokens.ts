// Урилга, нууц үг сэргээх токен. DB-д зөвхөн sha256 хэш хадгалагдана (DB алдагдсан ч токен ашиглагдахгүй).
import { createHash, randomBytes } from 'node:crypto';

export type TokenPurpose = 'invite' | 'reset';
// Урилга 72 цаг (санал, docs/03-security.md), сэргээх холбоос богино.
export const TOKEN_HOURS: Record<TokenPurpose, number> = { invite: 72, reset: 1 };

export const newToken = () => randomBytes(32).toString('base64url');
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const expiryFor = (purpose: TokenPurpose, now = new Date()) =>
  new Date(now.getTime() + TOKEN_HOURS[purpose] * 3_600_000);

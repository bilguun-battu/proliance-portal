// Нууц үгийн бодлого ба хэш. Цэвэр (DB, Next-гүй) тул тестлэгдэнэ.
import bcrypt from 'bcryptjs';

const ROUNDS = 12;
export const MIN_LENGTH = 10;

export type PolicyError = 'short' | 'weak' | 'email';

/** Нууц үгийн шаардлага: 10+ тэмдэгт, үсэг ба тоо хоёулаа, имэйлтэй ижил биш. Хоосон массив = зөв. */
export function checkPassword(password: string, email = ''): PolicyError[] {
  const errs: PolicyError[] = [];
  if (password.length < MIN_LENGTH) errs.push('short');
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) errs.push('weak');
  if (email && password.toLowerCase() === email.toLowerCase()) errs.push('email');
  return errs;
}

export const hashPassword = (password: string) => bcrypt.hash(password, ROUNDS);

// Байхгүй хэрэглэгчид ч адил хугацаа зарцуулахын тулд (имэйл таах халдлага) хуурамч хэштэй харьцуулна.
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', ROUNDS);

export async function verifyPassword(password: string, hash: string | null): Promise<boolean> {
  const ok = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return hash !== null && ok;
}

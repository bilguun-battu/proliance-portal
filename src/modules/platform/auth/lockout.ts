// Олон буруу оролдлогод түр хаалт. Цэвэр логик.
export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

export type LockState = { failedAttempts: number; lockedUntil: Date | null };

export const isLocked = (s: LockState, now = new Date()) => s.lockedUntil !== null && s.lockedUntil > now;

/** Буруу оролдлогын дараах шинэ төлөв. Хаалт дууссан бол тоолуурыг шинээр эхлүүлнэ. */
export function afterFailure(s: LockState, now = new Date()): LockState {
  const base = s.lockedUntil !== null && s.lockedUntil <= now ? 0 : s.failedAttempts;
  const failedAttempts = base + 1;
  return failedAttempts >= MAX_ATTEMPTS
    ? { failedAttempts: 0, lockedUntil: new Date(now.getTime() + LOCK_MINUTES * 60_000) }
    : { failedAttempts, lockedUntil: null };
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPassword, hashPassword, verifyPassword } from './password';
import { afterFailure, isLocked, LOCK_MINUTES, MAX_ATTEMPTS } from './lockout';
import { expiryFor, hashToken, newToken } from './tokens';
import { canViewSection, sectionsFor, SECTION_ROLES, type SectionId } from './access';
import { ROLES } from './roles';

test('нууц үгийн бодлого', () => {
  assert.deepEqual(checkPassword('abcdefghi1'), []);
  assert.ok(checkPassword('abc1').includes('short'));
  assert.ok(checkPassword('abcdefghijkl').includes('weak'));
  assert.ok(checkPassword('1234567890123').includes('weak'));
  assert.ok(checkPassword('Bat12345678', 'bat12345678').includes('email'));
  assert.deepEqual(checkPassword('Нууцүг12345'), []); // кирилл үсэг зөвшөөрнө
});

test('хэш: зөв нууц үг таарна, буруу таарахгүй, хэшгүй хэрэглэгч хэзээ ч таарахгүй', async () => {
  const h = await hashPassword('secret-pass-1');
  assert.notEqual(h, 'secret-pass-1');
  assert.ok(await verifyPassword('secret-pass-1', h));
  assert.ok(!(await verifyPassword('other', h)));
  assert.ok(!(await verifyPassword('anything', null)));
});

test('хаалт: MAX_ATTEMPTS-р түгжиж, хугацаа дуусвал тоолуурыг шинээр эхлүүлнэ', () => {
  const t = new Date('2026-01-01T00:00:00Z');
  let s = { failedAttempts: 0, lockedUntil: null as Date | null };
  for (let i = 0; i < MAX_ATTEMPTS - 1; i++) {
    s = afterFailure(s, t);
    assert.ok(!isLocked(s, t));
  }
  s = afterFailure(s, t);
  assert.ok(isLocked(s, t));
  assert.equal(s.lockedUntil!.getTime() - t.getTime(), LOCK_MINUTES * 60_000);
  const later = new Date(t.getTime() + (LOCK_MINUTES + 1) * 60_000);
  assert.ok(!isLocked(s, later));
  assert.equal(afterFailure(s, later).failedAttempts, 1);
});

test('токен: санамсаргүй, хэш нь тогтвортой, урилга 72 цаг', () => {
  assert.notEqual(newToken(), newToken());
  assert.equal(hashToken('a'), hashToken('a'));
  assert.notEqual(hashToken('a'), 'a');
  const t = new Date('2026-01-01T00:00:00Z');
  assert.equal(expiryFor('invite', t).getTime() - t.getTime(), 72 * 3_600_000);
});

test('цэс: харилцагчийн эрхүүд дотоод, админы хэсгийг үзэхгүй', () => {
  for (const role of ['COORDINATOR', 'LEARNER', 'BRAND_OWNER'] as const) {
    assert.ok(!canViewSection(role, 'admin'), role);
    assert.ok(!canViewSection(role, 'internal'), role);
    assert.ok(!canViewSection(role, 'training'), role);
  }
  assert.ok(!canViewSection('LEARNER', 'organization'));
  assert.ok(canViewSection('COORDINATOR', 'organization'));
  assert.ok(canViewSection('BRAND_OWNER', 'brand'));
  assert.ok(!canViewSection('COORDINATOR', 'brand'));
  assert.ok(!canViewSection('TRAINER', 'organization'));
});

test('ADMIN бүх хэсгийг үзнэ; эрх бүр дор хаяж нэг хэсэгтэй', () => {
  assert.deepEqual(sectionsFor('ADMIN').sort(), (Object.keys(SECTION_ROLES) as SectionId[]).sort());
  for (const r of ROLES) assert.ok(sectionsFor(r).length > 0, r);
});

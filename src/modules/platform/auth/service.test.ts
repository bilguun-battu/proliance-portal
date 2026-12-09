// DB-тэй тест: TEST_DATABASE_URL тохируулсан үед л ажиллана (хоосон PostgreSQL сан, migration хийгдсэн).
// Жишээ: TEST_DATABASE_URL=postgresql://... npm test
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { authenticate, issueToken, requestReset, setPasswordWithToken } from './service';
import { hashPassword } from './password';
import { MAX_ATTEMPTS } from './lockout';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL байхгүй';
let c: pg.Client;
const PW = 'correct-horse-9';

before(async () => {
  if (!url) return;
  c = new pg.Client({ connectionString: url });
  await c.connect();
});
after(async () => {
  if (c) await c.end();
});
beforeEach(async () => {
  if (!c) return;
  await c.query('TRUNCATE users, orgs, activity_log RESTART IDENTITY CASCADE');
});

async function mkUser(email = 'a@x.mn', over: { role?: string; active?: boolean; org?: boolean } = {}) {
  let orgId: string | null = null;
  if (over.org) orgId = ((await c.query(`INSERT INTO orgs (name) VALUES ('O') RETURNING id`)).rows[0] as { id: string }).id;
  const r = await c.query(
    `INSERT INTO users (email, name, role, org_id, password_hash, active) VALUES ($1, 'T', $2, $3, $4, $5) RETURNING id`,
    [email, over.role ?? 'ADMIN', orgId, await hashPassword(PW), over.active ?? true],
  );
  return (r.rows[0] as { id: string }).id;
}

test('зөв нууц үгээр нэвтэрнэ, имэйлийн том жижиг үсэг хамаарахгүй', { skip }, async () => {
  const id = await mkUser();
  assert.deepEqual(await authenticate(c, ' A@X.mn ', PW), { ok: true, userId: id });
});

test('буруу нууц үг, байхгүй имэйл, идэвхгүй хэрэглэгч нэг л «invalid»', { skip }, async () => {
  await mkUser('a@x.mn');
  await mkUser('off@x.mn', { active: false });
  for (const [e, p] of [['a@x.mn', 'wrong'], ['nobody@x.mn', PW], ['off@x.mn', PW]]) {
    assert.deepEqual(await authenticate(c, e, p), { ok: false, reason: 'invalid' }, e);
  }
});

test('5 буруу оролдлогын дараа зөв нууц үг ч түр хаагдана, хугацаа өнгөрсний дараа нээгдэнэ', { skip }, async () => {
  const id = await mkUser();
  const t0 = new Date('2026-01-01T00:00:00Z');
  for (let i = 0; i < MAX_ATTEMPTS; i++) await authenticate(c, 'a@x.mn', 'wrong', t0);
  assert.deepEqual(await authenticate(c, 'a@x.mn', PW, t0), { ok: false, reason: 'locked' });
  const later = new Date(t0.getTime() + 16 * 60_000);
  assert.deepEqual(await authenticate(c, 'a@x.mn', PW, later), { ok: true, userId: id });
});

test('урилгаар нууц үг тавина; токен нэг удаагийнх', { skip }, async () => {
  const id = ((await c.query(`INSERT INTO users (email, name, role) VALUES ('n@x.mn', 'N', 'ADMIN') RETURNING id`)).rows[0] as { id: string }).id;
  assert.deepEqual(await authenticate(c, 'n@x.mn', PW), { ok: false, reason: 'invalid' }, 'нууц үггүй хэрэглэгч нэвтэрч чадахгүй');
  const token = await issueToken(c, id, 'invite');
  assert.deepEqual(await setPasswordWithToken(c, token, PW), { ok: true, userId: id });
  assert.deepEqual(await setPasswordWithToken(c, token, PW), { ok: false, reason: 'token' });
  assert.equal((await authenticate(c, 'n@x.mn', PW)).ok, true);
});

test('урилга 72 цагийн дараа дуусна, сэргээх токен 1 цагийн дараа', { skip }, async () => {
  const id = await mkUser();
  const t0 = new Date('2026-01-01T00:00:00Z');
  const invite = await issueToken(c, id, 'invite', t0);
  assert.deepEqual(await setPasswordWithToken(c, invite, PW, new Date(t0.getTime() + 73 * 3_600_000)), { ok: false, reason: 'token' });
  const reset = await issueToken(c, id, 'reset', t0);
  assert.deepEqual(await setPasswordWithToken(c, reset, PW, new Date(t0.getTime() + 2 * 3_600_000)), { ok: false, reason: 'token' });
});

test('шинэ токен өмнөхийг хүчингүй болгоно; DB-д түүхий токен хадгалагдахгүй', { skip }, async () => {
  const id = await mkUser();
  const a = await issueToken(c, id, 'reset');
  const b = await issueToken(c, id, 'reset');
  assert.deepEqual(await setPasswordWithToken(c, a, PW + 'x1'), { ok: false, reason: 'token' });
  assert.equal((await c.query('SELECT 1 FROM password_tokens WHERE token_hash = $1', [b])).rowCount, 0);
  assert.equal((await setPasswordWithToken(c, b, PW + 'x1')).ok, true);
});

test('сул нууц үгийг татгалзаж, токеныг үрэхгүй; хаалт цуцлагдана', { skip }, async () => {
  const id = await mkUser();
  const token = await issueToken(c, id, 'reset');
  assert.deepEqual(await setPasswordWithToken(c, token, 'short1'), { ok: false, reason: 'short' });
  assert.deepEqual(await setPasswordWithToken(c, token, 'onlyletterslong'), { ok: false, reason: 'weak' });
  for (let i = 0; i < MAX_ATTEMPTS; i++) await authenticate(c, 'a@x.mn', 'wrong');
  assert.equal((await setPasswordWithToken(c, token, 'fresh-pass-77')).ok, true);
  assert.equal((await authenticate(c, 'a@x.mn', 'fresh-pass-77')).ok, true);
});

test('сэргээх хүсэлт: бүртгэлгүй имэйлд null', { skip }, async () => {
  await mkUser();
  assert.equal(await requestReset(c, 'nobody@x.mn'), null);
  assert.ok(await requestReset(c, 'A@x.mn'));
});

test('загварын шалгалт: харилцагчийн эрх байгууллагагүй бол бүртгэгдэхгүй', { skip }, async () => {
  await assert.rejects(mkUser('c@x.mn', { role: 'COORDINATOR' }));
  await mkUser('c2@x.mn', { role: 'COORDINATOR', org: true });
  await assert.rejects(mkUser('b@x.mn', { role: 'BRAND_OWNER' }));
});

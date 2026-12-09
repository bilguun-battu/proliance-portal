import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, type Role } from './auth/roles';
import { orgScope, brandScope, ownScope, canAccessOrg, canAccessBrand, type Principal } from './scope';

const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
const P = (role: Role, over: Partial<Principal> = {}): Principal => ({
  id: 'u1',
  role,
  orgId: null,
  brandId: null,
  adminOrgIds: null,
  ...over,
});

test('ADMIN бүх байгууллага, брэндийг харна', () => {
  assert.equal(orgScope(P('ADMIN'), 'org_id').sql, 'TRUE');
  assert.equal(brandScope(P('ADMIN'), 'brand_id').sql, 'TRUE');
  assert.ok(canAccessOrg(P('ADMIN'), A));
  assert.ok(canAccessBrand(P('ADMIN'), A));
});

test('харилцагчийн хариуцагч, суралцагч зөвхөн өөрийн байгууллагыг харна', () => {
  for (const role of ['COORDINATOR', 'LEARNER'] as const) {
    const p = P(role, { orgId: A });
    const c = orgScope(p, 'o.org_id', 3);
    assert.equal(c.sql, 'o.org_id = $3');
    assert.deepEqual(c.params, [A]);
    assert.ok(canAccessOrg(p, A));
    assert.ok(!canAccessOrg(p, B));
  }
});

test('байгууллагагүй харилцагчийн хэрэглэгч юуч харахгүй', () => {
  for (const role of ['COORDINATOR', 'LEARNER'] as const) {
    assert.equal(orgScope(P(role), 'org_id').sql, 'FALSE');
    assert.ok(!canAccessOrg(P(role), A));
  }
});

test('сургалтын админ: null бол бүгд, жагсаалттай бол зөвхөн тэр, хоосон бол юуч харахгүй', () => {
  assert.equal(orgScope(P('TRAINING_ADMIN', { adminOrgIds: null }), 'org_id').sql, 'TRUE');
  const scoped = P('TRAINING_ADMIN', { adminOrgIds: [A] });
  assert.equal(orgScope(scoped, 'org_id').sql, 'org_id = ANY($1::uuid[])');
  assert.deepEqual(orgScope(scoped, 'org_id').params, [[A]]);
  assert.ok(canAccessOrg(scoped, A));
  assert.ok(!canAccessOrg(scoped, B));
  const empty = P('TRAINING_ADMIN', { adminOrgIds: [] });
  assert.equal(orgScope(empty, 'org_id').sql, 'FALSE');
  assert.ok(!canAccessOrg(empty, A));
});

test('брэнд эзэмшигч зөвхөн өөрийн брэндийг харна, байгууллагын өгөгдлийг харахгүй', () => {
  const p = P('BRAND_OWNER', { brandId: A, orgId: B });
  assert.equal(brandScope(p, 'brand_id').sql, 'brand_id = $1');
  assert.deepEqual(brandScope(p, 'brand_id').params, [A]);
  assert.ok(canAccessBrand(p, A));
  assert.ok(!canAccessBrand(p, B));
  assert.equal(orgScope(p, 'org_id').sql, 'FALSE');
  assert.ok(!canAccessOrg(p, B));
});

test('брэндгүй брэнд эзэмшигч юуч харахгүй', () => {
  assert.equal(brandScope(P('BRAND_OWNER'), 'brand_id').sql, 'FALSE');
});

test('ADMIN-аас бусад эрх брэндийн хүрээнд шууд нэвтрэхгүй', () => {
  for (const role of ROLES) {
    if (role === 'ADMIN' || role === 'BRAND_OWNER') continue;
    assert.equal(brandScope(P(role, { brandId: A }), 'brand_id').sql, 'FALSE', role);
    assert.ok(!canAccessBrand(P(role, { brandId: A }), A), role);
  }
});

test('сургагч, дотоод ажилтан байгууллагын өгөгдөлд өгөгдмөлөөр хандахгүй', () => {
  for (const role of ['TRAINER', 'STAFF'] as const) {
    assert.equal(orgScope(P(role, { orgId: A }), 'org_id').sql, 'FALSE', role);
    assert.ok(!canAccessOrg(P(role, { orgId: A }), A), role);
  }
});

test('ownScope: ADMIN бүгд, бусад зөвхөн өөрийн мөр', () => {
  assert.equal(ownScope(P('ADMIN'), 'user_id').sql, 'TRUE');
  const c = ownScope(P('LEARNER'), 'user_id', 2);
  assert.equal(c.sql, 'user_id = $2');
  assert.deepEqual(c.params, ['u1']);
});

test('баганын нэрэнд SQL оруулах оролдлогыг татгалзана', () => {
  assert.throws(() => orgScope(P('ADMIN'), 'org_id; DROP TABLE users'));
  assert.throws(() => orgScope(P('LEARNER', { orgId: A }), "x' OR '1'='1"));
});

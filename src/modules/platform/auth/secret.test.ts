import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authSecret } from './secret';

const GOOD = 'a'.repeat(40);

test('production-д түлхүүр байхгүй бол алдаа', () => {
  assert.throws(() => authSecret({ NODE_ENV: 'production' }));
});
test('production-д богино эсвэл жишээ утга бол алдаа', () => {
  assert.throws(() => authSecret({ NODE_ENV: 'production', AUTH_SECRET: 'short' }));
  assert.throws(() => authSecret({ NODE_ENV: 'production', AUTH_SECRET: 'change-me-to-a-long-random-string-32chars' }));
});
test('production-д зөв түлхүүрийг зөвшөөрнө', () => {
  assert.equal(authSecret({ NODE_ENV: 'production', AUTH_SECRET: GOOD }).length, 40);
});
test('хөгжүүлэлтэд түлхүүргүй үед туршилтын утга', () => {
  assert.ok(authSecret({ NODE_ENV: 'development' }).length >= 32);
});

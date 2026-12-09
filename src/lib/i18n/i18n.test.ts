import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messages, translate, isLocale, type MessageKey } from './index';
import { ROLES } from '@/modules/platform/auth/roles';

test('en нь mn-тэй яг ижил түлхүүртэй', () => {
  assert.deepEqual(Object.keys(messages.en).sort(), Object.keys(messages.mn).sort());
});
test('хоосон орчуулга байхгүй', () => {
  for (const [loc, cat] of Object.entries(messages)) {
    for (const [k, v] of Object.entries(cat)) assert.ok(v.trim().length > 0, `${loc}:${k}`);
  }
});
test('эрх бүрт орчуулга байна', () => {
  for (const r of ROLES) assert.ok(`role.${r}` in messages.mn, r);
});
test('хувьсагч орлуулна, байхгүй хувьсагчийг хэвээр үлдээнэ', () => {
  assert.equal(translate('en', 'home.welcome', { name: 'Bat' }), 'Welcome, Bat');
  assert.equal(translate('mn', 'home.welcome'), 'Тавтай морил, {name}');
});
test('үл мэдэгдэх түлхүүр түлхүүрээрээ харагдана', () => {
  assert.equal(translate('mn', 'nope.key' as MessageKey), 'nope.key');
});
test('locale шалгалт', () => {
  assert.ok(isLocale('mn') && isLocale('en'));
  assert.ok(!isLocale('fr'));
});

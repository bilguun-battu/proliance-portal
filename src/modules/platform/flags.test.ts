import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLAG_DEFAULTS, isEnabled, isFlagKey, resolveFlags } from './flags';

test('[ӨБ] ба сонголтын боломжууд өгөгдмөлөөр унтраастай', () => {
  for (const [k, v] of Object.entries(FLAG_DEFAULTS)) {
    if (k.startsWith('ext.') || k.startsWith('opt.')) assert.equal(v, false, k);
  }
});
test('үндсэн модулиуд өгөгдмөлөөр асаастай', () => {
  const f = resolveFlags();
  for (const k of ['module.lms', 'module.support', 'module.engineer', 'module.hse'] as const) assert.ok(isEnabled(f, k), k);
});
test('override өгөгдмөл утгыг дарна, бусдыг хөндөхгүй', () => {
  const f = resolveFlags({ 'ext.events': true, 'module.hse': false });
  assert.ok(isEnabled(f, 'ext.events'));
  assert.ok(!isEnabled(f, 'module.hse'));
  assert.ok(!isEnabled(f, 'ext.quotes'));
});
test('үл мэдэгдэх түлхүүрийг таньдаггүй', () => {
  assert.ok(isFlagKey('ext.events'));
  assert.ok(!isFlagKey('ext.nope'));
});

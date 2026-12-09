import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAIN_NAV, SITE_SECTIONS, PRODUCT_CATEGORIES, navKey, pageTitleKey, pageLeadKey, categoryKey, path, isSiteSection } from './routes';
import { messages } from '@/lib/i18n';

test('хуудас бүрт орчуулга байна', () => {
  for (const s of SITE_SECTIONS) {
    for (const k of [pageTitleKey(s), pageLeadKey(s)]) assert.ok(k in messages.mn, k);
  }
  for (const s of MAIN_NAV) assert.ok(navKey(s) in messages.mn, s);
  for (const c of PRODUCT_CATEGORIES) assert.ok(categoryKey(c) in messages.mn, c);
});
test('цэс зөвхөн бүртгэлтэй хуудас заана', () => {
  for (const s of MAIN_NAV) assert.ok(isSiteSection(s));
});
test('path локалийн угтвар нэмнэ', () => {
  assert.equal(path('en', '/news'), '/en/news');
  assert.equal(path('mn'), '/mn');
  assert.equal(path('mn', '/'), '/mn');
});

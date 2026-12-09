import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n';
import { PRODUCT_CATEGORIES, SITE_SECTIONS } from '@/lib/site/routes';

const BASE = process.env.SITE_URL ?? 'https://proliance.mn';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', ...SITE_SECTIONS.map((s) => `/${s}`), ...PRODUCT_CATEGORIES.map((c) => `/products/${c}`)];
  return LOCALES.flatMap((l) =>
    paths.map((p) => ({
      url: `${BASE}/${l}${p}`,
      alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${BASE}/${x}${p}`])) },
    })),
  );
}

// Вэбсайтын хуудсын газрын зураг. Цэс, footer, sitemap, маршрут бүгд эндээс. docs/05-website.md
import type { Locale } from '@/lib/i18n';
import type { MessageKey } from '@/lib/i18n';

export const SITE_SECTIONS = ['about', 'products', 'services', 'training', 'news', 'partners', 'careers', 'contact', 'quote'] as const;
export type SiteSection = (typeof SITE_SECTIONS)[number];
export const isSiteSection = (v: string): v is SiteSection => (SITE_SECTIONS as readonly string[]).includes(v);

// Үндсэн цэс (дарааллаар). «Үнийн санал» нь толгойн товч тул цэсэнд байхгүй.
export const MAIN_NAV: readonly SiteSection[] = ['about', 'products', 'services', 'training', 'news', 'partners', 'careers', 'contact'];

// Бүтээгдэхүүний 4 чиглэл. Каталогийн бодит бүтэц 2-р үеэс ERP-ээс ирнэ; энэ нь зөвхөн орох байр.
export const PRODUCT_CATEGORIES = ['medical', 'japan', 'disinfection', 'service'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export const isProductCategory = (v: string): v is ProductCategory => (PRODUCT_CATEGORIES as readonly string[]).includes(v);

export const navKey = (s: SiteSection) => `nav.${s}` as MessageKey;
export const pageTitleKey = (s: SiteSection) => `page.${s}.title` as MessageKey;
export const pageLeadKey = (s: SiteSection) => `page.${s}.lead` as MessageKey;
export const categoryKey = (c: ProductCategory) => `catalog.category.${c}` as MessageKey;

/** Локалийн угтвартай зам: path('en', '/news') → '/en/news' */
export const path = (locale: Locale, p = '') => `/${locale}${p === '/' ? '' : p}`;

// Порталын нэвтрэх хуудас. Нэвтрэлтийн ажил (тусдаа thread) энэ замыг үүсгэнэ.
export const PORTAL_LOGIN_PATH = '/portal/login';

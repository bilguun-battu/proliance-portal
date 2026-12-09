// Орчуулга. Монгол (mn) үндсэн: байхгүй түлхүүр mn-ээс авна. Текстийг кодод шууд бичихгүй, энд түлхүүрээр авна.
import mn from './messages/mn.json';
import en from './messages/en.json';

export const LOCALES = ['mn', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'mn';

export type MessageKey = keyof typeof mn;
const catalogs: Record<Locale, Record<string, string>> = { mn, en };

export const isLocale = (v: unknown): v is Locale => typeof v === 'string' && (LOCALES as readonly string[]).includes(v);

export function translate(locale: Locale, key: MessageKey, vars: Record<string, string | number> = {}): string {
  const raw = catalogs[locale][key] ?? catalogs[DEFAULT_LOCALE][key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

export const messages = catalogs;

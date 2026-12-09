import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n';

// Локалийн угтваргүй хандалтыг /mn руу (эсвэл cookie-д хадгалсан хэл рүү) шилжүүлнэ.
// Портал, API, статик файлыг хөндөхгүй.
const SKIP = /^\/(_next|api|portal|login|forgot-password|set-password|brand|fonts|favicon\.ico|robots\.txt|sitemap\.xml)(\/|$)|\.[a-z0-9]+$/i;

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (SKIP.test(pathname)) return NextResponse.next();
  const first = pathname.split('/')[1];
  if ((LOCALES as readonly string[]).includes(first)) return NextResponse.next();
  const saved = req.cookies.get('locale')?.value;
  const locale = (LOCALES as readonly string[]).includes(saved ?? '') ? saved : DEFAULT_LOCALE;
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/((?!_next/static|_next/image).*)'] };

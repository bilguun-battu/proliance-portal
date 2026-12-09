'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LOCALES, type Locale } from '@/lib/i18n';

// Одоогийн хуудсыг нөгөө хэлээр нээнэ; сонголтыг cookie-д хадгална (proxy.ts уншина).
export function LangSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/(mn|en)(?=\/|$)/, '');
  return (
    <span className="lang-switch" role="group" aria-label={label}>
      {LOCALES.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? 'true' : undefined}
          onClick={() => { document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`; }}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </span>
  );
}

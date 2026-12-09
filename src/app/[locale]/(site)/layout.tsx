import { notFound } from 'next/navigation';
import { isLocale, translate } from '@/lib/i18n';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <a className="skip-link" href="#main">{translate(locale, 'site.skip')}</a>
      <Header locale={locale} />
      <main id="main">{children}</main>
      <Footer locale={locale} />
    </>
  );
}

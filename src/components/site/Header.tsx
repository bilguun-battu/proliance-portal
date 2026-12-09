import Link from 'next/link';
import Image from 'next/image';
import { translate, type Locale } from '@/lib/i18n';
import { MAIN_NAV, PORTAL_LOGIN_PATH, navKey, path } from '@/lib/site/routes';
import { Container, ButtonLink } from '@/components/ui';
import { LangSwitch } from './LangSwitch';

export function Header({ locale }: { locale: Locale }) {
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const links = MAIN_NAV.map((s) => (
    <Link key={s} href={path(locale, `/${s}`)}>{t(navKey(s))}</Link>
  ));
  return (
    <header className="site-header">
      <Container className="site-header__bar">
        <Link href={path(locale)} className="site-header__logo" aria-label={t('app.name')}>
          <Image src="/brand/logo-horizontal-crop.svg" alt="" width={200} height={31} priority />
        </Link>
        <nav className="site-nav site-nav--desktop" aria-label={t('site.mainNav')}>{links}</nav>
        <div className="site-header__actions">
          <LangSwitch locale={locale} label={t('site.langSwitch')} />
          <ButtonLink href={path(locale, '/quote')} variant="secondary">{t('site.quote')}</ButtonLink>
          <ButtonLink href={PORTAL_LOGIN_PATH}>{t('site.portal')}</ButtonLink>
        </div>
        <details className="site-menu">
          <summary aria-label={t('site.menu')}>{t('site.menu')}</summary>
          <nav className="site-nav site-nav--mobile" aria-label={t('site.mainNav')}>
            {links}
            <Link href={path(locale, '/quote')}>{t('site.quote')}</Link>
            <Link href={PORTAL_LOGIN_PATH}>{t('site.portal')}</Link>
            <LangSwitch locale={locale} label={t('site.langSwitch')} />
          </nav>
        </details>
      </Container>
    </header>
  );
}

import Link from 'next/link';
import Image from 'next/image';
import { translate, type Locale } from '@/lib/i18n';
import { MAIN_NAV, navKey, path } from '@/lib/site/routes';
import { Container } from '@/components/ui';
import { CONTACT, SOCIAL } from '@/lib/site/contact';

export function Footer({ locale }: { locale: Locale }) {
  const t = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(locale, k, v);
  return (
    <footer className="site-footer">
      <Container className="site-footer__grid">
        <div>
          <Image src="/brand/logo-horizontal-crop.svg" alt={t('app.name')} width={200} height={31} className="site-footer__logo" />
          <p>{t('app.tagline')}</p>
        </div>
        <nav aria-label={t('footer.sitemap')}>
          <h2>{t('footer.sitemap')}</h2>
          <ul>
            {MAIN_NAV.map((s) => (
              <li key={s}><Link href={path(locale, `/${s}`)}>{t(navKey(s))}</Link></li>
            ))}
          </ul>
        </nav>
        <address>
          <h2>{t('footer.contact')}</h2>
          <p><a href={`tel:${CONTACT.phoneTel}`}>{CONTACT.phone}</a></p>
          <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          <p>{t('footer.address')}</p>
          <p>
            {SOCIAL.map((x, i) => (
              <span key={x.key}>{i > 0 && ' · '}<a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a></span>
            ))}
          </p>
        </address>
      </Container>
      <Container className="site-footer__legal">
        <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
      </Container>
    </footer>
  );
}

import { notFound } from 'next/navigation';
import { isLocale, translate } from '@/lib/i18n';
import { PORTAL_LOGIN_PATH, PRODUCT_CATEGORIES, categoryKey, path } from '@/lib/site/routes';
import { ButtonLink, Card, Container, Placeholder, Section } from '@/components/ui';
import { NEWS } from '@/content/site-data';
import { NewsGrid } from '@/components/site/NewsCard';
import { PartnerLogos } from '@/components/site/PartnerLogos';

// Нүүр хуудас: docs/05-website.md-ийн бүтцийн араг ясыг дагана. Бодит зураг, онцлох бүтээгдэхүүн, мэдээг дараа нь холбоно.
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  return (
    <>
      <section className="hero">
        <Container>
          <h1>{t('home.hero.title')}</h1>
          <p className="hero__lead">{t('home.hero.lead')}</p>
          <div className="hero__actions">
            <ButtonLink href={path(locale, '/quote')}>{t('site.quote')}</ButtonLink>
            <ButtonLink href={PORTAL_LOGIN_PATH} variant="secondary">{t('site.portal')}</ButtonLink>
          </div>
        </Container>
      </section>

      <Section tone="soft">
        <dl className="stats">
          <div><dt>{t('home.stats.partners')}</dt><dd>20+</dd></div>
          <div><dt>{t('home.stats.installs')}</dt><dd>1300+</dd></div>
          <div><dt>{t('home.stats.customers')}</dt><dd>850+</dd></div>
        </dl>
      </Section>

      <Section title={t('home.directions.title')}>
        <div className="grid grid--4">
          {PRODUCT_CATEGORIES.map((c) => (
            <Card key={c} title={t(categoryKey(c))} href={path(locale, `/products/${c}`)} />
          ))}
        </div>
      </Section>

      <Section title={t('home.portal.title')} lead={t('home.portal.lead')} tone="brand">
        <ButtonLink href={PORTAL_LOGIN_PATH} variant="secondary">{t('site.portal')}</ButtonLink>
      </Section>

      <Section title={t('home.featured.title')}>
        <Placeholder>{t('catalog.slot')}</Placeholder>
      </Section>

      <Section title={t('home.brands.title')} tone="soft">
        <PartnerLogos />
      </Section>

      <Section title={t('home.news.title')}>
        <NewsGrid items={NEWS.slice(0, 3)} locale={locale} />
        <ButtonLink href={path(locale, '/news')} variant="secondary">{t('news.all')}</ButtonLink>
        <h3 className="section__sub">{t('home.awards.title')}</h3>
        <ul className="chips">
          {(['awards.iso', 'awards.taxpayer', 'awards.importer', 'awards.tech'] as const).map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}

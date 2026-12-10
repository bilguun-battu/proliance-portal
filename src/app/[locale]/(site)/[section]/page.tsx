import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { LOCALES, isLocale, translate } from '@/lib/i18n';
import { PRODUCT_CATEGORIES, SITE_SECTIONS, categoryKey, isSiteSection, pageLeadKey, pageTitleKey, path } from '@/lib/site/routes';
import { Card, Container, PageHeader, Placeholder } from '@/components/ui';
import { CONTACT } from '@/lib/site/contact';
import { ABOUT_GALLERY, ABOUT_MVV, ABOUT_TEXT, JOBS, NEWS, TIMELINE } from '@/content/site-data';
import { NewsGrid } from '@/components/site/NewsCard';
import { PartnerLogos } from '@/components/site/PartnerLogos';

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SITE_SECTIONS.map((section) => ({ locale, section })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; section: string }> }): Promise<Metadata> {
  const { locale, section } = await params;
  if (!isLocale(locale) || !isSiteSection(section)) return {};
  return { title: translate(locale, pageTitleKey(section)), description: translate(locale, pageLeadKey(section)) };
}

// Нийтлэг хуудас: гарчиг, тайлбар, агуулгын байр. Агуулга, форм, каталог хэсэг бүр өөрийн ажилд орно.
export default async function SectionPage({ params }: { params: Promise<{ locale: string; section: string }> }) {
  const { locale, section } = await params;
  if (!isLocale(locale) || !isSiteSection(section)) notFound();
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  return (
    <>
      <PageHeader title={t(pageTitleKey(section))} lead={t(pageLeadKey(section))} />
      <Container className="page-body">
        {section === 'products' ? (
          <>
            <div className="grid grid--4">
              {PRODUCT_CATEGORIES.map((c) => (
                <Card key={c} title={t(categoryKey(c))} href={path(locale, `/products/${c}`)} />
              ))}
            </div>
            <Placeholder>{t('catalog.slot')}</Placeholder>
          </>
        ) : section === 'contact' ? (
          <>
            <p><a href={`tel:${CONTACT.phoneTel}`}>{CONTACT.phone}</a></p>
            <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
            <p>{t('footer.address')}</p>
          </>
        ) : section === 'about' ? (
          <>
            <div className="gallery">
              {ABOUT_GALLERY.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" loading="lazy" />
              ))}
            </div>
            <div className="prose">{ABOUT_TEXT.map((p, i) => <p key={i}>{p}</p>)}</div>
            <h2 className="section__sub">{t('about.mission')}</h2>
            <div className="grid grid--4">
              {ABOUT_MVV.map((m) => (
                <Card key={m.label} title={m.label}>{m.text}</Card>
              ))}
            </div>
            <h2 className="section__sub">{t('about.history')}</h2>
            <ol className="timeline">
              {TIMELINE.map((x) => (
                <li key={x.year}><span className="timeline__year">{x.year}</span><span>{x.text}</span></li>
              ))}
            </ol>
          </>
        ) : section === 'news' ? (
          <>
            {locale !== 'mn' && <p className="article__note">{t('news.mnOnly')}</p>}
            <NewsGrid items={NEWS} locale={locale} />
          </>
        ) : section === 'partners' ? (
          <PartnerLogos />
        ) : section === 'careers' ? (
          <>
            <ul className="jobs">
              {JOBS.map((j) => (
                <li key={j.title}>
                  <div>
                    <h3>{j.title}</h3>
                    <p>{j.type} · {j.location} · {translate(locale, 'careers.salary', { amount: j.salary })}</p>
                  </div>
                  <a className="btn btn--secondary" href={j.href} target="_blank" rel="noopener noreferrer">{t('careers.apply')}</a>
                </li>
              ))}
            </ul>
            <p className="article__note">{t('careers.note')}</p>
          </>
        ) : (
          <Placeholder>{t('site.comingSoon')}</Placeholder>
        )}
      </Container>
    </>
  );
}

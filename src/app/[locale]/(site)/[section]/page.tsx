import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { LOCALES, isLocale, translate } from '@/lib/i18n';
import { PRODUCT_CATEGORIES, SITE_SECTIONS, categoryKey, isSiteSection, pageLeadKey, pageTitleKey, path } from '@/lib/site/routes';
import { Card, Container, PageHeader, Placeholder } from '@/components/ui';
import { CONTACT } from '@/lib/site/contact';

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
        ) : (
          <Placeholder>{t('site.comingSoon')}</Placeholder>
        )}
      </Container>
    </>
  );
}

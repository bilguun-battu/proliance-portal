import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { LOCALES, isLocale, translate } from '@/lib/i18n';
import { NEWS } from '@/content/site-data';
import { path } from '@/lib/site/routes';
import { ButtonLink, Container, PageHeader } from '@/components/ui';

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => NEWS.map((n) => ({ locale, slug: n.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = NEWS.find((n) => n.slug === slug);
  return item ? { title: item.title } : {};
}

export default async function NewsPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const item = NEWS.find((n) => n.slug === slug);
  if (!isLocale(locale) || !item) notFound();
  return (
    <>
      <PageHeader title={item.title} lead={`${item.date}${item.category ? ` · ${item.category}` : ''}`} />
      <Container className="page-body">
        <article className="article">
          {item.body.map((b, i) =>
            b.type === 'p' ? (
              <p key={i}>{b.text}</p>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={b.src} alt="" className="article__img" loading="lazy" />
            ),
          )}
          {locale !== 'mn' && <p className="article__note">{translate(locale, 'news.mnOnly')}</p>}
        </article>
        <ButtonLink href={path(locale, '/news')} variant="secondary">{translate(locale, 'news.back')}</ButtonLink>
      </Container>
    </>
  );
}

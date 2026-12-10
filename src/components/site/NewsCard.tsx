import Link from 'next/link';
import type { NewsItem } from '@/content/site-data';
import type { Locale } from '@/lib/i18n';
import { path } from '@/lib/site/routes';

// Мэдээний карт. Зураг public/site/ дотор статик файл тул next/image-ийн оновчлол хэрэггүй.
export function NewsCard({ item, locale }: { item: NewsItem; locale: Locale }) {
  return (
    <Link href={path(locale, `/news/${item.slug}`)} className="news-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.cover} alt="" className="news-card__img" loading="lazy" />
      <div className="news-card__body">
        <p className="news-card__meta">{item.date}{item.category ? ` · ${item.category}` : ''}</p>
        <h3 className="news-card__title">{item.title}</h3>
      </div>
    </Link>
  );
}

export function NewsGrid({ items, locale }: { items: NewsItem[]; locale: Locale }) {
  return (
    <ul className="news-grid">
      {items.map((n) => (
        <li key={n.slug}><NewsCard item={n} locale={locale} /></li>
      ))}
    </ul>
  );
}

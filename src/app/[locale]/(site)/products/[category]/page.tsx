import { notFound } from 'next/navigation';
import { LOCALES, isLocale, translate } from '@/lib/i18n';
import { PRODUCT_CATEGORIES, categoryKey, isProductCategory } from '@/lib/site/routes';
import { Container, PageHeader, Placeholder } from '@/components/ui';

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PRODUCT_CATEGORIES.map((category) => ({ locale, category })));
}

// Каталогийн жагсаалт: ангилал, шүүлтүүр, хайлтыг 2-р үеэс ERP-ийн өгөгдлөөр бөглөнө.
export default async function CategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale, category } = await params;
  if (!isLocale(locale) || !isProductCategory(category)) notFound();
  return (
    <>
      <PageHeader title={translate(locale, categoryKey(category))} />
      <Container className="page-body"><Placeholder>{translate(locale, 'catalog.slot')}</Placeholder></Container>
    </>
  );
}

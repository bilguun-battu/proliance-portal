import { notFound } from 'next/navigation';

// Бүтээгдэхүүний хуудас: бүтээгдэхүүн ERP-ээс ирэх тул одоохондоо бүгд 404.
// Холбох үед: slug-аар ERP-ээс уншиж, байгаа бол PageHeader, тайлбар, таб (үзүүлэлт, гарын авлага, SDS, сургалт, засвар)-ыг үзүүлнэ.
export default function ProductPage() {
  notFound();
}

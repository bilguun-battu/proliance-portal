// Бэлэн эсэх шалгалт: өгөгдлийн сантай холбогдож байгаа эсэх. Алдааны дэлгэрэнгүйг гадагш өгөхгүй.
import { one } from '@/modules/platform/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await one('SELECT 1');
    return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ status: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

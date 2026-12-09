// Амьд эсэх шалгалт (Docker/Coolify healthcheck). DB-д хүрэхгүй, нууц мэдээлэл буцаахгүй.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
}

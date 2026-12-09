import 'server-only';

// SMTP нийлүүлэгч (1-р сарын шийдвэр) сонгогдтол имэйл илгээхгүй. Хөгжүүлэлтэд холбоосыг серверийн лог руу бичнэ.
// Production-д токен лог руу ГАРАХГҮЙ (нууц холбоос).
export async function sendAuthLink(to: string, kind: 'invite' | 'reset', url: string): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    console.info(`[mail:${kind}] ${to} → ${url}`);
    return;
  }
  console.warn(`[mail:${kind}] SMTP тохируулаагүй тул ${to} руу илгээгдсэнгүй`);
}

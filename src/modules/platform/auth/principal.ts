import 'server-only';
import { all, one } from '../db';
import { isRole } from './roles';
import type { Principal } from '../scope';

type UserRow = { id: string; role: string; org_id: string | null; brand_id: string | null };

/**
 * Идэвхтэй хэрэглэгчийн эрхийн хүрээг DB-ээс ачаална. Хүрээг зөвхөн энэ функц тодорхойлно.
 * Сургалтын админ: хамрах хүрээний мөр (байгууллага, чиглэл) огт байхгүй бол хязгаарлалтгүй (LMS-ийн дүрэм),
 * байвал тэдгээр байгууллага + чиглэлд хамаарах байгууллагуудын нэгдэл.
 */
export async function loadPrincipal(userId: string): Promise<Principal | null> {
  const u = await one<UserRow>('SELECT id, role, org_id, brand_id FROM users WHERE id = $1 AND active', [userId]);
  if (!u || !isRole(u.role)) return null;

  let adminOrgIds: string[] | null = null;
  if (u.role === 'TRAINING_ADMIN') {
    const ids = await all<{ org_id: string }>(
      `SELECT org_id FROM admin_scope_orgs WHERE user_id = $1
       UNION
       SELECT o.id FROM orgs o JOIN admin_scope_sectors s ON s.sector_id = o.sector_id WHERE s.user_id = $1`,
      [u.id],
    );
    const hasRows = await one<{ n: number }>(
      `SELECT (SELECT count(*) FROM admin_scope_orgs WHERE user_id = $1)
            + (SELECT count(*) FROM admin_scope_sectors WHERE user_id = $1) AS n`,
      [u.id],
    );
    adminOrgIds = Number(hasRows?.n ?? 0) === 0 ? null : ids.map((r) => r.org_id);
  }
  return { id: u.id, role: u.role, orgId: u.org_id, brandId: u.brand_id, adminOrgIds };
}

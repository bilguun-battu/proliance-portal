// Байгууллага, брэндийн хүрээ. Query бүр эндээс WHERE нөхцөл авна; UI-д нуух нь хангалтгүй.
//
// Зарчим: ТОДОРХОЙ ЭРХГҮЙ БОЛ ХААНА. Хүрээ тодорхойгүй (org байхгүй, жагсаалт хоосон) бол `FALSE` буцаана.
// Энэ файл цэвэр (DB, Next-гүй) тул автомат тестээр шалгагдана.
import type { Role } from './auth/roles';

export type Principal = {
  id: string;
  role: Role;
  orgId: string | null;
  brandId: string | null;
  // Сургалтын админ: null = хязгаарлалтгүй (бүх байгууллага), массив = зөвхөн эдгээр байгууллага.
  // Хоосон массив = ХЯЗГААРЛАЛТГҮЙ БИШ, юуч харахгүй. «Мөр байхгүй бол бүгд» гэсэн LMS-ийн дүрмийг
  // loadPrincipal (principal.ts) нэг л газар хөрвүүлнэ.
  adminOrgIds: string[] | null;
};

export type Clause = { sql: string; params: unknown[] };

const ALL: Clause = { sql: 'TRUE', params: [] };
const NONE: Clause = { sql: 'FALSE', params: [] };

// `column` нь SQL-д шууд орох тул зөвхөн код доторх тогтмол нэр (хэрэглэгчийн оролт биш) байх ёстой.
const COLUMN_RE = /^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)?$/;
function col(column: string): string {
  if (!COLUMN_RE.test(column)) throw new Error(`Буруу багана: ${column}`);
  return column;
}

/** Байгууллагаар шүүх: `column` нь org_id байна. nextParam нь дараагийн `$n`-ийн дугаар. */
export function orgScope(p: Principal, column: string, nextParam = 1): Clause {
  const c = col(column);
  switch (p.role) {
    case 'ADMIN':
      return ALL;
    case 'TRAINING_ADMIN':
      if (p.adminOrgIds === null) return ALL;
      return p.adminOrgIds.length ? { sql: `${c} = ANY($${nextParam}::uuid[])`, params: [p.adminOrgIds] } : NONE;
    case 'COORDINATOR':
    case 'LEARNER':
      return p.orgId ? { sql: `${c} = $${nextParam}`, params: [p.orgId] } : NONE;
    default:
      // TRAINER, STAFF, BRAND_OWNER: байгууллагын өгөгдөлд нийтлэг эрх байхгүй.
      // Тусгай хэрэгцээг (жишээ нь сургагчийн өөрийн хуваарь) модуль өөрөө тодорхой бичнэ.
      return NONE;
  }
}

/** Брэндээр шүүх: `column` нь brand_id байна. Брэнд эзэмшигч зөвхөн өөрийн брэнд. */
export function brandScope(p: Principal, column: string, nextParam = 1): Clause {
  const c = col(column);
  switch (p.role) {
    case 'ADMIN':
      return ALL;
    case 'BRAND_OWNER':
      return p.brandId ? { sql: `${c} = $${nextParam}`, params: [p.brandId] } : NONE;
    default:
      return NONE;
  }
}

/** Өөрийн мөрөөр шүүх (жишээ нь суралцагч зөвхөн өөрийн явц). ADMIN бүгдийг харна. */
export function ownScope(p: Principal, column: string, nextParam = 1): Clause {
  const c = col(column);
  return p.role === 'ADMIN' ? ALL : { sql: `${c} = $${nextParam}`, params: [p.id] };
}

/** Тухайн байгууллагын нэг мөрийг үзэх/засах эрхтэй эсэх (id-аар хандах үед). */
export function canAccessOrg(p: Principal, orgId: string): boolean {
  switch (p.role) {
    case 'ADMIN':
      return true;
    case 'TRAINING_ADMIN':
      return p.adminOrgIds === null || p.adminOrgIds.includes(orgId);
    case 'COORDINATOR':
    case 'LEARNER':
      return p.orgId === orgId;
    default:
      return false;
  }
}

export function canAccessBrand(p: Principal, brandId: string): boolean {
  return p.role === 'ADMIN' || (p.role === 'BRAND_OWNER' && p.brandId === brandId);
}

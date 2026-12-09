// Эрхийн төрлүүд. docs/02-architecture.md «Эрхийн бүтэц»-тэй нийцнэ.
export const ROLES = [
  'ADMIN', // Proliance-ийн админ: бүгд
  'TRAINING_ADMIN', // сургалтын админ: оноосон чиглэл, байгууллагууд
  'TRAINER', // сургагч / инженер
  'COORDINATOR', // байгууллагын хариуцагч
  'LEARNER', // суралцагч / харилцагчийн ажилтан
  'BRAND_OWNER', // брэнд эзэмшигч (3-р үе)
  'STAFF', // дотоод ажилтан (Proliance)
] as const;

export type Role = (typeof ROLES)[number];

export const isRole = (v: unknown): v is Role => typeof v === 'string' && (ROLES as readonly string[]).includes(v);

// Харилцагчийн (гадаад) эрхүүд: зөвхөн өөрийн байгууллага эсвэл брэндийн хүрээнд
export const EXTERNAL_ROLES: readonly Role[] = ['COORDINATOR', 'LEARNER', 'BRAND_OWNER'];
export const isExternal = (role: Role) => EXTERNAL_ROLES.includes(role);

// Админ самбарт нэвтрэх эрхүүд
export const isStaffAdmin = (role: Role) => role === 'ADMIN' || role === 'TRAINING_ADMIN';

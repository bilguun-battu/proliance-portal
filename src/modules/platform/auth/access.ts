// Эрх бүрийн цэс, хэсэг. Зөвхөн ЦЭС/чиглүүлэлтэд; өгөгдлийн хамгаалалт нь scope.ts-ээр query бүрт.
import type { Role } from './roles';

export type SectionId = 'admin' | 'training' | 'teaching' | 'organization' | 'learning' | 'brand' | 'internal';

export const SECTION_ROLES: Record<SectionId, readonly Role[]> = {
  admin: ['ADMIN'],
  training: ['ADMIN', 'TRAINING_ADMIN'],
  teaching: ['ADMIN', 'TRAINER'],
  organization: ['ADMIN', 'COORDINATOR'],
  learning: ['ADMIN', 'TRAINING_ADMIN', 'TRAINER', 'COORDINATOR', 'LEARNER', 'STAFF'],
  brand: ['ADMIN', 'BRAND_OWNER'],
  internal: ['ADMIN', 'STAFF'],
};

export const sectionsFor = (role: Role): SectionId[] =>
  (Object.keys(SECTION_ROLES) as SectionId[]).filter((s) => SECTION_ROLES[s].includes(role));

export const canViewSection = (role: Role, section: SectionId) => SECTION_ROLES[section].includes(role);

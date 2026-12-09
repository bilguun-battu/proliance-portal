// Feature flag. Тохируулаагүй түлхүүр нь энд заасан анхны утгатай.
// [ӨБ] (өргөтгөсөн багц) боломжууд өгөгдмөлөөр унтраастай, үндсэн багцаас хамааралгүй.
export const FLAG_DEFAULTS = {
  // Модулиуд (docs/08-module-map.md)
  'module.lms': true,
  'module.support': true,
  'module.engineer': true,
  'module.hse': true,
  // [ӨБ] 1-р үе
  'ext.events': false,
  'ext.messenger': false,
  // [ӨБ] 2-р үе
  'ext.equipment_passport': false,
  'ext.lot_notices': false,
  'ext.install_act': false,
  'ext.job_applications': false,
  // [ӨБ] 3-р үе
  'ext.quotes': false,
  'ext.contracts': false,
  'ext.org_dashboard': false,
  'ext.pwa_push': false,
  // Сонголт (тусдаа үнэтэй)
  'opt.online_payment': false,
  'opt.excel_orders': false,
  'opt.portal_english': false,
} as const;

export type FlagKey = keyof typeof FLAG_DEFAULTS;
export const isFlagKey = (k: string): k is FlagKey => k in FLAG_DEFAULTS;

export type FlagOverrides = Partial<Record<FlagKey, boolean>>;

export function resolveFlags(overrides: FlagOverrides = {}): Record<FlagKey, boolean> {
  return { ...FLAG_DEFAULTS, ...overrides };
}

export const isEnabled = (flags: Record<FlagKey, boolean>, key: FlagKey) => flags[key] === true;

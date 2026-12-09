import 'server-only';
import { all, run } from './db';
import { isFlagKey, resolveFlags, type FlagKey, type FlagOverrides } from './flags';

export async function getFlags(): Promise<Record<FlagKey, boolean>> {
  const rows = await all<{ key: string; enabled: boolean }>('SELECT key, enabled FROM feature_flags');
  const overrides: FlagOverrides = {};
  for (const r of rows) if (isFlagKey(r.key)) overrides[r.key] = r.enabled;
  return resolveFlags(overrides);
}

export async function setFlag(key: FlagKey, enabled: boolean) {
  await run(
    `INSERT INTO feature_flags (key, enabled) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET enabled = EXCLUDED.enabled, updated_at = now()`,
    [key, enabled],
  );
}

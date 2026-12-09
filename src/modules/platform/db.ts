import 'server-only';
import { Pool, type PoolClient } from 'pg';

const g = globalThis as unknown as { __pgPool?: Pool };
export const pool = g.__pgPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
if (process.env.NODE_ENV !== 'production') g.__pgPool = pool;

type Q = Pick<Pool, 'query'> | PoolClient;

export async function all<T = Record<string, unknown>>(sql: string, params: unknown[] = [], c: Q = pool): Promise<T[]> {
  return (await c.query(sql, params)).rows as T[];
}

export async function one<T = Record<string, unknown>>(sql: string, params: unknown[] = [], c: Q = pool): Promise<T | null> {
  return (await all<T>(sql, params, c))[0] ?? null;
}

export async function run(sql: string, params: unknown[] = [], c: Q = pool): Promise<number> {
  return (await c.query(sql, params)).rowCount ?? 0;
}

export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}

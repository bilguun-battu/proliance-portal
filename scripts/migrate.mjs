// db/migrations доторх .sql файлуудыг дарааллаар нэг удаа ажиллуулна: npm run db:migrate
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from './env.mjs';
import { connect } from './db-util.mjs';

loadEnv();
const dir = path.join(process.cwd(), 'db', 'migrations');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
const client = await connect();
try {
  await client.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
  );
  const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
  for (const f of files) {
    if (done.has(f)) continue;
    await client.query('BEGIN');
    try {
      await client.query(fs.readFileSync(path.join(dir, f), 'utf8'));
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [f]);
      await client.query('COMMIT');
      console.log('Ажилласан: ' + f);
    } catch (e) {
      await client.query('ROLLBACK');
      throw new Error(`${f}: ${e.message}`);
    }
  }
} catch (e) {
  console.error('\n✖ Migration алдаа: ' + e.message + '\n');
  process.exit(1);
}
await client.end();
console.log('Өгөгдлийн сан бэлэн боллоо.');

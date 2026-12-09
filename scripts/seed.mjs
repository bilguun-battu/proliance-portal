// Анхны админ. Давтан ажиллуулахад аюулгүй: админ аль хэдийн байвал юу ч өөрчлөхгүй.
// ADMIN_EMAIL, ADMIN_PASSWORD (10+ тэмдэгт, үсэг+тоо) .env эсвэл орчноос. npm run db:seed
import bcrypt from 'bcryptjs';
import { loadEnv } from './env.mjs';
import { connect } from './db-util.mjs';

loadEnv();
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const bad =
  !email ? 'ADMIN_EMAIL хоосон'
  : password.length < 10 || !/\p{L}/u.test(password) || !/\d/.test(password) || /change-me/i.test(password)
    ? 'ADMIN_PASSWORD сул эсвэл жишээ утгатай (10+ тэмдэгт, үсэг ба тоо, "change-me" биш)'
    : null;
if (bad) {
  console.error(`\n✖ Seed хийгдсэнгүй: ${bad}. "npm run setup" нь санамсаргүй нууц үгтэй .env үүсгэнэ.\n`);
  process.exit(1);
}
const c = await connect();
try {
  const exists = await c.query(`SELECT 1 FROM users WHERE role = 'ADMIN' LIMIT 1`);
  if (exists.rowCount) {
    console.log('Админ аль хэдийн байна, өөрчлөөгүй.');
  } else {
    const hash = await bcrypt.hash(password, 12);
    await c.query(
      `INSERT INTO users (email, name, role, password_hash) VALUES ($1, 'Админ', 'ADMIN', $2)`,
      [email, hash],
    );
    console.log(`Анхны админ үүслээ: ${email}`);
  }
} finally {
  await c.end();
}

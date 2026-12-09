// .env байхгүй бол .env.example-ээс үүсгэж, нууц утгуудыг санамсаргүй болгоно: npm run setup
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const file = path.join(root, '.env');
if (fs.existsSync(file)) {
  console.log('.env аль хэдийн байна, өөрчлөөгүй.');
  process.exit(0);
}
const rand = (n) => crypto.randomBytes(n).toString('hex');
let s = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
s = s
  .replace(/^AUTH_SECRET=.*$/m, `AUTH_SECRET=${rand(32)}`)
  .replace(/^CRON_SECRET=.*$/m, `CRON_SECRET=${rand(16)}`)
  .replace(/^DB_PASSWORD=.*$/m, `DB_PASSWORD=${rand(12)}`)
  .replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${rand(10)}`);
const pw = s.match(/^DB_PASSWORD=(.*)$/m)[1];
s = s.replace(/^DATABASE_URL=.*$/m, `DATABASE_URL=postgresql://proliance:${pw}@localhost:5432/proliance_portal`);
fs.writeFileSync(file, s);
console.log('.env үүслээ (нууц утгууд санамсаргүй). ADMIN_PASSWORD-ийг .env-ээс харна уу.');

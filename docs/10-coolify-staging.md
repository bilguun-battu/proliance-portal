# Туршилтын (staging) орчин: Contabo VPS + Coolify

Deploy-г Coolify өөрөө репогоос татаж хийнэ. GitHub Actions ашиглахгүй (`CLAUDE.md`).

## Файлууд
- `docker-compose.coolify.yml`: `app` (Next.js) + `db` (PostgreSQL 16). Порт нээхгүй, Coolify-ийн прокси домэйн ба HTTPS өгнө.
- `Dockerfile`: `HEALTHCHECK` нь `/api/health` шалгана. Асахдаа `wait-db` → `migrate` → `server.js`.
- `/api/health` (амьд), `/api/ready` (өгөгдлийн сан холбогдсон, эс бол 503).
- Нууц утга: `.env` репод орохгүй. Coolify-д оруулна (`.env.example` загвар).

## Bilguun-ы хийх алхам (Coolify дээр)
1. **Домэйн**: DNS-д `staging.proliance.mn` (эсвэл өөр дэд домэйн) A бичлэгийг Contabo VPS-ийн IP руу заана. (Домэйнээ надад хэлнэ.)
2. **GitHub холболт**: Coolify → Sources → GitHub App нэмж `bilguun-battu/proliance-portal` репод эрх өгнө (эсвэл Deploy Key).
3. **Төсөл**: Projects → New → Environment `staging` → **New Resource → Docker Compose** (Git repository-оос).
   - Repository: `bilguun-battu/proliance-portal`, Branch: `main` (эсвэл staging-д ашиглах branch).
   - Compose file: `/docker-compose.coolify.yml`.
4. **Домэйн оноох**: `app` үйлчилгээнд `https://staging.proliance.mn:3000` гэж оруулна (порт 3000 нь апп-ын порт). `db`-д домэйн өгөхгүй. Let's Encrypt HTTPS автоматаар.
5. **Environment Variables** (Coolify → Environment Variables), нууц утгыг өөрөө үүсгэнэ:
   - `DB_PASSWORD`: санамсаргүй 24+ тэмдэгт
   - `AUTH_SECRET`: 32+ санамсаргүй тэмдэгт (`openssl rand -hex 32`); `change-me` агуулбал апп асахгүй
   - `APP_URL`: `https://staging.proliance.mn`
   - `SERVER_ACTIONS_ORIGINS`: `staging.proliance.mn`
   - `CRON_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (анхны админ, нэвтрэлтийн ажил орсны дараа хэрэгтэй)
   - SMTP/SMS хоосон байж болно (лог руу бичнэ)
6. **Deploy** дарна. Эхний build 3-5 минут. Logs-д `Өгөгдлийн сан бэлэн боллоо.` харагдана.
7. **Шалгах**: `https://staging.proliance.mn/api/health` → `{"status":"ok"}`, `/api/ready` → `{"status":"ok"}`.
8. **Автомат deploy (сонголт)**: Resource → Webhooks → GitHub webhook-ийн URL-ийг репогийн Settings → Webhooks-д нэмнэ (secret-тэй). Эс бол Deploy-г гараар дарна.
9. **Нөөцлөлт**: Coolify дээр `db` үйлчилгээний volume (`pgdata`)-ийн нөөцлөлтийг (Backups) тохируулна. `uploads` volume-ийг мөн.

## Анхаарах
- Staging нь жинхэнэ өгөгдөлгүй. Нэвтрэлт нэмэгдэх хүртэл зөвхөн нүүр хуудас харагдана.
- Нэг VPS дээр Coolify өөр апп ажиллуулж байвал RAM-ийг шалга: Next.js build ~2GB хэрэглэнэ (swap нэмэх нь аюулгүй).
- `db`-ийн порт гадагш нээгдэхгүй. Локал `docker-compose.yml` (5432 нээсэн) staging-д ашиглахгүй.
- ERP холболт (Odoo) staging-д байхгүй: 1-р үе ERP-гүй ажиллана.

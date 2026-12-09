# Төлөв ба хүлээлгэн өгөх тэмдэглэл (2026-12-09)

Шинэ session эхлэхэд `CLAUDE.md`-ийн дараа энийг унш. Шийдвэр өөрчлөгдөхөд шинэчил.

## Ажиллах хэв маяг
- Чат нь **координатор**: богино асуултад өөрөө хариулна, том ажил бүрийг тусдаа session-д өгч хянана, дүнг нэг мөрөөр хэлнэ. Session эхлүүлэхээсээ өмнө хэрэглэгчид хэлнэ.
- Session бүр өөр хавтас дээр ажиллана (давхцахгүй). Git суусны дараа тусдаа branch/worktree.
- «Proliance ERP» нэртэй session нь өөр ажил, түүнд хүрэхгүй.
- Хэрэглэгч Монголоор (заримдаа латин үсгээр) бичдэг.

## Хийгдсэн
- `docs/` бүх баримт; `docs/07-erp-questions.md` (ERP-ийн хөгжүүлэгчид имэйлээр явуулсан, хариу хүлээгдэж байна); `docs/08-module-map.md` (LMS→модуль, таамаглалаар батлагдсан).
- `branding/` (лого, Gilroy фонт, брэндийн PDF). Лого, фонт `public/` руу хуулагдсан. Үндсэн өнгө `#1F3855`; брэндийн PDF-ээс бусад өнгийг гаргаагүй.
- ProlianceLMS-ийн код: `../lms-source/extracted` (Next.js 16, `pg` шууд, jose JWT, 70 гаруй хүснэгт). Шилжүүлэх эх сурвалж.
- Суурь (`0. Эхлүүлэлт`): Next.js 16.4.2 төсөл, `db/migrations/0001_platform.sql` (`source`/`erp_id`-тэй), `src/modules/platform` (эрх, хүрээ `scope.ts`, сесс, flag), `src/lib/i18n` (mn/en), Docker. lint, typecheck, 24 тест тэнцсэн.

- Build засагдсан (2026-12-09): `npm audit` бодит эмзэг байдал олсон (next 16.4.2: 7 moderate, zod 3: 1 high). `next` 16.5.1, `zod` 4.6.7 болгосон (zod кодод ашиглагдаагүй тул эвдрэлгүй). `npm audit` 0, `npm run check` ногоон.

## Шийдэгдээгүй
1. (шийдэгдсэн, дээрхийг үз)
2. (шийдэгдсэн) Git суусан, `main` нь `https://github.com/bilguun-battu/proliance-portal.git`-д push хийгдсэн (2026-12-09). Хэрэглэгч локалаар ажиллуулдаггүй, цаашдын ажил cloud session-д, deploy Coolify-оор. Хэрэглэгч GitHub дээр ажиллуулахаар шийдсэн тул эхлээд repo үүсгэж, локал хавтсыг push хийх хэрэгтэй (доорх «GitHub дээр ажиллах нөхцөл»). Локал git: `winget install --id Git.Git -e --source winget`, апп-аа дахин нээнэ; pre-commit hook (`npm run check`) сонголт.
3. ERP-ийн хөгжүүлэгчийн хариулт (OpenAPI, `lib/erp` интерфейс, mock ERP үүнээс хойш).
4. 1-р сарын эхэнд: сервер, SMTP/SMS нийлүүлэгч, 2 шатлалт (имэйл код эсвэл TOTP).

## GitHub дээр (cloud) ажиллах нөхцөл
Хэрэглэгч шинэ project-ийг локал биш, GitHub repo дээр ажиллуулна. Үүнээс гарах зүйл:
- **Cloud session зөвхөн repo-д commit хийгдсэн зүйлийг харна.** Локал хавтсын `docs/`, `src/`, `public/` бүгдийг эхлээд repo-д commit, push хийх ёстой (энэ нь «git суулгах»-ын шаардлагыг GitHub талд шийднэ, ямар ч байсан эхний push-ийг хэн нэгэн хийх хэрэгтэй).
- **`lms-source/` repo-д орохгүй** (`.gitignore`-д байгаа). LMS-ийн эх код GitHub дээр `github.com/bilguun-battu/proliance-lms` repo-д байгаа (`CLAUDE.md`), cloud session тэндээс шууд уншина. Зөвхөн тэр repo-д хандах эрх, одоогийн `main` нь zip (`proliance-lms-v32`)-тэй ижил эсэхийг шалгана. Зөрвөл `docs/08-module-map.md`-ийн зураглалыг дахин шалгана.
- **`branding/`**: лого (SVG), Gilroy фонт аль хэдийн `public/`-д орсон. 18MB-ийн брэндийн PDF, zip-үүдийг repo-д commit хийх эсэхийг шийд (хэмжээ том); өнгө, загварыг PDF-ээс гаргахад хэрэгтэй.
- **Нууц утга** (`.env`, SMTP/SMS түлхүүр, `AUTH_SECRET`) repo-д орохгүй. Cloud орчны нууц утгын тохиргоонд оруулна.
- **Өгөгдлийн сан**: одоо байгаа 24 тест цэвэр (DB-гүй). DB хэрэглэдэг тест (эрх, хүрээний бодит query) нэмэхэд cloud орчинд PostgreSQL хэрэгтэй, боломжтой эсэхийг эхэлж шалгана.
- **GitHub Actions-тэй андуурахгүй.** Cloud session нь CI биш. `.github/workflows/`-ийг үргэлж үүсгэхгүй (`CLAUDE.md`). Шалгалтыг session доторх `npm run check`-ээр хийнэ.
- **Санах ой** шинэ project-д дагаж шилжихгүй байж болно; энэ баримт, `docs/08-module-map.md`, `CLAUDE.md` нь үүнийг орлоно.

## Дараагийн алхам
Build ногоон болсны дараа:
- нэвтрэлт, seed (анхны админ) бичих;
- session-үүд: Odoo addon (`odoo-addons/`), вэбсайт (`src/app/(site)`), LMS (`src/modules/lms`), support/engineer/hse.

## Анхаарах
- GitHub Actions ашиглахгүй. Шалгалт `npm run check`.
- Эрхийн шалгалт сервер талд, query бүрт `scope.ts`-ээр (байгууллага, брэнд). Хүрээ тодорхойгүй бол `FALSE`.
- Харилцагчид харагдах текстэд AI, Claude-ийн тухай дурдахгүй.

## Нэвтрэлт (2026-12-09)
- `src/modules/platform/auth/`: `service.ts` (authenticate, issueToken, requestReset, setPasswordWithToken: DB холболтыг параметрээр авна, `server-only`-гүй тул бодит PostgreSQL дээр тестлэгдэнэ), `password.ts`, `lockout.ts`, `tokens.ts`, `access.ts` (эрх → цэсний хэсэг), `actions.ts` (server action), `session.ts` (JWT cookie).
- Эрх 7 (`roles.ts`): саналын 5 (ADMIN, TRAINING_ADMIN, TRAINER, COORDINATOR, LEARNER) + BRAND_OWNER (3-р үе) + STAFF. Хүрээ `scope.ts` өөрчлөгдөөгүй.
- Migration `0002_auth.sql`: `users.external_id` + `auth_provider` (SSO/OIDC-д бэлтгэл, ашиглагдахгүй), `orgs.external_id`, хаалтын талбарууд, токен хэшээр. COORDINATOR/LEARNER байгууллагагүй, BRAND_OWNER брэндгүй бүртгэгдэхгүй (CHECK, `NOT VALID`: хуучин мөрийг шалгахгүй).
- Seed: `npm run db:seed` (ADMIN_EMAIL/ADMIN_PASSWORD; админ байвал юу ч хийхгүй). Docker эхлэхэд автоматаар ажиллана.
- DB-тэй тест: `TEST_DATABASE_URL=… npm test` (**тэр сан дахь users, orgs, activity_log-ийг устгана**, зөвхөн хоосон туршилтын сан). Тохируулаагүй бол 9 тест алгасагдана.
- Хийгдээгүй: админы 2 шатлалт баталгаажуулалт, SMTP (одоо dev дээр холбоосыг лог руу бичнэ, production-д илгээхгүй), IP-аар хязгаарлалт, хэрэглэгч урих/удирдах UI.

## Вэбсайтын суурь (2026-12-09, branch claude/project-thread-nc9um8)
- Маршрут: `src/app/[locale]/(site)/...` (`/mn`, `/en`); угтваргүй хандалт `src/proxy.ts`-ээр `/mn` (эсвэл `locale` cookie) руу. Хуудсын газрын зураг `src/lib/site/routes.ts` (цэс, footer, sitemap эндээс).
- Загвар: `globals.css`-ийн токен + `src/components/ui`. Баталгаатай өнгө зөвхөн брэндийн PDF-ийнх (#1F3855, #FFFCF2, #808080); акцент өнгө хүлээгдэж байна.
- Каталог, мэдээ, форм бүгд байр (placeholder). Бүтээгдэхүүн ба мэдээний дэлгэрэнгүй хуудас одоо 404.
- `PORTAL_LOGIN_PATH = /login` (нэвтрэлтийн хуудас).
- Лого SVG 2000x2000 канвастай тул `*-crop.svg` хувилбар нэмсэн.

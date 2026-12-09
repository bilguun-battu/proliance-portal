-- Proliance Portal: платформын суурь хүснэгтүүд.
-- Харилцагч, бүтээгдэхүүн, тоног төхөөрөмж нь эхнээсээ source ('portal' | 'erp') ба erp_id-тай.
-- 1-р үед source = 'portal'; ERP-ийн анхны синкээр тулгагдсан мөр source = 'erp' болно.
-- PostgreSQL 13+

CREATE TABLE IF NOT EXISTS sectors (
  id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name  text NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS orgs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  reg_no        text,                 -- регистрийн дугаар (ТТД): ERP-тэй тулгах түлхүүр
  contact_name  text,
  phone         text,
  sector_id     uuid REFERENCES sectors(id) ON DELETE SET NULL,
  source        text NOT NULL DEFAULT 'portal' CHECK (source IN ('portal', 'erp')),
  erp_id        text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orgs_erp_id_chk CHECK (source = 'portal' OR erp_id IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS orgs_erp_id_uq ON orgs(erp_id) WHERE erp_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS orgs_reg_no_uq ON orgs(reg_no) WHERE reg_no IS NOT NULL;

CREATE TABLE IF NOT EXISTS brands (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name    text NOT NULL,
  source  text NOT NULL DEFAULT 'portal' CHECK (source IN ('portal', 'erp')),
  erp_id  text,
  CONSTRAINT brands_erp_id_chk CHECK (source = 'portal' OR erp_id IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS brands_erp_id_uq ON brands(erp_id) WHERE erp_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email          text NOT NULL UNIQUE,
  name           text NOT NULL,
  phone          text,
  position       text,
  role           text NOT NULL CHECK (role IN (
                   'ADMIN', 'TRAINING_ADMIN', 'TRAINER', 'COORDINATOR', 'LEARNER', 'BRAND_OWNER', 'STAFF')),
  org_id         uuid REFERENCES orgs(id) ON DELETE SET NULL,
  brand_id       uuid REFERENCES brands(id) ON DELETE SET NULL,
  password_hash  text,
  active         boolean NOT NULL DEFAULT true,
  source         text NOT NULL DEFAULT 'portal' CHECK (source IN ('portal', 'erp')),
  erp_id         text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_erp_id_chk CHECK (source = 'portal' OR erp_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS users_org_idx ON users(org_id);
CREATE UNIQUE INDEX IF NOT EXISTS users_erp_id_uq ON users(erp_id) WHERE erp_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS password_tokens (
  token       text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz
);

-- Сургалтын админы хамрах хүрээ. Мөр байхгүй бол хязгаарлалтгүй (LMS-тэй ижил); дүрмийг scope.ts-д тайлбарласан.
CREATE TABLE IF NOT EXISTS admin_scope_orgs (
  user_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id   uuid NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, org_id)
);
CREATE TABLE IF NOT EXISTS admin_scope_sectors (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sector_id  uuid NOT NULL REFERENCES sectors(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, sector_id)
);

CREATE TABLE IF NOT EXISTS product_categories (
  id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name  text NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code         text NOT NULL,
  name         text NOT NULL,
  category_id  uuid REFERENCES product_categories(id) ON DELETE SET NULL,
  brand_id     uuid REFERENCES brands(id) ON DELETE SET NULL,
  unit         text,
  source       text NOT NULL DEFAULT 'portal' CHECK (source IN ('portal', 'erp')),
  erp_id       text,
  CONSTRAINT products_erp_id_chk CHECK (source = 'portal' OR erp_id IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS products_code_uq ON products(code);
CREATE UNIQUE INDEX IF NOT EXISTS products_erp_id_uq ON products(erp_id) WHERE erp_id IS NOT NULL;

-- Байгууллага ямар бүтээгдэхүүнтэй вэ (1-р үед гараар/Excel-ээр)
CREATE TABLE IF NOT EXISTS org_products (
  org_id      uuid NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY (org_id, product_id)
);

-- Суурилуулсан тоног төхөөрөмж (сериалтай). 2-р үеэс ERP-ээс ирнэ.
CREATE TABLE IF NOT EXISTS equipment (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        uuid NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  product_id    uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  serial        text,
  location      text,
  installed_at  date,
  source        text NOT NULL DEFAULT 'portal' CHECK (source IN ('portal', 'erp')),
  erp_id        text,
  CONSTRAINT equipment_erp_id_chk CHECK (source = 'portal' OR erp_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS equipment_org_idx ON equipment(org_id);
CREATE UNIQUE INDEX IF NOT EXISTS equipment_erp_id_uq ON equipment(erp_id) WHERE erp_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS files (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  mime        text NOT NULL,
  size        bigint NOT NULL,
  path        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       text NOT NULL,
  body        text NOT NULL DEFAULT '',
  link        text,
  read_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS activity_log (
  id          bigserial PRIMARY KEY,
  user_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  action      text NOT NULL,
  target      text,
  detail      jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Feature flag: тохируулаагүй түлхүүр код доторх анхны утгаараа (flags.ts)
CREATE TABLE IF NOT EXISTS feature_flags (
  key         text PRIMARY KEY,
  enabled     boolean NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Нэвтрэлт: нууц үгийн хамгаалалт, урилга/сэргээх токен, гадаад (SSO/OIDC) танигч.
-- external_id нь ирээдүйн ERP (Odoo 18) SSO/OIDC-ийн `sub`-тай холбох талбар. Одоо ашиглагдахгүй, зөвхөн бэлтгэл.
-- (erp_id нь ERP-ийн бүртгэлийн ID; external_id нь нэвтрэлтийн танигч. Хоёр өөр ойлголт.)

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS external_id      text,
  ADD COLUMN IF NOT EXISTS auth_provider    text NOT NULL DEFAULT 'local' CHECK (auth_provider IN ('local', 'oidc')),
  ADD COLUMN IF NOT EXISTS failed_attempts  integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS locked_until     timestamptz,
  ADD COLUMN IF NOT EXISTS last_login_at    timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS users_external_id_uq ON users(auth_provider, external_id) WHERE external_id IS NOT NULL;

ALTER TABLE orgs ADD COLUMN IF NOT EXISTS external_id text;
CREATE UNIQUE INDEX IF NOT EXISTS orgs_external_id_uq ON orgs(external_id) WHERE external_id IS NOT NULL;

-- Токен хоосон хүснэгт байсан тул дахин зохионо: түлхүүрийг шууд биш, sha256 хэшээр хадгална.
DROP TABLE IF EXISTS password_tokens;
CREATE TABLE password_tokens (
  token_hash  text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose     text NOT NULL CHECK (purpose IN ('invite', 'reset')),
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX password_tokens_user_idx ON password_tokens(user_id);

-- Хэрэглэгчийн ID-аар байгууллага (org) заавал шаардлагатай эрхүүд: хүрээгүй хэрэглэгч юуч харахгүй (scope.ts),
-- гэхдээ бүртгэлийн үед буруу өгөгдөл үүсэхээс сэргийлнэ.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_scope_chk;
ALTER TABLE users ADD CONSTRAINT users_role_scope_chk CHECK (
  (role NOT IN ('COORDINATOR', 'LEARNER') OR org_id IS NOT NULL) AND
  (role <> 'BRAND_OWNER' OR brand_id IS NOT NULL)
) NOT VALID;

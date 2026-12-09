import { translate as t, type MessageKey } from '@/lib/i18n';
import { requirePrincipal } from '@/modules/platform/auth/session';
import { sectionsFor } from '@/modules/platform/auth/access';
import { logoutAction } from '@/modules/platform/auth/actions';
import { one } from '@/modules/platform/db';

export const dynamic = 'force-dynamic';

export default async function PortalHome() {
  const p = await requirePrincipal();
  const u = await one<{ name: string }>('SELECT name FROM users WHERE id = $1', [p.id]);
  return (
    <main style={{ maxWidth: 720, margin: '8vh auto', padding: '0 16px' }}>
      <h1>{t('mn', 'portal.title')}</h1>
      <p>{t('mn', 'home.welcome', { name: u?.name ?? '' })} · {t('mn', `role.${p.role}` as MessageKey)}</p>
      <h2 style={{ fontSize: 18 }}>{t('mn', 'portal.sections')}</h2>
      <ul>
        {sectionsFor(p.role).map((s) => (
          <li key={s}>{t('mn', `section.${s}` as MessageKey)}</li>
        ))}
      </ul>
      <form action={logoutAction}><button type="submit">{t('mn', 'nav.logout')}</button></form>
    </main>
  );
}

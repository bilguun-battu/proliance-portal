import Link from 'next/link';
import { redirect } from 'next/navigation';
import { translate as t } from '@/lib/i18n';
import { getPrincipal } from '@/modules/platform/auth/session';
import { loginAction } from '@/modules/platform/auth/actions';
import { AuthForm } from '../form';
import { AuthShell, authMessages } from '../auth-shell';

export default async function LoginPage() {
  if (await getPrincipal()) redirect('/portal');
  return (
    <AuthShell title={t('mn', 'auth.signin_title')}>
      <AuthForm
        action={loginAction}
        submit={t('mn', 'auth.signin')}
        messages={authMessages()}
        fields={[
          { name: 'email', type: 'email', label: t('mn', 'auth.email'), autoComplete: 'username' },
          { name: 'password', type: 'password', label: t('mn', 'auth.password'), autoComplete: 'current-password' },
        ]}
      />
      <p><Link href="/forgot-password">{t('mn', 'auth.forgot')}</Link></p>
    </AuthShell>
  );
}

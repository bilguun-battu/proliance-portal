import { translate as t } from '@/lib/i18n';
import { setPasswordAction } from '@/modules/platform/auth/actions';
import { AuthForm } from '../form';
import { AuthShell, authMessages } from '../auth-shell';

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = '' } = await searchParams;
  return (
    <AuthShell title={t('mn', 'auth.set_title')}>
      <AuthForm
        action={setPasswordAction}
        submit={t('mn', 'auth.set_save')}
        messages={authMessages()}
        hidden={{ token }}
        fields={[{ name: 'password', type: 'password', label: t('mn', 'auth.new_password'), autoComplete: 'new-password', hint: t('mn', 'auth.set_hint') }]}
        doneText={t('mn', 'auth.set_done')}
        doneLink={{ href: '/login', label: t('mn', 'auth.signin') }}
      />
    </AuthShell>
  );
}

import { translate as t } from '@/lib/i18n';
import { forgotAction } from '@/modules/platform/auth/actions';
import { AuthForm } from '../form';
import { AuthShell, authMessages } from '../auth-shell';

export default function ForgotPage() {
  return (
    <AuthShell title={t('mn', 'auth.forgot_title')}>
      <AuthForm
        action={forgotAction}
        submit={t('mn', 'auth.forgot_send')}
        messages={authMessages()}
        fields={[{ name: 'email', type: 'email', label: t('mn', 'auth.email'), autoComplete: 'username' }]}
        doneText={t('mn', 'auth.forgot_sent')}
        doneLink={{ href: '/login', label: t('mn', 'auth.back_to_login') }}
      />
    </AuthShell>
  );
}

import Image from 'next/image';
import { translate } from '@/lib/i18n';

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main style={{ maxWidth: 400, margin: '10vh auto', padding: '0 16px' }}>
      <Image src="/brand/logo-main.svg" alt={translate('mn', 'app.name')} width={160} height={88} priority />
      <h1 style={{ fontSize: 24, margin: '24px 0 16px' }}>{title}</h1>
      {children}
    </main>
  );
}

export const authMessages = (): Record<string, string> => ({
  'auth.error.invalid': translate('mn', 'auth.error.invalid'),
  'auth.error.locked': translate('mn', 'auth.error.locked'),
  'auth.error.token': translate('mn', 'auth.error.token'),
  'auth.error.short': translate('mn', 'auth.error.short'),
  'auth.error.weak': translate('mn', 'auth.error.weak'),
  'auth.error.email': translate('mn', 'auth.error.email'),
});

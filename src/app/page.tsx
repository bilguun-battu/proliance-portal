import Image from 'next/image';
import { translate } from '@/lib/i18n';

export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: '15vh auto', padding: '0 16px', textAlign: 'center' }}>
      <Image src="/brand/logo-main.svg" alt={translate('mn', 'app.name')} width={220} height={120} priority />
      <p style={{ color: 'var(--muted)', marginTop: 24 }}>{translate('mn', 'app.tagline')}</p>
    </main>
  );
}

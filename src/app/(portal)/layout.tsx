import type { Metadata, Viewport } from 'next';
import '../globals.css';
import { translate } from '@/lib/i18n';

export const metadata: Metadata = {
  title: translate('mn', 'app.name'),
  description: translate('mn', 'app.tagline'),
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}

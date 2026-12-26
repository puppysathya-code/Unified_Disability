import type { Metadata, Viewport } from 'next';
import { Noto_Sans, Noto_Sans_Tamil } from 'next/font/google';
import './globals.css';
import { A11yProvider } from '@/context/A11yContext';
import { PortalShell } from '@/components/PortalShell';

const notoSans = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans',
  display: 'swap'
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-tamil',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Tamil Nadu Inclusive Disability Welfare Portal',
  description:
    'Unified bilingual (Tamil & English) WCAG 2.2 AA/AAA accessible welfare portal for Persons with Disabilities across all 38 districts of Tamil Nadu.',
  manifest: '/manifest.webmanifest'
};

export const viewport: Viewport = {
  themeColor: '#0A3D62',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="standard"
      className={`${notoSans.variable} ${notoSansTamil.variable}`}
      suppressHydrationWarning
    >
      <body>
        <A11yProvider>
          <PortalShell>{children}</PortalShell>
        </A11yProvider>
      </body>
    </html>
  );
}

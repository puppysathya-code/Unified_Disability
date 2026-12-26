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
  title: {
    default: 'Thiranthunai Tamil Nadu | திறன்துணை தமிழ்நாடு',
    template: '%s — Thiranthunai Tamil Nadu'
  },
  description:
    'Thiranthunai Tamil Nadu (திறன்துணை தமிழ்நாடு): unified bilingual WCAG 2.2 AA/AAA portal for welfare schemes, 38 districts, legal library, opportunities, DPO/NGO directory, AI assistant, and protection complaints.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Thiranthunai Tamil Nadu',
  openGraph: {
    title: 'Thiranthunai Tamil Nadu | திறன்துணை தமிழ்நாடு',
    description:
      'Empowering Lives Through Inclusive Support — Unified bilingual portal for all 38 districts of Tamil Nadu.',
    images: [
      {
        url: '/images/thiranthunai-brand.jpg',
        width: 1200,
        height: 628,
        alt: 'Thiranthunai Tamil Nadu — Empowering Lives Through Inclusive Support'
      }
    ]
  }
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

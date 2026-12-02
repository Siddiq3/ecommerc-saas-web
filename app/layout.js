import { Plus_Jakarta_Sans, Urbanist } from 'next/font/google';
import './globals.css';
import { SITE, siteUrl, clientSiteConfig } from '../lib/site.js';
import { SiteConfigProvider } from '../components/SiteConfig.jsx';
import { RefCapture } from '../components/RefCapture.jsx';

/** Urbanist carries headlines (the same face as the StoreFlick app); Plus Jakarta Sans carries body copy. */
const display = Urbanist({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-urbanist',
  display: 'swap',
});

const body = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    type: 'website',
    locale: 'en_IN',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#e2511e',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50
                     focus:rounded-md focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <RefCapture />
        <SiteConfigProvider value={clientSiteConfig()}>{children}</SiteConfigProvider>
      </body>
    </html>
  );
}

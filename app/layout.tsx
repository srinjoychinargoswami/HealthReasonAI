import type { Metadata } from 'next';
import { Google_Sans, Google_Sans_Code } from 'next/font/google';
import { cn } from '@/lib/styling';
import { LanguageProvider } from '@/lib/language-context';
import './globals.css';

const googleSans = Google_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-google-sans',
  adjustFontFallback: false,
});

const googleSansCode = Google_Sans_Code({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-google-sans-code',
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: 'HealthReason - Healthcare Reasoning Engine',
  description: 'HealthReason: Your global healthcare reasoning partner. Reason through medical decisions with complete privacy using on-device AI. 100% private, no internet required.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'HealthReason',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport = {
  themeColor: '#6B73FF',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={cn('dark', googleSans.variable, googleSansCode.variable)}>
      <body suppressHydrationWarning className="font-sans">
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, DM_Sans, DM_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-instrument-serif',
  display: 'swap',
  style: ['normal', 'italic'],
  weight: '400',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-dm-mono',
  display: 'swap',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: {
    default: 'MENQUO — Digital menus for modern restaurants',
    template: '%s · MENQUO',
  },
  description:
    'MENQUO helps restaurants publish beautiful digital menus, generate QR codes, and manage their menu in seconds. Partners can onboard restaurants and earn recurring revenue.',
  metadataBase: new URL(process.env.BASE_URL || 'http://localhost:3000'),
  applicationName: 'MENQUO',
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fbf8f4',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <body className="min-h-[100dvh] bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['500', '600', '700', '800'],
});

// Editorial serif used for the marketing display headlines (Collage-style).
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  style: ['normal', 'italic'],
  weight: ['500', '600', '700'],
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
  themeColor: '#b35a1f',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-[100dvh] bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}

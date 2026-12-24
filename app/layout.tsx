import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Toaster } from '@/components/ui/toaster';
import { fontVariables } from './fonts';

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
    <html lang="en" className={fontVariables}>
      <body className="min-h-[100dvh] bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
import 'server-only';
import QRCode from 'qrcode';
import { getBaseUrl } from '@/lib/utils';

/** Stable QR target: /q/:id increments scans and redirects to the menu. */
export function qrTargetUrl(qrId: number) {
  return `${getBaseUrl()}/q/${qrId}`;
}

export async function qrDataUrlFor(url: string) {
  return QRCode.toDataURL(url, {
    width: 720,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#2B1A12',
      light: '#FFFFFF',
    },
  });
}

/** Direct public menu URL (used for staff invites / table links, not QR). */
export function publicMenuPath(slug: string, table?: string | null) {
  const base = `/r/${slug}`;
  return table ? `${base}?table=${encodeURIComponent(table)}` : base;
}

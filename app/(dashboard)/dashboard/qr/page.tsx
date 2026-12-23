import { QrManager, type QrDTO } from '@/components/menuquo/qr-manager';
import { PageHeader } from '@/components/menuquo/page-header';
import { requireWorkspace } from '@/lib/auth/access';
import { hasAccess } from '@/lib/auth/roles';
import { getRestaurantQrCodes } from '@/lib/data/workspace';
import { publicMenuUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'QR codes' };

export default async function QrPage() {
  const workspace = await requireWorkspace('view');
  const { restaurant, access } = workspace;
  const rows = await getRestaurantQrCodes(restaurant.id);
  const canEdit = hasAccess(access, 'edit');

  const qrs: QrDTO[] = rows.map((qr) => ({
    id: qr.id,
    type: qr.type,
    tableIdentifier: qr.tableIdentifier,
    label: qr.label,
    qrDataUrl: qr.qrDataUrl,
    scanCount: qr.scanCount,
    lastScannedAt: qr.lastScannedAt ? qr.lastScannedAt.toISOString() : null,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="QR codes"
        title="Scan. Browse. Enjoy."
        description="Download print-ready QR codes for your tables. Each code stays valid even when you update the menu."
      />
      <QrManager
        restaurant={{ name: restaurant.name, slug: restaurant.slug, status: restaurant.status }}
        qrs={qrs}
        publicUrl={publicMenuUrl(restaurant.slug)}
        canEdit={canEdit}
      />
    </div>
  );
}

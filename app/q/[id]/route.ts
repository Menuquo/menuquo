import { NextRequest, NextResponse } from 'next/server';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { qrCodes, restaurants } from '@/lib/db/schema';
import { requestBaseUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * Stable QR redirect: /q/:id increments the scan counter and forwards to the
 * restaurant's current public menu. Printed QR codes never need reprinting
 * when the menu slug changes.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const qrId = Number(id);

  const base = requestBaseUrl(request);

  if (!Number.isInteger(qrId) || qrId <= 0) {
    return NextResponse.redirect(new URL('/', base));
  }

  const rows = await db
    .select({
      qr: qrCodes,
      restaurant: restaurants,
    })
    .from(qrCodes)
    .innerJoin(restaurants, eq(qrCodes.restaurantId, restaurants.id))
    .where(
      and(
        eq(qrCodes.id, qrId),
        eq(qrCodes.isActive, true),
        isNull(restaurants.deletedAt)
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) {
    return NextResponse.redirect(new URL('/', base));
  }

  // Count the scan, but never let analytics failures block the redirect.
  try {
    await db
      .update(qrCodes)
      .set({
        scanCount: sql`${qrCodes.scanCount} + 1`,
        lastScannedAt: new Date(),
      })
      .where(eq(qrCodes.id, row.qr.id));
  } catch (error) {
    console.error('Failed to record QR scan:', error);
  }

  const target = new URL(`/r/${row.restaurant.slug}`, base);
  if (row.qr.type === 'table' && row.qr.tableIdentifier) {
    target.searchParams.set('table', row.qr.tableIdentifier);
  }

  const response = NextResponse.redirect(target, 307);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

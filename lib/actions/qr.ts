'use server';

import { z } from 'zod';
import { and, eq, isNull } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import { qrCodes, restaurants } from '@/lib/db/schema';
import { logActivity } from '@/lib/db/queries';
import { getActionWorkspace } from '@/lib/auth/access';
import { qrDataUrlFor, qrTargetUrl } from '@/lib/qr';
import { actionError, actionOk, type ActionResult } from './types';

const createQrSchema = z.object({
  type: z.enum(['menu', 'table']),
  label: z.string().trim().max(100).optional(),
  tableIdentifier: z.string().trim().max(20).optional(),
});

export async function createQrCode(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const parsed = createQrSchema.safeParse({
    type: formData.get('type') === 'table' ? 'table' : 'menu',
    label: (formData.get('label') || '').toString().trim() || undefined,
    tableIdentifier:
      (formData.get('tableIdentifier') || '').toString().trim() || undefined,
  });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const type = parsed.data.type;
  let tableIdentifier: string | null = null;

  if (type === 'table') {
    if (!parsed.data.tableIdentifier) {
      return actionError('Enter a table number or name.');
    }
    tableIdentifier = parsed.data.tableIdentifier
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 20);
    if (!tableIdentifier) {
      return actionError('Table name can only contain letters and numbers.');
    }

    const duplicate = await db
      .select({ id: qrCodes.id })
      .from(qrCodes)
      .where(
        and(
          eq(qrCodes.restaurantId, ctx.restaurant.id),
          eq(qrCodes.type, 'table'),
          eq(qrCodes.tableIdentifier, tableIdentifier),
          eq(qrCodes.isActive, true)
        )
      )
      .limit(1);
    if (duplicate.length > 0) {
      return actionError(`A QR code for table ${tableIdentifier} already exists.`);
    }
  }

  const label =
    parsed.data.label ||
    (type === 'table' ? `Table ${tableIdentifier}` : 'Menu QR Code');

  // Insert first to get the stable id used in /q/:id, then generate the image.
  const [created] = await db
    .insert(qrCodes)
    .values({
      restaurantId: ctx.restaurant.id,
      type,
      tableIdentifier,
      label,
      qrDataUrl: '',
      isActive: true,
    })
    .returning();

  if (!created) return actionError('Could not create the QR code. Try again.');

  const dataUrl = await qrDataUrlFor(qrTargetUrl(created.id));
  await db
    .update(qrCodes)
    .set({ qrDataUrl: dataUrl, updatedAt: new Date() })
    .where(eq(qrCodes.id, created.id));

  await logActivity(ctx.restaurant.id, ctx.user.id, 'CREATE_QR_CODE', undefined, {
    qrCodeId: created.id,
    type,
    tableIdentifier,
  });

  revalidatePath('/dashboard/qr');
  revalidatePath('/dashboard');
  return actionOk('QR code created.', { qrCodeId: created.id });
}

export async function deleteQrCode(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) return actionError('Invalid QR code.');

  const deleted = await db
    .delete(qrCodes)
    .where(
      and(eq(qrCodes.id, id), eq(qrCodes.restaurantId, ctx.restaurant.id))
    )
    .returning({ label: qrCodes.label, type: qrCodes.type });

  if (deleted.length === 0) return actionError('QR code not found.');

  await logActivity(ctx.restaurant.id, ctx.user.id, 'DELETE_QR_CODE', undefined, {
    qrCodeId: id,
  });

  revalidatePath('/dashboard/qr');
  revalidatePath('/dashboard');
  return actionOk('QR code deleted. Printed copies will stop working.');
}

/** Re-render all QR images (e.g. after changing the public base URL). */
export async function regenerateQrCodes(): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const rows = await db
    .select({ id: qrCodes.id })
    .from(qrCodes)
    .where(
      and(eq(qrCodes.restaurantId, ctx.restaurant.id), eq(qrCodes.isActive, true))
    );

  for (const row of rows) {
    const dataUrl = await qrDataUrlFor(qrTargetUrl(row.id));
    await db
      .update(qrCodes)
      .set({ qrDataUrl: dataUrl, updatedAt: new Date() })
      .where(eq(qrCodes.id, row.id));
  }

  await logActivity(ctx.restaurant.id, ctx.user.id, 'REGENERATE_QR_CODES');
  revalidatePath('/dashboard/qr');
  return actionOk(`${rows.length} QR code${rows.length === 1 ? '' : 's'} refreshed.`);
}

/** Used by the onboarding/claim flow to confirm a restaurant is scannable. */
export async function getQrTarget(restaurantId: number) {
  const rows = await db
    .select({ id: qrCodes.id })
    .from(qrCodes)
    .where(
      and(
        eq(qrCodes.restaurantId, restaurantId),
        eq(qrCodes.type, 'menu'),
        isNull(qrCodes.tableIdentifier)
      )
    )
    .limit(1);
  if (!rows[0]) return null;
  return qrTargetUrl(rows[0].id);
}

// Keep `restaurants` import referenced for future publishing hooks.
void restaurants;

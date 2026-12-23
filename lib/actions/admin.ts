'use server';

import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import { activityLogs, partners, restaurants } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { actionError, actionOk, type ActionResult } from './types';

async function adminUser() {
  const user = await getUser();
  if (!user) return null;
  if (user.role !== 'platform_admin') return null;
  return user;
}

const kycSchema = z.object({
  partnerId: z.coerce.number().int().positive(),
  status: z.enum(['pending', 'submitted', 'verified', 'rejected']),
});

export async function setPartnerKycStatus(formData: FormData): Promise<ActionResult> {
  const admin = await adminUser();
  if (!admin) return actionError('Platform admin access required.');

  const parsed = kycSchema.safeParse({
    partnerId: formData.get('partnerId'),
    status: formData.get('status'),
  });
  if (!parsed.success) return actionError('Invalid KYC update.');

  const updated = await db
    .update(partners)
    .set({
      kycStatus: parsed.data.status,
      kycVerifiedAt: parsed.data.status === 'verified' ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(partners.id, parsed.data.partnerId))
    .returning({ id: partners.id, companyName: partners.companyName });

  if (updated.length === 0) return actionError('Partner not found.');

  await db.insert(activityLogs).values({
    userId: admin.id,
    action: 'ADMIN_UPDATE_PARTNER_KYC',
    entityType: 'partner',
    entityId: parsed.data.partnerId,
    metadata: { status: parsed.data.status },
  });

  revalidatePath('/admin', 'layout');
  return actionOk(`KYC status set to ${parsed.data.status} for ${updated[0].companyName || 'partner'}.`);
}

const statusSchema = z.object({
  restaurantId: z.coerce.number().int().positive(),
  status: z.enum(['draft', 'active', 'suspended', 'archived']),
});

export async function setRestaurantStatus(formData: FormData): Promise<ActionResult> {
  const admin = await adminUser();
  if (!admin) return actionError('Platform admin access required.');

  const parsed = statusSchema.safeParse({
    restaurantId: formData.get('restaurantId'),
    status: formData.get('status'),
  });
  if (!parsed.success) return actionError('Invalid restaurant status.');

  const updated = await db
    .update(restaurants)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(restaurants.id, parsed.data.restaurantId))
    .returning({ id: restaurants.id, name: restaurants.name });

  if (updated.length === 0) return actionError('Restaurant not found.');

  await db.insert(activityLogs).values({
    restaurantId: updated[0].id,
    userId: admin.id,
    action: 'ADMIN_SET_RESTAURANT_STATUS',
    entityType: 'restaurant',
    entityId: updated[0].id,
    metadata: { status: parsed.data.status },
  });

  revalidatePath('/admin', 'layout');
  revalidatePath('/r/[slug]', 'page');
  return actionOk(`${updated[0].name} is now ${parsed.data.status}.`);
}

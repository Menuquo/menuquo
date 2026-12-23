'use server';

import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import { activityLogs, restaurantMembers, users } from '@/lib/db/schema';
import { getUser, logActivity } from '@/lib/db/queries';
import {
  clearSession,
  comparePasswords,
  hashPassword,
} from '@/lib/auth/session';
import { getAccessibleRestaurants } from '@/lib/auth/access';
import { actionError, actionOk, type ActionResult } from './types';

const accountSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Enter a valid email address').max(255),
});

export async function updateOwnAccount(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Please sign in.');

  const parsed = accountSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
  });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const email = parsed.data.email.toLowerCase();
  if (email !== user.email) {
    const taken = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (taken[0] && taken[0].id !== user.id) {
      return actionError('That email address is already in use.');
    }
  }

  await db
    .update(users)
    .set({ name: parsed.data.name, email, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  const accessible = await getAccessibleRestaurants({ ...user, email });
  if (accessible[0]) {
    await logActivity(accessible[0].restaurant.id, user.id, 'UPDATE_ACCOUNT');
  }
  revalidatePath('/', 'layout');
  return actionOk('Account details updated.');
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(8, 'Enter your current password').max(100),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(100),
    confirmPassword: z.string().min(8, 'Confirm your new password').max(100),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must be different from your current password.',
    path: ['newPassword'],
  });

export async function changeOwnPassword(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Please sign in.');
  if (!user.passwordHash) return actionError('This account does not have a password set.');

  const parsed = passwordSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const valid = await comparePasswords(parsed.data.currentPassword, user.passwordHash);
  if (!valid) return actionError('Current password is incorrect.');

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  const accessible = await getAccessibleRestaurants(user);
  if (accessible[0]) {
    await logActivity(accessible[0].restaurant.id, user.id, 'UPDATE_PASSWORD');
  }
  return actionOk('Password updated.');
}

const deleteSchema = z.object({
  password: z.string().min(8, 'Enter your password to confirm').max(100),
});

export async function deleteOwnAccount(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Please sign in.');
  if (!user.passwordHash) return actionError('Account deletion is not available for this account.');

  const parsed = deleteSchema.safeParse({ password: formData.get('password') });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const valid = await comparePasswords(parsed.data.password, user.passwordHash);
  if (!valid) return actionError('Incorrect password. Account deletion failed.');

  const accessible = await getAccessibleRestaurants(user);
  const owned = accessible.find((item) => item.restaurant.ownerId === user.id);
  if (owned) {
    return actionError(
      'You still own a restaurant. Transfer or close your restaurant before deleting your account.'
    );
  }

  await db.insert(activityLogs).values({
    restaurantId: accessible[0]?.restaurant.id ?? null,
    userId: user.id,
    action: 'DELETE_ACCOUNT',
  });

  await db
    .update(users)
    .set({
      deletedAt: new Date(),
      email: `${user.email}.deleted.${user.id}`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  // Remove staff memberships so they can't appear in team lists any more.
  await db.delete(restaurantMembers).where(eq(restaurantMembers.userId, user.id));

  await clearSession();
  (await cookies()).delete('mq_restaurant');
  revalidatePath('/', 'layout');
  return actionOk('Your account has been deleted.');
}

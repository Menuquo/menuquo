'use server';

import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import {
  invitations,
  partnerRestaurants,
  partners,
  plans,
  restaurants,
  subscriptions,
  users,
} from '@/lib/db/schema';
import { getUser, logActivity } from '@/lib/db/queries';
import { getPartnerForUser } from '@/lib/auth/access';
import {
  generateInviteToken,
  invitationIsUsable,
  invitationExpiry,
} from '@/lib/auth/invitations';
import {
  computeMenquoFee,
  computePartnerShare,
  isReservedSlug,
  slugify,
} from '@/lib/auth/roles';
import { inviteUrl } from '@/lib/utils';
import { PARTNER_CLIENT_TRIAL_DAYS } from '@/lib/constants';
import { actionError, actionOk, type ActionResult } from './types';

async function partnerCtx() {
  const user = await getUser();
  if (!user) return { error: 'Please sign in.' as const };
  if (user.role === 'platform_admin') return { error: 'Admins manage partners from the admin area.' as const };
  if (user.role !== 'partner' && user.role !== 'partner_staff') {
    return { error: 'Only partner accounts can do that.' as const };
  }
  const partner = await getPartnerForUser(user.id);
  if (!partner) return { error: 'Complete your partner profile first.' as const };
  if (!partner.isActive) return { error: 'This partner account is inactive.' as const };
  return { user, partner };
}

async function slugAvailable(slug: string) {
  const rows = await db
    .select({ id: restaurants.id })
    .from(restaurants)
    .where(eq(restaurants.slug, slug))
    .limit(1);
  return rows.length === 0;
}

function emptyToUndefined(value: FormDataEntryValue | null) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

const partnerProfileSchema = z.object({
  companyName: z.string().trim().min(2, 'Business name must be at least 2 characters').max(150),
  businessType: z.enum(['freelancer', 'agency', 'consultancy'], {
    errorMap: () => ({ message: 'Choose a business type' }),
  }),
  gstNumber: z.string().trim().max(30).optional(),
  panNumber: z
    .union([
      z.string().trim().regex(/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/, 'PAN should look like ABCDE1234F'),
      z.literal(''),
    ])
    .optional(),
  bankAccountName: z.string().trim().max(150).optional(),
  bankAccountNumber: z.string().trim().max(50).optional(),
  bankIfscCode: z
    .union([
      z.string().trim().regex(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/, 'Enter a valid IFSC code (e.g. HDFC0001234)'),
      z.literal(''),
    ])
    .optional(),
  bankName: z.string().trim().max(100).optional(),
});

function parsePartnerProfile(formData: FormData) {
  return partnerProfileSchema.safeParse({
    companyName: formData.get('companyName'),
    businessType: formData.get('businessType'),
    gstNumber: emptyToUndefined(formData.get('gstNumber')),
    panNumber: (formData.get('panNumber') || '').toString().trim().toUpperCase(),
    bankAccountName: emptyToUndefined(formData.get('bankAccountName')),
    bankAccountNumber: emptyToUndefined(formData.get('bankAccountNumber')),
    bankIfscCode: (formData.get('bankIfscCode') || '').toString().trim().toUpperCase(),
    bankName: emptyToUndefined(formData.get('bankName')),
  });
}

/** First-time partner profile setup after partner signup. */
export async function setupPartnerProfile(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Please sign in.');
  if (user.role === 'platform_admin' || user.role === 'partner') {
    const existing = await getPartnerForUser(user.id);
    if (existing) return actionError('Your partner profile is already set up.');
  }
  if (user.role !== 'partner' && user.role !== 'partner_staff') {
    return actionError('Only partner accounts can set up a partner profile.');
  }

  const parsed = parsePartnerProfile(formData);
  if (!parsed.success) return actionError(parsed.error.errors[0]?.message ?? 'Invalid input');
  const d = parsed.data;

  const now = new Date();
  const hasPayoutDetails = Boolean(d.panNumber && d.bankAccountNumber && d.bankIfscCode);

  await db.insert(partners).values({
    userId: user.id,
    companyName: d.companyName,
    businessType: d.businessType,
    gstNumber: d.gstNumber || null,
    panNumber: d.panNumber || null,
    bankAccountName: d.bankAccountName || null,
    bankAccountNumber: d.bankAccountNumber || null,
    bankIfscCode: d.bankIfscCode || null,
    bankName: d.bankName || null,
    kycStatus: hasPayoutDetails ? 'submitted' : 'pending',
    kycSubmittedAt: hasPayoutDetails ? now : null,
    defaultCommissionType: 'fixed_fee',
    defaultCommissionValue: '99.00',
    isActive: true,
  });

  if (user.role !== 'partner') {
    await db.update(users).set({ role: 'partner', updatedAt: now }).where(eq(users.id, user.id));
  }

  revalidatePath('/partner', 'layout');
  return actionOk('Partner profile created.');
}

export async function updatePartnerProfile(formData: FormData): Promise<ActionResult> {
  const ctx = await partnerCtx();
  if ('error' in ctx && ctx.error) return actionError(ctx.error);

  const parsed = parsePartnerProfile(formData);
  if (!parsed.success) return actionError(parsed.error.errors[0]?.message ?? 'Invalid input');
  const d = parsed.data;

  const now = new Date();
  const hasPayoutDetails = Boolean(d.panNumber && d.bankAccountNumber && d.bankIfscCode);
  const canResubmit = ctx.partner.kycStatus === 'pending' || ctx.partner.kycStatus === 'rejected';

  await db
    .update(partners)
    .set({
      companyName: d.companyName,
      businessType: d.businessType,
      gstNumber: d.gstNumber || null,
      panNumber: d.panNumber || null,
      bankAccountName: d.bankAccountName || null,
      bankAccountNumber: d.bankAccountNumber || null,
      bankIfscCode: d.bankIfscCode || null,
      bankName: d.bankName || null,
      ...(hasPayoutDetails && canResubmit
        ? { kycStatus: 'submitted', kycSubmittedAt: ctx.partner.kycSubmittedAt ?? now }
        : {}),
      updatedAt: now,
    })
    .where(eq(partners.id, ctx.partner.id));

  revalidatePath('/partner', 'layout');
  return actionOk('Partner profile saved.');
}

const createClientSchema = z.object({
  name: z.string().trim().min(2, 'Restaurant name must be at least 2 characters').max(150),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(2000).optional(),
  city: z.string().trim().max(100).optional(),
  address: z.string().trim().max(500).optional(),
  phone: z.string().trim().max(30).optional(),
  ownerEmail: z.string().trim().email('Enter a valid owner email').max(255),
  planId: z.coerce.number().int().positive('Choose a plan'),
  customerFacingPrice: z.coerce
    .number({ invalid_type_error: 'Enter a valid customer price' })
    .min(1, 'Customer price must be at least ₹1')
    .max(1000000),
  partnerShare: z.coerce
    .number({ invalid_type_error: 'Enter a valid partner share' })
    .min(0, 'Partner share cannot be negative')
    .max(1000000),
});

/** Partner creates a client restaurant, attribution, trial subscription and owner invite. */
export async function createClientRestaurant(formData: FormData): Promise<ActionResult> {
  const ctx = await partnerCtx();
  if ('error' in ctx && ctx.error) return actionError(ctx.error);

  const parsed = createClientSchema.safeParse({
    name: formData.get('name'),
    slug: emptyToUndefined(formData.get('slug')),
    description: emptyToUndefined(formData.get('description')),
    city: emptyToUndefined(formData.get('city')),
    address: emptyToUndefined(formData.get('address')),
    phone: emptyToUndefined(formData.get('phone')),
    ownerEmail: formData.get('ownerEmail'),
    planId: formData.get('planId'),
    customerFacingPrice: formData.get('customerFacingPrice'),
    partnerShare: formData.get('partnerShare'),
  });
  if (!parsed.success) return actionError(parsed.error.errors[0]?.message ?? 'Invalid input');
  const d = parsed.data;

  const price = Math.round(d.customerFacingPrice * 100) / 100;
  const share = Math.round(d.partnerShare * 100) / 100;
  if (share > price) return actionError('Your share cannot be greater than the customer price.');

  const planRows = await db
    .select()
    .from(plans)
    .where(and(eq(plans.id, d.planId), eq(plans.isActive, true)))
    .limit(1);
  const plan = planRows[0];
  if (!plan) return actionError('Choose a valid plan.');

  let slug = slugify(d.slug || d.name);
  if (slug.length < 2) slug = `restaurant-${ctx.partner.id}`;
  if (isReservedSlug(slug)) slug = `${slug}-menu`;
  if (slug.length > 80) slug = slug.slice(0, 80).replace(/-+$/g, '');
  if (!(await slugAvailable(slug))) {
    return actionError('That menu link is already taken. Try a different slug.');
  }

  const now = new Date();
  const trialEnd = new Date(now.getTime() + PARTNER_CLIENT_TRIAL_DAYS * 24 * 60 * 60 * 1000);
  const ownerEmail = d.ownerEmail.toLowerCase();
  const retains = formData.get('retainsAccess') === 'true';

  const [restaurant] = await db
    .insert(restaurants)
    .values({
      slug,
      name: d.name,
      description: d.description || null,
      phone: d.phone || null,
      city: d.city || null,
      address: d.address || null,
      email: ownerEmail, // Also used for any replacement claim invite.
      ownerId: null, // Claimed by the invited owner — never owned by the partner.
      partnerId: ctx.user.id, // Commercial attribution only.
      status: 'draft',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
    })
    .returning();
  if (!restaurant) return actionError('Could not create the restaurant. Try again.');

  const [relationship] = await db
    .insert(partnerRestaurants)
    .values({
      partnerId: ctx.partner.id,
      restaurantId: restaurant.id,
      customerFacingPrice: price.toFixed(2),
      commissionType: 'fixed_fee',
      commissionValue: share.toFixed(2),
      status: 'onboarding',
      retainsManagementAccess: retains,
    })
    .returning({ id: partnerRestaurants.id });

  await db.insert(subscriptions).values({
    restaurantId: restaurant.id,
    planId: plan.id,
    partnerId: ctx.partner.id,
    status: 'trialing',
    trialStart: now,
    trialEnd,
    currentPeriodStart: now,
    currentPeriodEnd: trialEnd,
    metadata: {
      source: 'partner_onboarding',
      customerFacingPrice: price.toFixed(2),
      partnerShare: share.toFixed(2),
      menquoFee: computeMenquoFee(price, share).toFixed(2),
    },
  });

  const token = generateInviteToken();
  await db.insert(invitations).values({
    type: 'partner_to_restaurant',
    email: ownerEmail,
    restaurantId: restaurant.id,
    partnerId: ctx.partner.id,
    invitedBy: ctx.user.id,
    role: 'owner',
    status: 'pending',
    token,
    expiresAt: invitationExpiry(),
  });

  await logActivity(restaurant.id, ctx.user.id, 'CREATE_CLIENT_RESTAURANT', undefined, {
    partnerId: ctx.partner.id,
    ownerEmail,
    plan: plan.key,
  });

  revalidatePath('/partner', 'layout');
  return actionOk('Client restaurant created. Share the claim link with the owner.', {
    restaurantId: restaurant.id,
    relationshipId: relationship?.id ?? null,
    inviteUrl: inviteUrl(token),
  });
}

const updateTermsSchema = z.object({
  relationshipId: z.coerce.number().int().positive(),
  planId: z.coerce.number().int().positive(),
  customerFacingPrice: z.coerce
    .number({ invalid_type_error: 'Enter a valid customer price' })
    .min(1, 'Customer price must be at least ₹1')
    .max(1000000),
  partnerShare: z.coerce
    .number({ invalid_type_error: 'Enter a valid partner share' })
    .min(0, 'Partner share cannot be negative')
    .max(1000000),
});

export async function updateClientTerms(formData: FormData): Promise<ActionResult> {
  const ctx = await partnerCtx();
  if ('error' in ctx && ctx.error) return actionError(ctx.error);

  const parsed = updateTermsSchema.safeParse({
    relationshipId: formData.get('relationshipId'),
    planId: formData.get('planId'),
    customerFacingPrice: formData.get('customerFacingPrice'),
    partnerShare: formData.get('partnerShare'),
  });
  if (!parsed.success) return actionError(parsed.error.errors[0]?.message ?? 'Invalid input');
  const d = parsed.data;

  const rows = await db
    .select({
      relationship: partnerRestaurants,
      restaurant: restaurants,
    })
    .from(partnerRestaurants)
    .innerJoin(restaurants, eq(partnerRestaurants.restaurantId, restaurants.id))
    .where(
      and(
        eq(partnerRestaurants.id, d.relationshipId),
        eq(partnerRestaurants.partnerId, ctx.partner.id)
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row) return actionError('Client restaurant not found.');

  const price = Math.round(d.customerFacingPrice * 100) / 100;
  const share = Math.round(d.partnerShare * 100) / 100;
  if (share > price) return actionError('Your share cannot be greater than the customer price.');

  const planRows = await db
    .select()
    .from(plans)
    .where(and(eq(plans.id, d.planId), eq(plans.isActive, true)))
    .limit(1);
  const plan = planRows[0];
  if (!plan) return actionError('Choose a valid plan.');

  const claimed = row.restaurant.ownerId !== null;
  if (claimed) {
    const sub = await db
      .select({ planId: subscriptions.planId })
      .from(subscriptions)
      .where(eq(subscriptions.restaurantId, row.restaurant.id))
      .limit(1);
    if (sub[0] && sub[0].planId !== plan.id) {
      return actionError(
        'This restaurant is already claimed. Plan changes are managed by the owner from their billing page.'
      );
    }
  }

  const retains = formData.get('retainsAccess') === 'true';

  await db
    .update(partnerRestaurants)
    .set({
      customerFacingPrice: price.toFixed(2),
      commissionType: 'fixed_fee',
      commissionValue: share.toFixed(2),
      retainsManagementAccess: retains,
      updatedAt: new Date(),
    })
    .where(eq(partnerRestaurants.id, row.relationship.id));

  if (!claimed) {
    const existingMeta = await getSubscriptionMetadata(row.restaurant.id);
    await db
      .update(subscriptions)
      .set({
        planId: plan.id,
        metadata: {
          ...existingMeta,
          customerFacingPrice: price.toFixed(2),
          partnerShare: share.toFixed(2),
          menquoFee: computeMenquoFee(price, share).toFixed(2),
        },
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.restaurantId, row.restaurant.id));
  }

  await logActivity(row.restaurant.id, ctx.user.id, 'UPDATE_CLIENT_TERMS', undefined, {
    customerFacingPrice: price.toFixed(2),
    partnerShare: share.toFixed(2),
    effectivePartnerShare: computePartnerShare({
      customerFacingPrice: price,
      commissionType: 'fixed_fee',
      commissionValue: share,
    }),
  });

  revalidatePath('/partner', 'layout');
  return actionOk(
    claimed
      ? 'Terms updated for future billing. Plan changes require the owner.'
      : 'Commercial terms updated.'
  );
}

async function getSubscriptionMetadata(restaurantId: number) {
  const rows = await db
    .select({ metadata: subscriptions.metadata })
    .from(subscriptions)
    .where(eq(subscriptions.restaurantId, restaurantId))
    .limit(1);
  const meta = rows[0]?.metadata;
  return meta && typeof meta === 'object' && !Array.isArray(meta)
    ? (meta as Record<string, unknown>)
    : {};
}

/** Re-issue / fetch the pending owner claim link for a client restaurant. */
export async function resendClientInvite(formData: FormData): Promise<ActionResult> {
  const ctx = await partnerCtx();
  if ('error' in ctx && ctx.error) return actionError(ctx.error);

  const relationshipId = Number(formData.get('relationshipId'));
  if (!Number.isInteger(relationshipId) || relationshipId <= 0) {
    return actionError('Invalid client restaurant.');
  }

  const rows = await db
    .select({
      relationship: partnerRestaurants,
      restaurant: restaurants,
    })
    .from(partnerRestaurants)
    .innerJoin(restaurants, eq(partnerRestaurants.restaurantId, restaurants.id))
    .where(
      and(
        eq(partnerRestaurants.id, relationshipId),
        eq(partnerRestaurants.partnerId, ctx.partner.id)
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row) return actionError('Client restaurant not found.');
  if (row.restaurant.ownerId) {
    return actionError('The owner has already claimed this restaurant.');
  }

  const existing = await db
    .select()
    .from(invitations)
    .where(
      and(
        eq(invitations.restaurantId, row.restaurant.id),
        eq(invitations.type, 'partner_to_restaurant'),
        eq(invitations.status, 'pending')
      )
    )
    .limit(1);

  let token: string;
  if (existing[0] && invitationIsUsable(existing[0])) {
    token = existing[0].token;
  } else {
    token = generateInviteToken();
    if (existing[0]) {
      await db
        .update(invitations)
        .set({ token, expiresAt: invitationExpiry(), updatedAt: new Date() })
        .where(eq(invitations.id, existing[0].id));
    } else {
      const inviteEmail =
        row.restaurant.email && row.restaurant.email !== ''
          ? row.restaurant.email
          : '';
      if (!inviteEmail) {
        return actionError('Add a contact email to the restaurant profile before creating a new invite.');
      }
      await db.insert(invitations).values({
        type: 'partner_to_restaurant',
        email: inviteEmail.toLowerCase(),
        restaurantId: row.restaurant.id,
        partnerId: ctx.partner.id,
        invitedBy: ctx.user.id,
        role: 'owner',
        status: 'pending',
        token,
        expiresAt: invitationExpiry(),
      });
    }
  }

  await logActivity(row.restaurant.id, ctx.user.id, 'RESEND_OWNER_INVITE');
  revalidatePath('/partner', 'layout');
  return actionOk('Claim link is ready to share.', { url: inviteUrl(token) });
}

/**
 * Pure permission + commercial-share helpers.
 *
 * Kept free of server/Next.js imports so they can be unit tested in isolation
 * (see tests/permissions.test.ts). Server-side resolution lives in
 * lib/auth/access.ts.
 */

export type WorkspaceAccess =
  | 'owner'
  | 'manager'
  | 'partner_manager'
  | 'staff'
  | 'viewer';

export type RequiredAccess = 'view' | 'edit' | 'manage' | 'owner';

/** Capability rank. Higher wins when a user has several relationships. */
const ACCESS_RANK: Record<WorkspaceAccess, number> = {
  viewer: 0,
  staff: 1,
  partner_manager: 2,
  manager: 2,
  owner: 3,
};

export function hasAccess(access: WorkspaceAccess | null, required: RequiredAccess) {
  if (!access) return false;
  const have = ACCESS_RANK[access];
  switch (required) {
    case 'view':
      return have >= 0;
    // Editing the menu, profile, QR codes and partner terms requires a
    // manager-level role. Staff accounts are read-only.
    case 'edit':
      return have >= 2;
    case 'manage':
      return have >= 2;
    case 'owner':
      return have >= 3;
  }
}

export function canEdit(access: WorkspaceAccess | null) {
  return hasAccess(access, 'edit');
}

export function canManage(access: WorkspaceAccess | null) {
  return hasAccess(access, 'manage');
}

export function isOwner(access: WorkspaceAccess | null) {
  return hasAccess(access, 'owner');
}

export function accessLabel(access: WorkspaceAccess | null) {
  switch (access) {
    case 'owner':
      return 'Owner';
    case 'manager':
      return 'Manager';
    case 'partner_manager':
      return 'Partner manager';
    case 'staff':
      return 'Staff';
    default:
      return 'Viewer';
  }
}

export function bestAccess(
  a: WorkspaceAccess | null,
  b: WorkspaceAccess | null
): WorkspaceAccess | null {
  if (!a) return b;
  if (!b) return a;
  return ACCESS_RANK[a] >= ACCESS_RANK[b] ? a : b;
}

export type PartnerRelationshipForAccess = {
  partnerUserId: number;
  status: string; // onboarding | active | claimed | revoked
  retainsManagementAccess: boolean;
};

export type AccessInput = {
  userId: number;
  userRole: string;
  restaurantOwnerId: number | null;
  membershipRole?: string | null;
  partnerRelationship?: PartnerRelationshipForAccess | null;
};

/**
 * Resolve the highest workspace access a user has on a restaurant.
 *
 * Ownership, delegated team access, and partner management access are kept
 * separate:
 *  - `restaurants.ownerId` / membership role `owner` => owner
 *  - membership `manager` / `staff` => delegated team access
 *  - partner relationship => `partner_manager` only while onboarding, or
 *    after claim when the owner still permits delegated management access.
 *    Revoked partners never get access through stale membership rows.
 */
export function resolveWorkspaceAccess({
  userId,
  restaurantOwnerId,
  membershipRole,
  partnerRelationship,
}: AccessInput): WorkspaceAccess | null {
  let access: WorkspaceAccess | null = null;

  if (restaurantOwnerId === userId) {
    access = 'owner';
  }

  if (membershipRole === 'owner') {
    access = bestAccess(access, 'owner');
  } else if (membershipRole === 'manager') {
    access = bestAccess(access, 'manager');
  } else if (membershipRole === 'staff') {
    access = bestAccess(access, 'staff');
  }

  if (partnerRelationship && partnerRelationship.partnerUserId === userId) {
    const { status, retainsManagementAccess } = partnerRelationship;
    const partnerMayManage =
      status === 'onboarding' ||
      ((status === 'active' || status === 'claimed') && retainsManagementAccess);

    if (partnerMayManage) {
      access = bestAccess(access, 'partner_manager');
    }
  }

  return access;
}

/** Whether a partner may open the public menu management workspace. */
export function partnerCanManageRestaurant(
  status: string,
  retainsManagementAccess: boolean
) {
  return (
    status === 'onboarding' ||
    ((status === 'active' || status === 'claimed') && retainsManagementAccess)
  );
}

export type CommissionType = 'fixed_fee' | 'percentage';

/**
 * Partner's monthly share (what the partner keeps).
 * - fixed_fee: a flat INR amount per month (commissionValue)
 * - percentage: a percentage (0-100) of the customer-facing price
 */
export function computePartnerShare(params: {
  customerFacingPrice: number;
  commissionType: CommissionType;
  commissionValue: number;
}) {
  const price = Math.max(0, params.customerFacingPrice);
  if (params.commissionType === 'percentage') {
    const pct = Math.min(100, Math.max(0, params.commissionValue));
    return round2((price * pct) / 100);
  }
  return round2(Math.min(Math.max(0, params.commissionValue), price));
}

/** What MENQUO keeps from a partner-billed subscription. */
export function computeMenquoFee(customerFacingPrice: number, partnerShare: number) {
  return round2(Math.max(0, customerFacingPrice - partnerShare));
}

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'dashboard',
  'login',
  'sign-in',
  'sign-up',
  'onboarding',
  'partner',
  'partners',
  'pricing',
  'r',
  'q',
  'invite',
]);

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.has(slug);
}

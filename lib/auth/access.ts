import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import {
  partners,
  partnerRestaurants,
  plans,
  restaurantMembers,
  restaurants,
  subscriptions,
  users,
  type Partner,
  type Plan,
  type Restaurant,
  type Subscription,
  type User,
} from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import {
  bestAccess,
  hasAccess,
  resolveWorkspaceAccess,
  type PartnerRelationshipForAccess,
  type RequiredAccess,
  type WorkspaceAccess,
} from './roles';

import { ACTIVE_RESTAURANT_COOKIE } from '@/lib/constants';

export { ACTIVE_RESTAURANT_COOKIE };
export const PARTNER_COOKIE = 'mq_partner';

export type AccessibleRestaurant = {
  restaurant: Restaurant;
  access: WorkspaceAccess;
};

export type SubscriptionWithPlan = {
  subscription: Subscription | null;
  plan: Plan | null;
};

export type Workspace = {
  user: User;
  access: WorkspaceAccess;
  restaurant: Restaurant;
  all: AccessibleRestaurant[];
  subscription: Subscription | null;
  plan: Plan | null;
};

export const getPartnerForUser = cache(async (userId: number) => {
  const rows = await db
    .select()
    .from(partners)
    .where(eq(partners.userId, userId))
    .limit(1);
  return rows[0] ?? null;
});

export const getRestaurantSubscription = cache(async (
  restaurantId: number
): Promise<SubscriptionWithPlan> => {
  const rows = await db
    .select({
      subscription: subscriptions,
      plan: plans,
    })
    .from(subscriptions)
    .leftJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.restaurantId, restaurantId))
    .limit(1);

  if (!rows[0]) return { subscription: null, plan: null };
  return { subscription: rows[0].subscription, plan: rows[0].plan };
});

function rankMembershipRole(role: string | null | undefined) {
  if (role === 'owner') return 3;
  if (role === 'manager') return 2;
  if (role === 'staff') return 1;
  return 0;
}

type Candidate = {
  restaurant: Restaurant;
  membershipRole: string | null;
  partnerRelationship: PartnerRelationshipForAccess | null;
};

/**
 * Returns every restaurant the user can currently open, with resolved access.
 * Tenant isolation: only restaurants reached through ownership, membership,
 * or a live partner relationship are returned.
 */
export const getAccessibleRestaurants = cache(
  async (user: User): Promise<AccessibleRestaurant[]> => {
    const candidates = new Map<number, Candidate>();

    const addCandidate = (c: Candidate) => {
      const existing = candidates.get(c.restaurant.id);
      if (!existing) {
        candidates.set(c.restaurant.id, c);
        return;
      }
      if (rankMembershipRole(c.membershipRole) > rankMembershipRole(existing.membershipRole)) {
        existing.membershipRole = c.membershipRole;
      }
      if (c.partnerRelationship) existing.partnerRelationship = c.partnerRelationship;
    };

    // Fetch the three independent sources of access concurrently so a page
    // render needs one database round-trip instead of three sequential ones.
    const [owned, memberships, partner] = await Promise.all([
      // 1. Owned restaurants
      db
        .select()
        .from(restaurants)
        .where(and(eq(restaurants.ownerId, user.id), isNull(restaurants.deletedAt))),
      // 2. Delegated memberships
      db
        .select({
          member: restaurantMembers,
          restaurant: restaurants,
        })
        .from(restaurantMembers)
        .innerJoin(restaurants, eq(restaurantMembers.restaurantId, restaurants.id))
        .where(and(eq(restaurantMembers.userId, user.id), isNull(restaurants.deletedAt))),
      getPartnerForUser(user.id),
    ]);

    for (const restaurant of owned) {
      addCandidate({ restaurant, membershipRole: 'owner', partnerRelationship: null });
    }

    for (const row of memberships) {
      if (!row.restaurant) continue;
      addCandidate({
        restaurant: row.restaurant,
        membershipRole: row.member.role,
        partnerRelationship: null,
      });
    }

    // 3. Partner relationships
    if (partner && partner.isActive) {
      const relationships = await db
        .select({
          relationship: partnerRestaurants,
          restaurant: restaurants,
        })
        .from(partnerRestaurants)
        .innerJoin(restaurants, eq(partnerRestaurants.restaurantId, restaurants.id))
        .where(
          and(
            eq(partnerRestaurants.partnerId, partner.id),
            isNull(restaurants.deletedAt)
          )
        );

      for (const row of relationships) {
        if (!row.restaurant) continue;
        addCandidate({
          restaurant: row.restaurant,
          membershipRole: null,
          partnerRelationship: {
            partnerUserId: user.id,
            status: row.relationship.status,
            retainsManagementAccess: row.relationship.retainsManagementAccess,
          },
        });
      }
    }

    const result: AccessibleRestaurant[] = [];
    for (const candidate of candidates.values()) {
      const access = resolveWorkspaceAccess({
        userId: user.id,
        userRole: user.role,
        restaurantOwnerId: candidate.restaurant.ownerId,
        membershipRole: candidate.membershipRole,
        partnerRelationship: candidate.partnerRelationship,
      });
      if (access) result.push({ restaurant: candidate.restaurant, access });
    }

    // Owners first, then alphabetical.
    result.sort((a, b) => {
      if (a.access === 'owner' && b.access !== 'owner') return -1;
      if (b.access === 'owner' && a.access !== 'owner') return 1;
      return a.restaurant.name.localeCompare(b.restaurant.name);
    });

    return result;
  }
);

export const resolveActiveRestaurant = cache(async (user: User): Promise<Workspace | null> => {
  const all = await getAccessibleRestaurants(user);
  if (all.length === 0) return null;

  const cookieStore = await cookies();
  const cookieValue = Number(cookieStore.get(ACTIVE_RESTAURANT_COOKIE)?.value);
  const active =
    all.find((item) => Number.isFinite(cookieValue) && item.restaurant.id === cookieValue) ??
    all[0];

  const { subscription, plan } = await getRestaurantSubscription(active.restaurant.id);

  return {
    user,
    access: active.access,
    restaurant: active.restaurant,
    all,
    subscription,
    plan,
  };
});

/**
 * For server actions: resolve the active workspace and verify capability.
 * Returns a result object instead of redirecting so actions can return
 * a friendly error to forms.
 */
export async function getActionWorkspace(
  min: RequiredAccess,
  restaurantId?: number
): Promise<
  | { ok: true; user: User; restaurant: Restaurant; access: WorkspaceAccess }
  | { ok: false; error: string }
> {
  const user = await getUser();
  if (!user) return { ok: false, error: 'You must be signed in to do that.' };

  if (restaurantId) {
    const accessInfo = await getRestaurantAccess(user, restaurantId);
    if (!accessInfo) return { ok: false, error: 'You do not have access to this restaurant.' };
    if (!hasAccess(accessInfo.access, min)) {
      return { ok: false, error: 'You do not have permission to do that.' };
    }
    return {
      ok: true,
      user,
      restaurant: accessInfo.restaurant,
      access: accessInfo.access,
    };
  }

  const workspace = await resolveActiveRestaurant(user);
  if (!workspace) {
    if (user.role === 'partner' || user.role === 'partner_staff') {
      return { ok: false, error: 'You do not manage any restaurant yet. Create or claim a client first.' };
    }
    return { ok: false, error: 'No restaurant is associated with your account yet.' };
  }
  if (!hasAccess(workspace.access, min)) {
    return { ok: false, error: 'You do not have permission to do that.' };
  }
  return {
    ok: true,
    user,
    restaurant: workspace.restaurant,
    access: workspace.access,
  };
}

/**
 * Resolve a single user's access to a specific restaurant without loading the
 * full accessible list. Used by server actions on explicit ids.
 */
export async function getRestaurantAccess(
  user: User,
  restaurantId: number
): Promise<{ restaurant: Restaurant; access: WorkspaceAccess } | null> {
  const [rows, membershipRows, partner] = await Promise.all([
    db
      .select()
      .from(restaurants)
      .where(and(eq(restaurants.id, restaurantId), isNull(restaurants.deletedAt)))
      .limit(1),
    db
      .select()
      .from(restaurantMembers)
      .where(
        and(
          eq(restaurantMembers.restaurantId, restaurantId),
          eq(restaurantMembers.userId, user.id)
        )
      )
      .limit(1),
    getPartnerForUser(user.id),
  ]);
  const restaurant = rows[0];
  if (!restaurant) return null;

  const membershipRole = membershipRows[0]?.role ?? null;

  let partnerRelationship: PartnerRelationshipForAccess | null = null;
  if (partner && partner.isActive) {
    const rel = await db
      .select()
      .from(partnerRestaurants)
      .where(
        and(
          eq(partnerRestaurants.partnerId, partner.id),
          eq(partnerRestaurants.restaurantId, restaurantId)
        )
      )
      .limit(1);
    if (rel[0]) {
      partnerRelationship = {
        partnerUserId: user.id,
        status: rel[0].status,
        retainsManagementAccess: rel[0].retainsManagementAccess,
      };
    }
  }

  const access = resolveWorkspaceAccess({
    userId: user.id,
    userRole: user.role,
    restaurantOwnerId: restaurant.ownerId,
    membershipRole,
    partnerRelationship,
  });

  if (!access) return null;
  return { restaurant, access };
}

/** Server components: require an authenticated user (any role). */
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/sign-in');
  return user;
}

/**
 * Server components: require access to the active (or specified) restaurant
 * workspace. Redirects to the right home when there is no workspace.
 */
export async function requireWorkspace(
  min: RequiredAccess = 'view',
  restaurantId?: number
): Promise<Workspace> {
  const user = await requireUser();

  if (restaurantId) {
    const [accessInfo, all, { subscription, plan }] = await Promise.all([
      getRestaurantAccess(user, restaurantId),
      getAccessibleRestaurants(user),
      getRestaurantSubscription(restaurantId),
    ]);
    if (!accessInfo) redirect('/dashboard');
    if (!hasAccess(accessInfo.access, min)) redirect('/dashboard');
    return {
      user,
      access: accessInfo.access,
      restaurant: accessInfo.restaurant,
      all,
      subscription,
      plan,
    };
  }

  const workspace = await resolveActiveRestaurant(user);
  if (!workspace) {
    if (user.role === 'partner' || user.role === 'partner_staff') redirect('/partner');
    if (user.role === 'platform_admin') redirect('/admin');
    redirect('/onboarding');
  }
  if (!hasAccess(workspace.access, min)) redirect('/dashboard');
  return workspace;
}

/** Server components: require a partner workspace. */
export async function requirePartner() {
  const user = await requireUser();
  if (user.role === 'platform_admin') redirect('/admin');
  if (user.role !== 'partner' && user.role !== 'partner_staff') {
    redirect('/dashboard');
  }
  const partner = await getPartnerForUser(user.id);
  if (!partner) redirect('/onboarding/partner');
  return { user, partner: partner as Partner };
}

/** Server components: require the platform admin role. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== 'platform_admin') redirect('/dashboard');
  return user;
}

export function highestAccess(accesses: WorkspaceAccess[]) {
  return accesses.reduce<WorkspaceAccess | null>(
    (acc, current) => bestAccess(acc, current),
    null
  );
}

/** Small helper for redirect-after-login logic based on role. */
export function homePathForRole(role: string) {
  if (role === 'platform_admin') return '/admin';
  if (role === 'partner' || role === 'partner_staff') return '/partner';
  return '/dashboard';
}

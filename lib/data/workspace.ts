import 'server-only';

import { and, asc, count, desc, eq, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import {
  activityLogs,
  invitations,
  menuCategories,
  menuItems,
  partners,
  partnerRestaurants,
  qrCodes,
  restaurantMembers,
  users,
  type Invitation,
  type MenuCategory,
  type MenuItem,
  type Partner,
  type PartnerRestaurant,
  type QrCode,
} from '@/lib/db/schema';

export type MenuCategoryWithItems = {
  category: MenuCategory;
  items: MenuItem[];
};

export async function getMenuCategoriesWithItems(
  restaurantId: number
): Promise<MenuCategoryWithItems[]> {
  const [categories, items] = await Promise.all([
    db
      .select()
      .from(menuCategories)
      .where(
        and(
          eq(menuCategories.restaurantId, restaurantId),
          isNull(menuCategories.deletedAt)
        )
      )
      .orderBy(asc(menuCategories.displayOrder), asc(menuCategories.id)),
    db
      .select()
      .from(menuItems)
      .where(
        and(
          eq(menuItems.restaurantId, restaurantId),
          isNull(menuItems.deletedAt)
        )
      )
      .orderBy(asc(menuItems.displayOrder), asc(menuItems.id)),
  ]);

  const byCategory = new Map<number, MenuItem[]>();
  for (const item of items) {
    const list = byCategory.get(item.categoryId) ?? [];
    list.push(item);
    byCategory.set(item.categoryId, list);
  }

  return categories.map((category) => ({
    category,
    items: byCategory.get(category.id) ?? [],
  }));
}

export async function getRestaurantQrCodes(
  restaurantId: number
): Promise<QrCode[]> {
  const rows = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.restaurantId, restaurantId), eq(qrCodes.isActive, true)))
    .orderBy(asc(qrCodes.id));

  return [...rows].sort((a, b) => {
    if (a.type === 'menu' && b.type !== 'menu') return -1;
    if (b.type === 'menu' && a.type !== 'menu') return 1;
    return (a.tableIdentifier || '').localeCompare(b.tableIdentifier || '');
  });
}

export type DashboardSummary = {
  categoryCount: number;
  itemCount: number;
  availableCount: number;
  soldOutCount: number;
  qrCount: number;
  totalScans: number;
  teamCount: number;
};

export async function getDashboardSummary(
  restaurantId: number
): Promise<DashboardSummary> {
  const [
    categoryRows,
    itemRows,
    availableRows,
    qrRows,
    scanRows,
    memberRows,
  ] = await Promise.all([
    db
      .select({ count: count() })
      .from(menuCategories)
      .where(
        and(
          eq(menuCategories.restaurantId, restaurantId),
          isNull(menuCategories.deletedAt)
        )
      ),
    db
      .select({ count: count() })
      .from(menuItems)
      .where(
        and(
          eq(menuItems.restaurantId, restaurantId),
          isNull(menuItems.deletedAt)
        )
      ),
    db
      .select({ count: count() })
      .from(menuItems)
      .where(
        and(
          eq(menuItems.restaurantId, restaurantId),
          eq(menuItems.isAvailable, true),
          isNull(menuItems.deletedAt)
        )
      ),
    db
      .select({ count: count() })
      .from(qrCodes)
      .where(
        and(eq(qrCodes.restaurantId, restaurantId), eq(qrCodes.isActive, true))
      ),
    db
      .select({
        scans: sql<string>`coalesce(sum(${qrCodes.scanCount}), 0)`,
      })
      .from(qrCodes)
      .where(eq(qrCodes.restaurantId, restaurantId)),
    db
      .select({ count: count() })
      .from(restaurantMembers)
      .where(eq(restaurantMembers.restaurantId, restaurantId)),
  ]);

  const itemCount = itemRows[0]?.count ?? 0;
  const availableCount = availableRows[0]?.count ?? 0;

  return {
    categoryCount: categoryRows[0]?.count ?? 0,
    itemCount,
    availableCount,
    soldOutCount: Math.max(0, itemCount - availableCount),
    qrCount: qrRows[0]?.count ?? 0,
    totalScans: Number(scanRows[0]?.scans ?? 0),
    teamCount: memberRows[0]?.count ?? 0,
  };
}

export type ActivityLogRow = {
  id: number;
  action: string;
  entityType: string | null;
  entityId: number | null;
  metadata: unknown;
  createdAt: Date;
  userName: string | null;
  userEmail: string | null;
};

export async function getRestaurantActivity(
  restaurantId: number,
  limit = 60
): Promise<ActivityLogRow[]> {
  return db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      entityType: activityLogs.entityType,
      entityId: activityLogs.entityId,
      metadata: activityLogs.metadata,
      createdAt: activityLogs.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .where(eq(activityLogs.restaurantId, restaurantId))
    .orderBy(desc(activityLogs.createdAt), desc(activityLogs.id))
    .limit(limit);
}

export type TeamMemberRow = {
  id: number;
  userId: number;
  role: string;
  joinedAt: Date | null;
  name: string | null;
  email: string | null;
};

export type PartnerRelationshipInfo = {
  relationship: PartnerRestaurant;
  partner: Partner;
  partnerName: string | null;
  partnerEmail: string | null;
  partnerUserId: number;
};

export type RestaurantTeamData = {
  members: TeamMemberRow[];
  invitations: Invitation[];
  partnerRelationship: PartnerRelationshipInfo | null;
};

export async function getRestaurantTeam(
  restaurantId: number
): Promise<RestaurantTeamData> {
  const [memberRows, pendingInvitations, relRows] = await Promise.all([
    db
      .select({
        id: restaurantMembers.id,
        userId: restaurantMembers.userId,
        role: restaurantMembers.role,
        joinedAt: restaurantMembers.joinedAt,
        name: users.name,
        email: users.email,
      })
      .from(restaurantMembers)
      .leftJoin(users, eq(restaurantMembers.userId, users.id))
      .where(eq(restaurantMembers.restaurantId, restaurantId))
      .orderBy(asc(restaurantMembers.id)),
    db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.restaurantId, restaurantId),
          eq(invitations.status, 'pending')
        )
      )
      .orderBy(desc(invitations.createdAt)),
    db
      .select({ relationship: partnerRestaurants, partner: partners })
      .from(partnerRestaurants)
      .innerJoin(partners, eq(partnerRestaurants.partnerId, partners.id))
      .where(eq(partnerRestaurants.restaurantId, restaurantId))
      .limit(1),
  ]);

  let partnerRelationship: PartnerRelationshipInfo | null = null;
  if (relRows[0]) {
    const partnerUser = await db
      .select({ name: users.name, email: users.email })
      .from(users)
      .where(eq(users.id, relRows[0].partner.userId))
      .limit(1);
    partnerRelationship = {
      relationship: relRows[0].relationship,
      partner: relRows[0].partner,
      partnerName: partnerUser[0]?.name ?? null,
      partnerEmail: partnerUser[0]?.email ?? null,
      partnerUserId: relRows[0].partner.userId,
    };
  }

  return {
    members: memberRows,
    invitations: pendingInvitations,
    partnerRelationship,
  };
}

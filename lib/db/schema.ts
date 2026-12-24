import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  decimal,
  pgEnum,
  uniqueIndex,
  index,
  jsonb,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

/* ============================================================
   ENUMS
   ============================================================ */
export const userRoleEnum = pgEnum('user_role', [
  'platform_admin',
  'restaurant_owner',
  'restaurant_staff',
  'partner',
  'partner_staff',
]);

export const restaurantStatusEnum = pgEnum('restaurant_status', [
  'draft',
  'active',
  'suspended',
  'archived',
]);

export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'trialing',
  'active',
  'past_due',
  'canceled',
  'incomplete',
  'incomplete_expired',
  'unpaid',
]);

export const planIntervalEnum = pgEnum('plan_interval', ['month', 'year']);

export const invitationStatusEnum = pgEnum('invitation_status', [
  'pending',
  'accepted',
  'declined',
  'expired',
]);

export const invitationTypeEnum = pgEnum('invitation_type', [
  'partner_to_restaurant',  // Partner invites restaurant owner to claim
  'owner_to_staff',         // Restaurant owner invites staff
  'partner_to_staff',       // Partner invites team member
]);

export const partnerCommissionTypeEnum = pgEnum('partner_commission_type', [
  'fixed_fee',
  'percentage',
]);

export const billingEventTypeEnum = pgEnum('billing_event_type', [
  'subscription_created',
  'subscription_renewed',
  'subscription_canceled',
  'payment_succeeded',
  'payment_failed',
  'refund_issued',
  'chargeback_received',
  'partner_payout_initiated',
  'partner_payout_completed',
  'partner_payout_failed',
]);

/* ============================================================
   CORE TABLES
   ============================================================ */

// Users - unified identity for all system actors
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash'),
  name: varchar('name', { length: 100 }),
  avatarUrl: text('avatar_url'),
  role: userRoleEnum('role').notNull().default('restaurant_owner'),
  emailVerified: boolean('email_verified').notNull().default(false),
  emailVerifiedAt: timestamp('email_verified_at'),
  lastSignInAt: timestamp('last_sign_in_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  emailIdx: uniqueIndex('users_email_idx').on(table.email),
  roleIdx: index('users_role_idx').on(table.role),
  deletedAtIdx: index('users_deleted_at_idx').on(table.deletedAt),
}));

// Restaurants - the core tenant entity
export const restaurants = pgTable('restaurants', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  name: varchar('name', { length: 150 }).notNull(),
  description: text('description'),
  logoUrl: text('logo_url'),
  coverImageUrl: text('cover_image_url'),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  postalCode: varchar('postal_code', { length: 20 }),
  country: varchar('country', { length: 2 }).default('IN'),
  phone: varchar('phone', { length: 30 }),
  email: varchar('email', { length: 255 }),
  website: text('website'),
  timezone: varchar('timezone', { length: 50 }).default('Asia/Kolkata'),
  currency: varchar('currency', { length: 3 }).default('INR'),
  status: restaurantStatusEnum('status').notNull().default('draft'),
  // Null while a partner-onboarded restaurant is unclaimed; set to the
  // claiming owner's user id when the invitation is accepted.
  ownerId: integer('owner_id').references(() => users.id),
  partnerId: integer('partner_id').references(() => users.id), // Attribution, not ownership
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  slugIdx: uniqueIndex('restaurants_slug_idx').on(table.slug),
  ownerIdx: index('restaurants_owner_idx').on(table.ownerId),
  partnerIdx: index('restaurants_partner_idx').on(table.partnerId),
  statusIdx: index('restaurants_status_idx').on(table.status),
  deletedAtIdx: index('restaurants_deleted_at_idx').on(table.deletedAt),
}));

// Restaurant members - delegated access to a restaurant
export const restaurantMembers = pgTable('restaurant_members', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  role: varchar('role', { length: 50 }).notNull(), // 'owner', 'manager', 'staff', 'partner_manager'
  invitedBy: integer('invited_by').references(() => users.id),
  joinedAt: timestamp('joined_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  restaurantUserIdx: uniqueIndex('restaurant_members_restaurant_user_idx').on(
    table.restaurantId,
    table.userId
  ),
  restaurantIdx: index('restaurant_members_restaurant_idx').on(table.restaurantId),
  userIdx: index('restaurant_members_user_idx').on(table.userId),
}));

/* ============================================================
   MENU MANAGEMENT
   ============================================================ */

export const menuCategories = pgTable('menu_categories', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  restaurantIdx: index('menu_categories_restaurant_idx').on(table.restaurantId),
  displayOrderIdx: index('menu_categories_display_order_idx').on(
    table.restaurantId,
    table.displayOrder
  ),
  deletedAtIdx: index('menu_categories_deleted_at_idx').on(table.deletedAt),
}));

export const menuItems = pgTable('menu_items', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  categoryId: integer('category_id')
    .notNull()
    .references(() => menuCategories.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 150 }).notNull(),
  description: text('description'),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  imageUrl: text('image_url'),
  isAvailable: boolean('is_available').notNull().default(true),
  isVegetarian: boolean('is_vegetarian').notNull().default(false),
  isVegan: boolean('is_vegan').notNull().default(false),
  isGlutenFree: boolean('is_gluten_free').notNull().default(false),
  spiceLevel: integer('spice_level').default(0), // 0-5
  calories: integer('calories'),
  allergens: text('allergens').array(),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  restaurantIdx: index('menu_items_restaurant_idx').on(table.restaurantId),
  categoryIdx: index('menu_items_category_idx').on(table.categoryId),
  displayOrderIdx: index('menu_items_display_order_idx').on(
    table.categoryId,
    table.displayOrder
  ),
  availableIdx: index('menu_items_available_idx').on(table.isAvailable),
  deletedAtIdx: index('menu_items_deleted_at_idx').on(table.deletedAt),
}));

/* ============================================================
   PARTNER SYSTEM
   ============================================================ */

export const partners = pgTable('partners', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  companyName: varchar('company_name', { length: 150 }),
  businessType: varchar('business_type', { length: 50 }), // 'freelancer', 'agency', 'consultancy'
  gstNumber: varchar('gst_number', { length: 30 }),
  panNumber: varchar('pan_number', { length: 20 }),
  bankAccountName: varchar('bank_account_name', { length: 150 }),
  bankAccountNumber: varchar('bank_account_number', { length: 50 }),
  bankIfscCode: varchar('bank_ifsc_code', { length: 20 }),
  bankName: varchar('bank_name', { length: 100 }),
  kycStatus: varchar('kyc_status', { length: 20 }).notNull().default('pending'),
  kycSubmittedAt: timestamp('kyc_submitted_at'),
  kycVerifiedAt: timestamp('kyc_verified_at'),
  defaultCommissionType: partnerCommissionTypeEnum('default_commission_type')
    .notNull()
    .default('fixed_fee'),
  defaultCommissionValue: decimal('default_commission_value', {
    precision: 10,
    scale: 2,
  }).notNull().default('99.00'), // MENQUO platform fee in INR
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  userIdx: uniqueIndex('partners_user_idx').on(table.userId),
  activeIdx: index('partners_active_idx').on(table.isActive),
}));

// Partner onboarding of restaurants - tracks the partner's commercial relationship
export const partnerRestaurants = pgTable('partner_restaurants', {
  id: serial('id').primaryKey(),
  partnerId: integer('partner_id')
    .notNull()
    .references(() => partners.id, { onDelete: 'cascade' }),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  // Commercial terms set by partner (what they charge the restaurant)
  customerFacingPrice: decimal('customer_facing_price', {
    precision: 10,
    scale: 2,
  }),
  commissionType: partnerCommissionTypeEnum('commission_type')
    .notNull()
    .default('fixed_fee'),
  commissionValue: decimal('commission_value', {
    precision: 10,
    scale: 2,
  }).notNull(), // Amount partner keeps (or MENQUO fee)
  // Attribution status
  status: varchar('status', { length: 30 }).notNull().default('onboarding'), // 'onboarding', 'active', 'claimed', 'revoked'
  claimedAt: timestamp('claimed_at'),
  claimedBy: integer('claimed_by').references(() => users.id),
  // Delegated access - partner may retain management access after claim
  retainsManagementAccess: boolean('retains_management_access')
    .notNull()
    .default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  partnerRestaurantIdx: uniqueIndex(
    'partner_restaurants_partner_restaurant_idx'
  ).on(table.partnerId, table.restaurantId),
  partnerIdx: index('partner_restaurants_partner_idx').on(table.partnerId),
  restaurantIdx: index('partner_restaurants_restaurant_idx').on(
    table.restaurantId
  ),
  statusIdx: index('partner_restaurants_status_idx').on(table.status),
}));

/* ============================================================
   SUBSCRIPTIONS & BILLING
   ============================================================ */

export const plans = pgTable('plans', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(), // 'basic', 'ordering', 'pro'
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  interval: planIntervalEnum('interval').notNull().default('month'),
  currency: varchar('currency', { length: 3 }).notNull().default('INR'),
  features: text('features').array().notNull().default([]),
  limits: jsonb('limits').notNull().default({}), // { menuItems: 100, images: 50, locations: 1 }
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const subscriptions = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  planId: integer('plan_id')
    .notNull()
    .references(() => plans.id),
  partnerId: integer('partner_id').references(() => partners.id), // Attribution
  status: subscriptionStatusEnum('status').notNull().default('trialing'),
  // External payment provider references
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  stripePriceId: text('stripe_price_id'),
  // Billing cycle
  currentPeriodStart: timestamp('current_period_start'),
  currentPeriodEnd: timestamp('current_period_end'),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
  canceledAt: timestamp('canceled_at'),
  // Trial
  trialStart: timestamp('trial_start'),
  trialEnd: timestamp('trial_end'),
  // Metadata
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  restaurantIdx: uniqueIndex('subscriptions_restaurant_idx').on(
    table.restaurantId
  ),
  stripeSubIdx: index('subscriptions_stripe_sub_idx').on(
    table.stripeSubscriptionId
  ),
  statusIdx: index('subscriptions_status_idx').on(table.status),
  partnerIdx: index('subscriptions_partner_idx').on(table.partnerId),
}));

export const billingEvents = pgTable('billing_events', {
  id: serial('id').primaryKey(),
  subscriptionId: integer('subscription_id')
    .notNull()
    .references(() => subscriptions.id, { onDelete: 'cascade' }),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  partnerId: integer('partner_id').references(() => partners.id),
  type: billingEventTypeEnum('type').notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('INR'),
  menquoFee: decimal('menquo_fee', { precision: 10, scale: 2 }),
  partnerShare: decimal('partner_share', { precision: 10, scale: 2 }),
  provider: varchar('provider', { length: 50 }), // 'stripe', 'razorpay'
  providerEventId: text('provider_event_id'),
  providerData: jsonb('provider_data'),
  status: varchar('status', { length: 20 }).notNull().default('completed'),
  description: text('description'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  subscriptionIdx: index('billing_events_subscription_idx').on(
    table.subscriptionId
  ),
  restaurantIdx: index('billing_events_restaurant_idx').on(table.restaurantId),
  partnerIdx: index('billing_events_partner_idx').on(table.partnerId),
  typeIdx: index('billing_events_type_idx').on(table.type),
  createdAtIdx: index('billing_events_created_at_idx').on(table.createdAt),
}));

export const partnerPayouts = pgTable('partner_payouts', {
  id: serial('id').primaryKey(),
  partnerId: integer('partner_id')
    .notNull()
    .references(() => partners.id, { onDelete: 'cascade' }),
  billingEventId: integer('billing_event_id')
    .notNull()
    .references(() => billingEvents.id),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('INR'),
  status: varchar('status', { length: 30 }).notNull().default('pending'), // 'pending', 'processing', 'completed', 'failed'
  provider: varchar('provider', { length: 50 }),
  providerPayoutId: text('provider_payout_id'),
  failureReason: text('failure_reason'),
  initiatedAt: timestamp('initiated_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
}, (table) => ({
  partnerIdx: index('partner_payouts_partner_idx').on(table.partnerId),
  billingEventIdx: index('partner_payouts_billing_event_idx').on(
    table.billingEventId
  ),
  statusIdx: index('partner_payouts_status_idx').on(table.status),
}));

/* ============================================================
   INVITATIONS
   ============================================================ */

export const invitations = pgTable('invitations', {
  id: serial('id').primaryKey(),
  type: invitationTypeEnum('type').notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id, {
    onDelete: 'cascade',
  }),
  partnerId: integer('partner_id').references(() => partners.id, {
    onDelete: 'cascade',
  }),
  invitedBy: integer('invited_by')
    .notNull()
    .references(() => users.id),
  role: varchar('role', { length: 50 }).notNull(), // Target role for invitee
  status: invitationStatusEnum('status').notNull().default('pending'),
  token: varchar('token', { length: 64 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  acceptedAt: timestamp('accepted_at'),
  acceptedBy: integer('accepted_by').references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  tokenIdx: uniqueIndex('invitations_token_idx').on(table.token),
  emailTypeIdx: index('invitations_email_type_idx').on(table.email, table.type),
  restaurantIdx: index('invitations_restaurant_idx').on(table.restaurantId),
  partnerIdx: index('invitations_partner_idx').on(table.partnerId),
  statusIdx: index('invitations_status_idx').on(table.status),
  expiresAtIdx: index('invitations_expires_at_idx').on(table.expiresAt),
}));

/* ============================================================
   ACTIVITY / AUDIT LOG
   ============================================================ */

export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id').references(() => restaurants.id, {
    onDelete: 'cascade',
  }),
  userId: integer('user_id').references(() => users.id),
  action: varchar('action', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }),
  entityId: integer('entity_id'),
  metadata: jsonb('metadata'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  restaurantIdx: index('activity_logs_restaurant_idx').on(table.restaurantId),
  userIdx: index('activity_logs_user_idx').on(table.userId),
  actionIdx: index('activity_logs_action_idx').on(table.action),
  entityIdx: index('activity_logs_entity_idx').on(
    table.entityType,
    table.entityId
  ),
  createdAtIdx: index('activity_logs_created_at_idx').on(table.createdAt),
}));

/* ============================================================
   QR CODES
   ============================================================ */

export const qrCodes = pgTable('qr_codes', {
  id: serial('id').primaryKey(),
  restaurantId: integer('restaurant_id')
    .notNull()
    .references(() => restaurants.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 30 }).notNull().default('menu'), // 'menu', 'table', 'ordering'
  tableIdentifier: varchar('table_identifier', { length: 50 }), // For table-specific QR
  label: varchar('label', { length: 100 }),
  qrDataUrl: text('qr_data_url').notNull(), // Base64 encoded PNG/SVG
  downloadUrl: text('download_url'),
  scanCount: integer('scan_count').notNull().default(0),
  lastScannedAt: timestamp('last_scanned_at'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  restaurantIdx: index('qr_codes_restaurant_idx').on(table.restaurantId),
  typeIdx: index('qr_codes_type_idx').on(table.type),
  tableIdx: index('qr_codes_table_idx').on(
    table.restaurantId,
    table.tableIdentifier
  ),
}));

/* ============================================================
   BUG REPORTS
   ============================================================ */

// What a visitor submits from the error pages (see app/error.tsx and
// app/global-error.tsx). Unauthenticated by design: an error may happen before
// anyone has a session. Only diagnostics are stored, never form contents.
export const bugReports = pgTable('bug_reports', {
  id: serial('id').primaryKey(),
  // Next.js error digest — the reference code shown to the visitor.
  digest: varchar('digest', { length: 64 }),
  errorId: varchar('error_id', { length: 64 }),
  errorMessage: text('error_message'),
  pathname: varchar('pathname', { length: 500 }),
  reference: varchar('reference', { length: 120 }),
  note: text('note'),
  source: varchar('source', { length: 30 }).notNull().default('error_page'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  digestIdx: index('bug_reports_digest_idx').on(table.digest),
  createdAtIdx: index('bug_reports_created_at_idx').on(table.createdAt),
}));

/* ============================================================
   RELATIONS
   ============================================================ */

export const usersRelations = relations(users, ({ many, one }) => ({
  ownedRestaurants: many(restaurants, { relationName: 'owner' }),
  attributedRestaurants: many(restaurants, { relationName: 'partner' }),
  restaurantMemberships: many(restaurantMembers),
  sentInvitations: many(invitations, { relationName: 'invitedBy' }),
  receivedInvitations: many(invitations, { relationName: 'acceptedBy' }),
  activityLogs: many(activityLogs),
  partnerProfile: one(partners, {
    fields: [users.id],
    references: [partners.userId],
  }),
}));

export const restaurantsRelations = relations(restaurants, ({ one, many }) => ({
  owner: one(users, {
    fields: [restaurants.ownerId],
    references: [users.id],
    relationName: 'owner',
  }),
  partner: one(users, {
    fields: [restaurants.partnerId],
    references: [users.id],
    relationName: 'partner',
  }),
  members: many(restaurantMembers),
  categories: many(menuCategories),
  items: many(menuItems),
  subscriptions: many(subscriptions),
  qrCodes: many(qrCodes),
  billingEvents: many(billingEvents),
  activityLogs: many(activityLogs),
  partnerRelationship: one(partnerRestaurants, {
    fields: [restaurants.id],
    references: [partnerRestaurants.restaurantId],
  }),
}));

export const restaurantMembersRelations = relations(
  restaurantMembers,
  ({ one }) => ({
    restaurant: one(restaurants, {
      fields: [restaurantMembers.restaurantId],
      references: [restaurants.id],
    }),
    user: one(users, {
      fields: [restaurantMembers.userId],
      references: [users.id],
    }),
    invitedByUser: one(users, {
      fields: [restaurantMembers.invitedBy],
      references: [users.id],
    }),
  })
);

export const menuCategoriesRelations = relations(menuCategories, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [menuCategories.restaurantId],
    references: [restaurants.id],
  }),
  items: many(menuItems),
}));

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [menuItems.restaurantId],
    references: [restaurants.id],
  }),
  category: one(menuCategories, {
    fields: [menuItems.categoryId],
    references: [menuCategories.id],
  }),
}));

export const partnersRelations = relations(partners, ({ one, many }) => ({
  user: one(users, {
    fields: [partners.userId],
    references: [users.id],
  }),
  partnerRestaurants: many(partnerRestaurants),
  subscriptions: many(subscriptions),
  billingEvents: many(billingEvents),
  payouts: many(partnerPayouts),
}));

export const partnerRestaurantsRelations = relations(
  partnerRestaurants,
  ({ one }) => ({
    partner: one(partners, {
      fields: [partnerRestaurants.partnerId],
      references: [partners.id],
    }),
    restaurant: one(restaurants, {
      fields: [partnerRestaurants.restaurantId],
      references: [restaurants.id],
    }),
    claimedByUser: one(users, {
      fields: [partnerRestaurants.claimedBy],
      references: [users.id],
    }),
  })
);

export const plansRelations = relations(plans, ({ many }) => ({
  subscriptions: many(subscriptions),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [subscriptions.restaurantId],
    references: [restaurants.id],
  }),
  plan: one(plans, {
    fields: [subscriptions.planId],
    references: [plans.id],
  }),
  partner: one(partners, {
    fields: [subscriptions.partnerId],
    references: [partners.id],
  }),
  billingEvents: many(billingEvents),
}));

export const billingEventsRelations = relations(billingEvents, ({ one }) => ({
  subscription: one(subscriptions, {
    fields: [billingEvents.subscriptionId],
    references: [subscriptions.id],
  }),
  restaurant: one(restaurants, {
    fields: [billingEvents.restaurantId],
    references: [restaurants.id],
  }),
  partner: one(partners, {
    fields: [billingEvents.partnerId],
    references: [partners.id],
  }),
  payout: one(partnerPayouts, {
    fields: [billingEvents.id],
    references: [partnerPayouts.billingEventId],
  }),
}));

export const partnerPayoutsRelations = relations(partnerPayouts, ({ one }) => ({
  partner: one(partners, {
    fields: [partnerPayouts.partnerId],
    references: [partners.id],
  }),
  billingEvent: one(billingEvents, {
    fields: [partnerPayouts.billingEventId],
    references: [billingEvents.id],
  }),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [invitations.restaurantId],
    references: [restaurants.id],
  }),
  partner: one(partners, {
    fields: [invitations.partnerId],
    references: [partners.id],
  }),
  invitedByUser: one(users, {
    fields: [invitations.invitedBy],
    references: [users.id],
    relationName: 'invitedBy',
  }),
  acceptedByUser: one(users, {
    fields: [invitations.acceptedBy],
    references: [users.id],
    relationName: 'acceptedBy',
  }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [activityLogs.restaurantId],
    references: [restaurants.id],
  }),
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

export const qrCodesRelations = relations(qrCodes, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [qrCodes.restaurantId],
    references: [restaurants.id],
  }),
}));

/* ============================================================
   TYPE EXPORTS
   ============================================================ */

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Restaurant = typeof restaurants.$inferSelect;
export type NewRestaurant = typeof restaurants.$inferInsert;

export type RestaurantMember = typeof restaurantMembers.$inferSelect;
export type NewRestaurantMember = typeof restaurantMembers.$inferInsert;

export type MenuCategory = typeof menuCategories.$inferSelect;
export type NewMenuCategory = typeof menuCategories.$inferInsert;

export type MenuItem = typeof menuItems.$inferSelect;
export type NewMenuItem = typeof menuItems.$inferInsert;

export type Partner = typeof partners.$inferSelect;
export type NewPartner = typeof partners.$inferInsert;

export type PartnerRestaurant = typeof partnerRestaurants.$inferSelect;
export type NewPartnerRestaurant = typeof partnerRestaurants.$inferInsert;

export type Plan = typeof plans.$inferSelect;
export type NewPlan = typeof plans.$inferInsert;

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;

export type BillingEvent = typeof billingEvents.$inferSelect;
export type NewBillingEvent = typeof billingEvents.$inferInsert;

export type PartnerPayout = typeof partnerPayouts.$inferSelect;
export type NewPartnerPayout = typeof partnerPayouts.$inferInsert;

export type Invitation = typeof invitations.$inferSelect;
export type NewInvitation = typeof invitations.$inferInsert;

export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;

export type QrCode = typeof qrCodes.$inferSelect;
export type NewQrCode = typeof qrCodes.$inferInsert;

export type BugReport = typeof bugReports.$inferSelect;
export type NewBugReport = typeof bugReports.$inferInsert;
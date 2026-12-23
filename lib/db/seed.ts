import 'dotenv/config';
import QRCode from 'qrcode';
import { db } from './drizzle';
import {
  users,
  restaurants,
  restaurantMembers,
  partners,
  partnerRestaurants,
  plans,
  subscriptions,
  menuCategories,
  menuItems,
  qrCodes,
  invitations,
  billingEvents,
} from './schema';
import { hashPassword } from '@/lib/auth/password';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const DAY = 24 * 60 * 60 * 1000;

async function qrDataUrlFor(id: number) {
  return QRCode.toDataURL(`${BASE_URL}/q/${id}`, {
    width: 720,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#2B1A12', light: '#FFFFFF' },
  });
}

type SeedItem = {
  name: string;
  description: string;
  price: string;
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  spiceLevel?: number;
  calories?: number;
  allergens?: string[];
};

async function insertMenu(
  restaurantId: number,
  categories: { name: string; description: string; items: SeedItem[] }[]
) {
  for (let c = 0; c < categories.length; c++) {
    const def = categories[c];
    const [category] = await db
      .insert(menuCategories)
      .values({
        restaurantId,
        name: def.name,
        description: def.description,
        displayOrder: c + 1,
        isActive: true,
      })
      .returning();

    for (let i = 0; i < def.items.length; i++) {
      const item = def.items[i];
      await db.insert(menuItems).values({
        restaurantId,
        categoryId: category.id,
        name: item.name,
        description: item.description,
        price: item.price,
        isAvailable: true,
        isVegetarian: item.isVegetarian ?? false,
        isVegan: item.isVegan ?? false,
        isGlutenFree: item.isGlutenFree ?? false,
        spiceLevel: item.spiceLevel ?? 0,
        calories: item.calories ?? null,
        allergens: item.allergens ?? [],
        displayOrder: i + 1,
      });
    }
  }
}

async function seed() {
  console.log('🌱 Starting MENQUO database seed...');

  /* ---------- 1. Plans ---------- */
  console.log('📋 Creating subscription plans...');

  const [basicPlan] = await db
    .insert(plans)
    .values({
      key: 'basic',
      name: 'Basic',
      description: 'Digital menu management and QR code',
      price: '99.00',
      interval: 'month',
      currency: 'INR',
      features: [
        'Digital menu management',
        'Unlimited menu items',
        'QR code generation',
        'Mobile-friendly public menu',
        'Basic analytics',
      ],
      limits: { menuItems: null, images: 50, locations: 1, staff: 3 },
      isActive: true,
      sortOrder: 1,
    })
    .returning();

  const [orderingPlan] = await db
    .insert(plans)
    .values({
      key: 'ordering',
      name: 'Ordering',
      description: 'Basic features plus online ordering',
      price: '399.00',
      interval: 'month',
      currency: 'INR',
      features: [
        'All Basic features',
        'Online ordering',
        'Order notifications',
        'Order management dashboard',
        'Customer order history',
        'Payment integration ready',
      ],
      limits: { menuItems: null, images: 200, locations: 2, staff: 10 },
      isActive: true,
      sortOrder: 2,
    })
    .returning();

  const [proPlan] = await db
    .insert(plans)
    .values({
      key: 'pro',
      name: 'Pro',
      description: 'Ordering plus live table ordering and advanced capabilities',
      price: '699.00',
      interval: 'month',
      currency: 'INR',
      features: [
        'All Ordering features',
        'Live table ordering',
        'Table-specific QR codes',
        'Real-time order tracking',
        'Advanced analytics & reports',
        'Multi-location support',
        'Priority support',
        'API access (future)',
      ],
      limits: { menuItems: null, images: 500, locations: 10, staff: 50 },
      isActive: true,
      sortOrder: 3,
    })
    .returning();

  console.log(`✅ Plans created: ${basicPlan.name}, ${orderingPlan.name}, ${proPlan.name}`);

  /* ---------- 2. Demo users (password: demo123456) ---------- */
  console.log('👤 Creating demo users...');
  const passwordHash = await hashPassword('demo123456');
  const now = new Date();

  const [restaurantOwner] = await db
    .insert(users)
    .values({
      email: 'owner@demo.menquo.in',
      name: 'Rajesh Kumar',
      passwordHash,
      role: 'restaurant_owner',
      emailVerified: true,
      emailVerifiedAt: now,
    })
    .returning();

  const [partnerUser] = await db
    .insert(users)
    .values({
      email: 'partner@demo.menquo.in',
      name: 'Priya Sharma',
      passwordHash,
      role: 'partner',
      emailVerified: true,
      emailVerifiedAt: now,
    })
    .returning();

  const [platformAdmin] = await db
    .insert(users)
    .values({
      email: 'admin@menquo.in',
      name: 'MENQUO Admin',
      passwordHash,
      role: 'platform_admin',
      emailVerified: true,
      emailVerifiedAt: now,
    })
    .returning();
  void platformAdmin;

  /* ---------- 3. Demo partner ---------- */
  console.log('🤝 Creating demo partner...');
  const [demoPartner] = await db
    .insert(partners)
    .values({
      userId: partnerUser.id,
      companyName: 'Digital Dine Solutions',
      businessType: 'agency',
      gstNumber: '29AAAAA0000A1Z5',
      panNumber: 'AAAAA0000A',
      bankAccountName: 'Digital Dine Solutions',
      bankAccountNumber: '1234567890',
      bankIfscCode: 'HDFC0001234',
      bankName: 'HDFC Bank',
      kycStatus: 'verified',
      kycSubmittedAt: new Date(now.getTime() - 7 * DAY),
      kycVerifiedAt: now,
      defaultCommissionType: 'fixed_fee',
      defaultCommissionValue: '99.00',
      isActive: true,
    })
    .returning();

  /* ---------- 4. Demo restaurant #1 — Spice Garden (owned, active) ---------- */
  console.log('🍽️ Creating Spice Garden...');
  const [spiceGarden] = await db
    .insert(restaurants)
    .values({
      slug: 'spice-garden-bangalore',
      name: 'Spice Garden',
      description:
        'Authentic North Indian cuisine in a warm, inviting atmosphere. Serving traditional recipes passed down through generations.',
      logoUrl: null,
      coverImageUrl: null,
      address: '123 Brigade Road',
      city: 'Bangalore',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'IN',
      phone: '+91 80 1234 5678',
      email: 'hello@spicegarden.example.com',
      website: 'https://spicegarden.example.com',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      status: 'active',
      ownerId: restaurantOwner.id,
      partnerId: partnerUser.id,
    })
    .returning();

  await db.insert(partnerRestaurants).values({
    partnerId: demoPartner.id,
    restaurantId: spiceGarden.id,
    customerFacingPrice: '599.00',
    commissionType: 'fixed_fee',
    commissionValue: '500.00', // Partner keeps ₹500; MENQUO keeps ₹99
    status: 'claimed',
    claimedAt: now,
    claimedBy: restaurantOwner.id,
    retainsManagementAccess: false,
  });

  await db.insert(restaurantMembers).values({
    restaurantId: spiceGarden.id,
    userId: restaurantOwner.id,
    role: 'owner',
    joinedAt: now,
  });

  // Honesty: no payment provider is connected. Keep Stripe references empty.
  const [spiceSub] = await db
    .insert(subscriptions)
    .values({
      restaurantId: spiceGarden.id,
      planId: basicPlan.id,
      partnerId: demoPartner.id,
      status: 'active',
      currentPeriodStart: now,
      currentPeriodEnd: new Date(now.getTime() + 30 * DAY),
      metadata: { source: 'seed_demo', billingMode: 'comped_demo' },
    })
    .returning();

  await db.insert(billingEvents).values({
    subscriptionId: spiceSub.id,
    restaurantId: spiceGarden.id,
    partnerId: demoPartner.id,
    type: 'subscription_created',
    amount: '0.00',
    currency: 'INR',
    menquoFee: '0.00',
    partnerShare: '0.00',
    provider: null,
    providerEventId: null,
    providerData: { billingMode: 'comped_demo', note: 'Demo record only — no payment collected' },
    status: 'trial',
    description:
      'Demo subscription record for Spice Garden. No payment was collected — online payments are not connected yet.',
  });

  await insertMenu(spiceGarden.id, [
    {
      name: 'Starters',
      description: 'Begin your meal with our delicious appetizers',
      items: [
        {
          name: 'Paneer Tikka',
          description: 'Cottage cheese marinated in yogurt and spices, grilled to perfection',
          price: '280.00',
          isVegetarian: true,
          spiceLevel: 2,
          allergens: ['Dairy'],
        },
        {
          name: 'Chicken Tikka',
          description: 'Boneless chicken marinated in aromatic spices, cooked in tandoor',
          price: '320.00',
          spiceLevel: 3,
          allergens: ['Dairy'],
        },
        {
          name: 'Hara Bhara Kebab',
          description: 'Spinach and potato patties with mild spices, shallow fried',
          price: '220.00',
          isVegetarian: true,
          isVegan: true,
          spiceLevel: 1,
        },
      ],
    },
    {
      name: 'Main Course',
      description: 'Hearty and flavorful main dishes',
      items: [
        {
          name: 'Butter Chicken',
          description: 'Tender chicken in rich tomato and butter gravy, a classic favorite',
          price: '420.00',
          spiceLevel: 1,
          allergens: ['Dairy', 'Nuts'],
        },
        {
          name: 'Paneer Butter Masala',
          description: 'Cottage cheese cubes in creamy tomato and cashew gravy',
          price: '360.00',
          isVegetarian: true,
          spiceLevel: 1,
          allergens: ['Dairy', 'Nuts'],
        },
        {
          name: 'Lamb Rogan Josh',
          description: 'Slow-cooked lamb in aromatic Kashmiri spices',
          price: '480.00',
          spiceLevel: 3,
          allergens: ['Dairy'],
        },
        {
          name: 'Dal Makhani',
          description: 'Black lentils simmered overnight with butter and cream',
          price: '280.00',
          isVegetarian: true,
          spiceLevel: 1,
          allergens: ['Dairy'],
        },
      ],
    },
    {
      name: 'Breads & Rice',
      description: 'Freshly baked breads and aromatic rice dishes',
      items: [
        {
          name: 'Butter Naan',
          description: 'Soft leavened bread brushed with butter',
          price: '60.00',
          isVegetarian: true,
          spiceLevel: 0,
          allergens: ['Gluten', 'Dairy'],
        },
        {
          name: 'Garlic Naan',
          description: 'Naan topped with fresh garlic and coriander',
          price: '70.00',
          isVegetarian: true,
          isVegan: true,
          spiceLevel: 0,
          allergens: ['Gluten'],
        },
        {
          name: 'Jeera Rice',
          description: 'Basmati rice tempered with cumin seeds',
          price: '120.00',
          isVegetarian: true,
          isVegan: true,
          isGlutenFree: true,
          spiceLevel: 0,
        },
        {
          name: 'Biryani Rice',
          description: 'Fragrant basmati rice with whole spices',
          price: '150.00',
          isVegetarian: true,
          isGlutenFree: true,
          spiceLevel: 0,
        },
      ],
    },
    {
      name: 'Beverages',
      description: 'Refreshing drinks to complement your meal',
      items: [
        {
          name: 'Masala Chai',
          description: 'Traditional Indian spiced tea',
          price: '40.00',
          isVegetarian: true,
          spiceLevel: 0,
          allergens: ['Dairy'],
        },
        {
          name: 'Sweet Lassi',
          description: 'Sweetened yogurt drink, cooling and refreshing',
          price: '80.00',
          isVegetarian: true,
          spiceLevel: 0,
          allergens: ['Dairy'],
        },
        {
          name: 'Mango Lassi',
          description: 'Blend of mango pulp, yogurt and cardamom',
          price: '100.00',
          isVegetarian: true,
          spiceLevel: 0,
          allergens: ['Dairy'],
        },
        {
          name: 'Fresh Lime Soda',
          description: 'Fresh lime juice with soda, sweet or salted',
          price: '60.00',
          isVegetarian: true,
          isVegan: true,
          spiceLevel: 0,
        },
      ],
    },
    {
      name: 'Desserts',
      description: 'Sweet endings to your dining experience',
      items: [
        {
          name: 'Gulab Jamun',
          description: 'Soft milk-solid dumplings in rose-scented syrup (2 pcs)',
          price: '120.00',
          isVegetarian: true,
          spiceLevel: 0,
          allergens: ['Dairy', 'Gluten'],
        },
        {
          name: 'Kulfi',
          description: 'Traditional Indian ice cream with pistachios and cardamom',
          price: '140.00',
          isVegetarian: true,
          isGlutenFree: true,
          spiceLevel: 0,
          allergens: ['Dairy', 'Nuts'],
        },
      ],
    },
  ]);

  /* ---------- 5. QR codes with real PNG data URLs ---------- */
  console.log('📱 Creating QR codes...');
  const qrDefs = [
    { type: 'menu' as const, tableIdentifier: null, label: 'Main Menu QR Code' },
    ...[1, 2, 3, 4, 5].map((n) => ({
      type: 'table' as const,
      tableIdentifier: `T0${n}`,
      label: `Table ${n} - Order Here`,
    })),
  ];
  for (const def of qrDefs) {
    const [qr] = await db
      .insert(qrCodes)
      .values({
        restaurantId: spiceGarden.id,
        type: def.type,
        tableIdentifier: def.tableIdentifier,
        label: def.label,
        qrDataUrl: '',
        isActive: true,
      })
      .returning();
    const dataUrl = await qrDataUrlFor(qr.id);
    await db.update(qrCodes).set({ qrDataUrl: dataUrl }).where(eqId(qr.id));
  }

  /* ---------- 6. Demo restaurant #2 — Coastal Curry House (unclaimed partner client) ---------- */
  console.log('🌴 Creating Coastal Curry House (unclaimed partner client)...');
  const [coastal] = await db
    .insert(restaurants)
    .values({
      slug: 'coastal-curry-house',
      name: 'Coastal Curry House',
      description:
        'Fresh coastal Karnataka and Goan favourites — coconut curries, fiery fish fry and warm appams, served by the sea.',
      address: 'Ground Floor, Balmatta Road',
      city: 'Mangalore',
      state: 'Karnataka',
      postalCode: '575001',
      country: 'IN',
      phone: '+91 824 555 0142',
      email: 'newowner@demo.menquo.in',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      status: 'draft',
      ownerId: null, // Claimed by the invited owner — never owned by the partner
      partnerId: partnerUser.id, // Commercial attribution only
    })
    .returning();

  await db.insert(partnerRestaurants).values({
    partnerId: demoPartner.id,
    restaurantId: coastal.id,
    customerFacingPrice: '799.00',
    commissionType: 'fixed_fee',
    commissionValue: '650.00', // Partner keeps ₹650; MENQUO keeps ₹149
    status: 'onboarding',
    retainsManagementAccess: true,
  });

  const coastalTrialEnd = new Date(now.getTime() + 30 * DAY);
  const [coastalSub] = await db
    .insert(subscriptions)
    .values({
      restaurantId: coastal.id,
      planId: orderingPlan.id,
      partnerId: demoPartner.id,
      status: 'trialing',
      trialStart: now,
      trialEnd: coastalTrialEnd,
      currentPeriodStart: now,
      currentPeriodEnd: coastalTrialEnd,
      metadata: {
        source: 'partner_onboarding',
        billingMode: 'demo_no_provider',
        customerFacingPrice: '799.00',
        partnerShare: '650.00',
        menquoFee: '149.00',
      },
    })
    .returning();

  await db.insert(billingEvents).values({
    subscriptionId: coastalSub.id,
    restaurantId: coastal.id,
    partnerId: demoPartner.id,
    type: 'subscription_created',
    amount: '0.00',
    currency: 'INR',
    menquoFee: '0.00',
    partnerShare: '0.00',
    provider: null,
    providerEventId: null,
    providerData: { billingMode: 'demo_no_provider' },
    status: 'trial',
    description:
      '30-day free trial started on the Ordering plan via partner Digital Dine Solutions. No payment collected.',
  });

  await insertMenu(coastal.id, [
    {
      name: 'Coastal Starters',
      description: 'Crisp fried bites and light soups to open the meal',
      items: [
        {
          name: 'Fish Fry Rava',
          description: 'Kingfish steaks coated in semolina and red chilli, pan-fried crisp',
          price: '340.00',
          spiceLevel: 3,
          allergens: ['Fish'],
        },
        {
          name: 'Prawn Koliwada',
          description: 'Batter-fried prawns with carom seeds and a squeeze of lime',
          price: '380.00',
          spiceLevel: 2,
          allergens: ['Shellfish', 'Gluten'],
        },
        {
          name: 'Kane Rava Fry',
          description: 'Lady fish pan-fried in a robust chilli-semolina crust',
          price: '360.00',
          spiceLevel: 3,
          allergens: ['Fish'],
        },
        {
          name: 'Mushroom Pepper Fry',
          description: 'Button mushrooms tossed with black pepper and curry leaves',
          price: '260.00',
          isVegetarian: true,
          isVegan: true,
          spiceLevel: 2,
        },
      ],
    },
    {
      name: 'Coconut Curries',
      description: 'Slow-simmered curries with fresh coconut and coastal spices',
      items: [
        {
          name: 'Chicken Ghee Roast',
          description:
            'Mangalorean classic — chicken roasted in ghee with byadgi chilli and jaggery',
          price: '420.00',
          spiceLevel: 4,
          allergens: ['Dairy'],
        },
        {
          name: 'Meen Gassi',
          description: 'Seer fish simmered in a tangy coconut and tamarind curry',
          price: '460.00',
          spiceLevel: 2,
          allergens: ['Fish'],
        },
        {
          name: 'Kadala Curry',
          description: 'Black chickpeas in roasted coconut gravy, served with appam',
          price: '260.00',
          isVegetarian: true,
          isVegan: true,
          isGlutenFree: true,
          spiceLevel: 2,
        },
        {
          name: 'Vegetable Malabar Curry',
          description: 'Seasonal vegetables in a mild coconut milk and green chilli curry',
          price: '280.00',
          isVegetarian: true,
          isVegan: true,
          isGlutenFree: true,
          spiceLevel: 1,
        },
      ],
    },
    {
      name: 'Appams & Rice',
      description: 'Freshly made to mop up every drop of curry',
      items: [
        {
          name: 'Appam (2 pcs)',
          description: 'Lacy fermented rice pancakes with soft centres',
          price: '90.00',
          isVegetarian: true,
          isVegan: true,
          isGlutenFree: true,
          spiceLevel: 0,
        },
        {
          name: 'Neer Dosa (3 pcs)',
          description: 'Soft, thin rice crepes — light and delicate',
          price: '100.00',
          isVegetarian: true,
          isVegan: true,
          isGlutenFree: true,
          spiceLevel: 0,
        },
        {
          name: 'Coastal Ghee Rice',
          description: 'Short-grain rice tossed with ghee, fried onions and cashews',
          price: '190.00',
          isVegetarian: true,
          isGlutenFree: true,
          spiceLevel: 0,
          allergens: ['Dairy', 'Nuts'],
        },
      ],
    },
  ]);

  /* ---------- 7. Owner claim invitation for Coastal Curry House ---------- */
  console.log('📨 Creating owner claim invitation...');
  await db.insert(invitations).values({
    type: 'partner_to_restaurant',
    email: 'newowner@demo.menquo.in',
    restaurantId: coastal.id,
    partnerId: demoPartner.id,
    invitedBy: partnerUser.id,
    role: 'owner',
    status: 'pending',
    token: 'claim_demo_token_abc123',
    expiresAt: new Date(now.getTime() + 14 * DAY),
  });

  console.log('');
  console.log('🎉 MENQUO database seed completed successfully!');
  console.log('');
  console.log('📋 Demo credentials (password for all: demo123456)');
  console.log('   Restaurant owner: owner@demo.menquo.in');
  console.log('   Partner:          partner@demo.menquo.in');
  console.log('   Platform admin:   admin@menquo.in');
  console.log('');
  console.log('🍽️ Owned restaurant:   Spice Garden (/r/spice-garden-bangalore)');
  console.log('🌴 Unclaimed client:  Coastal Curry House (claim link /invite/claim_demo_token_abc123)');
  console.log('🤝 Partner:           Digital Dine Solutions');
  console.log('');
  console.log('ℹ️  No payment provider is connected. Subscription and billing records are demo data.');
  console.log('');
}

// tiny local helper so the file doesn't depend on drizzle operators for a single eq
import { eq } from 'drizzle-orm';
function eqId(id: number) {
  return eq(qrCodes.id, id);
}

seed()
  .catch((error) => {
    console.error('❌ Seed process failed:', error);
    process.exit(1);
  })
  .finally(() => {
    console.log('🏁 Seed process finished. Exiting...');
    process.exit(0);
  });

import QRCode from 'qrcode';
import { and, eq } from 'drizzle-orm';
import { db } from '../lib/db/drizzle';
import {
  billingEvents,
  invitations,
  menuCategories,
  menuItems,
  partnerRestaurants,
  partners,
  plans,
  qrCodes,
  restaurants,
  subscriptions,
  users,
} from '../lib/db/schema';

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

async function backfill() {
  const now = new Date();

  const ownerRows = await db
    .select()
    .from(users)
    .where(eq(users.email, 'owner@demo.menquo.in'))
    .limit(1);
  const partnerUserRows = await db
    .select()
    .from(users)
    .where(eq(users.email, 'partner@demo.menquo.in'))
    .limit(1);
  const owner = ownerRows[0];
  const partnerUser = partnerUserRows[0];
  if (!owner || !partnerUser) throw new Error('Demo users missing. Run the seed first.');

  const partnerRows = await db
    .select()
    .from(partners)
    .where(eq(partners.userId, partnerUser.id))
    .limit(1);
  const partner = partnerRows[0];
  if (!partner) throw new Error('Demo partner missing. Run the seed first.');

  const planRows = await db.select().from(plans);
  const basic = planRows.find((p) => p.key === 'basic');
  const ordering = planRows.find((p) => p.key === 'ordering');
  if (!basic || !ordering) throw new Error('Plans missing. Run the seed first.');

  /* ---------- 1. Spice Garden subscription + billing honesty ---------- */
  const spiceRows = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, 'spice-garden-bangalore'))
    .limit(1);
  const spice = spiceRows[0];
  if (!spice) throw new Error('Demo restaurant missing. Run the seed first.');

  const spiceSubs = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.restaurantId, spice.id))
    .limit(1);
  const spiceSub = spiceSubs[0];
  if (spiceSub) {
    await db
      .update(subscriptions)
      .set({
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        stripePriceId: null,
        metadata: { source: 'seed_demo', billingMode: 'comped_demo' },
        updatedAt: now,
      })
      .where(eq(subscriptions.id, spiceSub.id));

    await db
      .update(billingEvents)
      .set({
        type: 'subscription_created',
        amount: '0.00',
        menquoFee: '0.00',
        partnerShare: '0.00',
        provider: null,
        providerEventId: null,
        providerData: { billingMode: 'comped_demo', note: 'Demo record only — no payment collected' },
        status: 'trial',
        description:
          'Demo subscription record for Spice Garden. No payment was collected — online payments are not connected yet.',
      })
      .where(eq(billingEvents.subscriptionId, spiceSub.id));
  }

  /* ---------- 2. Real QR images for existing QR rows ---------- */
  const qrRows = await db.select().from(qrCodes).where(eq(qrCodes.restaurantId, spice.id));
  for (const qr of qrRows) {
    const dataUrl = await qrDataUrlFor(qr.id);
    await db
      .update(qrCodes)
      .set({ qrDataUrl: dataUrl, updatedAt: now })
      .where(eq(qrCodes.id, qr.id));
  }
  console.log(`Regenerated ${qrRows.length} QR code image(s).`);

  /* ---------- 3. Unclaimed partner client: Coastal Curry House ---------- */
  let clientRows = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, 'coastal-curry-house'))
    .limit(1);
  let client = clientRows[0];

  if (!client) {
    const inserted = await db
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
        ownerId: null,
        partnerId: partnerUser.id,
      })
      .returning();
    client = inserted[0];
    console.log(`Created unclaimed client restaurant #${client.id}.`);
  } else {
    await db
      .update(restaurants)
      .set({
        ownerId: null,
        status: 'draft',
        email: 'newowner@demo.menquo.in',
        partnerId: partnerUser.id,
        updatedAt: now,
      })
      .where(eq(restaurants.id, client.id));
  }

  const relRows = await db
    .select()
    .from(partnerRestaurants)
    .where(
      and(
        eq(partnerRestaurants.restaurantId, client.id),
        eq(partnerRestaurants.partnerId, partner.id)
      )
    )
    .limit(1);
  if (!relRows[0]) {
    await db.insert(partnerRestaurants).values({
      partnerId: partner.id,
      restaurantId: client.id,
      customerFacingPrice: '799.00',
      commissionType: 'fixed_fee',
      commissionValue: '650.00',
      status: 'onboarding',
      retainsManagementAccess: true,
    });
  } else {
    await db
      .update(partnerRestaurants)
      .set({
        customerFacingPrice: '799.00',
        commissionType: 'fixed_fee',
        commissionValue: '650.00',
        status: 'onboarding',
        retainsManagementAccess: true,
        updatedAt: now,
      })
      .where(eq(partnerRestaurants.id, relRows[0].id));
  }

  const clientSubs = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.restaurantId, client.id))
    .limit(1);
  if (!clientSubs[0]) {
    const trialEnd = new Date(now.getTime() + 30 * DAY);
    const [sub] = await db
      .insert(subscriptions)
      .values({
        restaurantId: client.id,
        planId: ordering.id,
        partnerId: partner.id,
        status: 'trialing',
        trialStart: now,
        trialEnd,
        currentPeriodStart: now,
        currentPeriodEnd: trialEnd,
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
      subscriptionId: sub.id,
      restaurantId: client.id,
      partnerId: partner.id,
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
  }

  // Menu for Coastal Curry House (only if it has no categories yet)
  const clientCats = await db
    .select()
    .from(menuCategories)
    .where(eq(menuCategories.restaurantId, client.id));
  if (clientCats.length === 0) {
    type SeedItem = {
      name: string;
      description: string;
      price: string;
      isVegetarian?: boolean;
      isVegan?: boolean;
      isGlutenFree?: boolean;
      spiceLevel?: number;
      allergens?: string[];
    };
    const catDefs: { name: string; description: string; items: SeedItem[] }[] = [
      {
        name: 'Coastal Starters',
        description: 'Crisp fried bites and light soups to open the meal',
        items: [
          {
            name: 'Fish Fry Rava',
            description: 'Kingfish steaks coated in semolina and red chilli, pan-fried crisp',
            price: '340.00',
            isVegetarian: false,
            spiceLevel: 3,
            allergens: ['Fish'],
          },
          {
            name: 'Prawn Koliwada',
            description: 'Batter-fried prawns with carom seeds and a squeeze of lime',
            price: '380.00',
            isVegetarian: false,
            spiceLevel: 2,
            allergens: ['Shellfish', 'Gluten'],
          },
          {
            name: 'Kane Rava Fry',
            description: 'Lady fish pan-fried in a robust chilli-semolina crust',
            price: '360.00',
            isVegetarian: false,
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
            description: 'Mangalorean classic — chicken roasted in ghee with byadgi chilli and jaggery',
            price: '420.00',
            isVegetarian: false,
            spiceLevel: 4,
            allergens: ['Dairy'],
          },
          {
            name: 'Meen Gassi',
            description: 'Seer fish simmered in a tangy coconut and tamarind curry',
            price: '460.00',
            isVegetarian: false,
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
    ];

    for (let c = 0; c < catDefs.length; c++) {
      const def = catDefs[c];
      const [cat] = await db
        .insert(menuCategories)
        .values({
          restaurantId: client.id,
          name: def.name,
          description: def.description,
          displayOrder: c + 1,
          isActive: true,
        })
        .returning();
      for (let i = 0; i < def.items.length; i++) {
        const item = def.items[i];
        await db.insert(menuItems).values({
          restaurantId: client.id,
          categoryId: cat.id,
          name: item.name,
          description: item.description,
          price: item.price,
          isAvailable: true,
          isVegetarian: item.isVegetarian,
          isVegan: item.isVegan ?? false,
          isGlutenFree: item.isGlutenFree ?? false,
          spiceLevel: item.spiceLevel,
          allergens: item.allergens ?? [],
          displayOrder: i + 1,
        });
      }
    }
    console.log('Created Coastal Curry House menu.');
  }

  /* ---------- 4. Repoint the demo claim invite to the unclaimed client ---------- */
  const inviteRows = await db.select().from(invitations);
  const demoInvite =
    inviteRows.find((inv) => inv.token === 'claim_demo_token_abc123') ??
    inviteRows.find((inv) => inv.email === 'newowner@demo.menquo.in');

  const expiresAt = new Date(now.getTime() + 14 * DAY);
  if (demoInvite) {
    await db
      .update(invitations)
      .set({
        type: 'partner_to_restaurant',
        email: 'newowner@demo.menquo.in',
        restaurantId: client.id,
        partnerId: partner.id,
        invitedBy: partnerUser.id,
        role: 'owner',
        status: 'pending',
        token: 'claim_demo_token_abc123',
        expiresAt,
        acceptedAt: null,
        acceptedBy: null,
        updatedAt: now,
      })
      .where(eq(invitations.id, demoInvite.id));
  } else {
    await db.insert(invitations).values({
      type: 'partner_to_restaurant',
      email: 'newowner@demo.menquo.in',
      restaurantId: client.id,
      partnerId: partner.id,
      invitedBy: partnerUser.id,
      role: 'owner',
      status: 'pending',
      token: 'claim_demo_token_abc123',
      expiresAt,
    });
  }
  console.log('Demo claim invite now points to Coastal Curry House.');

  console.log('✅ Demo backfill complete.');
  process.exit(0);
}

backfill().catch((error) => {
  console.error(error);
  process.exit(1);
});

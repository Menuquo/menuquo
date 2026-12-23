import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { plans as plansTable, restaurants, subscriptions } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Pricing',
  description: 'Simple MENQUO pricing for restaurants — Basic, Ordering and Pro plans in INR.',
};

type PublicPlan = {
  id: number;
  key: string;
  name: string;
  description: string | null;
  price: string;
  interval: string;
  features: string[];
  sortOrder: number;
};

const FALLBACK_PLANS: PublicPlan[] = [
  {
    id: -1,
    key: 'basic',
    name: 'Basic',
    description: 'Digital menu management and QR code',
    price: '99.00',
    interval: 'month',
    sortOrder: 1,
    features: ['Digital menu management', 'Unlimited menu items', 'QR code generation', 'Mobile-friendly public menu', 'Basic analytics'],
  },
  {
    id: -2,
    key: 'ordering',
    name: 'Ordering',
    description: 'Basic features plus online ordering',
    price: '399.00',
    interval: 'month',
    sortOrder: 2,
    features: ['All Basic features', 'Online ordering', 'Order notifications', 'Order management dashboard', 'Customer order history', 'Payment integration ready'],
  },
  {
    id: -3,
    key: 'pro',
    name: 'Pro',
    description: 'Ordering plus live table ordering and advanced capabilities',
    price: '699.00',
    interval: 'month',
    sortOrder: 3,
    features: ['All Ordering features', 'Live table ordering', 'Table-specific QR codes', 'Real-time order tracking', 'Advanced analytics & reports', 'Multi-location support', 'Priority support', 'API access (future)'],
  },
];

async function getPlans(): Promise<PublicPlan[]> {
  try {
    const rows = await db
      .select()
      .from(plansTable)
      .where(eq(plansTable.isActive, true))
      .orderBy(asc(plansTable.sortOrder));
    if (rows.length === 0) return FALLBACK_PLANS;
    return rows.map((p) => ({
      id: p.id,
      key: p.key,
      name: p.name,
      description: p.description,
      price: p.price,
      interval: p.interval,
      features: p.features ?? [],
      sortOrder: p.sortOrder,
    }));
  } catch {
    return FALLBACK_PLANS;
  }
}

export default async function PricingPage() {
  const [plans, user] = await Promise.all([getPlans(), getUser()]);

  let currentPlanId: number | null = null;
  if (user) {
    const rows = await db
      .select({ planId: subscriptions.planId })
      .from(subscriptions)
      .innerJoin(restaurants, eq(subscriptions.restaurantId, restaurants.id))
      .where(eq(restaurants.ownerId, user.id))
      .limit(1);
    currentPlanId = rows[0]?.planId ?? null;
  }

  const ctaFor = (plan: PublicPlan) => {
    if (!user) {
      return { href: '/sign-up', label: 'Start free trial' };
    }
    if (user.role === 'partner' || user.role === 'partner_staff') {
      return { href: '/partner', label: 'Open partner dashboard' };
    }
    return { href: '/dashboard/billing', label: `View ${plan.name} in billing` };
  };

  return (
    <main className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(55%_70%_at_50%_0%,hsl(30_80%_92%/0.9),transparent)]"
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Pricing</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
            Simple plans for every restaurant
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-stone-600">
            Every plan starts with a 14-day free trial. Prices are in Indian Rupees,
            billed monthly, and you can change plans anytime.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const featured = plan.key === 'ordering';
            const isCurrent = currentPlanId !== null && currentPlanId === plan.id;
            const cta = ctaFor(plan);
            return (
              <div
                key={plan.key}
                className={`relative flex flex-col rounded-3xl border bg-white p-8 ${
                  featured
                    ? 'border-primary/40 shadow-[0_25px_60px_-30px_hsl(25_75%_42%_/_0.55)] ring-1 ring-primary/20'
                    : 'border-warm-border shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]'
                }`}
              >
                {featured && (
                  <span className="absolute -top-3 left-8 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                    Most popular
                  </span>
                )}
                {isCurrent && (
                  <span className="absolute -top-3 right-8 rounded-full bg-sage px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Your plan
                  </span>
                )}
                <h2 className="font-display text-xl font-bold text-stone-900">{plan.name}</h2>
                <p className="mt-1.5 min-h-[3rem] text-sm leading-relaxed text-stone-500">
                  {plan.description}
                </p>
                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-extrabold tracking-tight text-stone-900">
                    {formatINR(plan.price)}
                  </span>
                  <span className="text-sm text-stone-500">/ {plan.interval}</span>
                </p>

                <ul className="mt-7 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-stone-700">
                      <Check className="mt-0.5 size-4 shrink-0 text-sage" strokeWidth={2.5} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  size="lg"
                  variant={featured ? 'default' : 'outline'}
                  className="mt-8 h-12 w-full rounded-full text-base"
                >
                  <Link href={cta.href}>
                    {cta.label}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            );
          })}
        </div>

        <div className="mx-auto mt-12 flex max-w-3xl flex-col items-start gap-3 rounded-2xl border border-warm-border bg-[hsl(30_40%_97%)] p-5 sm:flex-row sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-primary ring-1 ring-warm-border">
            <ShieldCheck className="size-5" />
          </span>
          <p className="text-sm leading-relaxed text-stone-600">
            <span className="font-semibold text-stone-900">A note on payments:</span> online
            subscription billing is being integrated with an Indian payment provider. New
            restaurants start on a free trial with no card required — we never simulate or
            collect payments outside a live provider.
          </p>
        </div>

        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-stone-900">
            Common questions
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                q: 'Do I need a new QR code when I change my menu?',
                a: 'No. Your QR code points to a permanent MENQUO link. Update prices, items or categories anytime and the same QR shows the new menu.',
              },
              {
                q: 'Can I try MENQUO before paying?',
                a: 'Yes. Every new restaurant gets a 14-day free trial on the Basic plan. No card details are required to start.',
              },
              {
                q: 'I manage several restaurants as an agency. Is there a partner plan?',
                a: 'Yes. MENQUO Partners lets you onboard client restaurants, set customer-facing prices and keep a recurring share.',
              },
              {
                q: 'Can my staff edit the menu?',
                a: 'Owners can invite managers and staff from the Team page. Managers can edit the menu; staff get view-only access.',
              },
            ].map((faq) => (
              <div key={faq.q} className="rounded-2xl border border-warm-border bg-white p-5">
                <h3 className="text-sm font-semibold text-stone-900">{faq.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

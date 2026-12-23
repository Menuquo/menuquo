import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import {
  ArrowRight,
  Check,
  CreditCard,
  Handshake,
  QrCode,
  Smartphone,
  Sparkles,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { plans as plansTable } from '@/lib/db/schema';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type PlanPreview = {
  key: string;
  name: string;
  description: string | null;
  price: string;
  features: string[];
};

const FALLBACK_PLANS: PlanPreview[] = [
  {
    key: 'basic',
    name: 'Basic',
    description: 'Digital menu management and QR code',
    price: '99.00',
    features: ['Digital menu management', 'QR code generation', 'Mobile-friendly public menu'],
  },
  {
    key: 'ordering',
    name: 'Ordering',
    description: 'Basic features plus online ordering',
    price: '399.00',
    features: ['Everything in Basic', 'Online ordering', 'Order notifications'],
  },
  {
    key: 'pro',
    name: 'Pro',
    description: 'Ordering plus live table ordering',
    price: '699.00',
    features: ['Everything in Ordering', 'Table-specific QR codes', 'Priority support'],
  },
];

async function getPlanPreviews(): Promise<PlanPreview[]> {
  try {
    const rows = await db
      .select()
      .from(plansTable)
      .where(eq(plansTable.isActive, true))
      .orderBy(asc(plansTable.sortOrder));
    if (rows.length === 0) return FALLBACK_PLANS;
    return rows.map((p) => ({
      key: p.key,
      name: p.name,
      description: p.description,
      price: p.price,
      features: p.features ?? [],
    }));
  } catch {
    return FALLBACK_PLANS;
  }
}

const features = [
  {
    icon: Smartphone,
    title: 'A menu guests love',
    body: 'Mobile-first, fast and beautiful. No app to download — guests just scan and browse.',
  },
  {
    icon: Zap,
    title: 'Update in seconds',
    body: 'Change prices, mark items sold out or add specials. Your menu updates live; printed QRs keep working.',
  },
  {
    icon: QrCode,
    title: 'QR codes that just work',
    body: 'Generate a menu QR or table-specific codes. Download print-ready PNGs in one click.',
  },
  {
    icon: Users,
    title: 'Team access, done right',
    body: 'Invite managers and staff with clear roles. Everyone sees exactly what they should.',
  },
  {
    icon: Handshake,
    title: 'Built for partners',
    body: 'Agencies and freelancers can onboard restaurants, manage their menus and earn recurring revenue.',
  },
  {
    icon: CreditCard,
    title: 'Honest INR pricing',
    body: 'Simple monthly plans starting at ₹99. No setup fees, no surprises.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Create your restaurant',
    body: 'Tell us your restaurant name and city. Your menu page is ready instantly.',
  },
  {
    number: '02',
    title: 'Add your menu',
    body: 'Organise categories, add dishes, prices and dietary labels. Publish with one save.',
  },
  {
    number: '03',
    title: 'Print your QR',
    body: 'Download your QR code, put it on the table, and let guests browse.',
  },
];

export default async function LandingPage() {
  const planPreviews = await getPlanPreviews();

  return (
    <main className="overflow-hidden">
      {/* ------------------------------------------------ Hero */}
      <section className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_15%_0%,hsl(30_80%_92%/0.9),transparent),radial-gradient(45%_45%_at_100%_15%,hsl(145_45%_90%/0.65),transparent)]"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-warm-border bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-stone-700 shadow-[0_1px_2px_rgb(43_26_18_/_0.04)] backdrop-blur">
              <Sparkles className="size-3.5 text-primary" />
              Digital menus · QR codes · Made in India
            </span>
            <h1 className="mt-6 text-balance font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-stone-900 sm:text-6xl lg:text-[4.1rem]">
              Your menu,
              <span className="block text-primary">beautifully digital.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-stone-600">
              MENQUO turns your restaurant menu into a fast, mobile-first
              experience your guests will love — and gives you one dashboard to
              update it in seconds.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base shadow-[0_10px_30px_-10px_hsl(25_75%_42%_/_0.65)]">
                <Link href="/sign-up">
                  Start your free trial
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-warm-border bg-white/80 px-7 text-base">
                <Link href="/r/spice-garden-bangalore" target="_blank" rel="noreferrer">
                  <UtensilsCrossed className="size-4 text-primary" />
                  See a live menu
                </Link>
              </Button>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-600">
              {['14-day free trial', 'No card required', 'Live in under 5 minutes'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span className="flex size-4.5 items-center justify-center rounded-full bg-sage-soft text-sage">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Phone mockup */}
          <div className="relative mx-auto w-full max-w-[420px]">
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -z-10 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_120deg,hsl(30_80%_88%),hsl(145_45%_88%),hsl(25_80%_85%),hsl(30_80%_88%))] opacity-70 blur-3xl"
            />

            <div className="relative mx-auto w-[276px] rounded-[2.6rem] border-[7px] border-stone-900 bg-stone-900 shadow-[0_35px_70px_-25px_rgb(43_26_18_/_0.55)]">
              <div className="overflow-hidden rounded-[2.1rem] bg-[hsl(32_45%_98%)]">
                {/* cover */}
                <div className="relative h-36 bg-[linear-gradient(135deg,hsl(22_70%_38%),hsl(25_80%_52%)_55%,hsl(35_85%_62%))]">
                  <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_20%_30%,white_0,transparent_28%),radial-gradient(circle_at_80%_70%,white_0,transparent_24%)]" />
                  <div className="absolute left-4 top-4 rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
                    Scan · Table 04
                  </div>
                  <div className="absolute -bottom-5 left-4 flex size-12 items-center justify-center rounded-2xl border-2 border-white bg-white font-display text-lg font-extrabold text-primary shadow-md">
                    S
                  </div>
                </div>
                <div className="px-4 pb-5 pt-7">
                  <p className="font-display text-base font-extrabold text-stone-900">Spice Garden</p>
                  <p className="text-[11px] text-stone-500">North Indian · Brigade Road, Bangalore</p>

                  <div className="mt-3 flex gap-1.5 overflow-hidden">
                    {['Starters', 'Main course', 'Breads'].map((c, i) => (
                      <span
                        key={c}
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          i === 0
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-white text-stone-600 ring-1 ring-warm-border'
                        }`}
                      >
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      { name: 'Paneer Tikka', desc: 'Char-grilled cottage cheese', price: '₹280', emoji: '🧀', veg: true },
                      { name: 'Butter Chicken', desc: 'Creamy tomato & butter gravy', price: '₹420', emoji: '🍛', veg: false },
                      { name: 'Garlic Naan', desc: 'Tandoor-baked, garlic butter', price: '₹70', emoji: '🫓', veg: true },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center gap-3 rounded-2xl border border-warm-border/70 bg-white p-2.5 shadow-[0_1px_2px_rgb(43_26_18_/_0.04)]"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(30_45%_94%)] text-lg">
                          {item.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-stone-900">
                            <span
                              className={`inline-flex size-2.5 items-center justify-center rounded-[2px] border ${
                                item.veg ? 'border-sage' : 'border-red-600'
                              }`}
                            >
                              <span className={`size-1 rounded-full ${item.veg ? 'bg-sage' : 'bg-red-600'}`} />
                            </span>
                            {item.name}
                          </p>
                          <p className="truncate text-[10px] text-stone-500">{item.desc}</p>
                        </div>
                        <span className="text-[12px] font-bold text-stone-900">{item.price}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-4 text-center text-[9px] font-medium uppercase tracking-[0.18em] text-stone-400">
                    Powered by MENQUO
                  </p>
                </div>
              </div>
            </div>

            {/* Floating QR card */}
            <div className="absolute -right-3 top-10 hidden w-[112px] rotate-3 rounded-2xl border border-warm-border bg-white p-3 shadow-[0_20px_40px_-18px_rgb(43_26_18_/_0.35)] sm:block">
              <div className="grid aspect-square grid-cols-5 gap-[3px] rounded-lg bg-white p-1">
                {QR_PATTERN.map((on, i) => (
                  <span
                    key={i}
                    className={`rounded-[1.5px] ${on ? 'bg-stone-900' : 'bg-transparent'}`}
                  />
                ))}
              </div>
              <p className="mt-2 text-center text-[9px] font-semibold uppercase tracking-wider text-stone-500">
                Scan for menu
              </p>
            </div>

            {/* Floating update card */}
            <div className="absolute -left-4 bottom-12 hidden -rotate-2 items-center gap-2.5 rounded-2xl border border-warm-border bg-white px-3.5 py-2.5 shadow-[0_20px_40px_-18px_rgb(43_26_18_/_0.35)] sm:flex">
              <span className="flex size-8 items-center justify-center rounded-full bg-sage-soft text-sage">
                <Zap className="size-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-stone-900">Menu updated live</p>
                <p className="text-[10px] text-stone-500">Butter Chicken · ₹420</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Trust strip */}
      <section className="border-y border-warm-border bg-[hsl(30_35%_97%)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { value: '5 min', label: 'To go live with your menu' },
            { value: '1 QR', label: 'Always points to your latest menu' },
            { value: '₹99/mo', label: 'Plans that start small' },
            { value: '0%', label: 'Of your revenue taken by us' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-2xl font-extrabold text-stone-900 sm:text-3xl">{stat.value}</p>
              <p className="mt-1 text-xs text-stone-500 sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ Features */}
      <section id="features" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Built for restaurants</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              Everything your menu needs. Nothing it doesn&apos;t.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
              From your first QR code to managing multiple locations, MENQUO stays out of
              your way and keeps your menu looking its best.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-warm-border bg-white p-6 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_18px_40px_-24px_rgb(43_26_18_/_0.35)]"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-stone-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-y border-warm-border bg-[hsl(30_35%_97%)] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">How it works</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              From paper menu to QR menu in three steps
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative rounded-2xl border border-warm-border bg-white p-7 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
                <span className="font-display text-sm font-extrabold text-primary/80">{step.number}</span>
                <h3 className="mt-3 font-display text-xl font-bold text-stone-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
              <Link href="/sign-up">
                Create your restaurant
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Pricing preview */}
      <section id="pricing" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Pricing</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              Simple pricing that grows with you
            </h2>
            <p className="mt-4 text-base text-stone-600">
              Start with a 14-day free trial. Upgrade, downgrade or cancel whenever you like.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
            {planPreviews.map((plan) => {
              const featured = plan.key === 'ordering';
              return (
                <div
                  key={plan.key}
                  className={`relative flex flex-col rounded-3xl border bg-white p-7 ${
                    featured
                      ? 'border-primary/40 shadow-[0_25px_60px_-30px_hsl(25_75%_42%_/_0.55)] ring-1 ring-primary/20'
                      : 'border-warm-border shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]'
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                      Most popular
                    </span>
                  )}
                  <h3 className="font-display text-lg font-bold text-stone-900">{plan.name}</h3>
                  <p className="mt-1 min-h-[2.5rem] text-sm text-stone-500">{plan.description}</p>
                  <p className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-extrabold text-stone-900">
                      {formatINR(plan.price)}
                    </span>
                    <span className="text-sm text-stone-500">/ month</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {plan.features.slice(0, 5).map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-stone-700">
                        <Check className="mt-0.5 size-4 shrink-0 text-sage" strokeWidth={2.5} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    variant={featured ? 'default' : 'outline'}
                    className="mt-7 h-11 w-full rounded-full"
                  >
                    <Link href="/sign-up">Start free trial</Link>
                  </Button>
                </div>
              );
            })}
          </div>
          <p className="mt-8 text-center text-sm text-stone-500">
            Want the full comparison?{' '}
            <Link href="/pricing" className="font-semibold text-primary hover:underline">
              See all plans & features
            </Link>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ Partners */}
      <section id="partners" className="scroll-mt-20 pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,hsl(22_55%_16%),hsl(22_65%_24%)_55%,hsl(25_70%_32%))] px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(circle,hsl(32_90%_65%/0.35),transparent_65%)]"
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange-100 ring-1 ring-white/15">
                  <Handshake className="size-3.5" />
                  MENQUO Partners
                </span>
                <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Turn restaurant relationships into recurring revenue.
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-orange-50/80">
                  Freelancers, agencies and local IT providers use MENQUO to onboard
                  restaurants, configure their menus and earn a share every month.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-orange-50/90">
                  {[
                    'Set your own customer-facing price for every client',
                    'Keep a monthly share on each active restaurant',
                    'Configure menus, QR codes and invites from one partner dashboard',
                    'Ownership always transfers to the restaurant owner when they claim',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                        <Check className="size-3 text-orange-200" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button asChild size="lg" className="h-12 rounded-full bg-white px-7 text-base text-stone-900 hover:bg-orange-50">
                    <Link href="/sign-up?type=partner">
                      Become a partner
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <span className="text-xs text-orange-100/70">
                    Payouts go live with our payment provider integration.
                  </span>
                </div>
              </div>

              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-100/70">
                  Example monthly split
                </p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                    <span className="text-sm text-orange-50/85">You charge the restaurant</span>
                    <span className="font-display text-lg font-bold">₹599</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                    <span className="text-sm text-orange-50/70">MENQUO platform fee</span>
                    <span className="text-sm font-semibold text-orange-100/90">− ₹99</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-[hsl(145_45%_42%)] px-4 py-3.5 shadow-lg">
                    <span className="text-sm font-medium text-white">Your monthly share</span>
                    <span className="font-display text-xl font-extrabold text-white">₹500</span>
                  </div>
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-orange-100/60">
                  Illustrative example. You choose the customer price per client; the
                  platform fee is set per partner agreement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Final CTA */}
      <section className="border-t border-warm-border bg-[hsl(30_40%_97%)] py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Ready to put your menu online?
          </h2>
          <p className="mt-3 max-w-xl text-base text-stone-600">
            Join restaurants across India using MENQUO to serve a better digital
            menu experience.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
              <Link href="/sign-up">
                Start your free trial
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-warm-border bg-white px-7 text-base">
              <Link href="/pricing">View pricing</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

/** Decorative 5x5 QR-ish pattern for the hero mockup. */
const QR_PATTERN = [
  1, 1, 1, 1, 1,
  1, 0, 0, 0, 1,
  1, 0, 1, 0, 1,
  1, 0, 0, 0, 1,
  1, 1, 1, 1, 1,
];

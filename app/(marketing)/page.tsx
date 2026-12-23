import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { ArrowRight, Check, Download, Plus, X } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { plans as plansTable } from '@/lib/db/schema';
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

/** Small uppercase mono label used at the top of each section. */
function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-stone-500 ${className}`}>
      {children}
    </p>
  );
}

/** A strip of washi tape, the Collage template's card decoration. */
function Tape({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 h-5 w-24 rounded-[2px] bg-[hsl(48_80%_72%/0.7)] shadow-[0_1px_3px_rgb(28_25_23/0.18)] ${className}`}
    />
  );
}

/** Decorative 9x9 QR-ish pattern for printed-code mockups. */
function QRBlock({ className = '' }: { className?: string }) {
  return (
    <div className={`grid grid-cols-9 gap-[2px] ${className}`}>
      {QR_PATTERN.map((on, i) => (
        <span key={i} className={`aspect-square rounded-[1px] ${on ? 'bg-stone-950' : 'bg-transparent'}`} />
      ))}
    </div>
  );
}

export default async function LandingPage() {
  const planPreviews = await getPlanPreviews();

  return (
    <main>
      {/* ------------------------------------------------ Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 pb-24 pt-14 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pb-32 lg:pt-24">
          <div className="max-w-xl">
            <Eyebrow>Digital menus · QR codes · Made in India</Eyebrow>
            <h1 className="mt-6 font-serif text-[2.8rem] font-medium leading-[1.03] tracking-tight text-stone-950 sm:text-6xl lg:text-[4.4rem]">
              Your menu, on <em className="italic">every table.</em>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-stone-600">
              MENQUO turns your menu into a fast, mobile-first page your guests
              open by scanning one code — and a dashboard where you update it in
              seconds, without ever reprinting a thing.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/sign-up"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-stone-950 px-8 text-base font-medium text-white shadow-[0_14px_30px_-12px_rgb(28_25_23/0.6)] transition-transform hover:-translate-y-0.5"
              >
                Start free
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/r/spice-garden-bangalore"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-full border border-stone-900/10 bg-white px-8 text-base font-medium text-stone-900 shadow-[0_10px_25px_-14px_rgb(28_25_23/0.4)] transition-transform hover:-translate-y-0.5"
              >
                See a live menu
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-500">
              <span>Live at</span>
              <Link
                href="/r/spice-garden-bangalore"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900"
              >
                Spice Garden
              </Link>
              <span className="text-stone-300">/</span>
              <span>Coastal Curry House</span>
              <span className="text-stone-300">/</span>
              <span className="text-stone-900">Yours, next</span>
            </div>
          </div>

          {/* Collage of cards */}
          <div className="relative mx-auto w-full max-w-[560px]">
            <Tape className="-top-2 left-10 -rotate-3" />
            <Tape className="-bottom-3 right-6 rotate-2" />

            {/* Main menu board card */}
            <div className="relative z-10 mx-auto w-full max-w-[400px] rotate-[0.6deg] rounded-[26px] border border-stone-900/5 bg-white p-5 shadow-[0_35px_70px_-30px_rgb(28_25_23/0.45)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">
                    Today · Spice Garden
                  </p>
                  <p className="mt-1 font-serif text-lg font-medium text-stone-950">
                    North Indian · Bangalore
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sage">
                  <span className="size-1.5 rounded-full bg-sage" /> Live
                </span>
              </div>

              <div className="mt-4 flex gap-1.5">
                {['Starters', 'Mains', 'Breads'].map((c, i) => (
                  <span
                    key={c}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      i === 0 ? 'bg-terracotta text-white' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {c}
                  </span>
                ))}
              </div>

              <div className="mt-4 space-y-2.5">
                {HERO_DISHES.map((dish) => (
                  <div
                    key={dish.name}
                    className="flex items-center gap-3 rounded-2xl border border-stone-900/5 bg-white p-2.5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-lg">
                      {dish.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium text-stone-900">
                        <span
                          className={`inline-flex size-2.5 items-center justify-center rounded-[2px] border ${
                            dish.veg ? 'border-sage' : 'border-red-600'
                          }`}
                        >
                          <span
                            className={`size-1 rounded-full ${dish.veg ? 'bg-sage' : 'bg-red-600'}`}
                          />
                        </span>
                        {dish.name}
                      </p>
                      <p className="truncate text-xs text-stone-500">{dish.desc}</p>
                    </div>
                    <span className="text-sm font-bold text-stone-900">{dish.price}</span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-stone-400">
                Updated 2 min ago · Powered by MENQUO
              </p>
            </div>

            {/* Butter sold-out card */}
            <div className="absolute -right-3 top-8 z-20 w-[168px] rotate-3 rounded-2xl bg-p-butter p-4 shadow-[0_20px_40px_-20px_rgb(28_25_23/0.5)] sm:-right-6">
              <Tape className="-top-2.5 left-1/2 w-16 -translate-x-1/2 -rotate-2" />
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-stone-700">
                  Sold out
                </span>
                <span className="relative h-5 w-9 rounded-full bg-stone-900/15">
                  <span className="absolute right-0.5 top-0.5 size-4 rounded-full bg-stone-900" />
                </span>
              </div>
              <p className="mt-3 font-serif text-sm font-medium text-stone-950">Paneer Tikka</p>
              <p className="text-xs text-stone-700">₹280 · back tomorrow</p>
            </div>

            {/* Corn table QR card */}
            <div className="absolute -left-3 bottom-8 z-20 w-[148px] -rotate-3 rounded-2xl bg-p-corn p-4 shadow-[0_20px_40px_-20px_rgb(28_25_23/0.5)] sm:-left-6">
              <div className="rounded-xl bg-white/85 p-2.5">
                <QRBlock />
              </div>
              <p className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-stone-800">
                Table T03 · Scan
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ What it does */}
      <section id="features" className="scroll-mt-28 px-6 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>What it does</Eyebrow>
          <h2 className="mt-5 max-w-4xl font-serif text-4xl font-medium leading-[1.06] tracking-tight text-stone-950 sm:text-5xl lg:text-[3.4rem]">
            Four things MENQUO does <em className="italic">properly.</em>
          </h2>
        </div>
      </section>

      {/* ------------------------------------------------ Band 01 · One menu (sage) */}
      <section className="mt-14 bg-p-sage">
        <div className="grid gap-10 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-28">
          <div>
            <Eyebrow>01 · One menu</Eyebrow>
            <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl">
              One QR. <em className="italic">Every table.</em>
            </h3>
            <p className="mt-4 max-w-md text-base leading-relaxed text-stone-700">
              Print one code per table and it always opens your latest menu. New
              dishes, new prices, sold-outs — your tables simply see the current
              version, and the paper on the table never lies.
            </p>
          </div>
          <div className="relative mx-auto grid w-full max-w-[520px] grid-cols-3 gap-3">
            <Tape className="-top-4 left-1/4 -rotate-6" />
            {['T01', 'T03', 'T05'].map((t, i) => (
              <div
                key={t}
                className={`rounded-2xl border border-stone-900/5 bg-white p-3 shadow-[0_20px_40px_-22px_rgb(28_25_23/0.45)] ${
                  ['-rotate-2', 'rotate-1', '-rotate-1'][i]
                }`}
              >
                <div className="rounded-lg bg-white p-2">
                  <QRBlock className="mx-auto w-14" />
                </div>
                <p className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-stone-500">
                  Table {t}
                </p>
                <p className="text-center text-[11px] font-medium text-stone-900">Scan for menu</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Band 02 · Live updates (butter) */}
      <section className="bg-p-butter">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-28">
          <div className="max-w-xl">
            <Eyebrow>02 · Live updates</Eyebrow>
            <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl">
              Sold out in <em className="italic">seconds.</em>
            </h3>
            <p className="mt-4 text-base leading-relaxed text-stone-700">
              An item runs out, or the special lands late? Toggle it off — or
              change the price — and every table on the floor sees it the moment
              you save. No reprints, no chalkboard scramble.
            </p>
          </div>

          <div className="relative mt-10 max-w-2xl rounded-[26px] border border-stone-900/5 bg-white p-5 shadow-[0_30px_60px_-28px_rgb(28_25_23/0.5)] sm:p-6">
            <Tape className="-top-3 right-10 -rotate-3" />
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">
              Today&apos;s changes · 3
            </p>
            <div className="mt-4 space-y-3">
              {CHANGE_ROWS.map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-stone-900/5 bg-stone-50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-stone-900">{row.name}</p>
                    <p className="text-xs text-stone-500">{row.note}</p>
                  </div>
                  <span
                    className={`relative h-5 w-9 shrink-0 rounded-full ${
                      row.on ? 'bg-sage' : 'bg-stone-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 size-4 rounded-full bg-white shadow ${
                        row.on ? 'right-0.5' : 'left-0.5'
                      }`}
                    />
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-stone-400">
              Changes appear on every table instantly
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Band 03 · Go live (rose) */}
      <section id="how-it-works" className="scroll-mt-28 bg-p-rose">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-28">
          <div className="max-w-xl">
            <Eyebrow>03 · Go live</Eyebrow>
            <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl">
              Live in <em className="italic">three steps.</em>
            </h3>
            <p className="mt-4 text-base leading-relaxed text-stone-700">
              From a blank account to a menu on the floor in about ten minutes.
              No apps, no printers, no wait.
            </p>
          </div>

          <div className="relative mt-12 grid gap-6 md:grid-cols-3">
            <Tape className="-top-4 left-1/2 w-32 -translate-x-1/2 -rotate-2" />
            {STEPS.map((step, i) => (
              <div
                key={step.number}
                className={`relative rounded-[26px] border border-stone-900/5 bg-white p-7 shadow-[0_24px_50px_-26px_rgb(28_25_23/0.5)] ${
                  ['-rotate-1', 'rotate-1', '-rotate-1'][i]
                }`}
              >
                <span className="font-serif text-5xl font-medium text-terracotta">{step.number}</span>
                <h4 className="mt-3 font-serif text-xl font-medium text-stone-950">{step.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link
              href="/sign-up"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-stone-950 px-8 text-base font-medium text-white shadow-[0_14px_30px_-12px_rgb(28_25_23/0.6)] transition-transform hover:-translate-y-0.5"
            >
              Create your restaurant
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Band 04 · It prints (corn) */}
      <section className="bg-p-corn">
        <div className="grid gap-10 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-28">
          <div className="order-2 lg:order-1">
            <Eyebrow>04 · It prints</Eyebrow>
            <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl">
              Print it <em className="italic">once.</em>
            </h3>
            <p className="mt-4 max-w-md text-base leading-relaxed text-stone-700">
              Download print-ready PNGs — a main menu code and one per table —
              sized for the table tents you already own. The code is stable, so
              a menu that changes weekly still rides on a QR you printed in
              February.
            </p>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative mx-auto max-w-[440px] rounded-[26px] border border-stone-900/5 bg-white p-5 shadow-[0_30px_60px_-28px_rgb(28_25_23/0.5)] sm:p-6">
              <Tape className="-top-3 left-8 -rotate-2" />
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">
                Downloads · Print-ready
              </p>
              <div className="mt-4 space-y-2.5">
                {DOWNLOADS.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stone-900/5 bg-stone-50 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-stone-900">{file.name}</p>
                      <p className="text-xs text-stone-500">{file.meta}</p>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stone-950 text-white">
                      <Download className="size-4" />
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-stone-400">
                Print once · The code follows your menu
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Partners (ink) */}
      <section id="partners" className="scroll-mt-28 bg-stone-950">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <Eyebrow className="text-stone-400">MENQUO Partners · Recurring revenue</Eyebrow>
            <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              You set the price. <em className="italic">Keep the share.</em>
            </h3>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-300">
              Freelancers, agencies and local IT providers use MENQUO to onboard
              restaurants, configure their menus and earn a share every month.
            </p>
            <ul className="mt-7 space-y-3 text-sm text-stone-300">
              {PARTNER_BULLETS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <Check className="size-3 text-stone-100" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/sign-up?type=partner"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-base font-medium text-stone-950 transition-transform hover:-translate-y-0.5"
              >
                Become a partner
              </Link>
              <span className="max-w-[220px] text-xs leading-relaxed text-stone-400">
                Payouts go live with our payment provider integration.
              </span>
            </div>
          </div>

          <div className="relative">
            <Tape className="-top-3 right-10 rotate-2" />
            <div className="rounded-[26px] bg-white p-6 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)] sm:p-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">
                Example monthly split
              </p>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-stone-100 px-4 py-3.5">
                  <span className="text-sm text-stone-600">You charge the restaurant</span>
                  <span className="font-serif text-xl font-medium text-stone-950">₹599</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3">
                  <span className="text-sm text-stone-500">MENQUO platform fee</span>
                  <span className="text-sm font-semibold text-stone-600">− ₹99</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-sage px-4 py-4 text-white shadow-lg">
                  <span className="text-sm font-medium">Your monthly share</span>
                  <span className="font-serif text-2xl font-semibold">₹500</span>
                </div>
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-stone-500">
                Illustrative example. You choose the customer price per client;
                the platform fee is set per partner agreement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Pricing */}
      <section id="pricing" className="scroll-mt-28 px-6 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <Eyebrow>Pricing</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.06] tracking-tight text-stone-950 sm:text-5xl">
              Plans that start at <em className="italic">₹99.</em>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
              Start with a 14-day free trial. Upgrade, downgrade or cancel
              whenever you like.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
            {planPreviews.map((plan) => {
              const featured = plan.key === 'ordering';
              return (
                <div
                  key={plan.key}
                  className={`relative flex flex-col rounded-[26px] border bg-white p-7 ${
                    featured
                      ? 'border-stone-950 shadow-[0_35px_70px_-30px_rgb(28_25_23/0.5)]'
                      : 'border-stone-900/10 shadow-[0_1px_2px_rgb(28_25_23/0.05)]'
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rotate-[-2deg] rounded-[3px] bg-p-butter px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-stone-800 shadow-sm">
                      Most popular
                    </span>
                  )}
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">
                    {plan.name}
                  </p>
                  <p className="mt-2 min-h-[2.5rem] text-sm text-stone-500">{plan.description}</p>
                  <p className="mt-4 flex items-baseline gap-1">
                    <span className="font-serif text-5xl font-medium text-stone-950">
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
                  <Link
                    href="/sign-up"
                    className={`mt-7 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-medium ${
                      featured
                        ? 'bg-stone-950 text-white hover:bg-stone-800'
                        : 'border border-stone-200 bg-white text-stone-900 hover:bg-stone-100'
                    }`}
                  >
                    Start free trial
                  </Link>
                </div>
              );
            })}
          </div>

          <p className="mt-8 text-center text-sm text-stone-500">
            Want the full comparison?{' '}
            <Link href="/pricing" className="font-medium text-stone-950 underline underline-offset-4">
              See all plans &amp; features
            </Link>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ Testimonials */}
      <section className="px-6 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>From the floor</Eyebrow>
          <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.06] tracking-tight text-stone-950 sm:text-5xl">
            Restaurants keep their <em className="italic">tables busy.</em>
          </h2>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {QUOTES.map((quote, i) => (
              <figure
                key={quote.name}
                className={`rounded-[26px] p-7 shadow-[0_25px_50px_-28px_rgb(28_25_23/0.45)] sm:p-8 ${quote.tint} ${
                  ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'][i]
                }`}
              >
                <blockquote className="font-serif text-xl font-medium leading-snug text-stone-950 sm:text-2xl">
                  “{quote.text}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-white font-bold text-stone-900 shadow-sm">
                    {quote.initial}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-stone-900">{quote.name}</span>
                    <span className="block text-xs text-stone-600">{quote.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ FAQ */}
      <section className="px-6 pb-20 sm:px-8 lg:pb-28">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>Questions</Eyebrow>
          <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.06] tracking-tight text-stone-950 sm:text-5xl">
            Asked <em className="italic">often.</em>
          </h2>

          <div className="mt-10 space-y-4">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-[22px] border border-stone-900/5 bg-white p-6 shadow-[0_1px_2px_rgb(28_25_23/0.05)] sm:p-7"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  <h3 className="font-serif text-xl font-medium text-stone-950 sm:text-2xl">
                    {item.q}
                  </h3>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-700 group-open:hidden">
                    <Plus className="size-4" />
                  </span>
                  <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-p-butter text-stone-950 group-open:grid">
                    <X className="size-4" />
                  </span>
                </summary>
                <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Final CTA */}
      <section className="border-t border-stone-900/5 px-6 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <h2 className="font-serif text-4xl font-medium leading-[1.05] tracking-tight text-stone-950 sm:text-5xl">
            Ready to put your menu on <em className="italic">every table?</em>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600">
            Setup takes about ten minutes. The QR you print in February will
            still be right in December.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-stone-950 px-8 text-base font-medium text-white shadow-[0_14px_30px_-12px_rgb(28_25_23/0.6)] transition-transform hover:-translate-y-0.5"
            >
              Start free
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-12 items-center justify-center rounded-full border border-stone-900/10 bg-white px-8 text-base font-medium text-stone-900 transition-transform hover:-translate-y-0.5"
            >
              View pricing
            </Link>
          </div>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">
            14-day trial · No card required · Live in under five minutes
          </p>
        </div>
      </section>
    </main>
  );
}

/* ---------------------------------------------------------------- Data */

const HERO_DISHES = [
  { name: 'Paneer Tikka', desc: 'Char-grilled cottage cheese', price: '₹280', emoji: '🧀', veg: true },
  { name: 'Butter Chicken', desc: 'Creamy tomato & butter gravy', price: '₹420', emoji: '🍛', veg: false },
  { name: 'Garlic Naan', desc: 'Tandoor-baked, garlic butter', price: '₹70', emoji: '🫓', veg: true },
];

const STEPS = [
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

const CHANGE_ROWS = [
  { name: 'Paneer Tikka', note: 'Marked sold out · 8:02 pm', on: false },
  { name: 'Butter Chicken', note: 'Price changed · ₹380 → ₹420', on: true },
  { name: 'Masala Chai', note: 'Live · no changes', on: true },
];

const DOWNLOADS = [
  { name: 'menu-qr.png', meta: 'Main menu · 1200 × 1200 · print-ready' },
  { name: 'table-t03-qr.png', meta: 'Table T03 · 600 × 600 · print-ready' },
  { name: 'table-t05-qr.png', meta: 'Table T05 · 600 × 600 · print-ready' },
];

const PARTNER_BULLETS = [
  'Set your own customer-facing price for every client',
  'Keep a monthly share on each active restaurant',
  'Configure menus, QR codes and invites from one partner dashboard',
  'Ownership always transfers to the restaurant owner when they claim',
];

const QUOTES = [
  {
    tint: 'bg-p-butter',
    initial: 'R',
    name: 'Ritu Sharma',
    role: 'Owner · Spice Garden, Bangalore',
    text: 'The QR went on the table in February. We have changed the menu eleven times since. Guests have noticed the new dishes — not the plumbing.',
  },
  {
    tint: 'bg-p-lav',
    initial: 'A',
    name: 'Arjun Mehta',
    role: 'MENQUO partner · 6 restaurants',
    text: 'I set the price each client pays. My share shows up on the dashboard every month — and I never touch their money.',
  },
  {
    tint: 'bg-p-corn',
    initial: 'F',
    name: 'Farah Khan',
    role: 'Head of F&B · Coastal Curry House',
    text: 'The paneer sold out at eight. I tapped one switch and it was gone before the last table finished ordering.',
  },
  {
    tint: 'bg-p-rose',
    initial: 'D',
    name: 'Dev Patel',
    role: 'Manager · two locations',
    text: 'My staff sees exactly what it should — prices, specials, sold-outs. One menu, and it is always the current one.',
  },
];

const FAQS = [
  {
    q: 'How long does it take to set up?',
    a: 'About ten minutes. Add your dishes, save, and download one QR code. Your menu is live at every table the moment a guest scans it.',
  },
  {
    q: 'Do guests need to install anything?',
    a: 'No. They scan the QR on the table and your menu opens in their browser — no app, no accounts, no friction.',
  },
  {
    q: 'What happens to my QR codes when I change the menu?',
    a: 'Nothing. Printed codes always point to your live menu, so you print them once and they stay right as the menu evolves.',
  },
  {
    q: 'Can a partner manage my restaurant?',
    a: 'Yes. A partner can onboard and manage your menu from their dashboard, and you can grant or revoke that access whenever you like. Ownership of the restaurant — and of billing — always stays with you.',
  },
  {
    q: 'Are there any hidden charges?',
    a: 'No. Plans are simple monthly INR pricing starting at ₹99, with no setup fees. Online payment goes live when our payment provider integration is connected — until then, purchases are recorded in your account.',
  },
];

/** Decorative 9x9 QR-ish pattern (finder corners + scattered modules). */
const QR_PATTERN = [
  1, 1, 1, 0, 0, 0, 1, 1, 1,
  1, 0, 1, 0, 1, 0, 1, 0, 1,
  1, 1, 1, 0, 0, 0, 1, 1, 1,
  0, 0, 0, 1, 0, 1, 0, 0, 0,
  1, 0, 1, 1, 0, 0, 1, 0, 1,
  0, 0, 0, 0, 1, 1, 0, 1, 0,
  1, 1, 1, 0, 1, 0, 0, 0, 1,
  1, 0, 1, 0, 0, 1, 0, 1, 0,
  1, 1, 1, 0, 1, 1, 1, 1, 1,
];

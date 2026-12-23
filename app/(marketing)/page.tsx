/**
 * MENQUO homepage — built on the Tailkits "Collage" template's real home
 * structure: sky hero panel with app mock → name strip → four pastel feature
 * panels → rose how-it-works panel → masonry quotes → sticky FAQ → sky CTA
 * panel. Copy is MENQUO's (restaurant menus, QR codes, partners).
 */
import Link from 'next/link';
import { Download } from 'lucide-react';

/* Small uppercase mono label (Collage eyebrow). */
function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-xs leading-none font-medium uppercase tracking-[0.08em] ${className}`}>
      {children}
    </p>
  );
}

/** Paper-scrap stand-in for Collage's scrap-*.webp, in tint colors. */
function Scrap({ tint, className = '' }: { tint: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-[-10] select-none rounded-[2.5rem] shadow-tk-xs ring-1 ring-foreground/5 ${tint} ${className}`}
    />
  );
}

/** Collage section header: centered mono eyebrow + big serif heading + sub. */
function SectionHead({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="mx-auto flex max-w-[54rem] flex-col items-center text-center">
      <Eyebrow className="text-muted-foreground">{eyebrow}</Eyebrow>
      <h2 className="mt-4 text-balance font-heading text-[clamp(2.375rem,1.771rem+2.476vw,4rem)] leading-none font-normal tracking-[-0.02em]">
        {title}
      </h2>
      {sub ? (
        <p className="mt-4 max-w-[30em] text-pretty text-[1.0625rem] leading-normal text-muted-foreground">
          {sub}
        </p>
      ) : null}
    </div>
  );
}

export default function LandingPage() {
  return (
    <main>
      {/* ------------------------------------------------ Hero (sky panel + app mock) */}
      <section className="p-2 sm:p-3 lg:p-5">
        <div className="relative isolate mx-auto flex min-h-[38rem] max-w-[110rem] flex-col items-center overflow-hidden rounded-tk-panel bg-tk-sky lg:min-h-[53.75rem]">
          {/* Paper scraps (CSS stand-ins, pale tints) */}
          <Scrap tint="bg-tk-lilac-tint" className="bottom-[-3rem] left-[-5.5rem] w-[17rem] -rotate-[8deg] lg:bottom-[-5.2rem] lg:left-[-9%] lg:w-[35.625rem]" />
          <Scrap tint="bg-tk-butter-tint" className="bottom-[-2rem] right-[-6rem] w-[18rem] rotate-[10deg] lg:bottom-[-3.9rem] lg:right-[-9%] lg:w-[37.2rem]" />
          <Scrap tint="bg-card/70" className="bottom-[12.25rem] left-[-7%] hidden w-[48rem] -rotate-[4deg] lg:block" />
          <Scrap tint="bg-tk-mint-tint" className="bottom-[14.2rem] right-[14%] hidden w-[23.25rem] rotate-[7deg] lg:block" />
          <Scrap tint="bg-tk-rose-tint" className="bottom-[14.8rem] right-[1%] hidden w-[16.25rem] -rotate-[9deg] lg:block" />
          <span aria-hidden="true" className="tk-grain" />

          <div className="flex flex-col items-center px-5 pt-[7.25rem] text-center lg:pt-[9.25rem]">
            <h1 className="text-balance font-heading text-[clamp(2.875rem,1.993rem+3.619vw,5.25rem)] leading-[0.97] font-normal tracking-[-0.02em]">
              <span className="block">Your menu, on</span>
              <span className="block">
                <em>every table.</em>
              </span>
            </h1>
            <Link
              href="/sign-up"
              data-tk-hover="press"
              className="mt-[1.875rem] inline-flex h-[3.375rem] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-card px-[1.875rem] text-[1.0625rem] font-medium leading-none text-foreground shadow-tk-sm"
            >
              <span>Start a free trial</span>
            </Link>
          </div>

          {/* App mock — menu dashboard, Collage week-board structure */}
          <div
            role="img"
            aria-label="The MENQUO dashboard showing Spice Garden's live menu with starters, mains, breads and drinks, and a sold-out switch."
            className="mt-14 flex h-[21.125rem] w-[min(56.25rem,calc(100%-2.5rem))] overflow-hidden rounded-t-tk-xl bg-card text-[0.8125rem] leading-snug text-card-foreground shadow-tk-sm lg:mt-auto"
          >
            {/* Sidebar */}
            <div className="w-48 shrink-0 border-r border-border bg-muted px-3 py-3.5 max-[48rem]:hidden">
              <div className="flex gap-[7px] px-1 pb-4 pt-0.5">
                <span className="size-[11px] rounded-full bg-tk-rose-edge" />
                <span className="size-[11px] rounded-full bg-tk-butter-edge" />
                <span className="size-[11px] rounded-full bg-tk-mint-edge" />
              </div>
              <div className="flex h-8 items-center gap-2 rounded-tk-sm px-2 font-semibold text-foreground">
                <span className="size-[18px] rounded-[5px] bg-tk-butter-edge" />
                <span>Spice Garden</span>
              </div>
              <div className="mt-2.5">
                {['Menu', 'Tables', 'QR codes', 'Sold out'].map((item, i) => (
                  <div
                    key={item}
                    className={`flex h-8 items-center rounded-tk-sm px-2 ${
                      i === 0 ? 'bg-foreground font-medium text-background' : ''
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="mx-2 mb-1.5 mt-4 text-[0.71875rem] font-semibold text-muted-foreground">
                Today
              </div>
              <div className="flex h-8 items-center rounded-tk-sm px-2">Lunch service</div>
              <div className="flex h-8 items-center rounded-tk-sm px-2">Dinner service</div>
            </div>

            {/* Board */}
            <div className="min-w-0 flex-1">
              <div className="px-[1.125rem] pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-[1.875rem] items-center rounded-tk-sm bg-muted px-3 font-medium text-foreground">
                    Lunch · Live menu
                  </span>
                  <span className="inline-flex h-[1.875rem] items-center rounded-full bg-primary px-3.5 font-medium text-primary-foreground">
                    Publish changes
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {MENU_COLUMNS.map((col) => (
                    <div key={col.name} className="grid content-start gap-2.5">
                      <span className="text-xs font-semibold text-muted-foreground">{col.name}</span>
                      {col.items.map((item) => (
                        <span
                          key={item.name}
                          className={`block rounded-[0.625rem] border-[1.5px] px-3 py-2.5 ${
                            item.tint
                              ? 'border-tk-butter-edge bg-tk-butter-tint'
                              : item.mint
                                ? 'border-tk-mint-edge bg-tk-mint-tint'
                                : item.rose
                                  ? 'border-tk-rose-edge bg-tk-rose-tint'
                                  : item.lilac
                                    ? 'border-tk-lilac-edge bg-tk-lilac-tint'
                                    : 'border-foreground bg-card'
                          }`}
                        >
                          <span className="block font-semibold text-foreground">{item.name}</span>
                          <span className="mt-0.5 block text-xs text-foreground">{item.price}</span>
                          <span className="mt-1.5 block truncate text-[0.71875rem] text-muted-foreground">
                            {item.note}
                          </span>
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Name strip */}
      <section className="py-12 lg:py-14">
        <div className="mx-auto w-full max-w-[77.5rem] px-5 sm:px-8 lg:px-10">
          <h2 className="text-center font-mono text-xs uppercase leading-none tracking-[0.08em] text-muted-foreground">
            Live at tables near you
          </h2>
          <ul className="mt-8 grid grid-cols-2 items-center gap-x-6 gap-y-7 text-center text-foreground sm:grid-cols-3 lg:flex lg:justify-between lg:gap-x-8">
            <li className="font-heading text-[1.75rem] leading-[1.05] tracking-[-0.01em] lg:whitespace-nowrap">
              Spice Garden
            </li>
            <li className="font-heading text-[1.9375rem] leading-[1.05] italic lg:whitespace-nowrap">
              Coastal Curry House
            </li>
            <li className="text-[0.78125rem] leading-[1.05] font-bold uppercase tracking-[0.16em] lg:whitespace-nowrap">
              Tandoori Trails
            </li>
            <li className="font-mono text-[0.9375rem] leading-[1.05] lowercase tracking-[-0.02em] lg:whitespace-nowrap">
              Butter &amp; Blade
            </li>
            <li className="font-mono text-[0.8125rem] leading-[1.05] uppercase tracking-[0.2em] lg:whitespace-nowrap">
              Yours, next
            </li>
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ Features (four pastel panels) */}
      <section id="features" className="scroll-mt-32 py-16 lg:py-[5.5rem]">
        <div className="mx-auto w-full max-w-[77.5rem] px-5 sm:px-8 lg:px-10">
          <SectionHead
            eyebrow="What it does"
            title={
              <>
                Four things MENQUO does <em>properly.</em>
              </>
            }
            sub="No dashboards to learn. These are the parts of running a menu that MENQUO handles end to end."
          />

          <div className="mt-12 grid gap-4 lg:grid-cols-12">
            {/* 01 · One menu (mint, wide) */}
            <article className="relative isolate flex min-h-[20.25rem] flex-wrap items-center gap-6 overflow-hidden rounded-tk-panel bg-tk-mint p-7 sm:p-8 lg:col-span-7">
              <span aria-hidden="true" className="tk-grain" />
              <div className="min-w-0 flex-[14.5rem]">
                <Eyebrow className="text-foreground">01 · One menu</Eyebrow>
                <h3 className="mt-3.5 text-balance font-heading text-[clamp(1.875rem,1.736rem+0.571vw,2.25rem)] leading-[1.02] font-normal tracking-[-0.015em]">
                  One QR. Every table.
                </h3>
                <p className="mt-3 text-[0.96875rem] leading-normal text-foreground/80">
                  Print one code per table and it always opens your latest menu.
                  New dishes, new prices, sold-outs — the paper on the table never
                  lies.
                </p>
              </div>
              <div
                role="img"
                aria-label="A live lunch menu card next to a table-tent QR that opens the same menu."
                className="relative h-[13.5rem] min-w-0 flex-[18.75rem]"
              >
                <div className="absolute top-0 right-[-0.75rem] left-[2.125rem] -rotate-[5deg] rounded-tk-2xl bg-card p-4 text-[0.8125rem] leading-snug text-card-foreground opacity-95 shadow-tk-sm">
                  <div className="flex justify-between gap-3">
                    <span className="font-semibold text-foreground">Lunch menu</span>
                    <span className="text-muted-foreground">8:02 pm</span>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {HERO_MOCK_ROWS.map((row) => (
                      <div key={row.name} className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 truncate text-foreground">{row.name}</span>
                        <span className="tabular-nums text-muted-foreground">{row.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute top-[4.875rem] right-[0.875rem] left-0 rotate-[2.5deg] rounded-tk-2xl bg-card p-4 text-[0.8125rem] leading-snug text-card-foreground shadow-tk-sm">
                  <div className="flex justify-between gap-3">
                    <span className="font-semibold text-foreground">Table T03</span>
                    <span className="text-muted-foreground">QR live</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <QRBlock className="w-12 shrink-0" />
                    <p className="text-muted-foreground">
                      Scan opens today&apos;s menu — never a reprint.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* 02 · Live updates (butter) */}
            <article className="relative isolate flex min-h-[20.25rem] flex-col justify-between gap-6 overflow-hidden rounded-tk-panel bg-tk-butter p-7 sm:p-8 lg:col-span-5">
              <span aria-hidden="true" className="tk-grain" />
              <div>
                <Eyebrow className="text-foreground">02 · Live updates</Eyebrow>
                <h3 className="mt-3.5 text-balance font-heading text-[clamp(1.875rem,1.736rem+0.571vw,2.25rem)] leading-[1.02] font-normal tracking-[-0.015em]">
                  Sold out in seconds.
                </h3>
              </div>
              <div
                role="img"
                aria-label="Today's changes: paneer tikka sold out at 8:02 pm, butter chicken repriced, masala chai live."
                className="grid gap-2.5 rounded-tk-2xl bg-card p-4 text-[0.8125rem] leading-snug text-card-foreground shadow-tk-sm"
              >
                <div className="flex justify-between gap-3">
                  <span className="font-semibold text-foreground">Today&apos;s changes</span>
                  <span className="text-muted-foreground">3 live</span>
                </div>
                {CHANGE_ROWS.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-muted px-3 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-foreground">{row.name}</span>
                      <span className="block text-[0.71875rem] text-muted-foreground">{row.note}</span>
                    </span>
                    <span
                      className={`relative h-5 w-9 shrink-0 rounded-full ${row.on ? 'bg-foreground' : 'bg-secondary'}`}
                    >
                      <span
                        className={`absolute top-0.5 size-4 rounded-full bg-card shadow-sm ${
                          row.on ? 'right-0.5' : 'left-0.5'
                        }`}
                      />
                    </span>
                  </div>
                ))}
              </div>
            </article>

            {/* 03 · It prints (lilac) */}
            <article className="relative isolate flex min-h-[20.25rem] flex-col justify-between gap-6 overflow-hidden rounded-tk-panel bg-tk-lilac p-7 sm:p-8 lg:col-span-5">
              <span aria-hidden="true" className="tk-grain" />
              <div>
                <Eyebrow className="text-foreground">03 · It prints</Eyebrow>
                <h3 className="mt-3.5 text-balance font-heading text-[clamp(1.875rem,1.736rem+0.571vw,2.25rem)] leading-[1.02] font-normal tracking-[-0.015em]">
                  Print it once.
                </h3>
                <p className="mt-3 text-[0.96875rem] leading-normal text-foreground/80">
                  Print-ready PNGs sized for the table tents you already own. A
                  menu that changes weekly still rides on the code you printed in
                  February.
                </p>
              </div>
              <div
                role="img"
                aria-label="Download list: menu-qr.png, table-t03-qr.png and table-t05-qr.png, all print-ready."
                className="rounded-tk-2xl bg-card p-4 text-[0.8125rem] leading-snug text-card-foreground shadow-tk-sm"
              >
                <p className="font-semibold text-foreground">Downloads · Print-ready</p>
                <div className="mt-3 space-y-2">
                  {DOWNLOADS.map((file) => (
                    <div key={file.name} className="flex items-center justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">{file.name}</span>
                        <span className="block text-[0.71875rem] text-muted-foreground">{file.meta}</span>
                      </span>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                        <Download className="size-4" aria-hidden="true" />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* 04 · Partners (sky, wide) */}
            <article
              id="partners"
              className="relative isolate flex min-h-[20.25rem] flex-wrap items-start gap-6 overflow-hidden rounded-tk-panel bg-tk-sky p-7 scroll-mt-32 sm:p-8 lg:col-span-7"
            >
              <span aria-hidden="true" className="tk-grain" />
              <div className="min-w-0 flex-[14.5rem]">
                <Eyebrow className="text-foreground">04 · MENQUO Partners</Eyebrow>
                <h3 className="mt-3.5 text-balance font-heading text-[clamp(1.875rem,1.736rem+0.571vw,2.25rem)] leading-[1.02] font-normal tracking-[-0.015em]">
                  You set the price. Keep the share.
                </h3>
                <p className="mt-3 text-[0.96875rem] leading-normal text-foreground/80">
                  Freelancers, agencies and local IT providers onboard restaurants
                  on MENQUO and earn a share every month — without ever touching
                  the restaurant&apos;s money.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href="/sign-up?type=partner"
                    data-tk-hover="press"
                    className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-primary px-5 text-sm font-medium leading-none text-primary-foreground"
                  >
                    <span>Become a partner</span>
                  </Link>
                  <span className="max-w-[220px] text-xs leading-relaxed text-foreground/70">
                    Payouts go live with our payment provider integration.
                  </span>
                </div>
              </div>
              <div
                role="img"
                aria-label="An example monthly split: the partner charges ₹599, MENQUO takes a ₹99 platform fee, the partner keeps ₹500."
                className="min-w-0 flex-[16rem] rounded-tk-2xl bg-card p-4 text-[0.8125rem] leading-snug text-card-foreground shadow-tk-sm sm:p-5"
              >
                <p className="font-semibold text-foreground">Example monthly split</p>
                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3.5">
                    <span className="text-muted-foreground">You charge the restaurant</span>
                    <span className="font-heading text-xl text-foreground">₹599</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-3">
                    <span className="text-muted-foreground">MENQUO platform fee</span>
                    <span className="font-semibold text-muted-foreground">− ₹99</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-primary px-4 py-4 text-primary-foreground">
                    <span className="font-medium">Your monthly share</span>
                    <span className="font-heading text-2xl font-semibold">₹500</span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                  Illustrative example. You choose the customer price per client;
                  the platform fee is set per partner agreement.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ How it works (rose panel, 3 step cards) */}
      <section id="how-it-works" className="scroll-mt-32 py-16 lg:py-[5.5rem]">
        <div className="mx-auto w-full max-w-[77.5rem] px-5 sm:px-8 lg:px-10">
          <SectionHead
            eyebrow="Getting started"
            title={
              <>
                Ten minutes to set up, <em>then it runs itself.</em>
              </>
            }
            sub="From a blank account to a menu on the floor in about ten minutes. No apps to install, no printers to configure."
          />

          <div className="relative isolate mt-12 overflow-hidden rounded-tk-panel bg-tk-rose px-4 py-10 sm:px-8 lg:px-12 lg:py-16">
            <Scrap tint="bg-tk-sky-tint" className="top-[-10rem] left-[-5rem] hidden w-[22rem] -rotate-[10deg] lg:block" />
            <Scrap tint="bg-tk-sky-tint" className="bottom-[-9rem] right-[-6rem] hidden w-[30rem] rotate-[7deg] lg:block" />
            <span aria-hidden="true" className="tk-grain" />

            <ol className="grid gap-7 lg:grid-cols-3">
              {STEPS.map((step, i) => (
                <li
                  key={step.title}
                  className={`relative flex min-w-0 flex-col rounded-tk-3xl bg-card p-7 shadow-tk-sm ${
                    ['lg:-rotate-[1deg]', 'lg:rotate-[1deg]', 'lg:-rotate-[0.5deg]'][i]
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-[-0.75rem] left-1/2 h-6 w-24 -translate-x-1/2 ${step.tape} ${
                      ['-rotate-[3deg]', 'rotate-[2deg]', '-rotate-[2deg]'][i]
                    }`}
                  />
                  <div className="flex items-start justify-between gap-4">
                    <p className="mt-1.5 font-mono text-xs uppercase leading-none tracking-[0.08em] text-muted-foreground">
                      {step.when}
                    </p>
                    <span aria-hidden="true" className="font-heading text-[4.5rem] leading-[0.72] italic text-foreground">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-9 font-heading text-[1.625rem] leading-[1.08] font-normal tracking-[-0.01em]">
                    {step.title}
                  </h3>
                  <p className="mt-3 mb-7 text-[0.96875rem] leading-normal text-muted-foreground">
                    {step.body}
                  </p>
                  <span className="mt-auto inline-flex h-[1.625rem] shrink-0 items-center self-start rounded-full bg-secondary px-2.5 text-[0.8125rem] font-medium leading-none whitespace-nowrap text-secondary-foreground">
                    {step.tag}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Kind words (masonry quotes) */}
      <section id="kind-words" className="scroll-mt-32 py-16 lg:py-[5.5rem]">
        <div className="mx-auto w-full max-w-[77.5rem] px-5 sm:px-8 lg:px-10">
          <SectionHead
            eyebrow="Kind words"
            title={
              <>
                Restaurants that keep their <em>tables busy.</em>
              </>
            }
            sub="Notes from restaurant teams running their menus on MENQUO. Nobody was paid, and nobody was asked twice."
          />

          <div className="mt-12 gap-4 columns-2 lg:columns-3">
            {QUOTES.map((quote) => (
              <figure
                key={quote.name}
                className={`relative isolate mb-4 break-inside-avoid overflow-hidden rounded-tk-panel p-7 ${quote.tint} ${quote.rotate}`}
              >
                <span aria-hidden="true" className="tk-grain" />
                <blockquote className="text-pretty font-heading text-[1.625rem] leading-[1.12] tracking-[-0.01em]">
                  {quote.text}
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card font-heading text-[1.375rem] leading-none"
                  >
                    {quote.name.charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.9375rem] font-semibold leading-snug text-foreground">
                      {quote.name}
                    </span>
                    <span className="block text-sm leading-snug text-foreground/75">{quote.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Questions (sticky head + accordion) */}
      <section id="questions" className="scroll-mt-32 py-16 lg:py-[5.5rem]">
        <div className="mx-auto grid w-full max-w-[77.5rem] items-start gap-x-16 gap-y-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
          <div className="max-w-[46rem] lg:sticky lg:top-32 lg:col-span-5">
            <Eyebrow className="text-muted-foreground">Questions</Eyebrow>
            <h2 className="mt-4 text-balance font-heading text-[clamp(2.375rem,1.771rem+2.476vw,4rem)] leading-none font-normal tracking-[-0.02em]">
              Asked often, <em>answered here.</em>
            </h2>
            <p className="mt-5 max-w-[25em] text-pretty text-[1.0625rem] leading-normal text-muted-foreground">
              Something else on your mind?{' '}
              <a
                href="mailto:hello@menquo.in"
                className="font-medium text-foreground underline underline-offset-[3px]"
              >
                Write to us
              </a>{' '}
              — we reply as ourselves.
            </p>
            <span className="mt-7 inline-flex h-[1.875rem] -rotate-3 items-center rounded-tk-sm bg-tk-butter px-3 font-heading text-lg leading-none whitespace-nowrap italic">
              a person, not a bot
            </span>
          </div>

          <div className="grid gap-3 lg:col-span-7">
            {FAQS.map((item, i) => (
              <details
                key={item.q}
                open={i === 0}
                className="group rounded-tk-3xl bg-card shadow-tk-sm"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 rounded-tk-3xl py-[1.125rem] pr-[1.125rem] pl-6 sm:pl-7 [&::-webkit-details-marker]:hidden">
                  <h3 className="flex-1 font-heading text-2xl leading-[1.12] font-normal tracking-[-0.01em]">
                    {item.q}
                  </h3>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-transform duration-200 group-open:rotate-45">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
                      <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-[38em] pt-0 pb-6 pl-6 pr-8 leading-normal text-muted-foreground sm:pl-7">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Final CTA (sky panel) */}
      <section className="p-2 sm:p-3 lg:p-5">
        <div className="relative isolate mx-auto flex max-w-[110rem] flex-col items-center overflow-hidden rounded-tk-panel bg-tk-sky px-5 pt-16 pb-36 text-center lg:pt-[6.5rem] lg:pb-80">
          <Scrap tint="bg-tk-lilac-tint" className="bottom-[-3.5rem] left-[-5.5rem] w-[16rem] -rotate-[8deg] lg:bottom-[-8.5rem] lg:left-[-7rem] lg:w-[33rem]" />
          <Scrap tint="bg-tk-butter-tint" className="bottom-[-3rem] right-[-6rem] w-[17rem] rotate-[10deg] lg:bottom-[-9.5rem] lg:right-[-8rem] lg:w-[35rem]" />
          <Scrap tint="bg-card/70" className="bottom-[-2.5rem] left-[14%] hidden w-[44rem] -rotate-[3deg] lg:block" />
          <Scrap tint="bg-tk-mint-tint" className="bottom-[1rem] right-[16%] hidden w-[21rem] rotate-[7deg] lg:block" />
          <Scrap tint="bg-tk-rose-tint" className="bottom-[2.5rem] left-[44%] hidden w-[15rem] rotate-[5deg] lg:block" />
          <span aria-hidden="true" className="tk-grain" />

          <div className="flex flex-col items-center">
            <Eyebrow className="text-foreground">Start today</Eyebrow>
            <h2 className="mt-4 text-balance font-heading text-[clamp(2.375rem,1.771rem+2.476vw,4rem)] leading-none font-normal tracking-[-0.02em]">
              Your next menu takes <em>ten minutes.</em>
            </h2>
            <p className="mt-4 max-w-[28em] text-pretty text-[1.0625rem] leading-normal text-foreground/80">
              A 14-day free trial for your restaurant. No card to start — and the
              QR you print in February will still be right in December.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/sign-up"
                data-tk-hover="press"
                className="inline-flex h-[3.375rem] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-primary px-[1.875rem] text-[1.0625rem] font-medium leading-none text-primary-foreground"
              >
                <span>Start a free trial</span>
              </Link>
              <Link
                href="/r/spice-garden-bangalore"
                target="_blank"
                rel="noreferrer"
                data-tk-hover="press"
                className="inline-flex h-[3.375rem] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-card px-[1.875rem] text-[1.0625rem] font-medium leading-none text-foreground shadow-tk-sm"
              >
                <span>See a live menu</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------------------------------------------------------------- Data */

/** Mock rows for the "One menu" feature card. */
const HERO_MOCK_ROWS = [
  { name: 'Paneer Tikka', price: '₹280' },
  { name: 'Butter Chicken', price: '₹420' },
  { name: 'Garlic Naan', price: '₹70' },
];

const STEPS = [
  {
    when: 'Minute one',
    title: 'Create your restaurant',
    body: 'Tell us your restaurant name and city. Your menu page is ready instantly.',
    tag: 'Two minutes',
    tape: 'bg-tk-butter',
  },
  {
    when: 'Minute two',
    title: 'Add your menu',
    body: 'Organise categories, add dishes, prices and dietary labels. Publish with one save.',
    tag: 'Five minutes',
    tape: 'bg-tk-sky',
  },
  {
    when: 'Minute ten',
    title: 'Print your QR',
    body: 'Download print-ready codes, put them on the table, and let guests browse.',
    tag: 'Live at every table',
    tape: 'bg-tk-mint',
  },
];

const CHANGE_ROWS = [
  { name: 'Paneer Tikka', note: 'Sold out · 8:02 pm', on: false },
  { name: 'Butter Chicken', note: 'Price changed · ₹380 → ₹420', on: true },
  { name: 'Masala Chai', note: 'Live · no changes', on: true },
];

const DOWNLOADS = [
  { name: 'menu-qr.png', meta: 'Main menu · 1200 × 1200 · print-ready' },
  { name: 'table-t03-qr.png', meta: 'Table T03 · 600 × 600 · print-ready' },
  { name: 'table-t05-qr.png', meta: 'Table T05 · 600 × 600 · print-ready' },
];

const QUOTES = [
  {
    tint: 'bg-tk-butter',
    rotate: '-rotate-[1deg]',
    name: 'Ritu Sharma',
    role: 'Owner · Spice Garden, Bangalore',
    text: 'The QR went on the table in February. We have changed the menu eleven times since. Guests have noticed the new dishes — not the plumbing.',
  },
  {
    tint: 'bg-tk-sky',
    rotate: 'rotate-[1deg]',
    name: 'Arjun Mehta',
    role: 'MENQUO partner · 6 restaurants',
    text: 'I set the price each client pays. My share shows up on the dashboard every month — and I never touch their money.',
  },
  {
    tint: 'bg-tk-mint',
    rotate: 'rotate-[0.5deg]',
    name: 'Farah Khan',
    role: 'Head of F&B · Coastal Curry House',
    text: 'The paneer sold out at eight. I tapped one switch and it was gone before the last table finished ordering.',
  },
  {
    tint: 'bg-tk-lilac',
    rotate: '-rotate-[1deg]',
    name: 'Dev Patel',
    role: 'Manager · two locations',
    text: 'My staff sees exactly what it should — prices, specials, sold-outs. One menu, and it is always the current one.',
  },
  {
    tint: 'bg-tk-rose',
    rotate: 'rotate-[1.5deg]',
    name: 'Meera Iyer',
    role: 'Owner · Tandoori Trails',
    text: 'A partner set us up over one phone call. We have not touched a laminated menu since.',
  },
  {
    tint: 'bg-tk-butter',
    rotate: '-rotate-[0.5deg]',
    name: 'Joseph D’Souza',
    role: 'Partner · Butter & Blade',
    text: 'Prices change three times a week here. On MENQUO that is one tap, not one reprint.',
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

/** Small decorative QR block built from QR_PATTERN. */
function QRBlock({ className = '' }: { className?: string }) {
  return (
    <div className={`grid grid-cols-9 gap-[2px] ${className}`}>
      {QR_PATTERN.map((on, i) => (
        <span key={i} className={`aspect-square rounded-[1px] ${on ? 'bg-foreground' : 'bg-transparent'}`} />
      ))}
    </div>
  );
}

type MenuItem = {
  name: string;
  price: string;
  note: string;
  tint?: boolean;
  mint?: boolean;
  rose?: boolean;
  lilac?: boolean;
};
type MenuColumn = { name: string; items: MenuItem[] };

const MENU_COLUMNS: MenuColumn[] = [
  {
    name: 'Starters',
    items: [
      { name: 'Paneer Tikka', price: '₹280', note: "Chef's special", tint: true },
      { name: 'Chilli Paneer', price: '₹320', note: 'Spicy' },
      { name: 'Masala Papad', price: '₹90', note: 'Roasted' },
    ],
  },
  {
    name: 'Mains',
    items: [
      { name: 'Butter Chicken', price: '₹420', note: 'Bestseller', rose: true },
      { name: 'Dal Makhani', price: '₹260', note: 'Slow-cooked' },
      { name: 'Kadai Paneer', price: '₹340', note: 'Semidry' },
    ],
  },
  {
    name: 'Breads',
    items: [
      { name: 'Garlic Naan', price: '₹70', note: 'Tandoor baked', mint: true },
      { name: 'Butter Roti', price: '₹40', note: 'Whole wheat' },
      { name: 'Laccha Paratha', price: '₹60', note: 'Layered' },
    ],
  },
  {
    name: 'Drinks',
    items: [
      { name: 'Masala Chai', price: '₹60', note: 'House blend', lilac: true },
      { name: 'Sweet Lassi', price: '₹90', note: 'Chilled' },
      { name: 'Filter Coffee', price: '₹50', note: 'South Indian' },
    ],
  },
];

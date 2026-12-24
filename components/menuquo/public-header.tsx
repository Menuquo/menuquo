import Link from 'next/link';
import { Logo } from './logo';

const navLinks = [
  { href: '/#features', label: 'Features', sub: 'Everything MENQUO does' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/#kind-words', label: 'Restaurants' },
];

/**
 * MENQUO header, built from the Tailkits "Collage" template's real header:
 * a fixed, centered pill with exact accordion mobile menu styling.
 */
export function PublicHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 md:top-6 lg:top-9">
      <div className="pointer-events-auto relative flex h-14 w-full max-w-md items-center gap-7 rounded-full bg-card pl-5 pr-1.5 shadow-tk-popover md:h-[3.75rem] md:w-auto md:max-w-none md:pl-6.5 md:pr-2">
        <Logo className="flex h-11 shrink-0 items-center" />

        {/* Inline nav — desktop only */}
        <nav aria-label="Main" className="hidden items-center gap-6 px-3 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch
              className="font-sans text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5 md:gap-4.5">
          <Link
            href="/sign-in"
            className="hidden font-sans text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            Sign in
          </Link>

          <Link
            href="/sign-up"
            data-tk-hover="press"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-sans text-[15.5px] font-medium text-primary-foreground transition-transform duration-150 active:scale-[0.97]"
          >
            <span>Start free</span>
          </Link>

          {/* Mobile disclosure — Collage exact mobile drawer */}
          <details className="group relative md:hidden">
            <summary
              aria-label="Menu"
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary [&::-webkit-details-marker]:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-5 group-open:hidden"
              >
                <path d="M3.75 9h16.5m-16.5 6.75h16.5" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="hidden size-5 group-open:block"
              >
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 top-12 mt-2.5 max-h-[calc(100dvh-6rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-tk-panel bg-popover p-3 text-popover-foreground shadow-tk-popover"
            >
              {/* Features accordion or item */}
              <details className="group/sub">
                <summary className="flex w-full cursor-pointer list-none items-center justify-between rounded-tk-xl px-3 py-2.5 font-heading text-[1.75rem] leading-tight [&::-webkit-details-marker]:hidden">
                  <span>Features</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="size-5 transition-transform duration-200 group-open/sub:rotate-45"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </summary>
                <div className="px-3 pb-2">
                  <Link
                    href="/#features"
                    className="block py-2 font-sans text-sm font-medium text-foreground hover:text-foreground/80"
                  >
                    Everything MENQUO does
                  </Link>
                  <Link
                    href="/#features"
                    className="block py-2 font-sans text-sm text-muted-foreground hover:text-foreground"
                  >
                    One menu
                  </Link>
                  <Link
                    href="/#features"
                    className="block py-2 font-sans text-sm text-muted-foreground hover:text-foreground"
                  >
                    Live updates
                  </Link>
                  <Link
                    href="/#features"
                    className="block py-2 font-sans text-sm text-muted-foreground hover:text-foreground"
                  >
                    It prints
                  </Link>
                  <Link
                    href="/#partners"
                    className="block py-2 font-sans text-sm text-muted-foreground hover:text-foreground"
                  >
                    MENQUO Partners
                  </Link>
                </div>
              </details>

              <Link
                href="/pricing"
                prefetch
                className="block rounded-tk-xl px-3 py-2.5 font-heading text-[1.75rem] leading-tight text-popover-foreground transition-colors hover:bg-secondary"
              >
                Pricing
              </Link>
              <Link
                href="/#how-it-works"
                className="block rounded-tk-xl px-3 py-2.5 font-heading text-[1.75rem] leading-tight text-popover-foreground transition-colors hover:bg-secondary"
              >
                How it works
              </Link>
              <Link
                href="/#kind-words"
                className="block rounded-tk-xl px-3 py-2.5 font-heading text-[1.75rem] leading-tight text-popover-foreground transition-colors hover:bg-secondary"
              >
                Restaurants
              </Link>

              <div className="mt-3 grid gap-2">
                <Link
                  href="/sign-up"
                  data-tk-hover="press"
                  className="flex h-13 w-full items-center justify-center rounded-full bg-primary px-6.5 font-sans text-base font-medium text-primary-foreground shadow-tk-xs"
                >
                  <span>Start free</span>
                </Link>
                <Link
                  href="/sign-in"
                  data-tk-hover="press"
                  className="flex h-13 w-full items-center justify-center rounded-full border border-border bg-card px-6.5 font-sans text-base font-medium text-foreground shadow-tk-xs"
                >
                  <span>Log in</span>
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

import Link from 'next/link';
import { Logo } from './logo';

const navLinks = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/#kind-words', label: 'Restaurants' },
];

/**
 * MENQUO header, built from the Tailkits "Collage" template's real header:
 * a fixed, centered pill (pointer-events pass-through on the wrapper),
 * serif wordmark with the three-rectangle mark, inline nav links, a text
 * "Sign in" and a solid "Start free" pill. On narrow screens the inline nav
 * is replaced by a `details` hamburger disclosure.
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

          {/* Mobile disclosure — replaces the inline nav */}
          <details className="group relative md:hidden">
            <summary
              aria-label="Menu"
              className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary [&::-webkit-details-marker]:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
                className="size-5 group-open:hidden"
              >
                <path d="M4 8h16M4 14h16" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
                className="hidden size-5 group-open:block"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 top-12 flex w-[min(20rem,80vw)] flex-col gap-1 rounded-tk-2xl bg-card p-3 shadow-tk-md"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-tk-sm px-3 py-2.5 font-sans text-[15px] font-medium text-card-foreground transition-colors hover:bg-secondary"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                <Link
                  href="/sign-up"
                  data-tk-hover="press"
                  className="rounded-full bg-primary px-5 py-2.5 text-center font-sans text-[15.5px] font-medium text-primary-foreground"
                >
                  Start free
                </Link>
                <Link
                  href="/sign-in"
                  data-tk-hover="press"
                  className="rounded-full border border-border px-5 py-2.5 text-center font-sans text-[15.5px] font-medium text-foreground"
                >
                  Sign in
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
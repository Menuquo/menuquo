import Link from 'next/link';
import { Logo } from './logo';

const columns = [
  {
    label: 'App',
    links: [
      { href: '/#features', text: 'Features' },
      { href: '/pricing', text: 'Pricing' },
      { href: '/r/spice-garden-bangalore', text: 'Live demo menu' },
      { href: '/#how-it-works', text: 'How it works' },
    ],
  },
  {
    label: 'Company',
    links: [
      { href: '/#partners', text: 'For partners' },
      { href: '/sign-up?type=partner', text: 'Become a partner' },
      { href: '/#kind-words', text: 'Restaurants' },
    ],
  },
  {
    label: 'Help',
    links: [
      { href: '/sign-up', text: 'Create account' },
      { href: '/sign-in', text: 'Sign in' },
      { href: '/#questions', text: 'FAQ' },
      { href: 'mailto:hello@menquo.in', text: 'Contact' },
    ],
  },
];

/**
 * MENQUO footer, matching the Collage template: a large rounded card with
 * the serif wordmark + italic serif tagline + underlined email on the left,
 * mono-eyebrow link columns on the right, and a hairline-topped legal row
 * beneath.
 */
export function PublicFooter() {
  return (
    <footer className="p-2 sm:p-3 lg:p-5">
      <div className="mx-auto max-w-[110rem] rounded-tk-panel bg-card px-6 pb-7 pt-10 sm:px-10 lg:px-14 lg:pb-8 lg:pt-14">
        <div className="grid gap-11 lg:grid-cols-12 lg:gap-12">
          {/* Brand block */}
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-5 max-w-[13em] font-heading text-[2rem] leading-[1.05] tracking-[-0.015em] text-balance text-foreground">
              <em>The menu, everywhere.</em>
            </p>
            <a
              href="mailto:hello@menquo.in"
              className="mt-5 inline-flex min-h-9 items-center text-[0.96875rem] font-medium underline underline-offset-[3px] transition-colors hover:text-foreground"
            >
              hello@menquo.in
            </a>
          </div>

          {/* Link columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-7 lg:pt-2"
          >
            {columns.map((column) => (
              <div key={column.label}>
                <p className="font-mono text-xs uppercase leading-none tracking-[0.08em] text-muted-foreground">
                  {column.label}
                </p>
                <ul className="mt-4 text-[0.96875rem]">
                  {column.links.map((link) => (
                    <li key={link.text}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-9 items-center text-card-foreground transition-colors hover:text-foreground"
                      >
                        {link.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Legal row */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-border pt-5 text-sm text-muted-foreground lg:mt-16">
          <p>© {new Date().getFullYear()} MENQUO. QR menus for modern restaurants.</p>
          <ul className="flex gap-6">
            <li>
              <a href="mailto:legal@menquo.in" className="inline-flex min-h-9 items-center transition-colors hover:text-foreground">
                Privacy
              </a>
            </li>
            <li>
              <a href="mailto:legal@menquo.in" className="inline-flex min-h-9 items-center transition-colors hover:text-foreground">
                Terms
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
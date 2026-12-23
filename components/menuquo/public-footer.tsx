import Link from 'next/link';
import { LogoMark } from './logo';

const columns = [
  {
    label: 'Product',
    links: [
      { href: '/#features', text: 'Features' },
      { href: '/pricing', text: 'Pricing' },
      { href: '/r/spice-garden-bangalore', text: 'Live demo menu' },
    ],
  },
  {
    label: 'Partners',
    links: [
      { href: '/#partners', text: 'For partners' },
      { href: '/sign-up?type=partner', text: 'Become a partner' },
      { href: '/sign-in', text: 'Sign in' },
    ],
  },
  {
    label: 'Get started',
    links: [
      { href: '/sign-up', text: 'For restaurants' },
      { href: '/#how-it-works', text: 'How it works' },
      { href: '/sign-up', text: '14-day trial' },
    ],
  },
];

/**
 * Footer with the Collage template's torn-paper collage: a strip of pastel
 * "paper" blocks with a jagged torn top edge, over a white card carrying the
 * wordmark, tagline and link columns.
 */
export function PublicFooter() {
  return (
    <footer>
      {/* Torn pastel paper strip */}
      <div aria-hidden="true" className="relative">
        <div className="grid grid-cols-3">
          <div className="h-32 bg-p-corn sm:h-48" />
          <div
            className="h-32 bg-p-lav sm:h-48"
            style={{
              backgroundImage:
                'radial-gradient(hsl(258 45% 68%) 1.5px, transparent 1.5px)',
              backgroundSize: '11px 11px',
            }}
          />
          <div
            className="h-32 bg-p-butter sm:h-48"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent 0px, transparent 34px, hsl(48 75% 55% / 0.4) 34px, hsl(48 75% 55% / 0.4) 36px)',
            }}
          />
        </div>
        {/* Jagged torn edge (cream) */}
        <svg
          className="absolute left-0 top-0 h-9 w-full text-ivory"
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <path d="M0 30 L30 18 L58 26 L86 10 L118 24 L150 14 L182 28 L214 12 L246 22 L278 8 L310 24 L342 16 L374 28 L406 10 L438 22 L470 14 L502 26 L534 8 L566 20 L598 12 L630 26 L662 10 L694 22 L726 14 L758 28 L790 8 L822 20 L854 12 L886 26 L918 10 L950 22 L982 14 L1014 28 L1046 8 L1078 20 L1110 12 L1142 26 L1174 10 L1206 22 L1238 14 L1270 28 L1302 8 L1334 20 L1366 12 L1398 26 L1428 14 L1440 20 L1440 40 L0 40 Z" />
        </svg>
      </div>

      {/* White footer card */}
      <div className="px-4 pb-10 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-[32px] bg-white p-8 shadow-[0_30px_60px_-35px_rgb(28_25_23/_0.3)] sm:p-10">
          <div className="flex items-center gap-3">
            <LogoMark className="size-8 rounded-[10px]" />
            <span className="font-serif text-3xl font-medium tracking-tight text-stone-950">
              MENQUO
            </span>
          </div>
          <p className="mt-5 max-w-xl font-serif text-2xl font-medium leading-snug text-stone-950 sm:text-3xl">
            Your menu on every table.{' '}
            <em className="italic">Printed once, never stale.</em>
          </p>
          <a
            href="mailto:hello@menquo.in"
            className="mt-5 inline-block text-sm font-medium text-stone-700 underline decoration-stone-300 underline-offset-4 hover:text-stone-950"
          >
            hello@menquo.in
          </a>

          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.label}>
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">
                  {col.label}
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.text}>
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-stone-700 hover:text-stone-950"
                      >
                        {link.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-stone-200 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} MENQUO. Made in India for restaurants.</p>
            <p className="font-mono tracking-[0.14em]">MENQUO — M-E-N-Q-U-O</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

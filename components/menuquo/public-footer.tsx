import Link from 'next/link';
import { Logo } from './logo';

export function PublicFooter() {
  return (
    <footer className="border-t border-warm-border bg-[hsl(30_35%_97%)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-600">
              The digital menu platform for modern restaurants. Publish a
              beautiful menu, print one QR code, and update everything in
              seconds.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              Product
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
              <li>
                <Link href="/#features" className="hover:text-primary">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-primary">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/r/spice-garden-bangalore" className="hover:text-primary">
                  Live demo menu
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              Get started
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
              <li>
                <Link href="/sign-up" className="hover:text-primary">
                  For restaurants
                </Link>
              </li>
              <li>
                <Link href="/sign-up?type=partner" className="hover:text-primary">
                  For partners
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="hover:text-primary">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-warm-border pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} MENQUO. Made in India for restaurants.</p>
          <p>MENQUO — M-E-N-Q-U-O</p>
        </div>
      </div>
    </footer>
  );
}

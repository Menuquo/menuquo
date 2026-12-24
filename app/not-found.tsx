import Link from 'next/link';
import { Compass } from 'lucide-react';
import { ErrorScrap } from '@/components/menuquo/error-shell';
import { Logo } from '@/components/menuquo/logo';

export default function NotFound() {
  return (
    <div className="grid min-h-[100dvh] bg-background p-4 lg:grid-cols-[1.05fr_1fr] lg:gap-5 lg:p-5">
      {/* Brand panel (Collage sky panel) */}
      <aside className="relative isolate hidden overflow-hidden rounded-tk-panel bg-tk-sky p-10 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <ErrorScrap tint="bg-tk-butter-tint" className="top-[-4.5rem] right-[-4.5rem] w-48 rotate-[9deg]" />
        <ErrorScrap tint="bg-tk-lilac-tint" className="bottom-[-4rem] right-[12%] hidden w-64 -rotate-[7deg] xl:block" />
        <ErrorScrap tint="bg-card/70" className="bottom-[-5.5rem] left-[-4rem] w-72 -rotate-[5deg]" />
        <ErrorScrap tint="bg-tk-mint-tint" className="top-[38%] left-[-5rem] hidden w-44 rotate-[6deg] xl:block" />
        <span aria-hidden="true" className="tk-grain" />

        <Logo />

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-foreground shadow-tk-xs">
            <Compass className="size-3.5" aria-hidden="true" />
            This address does not lead to a MENQUO page
          </span>
          <h1 className="mt-6 font-heading text-[2.75rem] leading-[1.04] tracking-[-0.015em] text-foreground xl:text-[3rem]">
            We looked
            <em className="block">everywhere for it.</em>
          </h1>
          <p className="mt-4 text-[0.96875rem] leading-relaxed text-foreground/70">
            Menus move, links expire and sometimes a QR code points at a page that
            no longer exists. Nothing is broken on your side &mdash; start again
            from the home page or sign in to your dashboard.
          </p>
        </div>

        <figure className="relative -rotate-[0.7deg] rounded-tk-2xl bg-card p-5 shadow-tk-sm">
          <span
            aria-hidden="true"
            className="absolute top-[-0.5rem] left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 bg-tk-butter"
          />
          <blockquote className="font-heading text-lg leading-snug italic text-foreground">
            &ldquo;If you followed a QR code or an email link and landed here, tell
            us and we&rsquo;ll track it down.&rdquo;
          </blockquote>
          <figcaption className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            Report a broken link to support@menuquo.com
          </figcaption>
        </figure>
      </aside>

      {/* Action panel (white card) */}
      <main className="relative isolate flex flex-col justify-center overflow-hidden rounded-tk-panel bg-card px-5 py-10 shadow-tk-sm sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Logo />
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Back to site
            </Link>
          </div>

          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            404 · Page not found
          </p>
          <h2 className="mt-2 font-heading text-[2.375rem] leading-[1.02] tracking-[-0.015em] text-foreground">
            That page is <em>missing.</em>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            The page you were trying to open cannot be found. It may have been
            removed, renamed, or the link was mistyped.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-primary px-4 text-[0.9375rem] font-medium text-primary-foreground shadow-tk-sm transition-colors hover:bg-primary/90"
            >
              Back to home page
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-border bg-background px-4 text-[0.9375rem] font-medium text-foreground shadow-tk-xs transition-colors hover:border-input"
            >
              Go to sign in
            </Link>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
            Looking for a restaurant menu? Open it from the link or QR code the
            restaurant shared, or email{' '}
            <a
              href="mailto:support@menuquo.com"
              className="font-medium text-foreground underline underline-offset-[3px]"
            >
              support@menuquo.com
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}

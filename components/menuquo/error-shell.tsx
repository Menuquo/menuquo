import Link from 'next/link';
import { ArrowLeft, Home, LifeBuoy, RotateCcw } from 'lucide-react';
import { Logo } from '@/components/menuquo/logo';
import { ReportBug } from '@/components/menuquo/report-bug';
import { cn } from '@/lib/utils';

/** Paper-scrap stand-in for the Collage template's scrap shapes (same as the login page). */
export function ErrorScrap({ tint, className = '' }: { tint: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute z-[-10] select-none rounded-[2.5rem] shadow-tk-xs ring-1 ring-foreground/5',
        tint,
        className
      )}
    />
  );
}

/**
 * What a visitor sees when MENQUO fails: an apology in plain language, a
 * reference code they can quote to support, and a one-click bug report.
 * Never a stack trace, and never a bare error code on its own.
 */
export function ErrorShell({
  eyebrow,
  title,
  italic,
  message,
  code,
  errorId,
  digest,
  report = true,
  onRetry,
  showSignIn = true,
  children,
}: {
  eyebrow: string;
  /** Brand-panel headline. */
  title: string;
  italic: string;
  /** Brand-panel supporting sentence. */
  message: string;
  /** Reference code to quote to support (the server error digest). */
  code?: string | null;
  /** Machine-facing ids sent with the bug report. */
  errorId?: string;
  digest?: string;
  /** Set to false when a report cannot be submitted (404, global failure). */
  report?: boolean;
  /** Provided by Next's error boundary as `reset`. */
  onRetry?: () => void;
  showSignIn?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[100dvh] bg-background p-4 lg:grid-cols-[1.05fr_1fr] lg:gap-5 lg:p-5">
      {/* ------------------------------------------------ Brand panel (Collage sky panel) */}
      <aside className="relative isolate hidden overflow-hidden rounded-tk-panel bg-tk-sky p-10 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <ErrorScrap tint="bg-tk-lilac-tint" className="top-[-4.5rem] right-[-4.5rem] w-48 rotate-[9deg]" />
        <ErrorScrap tint="bg-tk-butter-tint" className="bottom-[-4rem] right-[12%] hidden w-64 -rotate-[7deg] xl:block" />
        <ErrorScrap tint="bg-card/70" className="bottom-[-5.5rem] left-[-4rem] w-72 -rotate-[5deg]" />
        <ErrorScrap tint="bg-tk-mint-tint" className="top-[38%] left-[-5rem] hidden w-44 rotate-[6deg] xl:block" />
        <span aria-hidden="true" className="tk-grain" />

        <Logo />

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-foreground shadow-tk-xs">
            <LifeBuoy className="size-3.5" aria-hidden="true" />
            MENQUO support
          </span>
          <h1 className="mt-6 font-heading text-[2.75rem] leading-[1.04] tracking-[-0.015em] text-foreground xl:text-[3rem]">
            {title}
            <em className="block">{italic}</em>
          </h1>
          <p className="mt-4 text-[0.96875rem] leading-relaxed text-foreground/70">{message}</p>
        </div>

        <figure className="relative -rotate-[0.7deg] rounded-tk-2xl bg-card p-5 shadow-tk-sm">
          <span
            aria-hidden="true"
            className="absolute top-[-0.5rem] left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 bg-tk-butter"
          />
          <blockquote className="font-heading text-lg leading-snug italic text-foreground">
            &ldquo;Tell us the reference code and we can find the exact moment it
            happened.&rdquo;
          </blockquote>
          <figcaption className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            A real person reads every MENQUO report
          </figcaption>
        </figure>
      </aside>

      {/* ------------------------------------------------ Action panel (white card) */}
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
            {eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-[2.375rem] leading-[1.02] tracking-[-0.015em] text-foreground">
            Sorry about <em>this.</em>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            MENQUO hit an unexpected problem while loading this page. Nothing you
            entered was lost and your account is safe &mdash; the fix is on our
            side, and our team is alerted automatically.
          </p>

          {code ? (
            <div className="mt-6 rounded-tk-2xl border border-border bg-background p-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                Reference code
              </p>
              <p className="mt-1.5 break-all font-mono text-[0.9375rem] font-medium text-foreground">
                {code}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Quote this code when you contact us and we can look up the exact
                error in our logs.
              </p>
            </div>
          ) : null}

          {report ? <ReportBug code={code} errorId={errorId} digest={digest} /> : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {onRetry ? (
              <>
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-[0.9375rem] font-medium text-primary-foreground shadow-tk-sm transition-colors hover:bg-primary/90"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Try again
                </button>
                <Link
                  href="/"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-[0.9375rem] font-medium text-foreground shadow-tk-xs transition-colors hover:border-input"
                >
                  <Home className="size-4" aria-hidden="true" />
                  Back to home page
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-[0.9375rem] font-medium text-primary-foreground shadow-tk-sm transition-colors hover:bg-primary/90"
                >
                  <Home className="size-4" aria-hidden="true" />
                  Back to home page
                </Link>
                {showSignIn ? (
                  <Link
                    href="/sign-in"
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-[0.9375rem] font-medium text-foreground shadow-tk-xs transition-colors hover:border-input"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Go to sign in
                  </Link>
                ) : null}
              </>
            )}
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
            Or email us at{' '}
            <a
              href="mailto:support@menuquo.com"
              className="font-medium text-foreground underline underline-offset-[3px]"
            >
              support@menuquo.com
            </a>
            {code ? ' and include the reference code.' : '.'}
          </p>

          {children}
        </div>
      </main>
    </div>
  );
}

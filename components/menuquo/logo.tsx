import Link from 'next/link';
import { cn } from '@/lib/utils';

/**
 * MENQUO mark, drawn the way the Collage template draws its own: three small
 * rounded rectangles, two of them tilted, in the pastel edge colours over the
 * ink foreground.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6', className)}>
      <rect
        x="1.5"
        y="8"
        width="12"
        height="12"
        rx="2.5"
        transform="rotate(-10 7.5 14)"
        className="fill-tk-sky-edge"
      />
      <rect
        x="10.5"
        y="2.5"
        width="12"
        height="12"
        rx="2.5"
        transform="rotate(8 16.5 8.5)"
        className="fill-tk-butter-edge"
      />
      <rect x="7" y="8" width="12" height="12" rx="2.5" className="fill-current" />
    </svg>
  );
}

export function Logo({
  href = '/',
  className,
  wordmarkClassName,
  markOnly = false,
}: {
  href?: string;
  className?: string;
  wordmarkClassName?: string;
  markOnly?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={markOnly ? 'MENQUO home' : undefined}
      className={cn('flex shrink-0 items-center', className)}
    >
      <span className="inline-flex items-center gap-2">
        <LogoMark />
        {!markOnly && (
          <span
            className={cn(
              'font-heading text-3xl leading-none tracking-[-0.01em] text-foreground',
              wordmarkClassName
            )}
          >
            MENQUO
          </span>
        )}
      </span>
    </Link>
  );
}
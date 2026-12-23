import Link from 'next/link';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-primary text-primary-foreground shadow-[0_2px_8px_-2px_hsl(25_75%_42%_/_0.5)]',
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 18.5h17" />
        <path d="M5 18.5a7 7 0 0 1 14 0" />
        <path d="M12 11.5V10" />
        <circle cx="12" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    </span>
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
      className={cn('inline-flex items-center gap-2.5 text-current', className)}
      aria-label="MENQUO home"
    >
      <LogoMark />
      {!markOnly && (
        <span
          className={cn(
            'font-display text-[17px] font-extrabold tracking-[0.14em] leading-none',
            wordmarkClassName
          )}
        >
          MENQUO
        </span>
      )}
    </Link>
  );
}

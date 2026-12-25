import { cn, titleCase } from '@/lib/utils';

type Tone = 'sage' | 'amber' | 'red' | 'neutral' | 'terracotta' | 'blue';

const TONE_CLASSES: Record<Tone, string> = {
  sage: 'bg-[hsl(145_40%_94%)] text-[hsl(145_55%_24%)] ring-[hsl(145_35%_80%)]',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  neutral: 'bg-stone-100 text-stone-600 ring-stone-200',
  terracotta: 'bg-[hsl(25_70%_95%)] text-[hsl(22_70%_33%)] ring-[hsl(25_60%_85%)]',
  blue: 'bg-amber-50 text-amber-800 ring-amber-200',
};

export function statusTone(status: string): Tone {
  switch (status) {
    case 'active':
    case 'verified':
    case 'completed':
    case 'claimed':
    case 'accepted':
    case 'available':
      return 'sage';
    case 'trialing':
    case 'onboarding':
    case 'pending':
    case 'submitted':
    case 'trial':
      return 'amber';
    case 'past_due':
    case 'unpaid':
    case 'failed':
    case 'rejected':
    case 'suspended':
    case 'expired':
    case 'declined':
    case 'revoked':
      return 'red';
    case 'draft':
    case 'archived':
    case 'canceled':
    case 'incomplete':
    case 'incomplete_expired':
      return 'neutral';
    default:
      return 'terracotta';
  }
}

export function StatusPill({
  status,
  label,
  className,
  dot = true,
}: {
  status: string;
  label?: string;
  className?: string;
  dot?: boolean;
}) {
  const tone = statusTone(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ring-1 ring-inset',
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current opacity-80" />}
      {label || titleCase(status)}
    </span>
  );
}

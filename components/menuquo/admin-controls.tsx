'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { setPartnerKycStatus, setRestaurantStatus } from '@/lib/actions/admin';
import { titleCase } from '@/lib/utils';

const RESTAURANT_STATUSES = ['draft', 'active', 'suspended', 'archived'] as const;
const KYC_STATUSES = ['pending', 'submitted', 'verified', 'rejected'] as const;

const SELECT_CLASS =
  'h-8 rounded-full border border-warm-border bg-white px-3 pr-7 text-xs font-semibold text-stone-700 shadow-xs outline-none transition-colors hover:border-primary/40 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60';

export function RestaurantStatusSelect({
  restaurantId,
  restaurantName,
  status,
}: {
  restaurantId: number;
  restaurantName: string;
  status: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState(status);

  function handleChange(next: string) {
    const previous = value;
    setValue(next);
    startTransition(async () => {
      const fd = new FormData();
      fd.set('restaurantId', String(restaurantId));
      fd.set('status', next);
      const result = await setRestaurantStatus(fd);
      if (result.ok) {
        toast({ title: `${restaurantName} is now ${next}.` });
        router.refresh();
      } else {
        setValue(previous);
        toast({
          variant: 'destructive',
          title: 'Could not update status',
          description: result.error,
        });
      }
    });
  }

  return (
    <select
      aria-label={`Status for ${restaurantName}`}
      value={value}
      onChange={(event) => handleChange(event.target.value)}
      disabled={pending}
      className={SELECT_CLASS}
    >
      {RESTAURANT_STATUSES.map((option) => (
        <option key={option} value={option}>
          {titleCase(option)}
        </option>
      ))}
    </select>
  );
}

export function KycStatusSelect({
  partnerId,
  companyName,
  status,
}: {
  partnerId: number;
  companyName: string;
  status: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState(status);

  function handleChange(next: string) {
    const previous = value;
    setValue(next);
    startTransition(async () => {
      const fd = new FormData();
      fd.set('partnerId', String(partnerId));
      fd.set('status', next);
      const result = await setPartnerKycStatus(fd);
      if (result.ok) {
        toast({ title: `${companyName || 'Partner'} KYC: ${next}.` });
        router.refresh();
      } else {
        setValue(previous);
        toast({
          variant: 'destructive',
          title: 'Could not update KYC status',
          description: result.error,
        });
      }
    });
  }

  return (
    <select
      aria-label={`KYC status for ${companyName || 'partner'}`}
      value={value}
      onChange={(event) => handleChange(event.target.value)}
      disabled={pending}
      className={SELECT_CLASS}
    >
      {KYC_STATUSES.map((option) => (
        <option key={option} value={option}>
          {titleCase(option)}
        </option>
      ))}
    </select>
  );
}
